import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  LogOut,
  Database,
  ChevronDown,
  UserCheck,
  Globe
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Badge } from './Badge';
import { SupabaseModal } from './SupabaseModal';
import { isSupabaseConfigured } from '../../lib/supabase';

export const Navbar: React.FC = () => {
  const { currentUser, role, logout, switchDemoUser, availableDemoUsers, isDemoMode } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSwitchUser = (userId: string) => {
    switchDemoUser(userId);
    setIsRoleDropdownOpen(false);
    const target = availableDemoUsers.find(u => u.id === userId);
    if (target) {
      if (target.role === 'admin') navigate('/admin/dashboard');
      else if (target.role === 'teacher') navigate('/teacher/dashboard');
      else navigate('/student/dashboard');
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo & School Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white">
                  {t('app_name')}
                </span>
                <span className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                  {t('lms_badge')}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {t('app_subtitle')}
              </p>
            </div>
          </div>

          {/* Right Action Center */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Switcher (UZ / EN) */}
            <div className="relative">
              <button
                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-700 hover:border-slate-600 text-slate-200 transition-colors shadow-sm"
                title="Tilni tanlash / Select Language"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>{language === 'uz' ? '🇺🇿 Oʻzbek' : '🇬🇧 English'}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {isLangDropdownOpen && (
                <div className="absolute right-0 mt-2 w-36 rounded-xl glass-panel border border-slate-700 shadow-2xl p-1.5 z-50 animate-fadeIn">
                  <button
                    onClick={() => {
                      setLanguage('uz');
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                      language === 'uz'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span>🇺🇿 Oʻzbekcha</span>
                    {language === 'uz' && <span className="text-[10px]">✓</span>}
                  </button>

                  <button
                    onClick={() => {
                      setLanguage('en');
                      setIsLangDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors ${
                      language === 'en'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span>🇬🇧 English</span>
                    {language === 'en' && <span className="text-[10px]">✓</span>}
                  </button>
                </div>
              )}
            </div>

            {/* Supabase Status Pill */}
            <button
              onClick={() => setIsSupabaseModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border border-slate-700 bg-slate-900/80 hover:bg-slate-800 hover:border-slate-600 transition-colors"
              title="Click to view Supabase Connection & SQL Migrations"
            >
              <Database className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden md:inline text-slate-300">{t('database_label')}</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  isSupabaseConfigured() ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              <span className="text-[11px] font-semibold text-slate-200">
                {isSupabaseConfigured() ? t('supabase_badge') : t('demo_mode_badge')}
              </span>
            </button>

            {/* Quick Demo Switcher */}
            {isDemoMode && (
              <div className="relative">
                <button
                  onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium bg-indigo-600/10 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-600/20 transition-colors"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t('switch_role')}</span>
                  <ChevronDown className="w-3 h-3 opacity-70" />
                </button>

                {isRoleDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl glass-panel border border-slate-700 shadow-2xl p-2 z-50">
                    <p className="text-[10px] font-bold tracking-wider uppercase text-slate-400 px-2 py-1">
                      {t('quick_demo_switcher')}
                    </p>
                    <div className="space-y-1">
                      {availableDemoUsers.map(u => (
                        <button
                          key={u.id}
                          onClick={() => handleSwitchUser(u.id)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                            currentUser?.id === u.id
                              ? 'bg-indigo-600 text-white font-semibold'
                              : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                          }`}
                        >
                          <div className="truncate mr-2">
                            <p className="font-medium truncate">{u.full_name}</p>
                            <p className="text-[10px] text-slate-400 truncate">{u.email}</p>
                          </div>
                          <Badge type="role" value={u.role} className="shrink-0 text-[10px]" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Profile display */}
            {currentUser && (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <img
                  src={
                    currentUser.avatar_url ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentUser.full_name}`
                  }
                  alt={currentUser.full_name}
                  className="w-8 h-8 rounded-full border border-slate-700 object-cover"
                />
                <div className="hidden lg:block text-left">
                  <p className="text-xs font-semibold text-white truncate max-w-[120px]">
                    {currentUser.full_name}
                  </p>
                  <Badge type="role" value={role || 'student'} className="text-[9px] py-0 px-1.5" />
                </div>
              </div>
            )}

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
              title={t('sign_out')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Supabase Config / SQL Modal */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
      />
    </>
  );
};
