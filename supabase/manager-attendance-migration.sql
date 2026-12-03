-- Apply after migration.sql, operational-data-linkage-migration.sql, and
-- security-hardening-migration.sql.

ALTER TYPE public.attendance_status ADD VALUE IF NOT EXISTS 'excused';

ALTER TABLE public.attendance
    ADD COLUMN IF NOT EXISTS note TEXT,
    ADD COLUMN IF NOT EXISTS marked_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'attendance_note_length_check'
          AND conrelid = 'public.attendance'::regclass
    ) THEN
        ALTER TABLE public.attendance
            ADD CONSTRAINT attendance_note_length_check
            CHECK (note IS NULL OR char_length(note) <= 500);
    END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.attendance_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attendance_id UUID REFERENCES public.attendance(id) ON DELETE SET NULL,
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    actor_name TEXT,
    action TEXT NOT NULL CHECK (action IN ('created', 'updated')),
    changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    old_values JSONB,
    new_values JSONB NOT NULL
);

ALTER TABLE public.attendance_audit ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.attendance_audit FROM anon, authenticated;
GRANT SELECT ON public.attendance_audit TO authenticated;
DROP POLICY IF EXISTS "Managers can view attendance audit" ON public.attendance_audit;
CREATE POLICY "Managers can view attendance audit"
    ON public.attendance_audit FOR SELECT TO authenticated
    USING (public.current_user_is_manager());

CREATE OR REPLACE FUNCTION public.set_attendance_audit_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.updated_at := COALESCE(NEW.created_at, now());
        NEW.updated_by := NULL;
        IF NOT public.current_user_is_manager() THEN
            NEW.marked_by := auth.uid();
        ELSE
            NEW.marked_by := COALESCE(NEW.marked_by, auth.uid());
        END IF;
    ELSE
        NEW.updated_at := now();
        NEW.updated_by := auth.uid();
        IF OLD.marked_by IS NULL AND NOT public.current_user_is_manager() THEN
            NEW.marked_by := auth.uid();
        ELSE
            NEW.marked_by := OLD.marked_by;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.write_attendance_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    actor_name_snapshot TEXT;
BEGIN
    SELECT full_name INTO actor_name_snapshot
    FROM public.profiles
    WHERE id = auth.uid();

    IF TG_OP = 'INSERT' THEN
        INSERT INTO public.attendance_audit (
            attendance_id, actor_id, actor_name, action, new_values
        )
        VALUES (
            NEW.id,
            auth.uid(),
            actor_name_snapshot,
            'created',
            jsonb_build_object('status', NEW.status, 'note', NEW.note)
        );
    ELSIF OLD.status IS DISTINCT FROM NEW.status OR OLD.note IS DISTINCT FROM NEW.note THEN
        INSERT INTO public.attendance_audit (
            attendance_id, actor_id, actor_name, action, old_values, new_values
        )
        VALUES (
            NEW.id,
            auth.uid(),
            actor_name_snapshot,
            'updated',
            jsonb_build_object('status', OLD.status, 'note', OLD.note),
            jsonb_build_object('status', NEW.status, 'note', NEW.note)
        );
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS attendance_set_audit_fields ON public.attendance;
CREATE TRIGGER attendance_set_audit_fields
    BEFORE INSERT OR UPDATE ON public.attendance
    FOR EACH ROW EXECUTE FUNCTION public.set_attendance_audit_fields();

DROP TRIGGER IF EXISTS attendance_write_audit ON public.attendance;
CREATE TRIGGER attendance_write_audit
    AFTER INSERT OR UPDATE ON public.attendance
    FOR EACH ROW EXECUTE FUNCTION public.write_attendance_audit();

DROP POLICY IF EXISTS "Admins can view and manage all attendance" ON public.attendance;
DROP POLICY IF EXISTS "Managers can manage all attendance" ON public.attendance;
DROP POLICY IF EXISTS "Teachers can manage attendance for their groups" ON public.attendance;
DROP POLICY IF EXISTS "Teachers and assistants can manage attendance for assigned groups" ON public.attendance;
DROP POLICY IF EXISTS "Students can view their own attendance records" ON public.attendance;

CREATE POLICY "Managers can manage all attendance"
    ON public.attendance FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

CREATE POLICY "Assigned staff can manage enrolled group attendance"
    ON public.attendance FOR ALL TO authenticated
    USING (
        group_id = ANY(public.current_user_group_ids())
        AND EXISTS (
            SELECT 1
            FROM public.group_students gs
            WHERE gs.group_id = attendance.group_id
              AND gs.student_id = attendance.student_id
        )
    )
    WITH CHECK (
        group_id = ANY(public.current_user_group_ids())
        AND EXISTS (
            SELECT 1
            FROM public.group_students gs
            WHERE gs.group_id = attendance.group_id
              AND gs.student_id = attendance.student_id
        )
    );

CREATE POLICY "Students can view their own attendance records"
    ON public.attendance FOR SELECT TO authenticated
    USING (student_id = auth.uid());

CREATE OR REPLACE FUNCTION public.manager_update_attendance(
    p_attendance_id UUID,
    p_status TEXT,
    p_note TEXT DEFAULT NULL
)
RETURNS public.attendance
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
    updated_record public.attendance;
BEGIN
    IF NOT public.current_user_is_manager() THEN
        RAISE EXCEPTION 'Forbidden' USING ERRCODE = '42501';
    END IF;

    IF p_attendance_id IS NULL
       OR p_status IS NULL
       OR p_status NOT IN ('present', 'absent', 'late', 'excused')
       OR (p_note IS NOT NULL AND char_length(p_note) > 500) THEN
        RAISE EXCEPTION 'Invalid attendance update' USING ERRCODE = '22023';
    END IF;

    UPDATE public.attendance
    SET status = p_status::public.attendance_status,
        note = NULLIF(btrim(p_note), '')
    WHERE id = p_attendance_id
    RETURNING * INTO updated_record;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Attendance record not found' USING ERRCODE = 'P0002';
    END IF;

    RETURN updated_record;
END;
$$;

REVOKE ALL ON FUNCTION public.manager_update_attendance(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.manager_update_attendance(UUID, TEXT, TEXT) TO authenticated;
