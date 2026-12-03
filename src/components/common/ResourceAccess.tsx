import React, { useEffect, useState } from 'react';
import { Download, ExternalLink } from 'lucide-react';
import { ResourceItem } from '../../types';
import { resolveResourceFile } from '../../lib/resourceFiles';
import { useLanguage } from '../../context/LanguageContext';

interface ResourceAccessProps {
  resource: ResourceItem;
}

export const ResourceAccess: React.FC<ResourceAccessProps> = ({ resource }) => {
  const { t } = useLanguage();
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
  const isYouTube = /youtube\.com|youtu\.be/i.test(resource.file_or_url);

  return (
    <>
      {resource.type === 'video' && isYouTube && (
        <div className="mt-3 aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
          <iframe
            src={url}
            title={resource.title}
            className="w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      {resource.type === 'video' && isUploadedFile && (
        <div className="mt-3 aspect-video rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
          <video src={url} title={resource.title} controls className="w-full h-full" />
        </div>
      )}
      <div className="mt-4 flex items-center justify-end">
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
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-semibold"
          >
            {t('open_view')} <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </>
  );
};
