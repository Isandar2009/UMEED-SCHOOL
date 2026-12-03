-- Apply after account-management-migration.sql and invitation-only-migration.sql.
-- PINs are managed by managers and verified server-side for public registration.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.registration_pins (
    role user_role PRIMARY KEY CHECK (role IN ('teacher', 'teacher_assistant', 'student')),
    pin_hash TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.registration_pin_attempts (
    ip_hash TEXT PRIMARY KEY,
    window_started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    failed_attempts INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.registration_pin_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    role user_role NOT NULL CHECK (role IN ('teacher', 'teacher_assistant', 'student')),
    expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '10 minutes',
    consumed_at TIMESTAMPTZ
);

ALTER TABLE public.registration_pins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_pin_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_pin_tickets ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.registration_pins, public.registration_pin_attempts, public.registration_pin_tickets FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.registration_pins, public.registration_pin_attempts, public.registration_pin_tickets TO service_role;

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

    INSERT INTO public.registration_pins (role, pin_hash, updated_at, updated_by)
    VALUES (p_role, crypt(p_pin, gen_salt('bf', 12)), now(), p_manager_id)
    ON CONFLICT (role) DO UPDATE
    SET pin_hash = EXCLUDED.pin_hash,
        updated_at = EXCLUDED.updated_at,
        updated_by = EXCLUDED.updated_by;
END;
$$;

DROP FUNCTION IF EXISTS public.verify_registration_pin(public.user_role, TEXT, TEXT);

CREATE OR REPLACE FUNCTION public.verify_registration_pin(
    p_role public.user_role,
    p_pin TEXT,
    p_ip_hash TEXT,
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
    ticket_id UUID;
BEGIN
    IF p_role NOT IN ('teacher', 'teacher_assistant', 'student')
       OR p_pin !~ '^[0-9]{6}$'
       OR p_ip_hash !~ '^[0-9a-f]{64}$'
       OR p_email IS NULL
       OR p_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' THEN
        RETURN 'invalid';
    END IF;

    PERFORM pg_advisory_xact_lock(hashtext(p_ip_hash));
    SELECT window_started_at, failed_attempts
      INTO attempt_window, failed_count
      FROM public.registration_pin_attempts
      WHERE ip_hash = p_ip_hash;

    IF FOUND AND attempt_window > now() - INTERVAL '15 minutes' AND failed_count >= 10 THEN
        RETURN 'rate_limited';
    END IF;

    SELECT pin_hash INTO stored_hash
      FROM public.registration_pins
      WHERE role = p_role;
    IF NOT FOUND THEN
        RETURN 'not_configured';
    END IF;

    IF crypt(p_pin, stored_hash) = stored_hash THEN
        DELETE FROM public.registration_pin_tickets
        WHERE expires_at <= now();

        INSERT INTO public.registration_pin_tickets (email, role)
        VALUES (lower(p_email), p_role)
        RETURNING id INTO ticket_id;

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

    RETURN 'invalid';
END;
$$;

REVOKE ALL ON FUNCTION public.set_registration_pin(public.user_role, TEXT, UUID) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.verify_registration_pin(public.user_role, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_registration_pin(public.user_role, TEXT, UUID) TO service_role;
GRANT EXECUTE ON FUNCTION public.verify_registration_pin(public.user_role, TEXT, TEXT, TEXT) TO service_role;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    assigned_role public.user_role;
    full_name_val TEXT;
    registration_ticket UUID;
BEGIN
    IF NEW.raw_user_meta_data->>'role' IS NULL
       OR NEW.raw_user_meta_data->>'role' NOT IN ('admin', 'teacher_assistant', 'teacher', 'student') THEN
        RAISE EXCEPTION 'A valid account role must be supplied.';
    END IF;

    assigned_role := (NEW.raw_user_meta_data->>'role')::public.user_role;

    IF NEW.invited_at IS NULL THEN
        IF assigned_role = 'admin' THEN
            RAISE EXCEPTION 'Manager accounts must be invited.';
        END IF;

        BEGIN
            registration_ticket := (NEW.raw_user_meta_data->>'registration_ticket')::UUID;
        EXCEPTION WHEN invalid_text_representation THEN
            registration_ticket := NULL;
        END;

        IF registration_ticket IS NULL THEN
            RAISE EXCEPTION 'Accounts must be invited by a manager or use a valid registration PIN.';
        END IF;

        UPDATE public.registration_pin_tickets
        SET consumed_at = now()
        WHERE id = registration_ticket
          AND email = lower(NEW.email)
          AND role = assigned_role
          AND consumed_at IS NULL
          AND expires_at > now();

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Accounts must be invited by a manager or use a valid registration PIN.';
        END IF;
    END IF;

    full_name_val := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1));

    INSERT INTO public.profiles (id, full_name, email, role, avatar_url)
    VALUES (
        NEW.id,
        full_name_val,
        NEW.email,
        assigned_role,
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '/avatars/profile.png')
    )
    ON CONFLICT (id) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        role = EXCLUDED.role;

    IF assigned_role = 'student' THEN
        INSERT INTO public.student_tokens (student_id, total_tokens)
        VALUES (NEW.id, 0)
        ON CONFLICT (student_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public, extensions, pg_temp;
