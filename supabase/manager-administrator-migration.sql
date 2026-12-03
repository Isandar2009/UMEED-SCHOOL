-- Apply after account-management-migration.sql to an existing project.
-- Manager accounts keep the admin role with no assigned teacher. Administrators
-- use that role with a teacher assignment and inherit only that teacher's access.

ALTER TABLE public.profiles
    ADD COLUMN IF NOT EXISTS assigned_teacher_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT;

CREATE OR REPLACE FUNCTION public.current_user_is_manager()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE id = auth.uid()
          AND role = 'admin'
          AND assigned_teacher_id IS NULL
          AND is_active = true
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.current_teacher_id()
RETURNS UUID AS $$
    SELECT CASE
        WHEN p.role = 'teacher' THEN p.id
        WHEN p.role = 'admin' AND EXISTS (
            SELECT 1
            FROM public.profiles assigned_teacher
            WHERE assigned_teacher.id = p.assigned_teacher_id
              AND assigned_teacher.role = 'teacher'
              AND assigned_teacher.is_active = true
        ) THEN p.assigned_teacher_id
        ELSE NULL
    END
    FROM public.profiles p
    WHERE p.id = auth.uid() AND p.is_active = true;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.current_user_assigned_teacher_id()
RETURNS UUID AS $$
    SELECT assigned_teacher_id
    FROM public.profiles
    WHERE id = auth.uid() AND is_active = true;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    assigned_role user_role := 'student';
    full_name_val TEXT;
    assigned_teacher_val UUID;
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

    IF NEW.invited_at IS NOT NULL
       AND assigned_role = 'admin'
       AND NEW.raw_user_meta_data->>'assigned_teacher_id' IS NOT NULL THEN
        SELECT id INTO assigned_teacher_val
        FROM public.profiles
        WHERE id = (NEW.raw_user_meta_data->>'assigned_teacher_id')::UUID
          AND role = 'teacher';
        IF assigned_teacher_val IS NULL THEN
            RAISE EXCEPTION 'The assigned administrator teacher does not exist.';
        END IF;
    END IF;

    INSERT INTO public.profiles (id, full_name, email, role, avatar_url, assigned_teacher_id)
    VALUES (
        NEW.id,
        full_name_val,
        NEW.email,
        assigned_role,
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '/avatars/profile.png'),
        assigned_teacher_val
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
        AND assigned_teacher_id IS NOT DISTINCT FROM public.current_user_assigned_teacher_id()
        AND is_active = true
    );

DROP POLICY IF EXISTS "Admins have full access to profiles" ON public.profiles;
CREATE POLICY "Admins have full access to profiles"
    ON public.profiles FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

DROP POLICY IF EXISTS "Admins can manage courses" ON public.courses;
CREATE POLICY "Admins can manage courses"
    ON public.courses FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

DROP POLICY IF EXISTS "Admins can manage all groups" ON public.groups;
CREATE POLICY "Admins can manage all groups"
    ON public.groups FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
DROP POLICY IF EXISTS "Teachers can view and manage their assigned groups" ON public.groups;
CREATE POLICY "Teachers can view and manage their assigned groups"
    ON public.groups FOR ALL
    TO authenticated
    USING (teacher_id = public.current_teacher_id())
    WITH CHECK (teacher_id = public.current_teacher_id());

DROP POLICY IF EXISTS "Admins can manage group enrollments" ON public.group_students;
CREATE POLICY "Admins can manage group enrollments"
    ON public.group_students FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
DROP POLICY IF EXISTS "Teachers can view enrollments in their groups" ON public.group_students;
CREATE POLICY "Teachers can view enrollments in their groups"
    ON public.group_students FOR SELECT
    TO authenticated
    USING (
        group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id())
        OR public.current_user_is_manager()
    );

DROP POLICY IF EXISTS "Admins can view and manage all attendance" ON public.attendance;
CREATE POLICY "Admins can view and manage all attendance"
    ON public.attendance FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
DROP POLICY IF EXISTS "Teachers can manage attendance for their groups" ON public.attendance;
CREATE POLICY "Teachers can manage attendance for their groups"
    ON public.attendance FOR ALL
    TO authenticated
    USING (group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id()))
    WITH CHECK (group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id()));

DROP POLICY IF EXISTS "Admins have full access to payments" ON public.payments;
CREATE POLICY "Admins have full access to payments"
    ON public.payments FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

DROP POLICY IF EXISTS "Admins can manage news" ON public.news;
CREATE POLICY "Admins can manage news"
    ON public.news FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

DROP POLICY IF EXISTS "Admins can manage all resources" ON public.resources;
CREATE POLICY "Admins can manage all resources"
    ON public.resources FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
DROP POLICY IF EXISTS "Teachers can manage resources for their groups" ON public.resources;
CREATE POLICY "Teachers can manage resources for their groups"
    ON public.resources FOR ALL
    TO authenticated
    USING (group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id()))
    WITH CHECK (group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id()));

DROP POLICY IF EXISTS "Admins can manage all quizzes" ON public.quizzes;
CREATE POLICY "Admins can manage all quizzes"
    ON public.quizzes FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
DROP POLICY IF EXISTS "Teachers can manage quizzes for their English groups" ON public.quizzes;
CREATE POLICY "Teachers can manage quizzes for their English groups"
    ON public.quizzes FOR ALL
    TO authenticated
    USING (group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id()))
    WITH CHECK (group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id()));

DROP POLICY IF EXISTS "Admins can view all submissions" ON public.quiz_submissions;
CREATE POLICY "Admins can view all submissions"
    ON public.quiz_submissions FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());
DROP POLICY IF EXISTS "Teachers can view submissions for their quizzes" ON public.quiz_submissions;
CREATE POLICY "Teachers can view submissions for their quizzes"
    ON public.quiz_submissions FOR SELECT
    TO authenticated
    USING (
        quiz_id IN (
            SELECT q.id
            FROM public.quizzes q
            JOIN public.groups g ON q.group_id = g.id
            WHERE g.teacher_id = public.current_teacher_id()
        )
    );

DROP POLICY IF EXISTS "Admins can manage token balances" ON public.student_tokens;
CREATE POLICY "Admins can manage token balances"
    ON public.student_tokens FOR ALL
    TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

DROP POLICY IF EXISTS "Course members can read resource files" ON storage.objects;
CREATE POLICY "Course members can read resource files"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups WHERE teacher_id = public.current_teacher_id()
                UNION
                SELECT group_id::text FROM public.group_students WHERE student_id = auth.uid()
            )
        )
    );

DROP POLICY IF EXISTS "Teachers can upload course resource files" ON storage.objects;
CREATE POLICY "Teachers can upload course resource files"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups WHERE teacher_id = public.current_teacher_id()
            )
        )
    );

DROP POLICY IF EXISTS "Teachers can update course resource files" ON storage.objects;
CREATE POLICY "Teachers can update course resource files"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups WHERE teacher_id = public.current_teacher_id()
            )
        )
    )
    WITH CHECK (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups WHERE teacher_id = public.current_teacher_id()
            )
        )
    );

DROP POLICY IF EXISTS "Teachers can delete course resource files" ON storage.objects;
CREATE POLICY "Teachers can delete course resource files"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups WHERE teacher_id = public.current_teacher_id()
            )
        )
    );
