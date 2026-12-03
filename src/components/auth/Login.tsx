import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, AlertCircle, UserPlus, Shield, GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserRole } from '../../types';
import { SupabaseModal } from '../common/SupabaseModal';
import { isSupabaseConfigured } from '../../lib/supabase';

export const Login: React.FC = () => {
  const { login } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState(false);

  const redirectByRole = (role: UserRole) => {
    if (role === 'admin') navigate('/admin/dashboard');
    else if (role === 'teacher' || role === 'teacher_assistant') navigate('/teacher/dashboard');
    else navigate('/student/dashboard');
  };

  const handleQuickLogin = async (roleEmail: string) => {
    setError(null);
    setLoading(true);
    setEmail(roleEmail);
    setPassword('demo123456');
    try {
      const result = await login(roleEmail, 'demo123456');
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

  const isUz = language === 'uz';

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* High-Tech Spatial Dot Matrix Grid */}
      <div className="fixed inset-0 bg-spatial-grid opacity-35 pointer-events-none" />

      {/* Top Language Toggle Switch */}
      <div className="absolute top-6 right-6 z-20">
        <div className="flex items-center gap-1.5 p-1 rounded-2xl glass-panel border border-white/10 bg-slate-900/80 shadow-xl">
          <button
            type="button"
            onClick={() => setLanguage('uz')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              language === 'uz'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/40 ring-1 ring-white/20'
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
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/40 ring-1 ring-white/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            🇬🇧 English
          </button>
        </div>
      </div>

      {/* Volumetric background glowing gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-br from-indigo-600/25 to-cyan-500/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-12 left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <div className="inline-block relative">
          <div className="absolute inset-0 rounded-3xl bg-indigo-500/30 blur-xl animate-pulse" />
          <img src="/umeed-school-logo.png" alt="UMEED School" className="relative h-16 w-16 object-contain mx-auto drop-shadow-2xl" />
        </div>
        <h2 className="mt-4 text-center text-3xl font-black tracking-tight text-white">
          <span className="text-holographic">{t('app_name')}</span>
        </h2>
        <p className="mt-1 text-center text-xs text-slate-400 font-medium tracking-wide">
          {t('auth_login_subtitle')}
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4">
        {/* Quick Demo Access Bar (Spatial Card) */}
        <div className="mb-4 spatial-card p-4 rounded-3xl border border-indigo-500/40 bg-gradient-to-b from-indigo-950/40 to-slate-900/90 shadow-2xl backdrop-blur-2xl specular-top">
          <p className="text-[11px] font-black text-indigo-300 uppercase tracking-wider mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              {isUz ? 'Bir klikda tezkor demo kirish' : 'One-Click Fast Demo Login'}
            </span>
            <span className="text-[9px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-500/30 font-mono">
              INSTANT
            </span>
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('admin@umeed.uz')}
              className="px-2.5 py-2.5 rounded-2xl bg-slate-950/80 hover:bg-indigo-600/30 text-slate-300 hover:text-white border border-indigo-500/30 hover:border-indigo-400 text-[11px] font-black flex flex-col items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-md shadow-indigo-950/30 group"
            >
              <div className="p-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 group-hover:scale-110 transition-transform">
                <Shield className="w-4 h-4" />
              </div>
              <span>Manager</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('teacher.english@umeed.uz')}
              className="px-2.5 py-2.5 rounded-2xl bg-slate-950/80 hover:bg-emerald-600/30 text-slate-300 hover:text-white border border-emerald-500/30 hover:border-emerald-400 text-[11px] font-black flex flex-col items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-md shadow-emerald-950/30 group"
            >
              <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span>Oʻqituvchi</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin('bobur@student.umeed.uz')}
              className="px-2.5 py-2.5 rounded-2xl bg-slate-950/80 hover:bg-amber-600/30 text-slate-300 hover:text-white border border-amber-500/30 hover:border-amber-400 text-[11px] font-black flex flex-col items-center gap-1.5 transition-all hover:scale-105 active:scale-95 shadow-md shadow-amber-950/30 group"
            >
              <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-300 group-hover:scale-110 transition-transform">
                <Sparkles className="w-4 h-4" />
              </div>
              <span>Oʻquvchi</span>
            </button>
          </div>
        </div>

        <div className="spatial-card py-7 px-6 sm:px-10 rounded-3xl border border-white/10 bg-slate-900/85 backdrop-blur-2xl shadow-2xl specular-top">
          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            {!isSupabaseConfigured() && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                {t('supabase_required')}{' '}
                <button type="button" onClick={() => setIsSupabaseModalOpen(true)} className="font-semibold underline">
                  {t('connect_database')}
                </button>
              </div>
            )}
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

          <div className="mt-5 border-t border-slate-800 pt-4 text-center">
            <p className="text-xs text-slate-400">{t('signup_prompt')}</p>
            <Link to="/signup" className="mt-3 inline-flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-indigo-500/50 hover:bg-indigo-500/10 hover:text-white">
              <UserPlus className="h-4 w-4" />
              {t('signup_link')}
            </Link>
          </div>
        </div>
        <SupabaseModal isOpen={isSupabaseModalOpen} onClose={() => setIsSupabaseModalOpen(false)} />
      </div>
    </div>
  );
};
