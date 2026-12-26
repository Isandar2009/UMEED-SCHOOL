export type UserRole = 'admin' | 'teacher_assistant' | 'teacher' | 'student';

export type CourseName = 'English' | 'SAT' | 'Mathematics' | 'Computer Literacy';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export type PaymentStatus = 'paid' | 'pending' | 'overdue';

export type ResourceType = 'pdf' | 'video';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  is_active?: boolean;
  created_at: string;
}

export interface Course {
  id: string;
  name: CourseName;
  description: string;
  icon?: string;
  created_at?: string;
}

export interface Group {
  id: string;
  course_id: string;
  course_name?: CourseName;
  teacher_id: string;
  teacher_name?: string;
  assistant_ids?: string[];
  name: string; // e.g. "English Group-A", "SAT Intensive"
  schedule: string;
  schedule_days?: number[] | null;
  schedule_start_time?: string | null;
  schedule_end_time?: string | null;
  created_at?: string;
  student_count?: number;
}

export interface GroupStudent {
  id: string;
  group_id: string;
  student_id: string;
  student_name?: string;
  student_email?: string;
  enrolled_at: string;
}

export interface AttendanceRecord {
  id: string;
  group_id: string;
  student_id: string;
  student_name?: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  note?: string | null;
  marked_by?: string | null;
  updated_by?: string | null;
  updated_at?: string;
  marked_by_name?: string;
  updated_by_name?: string;
  created_at?: string;
}

export interface PaymentRecord {
  id: string;
  student_id: string;
  student_name?: string;
  student_email?: string;
  month: string; // e.g. "October 2026"
  amount: number;
  status: PaymentStatus;
  due_date: string;
  paid_at?: string | null;
  created_at?: string;
}

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  image_url?: string;
  expires_at?: string | null;
  notification_duration_seconds?: number | null;
  published_by?: string;
  author_name?: string;
  created_at: string;
  is_pinned?: boolean;
}

export interface ResourceItem {
  id: string;
  group_id: string;
  title: string;
  type: ResourceType;
  file_or_url: string;
  description?: string;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'multiple_choice' | 'short_answer';
  options?: string[]; // for multiple choice
  correct_answer?: string;
  points?: number;
}

export interface Quiz {
  id: string;
  group_id: string;
  group_name?: string;
  title: string;
  deadline: string; // ISO string
  token_reward: number; // e.g. 50 tokens
  passing_score: number; // default 70
  questions: QuizQuestion[];
  created_at?: string;
  is_expired?: boolean;
  has_submitted?: boolean;
  my_score?: number;
  my_tokens?: number;
}

export interface QuizSubmission {
  id: string;
  quiz_id: string;
  student_id: string;
  student_name?: string;
  score: number; // percentage (0 - 100)
  tokens_earned: number;
  answers: Record<string, string>;
  submitted_at: string;
}

export interface StudentTokens {
  student_id: string;
  student_name?: string;
  total_tokens: number;
  updated_at?: string;
}

export interface LeaderboardEntry {
  rank: number;
  student_id: string;
  student_name: string;
  avatar_url?: string;
  group_name?: string;
  total_tokens: number;
  quizzes_completed?: number;
}

export interface StudentOnlineSession {
  id: string;
  student_id: string;
  started_at: string;
  last_active_at: string;
  ended_at?: string | null;
  duration_seconds: number;
  is_online: boolean;
  created_at?: string;
}
