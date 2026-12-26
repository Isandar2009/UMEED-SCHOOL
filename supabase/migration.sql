    -- ====================================================================
    -- UMEED SCHOOL LEARNING MANAGEMENT SYSTEM (LMS)
    -- Database Migration Script for Supabase (PostgreSQL)
    -- ====================================================================

    -- 1. EXTENSIONS
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

    -- 2. CUSTOM ENUM TYPES
    DO $$ BEGIN
        CREATE TYPE user_role AS ENUM ('admin', 'teacher_assistant', 'teacher', 'student');
    EXCEPTION
        WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
        CREATE TYPE course_name_type AS ENUM ('English', 'SAT', 'Mathematics', 'Computer Literacy');
    EXCEPTION
        WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
        CREATE TYPE attendance_status AS ENUM ('present', 'absent', 'late');
    EXCEPTION
        WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
        CREATE TYPE payment_status AS ENUM ('paid', 'pending', 'overdue');
    EXCEPTION
        WHEN duplicate_object THEN null;
    END $$;

    DO $$ BEGIN
        CREATE TYPE resource_type AS ENUM ('pdf', 'video');
    EXCEPTION
        WHEN duplicate_object THEN null;
    END $$;

    -- 3. TABLES DEFINITIONS

    -- Table 1: profiles
    CREATE TABLE IF NOT EXISTS public.profiles (
        id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role user_role NOT NULL DEFAULT 'student',
        avatar_url TEXT,
        assigned_teacher_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    ALTER TABLE public.profiles
        ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
        ADD COLUMN IF NOT EXISTS assigned_teacher_id UUID REFERENCES public.profiles(id) ON DELETE RESTRICT;

    -- Table 2: courses (Strictly 4 courses)
    CREATE TABLE IF NOT EXISTS public.courses (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name TEXT NOT NULL UNIQUE CHECK (name IN ('English', 'SAT', 'Mathematics', 'Computer Literacy')),
        description TEXT,
        icon TEXT DEFAULT 'BookOpen',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- Table 3: groups
    CREATE TABLE IF NOT EXISTS public.groups (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
        teacher_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        schedule TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- Table 4: group_students
    CREATE TABLE IF NOT EXISTS public.group_students (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
        student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
        enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
        UNIQUE(group_id, student_id)
    );

    -- Table 5: attendance
    CREATE TABLE IF NOT EXISTS public.attendance (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
        student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        status attendance_status NOT NULL DEFAULT 'present',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
        UNIQUE(group_id, student_id, date)
    );

    -- Table 6: payments
    CREATE TABLE IF NOT EXISTS public.payments (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
        month TEXT NOT NULL,
        amount NUMERIC(10, 2) NOT NULL DEFAULT 450000.00,
        status payment_status NOT NULL DEFAULT 'pending',
        due_date DATE NOT NULL,
        paid_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- Table 7: news (Center-wide announcements)
    CREATE TABLE IF NOT EXISTS public.news (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        image_url TEXT,
        expires_at TIMESTAMP WITH TIME ZONE,
        notification_duration_seconds INTEGER
            CHECK (notification_duration_seconds IS NULL OR notification_duration_seconds BETWEEN 5 AND 120),
        published_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- Table 8: resources (PDF and Video materials)
    CREATE TABLE IF NOT EXISTS public.resources (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        type resource_type NOT NULL DEFAULT 'pdf',
        file_or_url TEXT NOT NULL,
        description TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- Table 9: quizzes (Exclusive to English Course)
    CREATE TABLE IF NOT EXISTS public.quizzes (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        group_id UUID NOT NULL REFERENCES public.groups(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        deadline TIMESTAMP WITH TIME ZONE NOT NULL,
        token_reward INT NOT NULL DEFAULT 50,
        passing_score INT NOT NULL DEFAULT 70,
        questions JSONB NOT NULL DEFAULT '[]'::jsonb,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- Table 10: quiz_submissions
    CREATE TABLE IF NOT EXISTS public.quiz_submissions (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        quiz_id UUID NOT NULL REFERENCES public.quizzes(id) ON DELETE CASCADE,
        student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
        score INT NOT NULL,
        tokens_earned INT NOT NULL DEFAULT 0,
        answers JSONB,
        submitted_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
        UNIQUE(quiz_id, student_id)
    );

    -- Table 11: student_tokens (English Only Gamified Wallet)
    CREATE TABLE IF NOT EXISTS public.student_tokens (
        student_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
        total_tokens INT NOT NULL DEFAULT 0,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
    );

    -- 4. DATABASE TRIGGERS & FUNCTIONS

    -- Trigger Function: Auto-create profile upon auth.users signup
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

        -- If the new user is a student, initialize their token wallet
        IF assigned_role = 'student' THEN
            INSERT INTO public.student_tokens (student_id, total_tokens)
            VALUES (NEW.id, 0)
            ON CONFLICT (student_id) DO NOTHING;
        END IF;

        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;

    DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
    CREATE TRIGGER on_auth_user_created
        AFTER INSERT ON auth.users
        FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

    -- Trigger Function: Automatically credit student_tokens when a quiz submission is inserted
    CREATE OR REPLACE FUNCTION public.handle_quiz_submission_tokens()
    RETURNS TRIGGER AS $$
    BEGIN
        IF NEW.tokens_earned > 0 THEN
            INSERT INTO public.student_tokens (student_id, total_tokens, updated_at)
            VALUES (NEW.student_id, NEW.tokens_earned, timezone('utc'::text, now()))
            ON CONFLICT (student_id) DO UPDATE
            SET total_tokens = public.student_tokens.total_tokens + EXCLUDED.total_tokens,
                updated_at = timezone('utc'::text, now());
        END IF;
        RETURN NEW;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;

    DROP TRIGGER IF EXISTS on_quiz_submitted ON public.quiz_submissions;
    CREATE TRIGGER on_quiz_submitted
        AFTER INSERT ON public.quiz_submissions
        FOR EACH ROW EXECUTE FUNCTION public.handle_quiz_submission_tokens();

    -- 5. ROW LEVEL SECURITY (RLS) POLICIES

    -- Enable RLS on all tables
    ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.group_students ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.news ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.quiz_submissions ENABLE ROW LEVEL SECURITY;
    ALTER TABLE public.student_tokens ENABLE ROW LEVEL SECURITY;

    -- Helper security functions
    CREATE OR REPLACE FUNCTION public.current_user_role()
    RETURNS user_role AS $$
        SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = true;
    $$ LANGUAGE sql STABLE SECURITY DEFINER;

    CREATE OR REPLACE FUNCTION public.current_user_is_manager()
    RETURNS BOOLEAN AS $$
        SELECT EXISTS (
            SELECT 1 FROM public.profiles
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

    -- Profiles Policies
    CREATE POLICY "Public profiles are viewable by authenticated users"
        ON public.profiles FOR SELECT
        TO authenticated
        USING (true);

    CREATE POLICY "Users can update their own profile"
        ON public.profiles FOR UPDATE
        TO authenticated
        USING (id = auth.uid())
        WITH CHECK (
            id = auth.uid()
            AND role = public.current_user_role()
            AND is_active = true
            AND assigned_teacher_id IS NOT DISTINCT FROM public.current_user_assigned_teacher_id()
        );

    CREATE POLICY "Admins have full access to profiles"
        ON public.profiles FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    -- Courses Policies
    CREATE POLICY "Anyone authenticated can view courses"
        ON public.courses FOR SELECT
        TO authenticated
        USING (true);

    CREATE POLICY "Admins can manage courses"
        ON public.courses FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    -- Groups Policies
    CREATE POLICY "Admins can manage all groups"
        ON public.groups FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    CREATE POLICY "Teachers can view and manage their assigned groups"
        ON public.groups FOR ALL
        TO authenticated
        USING (teacher_id = public.current_teacher_id() OR public.current_user_is_manager());

    CREATE POLICY "Students can view groups they are enrolled in"
        ON public.groups FOR SELECT
        TO authenticated
        USING (
            id IN (SELECT group_id FROM public.group_students WHERE student_id = auth.uid())
        );

    -- Group Students Policies
    CREATE POLICY "Admins can manage group enrollments"
        ON public.group_students FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    CREATE POLICY "Teachers can view enrollments in their groups"
        ON public.group_students FOR SELECT
        TO authenticated
        USING (
            group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id())
            OR public.current_user_is_manager()
        );

    CREATE POLICY "Students can view their own enrollments"
        ON public.group_students FOR SELECT
        TO authenticated
        USING (student_id = auth.uid());

    -- Attendance Policies
    CREATE POLICY "Admins can view and manage all attendance"
        ON public.attendance FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    CREATE POLICY "Teachers can manage attendance for their groups"
        ON public.attendance FOR ALL
        TO authenticated
        USING (
            group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id())
        );

    CREATE POLICY "Students can view their own attendance records"
        ON public.attendance FOR SELECT
        TO authenticated
        USING (student_id = auth.uid());

    -- Payments Policies
    CREATE POLICY "Admins have full access to payments"
        ON public.payments FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    CREATE POLICY "Students can view their own payments"
        ON public.payments FOR SELECT
        TO authenticated
        USING (student_id = auth.uid());

    -- News Policies
    CREATE POLICY "Everyone can read news"
        ON public.news FOR SELECT
        TO authenticated
        USING (true);

    CREATE POLICY "Admins can manage news"
        ON public.news FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    -- Resources Policies
    CREATE POLICY "Admins can manage all resources"
        ON public.resources FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    CREATE POLICY "Teachers can manage resources for their groups"
        ON public.resources FOR ALL
        TO authenticated
        USING (
            group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id())
        );

    CREATE POLICY "Students can view resources of their enrolled groups"
        ON public.resources FOR SELECT
        TO authenticated
        USING (
            group_id IN (SELECT group_id FROM public.group_students WHERE student_id = auth.uid())
        );

    -- Quizzes Policies (English Course Only)
    CREATE POLICY "Admins can manage all quizzes"
        ON public.quizzes FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    CREATE POLICY "Teachers can manage quizzes for their English groups"
        ON public.quizzes FOR ALL
        TO authenticated
        USING (
            group_id IN (SELECT id FROM public.groups WHERE teacher_id = public.current_teacher_id())
        );

    CREATE POLICY "Students can view quizzes for their enrolled groups"
        ON public.quizzes FOR SELECT
        TO authenticated
        USING (
            group_id IN (SELECT group_id FROM public.group_students WHERE student_id = auth.uid())
        );

    -- Quiz Submissions Policies
    CREATE POLICY "Admins can view all submissions"
        ON public.quiz_submissions FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    CREATE POLICY "Teachers can view submissions for their quizzes"
        ON public.quiz_submissions FOR SELECT
        TO authenticated
        USING (
            quiz_id IN (
                SELECT q.id FROM public.quizzes q
                JOIN public.groups g ON q.group_id = g.id
                WHERE g.teacher_id = public.current_teacher_id()
            )
        );

    CREATE POLICY "Students can insert and view their own quiz submissions"
        ON public.quiz_submissions FOR ALL
        TO authenticated
        USING (student_id = auth.uid())
        WITH CHECK (student_id = auth.uid());

    -- Student Tokens Policies (English Leaderboard)
    CREATE POLICY "Anyone authenticated can view student tokens for rankings"
        ON public.student_tokens FOR SELECT
        TO authenticated
        USING (true);

    CREATE POLICY "Admins can manage token balances"
        ON public.student_tokens FOR ALL
        TO authenticated
        USING (public.current_user_is_manager());

    -- 6. DEFAULT SEED DATA (Strictly 4 Courses)
    INSERT INTO public.courses (name, description, icon) VALUES
    ('English', 'Comprehensive English mastery: Grammar, Vocabulary, IELTS/CEFR prep, quizzes and token rewards', 'Award'),
    ('SAT', 'High-level SAT preparation covering Math, Reading, and Writing with mock analysis', 'GraduationCap'),
    ('Mathematics', 'Rigorous mathematics from fundamentals to advanced problem solving and logic', 'Calculator'),
    ('Computer Literacy', 'Essential digital skills, programming basics, web development, and productivity tools', 'Laptop')
    ON CONFLICT (name) DO NOTHING;

    -- 7. PRIVATE STORAGE FOR TEACHER-UPLOADED COURSE MATERIALS
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
        'course-resources',
        'course-resources',
        false,
        524288000,
        ARRAY['application/pdf', 'video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska', 'video/ogg']
    )
    ON CONFLICT (id) DO UPDATE
    SET public = false,
        file_size_limit = EXCLUDED.file_size_limit,
        allowed_mime_types = EXCLUDED.allowed_mime_types;

    DROP POLICY IF EXISTS "Course members can read resource files" ON storage.objects;
    CREATE POLICY "Course members can read resource files"
        ON storage.objects FOR SELECT
        TO authenticated
        USING (
            bucket_id = 'course-resources'
            AND (
                public.current_user_is_manager()
                OR split_part(name, '/', 1) IN (
                    SELECT id::text
                    FROM public.groups
                    WHERE teacher_id = public.current_teacher_id()
                    UNION
                    SELECT group_id::text
                    FROM public.group_students
                    WHERE student_id = auth.uid()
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
