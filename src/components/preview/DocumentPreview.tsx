import type { RefObject } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { MarkdownRenderer } from './MarkdownRenderer';

interface DocumentPreviewProps {
  content: string;
  preview_ref: RefObject<HTMLElement | null>;
  className?: string;
}

export function DocumentPreview({ content, preview_ref, className }: DocumentPreviewProps) {
  const { t } = useLanguage();

  return (
    <section
      className={`flex h-full min-h-0 min-w-0 flex-col border-l border-line overflow-hidden bg-canvas max-md:h-auto max-md:overflow-visible ${className ?? ''}`}
    >
      <div className="flex items-center justify-between px-4 py-[18px] border-b border-line">
        <h2 className="title-3 text-ink">{t('preview.title')}</h2>
        <span className="caption-4 text-ink-subtle">{t('preview.live')}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 max-md:flex-none max-md:overflow-visible">
        <article
          ref={preview_ref}
          className="markdown-body mx-auto max-w-[68ch] bg-surface px-5 py-8 shadow-sm sm:px-8"
        >
          <MarkdownRenderer content={content} />
        </article>
      </div>
    </section>
  );
}
