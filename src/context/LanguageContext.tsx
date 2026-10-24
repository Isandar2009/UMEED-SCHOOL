import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'uz' | 'en';

export const translations = {
  // Navigation & Common
  app_name: {
    en: 'UMEED SCHOOL',
    uz: 'UMEED SCHOOL'
  },
  app_subtitle: {
    en: 'Center for Academic Excellence & English Mastery',
    uz: 'Akademik mukammallik va Ingliz tili markazi'
  },
  lms_badge: {
    en: 'LMS 2.0',
    uz: 'LMS 2.0'
  },
  database_label: {
    en: 'Database:',
    uz: 'Maʼlumotlar bazasi:'
  },
  demo_mode_badge: {
    en: 'Demo Mode',
    uz: 'Demo Rejim'
  },
  supabase_badge: {
    en: 'Supabase RLS',
    uz: 'Supabase RLS'
  },
  quick_demo_switcher: {
    en: 'Quick Demo Switcher',
    uz: 'Tezkor Demo Almashgich'
  },
  switch_role: {
    en: 'Switch Role',
    uz: 'Rolni tanlash'
  },
  sign_out: {
    en: 'Sign Out',
    uz: 'Chiqish'
  },
  academic_hub: {
    en: 'UMEED Academic Hub',
    uz: 'UMEED Akademik Markazi'
  },
  session_active: {
    en: 'Term 2026 • Session Active',
    uz: '2026-mavsum • Faol Darslar'
  },

  // Roles
  role_admin: {
    en: 'Administrator',
    uz: 'Administrator (Rahbariyat)'
  },
  role_teacher: {
    en: "Teacher (O'qituvchi)",
    uz: "O'qituvchi"
  },
  role_student: {
    en: "Student (O'quvchi)",
    uz: "O'quvchi"
  },

  // Attendance Statuses
  att_present: {
    en: 'Present',
    uz: 'Hozir'
  },
  att_late: {
    en: 'Late',
    uz: 'Kechikkan'
  },
  att_absent: {
    en: 'Absent',
    uz: "Yo'q"
  },

  // Payment Statuses
  pay_paid: {
    en: 'Paid',
    uz: "To'langan"
  },
  pay_pending: {
    en: 'Pending',
    uz: "Kutilmoqda"
  },
  pay_overdue: {
    en: 'Overdue',
    uz: "Muddati o'tgan"
  },

  // Navigation Links
  nav_admin_controls: {
    en: 'Administrator Controls',
    uz: 'Administrator Boshqaruvi'
  },
  nav_teacher_workstation: {
    en: 'Teacher Workstation',
    uz: "O'qituvchi Kabineti"
  },
  nav_student_workspace: {
    en: 'Student Workspace',
    uz: "O'quvchi Xonasi"
  },
  nav_system_overview: {
    en: 'System Overview',
    uz: 'Tizim Sharhi'
  },
  nav_user_mgmt: {
    en: 'User & Role Mgmt',
    uz: 'Foydalanuvchilar va Rollar'
  },
  nav_course_groups: {
    en: 'Course Groups',
    uz: 'Kurs Guruhlari'
  },
  nav_payment_tracker: {
    en: 'Payment Tracker',
    uz: "To'lovlar Nazorati"
  },
  nav_news_mgmt: {
    en: 'News & Announcements',
    uz: "Yangiliklar va E'lonlar"
  },
  nav_attendance_tracker: {
    en: 'Attendance Tracker',
    uz: 'Davomat Jurnali'
  },
  nav_quiz_engine: {
    en: 'Quiz Engine (English)',
    uz: 'Test Tizimi (Ingliz tili)'
  },
  nav_resource_mgmt: {
    en: 'Resource Management',
    uz: 'Darsliklar va Resurslar'
  },
  nav_student_dashboard: {
    en: 'Learning Center',
    uz: "O'quv Markazi"
  },
  nav_quiz_center: {
    en: 'Quiz Center (English)',
    uz: 'Test Markazi (Ingliz tili)'
  },
  nav_rankings: {
    en: 'Leaderboard & Rankings',
    uz: 'Reyting va Liderlar'
  },
  nav_digital_library: {
    en: 'Digital Library & Lessons',
    uz: 'Raqamli Kutubxona va Darslar'
  },
  nav_attendance_log: {
    en: 'Attendance Log',
    uz: 'Mening Davomatim'
  },
  nav_center_news: {
    en: 'Center News Feed',
    uz: "Markaz E'lonlari"
  },

  // Auth pages
  auth_login_title: {
    en: 'Sign In to Your Account',
    uz: 'Tizimga kirish'
  },
  auth_login_subtitle: {
    en: 'Learning Management System & Academic Center',
    uz: 'Akademik Taʼlim va Oʻquv Markazi Tizimi'
  },
  auth_email_label: {
    en: 'Email Address',
    uz: 'Elektron Pochta'
  },
  auth_password_label: {
    en: 'Password',
    uz: 'Parol'
  },
  auth_sign_in_btn: {
    en: 'Sign In',
    uz: 'Kirish'
  },
  auth_quick_logins: {
    en: 'Quick 1-Click Role Logins',
    uz: '1-Bosishda Sinov Qilish (Tezkor Kirish)'
  },
  auth_no_account: {
    en: "Don't have an account yet?",
    uz: "Hali hisobingiz yo'qmi?"
  },
  auth_create_account: {
    en: 'Create an account',
    uz: "Ro'yxatdan o'tish"
  },
  auth_signup_title: {
    en: 'Create UMEED Account',
    uz: "UMEED Hisobini Yaratish"
  },
  auth_signup_subtitle: {
    en: 'Join our learning community as a Student or Teacher',
    uz: "Bizning ta'lim tizimimizga O'quvchi yoki O'qituvchi sifatida qo'shiling"
  },
  auth_fullname_label: {
    en: 'Full Name',
    uz: 'Ism va Familiya'
  },
  auth_role_select_label: {
    en: 'I am registering as:',
    uz: 'Qaysi rolda roʻyxatdan oʻtasiz:'
  },
  auth_student_role: {
    en: 'Student',
    uz: "O'quvchi"
  },
  auth_teacher_role: {
    en: 'Teacher',
    uz: "O'qituvchi"
  },
  auth_complete_reg: {
    en: 'Complete Registration',
    uz: "Ro'yxatdan o'tishni yakunlash"
  },
  auth_already_have_account: {
    en: 'Already have an account?',
    uz: 'Allaqachon hisobingiz bormi?'
  },

  // Admin Dashboard
  admin_overview_title: {
    en: 'Administrator Center',
    uz: 'Administrator Markazi'
  },
  admin_overview_subtitle: {
    en: 'Center-wide analytics, group governance, token distribution, and financial health',
    uz: "Markaz umumiy tahlili, guruhlar nazorati, tokenlar taqsimoti va to'lovlar holati"
  },
  stat_total_students: {
    en: 'Total Students',
    uz: "Jami O'quvchilar"
  },
  stat_total_teachers: {
    en: 'Total Teachers',
    uz: "Jami O'qituvchilar"
  },
  stat_active_groups: {
    en: 'Active Groups',
    uz: 'Faol Guruhlar'
  },
  stat_token_distribution: {
    en: 'Token Distribution',
    uz: 'Taqsimlangan Tokenlar'
  },
  stat_tuition_collection: {
    en: 'Tuition Collection',
    uz: "To'lovlar Yig'imi"
  },
  monthly_tuition_breakdown: {
    en: 'Monthly Tuition Status Breakdown',
    uz: "Oylik To'lovlar Holati Taqsimoti"
  },
  active_billing_cycle: {
    en: 'Current active billing cycle: October 2026',
    uz: "Joriy to'lov davri: Oktyabr 2026"
  },
  view_details: {
    en: 'View details',
    uz: "Batafsil ko'rish"
  },
  english_tokenomics: {
    en: 'English Tokenomics',
    uz: 'Ingliz Tili Tokenlari'
  },
  active_reward_circ: {
    en: 'Active Reward Circulation',
    uz: 'Faol Mukofot Tizimi'
  },
  manage_groups_btn: {
    en: 'Manage Groups',
    uz: 'Guruhlarni boshqarish'
  },
  publish_announcement_btn: {
    en: 'Publish Announcement',
    uz: "E'lon berish"
  },

  // Teacher Cabinet
  teacher_welcome: {
    en: 'Welcome',
    uz: 'Xush kelibsiz'
  },
  group_isolation_badge: {
    en: 'Teacher Cabinet • Group Isolation Enforced',
    uz: "O'qituvchi Kabineti • Alohida Guruhlar Nazorati"
  },
  mark_today_attendance: {
    en: "Mark Today's Attendance",
    uz: 'Bugungi davomatni belgilash'
  },
  english_quiz_engine_btn: {
    en: 'English Quiz Engine',
    uz: 'Ingliz Tili Test Tizimi'
  },
  teacher_assigned_cohorts: {
    en: 'Assigned Cohorts',
    uz: 'Biriktirilgan Guruhlar'
  },
  teacher_my_students: {
    en: 'My Enrolled Students',
    uz: "Mening O'quvchilarim"
  },
  teacher_active_quizzes: {
    en: 'Active Quizzes',
    uz: 'Faol Testlar'
  },
  teacher_teaching_status: {
    en: 'Teaching Status',
    uz: "O'quv Holati"
  },
  class_roster: {
    en: 'Class Roster:',
    uz: "Guruh O'quvchilari:"
  },
  take_attendance_link: {
    en: 'Take Attendance →',
    uz: 'Davomat qilish →'
  },
  course_files_link: {
    en: 'Course Files →',
    uz: 'Dars materiallari →'
  },
  attendance_tracker_title: {
    en: 'Daily Attendance Tracker',
    uz: 'Kunlik Davomat Jurnali'
  },
  attendance_tracker_subtitle: {
    en: 'Record and maintain daily presence records for your assigned cohorts',
    uz: "Sizga biriktirilgan guruhlar bo'yicha kunlik dars qatnashuvini belgilang"
  },
  mark_all_present: {
    en: 'Mark All Present',
    uz: 'Barchani Hozir deb belgilash'
  },
  select_cohort_group: {
    en: 'Select Cohort Group:',
    uz: 'Guruhni tanlang:'
  },
  attendance_date: {
    en: 'Attendance Date:',
    uz: 'Davomat sanasi:'
  },

  // Quiz Engine
  quiz_engine_exclusive_badge: {
    en: 'Exclusive English Course Feature',
    uz: 'Faqat Ingliz Tili Kursi Uchun Maxsus'
  },
  quiz_engine_title: {
    en: 'English Quiz Engine & Automated Token Grader',
    uz: 'Ingliz Tili Test Tizimi va Avtomatik Token Berish'
  },
  quiz_engine_subtitle: {
    en: 'Build strict deadline challenges. Student token balances update automatically upon completion!',
    uz: "Qatʼiy muddatli testlar yarating. Test yechilgach o'quvchi tokenlari avtomatik hisoblanadi!"
  },
  create_english_quiz_btn: {
    en: 'Create English Quiz',
    uz: 'Yangi Test Yaratish'
  },
  active_past_quizzes: {
    en: 'Active & Past Quizzes',
    uz: 'Faol va Oldingi Testlar'
  },
  student_submissions_log: {
    en: 'Student Submissions Log',
    uz: 'Topshirilgan Testlar Jurnali'
  },
  reward_pool: {
    en: 'Reward Pool',
    uz: 'Mukofot Jamgʻarmasi'
  },
  passing_score: {
    en: 'Passing Score',
    uz: "O'tish Bali"
  },
  deadline_label: {
    en: 'Deadline:',
    uz: 'Oxirgi muddat:'
  },
  questions_count: {
    en: 'Questions',
    uz: 'Savollar'
  },

  // Student Cabinet
  student_tuition_settled: {
    en: 'Tuition Payment Status: Settled',
    uz: "To'lov Holati: To'langan"
  },
  student_tuition_due_soon: {
    en: 'Tuition Payment Notice: Due Soon',
    uz: "To'lov Eslatmasi: Muddat Yaqinlashmoqda"
  },
  student_tuition_overdue: {
    en: 'Action Required: Tuition Overdue',
    uz: "Shoshilinch: To'lov Muddati O'tib Ketgan"
  },
  course_switcher_label: {
    en: 'Course Selector Switcher (Select Enrolled Subject)',
    uz: "Kursni Tanlash (O'qiyotgan fanni tanlang)"
  },
  active_subject: {
    en: 'Active Subject:',
    uz: 'Faol Fan:'
  },
  token_wallet_title: {
    en: 'English Token Wallet',
    uz: 'Ingliz Tili Token Hamoni'
  },
  leaderboard_rank: {
    en: 'Leaderboard Rank:',
    uz: 'Reytingdagi Oʻrni:'
  },
  view_leaderboards: {
    en: 'View Leaderboards →',
    uz: "Liderlar jadvalini ko'rish →"
  },
  attendance_rate: {
    en: 'Attendance Rate',
    uz: 'Davomat Koʻrsatkichi'
  },
  remaining_paid_lessons: {
    en: 'Remaining Paid Lessons',
    uz: "Qolgan To'langan Darslar"
  },
  course_materials: {
    en: 'Course Materials',
    uz: 'Darsliklar va Fayllar'
  },
  take_quiz_now: {
    en: 'Take Quiz Now',
    uz: 'Testni Yechish'
  },
  completed_badge: {
    en: 'Completed',
    uz: 'Bajarildi'
  },
  live_challenge: {
    en: 'Live Challenge',
    uz: 'Faol Test'
  },
  submission_locked: {
    en: 'Locked (Expired)',
    uz: "Yopilgan (Muddati o'tgan)"
  },
  tokens_earned: {
    en: 'Tokens Earned',
    uz: 'Yutilgan Tokenlar'
  },
  tokens_awarded: {
    en: 'Tokens Awarded',
    uz: 'Berilgan Tokenlar'
  },

  // Rankings & Leaderboard
  rankings_title: {
    en: 'English Token Leaderboard',
    uz: 'Ingliz Tili Tokenlar Reytingi'
  },
  rankings_subtitle: {
    en: 'Real-time rankings based on tokens earned through completed English quizzes',
    uz: "Ingliz tili testlarini yechish orqali to'plangan tokenlar bo'yicha jonli reyting"
  },
  my_group_ranking: {
    en: 'My Group Ranking',
    uz: 'Mening Guruhim Reytingi'
  },
  center_wide_ranking: {
    en: 'Center-wide Ranking',
    uz: 'Markaz Boʻyicha Umumiy Reyting'
  },
  filtering_group: {
    en: 'Filtering Group:',
    uz: 'Guruh tanlovi:'
  },

  // Token Wallet Page
  wallet_total_balance: {
    en: 'Total Token Balance',
    uz: 'Jami Tokenlar Balansi'
  },
  wallet_current_tier: {
    en: 'Current Rank Tier:',
    uz: 'Joriy Daraja:'
  },
  wallet_next_tier: {
    en: 'Next Tier Progress:',
    uz: 'Keyingi Darajagacha:'
  },
  wallet_history: {
    en: 'Token Earning Breakdown & Transaction History',
    uz: 'Tokenlar Tarixi va Yechilgan Testlar Roʻyxati'
  },

  // Digital Library Page
  library_title: {
    en: 'Digital Library & Video Lessons',
    uz: 'Raqamli Kutubxona va Video Darslar'
  },
  library_subtitle: {
    en: 'Download authorized course textbooks, grammar manuals, and stream recorded masterclasses',
    uz: "Rasmiy darsliklar, grammatika qo'llanmalarini yuklab oling va video darslarni tomosha qiling"
  },
  download_pdf: {
    en: 'Download PDF',
    uz: 'PDF Yuklab Olish'
  },
  open_full_screen: {
    en: 'Open Full Screen',
    uz: "To'liq Ekranda Ochish"
  },
  all_materials: {
    en: 'All Materials',
    uz: 'Barcha Materiallar'
  },
  pdf_textbooks: {
    en: 'PDF Textbooks',
    uz: 'PDF Kitoblar'
  },
  video_lessons: {
    en: 'Video Lessons',
    uz: 'Video Darslar'
  },

  // News Feed
  news_feed_title: {
    en: 'Center News & Announcements',
    uz: "Markaz Yangiliklari va E'lonlari"
  },
  news_feed_subtitle: {
    en: 'Official announcements, examination schedules, and scholarship updates from UMEED SCHOOL',
    uz: "UMEED SCHOOL rasmiy eʼlonlari, imtihon jadvallari va grant yangiliklari"
  },
  read_full_article: {
    en: 'Read Full Article',
    uz: "To'liq o'qish"
  },
  pinned_badge: {
    en: 'Pinned',
    uz: 'Qadalgan'
  },

  // Attendance Log Page
  attendance_log_title: {
    en: 'Personal Attendance Log & Lesson Balance',
    uz: 'Shaxsiy Davomat Jurnali va Darslar Balansi'
  },
  attendance_log_subtitle: {
    en: 'Track your class presence rate, historical records, and remaining paid sessions',
    uz: "Darsga qatnashuv foizi, o'tilgan darslar tarixi va to'langan darslar soni"
  },
  overall_att_rate: {
    en: 'Overall Attendance Rate',
    uz: 'Umumiy Davomat Koʻrsatkichi'
  },
  present_lessons: {
    en: 'Present Lessons',
    uz: 'Qatnashilgan Darslar'
  },
  absences_count: {
    en: 'Absences',
    uz: 'Qoldirilgan Darslar'
  },

  // Quiz Player Modal
  challenge_passed: {
    en: 'Challenge Passed!',
    uz: 'Test Muvaffaqiyatli Topshirildi!'
  },
  below_threshold: {
    en: 'Below Passing Threshold',
    uz: "O'tish Balidan Past"
  },
  question_of: {
    en: 'Question {current} of {total}',
    uz: '{total} tadan {current}-savol'
  },
  type_answer: {
    en: 'Type your answer:',
    uz: 'Javobingizni yozing:'
  },
  previous_btn: {
    en: 'Previous',
    uz: 'Oldingi'
  },
  next_btn: {
    en: 'Next Question',
    uz: 'Keyingi Savol'
  },
  submit_quiz_now: {
    en: 'Submit Quiz Now',
    uz: 'Testni Yakunlash'
  },
  close_and_check_leaderboard: {
    en: 'Close & Check Leaderboard',
    uz: 'Yopish va Reytingni Koʻrish'
  },
  question_breakdown: {
    en: 'Question Breakdown:',
    uz: 'Savollar tahlili:'
  },
  your_answer: {
    en: 'Your answer:',
    uz: 'Sizning javobingiz:'
  },
  correct_answer_label: {
    en: 'Correct:',
    uz: "To'g'ri javob:"
  }
} as const;

type TranslationKey = keyof typeof translations;

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'umeed_selected_language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'uz' || saved === 'en') return saved;
    } catch {
      // ignore
    }
    // Default to Uzbek or English
    return 'uz';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === 'uz' ? 'en' : 'uz');
  };

  const t = (key: TranslationKey, params?: Record<string, string | number>): string => {
    const item = translations[key];
    if (!item) {
      return (key as string) || '';
    }
    let text: string = item[language] || item['en'] || (key as string);
    if (params) {
      Object.entries(params).forEach(([paramKey, paramVal]) => {
        text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramVal));
      });
    }
    return text;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
