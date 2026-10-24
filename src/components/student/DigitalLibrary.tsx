import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  Video,
  Download,
  ExternalLink,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';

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
    const isEnrolled = myGroupIds.includes(r.group_id) || myGroupIds.length === 0;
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
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-2">
          {(['all', 'pdf', 'video'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors ${
                filterType === tab
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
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
            placeholder="Search books, topics..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {availableResources.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center col-span-2 text-slate-400 text-xs">
            No study materials found for this selection.
          </div>
        ) : (
          availableResources.map(res => {
            const group = groups.find(g => g.id === res.group_id);

            return (
              <div
                key={res.id}
                className="glass-panel rounded-2xl p-5 border border-slate-800 hover:border-slate-700 transition-all flex flex-col justify-between"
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
                      {res.type === 'pdf' ? 'PDF Textbook' : 'Video Lesson'}
                    </span>

                    <span className="text-[11px] text-slate-400">{group?.name}</span>
                  </div>

                  <h3 className="text-base font-bold text-white leading-snug">{res.title}</h3>
                  {res.description && (
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {res.description}
                    </p>
                  )}

                  {/* Video Embed */}
                  {res.type === 'video' && res.file_or_url.includes('youtube') && (
                    <div className="mt-4 aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                      <iframe
                        src={res.file_or_url}
                        title={res.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500">
                    Added {new Date(res.created_at).toLocaleDateString()}
                  </span>

                  {res.type === 'pdf' ? (
                    <a
                      href={res.file_or_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600/20 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-rose-600/10"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download PDF
                    </a>
                  ) : (
                    <a
                      href={res.file_or_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-white border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md shadow-cyan-600/10"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Full Screen
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
