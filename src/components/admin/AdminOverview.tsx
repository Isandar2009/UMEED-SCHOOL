import React from 'react';
import {
  Users,
  Award,
  FolderTree,
  CreditCard,
  Coins,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  GraduationCap,
  Calendar,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Activity,
  UserCheck,
  ChevronRight,
  CalendarCheck
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../lib/date';
import { formatGroupSchedule, getGroupSchedule } from '../../lib/groupSchedule';
import { getPaymentSummary, getPaymentsForStudents } from '../../lib/payments';
import { getAttendancePercentage, toDateKey } from '../../lib/attendance';
import { StatCard } from '../common/StatCard';
import { Link } from 'react-router-dom';
import { isSessionEffectivelyOnline } from '../../lib/onlineSessions';

export const AdminOverview: React.FC = () => {
  const { allUsers, groups, studentTokens, payments, news, quizzes, submissions, enrollments, attendance, attendanceLoading, onlineSessions } = useData();
  const { t, language } = useLanguage();
  const students = allUsers.filter(u => u.role === 'student' && u.is_active !== false);
  const studentIds = new Set(students.map(student => student.id));
  const studentEnrollments = enrollments.filter(enrollment => studentIds.has(enrollment.student_id));
  const studentSubmissions = submissions.filter(submission => studentIds.has(submission.student_id));
  const studentPayments = getPaymentsForStudents(payments, studentIds);
  const liveOnlineStudentsCount = new Set(
    onlineSessions
      .filter(session => studentIds.has(session.student_id) && isSessionEffectivelyOnline(session))
      .map(session => session.student_id)
  ).size;

  // User metrics
  const teachers = allUsers.filter(u => u.role === 'teacher');
  const assistants = allUsers.filter(u => u.role === 'teacher_assistant');
  const totalStudents = students.length;
  const totalFaculty = teachers.length + assistants.length;
  const totalGroups = groups.length;

  // Calculate total distributed tokens
  const totalTokensDistributed = students.reduce(
    (total, student) => total + (studentTokens[student.id] || 0),
    0
  );

  // English Gamification Leader
  const studentsWithTokens = students
    .map(s => ({
      ...s,
      tokens: studentTokens[s.id] || 0
    }))
    .sort((a, b) => b.tokens - a.tokens);

  const topStudent = studentsWithTokens.length > 0 && studentsWithTokens[0].tokens > 0 
    ? studentsWithTokens[0] 
    : null;

  // Active English Quizzes
  const activeQuizzesCount = quizzes.filter(q => {
    if (!q.deadline) return true;
    return new Date(q.deadline).getTime() > Date.now();
  }).length;

  const today = new Date();
  const todayKey = toDateKey(today);
  const todayAttendance = attendance.filter(
    record => record.date === todayKey && studentIds.has(record.student_id)
  );
  const todayPresent = todayAttendance.filter(record => record.status === 'present').length;
  const todayAbsent = todayAttendance.filter(record => record.status === 'absent').length;

  // Payment statistics & amounts
  const paymentSummary = getPaymentSummary(studentPayments, today);
  const {
    totalCount: totalPayments,
    paidCount,
    pendingCount,
    overdueCount,
    paidAmount,
    pendingAmount,
    overdueAmount,
    totalAmount: totalExpectedAmount,
    collectionRate,
    paidPercentage: paidAmountRate,
    pendingPercentage: pendingAmountRate,
    overduePercentage: overdueAmountRate
  } = paymentSummary;

  // Current Date display
  const dateFormatted = formatDate(today, 'long', language);
  const weekdays = [
    t('weekday_monday'), t('weekday_tuesday'), t('weekday_wednesday'), t('weekday_thursday'),
    t('weekday_friday'), t('weekday_saturday'), t('weekday_sunday')
  ];
  const displaySchedule = (group: (typeof groups)[number]) => getGroupSchedule(group)
    ? formatGroupSchedule(group, weekdays)
    : t('schedule_legacy_fallback', { schedule: group.schedule });

  // Time greeting
  const hour = today.getHours();
  const greeting =
    hour < 12
      ? t('greeting_morning')
      : hour < 18
      ? t('greeting_afternoon')
      : t('greeting_evening');

  // Course subjects mapping
  const courseColors: Record<string, { badge: string; text: string; bg: string }> = {
    English: {
      badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      text: 'text-indigo-400',
      bg: 'from-indigo-500/10'
    },
    SAT: {
      badge: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      text: 'text-purple-400',
      bg: 'from-purple-500/10'
    },
    Mathematics: {
      badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      text: 'text-emerald-400',
      bg: 'from-emerald-500/10'
    },
    'Computer Literacy': {
      badge: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      text: 'text-cyan-400',
      bg: 'from-cyan-500/10'
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Executive Welcome & Control Header with Spatial UI & Maximalist Depth */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-r from-slate-900/90 via-indigo-950/50 to-slate-900/90 border border-white/10 p-4 sm:p-6 lg:p-8 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.7)] backdrop-blur-2xl specular-top">
        {/* Volumetric Chromatic Ambient Orbs */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-96 h-96 rounded-full bg-gradient-to-br from-indigo-500/20 via-purple-500/10 to-transparent blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-gradient-to-tr from-cyan-500/15 via-indigo-500/10 to-transparent blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 sm:gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-400/30 shadow-[0_0_12px_rgba(99,102,241,0.25)]">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                UMEED ACADEMY LMS
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.25)]">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {t('system_online')}
              </span>
            </div>

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              {greeting}, <span className="bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-transparent drop-shadow-[0_0_20px_rgba(99,102,241,0.3)]">{t('admin_overview_title')}</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed flex items-center gap-2 font-medium flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-semibold capitalize">
                <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                {dateFormatted}
              </span>
              <span className="text-slate-600 hidden sm:inline">•</span>
              <span className="text-slate-400 hidden sm:inline">{t('admin_overview_subtitle')}</span>
            </p>
          </div>

          {/* Quick Action Navigation Buttons - Clean 2-column touch grid on mobile, row on desktop */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto shrink-0">
            <Link
              to="/admin/users"
              className="px-3 py-2.5 rounded-xl sm:rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-xs font-black text-slate-200 border border-white/10 hover:border-indigo-500/50 shadow-md flex items-center justify-center gap-2 transition-all hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(99,102,241,0.25)] active:scale-[0.98] min-h-[42px]"
            >
              <Users className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate">{t('accounts_short')}</span>
            </Link>

            <Link
              to="/admin/groups"
              className="px-3 py-2.5 rounded-xl sm:rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-xs font-black text-slate-200 border border-white/10 hover:border-cyan-500/50 shadow-md flex items-center justify-center gap-2 transition-all hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(6,182,212,0.25)] active:scale-[0.98] min-h-[42px]"
            >
              <FolderTree className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="truncate">{t('manage_groups_btn')}</span>
            </Link>

            <Link
              to="/admin/payments"
              className="px-3 py-2.5 rounded-xl sm:rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-xs font-black text-slate-200 border border-white/10 hover:border-emerald-500/50 shadow-md flex items-center justify-center gap-2 transition-all hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(16,185,129,0.25)] active:scale-[0.98] min-h-[42px]"
            >
              <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{t('payments_short')}</span>
            </Link>

            <Link
              to="/admin/news"
              className="px-3 py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-xs font-black text-white shadow-[0_0_25px_rgba(99,102,241,0.4)] border border-indigo-400/40 flex items-center justify-center gap-2 transition-all hover:scale-[1.03] active:scale-[0.98] min-h-[42px]"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('publish_announcement_btn')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Top 5 Key Performance Indicators */}
      <div className="grid auto-rows-fr grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 items-stretch gap-3 sm:gap-4 lg:gap-5">
        <StatCard
          title={t('stat_total_students')}
          value={totalStudents}
          subtext={t('stat_student_subjects')}
          icon={Users}
          color="indigo"
          trend={t('active_count_label', { count: totalStudents })}
          trendUp={true}
        />

        <StatCard
          title={t('stat_total_teachers')}
          value={totalFaculty}
          subtext={t('teacher_count_split', { teachers: teachers.length, assistants: assistants.length })}
          icon={GraduationCap}
          color="emerald"
          trend={t('active_count_label', { count: totalFaculty })}
          trendUp={true}
        />

        <StatCard
          title={t('stat_active_groups')}
          value={totalGroups}
          subtext={t('stat_classes_in_session')}
          icon={FolderTree}
          color="cyan"
          trend={t('enrolled_count_label', { count: studentEnrollments.length })}
          trendUp={true}
        />

        <StatCard
          title={t('stat_token_distribution')}
          value={`${totalTokensDistributed.toLocaleString()}`}
          subtext={t('stat_quiz_rewards')}
          icon={Coins}
          color="amber"
          trend={t('gamified_label')}
          trendUp={true}
        />

        <StatCard
          title={t('stat_tuition_collection')}
          value={`${collectionRate}%`}
          subtext={t('paid_count_of_total', { paid: paidCount, total: totalPayments })}
          icon={CreditCard}
          color="purple"
          trend={overdueCount > 0 ? t('overdue_count', { count: overdueCount }) : t('payment_healthy')}
          trendUp={overdueCount === 0}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <Link
          to="/admin/attendance"
          className="group flex min-w-0 flex-col gap-4 rounded-3xl border border-emerald-500/30 bg-gradient-to-r from-slate-900/90 via-emerald-950/20 to-slate-900/90 p-5 backdrop-blur-2xl shadow-[0_12px_30px_rgba(16,185,129,0.15)] ring-1 ring-inset ring-emerald-500/20 transition-all hover:border-emerald-400 hover:shadow-[0_15px_40px_rgba(16,185,129,0.25)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/15 p-3.5 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.25)] shrink-0">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-white text-sm sm:text-base">{t('attendance_monthly_summary')}</h2>
              <p className="mt-1 break-words text-xs text-slate-300 font-medium">
                <span className="text-emerald-400 font-bold">{t('attendance_total_present')}: {todayPresent}</span> · <span className="text-rose-400 font-bold">{t('attendance_total_absent')}: {todayAbsent}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-200 to-teal-400 font-mono">
              {attendanceLoading ? '—' : `${getAttendancePercentage(todayAttendance)}%`}
            </span>
            <span className="text-xs font-bold text-indigo-300 group-hover:text-indigo-200 flex items-center gap-1 transition-transform group-hover:translate-x-1 shrink-0">{t('attendance_dashboard_link')} →</span>
          </div>
        </Link>

        <Link
          to="/admin/online-activity"
          className="group flex min-w-0 flex-col gap-4 rounded-3xl border border-cyan-500/30 bg-gradient-to-r from-slate-900/90 via-cyan-950/20 to-slate-900/90 p-5 backdrop-blur-2xl shadow-[0_12px_30px_rgba(6,182,212,0.15)] ring-1 ring-inset ring-cyan-500/20 transition-all hover:border-cyan-400 hover:shadow-[0_15px_40px_rgba(6,182,212,0.25)] sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/15 p-3.5 text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.25)] shrink-0">
              <Activity className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-extrabold text-white text-sm sm:text-base flex items-center gap-2">
                <span>{t('nav_online_activity')}</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </h2>
              <p className="mt-1 break-words text-xs text-slate-300 font-medium">
                {t('of_total_students', { total: totalStudents })}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 to-emerald-400 font-mono">
              {liveOnlineStudentsCount} online
            </span>
            <span className="text-xs font-bold text-cyan-300 group-hover:text-cyan-200 flex items-center gap-1 transition-transform group-hover:translate-x-1 shrink-0">{t('view_details')} →</span>
          </div>
        </Link>
      </div>

      {/* Financial Health Section & English Tokenomics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payment Tracker Progress Card */}
        <div className="rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950/90 to-[#030712] p-6 sm:p-7 border border-white/10 backdrop-blur-2xl lg:col-span-2 flex flex-col justify-between shadow-[0_20px_45px_-10px_rgba(0,0,0,0.7)] ring-1 ring-inset ring-white/10">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">
                      {t('monthly_tuition_status')}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {t('current_billing_cycle', {
                        month: formatDate(new Date(), 'month-year', language)
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                    {t('collection_progress')}
                  </span>
                  <span className="text-lg font-black text-emerald-400">
                    {collectionRate}%
                  </span>
                </div>
                <Link
                  to="/admin/payments"
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-indigo-300 border border-slate-700 flex items-center gap-1.5 transition-colors"
                >
                  {t('view_details')} <ArrowUpRight className="w-4 h-4 text-indigo-400" />
                </Link>
              </div>
            </div>

            {/* Total Collected Revenue Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
              <div>
                <span className="text-xs text-slate-400 block">
                  {t('total_collected_tuition')}
                </span>
                <span className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5 block">
                  {paidAmount.toLocaleString()} <span className="text-xs font-semibold text-emerald-400">{t('currency_sum')}</span>
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">
                  {t('total_invoiced_target')}
                </span>
                <span className="text-xl sm:text-2xl font-black text-slate-300 tracking-tight mt-0.5 block">
                  {totalExpectedAmount.toLocaleString()} <span className="text-xs font-semibold text-slate-400">{t('currency_sum')}</span>
                </span>
              </div>
            </div>

            {/* Visual multi-segment progress bar */}
            <div className="space-y-2.5">
              <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800/80 p-0.5">
                <div
                  style={{ width: `${paidAmountRate}%` }}
                  className="bg-emerald-500 h-full rounded-l-full transition-all duration-500"
                  title={`${t('pay_paid')}: ${paidCount}`}
                />
                <div
                  style={{ width: `${pendingAmountRate}%` }}
                  className="bg-amber-500 h-full transition-all duration-500"
                  title={`${t('pay_pending')}: ${pendingCount}`}
                />
                <div
                  style={{ width: `${overdueAmountRate}%` }}
                  className="bg-rose-500 h-full rounded-r-full transition-all duration-500"
                  title={`${t('pay_overdue')}: ${overdueCount}`}
                />
              </div>

              {/* Status Breakdown Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 transition-all hover:border-emerald-500/40">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4" /> {t('pay_paid')}
                    </span>
                    <span className="text-xs font-bold text-emerald-300">
                      {Math.round(paidAmountRate)}%
                    </span>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">{t('students_count', { count: paidCount })}</p>
                  <p className="text-xs font-medium text-emerald-400/90 mt-1">
                    {paidAmount.toLocaleString()} {t('currency_sum')}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 transition-all hover:border-amber-500/40">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider">
                      <Clock className="w-4 h-4" /> {t('pay_pending')}
                    </span>
                    <span className="text-xs font-bold text-amber-300">
                      {Math.round(pendingAmountRate)}%
                    </span>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">{t('students_count', { count: pendingCount })}</p>
                  <p className="text-xs font-medium text-amber-400/90 mt-1">
                    {pendingAmount.toLocaleString()} {t('currency_sum')}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 transition-all hover:border-rose-500/40">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-rose-400 text-xs font-bold uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4" /> {t('pay_overdue')}
                    </span>
                    <span className="text-xs font-bold text-rose-300">
                      {Math.round(overdueAmountRate)}%
                    </span>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">{t('students_count', { count: overdueCount })}</p>
                  <p className="text-xs font-medium text-rose-400/90 mt-1">
                    {overdueAmount.toLocaleString()} {t('currency_sum')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* English Gamification & Tokenomics Card (Spatial UI & Maximalist Specular) */}
        <div className="spatial-card rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-900 to-amber-950/25 p-6 sm:p-7 border border-amber-500/25 backdrop-blur-2xl flex flex-col justify-between shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 rounded-full bg-amber-500/15 blur-3xl pointer-events-none group-hover:bg-amber-500/25 transition-all duration-700" />
          <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-36 h-36 rounded-full bg-indigo-500/10 blur-2xl pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm shadow-amber-500/20">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                {t('english_tokenomics')}
              </span>
              <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-lg shadow-amber-500/20 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                <Coins className="w-5 h-5" />
              </div>
            </div>

            <h4 className="text-xl font-black text-white mt-4 tracking-tight">
              <span className="text-gold-shimmer">{t('active_reward_circulation')}</span>
            </h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {t('quiz_reward_description')}
            </p>

            {/* Token Ecosystem Telemetry Grid */}
            <div className="mt-5 p-4 rounded-2xl bg-slate-950/80 border border-amber-500/20 backdrop-blur-md space-y-3.5 ring-1 ring-inset ring-white/5 shadow-inner">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">{t('total_awarded')}</span>
                <span className="font-mono text-amber-300 font-black text-sm drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]">
                  {totalTokensDistributed.toLocaleString()} 🪙
                </span>
              </div>

              {/* Real Top Student Highlight */}
              <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-800/80">
                <span className="text-slate-400 font-medium">{t('leaderboard_leader')}</span>
                {topStudent ? (
                  <span className="inline-flex items-center gap-1.5 text-white font-bold">
                    <span className="text-amber-400 text-sm">👑</span>
                    <span className="truncate max-w-[120px]">{topStudent.full_name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      {topStudent.tokens} 🪙
                    </span>
                  </span>
                ) : (
                  <span className="text-slate-400 font-medium italic">
                    {t('no_pending_submissions')}
                  </span>
                )}
              </div>

              {/* Real Active Quizzes Count */}
              <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-800/80">
                <span className="text-slate-400 font-medium">{t('active_quizzes')}</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  {t('live_quizzes', { count: activeQuizzesCount })}
                </span>
              </div>

              {/* Total Submissions */}
              <div className="flex items-center justify-between text-xs pt-2.5 border-t border-slate-800/80">
                <span className="text-slate-400 font-medium">{t('total_quiz_submissions')}</span>
                <span className="text-cyan-300 font-bold">
                  {t('tests_count_label', { count: studentSubmissions.length })}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/admin/users"
            className="mt-6 w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500/25 via-amber-500/35 to-amber-600/25 hover:from-amber-500/40 hover:to-amber-600/40 text-amber-200 text-xs font-black text-center border border-amber-500/40 transition-all shadow-lg shadow-amber-950/40 flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Coins className="w-4 h-4 text-amber-300" />
            {t('manage_student_tokens')}
          </Link>
        </div>
      </div>

      {/* Active Course Groups & Center Announcements (Spatial UI & Maximalism) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Groups Overview */}
        <div className="spatial-card rounded-3xl bg-slate-900/80 p-6 sm:p-7 border border-white/10 backdrop-blur-2xl shadow-2xl flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none group-hover:bg-cyan-500/20 transition-all duration-700" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-lg shadow-cyan-500/20">
                  <FolderTree className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">
                    {t('active_course_groups', { count: 4 })}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('active_cohorts_count_label', { count: groups.length })}
                  </p>
                </div>
              </div>
              <Link
                to="/admin/groups"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 transition-colors px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 hover:border-indigo-500/40"
              >
                {t('manage_all')}
              </Link>
            </div>

            <div className="space-y-3">
              {groups.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  {t('no_cohorts_found')}
                </div>
              ) : (
                groups.slice(0, 5).map(group => {
                  const courseStyle = courseColors[group.course_name || 'English'] || courseColors.English;
                  const groupStudentsCount = studentEnrollments.filter(enrollment => enrollment.group_id === group.id).length;

                  return (
                    <div
                      key={group.id}
                      className="p-4 rounded-2xl bg-slate-950/70 border border-white/5 flex items-center justify-between hover:border-cyan-500/40 hover:bg-slate-950/90 transition-all duration-300 hover:translate-x-1.5 shadow-sm group/item"
                    >
                      <div className="min-w-0 pr-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-white truncate group-hover/item:text-cyan-300 transition-colors">{group.name}</span>
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border uppercase tracking-wider ${courseStyle.badge}`}>
                            {group.course_name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className="text-slate-500">{t('instructor_label')}</span>
                          <span className="text-slate-200 font-semibold">{group.teacher_name || t('unassigned')}</span>
                          <span className="text-slate-600">•</span>
                          <span className="text-slate-400 font-mono text-[11px]">{displaySchedule(group)}</span>
                        </p>
                      </div>
                      <span className="shrink-0 text-xs font-mono font-black text-cyan-300 bg-cyan-950/40 border border-cyan-500/30 px-3 py-1.5 rounded-xl shadow-sm">
                        {t('students_count', { count: groupStudentsCount })}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <Link
            to="/admin/groups"
            className="mt-6 w-full py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 text-xs font-bold text-slate-200 text-center border border-slate-700/80 hover:border-cyan-500/40 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-slate-950/50"
          >
            <FolderTree className="w-4 h-4 text-cyan-400" />
            {t('view_all_cohorts_create_group')}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </Link>
        </div>

        {/* Latest Announcements */}
        <div className="spatial-card rounded-3xl bg-slate-900/80 p-6 sm:p-7 border border-white/10 backdrop-blur-2xl shadow-2xl flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 rounded-full bg-amber-500/10 blur-3xl pointer-events-none group-hover:bg-amber-500/20 transition-all duration-700" />

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-lg shadow-amber-500/20">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white tracking-tight">
                    {t('center_announcements_news')}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t('announcements_count_label', { count: news.length })}
                  </p>
                </div>
              </div>
              <Link
                to="/admin/news"
                className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 transition-colors px-3 py-1.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 hover:border-indigo-500/40"
              >
                {t('post_news')}
              </Link>
            </div>

            <div className="space-y-3">
              {news.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  {t('no_announcements_published')}
                </div>
              ) : (
                news.slice(0, 3).map(item => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-950/70 border border-white/5 flex gap-4 hover:border-amber-500/40 hover:bg-slate-950/90 transition-all duration-300 hover:translate-x-1.5 group/news shadow-sm"
                  >
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-800 ring-1 ring-white/10"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 text-slate-500 ring-1 ring-white/5">
                        <BookOpen className="w-6 h-6 text-indigo-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        {item.is_pinned && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/35 shadow-sm">
                            {t('pinned_label')}
                          </span>
                        )}
                        <h5 className="text-sm font-bold text-white truncate group-hover/news:text-amber-300 transition-colors">{item.title}</h5>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2 mt-1 leading-relaxed">
                        {item.content}
                      </p>
                      {item.created_at && (
                        <p className="text-[10px] text-slate-400 mt-2 font-mono">
                          {formatDate(new Date(item.created_at), 'short', language)}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <Link
            to="/admin/news"
            className="mt-6 w-full py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 text-xs font-bold text-slate-200 text-center border border-slate-700/80 hover:border-amber-500/40 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99] shadow-lg shadow-slate-950/50"
          >
            <Plus className="w-4 h-4 text-indigo-400" />
            {t('publish_or_manage_news')}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          </Link>
        </div>
      </div>
    </div>
  );
};
