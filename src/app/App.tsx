import { useEffect, useState } from 'react';
import { Workspace } from '../components/workspace/Workspace';
import { create_article, list_articles } from '../db/articles';
import { list_assets } from '../db/assets';
import { useLanguage } from '../hooks/useLanguage';
import { get_language, translate } from '../services/i18n.service';
import { read_shared_markdown_safely } from '../services/url-sharing.service';
import { useWorkspaceStore } from '../store/workspace-store';
import type { Article } from '../types/article';
import type { Asset } from '../types/asset';
import { get_sample_markdown } from './sample-markdown';

interface LoadedWorkspace {
  article: Article;
  assets: Asset[];
  notice: string | null;
}

let workspace_load: Promise<LoadedWorkspace> | null = null;

function clear_url_fragment() {
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${window.location.search}`,
  );
}

function load_workspace() {
  workspace_load ??= (async () => {
    const language = get_language();
    const shared = read_shared_markdown_safely(window.location.hash);
    let article: Article;

    if (shared.content !== null) {
      article = await create_article({
        title: translate(language, 'app.sharedArticleTitle'),
        content: shared.content,
      });
      clear_url_fragment();
    } else {
      const articles = await list_articles();
      article =
        articles[0] ??
        (await create_article({
          title: translate(language, 'app.firstArticleTitle'),
          content: get_sample_markdown(language),
        }));
    }

    if (shared.error) {
      clear_url_fragment();
    }

    const assets = await list_assets();
    return { article, assets, notice: shared.error };
  })();

  return workspace_load;
}

export function App() {
  const { t } = useLanguage();
  const article_id = useWorkspaceStore((state) => state.article_id);
  const set_article = useWorkspaceStore((state) => state.set_article);
  const set_assets = useWorkspaceStore((state) => state.set_assets);
  const [notice, set_notice] = useState<string | null>(null);
  const [error, set_error] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    load_workspace()
      .then(({ article, assets, notice: load_notice }) => {
        if (cancelled) {
          return;
        }

        set_article(article);
        set_assets(assets);
        set_notice(load_notice);
      })
      .catch(() => {
        if (cancelled) {
          return;
        }

        set_error(t('errors.workspaceLoad'));
      });

    return () => {
      cancelled = true;
    };
  }, [set_article, set_assets, t]);

  if (error) {
    return <ErrorScreen message={error} />;
  }

  if (!article_id) {
    return <LoadingScreen />;
  }

  return <Workspace initial_notice={notice} />;
}

export function LoadingScreen() {
  const { t } = useLanguage();

  return (
    <div
      className="flex min-h-dvh flex-col bg-canvas text-ink md:h-dvh md:overflow-hidden"
      aria-busy="true"
      aria-label={t('app.loadingWorkspace')}
    >
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3">
          <div className="h-7 w-40 animate-pulse bg-surface-muted" />
          <div className="hidden gap-2 md:flex">
            <div className="h-9 w-24 animate-pulse bg-surface-muted" />
            <div className="h-9 w-24 animate-pulse bg-surface-muted" />
            <div className="h-9 w-24 animate-pulse bg-surface-muted" />
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1600px] min-h-0 flex-1 px-4 lg:grid-cols-[3.5rem_minmax(0,1.15fr)_minmax(0,1fr)]">
        <aside className="hidden min-h-0 flex-col items-center gap-3 border-r border-line py-3 lg:flex">
          <div className="size-8 animate-pulse bg-surface-muted" />
          <div className="h-16 w-4 animate-pulse bg-surface-muted" />
        </aside>

        <section className="flex min-h-0 flex-col border-x border-line bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <div className="h-5 w-20 animate-pulse bg-surface-muted" />
            <div className="h-5 w-16 animate-pulse bg-surface-muted" />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="h-6 w-2/3 animate-pulse bg-surface-muted" />
            <div className="h-4 w-full animate-pulse bg-surface-muted" />
            <div className="h-4 w-5/6 animate-pulse bg-surface-muted" />
            <div className="h-4 w-4/5 animate-pulse bg-surface-muted" />
          </div>
        </section>

        <section className="hidden min-h-0 overflow-hidden border-l border-line bg-canvas p-6 lg:block">
          <div className="mx-auto max-w-[68ch] bg-surface px-8 py-8 shadow-sm">
            <div className="h-8 w-3/4 animate-pulse bg-surface-muted" />
            <div className="mt-6 h-4 w-full animate-pulse bg-surface-muted" />
            <div className="mt-3 h-4 w-5/6 animate-pulse bg-surface-muted" />
            <div className="mt-3 h-4 w-2/3 animate-pulse bg-surface-muted" />
          </div>
        </section>
      </main>

      <footer className="shrink-0 border-t border-line bg-surface">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-2">
          <div className="h-4 w-48 animate-pulse bg-surface-muted" />
          <div className="h-4 w-32 animate-pulse bg-surface-muted" />
        </div>
      </footer>
    </div>
  );
}

export function ErrorScreen({ message }: { message?: string }) {
  const { t } = useLanguage();

  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-4">
      <div
        role="alert"
        className="w-full max-w-lg border border-line bg-surface p-8"
      >
        <p className="caption-4 uppercase tracking-widest text-ink-subtle">
          {t('errors.workspaceCaption')}
        </p>
        <h1 className="heading-4 mt-3 text-ink">{t('errors.workspaceTitle')}</h1>
        <p className="body-3 mt-3 text-ink-muted">
          {message ?? t('errors.workspaceLoad')}
        </p>
        <button
          type="button"
          className="button-base button-primary mt-6"
          onClick={() => window.location.reload()}
        >
          {t('errors.reloadWorkspace')}
        </button>
      </div>
    </main>
  );
}
