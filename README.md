# 🎓 UMEED SCHOOL — Learning Management System (LMS)

A modern full-stack Learning Management System (LMS) built with **React**, **TypeScript**, **Tailwind CSS**, **Lucide React Icons**, and **Supabase (PostgreSQL with Row Level Security, Auth, Storage, and Triggers)**.

---

## 🌟 Key System Highlights

### 1. Strictly Supported 4 Core Courses
1. **English (Exclusive Gamified Features)**
   - 🎯 Automated Quiz Engine with strict deadline timers
   - 🪙 Real-time Token Rewards Wallet (e.g. +50-75 tokens per quiz)
   - 🏆 Group-level & Center-wide Leaderboards with Gold, Silver, Bronze podium badges
   - 🎁 Academic scholarship and exam voucher progression
2. **SAT**
   - Official practice tests, Desmos calculator masterclasses, Reading/Math modules
3. **Mathematics**
   - Higher algebra, Olympiad problem sets, and trigonometric workbooks
4. **Computer Literacy**
   - Web development fundamentals, modern office productivity, and IT skills

---

### 🌐 Bilingual Localization (O'zbekcha 🇺🇿 va English 🇬🇧)
- **Instant Language Switcher:** Available globally via the top navigation bar and authentication screens.
- **Full UI Translation:** All roles, dashboards, sidebars, attendance statuses (`Keldi` / `Kelmadi` / `Kechikdi` / `Sababli`), payment banners (`To'langan` / `Kutilmoqda` / `Muddati o'tgan`), and English quizzes are translated.
- **Persistent State:** Saves the user's preferred language in `localStorage` automatically.

---

### 2. Supported Roles (Role-Based Access Control - RBAC)
1. **`admin` (Manager / Rahbariyat)**
   - **System Overview:** Total students, teachers, active cohorts, token circulation, and tuition collection rate
   - **Account Management:** Invite accounts, edit names/emails/roles, assign teachers and students to groups, deactivate/reactivate accounts, send password reset emails, and permanently delete accounts
   - **Payment Tracker:** Manage tuition statuses (`Paid`, `Pending`, `Overdue`), adjust student fee deadlines, and issue invoices
   - **Attendance:** Review all groups, filter and export attendance, identify low-attendance students, and correct records with an audit trail
   - **News & Announcements Hub:** Publish, pin, edit, and delete center-wide announcements with thumbnail image previews
