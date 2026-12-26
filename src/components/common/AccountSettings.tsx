import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Eye, EyeOff, KeyRound, Languages, Mail, Save, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { confirmMutation } from '../../lib/confirmMutation';
import { AVATAR_OPTIONS, DEFAULT_AVATAR_ID, getAvatarDisplayUrl, getAvatarIdFromUrl, getAvatarUrl } from '../../lib/avatars';
import { Badge } from './Badge';

export const AccountSettings: React.FC = () => {
  const { currentUser, updateMyProfile, updateMyEmail, updateMyPassword } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const currentAvatar = currentUser?.avatar_url || '';
  const initialAvatar = useMemo(
    () => getAvatarIdFromUrl(currentAvatar) || DEFAULT_AVATAR_ID,
    [currentAvatar]
  );
  const [fullName, setFullName] = useState(currentUser?.full_name || '');
  const [selectedAvatarId, setSelectedAvatarId] = useState(initialAvatar);
  const [email, setEmail] = useState(currentUser?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailNotice, setEmailNotice] = useState<string | null>(null);
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  if (!currentUser) return null;

  const selectedAvatar = AVATAR_OPTIONS.find(avatar => avatar.id === selectedAvatarId);
  const avatarPreview = selectedAvatar
    ? getAvatarUrl(selectedAvatar)
    : getAvatarDisplayUrl(currentAvatar);

  const handleProfileSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!confirmMutation(language, 'save', fullName.trim())) return;
    setSavingProfile(true);
    setProfileError(null);
    setProfileNotice(null);
    try {
      await updateMyProfile({
        full_name: fullName,
        avatar_url: selectedAvatar ? getAvatarUrl(selectedAvatar) : currentAvatar
      });
      setProfileNotice(language === 'uz' ? 'Profil saqlandi.' : 'Profile saved.');
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Could not update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordNotice(null);
    if (newPassword.length < 8) {
      setPasswordError(language === 'uz' ? 'Yangi parol kamida 8 belgidan iborat bo‘lsin.' : 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(language === 'uz' ? 'Yangi parollar mos kelmadi.' : 'New passwords do not match.');
      return;
    }
    if (!currentPassword) {
      setPasswordError(language === 'uz' ? 'Joriy parolni kiriting.' : 'Enter your current password.');
      return;
    }
    if (!confirmMutation(language, 'save', copy ? 'parol' : 'password')) return;

    setSavingPassword(true);
    try {
      await updateMyPassword(newPassword, currentPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordNotice(language === 'uz' ? 'Parol muvaffaqiyatli o‘zgartirildi.' : 'Password changed successfully.');
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Could not change password.');
    } finally {
      setSavingPassword(false);
    }
  };

  const copy = language === 'uz';
  const canUpdateEmail = currentUser.role === 'admin' || currentUser.role === 'teacher';

  const handleEmailSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!confirmMutation(language, 'save', email.trim())) return;
    setSavingEmail(true);
    setEmailError(null);
    setEmailNotice(null);
    try {
      await updateMyEmail(email);
      setEmailNotice(copy
        ? 'Tasdiqlash xati yangi email manzilingizga yuborildi. Manzil tasdiqlangach, profilingiz yangilanadi.'
        : 'A confirmation email was sent to your new address. Your profile will sync after you confirm it.');
    } catch (error) {
      setEmailError(error instanceof Error ? error.message : 'Could not update email address.');
    } finally {
      setSavingEmail(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-fadeIn">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-white">{copy ? 'Hisob sozlamalari' : 'Account settings'}</h1>
        <p className="mt-1 text-sm text-slate-400">{copy ? 'Profilingiz, avataringiz va xavfsizlik sozlamalarini boshqaring.' : 'Manage your profile, avatar, and security settings.'}</p>
      </header>

      <section className="glass-panel rounded-2xl border border-slate-800 p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400"><UserRound className="h-5 w-5" /></div>
          <div>
            <h2 className="text-sm font-bold text-white">{copy ? 'Profil ma’lumotlari' : 'Profile details'}</h2>
            <p className="text-xs text-slate-500">{copy ? 'Ism va avatarni yangilang.' : 'Update your name and avatar.'}</p>
          </div>
        </div>

        <form onSubmit={event => void handleProfileSubmit(event)} className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <img src={avatarPreview} alt="Selected avatar preview" className="h-20 w-20 rounded-full border border-slate-700 bg-slate-900 object-cover" />
            <div>
              <p className="text-xs font-semibold text-white">{copy ? 'Joriy avatar' : 'Current avatar'}</p>
              <p className="mt-1 text-[11px] text-slate-500">{copy ? 'Quyidagi galereyadan o‘zingizga yoqqanini tanlang.' : 'Choose your favorite from the avatar gallery below.'}</p>
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-slate-300">{copy ? 'Avatarlar galereyasi' : 'Avatar gallery'}</p>
              <span className="text-[10px] text-slate-500">{AVATAR_OPTIONS.length} {copy ? 'ta avatar' : 'avatars'}</span>
            </div>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-9">
              {AVATAR_OPTIONS.map(avatar => {
                const isSelected = selectedAvatarId === avatar.id;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => setSelectedAvatarId(avatar.id)}
                    aria-label={`${avatar.label} avatar`}
                    aria-pressed={isSelected}
                    className={`relative rounded-xl border p-1.5 transition-all hover:-translate-y-0.5 ${
                      isSelected ? 'border-indigo-400 bg-indigo-500/15 ring-2 ring-indigo-500/30' : 'border-slate-800 bg-slate-900 hover:border-slate-600'
                    }`}
                  >
                    <img src={getAvatarUrl(avatar)} alt="" loading="lazy" className="aspect-square w-full rounded-full bg-slate-800" />
                    {isSelected && <Check className="absolute right-1 top-1 h-4 w-4 rounded-full bg-indigo-600 p-0.5 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="block text-xs font-semibold text-slate-300">
            {copy ? 'To‘liq ism' : 'Full name'}
            <input required minLength={2} value={fullName} onChange={event => setFullName(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none" />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{t('auth_email_label')}</p>
              <p className="mt-1 break-all text-xs text-slate-200">{currentUser.email}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">{copy ? 'Hisob turi' : 'Account role'}</p>
              <Badge type="role" value={currentUser.role} />
            </div>
          </div>

          {profileError && <p role="alert" className="text-xs text-rose-400">{profileError}</p>}
          {profileNotice && <p role="status" className="text-xs text-emerald-400">{profileNotice}</p>}
          <div className="flex justify-end">
            <button disabled={savingProfile} type="submit" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60">
              <Save className="h-4 w-4" />{savingProfile ? (copy ? 'Saqlanmoqda...' : 'Saving...') : (copy ? 'Profilni saqlash' : 'Save profile')}
            </button>
          </div>
        </form>
      </section>

      {canUpdateEmail && (
        <section className="glass-panel rounded-2xl border border-slate-800 p-5 sm:p-7">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400"><Mail className="h-5 w-5" /></div>
            <div>
              <h2 className="text-sm font-bold text-white">{copy ? 'Email manzili' : 'Email Address'}</h2>
              <p className="text-xs text-slate-500">{copy ? 'Hisobingiz email manzilini yangilang.' : 'Update the email address for your account.'}</p>
            </div>
          </div>

          <form onSubmit={event => void handleEmailSubmit(event)} className="space-y-4">
            <label className="block text-xs font-semibold text-slate-300">
              {copy ? 'Yangi email manzili' : 'New email address'}
              <input
                required
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={event => {
                  setEmail(event.target.value);
                  setEmailError(null);
                  setEmailNotice(null);
                }}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </label>
            {emailError && <p role="alert" className="text-xs text-rose-400">{emailError}</p>}
            {emailNotice && <p role="status" className="text-xs text-emerald-400">{emailNotice}</p>}
            <div className="flex justify-end">
              <button disabled={savingEmail} type="submit" className="inline-flex items-center gap-2 rounded-xl border border-sky-500/30 bg-sky-600/15 px-4 py-2.5 text-xs font-semibold text-sky-300 hover:bg-sky-600/25 disabled:opacity-60">
                <Mail className="h-4 w-4" />{savingEmail ? (copy ? 'Yangilanmoqda...' : 'Updating...') : (copy ? 'Emailni yangilash' : 'Update email')}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="glass-panel rounded-2xl border border-slate-800 p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400"><ShieldCheck className="h-5 w-5" /></div>
            <div>
              <h2 className="text-sm font-bold text-white">{copy ? 'Xavfsizlik' : 'Security'}</h2>
              <p className="text-xs text-slate-500">{copy ? 'Hisobingiz parolini yangilang.' : 'Update your account password.'}</p>
            </div>
          </div>
          <button type="button" onClick={() => setShowPasswords(value => !value)} className="inline-flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-white">
            {showPasswords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPasswords ? (copy ? 'Yashirish' : 'Hide') : (copy ? 'Ko‘rsatish' : 'Show')}
          </button>
        </div>

        <form onSubmit={event => void handlePasswordSubmit(event)} className="space-y-4">
          {[
            { label: copy ? 'Joriy parol' : 'Current password', value: currentPassword, set: setCurrentPassword, auto: 'current-password' },
            { label: copy ? 'Yangi parol (kamida 8 belgi)' : 'New password (at least 8 characters)', value: newPassword, set: setNewPassword, auto: 'new-password' },
            { label: copy ? 'Yangi parolni tasdiqlang' : 'Confirm new password', value: confirmPassword, set: setConfirmPassword, auto: 'new-password' }
          ].map(field => (
            <label key={field.auto + field.label} className="block text-xs font-semibold text-slate-300">
              {field.label}
              <input required autoComplete={field.auto} minLength={field.auto === 'current-password' ? undefined : 8} type={showPasswords ? 'text' : 'password'} value={field.value} onChange={event => field.set(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none" />
            </label>
          ))}
          {passwordError && <p role="alert" className="text-xs text-rose-400">{passwordError}</p>}
          {passwordNotice && <p role="status" className="text-xs text-emerald-400">{passwordNotice}</p>}
          <div className="flex justify-end">
            <button disabled={savingPassword} type="submit" className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-600/15 px-4 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/25 disabled:opacity-60">
              <KeyRound className="h-4 w-4" />{savingPassword ? (copy ? 'O‘zgartirilmoqda...' : 'Updating...') : (copy ? 'Parolni o‘zgartirish' : 'Change password')}
            </button>
          </div>
        </form>
      </section>

      <section className="glass-panel flex flex-col gap-3 rounded-2xl border border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400"><Languages className="h-5 w-5" /></div>
          <div>
            <h2 className="text-sm font-bold text-white">{copy ? 'Ko‘rinish va til' : 'Display and language'}</h2>
            <p className="text-xs text-slate-500">{copy ? 'Sayt tilini tanlang. Tanlovingiz saqlanadi.' : 'Choose your preferred site language. Your choice is saved.'}</p>
          </div>
        </div>
        <select
          value={language}
          onChange={event => setLanguage(event.target.value as 'uz' | 'en')}
          aria-label={copy ? 'Sayt tili' : 'Site language'}
          className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs text-white focus:border-indigo-500 focus:outline-none"
        >
          <option value="uz">Oʻzbekcha</option>
          <option value="en">English</option>
        </select>
      </section>
    </div>
  );
};
