-- Apply this to existing projects after the account-management migration.
-- New accounts must be invited by a manager; public self-signup is rejected.

UPDATE public.profiles
SET role = 'student',
    assigned_teacher_id = NULL
FROM auth.users
WHERE public.profiles.id = auth.users.id
  AND public.profiles.role IN ('teacher', 'teacher_assistant')
  AND auth.users.invited_at IS NULL;

UPDATE public.profiles
SET role = CASE
        WHEN auth.users.invited_at IS NULL THEN 'student'::user_role
        ELSE 'teacher_assistant'::user_role
    END,
    assigned_teacher_id = NULL
FROM auth.users
WHERE public.profiles.id = auth.users.id
  AND public.profiles.role = 'admin'
  AND public.profiles.assigned_teacher_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    assigned_role user_role;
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
$$ LANGUAGE plpgsql SECURITY DEFINER;
