import React, { useEffect, useState } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { ResourceItem } from '../../types';
import { parseVideoUrl, resolveResourceFile } from '../../lib/resourceFiles';
import { useLanguage } from '../../context/LanguageContext';

interface ResourceAccessProps {
  resource: ResourceItem;
}

export const ResourceAccess: React.FC<ResourceAccessProps> = ({ resource }) => {
  const { t, language } = useLanguage();
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    setUrl('');
    setError(null);

    resolveResourceFile(resource.file_or_url)
      .then(resolvedUrl => {
        if (!active) {
          if (resolvedUrl.startsWith('blob:')) URL.revokeObjectURL(resolvedUrl);
          return;
        }
        if (resolvedUrl.startsWith('blob:')) objectUrl = resolvedUrl;
        setUrl(resolvedUrl);
      })
      .catch(err => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load this resource.');
        }
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [resource.file_or_url]);

  if (error) {
    return <p className="mt-3 text-xs text-rose-400">{error}</p>;
  }

  if (!url) {
    return <p className="mt-3 text-xs text-slate-500">{t('loading_resource')}</p>;
  }

  const isUploadedFile =
    resource.file_or_url.startsWith('supabase://') ||
    resource.file_or_url.startsWith('indexeddb://');
  const parsedVideo = resource.type === 'video' && !isUploadedFile ? parseVideoUrl(url) : null;
  const isEmbedVideo = parsedVideo?.provider === 'youtube' || parsedVideo?.provider === 'vimeo';
  const isDirectVideo =
    resource.type === 'video' && (isUploadedFile || parsedVideo?.provider === 'direct');
  const actionHref = parsedVideo?.watchUrl || url;

  return (
    <>
      {resource.type === 'video' && isEmbedVideo && parsedVideo && (
        <div className="mt-3 aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-white/10 shadow-inner">
          <iframe
            src={parsedVideo.embedUrl}
            title={resource.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      {isDirectVideo && (
        <div className="mt-3 aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-white/10 shadow-inner">
          <video
            src={url}
            title={resource.title}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
          />
        </div>
      )}
      <div className="mt-4 flex items-center justify-between gap-2 text-xs">
        {resource.file_or_url.startsWith('indexeddb://') && (
          <span className="text-[10px] font-medium text-amber-300/80 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-lg">
            {language === 'uz' ? 'Mahalliy brauzer xotirasi' : 'Saved locally in browser'}
          </span>
        )}
        <div className="ml-auto">
          {resource.type === 'pdf' ? (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              download={isUploadedFile ? resource.title : undefined}
              className="inline-flex items-center gap-1.5 text-rose-300 hover:text-white font-semibold"
            >
              <Download className="w-3.5 h-3.5" />
              {t('download_pdf')}
            </a>
          ) : (
            <a
              href={actionHref}
              target="_blank"
              rel="noreferrer"
              download={isUploadedFile ? resource.title : undefined}
              className="inline-flex items-center gap-1.5 text-cyan-300 hover:text-cyan-200 font-semibold"
            >
              {t('open_view')} <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </>
  );
};
