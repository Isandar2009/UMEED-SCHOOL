-- ============================================================================
-- UMEED SCHOOL LMS: STUDENT ONLINE PRESENCE & SESSION TRACKING MIGRATION
-- Apply after migration.sql, operational-data-linkage-migration.sql,
-- manager-administrator-migration.sql, and security-hardening-migration.sql.
-- ============================================================================

-- 1. Create student_online_sessions table
CREATE TABLE IF NOT EXISTS public.student_online_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ended_at TIMESTAMPTZ,
    duration_seconds INTEGER NOT NULL DEFAULT 0 CHECK (duration_seconds >= 0),
    is_online BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT student_online_sessions_time_order_check
        CHECK (last_active_at >= started_at AND (ended_at IS NULL OR ended_at >= started_at))
);

CREATE INDEX IF NOT EXISTS student_online_sessions_student_started_idx
    ON public.student_online_sessions (student_id, started_at DESC);

CREATE INDEX IF NOT EXISTS student_online_sessions_online_active_idx
    ON public.student_online_sessions (is_online, last_active_at DESC);

-- 2. Trigger to keep duration_seconds synchronized automatically
CREATE OR REPLACE FUNCTION public.sync_student_online_session_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
DECLARE
    effective_end TIMESTAMPTZ;
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.started_at := COALESCE(NEW.started_at, now());
        NEW.last_active_at := GREATEST(NEW.started_at, COALESCE(NEW.last_active_at, NEW.started_at));
    ELSE
        NEW.started_at := OLD.started_at;
        NEW.last_active_at := GREATEST(NEW.started_at, COALESCE(NEW.last_active_at, now()));
    END IF;

    IF NEW.ended_at IS NOT NULL THEN
        NEW.ended_at := GREATEST(NEW.started_at, NEW.ended_at);
        NEW.is_online := false;
        effective_end := NEW.ended_at;
    ELSIF NEW.is_online = false THEN
        NEW.ended_at := GREATEST(NEW.started_at, NEW.last_active_at);
        effective_end := NEW.ended_at;
    ELSE
        effective_end := NEW.last_active_at;
    END IF;

    NEW.duration_seconds := GREATEST(
        0,
        FLOOR(EXTRACT(EPOCH FROM (effective_end - NEW.started_at)))::INTEGER
    );

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_student_online_session_fields ON public.student_online_sessions;
CREATE TRIGGER trg_sync_student_online_session_fields
    BEFORE INSERT OR UPDATE ON public.student_online_sessions
    FOR EACH ROW
    EXECUTE FUNCTION public.sync_student_online_session_fields();

-- 3. Helper function to automatically close stale sessions (> 2 minutes inactive)
CREATE OR REPLACE FUNCTION public.close_stale_student_sessions(inactivity_seconds INTEGER DEFAULT 120)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    closed_count INTEGER := 0;
BEGIN
    UPDATE public.student_online_sessions
    SET
        is_online = false,
        ended_at = last_active_at
    WHERE is_online = true
      AND ended_at IS NULL
      AND last_active_at < now() - make_interval(secs => GREATEST(30, inactivity_seconds));

    GET DIAGNOSTICS closed_count = ROW_COUNT;
    RETURN closed_count;
END;
$$;

REVOKE ALL ON FUNCTION public.close_stale_student_sessions(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.close_stale_student_sessions(INTEGER) TO authenticated;

-- 4. Row Level Security (RLS) Policies
ALTER TABLE public.student_online_sessions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.student_online_sessions FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE ON public.student_online_sessions TO authenticated;

-- Students can view their own sessions
DROP POLICY IF EXISTS "Students can view own online sessions" ON public.student_online_sessions;
CREATE POLICY "Students can view own online sessions"
    ON public.student_online_sessions FOR SELECT TO authenticated
    USING (student_id = auth.uid());

-- Students can open their own active session
DROP POLICY IF EXISTS "Students can insert own online sessions" ON public.student_online_sessions;
CREATE POLICY "Students can insert own online sessions"
    ON public.student_online_sessions FOR INSERT TO authenticated
    WITH CHECK (
        student_id = auth.uid()
        AND EXISTS (
            SELECT 1
            FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role = 'student'
              AND p.is_active = true
        )
    );

-- Students can update (heartbeat / close) their own sessions
DROP POLICY IF EXISTS "Students can update own online sessions" ON public.student_online_sessions;
CREATE POLICY "Students can update own online sessions"
    ON public.student_online_sessions FOR UPDATE TO authenticated
    USING (student_id = auth.uid())
    WITH CHECK (student_id = auth.uid());

-- Managers (admin with no assigned_teacher_id) can view all student sessions
DROP POLICY IF EXISTS "Managers can view all student online sessions" ON public.student_online_sessions;
CREATE POLICY "Managers can view all student online sessions"
    ON public.student_online_sessions FOR SELECT TO authenticated
    USING (public.current_user_is_manager());

-- Teachers and Teacher Assistants can view sessions of students in their assigned groups
-- (or all active students if no group assignment exists for that staff member yet)
DROP POLICY IF EXISTS "Teachers and assistants can view student online sessions" ON public.student_online_sessions;
CREATE POLICY "Teachers and assistants can view student online sessions"
    ON public.student_online_sessions FOR SELECT TO authenticated
    USING (
        EXISTS (
            SELECT 1
            FROM public.profiles p
            WHERE p.id = auth.uid()
              AND p.role IN ('teacher', 'teacher_assistant')
              AND p.is_active = true
        )
        AND (
            EXISTS (
                SELECT 1
                FROM public.group_students gs
                WHERE gs.group_id = ANY(public.current_user_group_ids())
                  AND gs.student_id = student_online_sessions.student_id
            )
            OR COALESCE(cardinality(public.current_user_group_ids()), 0) = 0
        )
    );
