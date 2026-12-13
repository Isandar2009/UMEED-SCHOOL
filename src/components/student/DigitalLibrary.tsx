import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  Video,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { ResourceAccess } from '../common/ResourceAccess';
import { formatDate } from '../../lib/date';

interface DigitalLibraryProps {
  initialGroupId?: string;
}

export const DigitalLibrary: React.FC<DigitalLibraryProps> = ({ initialGroupId }) => {
  const { currentUser } = useAuth();
  const { resources, groups, enrollments } = useData();
  const { t, language } = useLanguage();

  const myGroupIds = enrollments
    .filter(e => e.student_id === currentUser?.id)
    .map(e => e.group_id);
  const myGroups = groups.filter(g => myGroupIds.includes(g.id));

  const [selectedGroupId, setSelectedGroupId] = useState<string>(initialGroupId || '');
  const [filterType, setFilterType] = useState<'all' | 'pdf' | 'video'>('all');
  const [search, setSearch] = useState('');

  // Available resources for student's groups
  const availableResources = resources.filter(r => {
    const isEnrolled = myGroupIds.includes(r.group_id);
    const matchesGroup = !selectedGroupId || r.group_id === selectedGroupId;
    const matchesType = filterType === 'all' || r.type === filterType;
    const matchesSearch =
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      (r.description?.toLowerCase() || '').includes(search.toLowerCase());
    return isEnrolled && matchesGroup && matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-indigo-400" />
            {t('library_title')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {t('library_subtitle')}
          </p>
        </div>

        {myGroups.length > 0 && (
          <select
            value={selectedGroupId}
            onChange={e => setSelectedGroupId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 self-start sm:self-auto"
          >
            <option value="">{language === 'uz' ? 'Barcha kurslarim' : 'All My Enrolled Courses'}</option>
            {myGroups.map(g => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.course_name})
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="spatial-card p-3.5 sm:p-4 rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-2xl flex flex-col md:flex-row gap-3 sm:gap-4 items-stretch md:items-center justify-between shadow-xl">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {(['all', 'pdf', 'video'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap shrink-0 touch-manipulation active:scale-95 ${
                filterType === tab
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/30 border border-indigo-400/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              {tab === 'all' ? t('all_materials') : tab === 'pdf' ? t('pdf_textbooks') : t('video_lessons')}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            placeholder={t('search_books_topics')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {availableResources.length === 0 ? (
          <div className="spatial-card p-8 rounded-2xl border border-white/10 bg-slate-900/70 text-center col-span-full text-slate-400 text-xs">
            {language === 'uz' ? 'Ushbu bo‘lim bo‘yicha o‘quv materiallari topilmadi.' : 'No study materials found for this selection.'}
          </div>
        ) : (
          availableResources.map(res => {
            const group = groups.find(g => g.id === res.group_id);

            return (
              <div
                key={res.id}
                className="spatial-card rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-white/10 bg-slate-900/80 backdrop-blur-2xl hover:border-cyan-500/30 transition-all flex flex-col justify-between shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        res.type === 'pdf'
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                      }`}
                    >
                      {res.type === 'pdf' ? (
                        <FileText className="w-3.5 h-3.5" />
                      ) : (
                        <Video className="w-3.5 h-3.5" />
                      )}
                      {res.type === 'pdf' ? (language === 'uz' ? 'PDF Darslik' : 'PDF Textbook') : (language === 'uz' ? 'Video Dars' : 'Video Lesson')}
                    </span>

                    <span className="text-[11px] text-slate-400">{group?.name}</span>
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug">{res.title}</h3>
                  {res.description && (
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {res.description}
                    </p>
                  )}

                  <ResourceAccess resource={res} />
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    {language === 'uz' ? 'Qo‘shilgan sana: ' : 'Added '}{formatDate(new Date(res.created_at), 'short', language)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
