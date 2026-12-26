import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  FileText,
  Video,
  Plus,
  Trash2,
  Check,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLanguage } from '../../context/LanguageContext';
import { ResourceItem, ResourceType } from '../../types';
import { ResourceAccess } from '../common/ResourceAccess';
import { deleteResourceFile, uploadResourceFile } from '../../lib/resourceFiles';
import { getAccessibleGroupIds } from '../../lib/roles';
import { formatDate } from '../../lib/date';
import { confirmMutation } from '../../lib/confirmMutation';

export const ResourceManager: React.FC = () => {
  const { currentUser } = useAuth();
  const { groups, resources, allUsers, addResource, deleteResource } = useData();
  const { t, language } = useLanguage();
  const accessibleGroupIds = getAccessibleGroupIds(currentUser, groups);

  const myGroups = groups.filter(g => accessibleGroupIds.includes(g.id));
  const myGroupIds = myGroups.map(g => g.id);

  const [selectedGroupId, setSelectedGroupId] = useState<string>(myGroups[0]?.id || '');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [resType, setResType] = useState<ResourceType>('pdf');
  const [sourceType, setSourceType] = useState<'file' | 'link'>('file');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [desc, setDesc] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (myGroupIds.length && !myGroupIds.includes(selectedGroupId)) {
      setSelectedGroupId(myGroupIds[0]);
    }
  }, [myGroupIds, selectedGroupId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedGroupId || (sourceType === 'file' ? !file : !url.trim())) return;
    const selectedGroup = myGroups.find(group => group.id === selectedGroupId);
    if (!confirmMutation(language, 'save', `${title.trim()} · ${selectedGroup?.name || ''}`)) return;

    setErrorMsg(null);
    setIsUploading(true);
    let uploadedFileReference: string | null = null;
    try {
      let fileOrUrl = url.trim();
      if (sourceType === 'file' && file) {
        const extension = file.name.split('.').pop()?.toLowerCase();
        const supportedVideoExtensions = ['mp4', 'webm', 'mov', 'm4v', 'mkv', 'ogg'];
        const supportedVideoTypes = [
          'video/mp4',
          'video/webm',
          'video/quicktime',
          'video/x-matroska',
          'video/ogg'
        ];
        const isValidFile = resType === 'pdf'
          ? file.type === 'application/pdf' || extension === 'pdf'
          : supportedVideoTypes.includes(file.type) || supportedVideoExtensions.includes(extension || '');
        if (!isValidFile) {
          throw new Error(t(resType === 'pdf' ? 'choose_pdf_file' : 'choose_video_file'));
        }
        fileOrUrl = await uploadResourceFile(file, selectedGroupId);
        uploadedFileReference = fileOrUrl;
      }

      await addResource({
        group_id: selectedGroupId,
        title: title.trim(),
        type: resType,
        file_or_url: fileOrUrl,
        description: desc.trim()
      });

      setSuccessMsg(t('resource_published', { title: title.trim() }));
      setIsModalOpen(false);
      setTitle('');
      setUrl('');
      setFile(null);
      setDesc('');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err) {
      const message = err instanceof Error ? err.message : t('resource_publish_failed');
      if (uploadedFileReference) {
        try {
          await deleteResourceFile(uploadedFileReference);
        } catch (cleanupError) {
          console.error('Could not clean up uploaded file after publication failed:', cleanupError);
          setErrorMsg(`${message} Uploaded file cleanup also failed: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`);
          return;
        }
      }
      setErrorMsg(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (resource: ResourceItem) => {
    if (!confirmMutation(language, 'delete', resource.title)) return;
    setErrorMsg(null);
    try {
      await deleteResource(resource.id);
      try {
        await deleteResourceFile(resource.file_or_url);
      } catch (cleanupError) {
        throw new Error(`Lesson was removed, but its uploaded file could not be deleted: ${cleanupError instanceof Error ? cleanupError.message : String(cleanupError)}`);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t('resource_delete_failed'));
    }
  };

  const closeModal = () => {
    if (isUploading) return;
    setIsModalOpen(false);
    setErrorMsg(null);
    setFile(null);
  };

  const groupResources = resources.filter(r => r.group_id === selectedGroupId);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="spatial-card rounded-2xl sm:rounded-3xl bg-slate-900/80 border border-white/10 p-4 sm:p-6 shadow-2xl backdrop-blur-2xl specular-top flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-indigo-400 shrink-0" />
            <span className="text-holographic">{t('course_materials_video_lessons')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            {t('resource_manager_description')}
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-xs font-black text-white shadow-lg shadow-indigo-600/30 border border-indigo-400/40 flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] self-stretch sm:self-auto min-h-[42px] touch-manipulation"
        >
          <Plus className="w-4 h-4" />
          {t('add_resource')}
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && !isModalOpen && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Select Group */}
      <div className="spatial-card p-3.5 sm:p-4 rounded-2xl border border-white/10 bg-slate-900/80 backdrop-blur-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <label className="text-xs font-bold text-slate-300">
          {t('viewing_resources_group')}
        </label>
        <select
          value={selectedGroupId}
          onChange={e => setSelectedGroupId(e.target.value)}
          className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
        >
          {myGroups.map(g => (
            <option key={g.id} value={g.id}>
              {g.name} ({g.course_name})
            </option>
          ))}
        </select>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {groupResources.length === 0 ? (
          <div className="spatial-card p-8 rounded-2xl border border-white/10 bg-slate-900/70 text-center col-span-full text-slate-400 text-xs">
            {t('no_resources_in_group')}
          </div>
        ) : (
          groupResources.map(res => (
            <div
              key={res.id}
              className="spatial-card rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-white/10 bg-slate-900/80 backdrop-blur-2xl flex flex-col justify-between hover:border-cyan-500/30 transition-all shadow-xl"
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
                    {res.type === 'pdf' ? t('pdf_material') : t('video_lesson')}
                  </span>

                  <button
                    onClick={() => void handleDelete(res)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                    title={t('delete_resource')}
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
                <ResourceAccess resource={res} />
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                {formatDate(new Date(res.created_at), 'short', language)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="spatial-card w-full max-w-md rounded-2xl sm:rounded-3xl border border-white/15 bg-slate-900/95 p-4 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto specular-top">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                {t('add_group_material_lecture')}
              </h3>
              <button onClick={closeModal} className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800" disabled={isUploading}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdd} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('resource_type')}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setResType('pdf');
                      setFile(null);
                    }}
                    className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      resType === 'pdf'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-900 border border-slate-800 text-slate-400'
                    }`}
                  >
                    <FileText className="w-4 h-4" /> {t('pdf_document')}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setResType('video');
                      setFile(null);
                    }}
                    className={`p-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                      resType === 'video'
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        : 'bg-slate-900 border border-slate-800 text-slate-400'
                    }`}
                  >
                    <Video className="w-4 h-4" /> {t('video_lecture')}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('title_label')}
                </label>
                <input
                  type="text"
                  placeholder={t(resType === 'pdf' ? 'resource_pdf_title_placeholder' : 'resource_video_title_placeholder')}
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t('choose_source')}</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSourceType('file')}
                    className={`p-2 rounded-xl text-xs font-semibold ${sourceType === 'file' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}
                  >
                    {t('upload_from_computer')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSourceType('link')}
                    className={`p-2 rounded-xl text-xs font-semibold ${sourceType === 'link' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-slate-900 border border-slate-800 text-slate-400'}`}
                  >
                    {t('use_link')}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {sourceType === 'file'
                    ? resType === 'pdf' ? t('pdf_file_limit') : t('video_file_limit')
                    : resType === 'pdf' ? t('pdf_file_url') : t('video_url_supported')}
                </label>
                {sourceType === 'file' ? (
                  <>
                    <input
                      type="file"
                      accept={resType === 'pdf' ? 'application/pdf,.pdf' : 'video/*,.mkv'}
                      onChange={e => setFile(e.target.files?.[0] || null)}
                      className="w-full text-xs text-slate-300 file:mr-3 file:px-3 file:py-2 file:rounded-lg file:border-0 file:bg-indigo-600 file:text-white"
                      required
                    />
                    {file && <p className="mt-1 text-[11px] text-slate-400">{file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB</p>}
                  </>
                ) : (
                  <>
                    <input
                      type="url"
                      placeholder={resType === 'pdf' ? 'https://.../document.pdf' : 'https://youtube.com/watch?v=... / https://youtu.be/...'}
                      value={url}
                      onChange={e => setUrl(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-xs text-white focus:outline-none focus:border-indigo-500"
                      required
                    />
                    {resType === 'video' && (
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {language === 'uz'
                          ? 'Oddiy YouTube, YouTube Shorts, Vimeo yoki to‘g‘ridan-to‘g‘ri .mp4 havolasini kiriting.'
                          : 'Paste any YouTube, Shorts, Vimeo, or direct .mp4 video link.'}
                      </p>
                    )}
                  </>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  {t('brief_description')}
                </label>
                <textarea
                  rows={2}
                  placeholder={t('resource_lesson_notes')}
                  value={desc}
                  onChange={e => setDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isUploading}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
                >
                  {t('cancel_action')}
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30"
                >
                  {isUploading ? t('uploading') : t('publish_material')}
                </button>
              </div>
              {errorMsg && (
                <p role="alert" className="text-xs text-rose-400">{errorMsg}</p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
