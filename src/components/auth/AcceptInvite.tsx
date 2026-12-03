import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase';

export const AcceptInvite: React.FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage } = useLanguage();
  const copy = language === 'uz';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError(copy ? 'Parol kamida 8 belgidan iborat bo‘lishi kerak.' : 'Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError(copy ? 'Parollar mos kelmadi.' : 'Passwords do not match.');
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase || !isSupabaseConfigured()) {
      setError(copy ? 'Taklifni qabul qilish uchun Supabase ulanishi talab qilinadi.' : 'This invitation requires a connected Supabase project.');
      return;
    }

    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setSuccess(true);
    window.setTimeout(() => {
      window.location.assign('/');
    }, 1200);
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background glowing gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none" />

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

      <div className="glass-panel w-full max-w-md rounded-3xl border border-slate-800 p-7 shadow-2xl relative z-10">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600/20 text-indigo-400">
          {success ? <CheckCircle2 className="h-6 w-6" /> : <KeyRound className="h-6 w-6" />}
        </div>
        <h1 className="text-2xl font-extrabold text-white">
          {success
            ? (copy ? 'Hisob faollashtirildi' : 'Account ready')
            : (copy ? 'Parol o‘rnating' : 'Set your password')}
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          {success
            ? (copy ? 'Hisobingiz muvaffaqiyatli faollashtirildi. Dashboardga yo‘naltirilmoqdasiz...' : 'Your account has been activated. Taking you to your dashboard...')
            : (copy ? 'UMEED School taklifini qabul qilishni yakunlash uchun parol tanlang.' : 'Choose a password to finish accepting your UMEED School account invitation.')}
        </p>

        {!success && (
          <form onSubmit={event => void handleSubmit(event)} className="mt-6 space-y-4">
            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{error}
              </div>
            )}
            <label className="block text-xs font-semibold text-slate-300">
              {copy ? 'Yangi parol' : 'New password'}
              <input
                autoComplete="new-password"
                required
                minLength={8}
                type="password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-slate-300">
              {copy ? 'Parolni tasdiqlang' : 'Confirm password'}
              <input
                autoComplete="new-password"
                required
                minLength={8}
                type="password"
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </label>
            <button
              disabled={loading}
              type="submit"
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-all shadow-lg shadow-indigo-600/30"
            >
              {loading
                ? (copy ? 'Saqlanmoqda...' : 'Saving...')
                : (copy ? 'Parolni saqlash va davom etish' : 'Set password and continue')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full rounded-xl px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              {copy ? 'Kirish sahifasiga qaytish' : 'Back to sign in'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
};
