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
  supabase_badge: {
    en: 'Supabase RLS',
    uz: 'Supabase RLS'
  },
  not_connected: {
    en: 'Not connected',
    uz: 'Ulanmagan'
  },
  supabase_required: {
    en: 'Connect the school Supabase database to use this application.',
    uz: 'Ilovadan foydalanish uchun maktab Supabase bazasiga ulaning.'
  },
  connect_database: {
    en: 'Connect database',
    uz: 'Bazaga ulanish'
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
    en: 'Manager',
    uz: 'Manager'
  },
  role_teacher_assistant: {
    en: 'Teacher Assistant',
    uz: "O'qituvchi Yordamchisi"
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
    uz: 'Keldi'
  },
  att_late: {
    en: 'Late',
    uz: 'Kechikdi'
  },
  att_absent: {
    en: 'Absent',
    uz: 'Kelmadi'
  },
  att_excused: {
    en: 'Excused',
    uz: 'Sababli'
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
    en: 'Manager Controls',
    uz: 'Manager boshqaruvi'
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
  nav_manager_attendance: {
    en: 'Attendance',
    uz: 'Davomat'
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
  manager_attendance_title: {
    en: 'Attendance',
    uz: 'Davomat'
  },
  manager_attendance_subtitle: {
    en: 'Review attendance across all groups and correct records when needed.',
    uz: "Barcha guruhlar davomatini ko'ring va kerak bo'lsa yozuvlarni tuzating."
  },
  attendance_today_rate: {
    en: "Today's attendance",
    uz: 'Bugungi davomat'
  },
  attendance_total_present: {
    en: 'Present',
    uz: 'Keldi'
  },
  attendance_total_absent: {
    en: 'Absent',
    uz: 'Kelmadi'
  },
  attendance_total_late: {
    en: 'Late',
    uz: 'Kechikdi'
  },
  attendance_absence_streaks: {
    en: 'Students absent 3+ times in a row',
    uz: '3+ marta ketma-ket kelmaganlar'
  },
  attendance_filter_group: {
    en: 'Group',
    uz: 'Guruh'
  },
  attendance_filter_subject: {
    en: 'Subject',
    uz: 'Fan'
  },
  attendance_filter_teacher: {
    en: 'Teacher',
    uz: "O'qituvchi"
  },
  attendance_filter_period: {
    en: 'Date range',
    uz: 'Sana oralig‘i'
  },
  attendance_range_today: {
    en: 'Today',
    uz: 'Bugun'
  },
  attendance_range_week: {
    en: 'This week',
    uz: 'Shu hafta'
  },
  attendance_range_month: {
    en: 'This month',
    uz: 'Shu oy'
  },
  attendance_range_custom: {
    en: 'Custom range',
    uz: 'Maxsus oraliq'
  },
  attendance_start_date: {
    en: 'From',
    uz: 'Dan'
  },
  attendance_end_date: {
    en: 'To',
    uz: 'Gacha'
  },
  attendance_search_student: {
    en: 'Search student name',
    uz: "O'quvchi ismini qidiring"
  },
  attendance_all_groups: {
    en: 'All groups',
    uz: 'Barcha guruhlar'
  },
  attendance_all_subjects: {
    en: 'All subjects',
    uz: 'Barcha fanlar'
  },
  attendance_all_teachers: {
    en: 'All teachers',
    uz: "Barcha o'qituvchilar"
  },
  attendance_records_title: {
    en: 'Attendance records',
    uz: 'Davomat yozuvlari'
  },
  attendance_group_monthly_title: {
    en: 'Monthly attendance by group',
    uz: 'Guruhlar bo‘yicha oylik davomat'
  },
  attendance_low_students_title: {
    en: 'Students with low attendance',
    uz: 'Davomati past o‘quvchilar'
  },
  attendance_no_low_students: {
    en: 'No students below 70% in this period.',
    uz: 'Bu davrda davomati 70% dan past o‘quvchilar yo‘q.'
  },
  attendance_no_records: {
    en: 'There is no attendance data yet',
    uz: 'Hozircha davomat ma’lumotlari yo‘q'
  },
  attendance_loading: {
    en: 'Loading attendance data',
    uz: 'Davomat ma’lumotlari yuklanmoqda'
  },
  attendance_student: {
    en: 'Student',
    uz: "O'quvchi"
  },
  attendance_group: {
    en: 'Group',
    uz: 'Guruh'
  },
  attendance_status: {
    en: 'Status',
    uz: 'Holati'
  },
  attendance_marked_by: {
    en: 'Marked by',
    uz: 'Belgilagan'
  },
  attendance_note: {
    en: 'Note',
    uz: 'Izoh'
  },
  attendance_actions: {
    en: 'Actions',
    uz: 'Amallar'
  },
  attendance_edit_record: {
    en: 'Edit record',
    uz: 'Yozuvni tahrirlash'
  },
  attendance_export_csv: {
    en: 'Export CSV',
    uz: 'CSV yuklab olish'
  },
  attendance_edit_title: {
    en: 'Correct attendance record',
    uz: 'Davomat yozuvini tuzatish'
  },
  attendance_save: {
    en: 'Save changes',
    uz: 'O‘zgarishlarni saqlash'
  },
  attendance_cancel: {
    en: 'Cancel',
    uz: 'Bekor qilish'
  },
  attendance_saving: {
    en: 'Saving...',
    uz: 'Saqlanmoqda...'
  },
  attendance_updated_by: {
    en: 'Updated by',
    uz: 'Tuzatgan'
  },
  attendance_present_label: {
    en: 'Present',
    uz: 'Keldi'
  },
  attendance_absent_label: {
    en: 'Absent',
    uz: 'Kelmadi'
  },
  attendance_late_label: {
    en: 'Late',
    uz: 'Kechikdi'
  },
  attendance_excused_label: {
    en: 'Excused',
    uz: 'Sababli'
  },
  attendance_monthly_rate: {
    en: 'Monthly rate',
    uz: 'Oylik ko‘rsatkich'
  },
  attendance_records_count: {
    en: '{count} records',
    uz: '{count} ta yozuv'
  },
  attendance_monthly_summary: {
    en: 'Attendance summary',
    uz: 'Davomat xulosasi'
  },
  attendance_dashboard_link: {
    en: 'Open attendance report',
    uz: 'Davomat hisobotini ochish'
  },
  attendance_update_success: {
    en: 'Attendance record updated.',
    uz: 'Davomat yozuvi yangilandi.'
  },
  attendance_save_error: {
    en: 'Could not update attendance.',
    uz: 'Davomatni yangilab bo‘lmadi.'
  },
  attendance_export_filename: {
    en: 'attendance-report',
    uz: 'davomat-hisoboti'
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
  invitation_only: {
    en: 'Accounts are created by a manager. Ask your manager for an invitation.',
    uz: 'Hisoblarni manager yaratadi. Taklifnoma olish uchun managerga murojaat qiling.'
  },
  signup_prompt: {
    en: "Don't have an account? Register with your role PIN.",
    uz: "Hisobingiz yo'qmi? Rolingiz PIN-kodi bilan ro'yxatdan o'ting."
  },
  signup_link: {
    en: 'Create account',
    uz: "Ro'yxatdan o'tish"
  },
  auth_signup_title: {
    en: 'Create UMEED SCHOOL Account',
    uz: "UMEED SCHOOL Hisobini Yaratish"
  },
  auth_signup_subtitle: {
    en: 'Join our learning community as a Student, Teacher, or Teacher Assistant',
    uz: "O'quvchi, O'qituvchi yoki Yordamchi sifatida ro'yxatdan o'ting"
  },
  auth_signup_check_email: {
    en: 'Registration started. Check your email and confirm the address before signing in.',
    uz: 'Ro‘yxatdan o‘tish boshlandi. Tizimga kirishdan oldin emailingizni tekshirib, manzilni tasdiqlang.'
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
  auth_student_role_plural: {
    en: 'Students',
    uz: "O'quvchilar"
  },
  auth_teacher_role: {
    en: 'Teacher',
    uz: "O'qituvchi"
  },
  auth_teacher_role_plural: {
    en: 'Teachers',
    uz: "O'qituvchilar"
  },
  auth_complete_reg: {
    en: 'Complete Registration',
    uz: "Ro'yxatdan o'tishni yakunlash"
  },
  auth_already_have_account: {
    en: 'Already have an account?',
    uz: 'Allaqachon hisobingiz bormi?'
  },
  registration_pin_label: {
    en: 'Role PIN (6 digits)',
    uz: 'Rol PIN-kodi (6 raqam)'
  },
  registration_password_hint: {
    en: 'Use at least 8 characters.',
    uz: 'Kamida 8 ta belgidan foydalaning.'
  },
  registration_pin_settings: {
    en: 'Registration PIN codes',
    uz: "Ro'yxatdan o'tish PIN-kodlari"
  },
  registration_pin_settings_description: {
    en: 'Set a separate six-digit PIN for students, teachers, and teacher assistants. Manager accounts are created only by a manager.',
    uz: "O'quvchi, o'qituvchi va yordamchi uchun alohida 6 xonali PIN belgilang. Manager hisobini faqat manager yaratadi."
  },
  pin_configured: {
    en: 'Configured',
    uz: "Sozlangan"
  },
  pin_not_configured: {
    en: 'Not set',
    uz: "Belgilanmagan"
  },
  generate_pin: {
    en: 'Generate PIN',
    uz: 'PIN yaratish'
  },
  save_pin: {
    en: 'Save PIN',
    uz: 'PINni saqlash'
  },
  pin_saved_notice: {
    en: 'PIN saved. Share it only with the intended role.',
    uz: 'PIN saqlandi. Uni faqat tegishli rol egalariga bering.'
  },
  pin_six_digit_error: {
    en: 'Enter exactly six digits.',
    uz: 'Aynan 6 ta raqam kiriting.'
  },
  pin_save_error: {
    en: 'Could not save the PIN.',
    uz: 'PINni saqlab bo‘lmadi.'
  },
  pin_settings_load_error: {
    en: 'Could not load PIN settings.',
    uz: 'PIN sozlamalarini yuklab bo‘lmadi.'
  },

  // Admin Dashboard
  admin_overview_title: {
    en: 'Manager Center',
    uz: 'Manager markazi'
  },
  admin_overview_subtitle: {
    en: 'Center-wide analytics, group governance, token distribution, and financial health',
    uz: "Markaz umumiy tahlili, guruhlar nazorati, tokenlar taqsimoti va to'lovlar holati"
  },
  stat_total_students: {
    en: 'Students',
    uz: "O'quvchilar"
  },
  stat_total_teachers: {
    en: 'Teachers',
    uz: "O'qituvchilar"
  },
  stat_active_groups: {
    en: 'Active groups',
    uz: 'Guruhlar'
  },
  stat_token_distribution: {
    en: 'Tokens awarded',
    uz: 'Berilgan tokenlar'
  },
  stat_tuition_collection: {
    en: 'Tuition paid',
    uz: "To'langan to'lovlar"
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
  greeting_morning: { en: 'Good morning', uz: 'Xayrli tong' },
  greeting_afternoon: { en: 'Good afternoon', uz: 'Xayrli kun' },
  greeting_evening: { en: 'Good evening', uz: 'Xayrli kech' },
  system_online: { en: 'System Online', uz: 'Tizim faol' },
  accounts_short: { en: 'Accounts', uz: 'Hisoblar' },
  payments_short: { en: 'Payments', uz: 'To‘lovlar' },
  collection_progress: { en: 'Collection Progress', uz: 'Yig‘im ko‘rsatkichi' },
  total_collected_tuition: { en: 'Total Collected Tuition', uz: 'Qabul qilingan to‘lovlar summasi' },
  total_invoiced_target: { en: 'Total Invoiced Target', uz: 'Jami hisoblangan summa' },
  no_pending_submissions: { en: 'Pending submissions', uz: 'Hali aniqlanmagan' },
  total_quiz_submissions: { en: 'Total Quiz Submissions', uz: 'Jami topshirilgan testlar' },
  no_cohorts_found: { en: 'No cohorts found.', uz: 'Hozircha guruhlar mavjud emas.' },
  view_all_cohorts_create_group: { en: 'View All Cohorts & Create Group', uz: 'Barcha guruhlarni ko‘rish va yangi guruh ochish' },
  no_announcements_published: { en: 'No announcements published yet.', uz: 'Hozircha eʼlonlar mavjud emas.' },
  publish_or_manage_news: { en: 'Publish or Manage News', uz: 'Yangi e’lon berish yoki tahrirlash' },
  news_center: { en: 'News & Announcements', uz: 'Axborot markazi' },
  news_hub: { en: 'News & Announcements Hub', uz: 'Yangiliklar va e’lonlar markazi' },
  publish_educational_events: {
    en: 'Publish educational events, exam schedules, and center-wide announcements',
    uz: 'O‘quv tadbirlari, imtihon jadvallari va markaz yangiliklarini chop eting'
  },
  create_announcement: { en: 'Create Announcement', uz: 'Yangi e’lon berish' },
  announcement_updated: { en: 'Announcement updated successfully!', uz: 'E’lon muvaffaqiyatli yangilandi!' },
  announcement_published: { en: 'New announcement published!', uz: 'Yangi e’lon muvaffaqiyatli chop etildi!' },
  announcement_save_failed: { en: 'Could not save announcement.', uz: 'E’lonni saqlab bo‘lmadi.' },
  announcement_delete_failed: { en: 'Could not delete announcement.', uz: 'E’lonni o‘chirib bo‘lmadi.' },
  administration_name: { en: 'Administration', uz: 'Ma’muriyat' },
  edit_announcement_title: { en: 'Edit Announcement', uz: 'E’lonni tahrirlash' },
  publish_new_announcement: { en: 'Publish New Announcement', uz: 'Yangi e’lon nashr qilish' },
  example_title_placeholder: {
    en: 'e.g. 🏆 Cambridge IELTS Mock Exam Schedule',
    uz: 'Masalan: 🏆 Cambridge IELTS sinov imtihoni jadvali'
  },
  thumbnail_image_url: { en: 'Thumbnail Image URL', uz: 'Rasm havolasi (URL)' },
  optional_image_url: { en: 'Optional: Leave empty or paste an image URL.', uz: 'Ixtiyoriy: rasm havolasini kiriting yoki bo‘sh qoldiring.' },
  announcement_content: { en: 'Announcement Content', uz: 'E’lon matni' },
  pin_announcement_to_top: { en: 'Pin this announcement to top', uz: 'E’lonni yuqoriga qadab qo‘yish (PIN)' },
  pinned_label: { en: 'Pinned', uz: 'Qadalgan' },
  publish_action: { en: 'Publish Announcement', uz: 'E’lonni chop etish' },
  user_governance: { en: 'User Governance', uz: 'Foydalanuvchilar markazi' },
  total_registered_accounts: { en: 'Total registered accounts', uz: 'Tizimda ro‘yxatdan o‘tganlar' },
  currently_active_profiles: { en: 'Currently active profiles', uz: 'Faol tizim foydalanuvchilari' },
  enrolled_learners: { en: 'Enrolled learners', uz: 'O‘quvchilar ro‘yxati' },
  faculty_instructors_assistants: { en: 'Faculty instructors & assistants', uz: 'O‘qituvchilar va yordamchilar' },
  student_removed_from_group: { en: 'Student removed from group.', uz: 'O‘quvchi guruhdan chiqarildi.' },
  assistant_group_assignment_notice: {
    en: 'Assistant accounts are assigned only to course groups, not directly to a teacher.',
    uz: 'Yordamchi o‘qituvchi hisoblari faqat guruhlarga biriktiriladi.'
  },
  account_database_connection_failed: {
    en: 'Could not connect to the database.',
    uz: 'Ma’lumotlar bazasiga ulanib bo‘lmadi.'
  },
  account_load_failed: { en: 'Could not load account data.', uz: 'Hisob ma’lumotlarini yuklab bo‘lmadi.' },
  registration_pin_security_note: {
    en: 'Share each PIN with the intended users after saving. PINs are stored as hashes; existing PINs cannot be viewed, only replaced.',
    uz: 'Manager PIN’ni saqlagach, uni foydalanuvchilarga alohida yetkazadi. PIN bazada xesh ko‘rinishida saqlanadi; mavjud PIN’ni ko‘rib bo‘lmaydi, faqat yangisini o‘rnatish mumkin.'
  },
  language_uzbek_name: { en: 'Uzbek', uz: 'O‘zbekcha' },
  language_english_name: { en: 'English', uz: 'Inglizcha' },
  navigation_label: { en: 'Navigation', uz: 'Bo‘limlar' },
  account_settings_label: { en: 'Account Settings', uz: 'Hisob sozlamalari' },
  remove_user_from_group: { en: 'Remove {name} from {group}', uz: '{name}ni {group}dan chiqarish' },
  admin_author_name: { en: 'Admin', uz: 'Ma’muriyat' },
  supabase_not_configured: { en: 'Supabase is not configured.', uz: 'Supabase sozlanmagan.' },
  login_failed: { en: 'Failed to sign in.', uz: 'Tizimga kirib bo‘lmadi.' },
  unexpected_error: { en: 'An unexpected error occurred.', uz: 'Kutilmagan xatolik yuz berdi.' },
  financial_suite: { en: 'Financial Suite', uz: 'Moliya tizimi' },
  payment_create_failed: { en: 'Could not create payment.', uz: 'To‘lov yaratib bo‘lmadi.' },
  payment_update_failed: { en: 'Could not update payment.', uz: 'To‘lovni yangilab bo‘lmadi.' },
  group_governance: { en: 'Cohort Governance', uz: 'Guruhlar boshqaruvi' },
  total_count_label: { en: '{count} total', uz: '{count} jami' },
  active_count_label: { en: '{count} active', uz: '{count} faol' },
  learner_count_label: { en: '{count} learners', uz: '{count} nafar o‘quvchi' },
  faculty_count_label: { en: '{count} faculty', uz: '{count} nafar ustoz' },
  teacher_count_split: { en: '{teachers} main, {assistants} assistants', uz: '{teachers} asosiy, {assistants} yordamchi' },
  enrolled_count_label: { en: '{count} enrolled', uz: '{count} nafar biriktirilgan' },
  paid_count_of_total: { en: '{paid} / {total} paid', uz: '{paid} / {total} to‘langan' },
  currency_sum: { en: 'UZS', uz: 'so‘m' },
  tests_count_label: { en: '{count} tests', uz: '{count} ta test' },
  active_cohorts_count_label: { en: '{count} active cohorts organized', uz: '{count} ta faol guruh tashkil qilingan' },
  announcements_count_label: { en: '{count} announcements published', uz: '{count} ta muhim xabar va yangiliklar' },
  group_count_active: { en: '{count} cohorts active', uz: '{count} ta guruh' },
  remove_assistant_from_group: { en: 'Remove {name} from {group}', uz: '{name}ni {group}dan chiqarish' },
  assign_assistant_to_group: { en: 'Assign assistant to {group}', uz: 'Yordamchini {group}ga biriktirish' },
  assistant_assigned_to_group: { en: 'Assigned to {group}', uz: '{group}ga biriktirildi' },
  group_removed_notice: { en: 'Removed from {group}.', uz: '{group} guruhidan chiqarildi.' },
  records_word: { en: 'records', uz: 'yozuv' },
  collected_word: { en: 'collected', uz: 'yig‘ildi' },
  overdue_word: { en: 'overdue', uz: 'muddati o‘tgan' },
  group_create_failed: { en: 'Could not create group.', uz: 'Guruhni yaratib bo‘lmadi.' },
  group_update_failed: { en: 'Could not update group.', uz: 'Guruhni yangilab bo‘lmadi.' },
  group_delete_failed: { en: 'Could not delete group.', uz: 'Guruhni o‘chirib bo‘lmadi.' },
  select_schedule_days: { en: 'Select at least one class day.', uz: 'Kamida bitta dars kunini tanlang.' },
  schedule_end_after_start: { en: 'End time must be after start time.', uz: 'Tugash vaqti boshlanish vaqtidan keyin bo‘lishi kerak.' },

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
    en: 'Date',
    uz: 'Sana'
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
  },

  // Remaining interface labels
  stat_student_subjects: {
    en: 'Enrolled across 4 subjects',
    uz: "4 ta fan bo'yicha tahsil olmoqda"
  },
  stat_faculty_instructors: {
    en: 'Faculty instructors',
    uz: "Markaz o'qituvchilari"
  },
  stat_classes_in_session: {
    en: 'Classes in session',
    uz: 'Faol dars guruhlari'
  },
  stat_quiz_rewards: {
    en: 'English Quiz Rewards',
    uz: 'Ingliz tili testlari mukofotlari'
  },
  payment_healthy: {
    en: 'Healthy',
    uz: 'Yaxshi'
  },
  monthly_tuition_status: {
    en: 'Monthly Tuition Status Breakdown',
    uz: "Oylik to'lovlar holati"
  },
  current_billing_cycle: {
    en: 'Current active billing cycle: {month}',
    uz: 'Joriy toʻlov davri: {month}'
  },
  students_count: {
    en: '{count} Students',
    uz: '{count} nafar o‘quvchi'
  },
  completed_on_time: {
    en: 'Completed on time',
    uz: 'O‘z vaqtida to‘langan'
  },
  approaching_due_date: {
    en: 'Approaching due date',
    uz: "To'lov muddati yaqinlashmoqda"
  },
  payment_followup_required: {
    en: 'Payment follow-up required',
    uz: "To'lovni eslatish kerak"
  },
  active_reward_circulation: {
    en: 'Active Reward Circulation',
    uz: 'Faol mukofotlar aylanishi'
  },
  quiz_reward_description: {
    en: 'English students earn tokens through verified automated quiz submissions.',
    uz: 'Ingliz tili o‘quvchilari tasdiqlangan testlarni bajargani uchun token oladi.'
  },
  total_awarded: {
    en: 'Total Awarded:',
    uz: 'Jami berilgan:'
  },
  leaderboard_leader: {
    en: 'Leaderboard Leader:',
    uz: 'Reyting yetakchisi:'
  },
  active_quizzes: {
    en: 'Active Quizzes:',
    uz: 'Faol testlar:'
  },
  live_quizzes: {
    en: '{count} Live Quizzes',
    uz: '{count} ta faol test'
  },
  manage_student_tokens: {
    en: 'Manage Student Tokens & Rosters',
    uz: "O'quvchilar tokenlari va ro'yxatlarini boshqarish"
  },
  active_course_groups: {
    en: 'Active Course Groups ({count} Core Subjects)',
    uz: 'Faol kurs guruhlari ({count} ta asosiy fan)'
  },
  manage_all: {
    en: 'Manage all →',
    uz: 'Barchasini boshqarish →'
  },
  instructor_label: {
    en: 'Instructor:',
    uz: "O'qituvchi:"
  },
  unassigned: {
    en: 'Unassigned',
    uz: 'Biriktirilmagan'
  },
  student_payment_tracker: {
    en: 'Student Payment Tracker',
    uz: "O'quvchilar to'lovlari nazorati"
  },
  payment_tracker_description: {
    en: 'Track tuition fee status (Paid, Pending, Overdue) and set monthly deadlines',
    uz: "O'quv to'lovlari holatini kuzating va oylik to'lov muddatlarini belgilang"
  },
  add_tuition_invoice: {
    en: 'Add Tuition Invoice',
    uz: "To'lov hisobini qo'shish"
  },
  total_invoiced: {
    en: 'Total Invoiced',
    uz: 'Jami hisoblangan'
  },
  student_records: {
    en: '{count} student records',
    uz: '{count} ta o‘quvchi yozuvi'
  },
  collected_tuition: {
    en: 'Collected Tuition',
    uz: "Yig'ilgan to'lovlar"
  },
  payments_settled: {
    en: '{count} payments settled',
    uz: '{count} ta to‘lov amalga oshirilgan'
  },
  outstanding_overdue: {
    en: 'Outstanding / Overdue',
    uz: "To'lanmagan / Muddati o'tgan"
  },
  payments_pending_overdue: {
    en: '{count} pending/overdue',
    uz: '{count} ta kutilayotgan yoki muddati o‘tgan'
  },
  all_invoices: {
    en: 'All Invoices',
    uz: 'Barcha hisoblar'
  },
  search_student_billing: {
    en: 'Search student or billing month...',
    uz: "O'quvchi yoki to'lov oyini qidiring..."
  },
  search_student_name: {
    en: 'Search by student name...',
    uz: "O'quvchi ismi bo'yicha qidiring..."
  },
  all_courses: {
    en: 'All subjects',
    uz: 'Barcha fanlar'
  },
  all_groups: {
    en: 'All groups',
    uz: 'Barcha guruhlar'
  },
  course_label: {
    en: 'Subject',
    uz: 'Fan'
  },
  group_label: {
    en: 'Group',
    uz: 'Guruh'
  },
  no_payment_record: {
    en: 'No payment invoice has been created',
    uz: "To'lov hisobi hali yaratilmagan"
  },
  billing_month: {
    en: 'Billing Month',
    uz: "To'lov oyi"
  },
  amount_label: {
    en: 'Amount',
    uz: 'Summa'
  },
  due_date_label: {
    en: 'Due Date',
    uz: "To'lov muddati"
  },
  update_status: {
    en: 'Update Status',
    uz: 'Holatni yangilash'
  },
  edit_due_date: {
    en: 'Click to edit due date',
    uz: "To'lov muddatini tahrirlash uchun bosing"
  },
  choose_student: {
    en: 'Choose student...',
    uz: "O'quvchini tanlang..."
  },
  choose_group: {
    en: 'Choose a group...',
    uz: 'Guruhni tanlang...'
  },
  choose_group_for_student: {
    en: 'Choose a group for {name}',
    uz: '{name} uchun guruhni tanlang'
  },
  assign_group_action: {
    en: 'Assign',
    uz: 'Biriktirish'
  },
  all_groups_assigned: {
    en: 'This student is already assigned to every group.',
    uz: "O'quvchi barcha guruhlarga biriktirilgan."
  },
  create_group_before_enrolling: {
    en: 'Create a course group first, then assign students here.',
    uz: "Avval «Kurs guruhlari»da guruh yarating, keyin o'quvchini shu yerda biriktiring."
  },
  course_groups_management: {
    en: 'Course Groups Management',
    uz: 'Kurs guruhlarini boshqarish'
  },
  course_group_description: {
    en: 'Organize student cohorts across the strictly supported 4 courses',
    uz: "O'quvchilarni 4 ta asosiy fan bo'yicha guruhlarga ajrating"
  },
  create_new_group: {
    en: 'Create New Group',
    uz: 'Yangi guruh yaratish'
  },
  group_created_successfully: {
    en: 'Group "{name}" successfully created!',
    uz: '"{name}" guruhi muvaffaqiyatli yaratildi!'
  },
  group_updated_successfully: {
    en: 'Group "{name}" successfully updated.',
    uz: '"{name}" guruhi muvaffaqiyatli yangilandi.'
  },
  group_deleted_successfully: {
    en: 'Group "{name}" was deleted.',
    uz: '"{name}" guruhi o‘chirildi.'
  },
  edit_group: { en: 'Edit group', uz: 'Guruhni tahrirlash' },
  delete_group: { en: 'Delete group', uz: 'Guruhni o‘chirish' },
  groups_label: {
    en: 'Groups',
    uz: 'Guruh'
  },
  total_students_label: {
    en: 'Total Students:',
    uz: "Jami o'quvchilar:"
  },
  all_active_cohorts: {
    en: 'All Active Cohorts',
    uz: 'Barcha faol guruhlar'
  },
  teacher_label: {
    en: 'Teacher:',
    uz: "O'qituvchi:"
  },
  active_session: {
    en: 'Active Session',
    uz: 'Faol dars'
  },
  create_new_course_group: {
    en: 'Create New Course Group',
    uz: 'Yangi kurs guruhi yaratish'
  },
  group_name_label: {
    en: 'Group Name',
    uz: 'Guruh nomi'
  },
  group_name_placeholder: {
    en: 'e.g. English — IELTS Band 8 Intensive',
    uz: 'Masalan: Ingliz tili — IELTS Band 8 intensiv'
  },
  assign_teacher: {
    en: 'Assign Teacher',
    uz: "O'qituvchini biriktirish"
  },
  weekly_schedule: {
    en: 'Weekly Schedule',
    uz: 'Haftalik jadval'
  },
  schedule_placeholder: {
    en: 'e.g. Tue, Thu, Sat • 16:00 - 18:00',
    uz: 'Masalan: Sesh, Pay, Shan • 16:00 - 18:00'
  },
  create_group_action: {
    en: 'Create Group',
    uz: 'Guruh yaratish'
  },
  core_course_subject: {
    en: 'Core Course Subject',
    uz: 'Asosiy fan'
  },
  all_roles: {
    en: 'All roles',
    uz: 'Barcha rollar'
  },
  all_statuses: {
    en: 'All statuses',
    uz: 'Barcha holatlar'
  },
  active_status: {
    en: 'Active',
    uz: 'Faol'
  },
  inactive_status: {
    en: 'Inactive',
    uz: 'Faol emas'
  },
  no_accounts_match: {
    en: 'No accounts match these filters.',
    uz: "Bu filtrlarga mos hisob topilmadi."
  },
  search_by_name_email: {
    en: 'Search by name or email',
    uz: "Ism yoki elektron pochta bo'yicha qidirish"
  },
  student_label: {
    en: 'Student',
    uz: "O'quvchi"
  },
  status_label: {
    en: 'Status',
    uz: 'Holati'
  },
  add_student_tuition_fee: {
    en: 'Add Student Tuition Fee',
    uz: "O'quvchi uchun to'lov qo'shish"
  },
  initial_status: {
    en: 'Initial Status',
    uz: 'Boshlang‘ich holat'
  },
  cancel_action: {
    en: 'Cancel',
    uz: 'Bekor qilish'
  },
  issue_invoice: {
    en: 'Issue Invoice',
    uz: 'Hisob yaratish'
  },
  overdue_count: {
    en: '{count} Overdue',
    uz: '{count} ta muddati o‘tgan'
  },
  term_label: {
    en: '+12% term',
    uz: '+12% mavsum'
  },
  gamified_label: {
    en: 'Gamified',
    uz: "Test mukofotlari"
  },
  center_announcements_news: {
    en: 'Center Announcements & News',
    uz: "Markaz e'lonlari va yangiliklari"
  },
  post_news: {
    en: 'Post news →',
    uz: "Yangilik joylash →"
  },
  no_students_enrolled: {
    en: 'No students enrolled yet',
    uz: "Hozircha o'quvchilar qo'shilmagan"
  },
  course_mathematics: {
    en: 'Mathematics',
    uz: 'Matematika'
  },
  course_english_name: { en: 'English', uz: 'Ingliz tili' },
  course_sat_name: { en: 'SAT', uz: 'SAT' },
  course_computer_literacy: {
    en: 'Computer Literacy',
    uz: 'Kompyuter savodxonligi'
  },
  course_mathematics_description: {
    en: 'Rigorous mathematics from fundamentals to advanced problem solving and logic',
    uz: 'Asosiy tushunchalardan murakkab masalalar va mantiqiy fikrlashgacha bo‘lgan matematika kursi'
  },
  course_computer_literacy_description: {
    en: 'Essential digital skills, programming basics, web development, and productivity tools',
    uz: 'Muhim raqamli ko‘nikmalar, dasturlash asoslari, veb-dasturlash va samaradorlik vositalari'
  },
  course_english_description: {
    en: 'Comprehensive English mastery: Grammar, Vocabulary, IELTS/CEFR prep, quizzes and token rewards',
    uz: 'Grammatika, lug‘at, IELTS/CEFR tayyorgarligi, testlar va token mukofotlari orqali ingliz tilini puxta o‘rganish'
  },
  course_sat_description: {
    en: 'High-level SAT preparation covering Math, Reading, and Writing with mock analysis',
    uz: 'Matematika, o‘qish va yozish bo‘limlari hamda sinov tahlilini qamrab olgan SAT imtihoniga puxta tayyorgarlik'
  },
  weekday_monday: { en: 'Monday', uz: 'Dushanba' },
  weekday_tuesday: { en: 'Tuesday', uz: 'Seshanba' },
  weekday_wednesday: { en: 'Wednesday', uz: 'Chorshanba' },
  weekday_thursday: { en: 'Thursday', uz: 'Payshanba' },
  weekday_friday: { en: 'Friday', uz: 'Juma' },
  weekday_saturday: { en: 'Saturday', uz: 'Shanba' },
  weekday_sunday: { en: 'Sunday', uz: 'Yakshanba' },
  schedule_legacy_fallback: {
    en: 'Legacy schedule: {schedule}',
    uz: 'Eski jadval formati: {schedule}'
  },
  schedule_days_label: { en: 'Class days', uz: 'Dars kunlari' },
  schedule_start_time: { en: 'Start time', uz: 'Boshlanish vaqti' },
  schedule_end_time: { en: 'End time', uz: 'Tugash vaqti' },
  account_management_title: {
    en: 'Account Management',
    uz: 'Hisoblarni boshqarish'
  },
  account_label: {
    en: 'Account',
    uz: 'Hisob'
  },
  account_management_description: {
    en: 'Create accounts, control roles and access, reset passwords, and manage course groups.',
    uz: "Hisob yarating, rollar va ruxsatlarni boshqaring, parollarni tiklang va kurs guruhlarini nazorat qiling."
  },
  create_account: {
    en: 'Create Account',
    uz: 'Hisob yaratish'
  },
  total_accounts: {
    en: 'Total accounts',
    uz: 'Jami hisoblar'
  },
  active_accounts: {
    en: 'Active accounts',
    uz: 'Faol hisoblar'
  },
  account_role_status: {
    en: 'Role / Status',
    uz: 'Rol / Holat'
  },
  course_groups_label: {
    en: 'Course groups',
    uz: 'Kurs guruhlari'
  },
  account_actions: {
    en: 'Account actions',
    uz: 'Hisob amallari'
  },
  joined_date: {
    en: 'Joined {date}',
    uz: '{date} kuni qo‘shilgan'
  },
  manager_access: {
    en: 'Manager access',
    uz: 'Manager ruxsati'
  },
  edit_account: {
    en: 'Edit account',
    uz: 'Hisobni tahrirlash'
  },
  send_password_reset: {
    en: 'Send password reset',
    uz: 'Parolni tiklash xatini yuborish'
  },
  password_reset_sent: {
    en: 'Password reset email sent to {email}.',
    uz: '{email} manziliga parolni tiklash xati yuborildi.'
  },
  deactivate_account: {
    en: 'Deactivate account',
    uz: 'Hisobni faolsizlantirish'
  },
  reactivate_account: {
    en: 'Reactivate account',
    uz: 'Hisobni qayta faollashtirish'
  },
  confirm_deactivate_account: {
    en: 'Deactivate {name}? They will no longer be able to sign in.',
    uz: '{name} hisobini faolsizlantirasizmi? U endi tizimga kira olmaydi.'
  },
  account_deactivated: {
    en: 'Account deactivated.',
    uz: 'Hisob faolsizlantirildi.'
  },
  account_reactivated: {
    en: 'Account reactivated.',
    uz: 'Hisob qayta faollashtirildi.'
  },
  delete_account: {
    en: 'Delete account',
    uz: 'Hisobni o‘chirish'
  },
  confirm_delete_account: {
    en: 'Permanently delete {name} ({email})? This cannot be undone.',
    uz: '{name} ({email}) hisobini butunlay o‘chirasizmi? Bu amalni ortga qaytarib bo‘lmaydi.'
  },
  account_deleted: {
    en: 'Account permanently deleted.',
    uz: 'Hisob butunlay o‘chirildi.'
  },
  create_account_title: {
    en: 'Create account',
    uz: 'Hisob yaratish'
  },
  edit_account_title: {
    en: 'Edit account',
    uz: 'Hisobni tahrirlash'
  },
  invitation_sent: {
    en: 'Invitation email sent to the new account.',
    uz: 'Yangi hisobga taklifnoma xati yuborildi.'
  },
  account_details_updated: {
    en: 'Account details updated.',
    uz: 'Hisob maʼlumotlari yangilandi.'
  },
  send_invitation_to_set_password: {
    en: 'Sends an invitation email so the user can set a password.',
    uz: 'Foydalanuvchi parol o‘rnatishi uchun taklifnoma xati yuboriladi.'
  },
  full_name_label: {
    en: 'Full name',
    uz: 'Ism-familiya'
  },
  role_label: {
    en: 'Role',
    uz: 'Rol'
  },
  saving_label: {
    en: 'Saving...',
    uz: 'Saqlanmoqda...'
  },
  save_changes: {
    en: 'Save changes',
    uz: 'O‘zgarishlarni saqlash'
  },
  account_saved: {
    en: 'Account could not be saved.',
    uz: 'Hisobni saqlab bo‘lmadi.'
  },
  account_action_failed: {
    en: 'Account action failed.',
    uz: 'Hisob amali bajarilmadi.'
  },
  remove_from_group: {
    en: 'Remove from group',
    uz: 'Guruhdan chiqarish'
  },
  remove_teacher_from_group: {
    en: 'Remove teacher from group',
    uz: "O'qituvchini guruhdan chiqarish"
  },
  assign_group: {
    en: 'Assign {group}',
    uz: '{group} guruhiga biriktirish'
  },
  assigned_to_group: {
    en: 'Assigned to {group}.',
    uz: '{group} guruhiga biriktirildi.'
  },
  enroll_in_group: {
    en: 'Enroll in {group}',
    uz: '{group} guruhiga qo‘shish'
  },
  enrolled_in_group: {
    en: 'Enrolled in {group}.',
    uz: '{group} guruhiga qo‘shildi.'
  },
  language_selector_title: {
    en: 'Select Language',
    uz: 'Tilni tanlang'
  },
  supabase_status_help: {
    en: 'Click to view Supabase Connection & SQL Migrations',
    uz: 'Supabase ulanishi va SQL migratsiyalarini ko‘rish uchun bosing'
  },
  verifying_session: {
    en: 'Verifying session...',
    uz: 'Seans tekshirilmoqda...'
  },
  loading_resource: {
    en: 'Loading resource...',
    uz: 'Resurs yuklanmoqda...'
  },
  open_view: {
    en: 'Open / View',
    uz: 'Ochish / Ko‘rish'
  },
  tokens_unit: {
    en: 'Tokens',
    uz: 'token'
  },
  search_books_topics: {
    en: 'Search books, topics...',
    uz: "Kitob yoki mavzularni qidiring..."
  },
  tokens_credited: {
    en: 'Tokens Credited:',
    uz: 'Hisobga qo‘shilgan tokenlar:'
  },
  resource_download_title: {
    en: 'Download resource',
    uz: 'Resursni yuklab olish'
  },
  course_materials_video_lessons: {
    en: 'Course Materials & Video Lessons',
    uz: 'Kurs materiallari va video darslar'
  },
  resource_manager_description: {
    en: 'Provide textbooks, grammar PDFs, and embedded video lectures to your assigned groups',
    uz: "Biriktirilgan guruhlarga darsliklar, grammatika PDF'lari va video darslarni joylang"
  },
  add_resource: {
    en: 'Add Resource',
    uz: 'Resurs qo‘shish'
  },
  viewing_resources_group: {
    en: 'Viewing Resources for Group:',
    uz: 'Resurslari ko‘rilayotgan guruh:'
  },
  add_group_material_lecture: {
    en: 'Add Group Material or Lecture',
    uz: 'Guruhga material yoki dars qo‘shish'
  },
  resource_type: {
    en: 'Resource Type',
    uz: 'Resurs turi'
  },
  pdf_document: {
    en: 'PDF Document',
    uz: 'PDF hujjat'
  },
  video_lecture: {
    en: 'Video Lecture',
    uz: 'Video dars'
  },
  title_label: {
    en: 'Title',
    uz: 'Sarlavha'
  },
  upload_from_computer: {
    en: 'Upload from computer',
    uz: 'Kompyuterdan yuklash'
  },
  brief_description: {
    en: 'Brief Description',
    uz: 'Qisqacha tavsif'
  },
  choose_source: {
    en: 'Choose source',
    uz: 'Manbani tanlang'
  },
  resource_lesson_notes: {
    en: 'Notes for students regarding this lesson...',
    uz: 'Ushbu dars bo‘yicha o‘quvchilar uchun izohlar...'
  },
  delete_quiz_title: {
    en: 'Delete Quiz',
    uz: 'Testni o‘chirish'
  },
  submitted_at: {
    en: 'Submitted At',
    uz: 'Yuborilgan vaqt'
  },
  question_placeholder: {
    en: 'Question statement / sentence with blank...',
    uz: 'Savol yoki bo‘sh joyli gap...'
  },
  submissions_graded: {
    en: '{count} Submissions Graded',
    uz: '{count} ta ish baholandi'
  },
  short_answer_exact_term: {
    en: 'Short Answer (Exact Term)',
    uz: 'Qisqa javob (aniq atama)'
  },
  append_question: {
    en: '+ Append Question',
    uz: '+ Savol qo‘shish'
  },
  exact_correct_answer: {
    en: 'Exact Correct Answer',
    uz: 'Aniq to‘g‘ri javob'
  },
  quiz_title_label: {
    en: 'Quiz Title',
    uz: 'Test nomi'
  },
  score_label: {
    en: 'Score',
    uz: 'Natija'
  },
  option_a: {
    en: 'Option A',
    uz: 'A varianti'
  },
  option_b: {
    en: 'Option B',
    uz: 'B varianti'
  },
  option_c: {
    en: 'Option C',
    uz: 'C varianti'
  },
  option_d: {
    en: 'Option D',
    uz: 'D varianti'
  },
  delete_resource: {
    en: 'Delete resource',
    uz: 'Resursni o‘chirish'
  },
  no_resources_in_group: {
    en: 'No resources published for this group yet. Click "Add Resource" to upload PDFs or video lessons.',
    uz: 'Bu guruhga hali resurs joylanmagan. PDF yoki video yuklash uchun "Resurs qo‘shish"ni bosing.'
  },
  pdf_material: {
    en: 'PDF Material',
    uz: 'PDF material'
  },
  video_lesson: {
    en: 'Video Lesson',
    uz: 'Video dars'
  },
  pdf_file_limit: {
    en: 'PDF file (up to 500 MB)',
    uz: 'PDF fayl (500 MB gacha)'
  },
  video_file_limit: {
    en: 'Video file (up to 500 MB)',
    uz: 'Video fayl (500 MB gacha)'
  },
  pdf_file_url: {
    en: 'PDF file URL',
    uz: 'PDF fayl manzili'
  },
  video_url_supported: {
    en: 'Video URL (YouTube / Vimeo)',
    uz: 'Video manzili (YouTube / Vimeo)'
  },
  publish_material: {
    en: 'Publish Material',
    uz: 'Materialni joylash'
  },
  uploading: {
    en: 'Uploading...',
    uz: 'Yuklanmoqda...'
  },
  resource_published: {
    en: 'Resource "{title}" published!',
    uz: '"{title}" resursi joylandi!'
  },
  resource_deleted: {
    en: 'Resource deleted.',
    uz: 'Resurs o‘chirildi.'
  },
  resource_publish_failed: {
    en: 'Could not publish this resource.',
    uz: 'Resursni joylab bo‘lmadi.'
  },
  resource_delete_failed: {
    en: 'Could not delete this resource.',
    uz: 'Resursni o‘chirib bo‘lmadi.'
  },
  choose_pdf_file: {
    en: 'Choose a PDF file.',
    uz: 'PDF faylni tanlang.'
  },
  choose_video_file: {
    en: 'Choose a supported video file.',
    uz: 'Qo‘llab-quvvatlanadigan video faylni tanlang.'
  },
  resource_pdf_title_placeholder: {
    en: 'e.g. Oxford C1 Grammar Handbook',
    uz: 'Masalan: Oxford C1 grammatika qo‘llanmasi'
  },
  resource_video_title_placeholder: {
    en: 'e.g. Speaking Section Band 8 Masterclass',
    uz: 'Masalan: Speaking Band 8 mahorat darsi'
  },
  use_file: {
    en: 'Upload a file',
    uz: 'Fayl yuklash'
  },
  use_link: {
    en: 'Use a link',
    uz: 'Havoladan foydalanish'
  },
  resource_file_source: {
    en: 'File',
    uz: 'Fayl'
  },
  resource_link_source: {
    en: 'Link',
    uz: 'Havola'
  },
  publish_resource: {
    en: 'Publish Resource',
    uz: 'Resursni joylash'
  },
  resource_error_loading: {
    en: 'Could not load this resource.',
    uz: 'Resursni yuklab bo‘lmadi.'
  },
  student_token_wallet_title: {
    en: 'English Token Wallet & Rewards',
    uz: 'Ingliz tili token hamyoni va mukofotlar'
  },
  token_economics: {
    en: 'Gamified Economics',
    uz: 'O‘yinlashtirilgan iqtisodiyot'
  },
  token_wallet_description: {
    en: 'Accumulate tokens through verified English quiz challenges to redeem academic scholarships',
    uz: 'Tasdiqlangan ingliz tili testlarida qatnashib, stipendiya uchun token to‘plang'
  },
  total_token_balance: {
    en: 'Total Token Balance',
    uz: 'Jami tokenlar'
  },
  current_rank_tier: {
    en: 'Current Rank Tier:',
    uz: 'Joriy daraja:'
  },
  next_tier_progress: {
    en: 'Next Tier Progress:',
    uz: 'Keyingi darajagacha:'
  },
  tokens_to_level_up: {
    en: 'Earn {count} more tokens to level up!',
    uz: 'Keyingi darajaga chiqish uchun yana {count} token to‘plang!'
  },
  token_history_title: {
    en: 'Token Earning Breakdown & Transaction History',
    uz: 'Tokenlar tarixi va operatsiyalar'
  },
  no_quiz_tokens_yet: {
    en: "You haven't completed any quizzes yet. Go to Quiz Center to earn your first tokens!",
    uz: "Hali test topshirmadingiz. Birinchi tokenlaringizni olish uchun Test markaziga o'ting!"
  },
  bronze_scholar: {
    en: 'Bronze Scholar',
    uz: 'Bronza darajasi'
  },
  silver_scholar: {
    en: 'Silver Scholar',
    uz: 'Kumush darajasi'
  },
  gold_scholar: {
    en: 'Gold Scholar',
    uz: 'Oltin darajasi'
  },
  diamond_scholar: {
    en: 'Diamond Scholar',
    uz: 'Olmos darajasi'
  },
  token_earning_history: {
    en: 'Token Earning Breakdown & Transaction History',
    uz: 'Tokenlar tarixi va operatsiyalar'
  },
  score_label_colon: {
    en: 'Score:',
    uz: 'Natija:'
  },
  edit_announcement: {
    en: 'Edit announcement',
    uz: 'Eʼlonni tahrirlash'
  },
  delete_announcement: {
    en: 'Delete announcement',
    uz: 'Eʼlonni o‘chirish'
  },
  announcement_details_placeholder: {
    en: 'Write details for students and teachers...',
    uz: "O'quvchilar va o'qituvchilar uchun ma'lumot yozing..."
  },
  supabase_backend_database: {
    en: 'Supabase Backend & Database',
    uz: 'Supabase server qismi va ma’lumotlar bazasi'
  },
  connected_status: {
    en: 'Connected',
    uz: 'Ulangan'
  },
  backend_credentials_description: {
    en: 'Manage backend connection credentials & SQL migrations',
    uz: 'Serverga ulanish ma’lumotlari va SQL migratsiyalarini boshqaring'
  },
  connection_settings: {
    en: 'Connection Settings',
    uz: 'Ulanish sozlamalari'
  },
  sql_migration_script: {
    en: 'SQL Migration Script',
    uz: 'SQL migratsiya skripti'
  },
  project_url: {
    en: 'Project URL',
    uz: 'Loyiha URL manzili'
  },
  connect_supabase_instructions: {
    en: 'Paste your project credentials and run the SQL migration script in your Supabase SQL Editor. A live connection is required to use the app.',
    uz: 'Loyiha ma’lumotlarini kiriting va SQL migratsiyasini Supabase muharririda bajaring. Ilovadan foydalanish uchun faol ulanish shart.'
  },
  credentials_saved_refreshing: {
    en: 'Credentials saved! Refreshing...',
    uz: 'Ulanish ma’lumotlari saqlandi! Sahifa yangilanmoqda...'
  },
  save_connect: {
    en: 'Save & Connect',
    uz: 'Saqlash va ulanish'
  },
  execute_sql_in_supabase: {
    en: 'Execute this in your Supabase Project > SQL Editor:',
    uz: 'Buni Supabase loyihangizdagi SQL muharririda bajaring:'
  },
  copied_sql: {
    en: 'Copied SQL!',
    uz: 'SQL nusxalandi!'
  },
  copy_sql_migration: {
    en: 'Copy Entire SQL Migration',
    uz: 'Butun SQL migratsiyasini nusxalash'
  },
  open_supabase_dashboard: {
    en: 'Open Supabase Dashboard',
    uz: 'Supabase boshqaruv panelini ochish'
  },
  scholarship_full_term: {
    en: 'Full Term Scholarship',
    uz: 'To‘liq mavsum stipendiyasi'
  },
  scholarship_full_term_description: {
    en: 'Top 3 students at the end of each semester receive 100% tuition coverage for next term.',
    uz: 'Har semestr yakunida eng yuqori natijaga erishgan 3 nafar o‘quvchining keyingi mavsum to‘lovi to‘liq qoplanadi.'
  },
  mock_exam_vouchers: {
    en: 'Free Mock Exam Vouchers',
    uz: 'Bepul sinov imtihoni vaucherlari'
  },
  mock_exam_vouchers_description: {
    en: 'Redeem 200 tokens for official Cambridge & British Council full-length mock vouchers.',
    uz: '200 token evaziga Cambridge va British Council rasmiy to‘liq sinov imtihoni vaucherlarini oling.'
  },
  exclusive_tutoring: {
    en: 'Exclusive 1-on-1 Tutoring',
    uz: 'Maxsus individual darslar'
  },
  exclusive_tutoring_description: {
    en: 'Book private IELTS Speaking or Writing feedback sessions with senior master teachers.',
    uz: 'Tajribali ustozlar bilan IELTS Speaking yoki Writing bo‘yicha individual mashg‘ulotlarni band qiling.'
  },

  // Student Online Activity & Presence Tracking
  nav_online_activity: {
    en: 'Online Activity',
    uz: 'Online Faollik'
  },
  online_presence_live_badge: {
    en: 'Live Presence Telemetry',
    uz: 'Jonli Faollik Kuzatuvi'
  },
  online_scope_all: {
    en: 'All Center Students',
    uz: 'Barcha o‘quvchilar'
  },
  online_scope_assigned: {
    en: 'Assigned Group Students',
    uz: 'Biriktirilgan guruh o‘quvchilari'
  },
  online_activity_title: {
    en: 'Student Online Activity & Sessions',
    uz: 'O‘quvchilar Online Faolligi'
  },
  online_activity_subtitle: {
    en: 'Track real-time online status, exact login-to-logout session durations, and daily/weekly platform engagement.',
    uz: 'O‘quvchilarning hozirgi online holati, qachondan qachongacha tizimda bo‘lgani hamda kunlik va haftalik faolligini kuzating.'
  },
  refresh_activity: {
    en: 'Refresh',
    uz: 'Yangilash'
  },
  currently_online: {
    en: 'Currently Online',
    uz: 'Hozir Online'
  },
  of_total_students: {
    en: 'of {total} students',
    uz: '{total} nafar o‘quvchidan'
  },
  live_now_label: {
    en: 'Live now',
    uz: 'Jonli'
  },
  none_online_label: {
    en: 'All offline',
    uz: 'Hamma offline'
  },
  today_total_time: {
    en: "Today's Total Time",
    uz: 'Bugungi umumiy vaqt'
  },
  today_active_duration_desc: {
    en: 'Combined active study duration today',
    uz: 'Bugungi barcha sessiyalar yig‘indisi'
  },
  weekly_total_time: {
    en: '7-Day Total Time',
    uz: 'Haftalik umumiy vaqt'
  },
  last_7_days_desc: {
    en: 'Total online engagement in the last 7 days',
    uz: 'Oxirgi 7 kunlik jami online faollik'
  },
  today_sessions_count: {
    en: "Today's Sessions",
    uz: 'Bugungi sessiyalar'
  },
  recorded_logins_today: {
    en: 'Tracked student sessions today',
    uz: 'Bugun qayd etilgan sessiyalar'
  },
  heartbeat_active_label: {
    en: '35s heartbeat',
    uz: 'Jonli kuzatuv'
  },
  today_label: {
    en: 'Today',
    uz: 'Bugun'
  },
  weekly_label: {
    en: '7 days',
    uz: '7 kun'
  },
  last_7_days_label: {
    en: 'Last 7 days',
    uz: 'Oxirgi 7 kun'
  },
  all_time_label: {
    en: 'All time',
    uz: 'Barcha vaqt'
  },
  specific_date_label: {
    en: 'Pick a date',
    uz: 'Aniq sana'
  },
  all_groups_option: {
    en: 'All groups',
    uz: 'Barcha guruhlar'
  },
  student_sessions_roster: {
    en: 'Student Presence & Session History',
    uz: 'O‘quvchilar holati va sessiyalar tarixi'
  },
  no_matching_student_activity: {
    en: 'No students match the selected filters.',
    uz: 'Tanlangan filter bo‘yicha o‘quvchilar topilmadi.'
  },
  student_column: {
    en: 'Student',
    uz: 'O‘quvchi'
  },
  presence_status_column: {
    en: 'Status & Current / Last Session',
    uz: 'Holati va joriy / oxirgi sessiya'
  },
  today_time_column: {
    en: 'Today',
    uz: 'Bugun'
  },
  weekly_time_column: {
    en: 'Last 7 Days',
    uz: 'Haftalik'
  },
  sessions_history_column: {
    en: 'Sessions History',
    uz: 'Sessiyalar tarixi'
  },
  last_seen_label: {
    en: 'Last seen',
    uz: 'Oxirgi kirish'
  },
  sessions_count_badge: {
    en: '{count} sessions',
    uz: '{count} ta sessiya'
  },
  session_history_for: {
    en: 'Session History: {name}',
    uz: 'Sessiyalar tarixi: {name}'
  },
  selected_period_total: {
    en: 'Period total',
    uz: 'Tanlangan davr jami'
  },
  no_sessions_in_period: {
    en: 'No online sessions recorded in this date range.',
    uz: 'Bu davr uchun online sessiyalar qayd etilmagan.'
  },
  active_session_now: {
    en: 'Active right now',
    uz: 'Hozir saytda faol'
  },
  completed_session: {
    en: 'Completed session',
    uz: 'Yakunlangan sessiya'
  }
} as const;

export type TranslationKey = keyof typeof translations;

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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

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
