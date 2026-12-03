import { ExportPDFButton } from '../export/ExportPDFButton';
import { ShareLinkButton } from '../export/ShareLinkButton';

interface ToolbarProps {
  title: string;
  on_title_change: (title: string) => void;
  is_saving: boolean;
  saved_at: Date | null;
  save_error: string | null;
  on_new_article: () => void;
  on_share: () => void;
  on_export: () => void;
  is_exporting: boolean;
  on_retry_save: () => void;
  status_message: string | null;
}

export function Toolbar({
  title,
  on_title_change,
  is_saving,
  saved_at,
  save_error,
  on_new_article,
  on_share,
  on_export,
  is_exporting,
  on_retry_save,
  status_message,
}: ToolbarProps) {
  const saved_label = saved_at
    ? `Saved at ${saved_at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
    : 'Ready';
  const save_label = is_saving ? 'Saving' : saved_label;

  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-lg bg-neutral-900 text-sm font-semibold text-white"
          >
            M
          </span>
          <span className="title-3 text-neutral-900">Markdown</span>
        </div>

        <div className="order-3 w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
          <label className="sr-only" htmlFor="article-title">
            Article title
          </label>
          <input
            id="article-title"
            value={title}
            onChange={(event) => on_title_change(event.target.value)}
            className="w-full rounded-lg border border-transparent bg-transparent px-2 py-2 text-lg font-medium text-neutral-900 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 focus-visible:border-neutral-300 focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            placeholder="Untitled article"
          />
        </div>

        {save_error ? (
          <div className="flex items-center gap-2">
            <p className="caption-2 text-red-700" role="alert">
              {save_error}
            </p>
            <button
              type="button"
              className="button-base button-secondary"
              onClick={on_retry_save}
            >
              Retry save
            </button>
          </div>
        ) : (
          <p className="caption-2 text-neutral-500" role="status">
            {save_label}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="button-base button-ghost" onClick={on_new_article}>
            New article
          </button>
          <ShareLinkButton on_share={on_share} />
          <ExportPDFButton on_export={on_export} is_exporting={is_exporting} />
        </div>
      </div>

      {status_message ? (
        <div className="mx-auto max-w-[1600px] px-4 pb-3">
          <p className="caption-2 rounded-lg bg-neutral-100 px-3 py-2 text-neutral-700" role="status">
            {status_message}
          </p>
        </div>
      ) : null}
    </header>
  );
}
