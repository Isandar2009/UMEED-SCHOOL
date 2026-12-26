import React, { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  Pin,
  Search,
  ChevronRight,
  X
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { NewsItem } from '../../types';
import { formatDate } from '../../lib/date';

export const NewsFeed: React.FC = () => {
  const { news } = useData();
  const { t, language } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [currentTime, setCurrentTime] = useState(Date.now());

  useEffect(() => {
    const nextExpiration = news
      .map(item => item.expires_at ? Date.parse(item.expires_at) : Number.POSITIVE_INFINITY)
      .filter(expiration => expiration > currentTime)
      .sort((left, right) => left - right)[0];
    if (!Number.isFinite(nextExpiration)) return;

    const timer = window.setTimeout(
      () => setCurrentTime(Date.now()),
      Math.max(0, nextExpiration - Date.now())
    );
    return () => window.clearTimeout(timer);
  }, [news, currentTime]);

  const filteredNews = news.filter(item => !item.expires_at || Date.parse(item.expires_at) > currentTime).filter(
    n =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-indigo-400" />
            {t('news_feed_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('news_feed_subtitle')}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder={language === 'uz' ? "Yangiliklarni qidirish..." : "Search news..."}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* News Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredNews.map(item => (
          <div
            key={item.id}
            onClick={() => setSelectedArticle(item)}
            className={`glass-panel rounded-2xl overflow-hidden border cursor-pointer transition-all hover:scale-[1.01] flex flex-col justify-between ${
              item.is_pinned
                ? 'border-indigo-500/40 shadow-[0_0_20px_rgba(99,102,241,0.15)]'
                : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              {item.image_url && (
                <div className="h-44 w-full relative overflow-hidden bg-slate-900">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {item.is_pinned && (
                    <span className="absolute top-3 left-3 bg-indigo-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                      <Pin className="w-3 h-3" /> {language === 'uz' ? 'Biriktirilgan' : 'Pinned'}
                    </span>
                  )}
                </div>
              )}

              <div className="p-5">
                <div className="flex items-center gap-2 text-[11px] text-slate-400 mb-2">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  <span>{formatDate(new Date(item.created_at), 'short', language)}</span>
                  <span>•</span>
                  <span className="text-indigo-400 font-semibold">{item.author_name || 'Admin'}</span>
                </div>

                <h3 className="text-base font-bold text-white leading-snug line-clamp-2">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">
                  {item.content}
                </p>
              </div>
            </div>

            <div className="p-5 pt-0 border-t border-slate-800/80 flex items-center justify-between text-xs text-indigo-400 font-semibold mt-4">
              <span>{t('read_full_article')}</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>

      {/* Article Reader Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel w-full max-w-2xl rounded-3xl border border-slate-700 p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formatDate(new Date(selectedArticle.created_at), 'short', language)} • {selectedArticle.author_name}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {selectedArticle.image_url && (
              <img
                src={selectedArticle.image_url}
                alt={selectedArticle.title}
                className="w-full h-64 object-cover rounded-2xl mt-4 border border-slate-800"
              />
            )}

            <h2 className="text-xl font-bold text-white mt-4 leading-snug">
              {selectedArticle.title}
            </h2>

            <p className="text-sm text-slate-300 mt-4 whitespace-pre-line leading-relaxed">
              {selectedArticle.content}
            </p>

            <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setSelectedArticle(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors"
              >
                {language === 'uz' ? 'Yopish' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
