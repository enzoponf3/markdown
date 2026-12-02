import { useEffect, useState } from 'react';
import { Workspace } from '../components/workspace/Workspace';
import { create_article, list_articles } from '../db/articles';
import { list_assets } from '../db/assets';
import { read_shared_markdown } from '../services/url-sharing.service';
import { useWorkspaceStore } from '../store/workspace-store';
import type { Article } from '../types/article';
import type { Asset } from '../types/asset';
import { SAMPLE_MARKDOWN } from './sample-markdown';

let workspace_load: Promise<{ article: Article; assets: Asset[] }> | null = null;

function load_workspace() {
  workspace_load ??= (async () => {
    const shared_content = read_shared_markdown(window.location.hash);
    let article: Article;

    if (shared_content !== null) {
      article = await create_article({
        title: 'Shared article',
        content: shared_content,
      });
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    } else {
      const articles = await list_articles();
      article =
        articles[0] ??
        (await create_article({ title: 'First article', content: SAMPLE_MARKDOWN }));
    }

    const assets = await list_assets();
    return { article, assets };
  })();

  return workspace_load;
}

export function App() {
  const article_id = useWorkspaceStore((state) => state.article_id);
  const set_article = useWorkspaceStore((state) => state.set_article);
  const set_assets = useWorkspaceStore((state) => state.set_assets);
  const [error, set_error] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    load_workspace()
      .then(({ article, assets }) => {
        if (cancelled) {
          return;
        }

        set_article(article);
        set_assets(assets);
      })
      .catch((cause: unknown) => {
        if (cancelled) {
          return;
        }

        set_error(
          cause instanceof Error ? cause.message : 'The workspace could not be loaded.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [set_article, set_assets]);

  if (error) {
    return <ErrorScreen message={error} />;
  }

  if (!article_id) {
    return <LoadingScreen />;
  }

  return <Workspace />;
}

function LoadingScreen() {
  return (
    <main
      className="min-h-dvh bg-neutral-100 p-4"
      aria-busy="true"
      aria-label="Loading workspace"
    >
      <div className="mx-auto grid max-w-[1600px] gap-4 lg:grid-cols-[17.5rem_minmax(0,1fr)_minmax(0,1fr)]">
        {['assets', 'editor', 'preview'].map((panel) => (
          <div
            key={panel}
            className="h-[60vh] animate-pulse rounded-2xl border border-neutral-200 bg-white"
          />
        ))}
      </div>
    </main>
  );
}

function ErrorScreen({ message }: { message: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-neutral-100 px-4">
      <div className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-8">
        <p className="caption-4 uppercase tracking-widest text-neutral-500">Workspace error</p>
        <h1 className="heading-4 mt-3 text-neutral-900">The workspace could not be loaded</h1>
        <p className="body-3 mt-3 text-neutral-600">{message}</p>
        <button
          type="button"
          className="button-base button-primary mt-6"
          onClick={() => window.location.reload()}
        >
          Reload workspace
        </button>
      </div>
    </main>
  );
}
