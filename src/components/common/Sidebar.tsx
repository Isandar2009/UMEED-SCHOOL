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
  LucideIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';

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

  // Check if current teacher teaches English
  const isEnglishTeacher =
    role === 'teacher' &&
    groups.some(
      g => g.teacher_id === currentUser?.id && (g.course_name === 'English' || g.course_id === 'course-1')
    );

  const adminLinks: NavLinkItem[] = [
    { to: '/admin/dashboard', label: t('nav_system_overview'), icon: LayoutDashboard },
    { to: '/admin/users', label: t('nav_user_mgmt'), icon: Users },
    { to: '/admin/groups', label: t('nav_course_groups'), icon: FolderTree },
    { to: '/admin/payments', label: t('nav_payment_tracker'), icon: CreditCard },
    { to: '/admin/news', label: t('nav_news_mgmt'), icon: Bell }
  ];

  const teacherLinks: NavLinkItem[] = [
    { to: '/teacher/dashboard', label: t('nav_teacher_workstation'), icon: LayoutDashboard },
    { to: '/teacher/attendance', label: t('nav_attendance_tracker'), icon: CalendarCheck },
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
    role === 'admin' ? adminLinks : role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <aside className="w-64 shrink-0 hidden md:flex flex-col border-r border-slate-800 bg-slate-950/60 min-h-[calc(100vh-4rem)] p-4">
      {/* Student Token Mini-Widget in Sidebar if student */}
      {role === 'student' && currentUser && (
        <div className="mb-4 p-3.5 rounded-2xl glass-panel border border-amber-500/30 glow-amber flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Coins className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-amber-300/80">
                {t('token_wallet_title')}
              </p>
              <p className="text-lg font-extrabold text-amber-300">
                {getStudentTokenBalance(currentUser.id)}{' '}
                <span className="text-xs font-normal text-amber-400">Tokens</span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation section */}
      <div className="flex-1 space-y-1">
        <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400 px-3 py-2">
          {role === 'admin'
            ? t('nav_admin_controls')
            : role === 'teacher'
            ? t('nav_teacher_workstation')
            : t('nav_student_workspace')}
        </p>

        {links.map(link => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                } ${link.highlight && !isActive ? 'text-indigo-400 border border-indigo-500/20' : ''}`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.label}</span>
              {link.highlight && (
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">
                  ENG
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* Bottom Info Card */}
      <div className="mt-auto pt-4 border-t border-slate-800/80 text-[11px] text-slate-400">
        <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center gap-2.5">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <div className="truncate">
            <p className="font-semibold text-slate-200">{t('academic_hub')}</p>
            <p className="text-[10px] text-slate-400">{t('session_active')}</p>
          </div>
        </div>
      </div>
    </aside>
  );
};
