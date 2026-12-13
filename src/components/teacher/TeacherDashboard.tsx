import React from 'react';
import {
  CalendarCheck,
  Award,
  BookOpen,
  Users,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  GraduationCap,
  Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { getAvatarDisplayUrl } from '../../lib/avatars';
import { StatCard } from '../common/StatCard';
import { Link } from 'react-router-dom';
import { getAccessibleGroupIds } from '../../lib/roles';
import { formatDate } from '../../lib/date';
import { formatGroupSchedule, getGroupSchedule } from '../../lib/groupSchedule';

export const TeacherDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, enrollments, allUsers, quizzes, resources } = useData();
  const { t, language } = useLanguage();
  const accessibleGroupIds = getAccessibleGroupIds(currentUser, groups);

  // Strict Group Isolation: Filter ONLY groups assigned to this teacher/assistant
  const myGroups = groups.filter(g => accessibleGroupIds.includes(g.id));
  const myGroupIds = myGroups.map(g => g.id);

  // Filter students enrolled ONLY in this teacher's groups
  const myEnrolledStudentIds = Array.from(
    new Set(enrollments.filter(e => myGroupIds.includes(e.group_id)).map(e => e.student_id))
  );
  const myStudents = allUsers.filter(u => myEnrolledStudentIds.includes(u.id));

  // Check if teacher instructs English
  const isEnglishTeacher = myGroups.some(
    g => g.course_name === 'English' || g.course_id === 'course-1'
  );

  const myQuizzes = quizzes.filter(q => myGroupIds.includes(q.group_id));
  const myResources = resources.filter(r => myGroupIds.includes(r.group_id));

  const today = new Date();
  const dateFormatted = formatDate(today, 'long', language);
  const weekdays = [
    t('weekday_monday'), t('weekday_tuesday'), t('weekday_wednesday'), t('weekday_thursday'),
    t('weekday_friday'), t('weekday_saturday'), t('weekday_sunday')
  ];
  const displaySchedule = (group: (typeof myGroups)[number]) => getGroupSchedule(group)
    ? formatGroupSchedule(group, weekdays)
    : t('schedule_legacy_fallback', { schedule: group.schedule });

  const hour = today.getHours();
  const greeting =
    hour < 12
      ? language === 'uz' ? 'Xayrli tong' : 'Good morning'
      : hour < 18
      ? language === 'uz' ? 'Xayrli kun' : 'Good afternoon'
      : language === 'uz' ? 'Xayrli kech' : 'Good evening';

  const courseBadges: Record<string, string> = {
    English: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    SAT: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    Mathematics: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    'Computer Literacy': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fadeIn pb-12">
      {/* Executive Teacher Hero Banner (Spatial UI & Maximalism) */}
      <div className="spatial-card relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-white/10 p-4 sm:p-6 lg:p-8 shadow-2xl backdrop-blur-2xl specular-top group">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none group-hover:scale-105 transition-transform duration-1000" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-80 h-80 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 sm:gap-6">
          <div className="space-y-2 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-sm shadow-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {t('group_isolation_badge')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-slate-950/70 text-slate-300 border border-white/10 shadow-inner">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                <span className="capitalize">{dateFormatted}</span>
              </span>
            </div>

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              {greeting}, <span className="text-emerald-shimmer">{currentUser?.full_name}</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {language === 'uz'
                ? `Sizga ${myGroups.length} ta alohida guruh va ${myStudents.length} nafar faol o'quvchi biriktirilgan. Barcha jadvallar va baholar xavfsiz izolyatsiyalangan.`
                : `Managing ${myGroups.length} isolated course ${myGroups.length === 1 ? 'group' : 'groups'} with ${myStudents.length} active students under strict access isolation.`}
            </p>
          </div>

          {/* Quick Actions - 2-column touch grid on mobile, row on desktop */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto shrink-0">
            <Link
              to="/teacher/attendance"
              className="px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-xs font-bold text-white shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] min-h-[42px]"
            >
              <CalendarCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">{t('mark_today_attendance')}</span>
            </Link>

            {isEnglishTeacher && (
              <Link
                to="/teacher/quizzes"
                className="px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 text-xs font-black shadow-xl shadow-amber-500/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] min-h-[42px]"
              >
                <Award className="w-4 h-4 text-slate-950 shrink-0" />
                <span className="truncate">{t('english_quiz_engine_btn')}</span>
              </Link>
            )}

            <Link
              to="/teacher/online-activity"
              className="px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-emerald-500/15 hover:bg-emerald-500/25 text-xs font-bold text-emerald-200 border border-emerald-500/35 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-emerald-950/40 min-h-[42px]"
            >
              <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{t('nav_online_activity')}</span>
            </Link>

            <Link
              to="/teacher/resources"
              className="px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-slate-800/80 hover:bg-slate-700/90 text-xs font-bold text-slate-200 border border-white/10 hover:border-cyan-500/40 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-slate-950/40 min-h-[42px]"
            >
              <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="truncate">{language === 'uz' ? 'Materiallar' : 'Resources'}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Teacher Top Metrics (2 cols on mobile, 4 on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        <StatCard
          title={t('teacher_assigned_cohorts')}
          value={myGroups.length}
          subtext={language === 'uz' ? 'Alohida ajratilgan guruhlar' : 'Your isolated classes'}
          icon={Calendar}
          color="indigo"
          trend={`${myGroups.length} ${language === 'uz' ? 'guruh' : 'groups'}`}
          trendUp={true}
        />

        <StatCard
          title={t('teacher_my_students')}
          value={myStudents.length}
          subtext={language === 'uz' ? "Siz o'qitayotgan o'quvchilar" : 'Students under your care'}
          icon={Users}
          color="emerald"
          trend={`${myStudents.length} ${language === 'uz' ? 'talaba' : 'students'}`}
          trendUp={true}
        />

        {isEnglishTeacher ? (
          <StatCard
            title={t('teacher_active_quizzes')}
            value={myQuizzes.length}
            subtext={language === 'uz' ? 'Avtomatik testlar' : 'Automated English tests'}
            icon={Award}
            color="amber"
            trend={language === 'uz' ? '🪙 Mukofotli' : '🪙 Rewards'}
            trendUp={true}
          />
        ) : (
          <StatCard
            title={language === 'uz' ? 'Nashr Qilingan Darsliklar' : 'Published Materials'}
            value={myResources.length}
            subtext={language === 'uz' ? 'Dars materiallari' : 'Course study files'}
            icon={BookOpen}
            color="purple"
            trend={`${myResources.length} ${language === 'uz' ? 'fayl' : 'files'}`}
            trendUp={true}
          />
        )}

        <StatCard
          title={t('teacher_teaching_status')}
          value={language === 'uz' ? 'Darslar Faol' : 'In Session'}
          subtext={language === 'uz' ? '2026 O‘quv Yili' : '2026 Academic Term'}
          icon={Clock}
          color="cyan"
          trend={language === 'uz' ? 'Jadval bo‘yicha' : 'On Schedule'}
          trendUp={true}
        />
      </div>

      {/* English Quiz Engine Callout for English Instructors (Spatial UI & Maximalism) */}
      {isEnglishTeacher && (
        <div className="spatial-card relative overflow-hidden rounded-3xl p-6 sm:p-7 border border-amber-500/35 bg-gradient-to-r from-amber-950/30 via-slate-900 to-indigo-950/30 shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-5 backdrop-blur-2xl group">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-60 h-60 rounded-full bg-amber-500/15 blur-3xl pointer-events-none group-hover:bg-amber-500/25 transition-all duration-700" />

          <div className="relative z-10 flex items-start gap-4 min-w-0">
            <div className="p-3.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0 shadow-lg shadow-amber-500/20 group-hover:rotate-6 transition-all">
              <Sparkles className="w-6 h-6 animate-pulse text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h4 className="text-base sm:text-lg font-black text-white tracking-tight">
                  {language === 'uz' ? 'Ingliz Tili Avtomatlashtirilgan Test Tizimi' : 'English Gamified Quiz Engine Active'}
                </h4>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-black border border-amber-500/35 uppercase tracking-wider shadow-sm">
                  ⚡ EXCLUSIVE
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
                {language === 'uz'
                  ? 'Guruhlaringiz uchun testlar tuzing, aniq muddat qo‘ying va token mukofotlarini belgilang. Natijalar avtomatik baholanib, o‘quvchilar hamyoniga tokenlar tushadi.'
                  : 'Create multiple-choice or short-answer challenges with auto-locking deadlines. Scores are automatically graded and student token wallets are credited instantly.'}
              </p>
            </div>
          </div>

          <Link
            to="/teacher/quizzes"
            className="relative z-10 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-black text-xs whitespace-nowrap shadow-xl shadow-amber-500/30 transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0 flex items-center gap-2"
          >
            <span>{language === 'uz' ? 'Test Yaratish & Boshqarish' : 'Launch Quiz Engine'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Assigned Groups & Student Rosters Grid (Spatial UI) */}
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-lg shadow-emerald-500/20">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white tracking-tight">
                {language === 'uz' ? 'Biriktirilgan Guruhlar va O‘quvchilar Ro‘yxati' : 'My Assigned Groups & Student Rosters'}
              </h3>
              <p className="text-xs text-slate-400">
                {myGroups.length} {language === 'uz' ? 'ta guruh nazorati ostida' : 'active cohorts assigned'}
              </p>
            </div>
          </div>
        </div>

        {myGroups.length === 0 ? (
          <div className="spatial-card rounded-3xl p-10 text-center bg-slate-900/60 border border-white/10 text-slate-400 text-xs">
            <GraduationCap className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-300">
              {language === 'uz'
                ? 'Sizga hali birorta guruh biriktirilmagan. Iltimos, ma’muriyat bilan bog‘laning.'
                : 'You do not have any assigned groups yet. Please contact a manager.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {myGroups.map(group => {
              const groupStudentIds = enrollments
                .filter(e => e.group_id === group.id)
                .map(e => e.student_id);
              const studentsInThisGroup = allUsers.filter(u => groupStudentIds.includes(u.id));
              const badgeStyle = courseBadges[group.course_name || 'English'] || courseBadges.English;

              return (
                <div
                  key={group.id}
                  className="spatial-card rounded-3xl bg-slate-900/80 p-6 sm:p-7 border border-white/10 backdrop-blur-2xl shadow-2xl flex flex-col justify-between hover:border-emerald-500/40 transition-all duration-300 relative overflow-hidden group"
                >
                  <div className="absolute top-0 right-0 -mr-12 -mt-12 w-44 h-44 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none group-hover:bg-emerald-500/20 transition-all" />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-3">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full border uppercase tracking-wider ${badgeStyle}`}>
                        {group.course_name}
                      </span>
                      <span className="text-xs font-mono font-black text-slate-200 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-white/10 shadow-inner">
                        {studentsInThisGroup.length} {language === 'uz' ? 'o‘quvchi' : 'students'}
                      </span>
                    </div>

                    <h4 className="text-xl font-black text-white mt-3 tracking-tight group-hover:text-emerald-300 transition-colors">{group.name}</h4>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{displaySchedule(group)}</span>
                    </p>

                    {/* Student List in Group */}
                    <div className="mt-5 pt-4 border-t border-white/10">
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {language === 'uz' ? 'Guruh O‘quvchilari' : 'Class Roster'}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {studentsInThisGroup.length} {language === 'uz' ? 'nafar' : 'enrolled'}
                        </span>
                      </div>

                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {studentsInThisGroup.length === 0 ? (
                          <p className="text-xs text-slate-500 italic py-2">
                            {t('no_students_enrolled')}
                          </p>
                        ) : (
                          studentsInThisGroup.map(s => (
                            <div
                              key={s.id}
                              className="p-2.5 rounded-xl bg-slate-950/70 border border-white/5 flex items-center justify-between text-xs hover:border-emerald-500/40 hover:bg-slate-950/90 transition-all shadow-sm"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={getAvatarDisplayUrl(s.avatar_url)}
                                  alt={s.full_name}
                                  className="w-6 h-6 rounded-full object-cover border border-white/20 shrink-0"
                                />
                                <span className="font-semibold text-slate-200 truncate">{s.full_name}</span>
                              </div>
                              <span className="text-[11px] text-slate-400 shrink-0 truncate ml-2 font-mono">{s.email}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <Link
                      to="/teacher/attendance"
                      className="px-4 py-2 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-300 border border-indigo-500/30 text-xs font-bold flex items-center gap-2 transition-all shadow-sm hover:scale-[1.02]"
                    >
                      <CalendarCheck className="w-3.5 h-3.5 text-indigo-400" />
                      {language === 'uz' ? 'Davomat olish' : 'Take Attendance'}
                    </Link>

                    <Link
                      to="/teacher/resources"
                      className="px-4 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/90 text-slate-200 border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm hover:border-cyan-500/40"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
                      {language === 'uz' ? 'Materiallar' : 'Course Files'}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
