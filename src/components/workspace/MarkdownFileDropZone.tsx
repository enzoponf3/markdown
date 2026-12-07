import { useEffect, useRef, useState } from 'react';
import { create_article } from '../../db/articles';
import { useLanguage } from '../../hooks/useLanguage';
import {
  is_markdown_file,
  MarkdownFileError,
  read_markdown_file,
  type MarkdownFileErrorCode,
} from '../../services/markdown-file.service';
import type { TranslationKey } from '../../services/i18n.service';
import { useWorkspaceStore } from '../../store/workspace-store';
import {
  MarkdownImportDialog,
  type PendingMarkdownFile,
} from './MarkdownImportDialog';

const ERROR_KEYS: Record<MarkdownFileErrorCode, TranslationKey> = {
  'unsupported-type': 'markdownFile.unsupported',
  empty: 'markdownFile.empty',
  'read-failed': 'markdownFile.readFailed',
};

interface MarkdownFileDropZoneProps {
  on_status: (message: string | null) => void;
}

function drag_has_files(event: DragEvent): boolean {
  return Array.from(event.dataTransfer?.types ?? []).includes('Files');
}

export function MarkdownFileDropZone({ on_status }: MarkdownFileDropZoneProps) {
  const { t } = useLanguage();
  const set_article = useWorkspaceStore((state) => state.set_article);
  const [is_dragging, set_dragging] = useState(false);
  const [pending, set_pending] = useState<PendingMarkdownFile | null>(null);
  const [is_importing, set_importing] = useState(false);
  const dialog_ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let depth = 0;

    function handle_drag_enter(event: DragEvent) {
      if (!drag_has_files(event)) {
        return;
      }

      event.preventDefault();
      depth += 1;
      set_dragging(true);
    }

    function handle_drag_over(event: DragEvent) {
      if (!drag_has_files(event)) {
        return;
      }

      event.preventDefault();

      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'copy';
      }
    }

    function handle_drag_leave(event: DragEvent) {
      if (!drag_has_files(event)) {
        return;
      }

      depth = Math.max(0, depth - 1);

      if (depth === 0) {
        set_dragging(false);
      }
    }

    function handle_drop(event: DragEvent) {
      if (!drag_has_files(event)) {
        return;
      }

      event.preventDefault();
      depth = 0;
      set_dragging(false);

      const file = Array.from(event.dataTransfer?.files ?? []).find(
        is_markdown_file,
      );

      if (!file) {
        return;
      }

      read_markdown_file(file)
        .then(({ title, content }) => {
          set_pending({ file_name: file.name, title, content });
        })
        .catch((cause: unknown) => {
          const code =
            cause instanceof MarkdownFileError ? cause.code : 'read-failed';
          on_status(t(ERROR_KEYS[code]));
        });
    }

    window.addEventListener('dragenter', handle_drag_enter);
    window.addEventListener('dragover', handle_drag_over);
    window.addEventListener('dragleave', handle_drag_leave);
    window.addEventListener('drop', handle_drop);

    return () => {
      window.removeEventListener('dragenter', handle_drag_enter);
      window.removeEventListener('dragover', handle_drag_over);
      window.removeEventListener('dragleave', handle_drag_leave);
      window.removeEventListener('drop', handle_drop);
    };
  }, [on_status, t]);

  useEffect(() => {
    const dialog = dialog_ref.current;

    if (pending && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [pending]);

  function cancel_import() {
    if (is_importing) {
      return;
    }

    set_pending(null);
  }

  async function confirm_import() {
    if (!pending || is_importing) {
      return;
    }

    set_importing(true);

    try {
      const article = await create_article({
        title: pending.title || t('toolbar.untitledArticle'),
        content: pending.content,
      });
      set_article(article);
      on_status(t('status.markdownImported', { name: pending.file_name }));
      set_pending(null);
    } catch {
      on_status(t('status.markdownImportFailed'));
    } finally {
      set_importing(false);
    }
  }

  return (
    <>
      {is_dragging ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 grid place-items-center bg-canvas/80 p-6 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border-2 border-dashed border-primary bg-surface p-8 text-center shadow-2xl">
            <p className="title-2 text-ink">{t('markdownFile.dropTitle')}</p>
            <p className="body-4 mt-2 text-ink-muted">
              {t('markdownFile.dropDescription')}
            </p>
          </div>
        </div>
      ) : null}

      {pending ? (
        <MarkdownImportDialog
          ref={dialog_ref}
          file={pending}
          is_importing={is_importing}
          on_cancel={cancel_import}
          on_confirm={confirm_import}
        />
      ) : null}
    </>
  );
}
