-- Apply this migration to an existing UMEED School Supabase project.
-- Safe to run more than once.

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true;

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'teacher_assistant';

CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS user_role AS $$
    SELECT role
    FROM public.profiles
    WHERE id = auth.uid()
      AND is_active = true;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    assigned_role user_role := 'student';
    full_name_val TEXT;
BEGIN
    IF NEW.invited_at IS NULL THEN
        RAISE EXCEPTION 'Accounts must be invited by a manager.';
    END IF;

    IF NEW.raw_user_meta_data->>'role' IS NULL
       OR NEW.raw_user_meta_data->>'role' NOT IN ('admin', 'teacher_assistant', 'teacher', 'student') THEN
        RAISE EXCEPTION 'A valid role must be assigned by a manager invitation.';
    END IF;
    assigned_role := (NEW.raw_user_meta_data->>'role')::user_role;

    full_name_val := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1));

    INSERT INTO public.profiles (id, full_name, email, role, avatar_url)
    VALUES (
        NEW.id,
        full_name_val,
        NEW.email,
        assigned_role,
        COALESCE(
            NEW.raw_user_meta_data->>'avatar_url',
            '/avatars/profile.png'
        )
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
    ON public.profiles FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (
        id = auth.uid()
        AND role = public.current_user_role()
        AND is_active = true
    );
