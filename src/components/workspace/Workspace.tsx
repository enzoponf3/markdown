import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { create_article, list_articles } from '../../db/articles';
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
import { DocumentPreview } from '../preview/DocumentPreview';
import { AssetsSheet } from './AssetsSheet';
import { MarkdownFileDropZone } from './MarkdownFileDropZone';
import { MobileDock } from './MobileDock';
import { StatusBar } from './StatusBar';
import { Toolbar } from './Toolbar';

export function Workspace({ initial_notice = null }: { initial_notice?: string | null }) {
  const { t } = useLanguage();
  const article_id = useWorkspaceStore((state) => state.article_id);
  const title = useWorkspaceStore((state) => state.title);
  const content = useWorkspaceStore((state) => state.content);
  const assets = useWorkspaceStore((state) => state.assets);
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
  const [is_assets_collapsed, set_assets_collapsed] = useState(
    () => useWorkspaceStore.getState().assets.length === 0,
  );
  const [article_count, set_article_count] = useState(1);
  const [tablet_view, set_tablet_view] = useState<'write' | 'preview'>('write');
  const [is_assets_sheet_open, set_assets_sheet_open] = useState(false);
  const preview_ref = useRef<HTMLElement>(null);
  const editor_ref = useRef<MarkdownEditorHandle>(null);

  const retry_save = useAutosave(article_id, title, content);

  useEffect(() => {
    let cancelled = false;

    list_articles()
      .then((articles) => {
        if (!cancelled) {
          set_article_count(articles.length);
        }
      })
      .catch(() => {
        // The status bar keeps the last known count if the list cannot be read.
      });

    return () => {
      cancelled = true;
    };
  }, [article_id]);

  const word_count = count_words(content);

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
    set_assets_sheet_open(false);
  }

  function toggle_assets_panel() {
    set_assets_collapsed((collapsed) => !collapsed);
  }

  function handle_tab_keydown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }

    event.preventDefault();
    const next = tablet_view === 'write' ? 'preview' : 'write';
    set_tablet_view(next);
    document.getElementById(`${next}-tab`)?.focus();
  }

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink max-md:pb-40 md:h-dvh md:overflow-hidden">
      <Toolbar
        title={title}
        on_title_change={set_title}
        save_error={save_error}
        on_new_article={handle_new_article}
        on_share={handle_share}
        on_export={handle_export}
        is_exporting={is_exporting}
        on_retry_save={retry_save}
        status_message={status_message}
      />

      <main
        className={`mx-auto grid w-full max-w-[1600px] min-h-0 flex-1 px-4 md:grid-rows-[auto_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)] ${is_assets_collapsed
          ? 'lg:grid-cols-[3.5rem_minmax(0,1.15fr)_minmax(0,1fr)]'
          : 'lg:grid-cols-[17.5rem_minmax(0,1.15fr)_minmax(0,1fr)]'
          }`}
      >
        <div className="hidden min-h-0 min-w-0 md:block">
          <AssetManager
            on_insert={handle_insert_asset}
            is_collapsed={is_assets_collapsed}
            on_toggle_collapsed={toggle_assets_panel}
          />
        </div>

        <section className="contents md:flex md:min-h-0 md:flex-col md:overflow-hidden md:border md:border-line md:bg-surface lg:contents">
          <div
            role="tablist"
            aria-label={t('workspace.view')}
            className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-3 lg:hidden"
            onKeyDown={handle_tab_keydown}
          >
            <button
              id="write-tab"
              type="button"
              role="tab"
              aria-selected={tablet_view === 'write'}
              aria-controls="write-panel"
              tabIndex={tablet_view === 'write' ? 0 : -1}
              className={`button-base rounded-none ${tablet_view === 'write' ? 'bg-surface-muted text-ink' : 'button-ghost'
                }`}
              onClick={() => set_tablet_view('write')}
            >
              {t('workspace.write')}
            </button>
            <button
              id="preview-tab"
              type="button"
              role="tab"
              aria-selected={tablet_view === 'preview'}
              aria-controls="preview-panel"
              tabIndex={tablet_view === 'preview' ? 0 : -1}
              className={`button-base rounded-none ${tablet_view === 'preview' ? 'bg-surface-muted text-ink' : 'button-ghost'
                }`}
              onClick={() => set_tablet_view('preview')}
            >
              {t('workspace.preview')}
            </button>
          </div>

          <div
            id="write-panel"
            role="tabpanel"
            aria-labelledby="write-tab"
            className={`min-w-0 bg-transparent ${tablet_view === 'write' ? 'block' : 'hidden'
              } md:min-h-0 md:flex-1 md:flex-col ${tablet_view === 'write' ? 'md:flex' : 'md:hidden'
              } lg:block`}
          >
            <section className="flex min-w-0 flex-col overflow-hidden border-line max-md:h-auto max-md:min-h-[60vh] max-md:overflow-visible md:h-full md:min-h-0 md:max-lg:rounded-none md:max-lg:border-0 lg:h-full">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <h2 className="title-3 text-ink">{t('editor.title')}</h2>
                <SlashTriggerButton
                  trigger={slash_trigger}
                  on_trigger_change={set_slash_trigger}
                />
              </div>
              <div className="min-h-0 flex-1 max-md:flex-none">
                <MarkdownEditor
                  ref={editor_ref}
                  value={content}
                  on_change={set_content}
                  slash_trigger={slash_trigger}
                />
              </div>
            </section>
          </div>

          <div
            id="preview-panel"
            role="tabpanel"
            aria-labelledby="preview-tab"
            className={`min-w-0 ${tablet_view === 'preview' ? 'block' : 'hidden'
              } md:min-h-0 md:flex-1 md:flex-col ${tablet_view === 'preview' ? 'md:flex' : 'md:hidden'
              } lg:block`}
          >
            <DocumentPreview
              content={content}
              preview_ref={preview_ref}
              className="md:max-lg:rounded-none md:max-lg:border-l-0"
            />
          </div>
        </section>
      </main >

      <AssetsSheet
        is_open={is_assets_sheet_open}
        on_close={() => set_assets_sheet_open(false)}
        on_insert={handle_insert_asset}
      />

      <div className="max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:flex max-md:flex-col">
        <MobileDock
          save_error={save_error}
          on_new_article={handle_new_article}
          on_share={handle_share}
          on_export={handle_export}
          is_exporting={is_exporting}
          on_retry_save={retry_save}
          on_open_assets={() => set_assets_sheet_open(true)}
        />

        <StatusBar
          is_saving={is_saving}
          saved_at={saved_at}
          word_count={word_count}
          article_count={article_count}
          asset_count={assets.length}
        />
      </div>

      <MarkdownFileDropZone on_status={set_status_message} />
    </div >
  );
}
