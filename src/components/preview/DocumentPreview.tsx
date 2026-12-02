import type { RefObject } from 'react';
import { MarkdownRenderer } from './MarkdownRenderer';

interface DocumentPreviewProps {
  content: string;
  preview_ref: RefObject<HTMLElement | null>;
}

export function DocumentPreview({ content, preview_ref }: DocumentPreviewProps) {
  return (
    <section className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
        <h2 className="title-3 text-neutral-900">Preview</h2>
        <span className="caption-4 text-neutral-500">Live</span>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto bg-white p-4 sm:p-6">
        <article ref={preview_ref} className="markdown-body mx-auto max-w-3xl bg-white">
          <MarkdownRenderer content={content} />
        </article>
      </div>
    </section>
  );
}
