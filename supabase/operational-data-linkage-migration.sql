-- Apply after the base schema and account-management migrations.
-- Adds shared live-data fields and gives group assistants the same group-scoped access as teachers.

ALTER TABLE public.groups
    ADD COLUMN IF NOT EXISTS assistant_ids UUID[] NOT NULL DEFAULT '{}';

ALTER TABLE public.news
    ADD COLUMN IF NOT EXISTS is_pinned BOOLEAN NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.current_user_group_ids()
RETURNS UUID[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
    SELECT COALESCE(array_agg(g.id), '{}'::UUID[])
    FROM public.groups g
    WHERE g.teacher_id = auth.uid()
       OR auth.uid() = ANY(COALESCE(g.assistant_ids, '{}'::UUID[]));
$$;

DROP POLICY IF EXISTS "Admins can manage all groups" ON public.groups;
DROP POLICY IF EXISTS "Teachers can view and manage their assigned groups" ON public.groups;
DROP POLICY IF EXISTS "Students can view groups they are enrolled in" ON public.groups;
DROP POLICY IF EXISTS "Managers can manage all groups" ON public.groups;
DROP POLICY IF EXISTS "Teachers and assistants can manage assigned groups" ON public.groups;

CREATE POLICY "Managers can manage all groups"
    ON public.groups FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

CREATE POLICY "Teachers and assistants can manage assigned groups"
    ON public.groups FOR ALL TO authenticated
    USING (id = ANY(public.current_user_group_ids()))
    WITH CHECK (id = ANY(public.current_user_group_ids()));

CREATE POLICY "Students can view groups they are enrolled in"
    ON public.groups FOR SELECT TO authenticated
    USING (id IN (
        SELECT gs.group_id FROM public.group_students gs WHERE gs.student_id = auth.uid()
    ));

DROP POLICY IF EXISTS "Admins can manage group enrollments" ON public.group_students;
DROP POLICY IF EXISTS "Teachers can view enrollments in their groups" ON public.group_students;
DROP POLICY IF EXISTS "Students can view their own enrollments" ON public.group_students;
DROP POLICY IF EXISTS "Managers can manage group enrollments" ON public.group_students;
DROP POLICY IF EXISTS "Teachers and assistants can view assigned group enrollments" ON public.group_students;

CREATE POLICY "Managers can manage group enrollments"
    ON public.group_students FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

CREATE POLICY "Teachers and assistants can view assigned group enrollments"
    ON public.group_students FOR SELECT TO authenticated
    USING (group_id = ANY(public.current_user_group_ids()));

CREATE POLICY "Students can view their own enrollments"
    ON public.group_students FOR SELECT TO authenticated
    USING (student_id = auth.uid());

DROP POLICY IF EXISTS "Admins can view and manage all attendance" ON public.attendance;
DROP POLICY IF EXISTS "Teachers can manage attendance for their groups" ON public.attendance;
DROP POLICY IF EXISTS "Students can view their own attendance records" ON public.attendance;
DROP POLICY IF EXISTS "Managers can manage all attendance" ON public.attendance;
DROP POLICY IF EXISTS "Teachers and assistants can manage attendance for assigned groups" ON public.attendance;

CREATE POLICY "Managers can manage all attendance"
    ON public.attendance FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

CREATE POLICY "Teachers and assistants can manage attendance for assigned groups"
    ON public.attendance FOR ALL TO authenticated
    USING (group_id = ANY(public.current_user_group_ids()))
    WITH CHECK (group_id = ANY(public.current_user_group_ids()));

CREATE POLICY "Students can view their own attendance records"
    ON public.attendance FOR SELECT TO authenticated
    USING (student_id = auth.uid());

DROP POLICY IF EXISTS "Admins can manage all resources" ON public.resources;
DROP POLICY IF EXISTS "Teachers can manage resources for their groups" ON public.resources;
DROP POLICY IF EXISTS "Students can view resources of their enrolled groups" ON public.resources;
DROP POLICY IF EXISTS "Managers can manage all resources" ON public.resources;
DROP POLICY IF EXISTS "Teachers and assistants can manage resources for assigned groups" ON public.resources;

CREATE POLICY "Managers can manage all resources"
    ON public.resources FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

CREATE POLICY "Teachers and assistants can manage resources for assigned groups"
    ON public.resources FOR ALL TO authenticated
    USING (group_id = ANY(public.current_user_group_ids()))
    WITH CHECK (group_id = ANY(public.current_user_group_ids()));

CREATE POLICY "Students can view resources of their enrolled groups"
    ON public.resources FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.group_students gs
        WHERE gs.group_id = resources.group_id AND gs.student_id = auth.uid()
    ));

