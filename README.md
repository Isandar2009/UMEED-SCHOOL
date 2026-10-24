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
- **Full UI Translation:** All roles, dashboards, sidebars, attendance statuses (`Hozir` / `Kechikkan` / `Yo'q`), payment banners (`To'langan` / `Kutilmoqda` / `Muddati o'tgan`), and English quizzes are translated.
- **Persistent State:** Saves the user's preferred language in `localStorage` automatically.

---

### 2. Strictly Supported 3 Roles (Role-Based Access Control - RBAC)
1. **`admin` (Administrator / Rahbariyat)**
   - **System Overview:** Total students, teachers, active cohorts, token circulation, and tuition collection rate
   - **User & Role Management:** Assign teachers to courses/groups, enroll and unenroll students into specific groups (e.g., *English Group-A*, *SAT High Score*)
   - **Payment Tracker:** Manage tuition statuses (`Paid`, `Pending`, `Overdue`), adjust student fee deadlines, and issue invoices
   - **News & Announcements Hub:** Publish, pin, edit, and delete center-wide announcements with thumbnail image previews
2. **`teacher` (O'qituvchi)**
   - **Group Isolation:** Teachers **only** see groups and students assigned to their specific subjects
   - **Daily Attendance Tracker:** Mark presence (`Present`, `Late`, `Absent`) with date picker and 1-click "Mark All Present"
   - **English Quiz Engine (Exclusive to English teachers):** Create multiple-choice and short-answer quizzes, set hard expiration deadlines, and define token reward pools
   - **Resource Management:** Upload PDF textbooks/handouts and embed playable video masterclasses (YouTube / Vimeo)
3. **`student` (O'quvchi)**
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
| `attendance` | Daily status records (`present`, `absent`, `late`) per student and group |
| `payments` | Tuition records with statuses (`paid`, `pending`, `overdue`), amounts, and due dates |
| `news` | Center-wide announcements published by administrators |
| `resources` | PDF study documents and embedded video lecture URLs |
| `quizzes` | English quizzes with JSONB questions, deadlines, and token rewards |
| `quiz_submissions` | Student quiz scores, answers, and credited tokens |
| `student_tokens` | Gamified wallet storing cumulative English tokens per student |

### Triggers & Security
- **`on_auth_user_created`**: Automatically inserts metadata into `public.profiles` and initializes `student_tokens` when a user signs up.
- **`on_quiz_submitted`**: Automatically adds `tokens_earned` to `public.student_tokens.total_tokens` upon quiz completion.
- **Row Level Security (RLS)**: Strict policies restricting teachers to their assigned groups, students to their enrolled cohorts, and granting admins full oversight.

---

## 🚀 Quick Start Guide

### 1. Run the Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:3000`.

### 2. Instant Demo Mode (No Setup Required)
The application works immediately out-of-the-box with **Interactive Demo Mode**, including pre-loaded sample data:
- **Administrator**: `admin@umeed.uz` (Password: any)
- **English Teacher**: `teacher.english@umeed.uz` (Password: any)
- **SAT & Math Teacher**: `teacher.math@umeed.uz` (Password: any)
- **Student**: `bobur@student.umeed.uz` (Password: any)

*Tip:* You can also click the **"Quick 1-Click Role Logins"** buttons on the login screen or use the **"Switch Role"** dropdown in the top navbar.

### 3. Connecting Your Supabase Project (Optional)
1. In the app's top navigation bar, click the **"Database"** button.
2. Go to the **"SQL Migration Script"** tab and click **"Copy Entire SQL Migration"**.
3. Paste and run it in your [Supabase SQL Editor](https://supabase.com/dashboard).
4. Enter your `Project URL` and `Anon Public Key` in the modal or in `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
5. Click **"Save & Connect"**. The application will instantly switch to live Supabase Auth and Database!

---

## 🛠️ Tech Stack
- **Frontend:** React 18, TypeScript, Vite
- **Styling:** Tailwind CSS (Dark slate theme with glowing accents)
- **Icons:** Lucide React
- **Animations:** Canvas Confetti, CSS transitions
- **Routing:** React Router v6 (with strict RBAC route guards)
- **Backend / Database:** Supabase (Auth, PostgreSQL, Row Level Security, Triggers)
