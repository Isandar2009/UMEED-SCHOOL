import React, { useCallback, useEffect, useState } from 'react';
import { Check, KeyRound, RefreshCw, Save } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getSupabaseClient } from '../../lib/supabase';
import { UserRole } from '../../types';
import { confirmMutation } from '../../lib/confirmMutation';

type RegistrationRole = Extract<UserRole, 'student' | 'teacher' | 'teacher_assistant'>;
type PinConfig = Record<RegistrationRole, boolean>;

const roles: RegistrationRole[] = ['student', 'teacher', 'teacher_assistant'];
const emptyConfig: PinConfig = { student: false, teacher: false, teacher_assistant: false };

export const RegistrationPinSettings: React.FC = () => {
  const { language, t } = useLanguage();
  const [configured, setConfigured] = useState<PinConfig>(emptyConfig);
  const [pins, setPins] = useState<Record<RegistrationRole, string>>({
    student: '',
    teacher: '',
    teacher_assistant: ''
  });
  const [loading, setLoading] = useState(true);
  const [savingRole, setSavingRole] = useState<RegistrationRole | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const invokeManagerAction = useCallback(async (action: string, role?: RegistrationRole, pin?: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) throw new Error(t('supabase_not_configured'));
    const { data, error: invokeError } = await supabase.functions.invoke('manage-account', {
      body: { action, role, pin }
    });
    if (invokeError) {
      const context = 'context' in invokeError ? invokeError.context : null;
      if (context instanceof Response) {
        const body = await context.clone().json().catch(() => null);
        if (typeof body?.error === 'string') throw new Error(body.error);
      }
      throw new Error(invokeError.message);
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }, []);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await invokeManagerAction('get-registration-pins');
      const next = { ...emptyConfig };
      for (const item of data?.pins || []) {
        if (roles.includes(item.role)) next[item.role as RegistrationRole] = item.configured === true;
      }
      setConfigured(next);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : t('pin_settings_load_error'));
    } finally {
      setLoading(false);
    }
  }, [invokeManagerAction, t]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const savePin = async (role: RegistrationRole) => {
    if (!/^\d{6}$/.test(pins[role])) {
      setError(t('pin_six_digit_error'));
      return;
    }
    if (!confirmMutation(language, 'save', roleLabel(role))) return;
    setSavingRole(role);
    setError(null);
    setMessage(null);
    try {
      await invokeManagerAction('set-registration-pin', role, pins[role]);
      setConfigured(current => ({ ...current, [role]: true }));
      setMessage(t('pin_saved_notice'));
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : t('pin_save_error'));
    } finally {
      setSavingRole(null);
    }
  };

  const generatePin = (role: RegistrationRole) => {
    const value = new Uint32Array(1);
    crypto.getRandomValues(value);
    setPins(current => ({ ...current, [role]: String(value[0] % 1_000_000).padStart(6, '0') }));
  };

  const roleLabel = (role: RegistrationRole) => {
    if (role === 'student') return t('auth_student_role');
    if (role === 'teacher') return t('auth_teacher_role');
    return t('role_teacher_assistant');
  };

  return (
    <section className="glass-panel space-y-4 rounded-2xl border border-slate-800 p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-2 text-indigo-300">
          <KeyRound className="h-4 w-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-white">{t('registration_pin_settings')}</h2>
          <p className="mt-1 text-xs text-slate-400">{t('registration_pin_settings_description')}</p>
        </div>
      </div>

      {message && <p role="status" className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-300">{message}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-300">{error}</p>}
      {loading ? (
        <div className="flex items-center gap-2 text-xs text-slate-400"><RefreshCw className="h-3.5 w-3.5 animate-spin" />{t('saving_label')}</div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-3">
          {roles.map(role => (
            <div key={role} className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/50 p-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-bold text-slate-200">{roleLabel(role)}</h3>
                <span className={`text-[10px] ${configured[role] ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {configured[role] ? t('pin_configured') : t('pin_not_configured')}
                </span>
              </div>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                value={pins[role]}
                onChange={event => setPins(current => ({ ...current, [role]: event.target.value.replace(/\D/g, '').slice(0, 6) }))}
                placeholder="000000"
                aria-label={`${roleLabel(role)} PIN`}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm tracking-[0.3em] text-white focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex gap-2">
                <button type="button" onClick={() => generatePin(role)} className="flex-1 rounded-lg border border-slate-700 px-2 py-2 text-[10px] font-semibold text-slate-300 hover:bg-slate-800">
                  {t('generate_pin')}
                </button>
                <button type="button" disabled={savingRole !== null} onClick={() => void savePin(role)} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-indigo-600 px-2 py-2 text-[10px] font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
                  {savingRole === role ? <RefreshCw className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                  {t('save_pin')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="flex items-start gap-2 text-[10px] leading-relaxed text-slate-500">
        <Check className="mt-0.5 h-3 w-3 shrink-0" />
        {t('registration_pin_security_note')}
      </p>
    </section>
  );
};
