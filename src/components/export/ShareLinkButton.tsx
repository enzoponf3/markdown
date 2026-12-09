import { useLanguage } from '../../hooks/useLanguage';

interface ShareLinkButtonProps {
  on_share: () => void;
  disabled?: boolean;
}

export function ShareLinkButton({ on_share, disabled = false }: ShareLinkButtonProps) {
  const { t } = useLanguage();

  return (
    <button type="button" className="button-base button-primary rounded-none" onClick={on_share} disabled={disabled}>
      {t('toolbar.shareLink')}
    </button>
  );
}
