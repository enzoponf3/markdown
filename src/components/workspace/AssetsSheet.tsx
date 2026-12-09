import { useEffect, useRef } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import type { Asset } from '../../types/asset';
import { AssetManager } from '../assets/AssetManager';
import { CloseIcon } from '../icons';

interface AssetsSheetProps {
  is_open: boolean;
  on_close: () => void;
  on_insert: (asset: Asset) => void;
}

export function AssetsSheet({ is_open, on_close, on_insert }: AssetsSheetProps) {
  const { t } = useLanguage();
  const dialog_ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialog_ref.current;

    if (!dialog) {
      return;
    }

    if (is_open && !dialog.open) {
      dialog.showModal();
    } else if (!is_open && dialog.open) {
      dialog.close();
    }
  }, [is_open]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 48rem)');
    const handle_change = () => {
      if (media.matches && is_open) {
        on_close();
      }
    };

    media.addEventListener('change', handle_change);

    return () => {
      media.removeEventListener('change', handle_change);
    };
  }, [is_open, on_close]);

  return (
    <dialog
      ref={dialog_ref}
      aria-labelledby="assets-sheet-title"
      onCancel={(event) => {
        event.preventDefault();
        on_close();
      }}
      onClose={() => {
        if (is_open) {
          on_close();
        }
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 h-[80dvh] max-h-[80dvh] w-full max-w-none rounded-none border border-line bg-surface p-0 text-ink shadow-2xl md:hidden"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 id="assets-sheet-title" className="title-3 text-ink">
            {t('assets.title')}
          </h2>
          <button
            type="button"
            className="button-base button-ghost size-11 p-0"
            aria-label={t('assets.closeSheet')}
            onClick={on_close}
          >
            <CloseIcon />
          </button>
        </header>

        <div className="min-h-0 flex-1">
          <AssetManager
            variant="sheet"
            on_insert={on_insert}
            is_collapsed={false}
            on_toggle_collapsed={on_close}
          />
        </div>
      </div>
    </dialog>
  );
}