2. **`teacher` (O'qituvchi)**
   - **Group Isolation:** Teachers **only** see groups and students assigned to their specific subjects
   - **Daily Attendance Tracker:** Mark presence (`Present`, `Late`, `Absent`) with date picker and 1-click "Mark All Present"
   - **English Quiz Engine (Exclusive to English teachers):** Create multiple-choice and short-answer quizzes, set hard expiration deadlines, and define token reward pools
   - **Resource Management:** Upload PDF textbooks/handouts and embed playable video masterclasses (YouTube / Vimeo)
3. **`teacher_assistant` (O'qituvchi yordamchisi)**
   - Assigned directly to one or more groups by a manager and can use teacher tools for those groups
4. **`student` (O'quvchi)**
   - **Course Selector Switcher:** Dynamically switch views between enrolled subjects (English, SAT, Math, Computer Literacy)
   - **Payment Status Banner:** Immediate visual alert (`Paid` / `Pending Due Date` / `Overdue Warning`)
   - **Personal Attendance Log:** Real-time attendance percentage, historical attendance records, and remaining paid lessons counter (out of 12)
   - **Digital Library & Lessons:** Download course PDFs and stream embedded video lectures
   - **English Quiz Center & Player:** Interactive quiz solver with stepper, countdown timer, instant grading, token crediting, and confetti animation
   - **English Leaderboards:** Group and center-wide token rankings with podium badges
   - **News Feed:** Official announcements with reader modal

---

## 🗄️ Database Architecture (Supabase PostgreSQL)

The project includes the full SQL migration script located in [`supabase/migration.sql`](./supabase/migration.sql) containing:

### Tables
| Table | Description |
|---|---|
| `profiles` | User metadata linked to `auth.users`, storing `full_name`, `email`, `role`, and `avatar_url` |
| `courses` | 4 strictly supported subjects ('English', 'SAT', 'Mathematics', 'Computer Literacy') |
| `groups` | Class cohorts linked to courses and assigned teachers |
| `group_students` | Many-to-many enrollment mapping between cohorts and students |
| `attendance` | Daily status records (`present`, `absent`, `late`, `excused`) per student and group, with notes and correction metadata |
| `attendance_audit` | Manager-readable snapshots of attendance creation and corrections |
| `payments` | Tuition records with statuses (`paid`, `pending`, `overdue`), amounts, and due dates |
| `news` | Center-wide announcements published by managers |
| `resources` | PDF study documents and embedded video lecture URLs |
| `quizzes` | English quizzes with JSONB questions, deadlines, and token rewards |
| `quiz_answer_keys` | Private server-side correct answers for English quizzes |
| `quiz_submissions` | Student quiz scores, answers, and credited tokens |
| `student_tokens` | Gamified wallet storing cumulative English tokens per student |

### Triggers & Security
- **`on_auth_user_created`**: Automatically inserts metadata into `public.profiles` and initializes `student_tokens` when a user signs up.
- **`on_quiz_submitted`**: Automatically adds `tokens_earned` to `public.student_tokens.total_tokens` upon quiz completion.
- **Row Level Security (RLS)**: Policies restrict manager operations, teachers to assigned groups, and students to enrolled cohorts.

---

## 🚀 Quick Start Guide

### 1. Run the Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

### 2. Connect Your Supabase Project (Required)
1. On the login screen, click **"Connect database"**.
2. Go to the **"SQL Migration Script"** tab and click **"Copy Entire SQL Migration"**.
3. Paste and run it in your [Supabase SQL Editor](https://supabase.com/dashboard).
4. Enter your `Project URL` and `Anon Public Key` in the modal or in `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Click **"Save & Connect"**. Supabase is required for authentication and account access; there is no local demo login.

### Account Administration Setup
1. Run `supabase/account-management-migration.sql` in the Supabase SQL Editor. It adds account active status and blocks uninvited sign-ups. For a brand-new project, run `supabase/migration.sql` first.
2. Run `supabase/invitation-only-migration.sql` to secure uninvited account creation and clean up legacy role assignments.
3. Run `supabase/registration-pin-migration.sql` to enable secure PIN-based self-registration for students, teachers, and teacher assistants. Manager accounts remain invitation-only.
4. Run `supabase/operational-data-linkage-migration.sql` so announcements, course materials, group assignments, attendance, quizzes, and assistant permissions work across accounts.
5. Run `supabase/recurring-payment-migration.sql` so marking an invoice paid creates the next month's invoice automatically.
6. Run `supabase/security-hardening-migration.sql` after the previous migrations. It removes quiz answer keys from student-readable rows, restricts submission writes to the server, scopes profile access, and configures five-attempt PIN locks, 90-day PIN expiry, and a 100-use limit.
7. Run `supabase/manager-attendance-migration.sql` to add excused attendance, notes, manager corrections, and an audit trail. Managers can read all attendance; teachers and assistants remain limited to enrolled students in assigned groups.
8. To replace existing profile pictures with the default Profile avatar, run `supabase/avatar-default-migration.sql` once.
9. Install the Supabase CLI and deploy the Edge Functions:
   ```bash
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy manage-account
   supabase functions deploy register-with-pin
   supabase functions deploy submit-quiz
   ```
   Supabase supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. Never put the service-role key in the browser or `.env` files served to clients.
10. In Supabase Auth settings, enable email confirmations and configure email/SMTP delivery. Add `https://your-site.example/accept-invite`, `https://your-site.example/reset-password`, and `https://your-site.example/login` to allowed redirect URLs, and set the function secret `SITE_URL` to your site's origin.
11. Open **Manager > User Management** and set a separate six-digit PIN for each self-registration role. PINs are bcrypt-hashed, never returned by APIs, expire after 90 days or 100 successful registrations, and are protected by a five-failure per-IP and per-device 15-minute lock. A valid PIN creates a short-lived, single-use registration ticket bound to the selected email and role. New accounts must confirm email before signing in. Manager accounts are still invitation-only. Teacher assistants are assigned directly to groups by a manager.

### Teacher File Uploads
- Teachers can upload PDF files and video files up to 500 MB, or continue using external links.
- Files are stored in the private `course-resources` bucket. Run the updated migration script to create the bucket and its access policies.

### Personal Account Settings
- Click your avatar/name in the top navigation to open account settings.
- Update your display name, choose from the 18 included avatar images, change the site language, and change your password.
- Password changes are handled by Supabase Auth.

---

## 🛠️ Tech Stack
- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS (Dark slate theme with glowing accents)
- **Icons:** Lucide React
- **Animations:** Canvas Confetti, CSS transitions
- **Routing:** React Router v6 (with strict RBAC route guards)
- **Backend / Database:** Supabase (Auth, PostgreSQL, Row Level Security, Triggers)
