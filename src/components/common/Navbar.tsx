import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LogOut,
  ChevronDown,
  Globe,
  Settings,
  Menu,
  X,
  LayoutDashboard,
  Users,
  FolderTree,
  CreditCard,
  Bell,
  CalendarCheck,
  Award,
  BookOpen,
  Trophy,
  Coins,
  Activity,
  LucideIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from './Badge';
import { getAvatarDisplayUrl } from '../../lib/avatars';

interface MobileNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  highlight?: boolean;
}

export const Navbar: React.FC = () => {
  const { currentUser, role, logout } = useAuth();
  const { getStudentTokenBalance } = useData();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    setIsMobileMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const adminLinks: MobileNavItem[] = [
    { to: '/admin/dashboard', label: t('nav_system_overview'), icon: LayoutDashboard },
    { to: '/admin/users', label: t('nav_user_mgmt'), icon: Users },
    { to: '/admin/groups', label: t('nav_course_groups'), icon: FolderTree },
    { to: '/admin/attendance', label: t('nav_manager_attendance'), icon: CalendarCheck },
    { to: '/admin/online-activity', label: t('nav_online_activity'), icon: Activity },
    { to: '/admin/payments', label: t('nav_payment_tracker'), icon: CreditCard },
    { to: '/admin/news', label: t('nav_news_mgmt'), icon: Bell }
  ];

  const teacherLinks: MobileNavItem[] = [
    { to: '/teacher/dashboard', label: t('nav_teacher_workstation'), icon: LayoutDashboard },
    { to: '/teacher/attendance', label: t('nav_attendance_tracker'), icon: CalendarCheck },
    { to: '/teacher/online-activity', label: t('nav_online_activity'), icon: Activity },
    { to: '/teacher/quizzes', label: t('nav_quiz_engine'), icon: Award, highlight: true },
    { to: '/teacher/resources', label: t('nav_resource_mgmt'), icon: BookOpen }
  ];

  const studentLinks: MobileNavItem[] = [
    { to: '/student/dashboard', label: t('nav_student_dashboard'), icon: LayoutDashboard },
    { to: '/student/quizzes', label: t('nav_quiz_center'), icon: Award, highlight: true },
    { to: '/student/rankings', label: t('nav_rankings'), icon: Trophy },
    { to: '/student/resources', label: t('nav_digital_library'), icon: BookOpen },
    { to: '/student/attendance', label: t('nav_attendance_log'), icon: CalendarCheck },
    { to: '/student/news', label: t('nav_center_news'), icon: Bell }
  ];

  const navLinks = role === 'admin' ? adminLinks : role === 'teacher' || role === 'teacher_assistant' ? teacherLinks : studentLinks;

  return (
    <>
      <header className="sticky top-0 z-40 h-16 w-full shrink-0 border-b border-white/10 bg-slate-950/75 backdrop-blur-2xl shadow-[0_10px_35px_-10px_rgba(0,0,0,0.6)] specular-top">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Mobile hamburger menu toggle + Logo & School Title */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900/90 border border-white/10 hover:border-indigo-500/40 transition-all hover:shadow-[0_0_15px_rgba(99,102,241,0.25)]"
              aria-label="Toggle navigation menu"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-indigo-400" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="relative group flex items-center gap-3">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-indigo-500/30 via-purple-500/20 to-cyan-500/30 blur-md opacity-40 group-hover:opacity-80 transition-all duration-500" />
              <img src="/umeed-school-logo.png" alt="UMEED School" className="relative h-9 w-9 sm:h-10 sm:w-10 object-contain drop-shadow-[0_0_12px_rgba(99,102,241,0.4)] transition-transform duration-300 group-hover:scale-105" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-sm sm:text-base tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-indigo-200">
                    {t('app_name')}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/40 shadow-[0_0_10px_rgba(99,102,241,0.2)]">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                    {t('lms_badge')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 hidden sm:block tracking-wide">
                  {t('app_subtitle')}
                </p>
              </div>
            </div>
          </div>

          {/* Right Action Center */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher (UZ / EN) */}
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-900/90 border border-white/10 hover:border-indigo-500/40 text-slate-200 hover:text-white transition-all shadow-[0_4px_15px_rgba(0,0,0,0.3)] hover:shadow-[0_0_20px_rgba(99,102,241,0.25)]"
                title={t('language_selector_title')}
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>{language === 'uz' ? '🇺🇿 UZ' : '🇬🇧 EN'}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isLangDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 rounded-2xl bg-slate-900/95 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-1.5 z-50 animate-fadeIn">
                  <button
                    onClick={() => {
                      setLanguage('uz');
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-colors ${
                      language === 'uz'
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span>🇺🇿 {t('language_uzbek_name')}</span>
                    {language === 'uz' && <span className="text-[10px]">✓</span>}
                  </button>

                  <button
                    onClick={() => {
                      setLanguage('en');
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-colors mt-1 ${
                      language === 'en'
                        ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/30'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span>🇬🇧 {t('language_english_name')}</span>
                    {language === 'en' && <span className="text-[10px]">✓</span>}
                  </button>
                </div>
              )}
            </div>

            {/* User Profile display */}
            {currentUser && (
              <button
                type="button"
                onClick={() => role && navigate(`/${role}/settings`)}
                title={t('account_settings_label')}
                aria-label={t('account_settings_label')}
                className="group flex items-center gap-2 rounded-xl border border-white/5 hover:border-indigo-500/30 bg-slate-900/50 hover:bg-slate-900/90 py-1 px-2 text-left transition-all hover:shadow-[0_0_20px_rgba(99,102,241,0.2)]"
              >
                <div className="relative">
                  <img
                    src={getAvatarDisplayUrl(currentUser.avatar_url)}
                    alt={currentUser.full_name}
                    className="w-8 h-8 rounded-full ring-2 ring-indigo-500/40 ring-offset-2 ring-offset-slate-950 object-cover"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-xs font-extrabold text-white truncate max-w-[200px] xl:max-w-[260px] group-hover:text-indigo-200 transition-colors">
                    {currentUser.full_name}
                  </p>
                  <span className="flex items-center gap-1.5 mt-0.5">
                    <Badge type="role" value={role || 'student'} className="text-[9px] py-0 px-2" />
                    <Settings className="h-3 w-3 text-slate-500 group-hover:text-indigo-300 transition-colors" />
                  </span>
                </div>
              </button>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 transition-all hover:shadow-[0_0_15px_rgba(244,63,94,0.2)]"
              title={t('sign_out')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-x-0 top-16 bottom-0 z-50 flex h-[calc(100dvh-4rem)] flex-col border-t border-slate-800 bg-slate-950/95 p-4 backdrop-blur-xl lg:hidden animate-fadeIn">
          {currentUser && (
            <div className="mb-4 p-3.5 rounded-2xl glass-panel border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={getAvatarDisplayUrl(currentUser.avatar_url)}
                  alt={currentUser.full_name}
                  className="w-10 h-10 rounded-full border border-slate-700 object-cover"
                />
                <div>
                  <p className="text-xs font-bold text-white leading-tight">
                    {currentUser.full_name}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{currentUser.email}</p>
                </div>
              </div>
              <Badge type="role" value={role || 'student'} className="text-[10px]" />
            </div>
          )}

          {/* Student Token Mini-Widget in Mobile Menu */}
          {role === 'student' && currentUser && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-amber-300">{t('token_wallet_title')}</span>
              </div>
              <span className="font-mono font-bold text-xs text-amber-300">
                {getStudentTokenBalance(currentUser.id)} 🪙
              </span>
            </div>
          )}

          {/* Navigation Links */}
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain">
            <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400 px-3 py-1.5">
              {t('navigation_label')}
            </p>
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                  {link.highlight && (
                    <span className="ml-auto text-[9px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-bold">
                      ENG
                    </span>
                  )}
                </NavLink>
              );
            })}

            {/* Account Settings link */}
            {role && (
              <NavLink
                to={`/${role}/settings`}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900'
                  }`
                }
              >
                <Settings className="w-4 h-4 shrink-0 text-slate-400" />
                <span>{t('account_settings_label')}</span>
              </NavLink>
            )}
          </div>

          <div className="mt-auto shrink-0 border-t border-slate-800/80 pt-4 text-[11px] text-slate-400">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
              <div className="min-w-0">
                <p className="font-semibold text-slate-200">{t('academic_hub')}</p>
                <p className="text-[10px] text-slate-400">{t('session_active')}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
