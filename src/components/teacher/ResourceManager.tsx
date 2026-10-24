import React, { useState } from 'react';
import {
  BookOpen,
  FileText,
  Video,
  Plus,
  Trash2,
  ExternalLink,
  Check,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { ResourceType } from '../../types';

export const ResourceManager: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, resources, addResource, deleteResource } = useData();

  const myGroups = groups.filter(g => g.teacher_id === currentUser?.id);
  const myGroupIds = myGroups.map(g => g.id);

  const [selectedGroupId, setSelectedGroupId] = useState<string>(myGroups[0]?.id || '');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [resType, setResType] = useState<ResourceType>('pdf');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [desc, setDesc] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !url || !selectedGroupId) return;

    addResource({
      group_id: selectedGroupId,
      title,
      type: resType,
      file_or_url: url,
      description: desc
    });

    setSuccessMsg(`Resource "${title}" published!`);
    setIsModalOpen(false);
    setTitle('');
    setUrl('');
    setDesc('');
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const groupResources = resources.filter(r => r.group_id === selectedGroupId);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-indigo-400" />
            Course Materials &amp; Video Lessons
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Provide textbooks, grammar PDFs, and embedded video lectures to your assigned groups
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Resource
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Select Group */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-300">
          Viewing Resources for Group:
        </label>
        <select
          value={selectedGroupId}
          onChange={e => setSelectedGroupId(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
        >
          {myGroups.map(g => (
            <option key={g.id} value={g.id}>
              {g.name} ({g.course_name})
            </option>
          ))}
        </select>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {groupResources.length === 0 ? (
          <div className="glass-panel p-8 rounded-2xl border border-slate-800 text-center col-span-2 text-slate-400 text-xs">
            No resources published for this group yet. Click "Add Resource" to upload PDFs or video lessons.
          </div>
        ) : (
          groupResources.map(res => (
            <div
              key={res.id}
              className="glass-panel rounded-2xl p-5 border border-slate-800 flex flex-col justify-between hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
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
                    {res.type === 'pdf' ? 'PDF Material' : 'Video Lesson'}
                  </span>

                  <button
                    onClick={() => deleteResource(res.id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                    title="Delete resource"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <h4 className="text-sm font-bold text-white">{res.title}</h4>
                {res.description && (
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {res.description}
                  </p>
                )}

                {/* Video preview embed if video */}
                {res.type === 'video' && res.file_or_url.includes('youtube') && (
                  <div className="mt-3 aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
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

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {new Date(res.created_at).toLocaleDateString()}
                </span>
                <a
                  href={res.file_or_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-400 hover:text-indigo-300 font-semibold"
                >
                  Open / View <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel w-full max-w-md rounded-2xl border border-slate-700 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Add Group Material or Lecture
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Resource Type
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setResType('pdf')}
                    className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      resType === 'pdf'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-900 border border-slate-800 text-slate-400'
                    }`}
                  >
                    <FileText className="w-4 h-4" /> PDF Document
                  </button>

                  <button
                    type="button"
                    onClick={() => setResType('video')}
                    className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      resType === 'video'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-slate-900 border border-slate-800 text-slate-400'
                    }`}
                  >
                    <Video className="w-4 h-4" /> Video Lecture
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  placeholder={resType === 'pdf' ? 'e.g. Oxford C1 Grammar Handbook' : 'e.g. Speaking Section Band 8 Masterclass'}
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {resType === 'pdf' ? 'PDF File Link / Storage URL' : 'Embedded Video URL (YouTube / Vimeo)'}
                </label>
                <input
                  type="text"
                  placeholder={resType === 'pdf' ? 'https://.../document.pdf' : 'https://www.youtube.com/embed/...'}
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Brief Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Notes for students regarding this lesson..."
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30"
                >
                  Publish Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
