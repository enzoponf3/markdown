import { forwardRef } from 'react';
import { useLanguage } from '../../hooks/useLanguage';

export interface PendingMarkdownFile {
  file_name: string;
  title: string;
  content: string;
}

interface MarkdownImportDialogProps {
  file: PendingMarkdownFile;
  is_importing: boolean;
  on_cancel: () => void;
  on_confirm: () => void;
}

export const MarkdownImportDialog = forwardRef<
  HTMLDialogElement,
  MarkdownImportDialogProps
>(function MarkdownImportDialog(
  { file, is_importing, on_cancel, on_confirm },
  ref,
) {
  const { t } = useLanguage();

  return (
    <dialog
      ref={ref}
      aria-labelledby="markdown-import-title"
      aria-describedby="markdown-import-description"
      onCancel={(event) => {
        event.preventDefault();
        on_cancel();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl"
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <header className="border-b border-line px-6 py-4">
          <h2 id="markdown-import-title" className="title-2 text-ink">
            {t('markdownFile.dialogTitle')}
          </h2>
          <p id="markdown-import-description" className="body-6 mt-1 text-ink-muted">
            {t('markdownFile.dialogDescription', { name: file.file_name })}
          </p>
        </header>

        <div className="flex flex-col gap-2 px-6 py-5">
          <p className="caption-4 uppercase tracking-widest text-ink-subtle">
            {t('toolbar.articleTitle')}
          </p>
          <p className="title-3 break-words text-ink">
            {file.title || t('toolbar.untitledArticle')}
          </p>
          <p className="caption-2 text-ink-subtle">{t('markdownFile.dialogNote')}</p>
        </div>

        <footer className="flex justify-end gap-2 border-t border-line px-6 py-3">
          <button
            type="button"
            className="button-base button-secondary"
            onClick={on_cancel}
            disabled={is_importing}
          >
            {t('markdownFile.cancel')}
          </button>
          <button
            type="button"
            className="button-base button-primary"
            onClick={on_confirm}
            disabled={is_importing}
            autoFocus
          >
            {is_importing
              ? t('markdownFile.importing')
              : t('markdownFile.confirm')}
          </button>
        </footer>
      </div>
    </dialog>
  );
});
