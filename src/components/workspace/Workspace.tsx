import { useRef, useState } from 'react';
import { create_article } from '../../db/articles';
import { useAutosave } from '../../hooks/useAutosave';
import { useLanguage } from '../../hooks/useLanguage';
import { count_words } from '../../services/article.service';
import { ClipboardError, write_clipboard_text } from '../../services/clipboard.service';
import { create_asset_markdown } from '../../services/markdown.service';
import { DEFAULT_SLASH_TRIGGER } from '../../services/slash-command.service';
import {
  export_element_to_pdf,
  to_pdf_filename,
} from '../../services/pdf-export.service';
import {
  build_share_url,
  is_share_url_too_long,
} from '../../services/url-sharing.service';
import { useWorkspaceStore } from '../../store/workspace-store';
import type { Asset } from '../../types/asset';
import { AssetManager } from '../assets/AssetManager';
import { MarkdownEditor, type MarkdownEditorHandle } from '../editor/MarkdownEditor';
import { SlashTriggerButton } from '../editor/SlashTriggerButton';
import { HelpButton } from '../help/HelpButton';
import { DocumentPreview } from '../preview/DocumentPreview';
import { ArticlesButton } from './ArticlesButton';
import { MarkdownFileDropZone } from './MarkdownFileDropZone';
import { Toolbar } from './Toolbar';

export function Workspace({ initial_notice = null }: { initial_notice?: string | null }) {
  const { t } = useLanguage();
  const article_id = useWorkspaceStore((state) => state.article_id);
  const title = useWorkspaceStore((state) => state.title);
  const content = useWorkspaceStore((state) => state.content);
  const saved_at = useWorkspaceStore((state) => state.saved_at);
  const is_saving = useWorkspaceStore((state) => state.is_saving);
  const save_error = useWorkspaceStore((state) => state.save_error);
  const set_article = useWorkspaceStore((state) => state.set_article);
  const set_title = useWorkspaceStore((state) => state.set_title);
  const set_content = useWorkspaceStore((state) => state.set_content);
  const [status_message, set_status_message] = useState<string | null>(
    initial_notice ? t('errors.sharedLink') : null,
  );
  const [is_exporting, set_exporting] = useState(false);
  const [slash_trigger, set_slash_trigger] = useState(DEFAULT_SLASH_TRIGGER);
  const [is_assets_collapsed, set_assets_collapsed] = useState(false);
  const preview_ref = useRef<HTMLElement>(null);
  const editor_ref = useRef<MarkdownEditorHandle>(null);

  const retry_save = useAutosave(article_id, title, content);

  const word_count = count_words(content);
  const word_count_label = t(
    word_count === 1 ? 'editor.wordCountOne' : 'editor.wordCountOther',
    { count: word_count },
  );

  async function handle_new_article() {
    set_status_message(null);

    try {
      const article = await create_article({ title: t('toolbar.untitledArticle') });
      set_article(article);
      set_status_message(t('status.newArticleCreated'));
    } catch {
      set_status_message(t('status.newArticleFailed'));
    }
  }

  async function handle_share() {
    set_status_message(null);

    try {
      const url = build_share_url(content);

      if (is_share_url_too_long(url)) {
        set_status_message(t('status.shareTooLong'));
        return;
      }

      await write_clipboard_text(url);
      set_status_message(t('status.shareCopied'));
    } catch (cause) {
      set_status_message(
        cause instanceof ClipboardError
          ? t('errors.clipboard')
          : t('status.shareFailed'),
      );
    }
  }

  async function handle_export() {
    if (!preview_ref.current) {
      return;
    }

    set_status_message(null);
    set_exporting(true);

    try {
      const result = await export_element_to_pdf(
        preview_ref.current,
        to_pdf_filename(title),
      );
      const page_label = result.pageCount === 1 ? 'status.pdfExportedOne' : 'status.pdfExportedOther';
      set_status_message(t(page_label, { count: result.pageCount }));
    } catch {
      set_status_message(t('status.pdfFailed'));
    } finally {
      set_exporting(false);
    }
  }

  function handle_insert_asset(asset: Asset) {
    editor_ref.current?.insert_text(create_asset_markdown(asset));
  }

  function toggle_assets_panel() {
    set_assets_collapsed((collapsed) => !collapsed);
  }

  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <Toolbar
        title={title}
        on_title_change={set_title}
        is_saving={is_saving}
        saved_at={saved_at}
        save_error={save_error}
        on_new_article={handle_new_article}
        on_share={handle_share}
        on_export={handle_export}
        is_exporting={is_exporting}
        on_retry_save={retry_save}
        status_message={status_message}
      />

      <main
        className={`mx-auto grid max-w-[1600px] gap-4 p-4 ${
          is_assets_collapsed
            ? 'lg:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)]'
            : 'lg:grid-cols-[17.5rem_minmax(0,1fr)_minmax(0,1fr)]'
        }`}
      >
        <div className="min-h-0 min-w-0 lg:h-[calc(100dvh-7.5rem)]">
          <AssetManager
            on_insert={handle_insert_asset}
            is_collapsed={is_assets_collapsed}
            on_toggle_collapsed={toggle_assets_panel}
          />
        </div>

        <section className="flex h-[70vh] min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface lg:h-[calc(100dvh-7.5rem)]">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
            <h2 className="title-3 text-ink">{t('editor.title')}</h2>
            <div className="flex items-center gap-3">
              <span className="caption-4 text-ink-subtle">{word_count_label}</span>
              <SlashTriggerButton
                trigger={slash_trigger}
                on_trigger_change={set_slash_trigger}
              />
            </div>
          </div>
          <div className="min-h-0 flex-1">
            <MarkdownEditor
              ref={editor_ref}
              value={content}
              on_change={set_content}
              slash_trigger={slash_trigger}
            />
          </div>
        </section>

        <div className="h-[70vh] min-h-0 min-w-0 lg:h-[calc(100dvh-7.5rem)]">
          <DocumentPreview content={content} preview_ref={preview_ref} />
        </div>
      </main>

      <ArticlesButton />
      <HelpButton />
      <MarkdownFileDropZone on_status={set_status_message} />
    </div>
  );
}
