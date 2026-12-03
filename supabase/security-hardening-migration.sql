-- Apply after the account, registration PIN, and operational data migrations.

CREATE OR REPLACE FUNCTION public.current_user_group_ids()
RETURNS UUID[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT COALESCE(array_agg(g.id), '{}'::UUID[])
    FROM public.groups g
    WHERE EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = auth.uid()
          AND p.role IN ('teacher', 'teacher_assistant')
          AND p.is_active = true
    )
      AND (
          g.teacher_id = auth.uid()
          OR auth.uid() = ANY(COALESCE(g.assistant_ids, '{}'::UUID[]))
      );
$$;

-- Keep profile email addresses private while preserving the UI's public roster fields.
DROP POLICY IF EXISTS "Public profiles are viewable by authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own or managed profiles" ON public.profiles;
CREATE POLICY "Users can view own or managed profiles"
    ON public.profiles FOR SELECT TO authenticated
    USING (id = auth.uid() OR public.current_user_is_manager());

CREATE OR REPLACE FUNCTION public.get_visible_profiles()
RETURNS TABLE (
    id UUID,
    email TEXT,
    full_name TEXT,
    role public.user_role,
    avatar_url TEXT,
    is_active BOOLEAN,
    created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required.';
    END IF;

    RETURN QUERY
    SELECT p.id,
           CASE WHEN public.current_user_is_manager() THEN p.email ELSE '' END,
           p.full_name,
           p.role,
           p.avatar_url,
           p.is_active,
           p.created_at
    FROM public.profiles p
    WHERE public.current_user_is_manager()
       OR p.id = auth.uid()
       OR (p.role = 'student' AND p.is_active = true)
       OR p.id IN (
           SELECT g.teacher_id
           FROM public.groups g
           WHERE g.id = ANY(public.current_user_group_ids())
             AND g.teacher_id IS NOT NULL
       )
       OR p.id IN (
           SELECT assistant_id
           FROM public.groups g
           CROSS JOIN LATERAL unnest(g.assistant_ids) AS assigned(assistant_id)
           WHERE g.id = ANY(public.current_user_group_ids())
       );
END;
$$;

REVOKE ALL ON FUNCTION public.get_visible_profiles() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_visible_profiles() TO authenticated;

CREATE OR REPLACE FUNCTION public.validate_profile_input()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        IF NEW.full_name IS NULL
           OR length(btrim(NEW.full_name)) NOT BETWEEN 2 AND 100
           OR NEW.full_name ~ '[[:cntrl:]]' THEN
            RAISE EXCEPTION 'A valid full name is required.';
        END IF;
        IF NEW.email IS NULL
           OR length(NEW.email) > 254
           OR NEW.email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
            RAISE EXCEPTION 'A valid email address is required.';
        END IF;
    ELSE
        IF NEW.full_name IS DISTINCT FROM OLD.full_name
           AND (NEW.full_name IS NULL
             OR length(btrim(NEW.full_name)) NOT BETWEEN 2 AND 100
             OR NEW.full_name ~ '[[:cntrl:]]') THEN
            RAISE EXCEPTION 'A valid full name is required.';
        END IF;
        IF NEW.email IS DISTINCT FROM OLD.email
           AND (NEW.email IS NULL
             OR length(NEW.email) > 254
             OR NEW.email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$') THEN
            RAISE EXCEPTION 'A valid email address is required.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS validate_profile_input ON public.profiles;
CREATE TRIGGER validate_profile_input
    BEFORE INSERT OR UPDATE OF full_name, email ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.validate_profile_input();

REVOKE INSERT, UPDATE, DELETE ON public.profiles FROM PUBLIC, anon, authenticated;
REVOKE SELECT ON public.profiles FROM PUBLIC, anon;
GRANT UPDATE (full_name, avatar_url) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;

-- PINs expire after 90 days and can issue at most 100 registration tickets.
ALTER TABLE public.registration_pins
    ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '90 days',
    ADD COLUMN IF NOT EXISTS successful_uses INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS public.registration_pin_device_attempts (
    device_hash TEXT PRIMARY KEY CHECK (device_hash ~ '^[0-9a-f]{64}$'),
    window_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    failed_attempts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS registration_pin_attempts_window_idx
    ON public.registration_pin_attempts (window_started_at);
CREATE INDEX IF NOT EXISTS registration_pin_device_attempts_window_idx
    ON public.registration_pin_device_attempts (window_started_at);
ALTER TABLE public.registration_pin_device_attempts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.registration_pin_device_attempts FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.registration_pin_device_attempts TO service_role;

CREATE OR REPLACE FUNCTION public.set_registration_pin(
    p_role public.user_role,
    p_pin TEXT,
    p_manager_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
BEGIN
    IF p_role NOT IN ('teacher', 'teacher_assistant', 'student') THEN
        RAISE EXCEPTION 'This role cannot use self-registration.';
    END IF;
    IF p_pin !~ '^[0-9]{6}$' THEN
        RAISE EXCEPTION 'PIN must contain exactly six digits.';
    END IF;
    IF EXISTS (
        SELECT 1
        FROM public.registration_pins
        WHERE role <> p_role
          AND crypt(p_pin, pin_hash) = pin_hash
    ) THEN
        RAISE EXCEPTION 'Each registration role must have a different PIN.';
    END IF;

    INSERT INTO public.registration_pins (
        role, pin_hash, updated_at, updated_by, expires_at, successful_uses
    )
    VALUES (p_role, crypt(p_pin, gen_salt('bf', 12)), now(), p_manager_id, now() + INTERVAL '90 days', 0)
    ON CONFLICT (role) DO UPDATE
    SET pin_hash = EXCLUDED.pin_hash,
        updated_at = EXCLUDED.updated_at,
        updated_by = EXCLUDED.updated_by,
        expires_at = EXCLUDED.expires_at,
        successful_uses = 0;
END;
$$;

DROP FUNCTION IF EXISTS public.verify_registration_pin(public.user_role, TEXT, TEXT, TEXT);
CREATE OR REPLACE FUNCTION public.verify_registration_pin(
    p_role public.user_role,
    p_pin TEXT,
    p_ip_hash TEXT,
    p_device_hash TEXT,
    p_email TEXT
)
RETURNS TEXT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, extensions, pg_temp
AS $$
DECLARE
    attempt_window TIMESTAMPTZ;
    failed_count INTEGER;
    stored_hash TEXT;
    stored_expiry TIMESTAMPTZ;
    successful_count INTEGER;
    ticket_id UUID;
    lock_a INTEGER;
    lock_b INTEGER;
BEGIN
    IF p_role NOT IN ('teacher', 'teacher_assistant', 'student')
       OR p_pin !~ '^[0-9]{6}$'
       OR p_ip_hash !~ '^[0-9a-f]{64}$'
       OR p_device_hash !~ '^[0-9a-f]{64}$'
       OR p_email IS NULL
       OR length(p_email) > 254
       OR p_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
        RETURN 'invalid';
    END IF;

    lock_a := hashtext(p_ip_hash);
    lock_b := hashtext(p_device_hash);
    IF lock_a > lock_b THEN
        lock_a := hashtext(p_device_hash);
        lock_b := hashtext(p_ip_hash);
    END IF;
    PERFORM pg_advisory_xact_lock(lock_a);
    IF lock_b <> lock_a THEN
        PERFORM pg_advisory_xact_lock(lock_b);
    END IF;

    DELETE FROM public.registration_pin_attempts
    WHERE window_started_at <= now() - INTERVAL '15 minutes';
    DELETE FROM public.registration_pin_device_attempts
    WHERE window_started_at <= now() - INTERVAL '15 minutes';

    SELECT window_started_at, failed_attempts
      INTO attempt_window, failed_count
      FROM public.registration_pin_attempts
      WHERE ip_hash = p_ip_hash;
    IF FOUND AND attempt_window > now() - INTERVAL '15 minutes' AND failed_count >= 5 THEN
        RETURN 'rate_limited';
    END IF;

    SELECT window_started_at, failed_attempts
      INTO attempt_window, failed_count
      FROM public.registration_pin_device_attempts
      WHERE device_hash = p_device_hash;
    IF FOUND AND attempt_window > now() - INTERVAL '15 minutes' AND failed_count >= 5 THEN
        RETURN 'rate_limited';
    END IF;

    SELECT pin_hash, expires_at, successful_uses
      INTO stored_hash, stored_expiry, successful_count
      FROM public.registration_pins
      WHERE role = p_role
      FOR UPDATE;
    IF NOT FOUND OR stored_expiry <= now() OR successful_count >= 100 THEN
        RETURN 'invalid';
    END IF;

    IF crypt(p_pin, stored_hash) = stored_hash THEN
        DELETE FROM public.registration_pin_tickets
        WHERE expires_at <= now();

        INSERT INTO public.registration_pin_tickets (email, role)
        VALUES (lower(p_email), p_role)
        RETURNING id INTO ticket_id;

        UPDATE public.registration_pins
        SET successful_uses = successful_uses + 1
        WHERE role = p_role;

        DELETE FROM public.registration_pin_attempts WHERE ip_hash = p_ip_hash;
        DELETE FROM public.registration_pin_device_attempts WHERE device_hash = p_device_hash;
        RETURN 'ticket:' || ticket_id::TEXT;
    END IF;

    INSERT INTO public.registration_pin_attempts (ip_hash, window_started_at, failed_attempts)
    VALUES (p_ip_hash, now(), 1)
    ON CONFLICT (ip_hash) DO UPDATE
    SET window_started_at = CASE
            WHEN public.registration_pin_attempts.window_started_at <= now() - INTERVAL '15 minutes' THEN now()
            ELSE public.registration_pin_attempts.window_started_at
        END,
        failed_attempts = CASE
            WHEN public.registration_pin_attempts.window_started_at <= now() - INTERVAL '15 minutes' THEN 1
            ELSE public.registration_pin_attempts.failed_attempts + 1
        END;

    INSERT INTO public.registration_pin_device_attempts (device_hash, window_started_at, failed_attempts)
    VALUES (p_device_hash, now(), 1)
    ON CONFLICT (device_hash) DO UPDATE
    SET window_started_at = CASE
            WHEN public.registration_pin_device_attempts.window_started_at <= now() - INTERVAL '15 minutes' THEN now()
            ELSE public.registration_pin_device_attempts.window_started_at
        END,
        failed_attempts = CASE
            WHEN public.registration_pin_device_attempts.window_started_at <= now() - INTERVAL '15 minutes' THEN 1
            ELSE public.registration_pin_device_attempts.failed_attempts + 1
        END;

    SELECT failed_attempts INTO failed_count
    FROM public.registration_pin_attempts WHERE ip_hash = p_ip_hash;
    IF failed_count >= 5 THEN
        RETURN 'rate_limited';
    END IF;
    SELECT failed_attempts INTO failed_count
    FROM public.registration_pin_device_attempts WHERE device_hash = p_device_hash;
    IF failed_count >= 5 THEN
        RETURN 'rate_limited';
    END IF;
    RETURN 'invalid';
END;
$$;

REVOKE ALL ON FUNCTION public.set_registration_pin(public.user_role, TEXT, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.verify_registration_pin(public.user_role, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_registration_pin(public.user_role, TEXT, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.verify_registration_pin(public.user_role, TEXT, TEXT, TEXT, TEXT) TO service_role;

-- Migrate answer keys out of student-readable quiz JSON.
CREATE TABLE IF NOT EXISTS public.quiz_answer_keys (
    quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
    question_id TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    PRIMARY KEY (quiz_id, question_id)
);
ALTER TABLE public.quiz_answer_keys ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.quiz_answer_keys FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.quiz_answer_keys TO service_role;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'quizzes_token_reward_bounds'
          AND conrelid = 'public.quizzes'::regclass
    ) THEN
        ALTER TABLE public.quizzes
            ADD CONSTRAINT quizzes_token_reward_bounds
            CHECK (token_reward BETWEEN 0 AND 10000) NOT VALID;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'quizzes_passing_score_bounds'
          AND conrelid = 'public.quizzes'::regclass
    ) THEN
        ALTER TABLE public.quizzes
            ADD CONSTRAINT quizzes_passing_score_bounds
            CHECK (passing_score BETWEEN 0 AND 100) NOT VALID;
    END IF;
END;
$$;

INSERT INTO public.quiz_answer_keys (quiz_id, question_id, correct_answer)
SELECT q.id, item->>'id', item->>'correct_answer'
FROM public.quizzes q
CROSS JOIN LATERAL jsonb_array_elements(
    CASE WHEN jsonb_typeof(q.questions) = 'array' THEN q.questions ELSE '[]'::jsonb END
) AS question(item)
WHERE item ? 'id'
  AND item ? 'correct_answer'
  AND length(item->>'id') BETWEEN 1 AND 100
  AND length(item->>'correct_answer') BETWEEN 1 AND 500
ON CONFLICT (quiz_id, question_id) DO NOTHING;

UPDATE public.quizzes q
SET questions = COALESCE((
    SELECT jsonb_agg(item - 'correct_answer' ORDER BY ordinal)
    FROM jsonb_array_elements(
        CASE WHEN jsonb_typeof(q.questions) = 'array' THEN q.questions ELSE '[]'::jsonb END
    ) WITH ORDINALITY AS question(item, ordinal)
), '[]'::jsonb);

CREATE OR REPLACE FUNCTION public.reject_quiz_answer_keys_in_public_json()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
    IF jsonb_typeof(NEW.questions) <> 'array'
       OR EXISTS (
           SELECT 1
           FROM jsonb_array_elements(NEW.questions) AS question(item)
           WHERE item ? 'correct_answer'
       ) THEN
        RAISE EXCEPTION 'Quiz questions must not contain answer keys.';
    END IF;
    RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS reject_quiz_answer_keys_in_public_json ON public.quizzes;
CREATE TRIGGER reject_quiz_answer_keys_in_public_json
    BEFORE INSERT OR UPDATE OF questions ON public.quizzes
    FOR EACH ROW EXECUTE FUNCTION public.reject_quiz_answer_keys_in_public_json();

CREATE OR REPLACE FUNCTION public.create_quiz_with_answers(
    p_group_id UUID,
    p_title TEXT,
    p_deadline TIMESTAMPTZ,
    p_token_reward INTEGER,
    p_passing_score INTEGER,
    p_questions JSONB
)
RETURNS SETOF public.quizzes
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    question_item JSONB;
    option_item JSONB;
    question_id TEXT;
    question_text TEXT;
    question_type TEXT;
    correct_answer TEXT;
    question_options JSONB;
    safe_question JSONB;
    safe_questions JSONB := '[]'::jsonb;
    created_quiz public.quizzes;
BEGIN
    IF auth.uid() IS NULL THEN
        RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
    END IF;
    IF NOT public.current_user_is_manager()
       AND NOT EXISTS (
           SELECT 1 FROM public.profiles p
           WHERE p.id = auth.uid()
             AND p.role IN ('teacher', 'teacher_assistant')
             AND p.is_active = true
             AND p_group_id = ANY(public.current_user_group_ids())
       ) THEN
        RAISE EXCEPTION 'Quiz author access required.' USING ERRCODE = '42501';
    END IF;
    IF NOT EXISTS (
        SELECT 1
        FROM public.groups g
        JOIN public.courses c ON c.id = g.course_id
        WHERE g.id = p_group_id AND c.name = 'English'
    ) THEN
        RAISE EXCEPTION 'Quizzes can only be created for English groups.';
    END IF;
    IF p_title IS NULL OR length(btrim(p_title)) NOT BETWEEN 1 AND 150
       OR p_title ~ '[[:cntrl:]]'
       OR p_deadline IS NULL OR p_deadline <= now()
       OR p_token_reward IS NULL
       OR p_token_reward NOT BETWEEN 0 AND 10000
       OR p_passing_score IS NULL
       OR p_passing_score NOT BETWEEN 0 AND 100
       OR p_questions IS NULL
       OR jsonb_typeof(p_questions) IS DISTINCT FROM 'array'
       OR jsonb_array_length(p_questions) NOT BETWEEN 1 AND 100
       OR length(p_questions::TEXT) > 131072 THEN
        RAISE EXCEPTION 'Invalid quiz details.';
    END IF;

    FOR question_item IN SELECT value FROM jsonb_array_elements(p_questions)
    LOOP
        question_id := btrim(question_item->>'id');
        question_text := btrim(question_item->>'question');
        question_type := question_item->>'type';
        correct_answer := btrim(question_item->>'correct_answer');
        question_options := question_item->'options';

        IF question_id IS NULL OR length(question_id) NOT BETWEEN 1 AND 100
           OR question_id ~ '[[:cntrl:]]'
           OR question_text IS NULL OR length(question_text) NOT BETWEEN 1 AND 1000
           OR question_text ~ '[[:cntrl:]]'
           OR correct_answer IS NULL OR length(correct_answer) NOT BETWEEN 1 AND 500
           OR correct_answer ~ '[[:cntrl:]]'
           OR question_type IS NULL
           OR question_type NOT IN ('multiple_choice', 'short_answer') THEN
            RAISE EXCEPTION 'Invalid quiz question.';
        END IF;
        IF safe_questions @> jsonb_build_array(jsonb_build_object('id', question_id)) THEN
            RAISE EXCEPTION 'Quiz question IDs must be unique.';
        END IF;

        IF question_type = 'multiple_choice' THEN
            IF question_options IS NULL OR jsonb_typeof(question_options) IS DISTINCT FROM 'array' THEN
                RAISE EXCEPTION 'Invalid multiple-choice options.';
            END IF;
            IF jsonb_array_length(question_options) NOT BETWEEN 2 AND 8
               OR NOT (question_options @> jsonb_build_array(correct_answer)) THEN
                RAISE EXCEPTION 'Invalid multiple-choice options.';
            END IF;
            FOR option_item IN SELECT value FROM jsonb_array_elements(question_options)
            LOOP
                IF jsonb_typeof(option_item) <> 'string'
                   OR length(btrim(option_item #>> '{}')) NOT BETWEEN 1 AND 500
                   OR (option_item #>> '{}') ~ '[[:cntrl:]]' THEN
                    RAISE EXCEPTION 'Invalid multiple-choice option.';
                END IF;
            END LOOP;
            safe_question := jsonb_build_object(
                'id', question_id,
                'question', question_text,
                'type', question_type,
                'options', question_options
            );
        ELSE
            safe_question := jsonb_build_object(
                'id', question_id,
                'question', question_text,
                'type', question_type
            );
        END IF;
        safe_questions := safe_questions || jsonb_build_array(safe_question);
    END LOOP;

    INSERT INTO public.quizzes (group_id, title, deadline, token_reward, passing_score, questions)
    VALUES (p_group_id, btrim(p_title), p_deadline, p_token_reward, p_passing_score, safe_questions)
    RETURNING * INTO created_quiz;

    FOR question_item IN SELECT value FROM jsonb_array_elements(p_questions)
    LOOP
        INSERT INTO public.quiz_answer_keys (quiz_id, question_id, correct_answer)
        VALUES (created_quiz.id, btrim(question_item->>'id'), btrim(question_item->>'correct_answer'));
    END LOOP;

    RETURN NEXT created_quiz;
    RETURN;
END;
$$;

REVOKE ALL ON FUNCTION public.create_quiz_with_answers(UUID, TEXT, TIMESTAMPTZ, INTEGER, INTEGER, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_quiz_with_answers(UUID, TEXT, TIMESTAMPTZ, INTEGER, INTEGER, JSONB) TO authenticated;

-- Use explicit role checks and prevent students from writing their own scores or tokens.
DROP POLICY IF EXISTS "Admins have full access to profiles" ON public.profiles;
DROP POLICY IF EXISTS "Managers have full access to profiles" ON public.profiles;
CREATE POLICY "Managers have full access to profiles"
    ON public.profiles FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

DROP POLICY IF EXISTS "Admins can manage all groups" ON public.groups;
DROP POLICY IF EXISTS "Managers can manage all groups" ON public.groups;
DROP POLICY IF EXISTS "Teachers can view and manage their assigned groups" ON public.groups;
DROP POLICY IF EXISTS "Teachers and assistants can manage assigned groups" ON public.groups;
DROP POLICY IF EXISTS "Managers can view and manage groups" ON public.groups;
DROP POLICY IF EXISTS "Assigned staff can view groups" ON public.groups;
CREATE POLICY "Managers can view and manage groups"
    ON public.groups FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
CREATE POLICY "Assigned staff can view groups"
    ON public.groups FOR SELECT TO authenticated
    USING (id = ANY(public.current_user_group_ids()));

DROP POLICY IF EXISTS "Admins can manage all quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Managers can manage all quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Admins can manage quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Teachers can manage quizzes for their English groups" ON public.quizzes;
DROP POLICY IF EXISTS "Teachers and assistants can manage quizzes for assigned groups" ON public.quizzes;
DROP POLICY IF EXISTS "Students can view quizzes for their enrolled groups" ON public.quizzes;
DROP POLICY IF EXISTS "Managers can manage quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Assigned staff can view quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Assigned staff can delete quizzes" ON public.quizzes;
CREATE POLICY "Managers can manage quizzes"
    ON public.quizzes FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
CREATE POLICY "Assigned staff can view quizzes"
    ON public.quizzes FOR SELECT TO authenticated
    USING (group_id = ANY(public.current_user_group_ids()));
CREATE POLICY "Assigned staff can delete quizzes"
    ON public.quizzes FOR DELETE TO authenticated
    USING (group_id = ANY(public.current_user_group_ids()));
CREATE POLICY "Students can view quizzes for their enrolled groups"
    ON public.quizzes FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.group_students gs
        WHERE gs.group_id = quizzes.group_id AND gs.student_id = auth.uid()
    ));

DROP POLICY IF EXISTS "Admins can view all submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Managers can manage all submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Teachers can view submissions for their quizzes" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Teachers and assistants can view submissions for assigned groups" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Students can insert and view their own quiz submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Students can manage only their own submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Managers can manage quiz submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Assigned staff can view quiz submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Students can view their own quiz submissions" ON public.quiz_submissions;
CREATE POLICY "Managers can manage quiz submissions"
    ON public.quiz_submissions FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
CREATE POLICY "Assigned staff can view quiz submissions"
    ON public.quiz_submissions FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.quizzes q
        WHERE q.id = quiz_submissions.quiz_id
          AND q.group_id = ANY(public.current_user_group_ids())
    ));
CREATE POLICY "Students can view their own quiz submissions"
    ON public.quiz_submissions FOR SELECT TO authenticated
    USING (student_id = auth.uid());

DROP POLICY IF EXISTS "Admins can manage token balances" ON public.student_tokens;
DROP POLICY IF EXISTS "Managers can manage token balances" ON public.student_tokens;
CREATE POLICY "Managers can manage token balances"
    ON public.student_tokens FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
