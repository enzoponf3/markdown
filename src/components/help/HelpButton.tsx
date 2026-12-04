import { useEffect, useRef } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { HELP_SECTIONS, type HelpPreviewKind } from './help-entries';

function HelpPreview({ kind }: { kind: HelpPreviewKind }) {
  const { t } = useLanguage();

  switch (kind) {
    case 'heading-1':
      return (
        <span className="block text-2xl font-semibold tracking-tight text-ink">
          {t('help.preview.heading1')}
        </span>
      );
    case 'heading-2':
      return (
        <span className="block text-xl font-semibold tracking-tight text-ink">
          {t('help.preview.heading2')}
        </span>
      );
    case 'bold':
      return <strong className="font-semibold">{t('help.preview.bold')}</strong>;
    case 'italic':
      return <em className="italic">{t('help.preview.italic')}</em>;
    case 'inline-code':
      return (
        <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-sm text-ink">
          {t('help.preview.inlineCode')}
        </code>
      );
    case 'link':
      return (
        <span className="underline underline-offset-2">{t('help.preview.link')}</span>
      );
    case 'bullet-list':
      return (
        <ul className="list-disc pl-5">
          <li>{t('help.preview.bulletItem')}</li>
          <li>{t('help.preview.anotherItem')}</li>
        </ul>
      );
    case 'numbered-list':
      return (
        <ol className="list-decimal pl-5">
          <li>{t('help.preview.firstItem')}</li>
          <li>{t('help.preview.secondItem')}</li>
        </ol>
      );
    case 'task-list':
      return (
        <ul className="flex flex-col gap-1">
          <li className="flex items-center gap-2">
            <span className="inline-grid size-4 place-items-center rounded border border-line-strong" />
            {t('help.preview.todo')}
          </li>
          <li className="flex items-center gap-2">
            <span className="inline-grid size-4 place-items-center rounded border border-primary bg-primary text-[10px] leading-none text-on-primary">
              ✓
            </span>
            {t('help.preview.done')}
          </li>
        </ul>
      );
    case 'blockquote':
      return (
        <blockquote className="border-l-4 border-line-strong pl-3 text-ink-muted">
          {t('help.preview.quoted')}
        </blockquote>
      );
    case 'separator':
      return <hr className="border-line-strong" />;
    case 'code-block':
      return (
        <pre className="overflow-x-auto rounded-lg bg-code-surface p-3 text-left text-xs text-code-ink">
          <code>const answer = 42;</code>
        </pre>
      );
    case 'table':
      return (
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr>
              <th className="border border-line bg-surface-muted px-2 py-1 font-semibold">A</th>
              <th className="border border-line bg-surface-muted px-2 py-1 font-semibold">B</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-line px-2 py-1">1</td>
              <td className="border border-line px-2 py-1">2</td>
            </tr>
          </tbody>
        </table>
      );
    case 'image':
      return (
        <span className="inline-flex h-16 w-24 items-center justify-center rounded-lg border border-dashed border-line-strong bg-surface-muted text-xs text-ink-subtle">
          {t('help.preview.image')}
        </span>
      );
  }
}

export function HelpButton() {
  const { t } = useLanguage();
  const dialog_ref = useRef<HTMLDialogElement>(null);

  function open_help() {
    const dialog = dialog_ref.current;

    if (!dialog || dialog.open) {
      return;
    }

    const active = document.activeElement;

    if (active instanceof HTMLElement) {
      active.blur();
    }

    dialog.showModal();
  }

  useEffect(() => {
    const dialog = dialog_ref.current;

    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    function is_outside(event: PointerEvent, element: HTMLDialogElement) {
      const rect = element.getBoundingClientRect();

      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    }

    let pressed_outside = false;
    const handle_pointer_down = (event: PointerEvent) => {
      pressed_outside = is_outside(event, dialog);
    };
    const handle_pointer_up = (event: PointerEvent) => {
      if (pressed_outside && is_outside(event, dialog)) {
        dialog.close();
      }

      pressed_outside = false;
    };

    dialog.addEventListener('pointerdown', handle_pointer_down);
    dialog.addEventListener('pointerup', handle_pointer_up);

    return () => {
      dialog.removeEventListener('pointerdown', handle_pointer_down);
      dialog.removeEventListener('pointerup', handle_pointer_up);
    };
  }, []);

  return (
    <>
      <button
        type="button"
        className="fixed bottom-6 right-6 z-40 grid size-12 place-items-center rounded-full bg-primary text-on-primary shadow-lg transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98]"
        aria-haspopup="dialog"
        onClick={open_help}
      >
        <span aria-hidden="true" className="text-xl font-semibold">
          ?
        </span>
        <span className="sr-only">{t('help.open')}</span>
      </button>

      <dialog
        ref={dialog_ref}
        aria-labelledby="markdown-help-title"
        {...({ closedby: 'any' } as Record<string, string>)}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(44rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-ink shadow-2xl"
      >
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h1 id="markdown-help-title" className="title-2 text-ink">
                {t('help.title')}
              </h1>
              <p className="body-6 mt-1 text-ink-muted">
                {t('help.description')}
              </p>
            </div>
            <form method="dialog">
              <button type="submit" className="button-base button-ghost">
                <span aria-hidden="true" className="text-xl leading-none">
                  ×
                </span>
                <span className="sr-only">{t('help.close')}</span>
              </button>
            </form>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            <div className="flex flex-col gap-6">
              {HELP_SECTIONS.map((section) => (
                <section key={section.title_key}>
                  <h2 className="title-3 text-ink">{t(section.title_key)}</h2>
                  <ul className="mt-3 flex flex-col gap-2">
                    {section.entries.map((entry) => (
                      <li
                        key={entry.notation}
                        className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:items-center"
                      >
                        <div>
                          <p className="caption-4 uppercase tracking-widest text-ink-subtle">
                            {t(entry.label_key)}
                          </p>
                          <pre className="mt-1 overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs text-ink">
                            {entry.notation}
                          </pre>
                        </div>
                        <div aria-hidden="true" className="text-ink">
                          <HelpPreview kind={entry.preview} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>

          <footer className="flex justify-end border-t border-line px-6 py-3">
            <form method="dialog">
              <button type="submit" className="button-base button-primary">
                {t('help.gotIt')}
              </button>
            </form>
          </footer>
        </div>
      </dialog>
    </>
  );
}
