import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { GraduationCap, Mail, Lock, LogIn, AlertCircle, Shield, Award, BookOpen, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserRole } from '../../types';

export const Login: React.FC = () => {
  const { login, switchDemoUser, availableDemoUsers } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const redirectByRole = (role: UserRole) => {
    if (role === 'admin') navigate('/admin/dashboard');
    else if (role === 'teacher') navigate('/teacher/dashboard');
    else navigate('/student/dashboard');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success && result.role) {
        redirectByRole(result.role);
      } else {
        setError(result.error || 'Failed to sign in');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (demoEmail: string) => {
    const user = availableDemoUsers.find(u => u.email.toLowerCase() === demoEmail.toLowerCase());
    if (user) {
      switchDemoUser(user.id);
      redirectByRole(user.role);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Top Language Toggle Switch */}
      <div className="absolute top-6 right-6 z-20">
        <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-panel border border-slate-700 bg-slate-900/80">
          <button
            type="button"
            onClick={() => setLanguage('uz')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              language === 'uz'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🇺🇿 Oʻzbek
          </button>
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              language === 'en'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🇬🇧 English
          </button>
        </div>
      </div>

      {/* Background glowing gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-purple-600/15 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-xl shadow-indigo-600/40">
            <GraduationCap className="w-8 h-8" />
          </div>
        </div>
        <h2 className="mt-4 text-center text-3xl font-extrabold tracking-tight text-white">
          {t('app_name')}
        </h2>
        <p className="mt-1 text-center text-xs text-slate-400">
          {t('auth_login_subtitle')}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        <div className="glass-panel py-8 px-6 sm:px-10 rounded-3xl border border-slate-800 shadow-2xl">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t('auth_email_label')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@umeed.uz"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                {t('auth_password_label')}
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 px-4 rounded-xl text-white font-semibold text-sm bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 focus:outline-none shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  {t('auth_sign_in_btn')}
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Logins Section */}
          <div className="mt-6 pt-5 border-t border-slate-800">
            <p className="text-[11px] font-bold tracking-wider uppercase text-slate-400 mb-2.5 text-center">
              {t('auth_quick_logins')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin@umeed.uz')}
                className="p-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/20 text-purple-300 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <Shield className="w-3.5 h-3.5 shrink-0 text-purple-400" />
                <div className="truncate">
                  <p className="truncate">{t('role_admin')}</p>
                  <p className="text-[10px] text-purple-400/70">Dr. Rustam</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('teacher.english@umeed.uz')}
                className="p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 text-emerald-300 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <Award className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <div className="truncate">
                  <p className="truncate">{t('role_teacher')} (English)</p>
                  <p className="text-[10px] text-emerald-400/70">Mr. Jasur</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('teacher.math@umeed.uz')}
                className="p-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 text-cyan-300 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <BookOpen className="w-3.5 h-3.5 shrink-0 text-cyan-400" />
                <div className="truncate">
                  <p className="truncate">{t('role_teacher')} (SAT/Math)</p>
                  <p className="text-[10px] text-cyan-400/70">Ms. Malika</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('bobur@student.umeed.uz')}
                className="p-2.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-300 text-xs font-semibold flex items-center gap-2 transition-colors text-left"
              >
                <GraduationCap className="w-3.5 h-3.5 shrink-0 text-blue-400" />
                <div className="truncate">
                  <p className="truncate">{t('role_student')} (Bobur)</p>
                  <p className="text-[10px] text-blue-400/70">310 Tokens</p>
                </div>
              </button>
            </div>
          </div>

          <div className="mt-5 text-center text-xs text-slate-400">
            {t('auth_no_account')}{' '}
            <Link to="/signup" className="text-indigo-400 hover:text-indigo-300 font-semibold underline">
              {t('auth_create_account')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
