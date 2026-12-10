import { useLanguage } from '../../hooks/useLanguage';
import type { TranslationKey } from '../../services/i18n.service';

interface StatusBarProps {
  is_saving: boolean;
  saved_at: Date | null;
  word_count: number;
  article_count: number;
  asset_count: number;
}

function plural_key(
  one: TranslationKey,
  other: TranslationKey,
  count: number,
): TranslationKey {
  return count === 1 ? one : other;
}

export function StatusBar({
  is_saving,
  saved_at,
  word_count,
  article_count,
  asset_count,
}: StatusBarProps) {
  const { language, t } = useLanguage();
  const saved_label = saved_at
    ? t('toolbar.savedAt', {
      time: saved_at.toLocaleTimeString(language, {
        hour: '2-digit',
        minute: '2-digit',
      }),
    })
    : t('toolbar.ready');
  const save_label = is_saving ? t('toolbar.saving') : saved_label;

  return (
    <footer className="shrink-0 border-t border-line bg-surface max-md:pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-[11px] text-ink-subtle">
        <p role="status">{save_label}</p>
        <span aria-hidden="true">·</span>
        <p>
          {t(plural_key('editor.wordCountOne', 'editor.wordCountOther', word_count), {
            count: word_count,
          })}
        </p>
        <span aria-hidden="true">·</span>
        <p>
          {t(
            plural_key('statusBar.articlesOne', 'statusBar.articlesOther', article_count),
            { count: article_count },
          )}
        </p>
        <span aria-hidden="true">·</span>
        <p>
          {t(plural_key('assets.countOne', 'assets.countOther', asset_count), {
            count: asset_count,
          })}
        </p>
        <p className="ml-auto">{t('statusBar.storage')}</p>
      </div>
    </footer>
  );
}