DROP POLICY IF EXISTS "Admins can manage all quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Teachers can manage quizzes for their English groups" ON public.quizzes;
DROP POLICY IF EXISTS "Students can view quizzes for their enrolled groups" ON public.quizzes;
DROP POLICY IF EXISTS "Managers can manage all quizzes" ON public.quizzes;
DROP POLICY IF EXISTS "Teachers and assistants can manage quizzes for assigned groups" ON public.quizzes;

CREATE POLICY "Managers can manage all quizzes"
    ON public.quizzes FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

CREATE POLICY "Teachers and assistants can manage quizzes for assigned groups"
    ON public.quizzes FOR ALL TO authenticated
    USING (group_id = ANY(public.current_user_group_ids()))
    WITH CHECK (group_id = ANY(public.current_user_group_ids()));

CREATE POLICY "Students can view quizzes for their enrolled groups"
    ON public.quizzes FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.group_students gs
        WHERE gs.group_id = quizzes.group_id AND gs.student_id = auth.uid()
    ));

DROP POLICY IF EXISTS "Admins can view all submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Teachers can view submissions for their quizzes" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Students can insert and view their own quiz submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Managers can manage all submissions" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Teachers and assistants can view submissions for assigned groups" ON public.quiz_submissions;
DROP POLICY IF EXISTS "Students can manage only their own submissions" ON public.quiz_submissions;

CREATE POLICY "Managers can manage all submissions"
    ON public.quiz_submissions FOR ALL TO authenticated
    USING (public.current_user_is_manager())
    WITH CHECK (public.current_user_is_manager());

CREATE POLICY "Teachers and assistants can view submissions for assigned groups"
    ON public.quiz_submissions FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.quizzes q
        WHERE q.id = quiz_submissions.quiz_id
          AND q.group_id = ANY(public.current_user_group_ids())
    ));

CREATE POLICY "Students can manage only their own submissions"
    ON public.quiz_submissions FOR ALL TO authenticated
    USING (student_id = auth.uid())
    WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "Course members can read resource files" ON storage.objects;
CREATE POLICY "Course members can read resource files"
    ON storage.objects FOR SELECT TO authenticated
    USING (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups
                WHERE id = ANY(public.current_user_group_ids())
                UNION
                SELECT group_id::text FROM public.group_students WHERE student_id = auth.uid()
            )
        )
    );

DROP POLICY IF EXISTS "Teachers can upload course resource files" ON storage.objects;
DROP POLICY IF EXISTS "Teachers and assistants can upload course resource files" ON storage.objects;
CREATE POLICY "Teachers and assistants can upload course resource files"
    ON storage.objects FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups
                WHERE id = ANY(public.current_user_group_ids())
            )
        )
    );

DROP POLICY IF EXISTS "Teachers can update course resource files" ON storage.objects;
DROP POLICY IF EXISTS "Teachers and assistants can update course resource files" ON storage.objects;
CREATE POLICY "Teachers and assistants can update course resource files"
    ON storage.objects FOR UPDATE TO authenticated
    USING (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups
                WHERE id = ANY(public.current_user_group_ids())
            )
        )
    )
    WITH CHECK (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups
                WHERE id = ANY(public.current_user_group_ids())
            )
        )
    );

DROP POLICY IF EXISTS "Teachers can delete course resource files" ON storage.objects;
DROP POLICY IF EXISTS "Teachers and assistants can delete course resource files" ON storage.objects;
CREATE POLICY "Teachers and assistants can delete course resource files"
    ON storage.objects FOR DELETE TO authenticated
    USING (
        bucket_id = 'course-resources'
        AND (
            public.current_user_is_manager()
            OR split_part(name, '/', 1) IN (
                SELECT id::text FROM public.groups
                WHERE id = ANY(public.current_user_group_ids())
            )
        )
    );
