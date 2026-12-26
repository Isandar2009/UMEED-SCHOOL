import React, { useEffect } from 'react';
import { Bell, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';

export const NewsNotifications: React.FC = () => {
  const { pendingNewsNotifications, dismissNewsNotification } = useData();
  const { language } = useLanguage();
  const notification = pendingNewsNotifications[0];

  useEffect(() => {
    if (!notification) return;

    const durationMs = (notification.notification_duration_seconds || 10) * 1000;
    const untilExpirationMs = notification.expires_at
      ? Date.parse(notification.expires_at) - Date.now()
      : durationMs;
    const timer = window.setTimeout(
      () => dismissNewsNotification(notification.id),
      Math.max(0, Math.min(durationMs, untilExpirationMs))
    );
    return () => window.clearTimeout(timer);
  }, [notification, dismissNewsNotification]);

  if (!notification) return null;

  return (
    <div className="fixed inset-x-3 top-[4.5rem] z-[70] mx-auto max-w-lg animate-fadeIn sm:inset-x-4">
      <div role="status" aria-live="polite" className="glass-panel flex items-start gap-3 rounded-2xl border border-indigo-400/30 bg-slate-950/95 p-4 shadow-2xl shadow-indigo-950/40">
        <Bell className="mt-0.5 h-5 w-5 shrink-0 text-indigo-300" />
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
            {language === 'uz' ? 'Yangi e’lon' : 'New announcement'}
          </p>
          <p className="mt-0.5 truncate text-sm font-bold text-white">{notification.title}</p>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">{notification.content}</p>
        </div>
        <button
          type="button"
          onClick={() => dismissNewsNotification(notification.id)}
          aria-label={language === 'uz' ? 'Bildirishnomani yopish' : 'Dismiss notification'}
          className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
