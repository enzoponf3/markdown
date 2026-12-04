import type { RefObject } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { MarkdownRenderer } from './MarkdownRenderer';

interface DocumentPreviewProps {
  content: string;
  preview_ref: RefObject<HTMLElement | null>;
}

export function DocumentPreview({ content, preview_ref }: DocumentPreviewProps) {
  const { t } = useLanguage();

  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="title-3 text-ink">{t('preview.title')}</h2>
        <span className="caption-4 text-ink-subtle">{t('preview.live')}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto bg-surface p-4 sm:p-6">
        <article ref={preview_ref} className="markdown-body mx-auto max-w-3xl bg-surface">
          <MarkdownRenderer content={content} />
        </article>
      </div>
    </section>
  );
}
