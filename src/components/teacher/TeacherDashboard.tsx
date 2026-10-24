import React from 'react';
import {
  CalendarCheck,
  Award,
  BookOpen,
  Users,
  Calendar,
  Clock,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { StatCard } from '../common/StatCard';
import { Link } from 'react-router-dom';

export const TeacherDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, enrollments, allUsers, quizzes, resources } = useData();
  const { t, language } = useLanguage();

  // Strict Group Isolation: Filter ONLY groups assigned to this teacher!
  const myGroups = groups.filter(g => g.teacher_id === currentUser?.id);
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

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {t('group_isolation_badge')}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            {t('teacher_welcome')}, {currentUser?.full_name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {language === 'uz'
              ? `${myGroups.length} ta biriktirilgan guruh va ${myStudents.length} ta faol o'quvchi nazorati`
              : `Managing ${myGroups.length} course ${myGroups.length === 1 ? 'group' : 'groups'} with ${myStudents.length} active students`}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/teacher/attendance"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-colors"
          >
            <CalendarCheck className="w-4 h-4" />
            {t('mark_today_attendance')}
          </Link>

          {isEnglishTeacher && (
            <Link
              to="/teacher/quizzes"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white shadow-lg shadow-amber-600/30 flex items-center gap-2 transition-colors"
            >
              <Award className="w-4 h-4" />
              {t('english_quiz_engine_btn')}
            </Link>
          )}
        </div>
      </div>

      {/* Teacher Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t('teacher_assigned_cohorts')}
          value={myGroups.length}
          subtext={language === 'uz' ? 'Alohida ajratilgan guruhlar' : 'Your isolated classes'}
          icon={Calendar}
          color="indigo"
        />

        <StatCard
          title={t('teacher_my_students')}
          value={myStudents.length}
          subtext={language === 'uz' ? "Siz o'qitayotgan o'quvchilar" : 'Students under your care'}
          icon={Users}
          color="emerald"
        />

        {isEnglishTeacher ? (
          <StatCard
            title={t('teacher_active_quizzes')}
            value={myQuizzes.length}
            subtext={language === 'uz' ? 'Avtomatik testlar' : 'Automated English tests'}
            icon={Award}
            color="amber"
          />
        ) : (
          <StatCard
            title={language === 'uz' ? 'Nashr Qilingan Darsliklar' : 'Published Materials'}
            value={myResources.length}
            subtext={language === 'uz' ? 'Dars materiallari' : 'Course study files'}
            icon={BookOpen}
            color="purple"
          />
        )}

        <StatCard
          title={t('teacher_teaching_status')}
          value={language === 'uz' ? 'Darslar Davom Etmoqda' : 'In Session'}
          subtext={language === 'uz' ? 'Kuz 2026 Taʼlim Mavsumi' : 'Fall 2026 Academic Term'}
          icon={Clock}
          color="cyan"
        />
      </div>

      {/* English Quiz Engine Callout for English Instructors */}
      {isEnglishTeacher && (
        <div className="glass-panel p-5 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/20 via-slate-900 to-indigo-950/20 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                English Gamified Quiz System Active
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                  Exclusive English Feature
                </span>
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Create multiple-choice or short-answer challenges with strict auto-locking deadlines. Scores are automatically graded and student token wallets are credited in real-time.
              </p>
            </div>
          </div>
          <Link
            to="/teacher/quizzes"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs whitespace-nowrap shadow-lg shadow-amber-500/20 transition-colors"
          >
            Launch Quiz Engine &rarr;
          </Link>
        </div>
      )}

      {/* Isolated Groups Grid */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-white flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-400" />
          My Assigned Groups &amp; Student Rosters
        </h3>

        {myGroups.length === 0 ? (
          <div className="glass-panel p-8 text-center rounded-2xl border border-slate-800 text-slate-400 text-xs">
            You do not have any assigned groups yet. Please contact the administrator.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {myGroups.map(group => {
              const groupStudentIds = enrollments
                .filter(e => e.group_id === group.id)
                .map(e => e.student_id);
              const studentsInThisGroup = allUsers.filter(u => groupStudentIds.includes(u.id));

              return (
                <div
                  key={group.id}
                  className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase">
                        {group.course_name}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {studentsInThisGroup.length} Enrolled Students
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-white mt-2">{group.name}</h4>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {group.schedule}
                    </p>

                    {/* Student List in Group */}
                    <div className="mt-4 pt-4 border-t border-slate-800/80">
                      <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                        Class Roster:
                      </p>
                      <div className="space-y-1.5">
                        {studentsInThisGroup.length === 0 ? (
                          <p className="text-xs text-slate-500 italic">No students enrolled yet</p>
                        ) : (
                          studentsInThisGroup.map(s => (
                            <div
                              key={s.id}
                              className="p-2 rounded-lg bg-slate-900/50 flex items-center justify-between text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <img
                                  src={s.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.full_name}`}
                                  alt={s.full_name}
                                  className="w-5 h-5 rounded-full"
                                />
                                <span className="font-medium text-slate-200">{s.full_name}</span>
                              </div>
                              <span className="text-[11px] text-slate-500">{s.email}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between">
                    <Link
                      to="/teacher/attendance"
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1"
                    >
                      Take Attendance &rarr;
                    </Link>

                    <Link
                      to="/teacher/resources"
                      className="text-xs text-slate-400 hover:text-white font-medium"
                    >
                      Course Files &rarr;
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
