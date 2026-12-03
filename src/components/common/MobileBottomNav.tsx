import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FolderTree,
  CreditCard,
  CalendarCheck,
  Award,
  BookOpen,
  Trophy,
  Settings,
  LucideIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

interface BottomNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  badge?: string;
}

export const MobileBottomNav: React.FC = () => {
  const { role, currentUser } = useAuth();
  const { language } = useLanguage();
  const location = useLocation();

  if (!currentUser) return null;

  const isUz = language === 'uz';

  const adminNav: BottomNavItem[] = [
    { to: '/admin/dashboard', label: isUz ? 'Boshqaruv' : 'Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: isUz ? 'A’zolar' : 'Accounts', icon: Users },
    { to: '/admin/groups', label: isUz ? 'Guruhlar' : 'Cohorts', icon: FolderTree },
    { to: '/admin/payments', label: isUz ? 'To‘lovlar' : 'Billing', icon: CreditCard },
    { to: '/admin/settings', label: isUz ? 'Sozlama' : 'Settings', icon: Settings }
  ];

  const teacherNav: BottomNavItem[] = [
    { to: '/teacher/dashboard', label: isUz ? 'Bosh sahifa' : 'Home', icon: LayoutDashboard },
    { to: '/teacher/attendance', label: isUz ? 'Davomat' : 'Attendance', icon: CalendarCheck },
    { to: '/teacher/quizzes', label: isUz ? 'Testlar' : 'Quizzes', icon: Award, badge: 'ENG' },
    { to: '/teacher/resources', label: isUz ? 'Material' : 'Files', icon: BookOpen },
    { to: '/teacher/settings', label: isUz ? 'Sozlama' : 'Settings', icon: Settings }
  ];

  const studentNav: BottomNavItem[] = [
    { to: '/student/dashboard', label: isUz ? 'Bosh sahifa' : 'Home', icon: LayoutDashboard },
    { to: '/student/quizzes', label: isUz ? 'Testlar' : 'Quizzes', icon: Award, badge: '🪙' },
    { to: '/student/rankings', label: isUz ? 'Reyting' : 'Ranks', icon: Trophy },
    { to: '/student/resources', label: isUz ? 'Darsliklar' : 'Library', icon: BookOpen },
    { to: '/student/settings', label: isUz ? 'Profil' : 'Profile', icon: Settings }
  ];

  const items = role === 'admin' ? adminNav : role === 'teacher' || role === 'teacher_assistant' ? teacherNav : studentNav;

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 inset-x-0 z-40 lg:hidden border-t border-white/10 bg-slate-950/85 backdrop-blur-2xl shadow-[0_-10px_35px_rgba(0,0,0,0.85)] px-1 py-1 pb-[calc(env(safe-area-inset-bottom)+0.25rem)] specular-top"
    >
      <div className="grid grid-cols-5 items-center justify-around max-w-md mx-auto">
        {items.map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-2xl transition-all duration-200 touch-manipulation active:scale-95 ${
                isActive
                  ? 'text-indigo-400 font-black'
                  : 'text-slate-400 hover:text-slate-200 font-semibold'
              }`}
            >
              {/* Active top pip glow */}
              {isActive && (
                <div className="absolute top-0 w-8 h-1 rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-indigo-500 shadow-[0_0_12px_rgba(99,102,241,0.8)]" />
              )}

              <div className="relative">
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${
                    isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(99,102,241,0.6)]' : ''
                  }`}
                />
                {item.badge && (
                  <span className="absolute -top-1.5 -right-2.5 px-1 py-0.2 rounded-full text-[8px] font-black bg-amber-500 text-slate-950 border border-amber-300">
                    {item.badge}
                  </span>
                )}
              </div>

              <span className={`text-[10px] mt-1 truncate max-w-[64px] tracking-tight ${isActive ? 'text-white font-black' : ''}`}>
                {item.label}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};
