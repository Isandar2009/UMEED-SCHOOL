import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  Coins,
  CalendarCheck,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Trophy,
  Play,
  FileText,
  ChevronRight,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { getAvatarDisplayUrl } from '../../lib/avatars';
import { StatCard } from '../common/StatCard';
import { Link } from 'react-router-dom';
import { QuizPlayerModal } from './QuizPlayerModal';
import { StudentPaymentNotice } from './StudentPaymentNotice';
import { ResourceAccess } from '../common/ResourceAccess';
import { Quiz, ResourceItem } from '../../types';
import { formatDate } from '../../lib/date';
import { formatGroupSchedule, getGroupSchedule } from '../../lib/groupSchedule';

export const StudentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const weekdays = [
    t('weekday_monday'), t('weekday_tuesday'), t('weekday_wednesday'), t('weekday_thursday'),
    t('weekday_friday'), t('weekday_saturday'), t('weekday_sunday')
  ];
  const displaySchedule = (group: (typeof groups)[number]) => getGroupSchedule(group)
    ? formatGroupSchedule(group, weekdays)
    : t('schedule_legacy_fallback', { schedule: group.schedule });
  const {
    courses,
    groups,
    enrollments,
    quizzes,
    submissions,
    resources,
    getStudentTokenBalance,
    getStudentAttendanceStats,
    getLeaderboard
  } = useData();

  if (!currentUser) return null;

  // Find all groups student is enrolled in
  const myEnrolledGroupIds = enrollments
    .filter(e => e.student_id === currentUser.id)
    .map(e => e.group_id);

  const myGroups = groups.filter(g => myEnrolledGroupIds.includes(g.id));

  // Determine active course/group in Course Selector Switcher
  const [activeGroupId, setActiveGroupId] = useState<string>(
    myGroups[0]?.id || groups[0]?.id || ''
  );
  const [activeQuizForPlayer, setActiveQuizForPlayer] = useState<Quiz | null>(null);
  const [previewResource, setPreviewResource] = useState<ResourceItem | null>(null);

  const activeGroup = groups.find(g => g.id === activeGroupId) || myGroups[0] || groups[0];
  const isEnglishActive =
    activeGroup?.course_name === 'English' || activeGroup?.course_id === 'course-1';

  // Student's tokens & attendance
  const tokenBalance = getStudentTokenBalance(currentUser.id);
  const attendanceStats = getStudentAttendanceStats(currentUser.id, activeGroup?.id);

  // Remaining paid lessons
  const remainingPaidLessons = Math.max(0, 12 - attendanceStats.total);

  // English quizzes for active English group
  const activeQuizzes = quizzes.filter(q => q.group_id === activeGroup?.id);

  // Group Leaderboard for this English group
  const groupLeaderboard = getLeaderboard(isEnglishActive ? activeGroup?.id : undefined);
  const myRank = groupLeaderboard.find(e => e.student_id === currentUser.id)?.rank || 1;

  // Group resources
  const activeResources = resources.filter(r => r.group_id === activeGroup?.id);

  const courseIcons: Record<string, string> = {
    English: '🇬🇧',
    SAT: '🎯',
    Mathematics: '📐',
    'Computer Literacy': '💻'
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Important Payment Notice (Alert Banner) */}
      <StudentPaymentNotice />

      {/* Student Executive Hero Header (Spatial UI & Maximalism) */}
      <div className="spatial-card relative overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-white/10 p-4 sm:p-6 lg:p-8 shadow-2xl backdrop-blur-2xl specular-top group">
        {/* Volumetric chromatic light orbs */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/10 blur-3xl pointer-events-none group-hover:scale-105 transition-transform duration-1000" />
        <div className="absolute bottom-0 left-1/4 -mb-20 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 sm:gap-6">
          <div className="space-y-2 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-bold tracking-wider uppercase bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shadow-sm shadow-indigo-500/20">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                {language === 'uz' ? 'O‘quvchi Kabineti' : 'Student Hub'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-black tracking-wider uppercase bg-amber-500/20 text-amber-300 border border-amber-500/35 shadow-sm shadow-amber-500/20">
                <Coins className="w-3.5 h-3.5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span className="font-mono">{tokenBalance}</span> {t('tokens_unit')}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                👑 #{myRank} {language === 'uz' ? 'o‘rinda' : 'rank'}
              </span>
            </div>

            <h1 className="text-xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
              {language === 'uz' ? 'Xush kelibsiz' : 'Welcome back'}, <span className="text-holographic drop-shadow-md">{currentUser.full_name}</span>!
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {language === 'uz'
                ? `Siz ${myGroups.length} ta fanga muvaffaqiyatli a’zo bo‘lgansiz. Hozirgi tanlangan dars yo'nalishi: `
                : `Enrolled across ${myGroups.length} subject cohorts. Current focus: `}
              <span className="text-indigo-300 font-bold underline decoration-indigo-500/50 underline-offset-4">
                {activeGroup?.course_name || 'English'}
              </span>
            </p>
          </div>

          {/* Quick Shortcuts - 2-column touch grid on mobile, flex row on tablet/desktop */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto shrink-0">
            {isEnglishActive && (
              <Link
                to="/student/quizzes"
                className="px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 text-xs font-black shadow-lg shadow-amber-500/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.03] active:scale-[0.98] min-h-[42px]"
              >
                <Award className="w-4 h-4 text-slate-950 shrink-0" />
                <span className="truncate">{t('take_quiz_now')}</span>
              </Link>
            )}

            <Link
              to="/student/rankings"
              className="px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-slate-800/80 hover:bg-slate-700/90 text-xs font-bold text-slate-200 border border-white/10 hover:border-amber-500/40 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-slate-950/40 min-h-[42px]"
            >
              <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="truncate">{t('nav_rankings')}</span>
            </Link>

            <Link
              to="/student/resources"
              className="px-3.5 py-2.5 rounded-xl sm:rounded-2xl bg-slate-800/80 hover:bg-slate-700/90 text-xs font-bold text-slate-200 border border-white/10 hover:border-cyan-500/40 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] shadow-lg shadow-slate-950/40 min-h-[42px]"
            >
              <BookOpen className="w-4 h-4 text-cyan-400 shrink-0" />
              <span className="truncate">{t('nav_digital_library')}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Course Selector Switcher Tabs (Spatial Capsule Bar) */}
      <div className="spatial-card rounded-2xl sm:rounded-3xl bg-slate-900/80 p-4 sm:p-5 lg:p-6 border border-white/10 backdrop-blur-2xl shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400">
              {t('course_switcher_label')}
            </h2>
            <p className="text-base font-black text-white mt-0.5 flex items-center gap-2">
              <span className="text-xl">{courseIcons[activeGroup?.course_name || 'English'] || '📚'}</span>
              <span className="text-holographic">{activeGroup?.course_name}</span>
              <span className="text-slate-400 font-normal text-xs">({activeGroup?.name})</span>
            </p>
          </div>
          <span className="text-xs text-slate-300 font-mono bg-slate-950/70 px-3.5 py-1.5 rounded-xl border border-white/10 self-start md:self-auto flex items-center gap-2 shadow-inner">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">{language === 'uz' ? 'Dars vaqti:' : 'Schedule:'}</span>
            <span className="text-white font-bold">{activeGroup ? displaySchedule(activeGroup) : ''}</span>
          </span>
        </div>

        {/* Tab buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none snap-x">
          {myGroups.map(group => {
            const isActive = group.id === activeGroupId;
            const isEng = group.course_name === 'English' || group.course_id === 'course-1';
            const icon = courseIcons[group.course_name || 'English'] || '📚';

            return (
              <button
                key={group.id}
                onClick={() => setActiveGroupId(group.id)}
                className={`snap-start px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl text-xs font-black flex items-center gap-2 transition-all whitespace-nowrap border shrink-0 touch-manipulation active:scale-95 ${
                  isActive
                    ? isEng
                      ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 border-amber-300 shadow-xl shadow-amber-500/30 scale-[1.02]'
                      : 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white border-indigo-400 shadow-xl shadow-indigo-600/30 scale-[1.02]'
                    : 'bg-slate-950/70 text-slate-300 border-white/5 hover:text-white hover:bg-slate-800/80 hover:border-white/15'
                }`}
              >
                <span className="text-sm sm:text-base">{icon}</span>
                <span>{group.course_name}</span>
                {isEng && (
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded-full font-black tracking-wider ${
                      isActive ? 'bg-slate-950/25 text-slate-950' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    🪙 REWARDS
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Metrics for Active Course (2 columns on mobile, 4 on desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {/* Token Card if English */}
        {isEnglishActive ? (
          <StatCard
            title={t('token_wallet_title')}
            value={`${tokenBalance} 🪙`}
            subtext={`${t('leaderboard_rank')} #${myRank} • ${t('view_leaderboards')}`}
            icon={Coins}
            color="amber"
            trend={`${t('tokens_unit')}`}
            trendUp={true}
          />
        ) : (
          <StatCard
            title={language === 'uz' ? 'Kurs Holati' : 'Course Status'}
            value={language === 'uz' ? 'Faol' : 'Active'}
            subtext={activeGroup?.course_name || 'Enrolled'}
            icon={GraduationCap}
            color="indigo"
            trend={language === 'uz' ? 'Tahsil olinmoqda' : 'Enrolled'}
            trendUp={true}
          />
        )}

        <StatCard
          title={t('attendance_rate')}
          value={`${attendanceStats.percentage}%`}
          subtext={`${attendanceStats.present} ${language === 'uz' ? 'qatnashdi' : 'present'}, ${attendanceStats.absent} ${language === 'uz' ? 'qoldirildi' : 'absent'}`}
          icon={CalendarCheck}
          color="emerald"
          trend={`${attendanceStats.total} ${language === 'uz' ? 'dars' : 'lessons'}`}
          trendUp={attendanceStats.percentage >= 80}
        />

        <StatCard
          title={t('remaining_paid_lessons')}
          value={`${remainingPaidLessons} ${language === 'uz' ? 'Dars' : 'Sessions'}`}
          subtext={language === 'uz' ? "Oylik to'lov kvotasi (12 ta dars)" : "Monthly tuition quota (12 lessons)"}
          icon={Clock}
          color="purple"
          trend={`${12 - remainingPaidLessons}/12`}
          trendUp={remainingPaidLessons > 3}
        />

        <StatCard
          title={t('course_materials')}
          value={`${activeResources.length} ${language === 'uz' ? 'Material' : 'Items'}`}
          subtext={language === 'uz' ? 'PDF va video darsliklar' : 'PDFs and video masterclasses'}
          icon={BookOpen}
          color="cyan"
          trend={language === 'uz' ? 'Yuklab olishga tayyor' : 'Ready to study'}
          trendUp={true}
        />
      </div>

      {/* ENGLISH EXCLUSIVE SECTION: Live Quizzes & Group Leaderboard (Spatial UI & Maximalism) */}
      {isEnglishActive && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 shadow-lg shadow-amber-500/50"></span>
              </span>
              <h3 className="text-xl font-black text-white tracking-tight">
                {language === 'uz' ? (
                  <span>Ingliz Tili <span className="text-gold-shimmer">Test Markazi</span> va Mukofotlar</span>
                ) : (
                  <span>English <span className="text-gold-shimmer">Quiz Center</span> & Token Challenges</span>
                )}
              </h3>
            </div>
            <Link
              to="/student/quizzes"
              className="text-xs font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1.5 transition-colors self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 shadow-sm"
            >
              <span>{language === 'uz' ? 'Barcha testlar' : 'View all quizzes'}</span>
              <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeQuizzes.length === 0 ? (
              <div className="spatial-card rounded-3xl p-10 text-center bg-slate-900/60 border border-white/10 text-slate-400 text-xs md:col-span-2">
                <Award className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">
                  {language === 'uz' ? 'Bu guruh uchun hozirda yangi testlar yo‘q.' : 'No active quizzes for this group right now.'}
                </p>
              </div>
            ) : (
              activeQuizzes.slice(0, 2).map(quiz => {
                const isExpired = new Date(quiz.deadline) < new Date();
                const sub = submissions.find(
                  s => s.quiz_id === quiz.id && s.student_id === currentUser.id
                );

                return (
                  <div
                    key={quiz.id}
                    className={`spatial-card rounded-3xl p-6 sm:p-7 border backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 relative overflow-hidden group shadow-2xl ${
                      sub
                        ? 'bg-emerald-950/20 border-emerald-500/40 shadow-emerald-950/20'
                        : isExpired
                        ? 'bg-slate-950/70 border-white/5 opacity-70'
                        : 'bg-gradient-to-b from-slate-900/90 via-slate-900 to-amber-950/30 border-amber-500/40 shadow-amber-950/30'
                    }`}
                  >
                    {!sub && !isExpired && (
                      <div className="absolute top-0 right-0 -mr-10 -mt-10 w-40 h-40 rounded-full bg-amber-500/15 blur-2xl pointer-events-none group-hover:bg-amber-500/25 transition-all" />
                    )}

                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-[10px] font-black px-3 py-1 rounded-xl bg-slate-950 text-amber-300 uppercase tracking-wider border border-white/10 shadow-inner">
                          {quiz.questions.length} {t('questions_count')}
                        </span>
                        {sub ? (
                          <span className="text-xs font-black text-emerald-300 flex items-center gap-1.5 bg-emerald-500/20 px-3 py-1 rounded-xl border border-emerald-500/35 shadow-sm">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> {t('completed_badge')} ({sub.score}%)
                          </span>
                        ) : (
                          <span className="text-xs font-black text-amber-300 flex items-center gap-1.5 bg-amber-500/20 px-3 py-1 rounded-xl border border-amber-500/35 shadow-sm shadow-amber-500/20 animate-pulse">
                            +{quiz.token_reward} Tokens 🪙
                          </span>
                        )}
                      </div>

                      <h4 className="text-lg font-black text-white mt-1 leading-snug tracking-tight group-hover:text-amber-300 transition-colors">
                        {quiz.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-2 flex items-center gap-2 font-mono">
                        <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>{t('deadline_label')} {formatDate(new Date(quiz.deadline), 'date-time', language)}</span>
                      </p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10 relative z-10">
                      {sub ? (
                        <div className="flex items-center justify-between text-xs bg-slate-950/70 p-3.5 rounded-2xl border border-emerald-500/20 shadow-inner">
                          <span className="text-slate-400 font-semibold">{t('tokens_earned')}:</span>
                          <span className="text-amber-300 font-mono font-black text-sm drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
                            +{sub.tokens_earned} Tokens 🪙
                          </span>
                        </div>
                      ) : isExpired ? (
                        <div className="text-center py-2.5 text-xs text-slate-500 font-semibold">
                          {t('submission_locked')}
                        </div>
                      ) : (
                        <button
                          onClick={() => setActiveQuizForPlayer(quiz)}
                          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-2 shadow-xl shadow-amber-500/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          <span>{t('take_quiz_now')} (+{quiz.token_reward} 🪙)</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Group Leaderboard Mini-Podium */}
          <div className="spatial-card rounded-3xl bg-slate-900/80 p-6 sm:p-7 border border-white/10 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-56 h-56 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-lg shadow-amber-500/20">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-white tracking-tight">
                      {t('my_group_ranking')} <span className="text-amber-400 font-normal">({activeGroup?.name})</span>
                    </h4>
                    <p className="text-xs text-slate-400">
                      {language === 'uz' ? 'Guruhdagi eng faol o‘quvchilar' : 'Top token earners in this group'}
                    </p>
                  </div>
                </div>
                <Link
                  to="/student/rankings"
                  className="text-xs text-amber-300 hover:text-amber-200 font-bold flex items-center gap-1 transition-colors px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:border-amber-500/40"
                >
                  <span>{t('center_wide_ranking')}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {groupLeaderboard.slice(0, 3).map((entry, idx) => {
                  const podiumBadges = ['👑 1', '🥈 2', '🥉 3'];
                  const isCurrentUser = entry.student_id === currentUser.id;
                  const podiumRings = [
                    'border-amber-400/50 bg-amber-500/15 shadow-amber-500/20',
                    'border-slate-400/40 bg-slate-500/10 shadow-slate-400/10',
                    'border-amber-700/40 bg-amber-700/10 shadow-amber-700/10'
                  ];

                  return (
                    <div
                      key={entry.student_id}
                      className={`p-4 rounded-2xl border transition-all duration-300 hover:scale-[1.02] shadow-lg ${
                        isCurrentUser
                          ? 'bg-amber-500/15 border-amber-400 shadow-amber-500/25 ring-2 ring-amber-400/40'
                          : 'bg-slate-950/70 border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`text-xs font-black px-2 py-1 rounded-xl border shrink-0 ${podiumRings[idx]}`}>
                            {podiumBadges[idx]}
                          </span>
                          <img
                            src={getAvatarDisplayUrl(entry.avatar_url)}
                            alt={entry.student_name}
                            className="w-10 h-10 rounded-full border border-white/20 object-cover shrink-0 ring-2 ring-white/10"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">
                              {entry.student_name}
                            </p>
                            <p className="text-[10px] text-slate-400">
                              {isCurrentUser
                                ? language === 'uz' ? '⭐ Siz' : '⭐ You'
                                : language === 'uz' ? 'Guruhdosh' : 'Classmate'}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono font-black text-amber-300 text-xs shrink-0 ml-2 drop-shadow-[0_0_6px_rgba(245,158,11,0.4)]">
                          {entry.total_tokens} 🪙
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Digital Library & Video Lessons preview for this group (Spatial UI) */}
      <div className="spatial-card rounded-3xl bg-slate-900/80 p-6 sm:p-7 border border-white/10 backdrop-blur-2xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 shadow-lg shadow-cyan-500/20">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  {language === 'uz' ? `${activeGroup?.course_name} uchun dars materiallari` : `Study Materials for ${activeGroup?.course_name}`}
                </h3>
                <p className="text-xs text-slate-400">
                  {activeResources.length} {language === 'uz' ? 'ta yuklangan qo‘llanma va video dars' : 'handouts and video masterclasses'}
                </p>
              </div>
            </div>
            <Link
              to="/student/resources"
              className="text-xs text-cyan-300 hover:text-cyan-200 font-bold flex items-center gap-1 transition-colors px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 hover:border-cyan-500/40"
            >
              <span>{language === 'uz' ? 'Barcha resurslar' : 'Digital Library'}</span>
              <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
            </Link>
          </div>

          {activeResources.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">
              {language === 'uz' ? 'Bu guruh uchun hali darsliklar yuklanmagan.' : 'No study materials uploaded for this cohort yet.'}
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeResources.slice(0, 2).map(res => (
                <div
                  key={res.id}
                  className="p-4 rounded-2xl bg-slate-950/70 border border-white/5 flex items-center justify-between hover:border-cyan-500/40 hover:bg-slate-950/90 transition-all duration-300 shadow-sm group/res"
                >
                  <div className="flex items-center gap-3 min-w-0 pr-3">
                    <div className="p-3 rounded-xl bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0 group-hover/res:scale-110 transition-transform">
                      {res.type === 'pdf' ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <Play className="w-5 h-5 fill-current" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-white truncate group-hover/res:text-cyan-300 transition-colors">{res.title}</h5>
                      <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5 font-mono">
                        {res.type === 'pdf' ? '📄 PDF Darslik' : '🎥 Video Masterclass'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewResource(res)}
                    className="px-3.5 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-xs text-slate-200 font-bold shrink-0 flex items-center gap-1.5 transition-all border border-slate-700 hover:border-cyan-500/40 shadow-sm touch-manipulation active:scale-95"
                  >
                    <span>{language === 'uz' ? 'Ko‘rish' : 'View'}</span>
                    <Play className="w-3.5 h-3.5 text-cyan-400" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resource / Video Preview Modal */}
      {previewResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="spatial-card w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-white/15 bg-slate-900/95 p-4 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto specular-top">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
              <div className="min-w-0">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                  previewResource.type === 'pdf'
                    ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                }`}>
                  {previewResource.type === 'pdf' ? '📄 PDF' : '🎥 Video'}
                </span>
                <h3 className="text-base sm:text-lg font-black text-white mt-1.5 leading-snug">
                  {previewResource.title}
                </h3>
                {previewResource.description && (
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                    {previewResource.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ResourceAccess resource={previewResource} />
          </div>
        </div>
      )}

      {/* Quiz Player Modal */}
      {activeQuizForPlayer && (
        <QuizPlayerModal
          quiz={activeQuizForPlayer}
          isOpen={Boolean(activeQuizForPlayer)}
          onClose={() => setActiveQuizForPlayer(null)}
        />
      )}
    </div>
  );
};
