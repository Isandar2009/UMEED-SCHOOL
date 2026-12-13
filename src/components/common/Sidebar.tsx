import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Bell,
  CalendarCheck,
  Award,
  BookOpen,
  Trophy,
  FolderTree,
  Coins,
  Activity,
  LucideIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { getEffectiveTeacherId } from '../../lib/roles';

interface NavLinkItem {
  to: string;
  label: string;
  icon: LucideIcon;
  highlight?: boolean;
}

export const Sidebar: React.FC = () => {
  const { role, currentUser } = useAuth();
  const { getStudentTokenBalance, groups } = useData();
  const { t } = useLanguage();
  const teacherId = getEffectiveTeacherId(currentUser);

  // Check if current teacher teaches English
  const isEnglishTeacher =
    (role === 'teacher' || role === 'teacher_assistant') &&
    groups.some(
      g => g.teacher_id === teacherId && (g.course_name === 'English' || g.course_id === 'course-1')
    );

  const adminLinks: NavLinkItem[] = [
    { to: '/admin/dashboard', label: t('nav_system_overview'), icon: LayoutDashboard },
    { to: '/admin/users', label: t('nav_user_mgmt'), icon: Users },
    { to: '/admin/groups', label: t('nav_course_groups'), icon: FolderTree },
    { to: '/admin/attendance', label: t('nav_manager_attendance'), icon: CalendarCheck },
    { to: '/admin/online-activity', label: t('nav_online_activity'), icon: Activity },
    { to: '/admin/payments', label: t('nav_payment_tracker'), icon: CreditCard },
    { to: '/admin/news', label: t('nav_news_mgmt'), icon: Bell }
  ];

  const teacherLinks: NavLinkItem[] = [
    { to: '/teacher/dashboard', label: t('nav_teacher_workstation'), icon: LayoutDashboard },
    { to: '/teacher/attendance', label: t('nav_attendance_tracker'), icon: CalendarCheck },
    { to: '/teacher/online-activity', label: t('nav_online_activity'), icon: Activity },
    ...(isEnglishTeacher || true
      ? [{ to: '/teacher/quizzes', label: t('nav_quiz_engine'), icon: Award, highlight: true }]
      : []),
    { to: '/teacher/resources', label: t('nav_resource_mgmt'), icon: BookOpen }
  ];

  const studentLinks: NavLinkItem[] = [
    { to: '/student/dashboard', label: t('nav_student_dashboard'), icon: LayoutDashboard },
    { to: '/student/quizzes', label: t('nav_quiz_center'), icon: Award, highlight: true },
    { to: '/student/rankings', label: t('nav_rankings'), icon: Trophy },
    { to: '/student/resources', label: t('nav_digital_library'), icon: BookOpen },
    { to: '/student/attendance', label: t('nav_attendance_log'), icon: CalendarCheck },
    { to: '/student/news', label: t('nav_center_news'), icon: Bell }
  ];

  const links: NavLinkItem[] =
    role === 'admin' ? adminLinks : role === 'teacher' || role === 'teacher_assistant' ? teacherLinks : studentLinks;

  return (
    <aside className="hidden h-full min-h-0 w-64 shrink-0 flex-col border-r border-white/10 bg-slate-950/60 p-4 backdrop-blur-2xl shadow-[15px_0_35px_-10px_rgba(0,0,0,0.5)] transition-all lg:flex lg:w-72">
      {/* Student Token Mini-Widget in Sidebar if student */}
      {role === 'student' && currentUser && (
        <div className="mb-4 flex shrink-0 items-center justify-between rounded-2xl border border-amber-500/40 p-3.5 bg-gradient-to-br from-amber-500/15 via-slate-900/80 to-indigo-950/30 shadow-[0_10px_25px_-5px_rgba(245,158,11,0.25)] ring-1 ring-inset ring-amber-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400/20 to-amber-600/30 text-amber-300 flex items-center justify-center border border-amber-400/40 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
              <Coins className="w-5 h-5 animate-pulse text-amber-300" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-extrabold tracking-wider text-amber-300/90">
                {t('token_wallet_title')}
              </p>
              <p className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-400">
                {getStudentTokenBalance(currentUser.id)}{' '}
                <span className="text-xs font-semibold text-amber-400">{t('tokens_unit')} 🪙</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation section */}
      <section className="flex min-h-0 flex-1 flex-col">
        <p className="text-[10px] font-black tracking-widest uppercase text-slate-400 px-3 py-2 flex items-center gap-1.5">
          <span className="w-1 h-1 rounded-full bg-indigo-400" />
          {role === 'admin'
            ? t('nav_admin_controls')
            : role === 'teacher' || role === 'teacher_assistant'
            ? t('nav_teacher_workstation')
            : t('nav_student_workspace')}
        </p>

        <nav aria-label={t('navigation_label')} className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain pr-1">
        {links.map(link => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 text-white shadow-[0_6px_20px_rgba(99,102,241,0.4)] border border-indigo-400/40 scale-[1.01]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/90 hover:border-white/10 border border-transparent hover:translate-x-1'
                } ${link.highlight && !isActive ? 'text-indigo-300 border border-indigo-500/30 bg-indigo-500/5' : ''}`
              }
            >
              <Icon className="w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110" />
              <span className="truncate">{link.label}</span>
              {link.highlight && (
                <span className="ml-auto text-[9px] px-2 py-0.5 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/30 text-indigo-300 font-extrabold border border-indigo-400/30 shadow-[0_0_8px_rgba(99,102,241,0.3)]">
                  ENG
                </span>
              )}
            </NavLink>
          );
        })}
        </nav>
      </section>

      {/* Bottom Info Card */}
      <div className="mt-auto shrink-0 border-t border-white/10 pt-4 text-[11px] text-slate-400">
        <div className="p-3 rounded-2xl bg-gradient-to-r from-slate-900/90 to-indigo-950/40 border border-white/10 flex items-center gap-3 shadow-[0_4px_15px_rgba(0,0,0,0.3)]">
          <div className="relative flex items-center justify-center">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <div className="absolute w-4 h-4 rounded-full bg-emerald-400/40 animate-ping" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-slate-200 text-xs tracking-wide">{t('academic_hub')}</p>
            <p className="text-[10px] text-emerald-400 font-semibold">{t('session_active')}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
