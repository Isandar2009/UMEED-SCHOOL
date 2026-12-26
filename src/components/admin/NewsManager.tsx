import React, { useState } from 'react';
import {
  Bell,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Pin,
  Calendar,
  Image as ImageIcon,
  Sparkles
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { NewsItem } from '../../types';
import { formatDate } from '../../lib/date';
import { confirmMutation } from '../../lib/confirmMutation';

const toLocalDateTimeInput = (value: string | Date) => {
  const date = value instanceof Date ? value : new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export const NewsManager: React.FC = () => {
  const { news, addNews, editNews, deleteNews } = useData();
  const { currentUser } = useAuth();
  const { t, language } = useLanguage();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [notificationDuration, setNotificationDuration] = useState('10');
  const [isPinned, setIsPinned] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const copy = language === 'uz';

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle('');
    setContent('');
    setImageUrl('https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80');
    const defaultExpiry = new Date();
    defaultExpiry.setDate(defaultExpiry.getDate() + 7);
    setExpiresAt(toLocalDateTimeInput(defaultExpiry));
    setNotificationDuration('10');
    setIsPinned(false);
    setIsModalOpen(true);
  };

  const openEditModal = (item: NewsItem) => {
    setEditingItem(item);
    setTitle(item.title);
    setContent(item.content);
    setImageUrl(item.image_url || '');
    setExpiresAt(item.expires_at ? toLocalDateTimeInput(item.expires_at) : '');
    setNotificationDuration(String(item.notification_duration_seconds ?? 10));
    setIsPinned(item.is_pinned || false);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;

    setErrorMsg(null);
    const expiration = new Date(expiresAt);
    const durationSeconds = Number(notificationDuration);
    if (!expiresAt || !Number.isFinite(expiration.getTime()) || expiration.getTime() <= Date.now()) {
      setErrorMsg(copy ? 'E’lonning tugash vaqti kelajakda bo‘lishi kerak.' : 'The announcement expiration must be in the future.');
      return;
    }
    if (!Number.isInteger(durationSeconds) || durationSeconds < 5 || durationSeconds > 120) {
      setErrorMsg(copy ? 'Bildirishnoma 5–120 soniya oralig‘ida bo‘lishi kerak.' : 'Notification duration must be between 5 and 120 seconds.');
      return;
    }
    if (!confirmMutation(language, 'save', title.trim())) return;

    try {
      if (editingItem) {
        await editNews(editingItem.id, {
          title,
          content,
          image_url: imageUrl,
          expires_at: expiration.toISOString(),
          notification_duration_seconds: durationSeconds,
          is_pinned: isPinned
        });
        setSuccessMsg(t('announcement_updated'));
      } else {
        await addNews({
          title,
          content,
          image_url: imageUrl,
          expires_at: expiration.toISOString(),
          notification_duration_seconds: durationSeconds,
          published_by: currentUser?.id,
          author_name: currentUser?.full_name || t('administration_name'),
          is_pinned: isPinned
        });
        setSuccessMsg(t('announcement_published'));
      }

      setIsModalOpen(false);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : t('announcement_save_failed'));
    }
  };

  const handleDelete = async (id: string) => {
    const item = news.find(newsItem => newsItem.id === id);
    if (!confirmMutation(language, 'delete', item?.title || id)) return;
    setErrorMsg(null);
    try {
      await deleteNews(id);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : t('announcement_delete_failed'));
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 p-6 sm:p-8 shadow-2xl shadow-indigo-950/20">
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5" />
                {t('news_center')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2 flex items-center gap-2.5">
              {t('news_hub')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {t('publish_educational_events')}
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="px-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] self-start sm:self-auto shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t('create_announcement')}</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-bold flex items-center gap-2.5 shadow-lg shadow-emerald-950/20">
          <Check className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div role="alert" className="rounded-2xl border border-rose-500/25 bg-rose-500/10 p-4 text-xs font-bold text-rose-300 shadow-lg shadow-rose-950/20">
          {errorMsg}
        </div>
      )}

      {/* Announcements List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {news.map(item => (
          <div
            key={item.id}
            className={`rounded-3xl overflow-hidden border transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between bg-slate-900/80 backdrop-blur-xl shadow-xl ${
              item.is_pinned
                ? 'border-indigo-500/40 shadow-[0_0_30px_rgba(99,102,241,0.2)]'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              {item.image_url ? (
                <div className="h-48 w-full relative overflow-hidden bg-slate-950">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  {item.is_pinned && (
                    <span className="absolute top-3 left-3 bg-indigo-600 text-white text-[10px] font-black px-3 py-1 rounded-full flex items-center gap-1.5 shadow-lg border border-indigo-400/30">
                      <Pin className="w-3.5 h-3.5" /> {t('pinned_label')}
                    </span>
                  )}
                </div>
              ) : (
                <div className="h-32 w-full bg-slate-950 flex items-center justify-center text-slate-700">
                  <ImageIcon className="w-10 h-10 text-slate-600" />
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-2.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{formatDate(new Date(item.created_at), 'short', language)}</span>
                  <span>•</span>
                  <span className="text-slate-300 font-semibold">{item.author_name || t('admin_author_name')}</span>
                </div>
                {item.expires_at && (
                  <p className="mb-2 text-[10px] text-slate-500">
                    {copy ? 'Tugash vaqti:' : 'Expires:'} {new Date(item.expires_at).toLocaleString(copy ? 'uz-UZ' : 'en-US')}
                  </p>
                )}

                <h3 className="text-base font-black text-white line-clamp-2 leading-snug tracking-tight">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                  {item.content}
                </p>
              </div>
            </div>

            <div className="p-6 pt-0 border-t border-slate-800/80 flex items-center justify-between mt-4">
              <span className="text-[11px] font-mono text-slate-500">ID: {item.id.slice(0, 8)}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(item)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 border border-slate-800 transition-colors"
                  title={t('edit_announcement')}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => void handleDelete(item.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-400 bg-slate-950 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/30 transition-colors"
                  title={t('delete_announcement')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg rounded-3xl bg-slate-900 border border-slate-700 p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-400" />
                <span>
                  {editingItem
                    ? t('edit_announcement_title')
                    : t('publish_new_announcement')}
                </span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={event => void handleSubmit(event)} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('title_label')}
                </label>
                <input
                  type="text"
                  placeholder={t('example_title_placeholder')}
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('thumbnail_image_url')}
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrl}
                  onChange={e => setImageUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  {t('optional_image_url')}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="announcement-expires-at" className="block text-xs font-bold text-slate-300 mb-1.5">
                    {copy ? 'E’lon qachongacha ko‘rinsin?' : 'Show announcement until'}
                  </label>
                  <input
                    id="announcement-expires-at"
                    type="datetime-local"
                    min={toLocalDateTimeInput(new Date())}
                    value={expiresAt}
                    onChange={event => setExpiresAt(event.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="announcement-notification-duration" className="block text-xs font-bold text-slate-300 mb-1.5">
                    {copy ? 'Bildirishnoma davomiyligi (soniya)' : 'Notification duration (seconds)'}
                  </label>
                  <input
                    id="announcement-notification-duration"
                    type="number"
                    min={5}
                    max={120}
                    step={1}
                    value={notificationDuration}
                    onChange={event => setNotificationDuration(event.target.value)}
                    className="w-full px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                    required
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    {copy ? '5 dan 120 soniyagacha' : 'Between 5 and 120 seconds'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  {t('announcement_content')}
                </label>
                <textarea
                  rows={4}
                  placeholder={t('announcement_details_placeholder')}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed transition-colors"
                  required
                />
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-950 border border-slate-800">
                <input
                  type="checkbox"
                  id="pin-announcement"
                  checked={isPinned}
                  onChange={e => setIsPinned(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-700 bg-slate-900"
                />
                <label htmlFor="pin-announcement" className="text-xs font-bold text-slate-300 flex items-center gap-1.5 cursor-pointer">
                  <Pin className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{t('pin_announcement_to_top')}</span>
                </label>
              </div>

              <div className="pt-3 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  {t('cancel_action')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
                >
                  {editingItem
                    ? t('save_changes')
                    : t('publish_action')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
