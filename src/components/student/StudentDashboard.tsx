import React, { useState } from 'react';
import {
  GraduationCap,
  Award,
  Coins,
  CreditCard,
  CalendarCheck,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Trophy,
  Play,
  FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { StatCard } from '../common/StatCard';
import { Link } from 'react-router-dom';
import { QuizPlayerModal } from './QuizPlayerModal';
import { Quiz } from '../../types';

export const StudentDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();
  const {
    courses,
    groups,
    enrollments,
    payments,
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

  const activeGroup = groups.find(g => g.id === activeGroupId) || myGroups[0] || groups[0];
  const isEnglishActive =
    activeGroup?.course_name === 'English' || activeGroup?.course_id === 'course-1';

  // Student's payment record
  const studentPayment = payments.find(p => p.student_id === currentUser.id) || {
    status: 'paid',
    due_date: '2026-10-10',
    amount: 550000,
    month: 'October 2026'
  };

  // Student's tokens & attendance
  const tokenBalance = getStudentTokenBalance(currentUser.id);
  const attendanceStats = getStudentAttendanceStats(currentUser.id, activeGroup?.id);

  // Remaining paid lessons
  const remainingPaidLessons = Math.max(0, 12 - attendanceStats.total);

  // English quizzes for active English group
  const activeQuizzes = quizzes.filter(q => q.group_id === activeGroup?.id);

  // Group Leaderboard for this English group
  const groupLeaderboard = getLeaderboard(isEnglishActive ? activeGroup?.id : undefined);

  // Group resources
  const activeResources = resources.filter(r => r.group_id === activeGroup?.id);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Payment Status Banner */}
      {studentPayment.status === 'paid' ? (
        <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between shadow-lg shadow-emerald-950/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-300 uppercase tracking-wider">
                {t('student_tuition_settled')}
              </p>
              <p className="text-sm font-semibold text-white">
                {language === 'uz'
                  ? `Oktyabr 2026 to'lovi to'langan (${Number(studentPayment.amount).toLocaleString()} so'm). Keyingi to'lov 10-noyabrgacha.`
                  : `October 2026 Tuition Paid (${Number(studentPayment.amount).toLocaleString()} UZS). Next billing deadline is November 10.`}
              </p>
            </div>
          </div>
          <span className="hidden md:inline-flex px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
            {language === 'uz' ? 'Faol Oʻquvchi' : 'Active Student'}
          </span>
        </div>
      ) : studentPayment.status === 'pending' ? (
        <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 flex items-center justify-between shadow-lg shadow-amber-950/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                {t('student_tuition_due_soon')}
              </p>
              <p className="text-sm font-semibold text-white">
                {language === 'uz'
                  ? `To'lov muddati: ${studentPayment.due_date} (${Number(studentPayment.amount).toLocaleString()} so'm).`
                  : `Fee due date is ${studentPayment.due_date} (${Number(studentPayment.amount).toLocaleString()} UZS).`}
              </p>
            </div>
          </div>
          <span className="hidden md:inline-flex px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
            {language === 'uz' ? 'Muddati Yaqin' : 'Pending Due Date'}
          </span>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/40 flex items-center justify-between shadow-lg shadow-rose-950/20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                {t('student_tuition_overdue')}
              </p>
              <p className="text-sm font-semibold text-white">
                {language === 'uz'
                  ? `${studentPayment.month} to'lov muddati ${studentPayment.due_date} sanasida tugagan. Iltimos, ma'muriyat bilan bog'laning.`
                  : `Your payment for ${studentPayment.month} expired on ${studentPayment.due_date}. Please settle with finance to continue lessons.`}
              </p>
            </div>
          </div>
          <span className="hidden md:inline-flex px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
            {language === 'uz' ? "Muddati O'tgan" : 'Overdue Warning'}
          </span>
        </div>
      )}

      {/* 2. Course Selector Switcher */}
      <div className="glass-panel p-4 sm:p-5 rounded-3xl border border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-xs font-bold tracking-wider uppercase text-slate-400">
              {t('course_switcher_label')}
            </h2>
            <p className="text-sm font-bold text-white mt-0.5">
              {t('active_subject')}{' '}
              <span className="text-indigo-400">{activeGroup?.course_name}</span> (
              {activeGroup?.name})
            </p>
          </div>
          <span className="text-xs text-slate-400 font-medium">
            {language === 'uz' ? 'Dars jadvali:' : 'Schedule:'} {activeGroup?.schedule}
          </span>
        </div>

        {/* Tab buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {myGroups.map(group => {
            const isActive = group.id === activeGroupId;
            const isEng = group.course_name === 'English' || group.course_id === 'course-1';

            return (
              <button
                key={group.id}
                onClick={() => setActiveGroupId(group.id)}
                className={`px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap border ${
                  isActive
                    ? isEng
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/25'
                      : 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/25'
                    : 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white hover:bg-slate-800'
                }`}
              >
                {isEng ? <Award className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                <span>{group.course_name}</span>
                {isEng && (
                  <span
                    className={`text-[9px] px-1.5 py-0.2 rounded-full font-black ${
                      isActive ? 'bg-slate-950/20 text-slate-950' : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    🪙 TOKENS
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Top Metrics for Active Course */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Token Card if English */}
        {isEnglishActive ? (
          <div className="glass-panel p-5 rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-950/20 to-slate-900 glow-amber flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-amber-400">
                {t('token_wallet_title')}
              </span>
              <Coins className="w-5 h-5 text-amber-400 animate-pulse" />
            </div>
            <div className="mt-2">
              <p className="text-3xl font-extrabold text-amber-300 font-mono">
                {tokenBalance} <span className="text-xs font-normal text-amber-400">Tokens</span>
              </p>
              <p className="text-[11px] text-amber-300/80 mt-1">
                {t('leaderboard_rank')} #{groupLeaderboard.find(e => e.student_id === currentUser.id)?.rank || 1}
              </p>
            </div>
            <Link
              to="/student/rankings"
              className="mt-3 text-[11px] font-bold text-amber-400 hover:underline flex items-center gap-1"
            >
              {t('view_leaderboards')}
            </Link>
          </div>
        ) : (
          <StatCard
            title={language === 'uz' ? 'Kurs Holati' : 'Course Status'}
            value={language === 'uz' ? 'Faol' : 'Active'}
            subtext={activeGroup?.course_name || 'Enrolled'}
            icon={GraduationCap}
            color="indigo"
          />
        )}

        <StatCard
          title={t('attendance_rate')}
          value={`${attendanceStats.percentage}%`}
          subtext={`${attendanceStats.present} ${language === 'uz' ? 'qatnashdi' : 'present'}, ${attendanceStats.absent} ${language === 'uz' ? 'qoldirildi' : 'absent'}`}
          icon={CalendarCheck}
          color="emerald"
        />

        <StatCard
          title={t('remaining_paid_lessons')}
          value={`${remainingPaidLessons} ${language === 'uz' ? 'Dars' : 'Sessions'}`}
          subtext={language === 'uz' ? "Oktyabr oylik to'lov kvotasi" : "October monthly tuition quota"}
          icon={Clock}
          color="purple"
        />

        <StatCard
          title={t('course_materials')}
          value={`${activeResources.length} ${language === 'uz' ? 'Material' : 'Items'}`}
          subtext={language === 'uz' ? 'PDF va video darsliklar' : 'PDFs and video masterclasses'}
          icon={BookOpen}
          color="cyan"
        />
      </div>

      {/* 4. ENGLISH EXCLUSIVE SECTION: Live Quizzes & Group Leaderboard */}
      {isEnglishActive && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                {language === 'uz' ? 'Ingliz Tili Test Markazi va Token Mukofotlari' : 'English Quiz Center & Token Challenges'}
              </h3>
            </div>
            <Link
              to="/student/quizzes"
              className="text-xs font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
            >
              {language === 'uz' ? 'Barcha testlar →' : 'View all quizzes →'}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {activeQuizzes.slice(0, 2).map(quiz => {
              const isExpired = new Date(quiz.deadline) < new Date();
              const sub = submissions.find(
                s => s.quiz_id === quiz.id && s.student_id === currentUser.id
              );

              return (
                <div
                  key={quiz.id}
                  className={`glass-panel rounded-2xl p-6 border border-amber-500/30 flex flex-col justify-between hover:border-amber-400 transition-all ${
                    sub ? 'border-emerald-500/30' : isExpired ? 'border-slate-800 opacity-60' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-amber-400 uppercase">
                        {quiz.questions.length} {t('questions_count')}
                      </span>
                      {sub ? (
                        <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {t('completed_badge')} ({sub.score}%)
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-amber-400 flex items-center gap-1 animate-pulse">
                          <Clock className="w-3.5 h-3.5" /> +{quiz.token_reward} Tokens
                        </span>
                      )}
                    </div>

                    <h4 className="text-base font-bold text-white mt-1 leading-snug">
                      {quiz.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-2 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {t('deadline_label')} {new Date(quiz.deadline).toLocaleString()}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80">
                    {sub ? (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">{t('tokens_earned')}:</span>
                        <span className="text-amber-400 font-bold font-mono">
                          +{sub.tokens_earned} Tokens 🪙
                        </span>
                      </div>
                    ) : isExpired ? (
                      <span className="text-xs text-slate-500 font-medium">{t('submission_locked')}</span>
                    ) : (
                      <button
                        onClick={() => setActiveQuizForPlayer(quiz)}
                        className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 transition-all"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {t('take_quiz_now')} (+{quiz.token_reward} 🪙)
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Group Leaderboard Mini-Podium */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-400" />
                {t('my_group_ranking')} ({activeGroup?.name})
              </h4>
              <Link
                to="/student/rankings"
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                {t('center_wide_ranking')} →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {groupLeaderboard.slice(0, 3).map((entry, idx) => (
                <div
                  key={entry.student_id}
                  className={`p-4 rounded-xl border flex items-center justify-between ${
                    entry.student_id === currentUser.id
                      ? 'bg-amber-500/10 border-amber-500/40 glow-amber'
                      : 'bg-slate-900/60 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-black text-amber-400">#{idx + 1}</span>
                    <img
                      src={
                        entry.avatar_url ||
                        `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.student_name}`
                      }
                      alt={entry.student_name}
                      className="w-8 h-8 rounded-full border border-slate-700"
                    />
                    <div>
                      <p className="text-xs font-bold text-white truncate max-w-[100px]">
                        {entry.student_name}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {entry.student_id === currentUser.id ? (language === 'uz' ? 'Siz' : 'You') : (language === 'uz' ? 'Guruhdoshingiz' : 'Classmate')}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-bold text-amber-400 text-xs">
                    {entry.total_tokens} 🪙
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Digital Library & Video Lessons preview for this group */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            Study Materials for {activeGroup?.course_name}
          </h3>
          <Link
            to="/student/resources"
            className="text-xs text-indigo-400 hover:underline font-semibold"
          >
            Digital Library &rarr;
          </Link>
        </div>

        {activeResources.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-2">
            No study materials uploaded for this cohort yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeResources.slice(0, 2).map(res => (
              <div
                key={res.id}
                className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
                    {res.type === 'pdf' ? (
                      <FileText className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white truncate max-w-xs">{res.title}</h5>
                    <p className="text-[10px] text-slate-400 uppercase mt-0.5">
                      {res.type === 'pdf' ? 'PDF Download' : 'Video Lesson'}
                    </p>
                  </div>
                </div>

                <a
                  href={res.file_or_url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold"
                >
                  View
                </a>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quiz Modal */}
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
