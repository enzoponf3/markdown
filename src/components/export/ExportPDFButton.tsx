import { useLanguage } from '../../hooks/useLanguage';

interface ExportPDFButtonProps {
  on_export: () => void;
  is_exporting: boolean;
}

export function ExportPDFButton({ on_export, is_exporting }: ExportPDFButtonProps) {
  const { t } = useLanguage();

  return (
    <button
      type="button"
      className="button-base button-secondary rounded-none"
      onClick={on_export}
      disabled={is_exporting}
    >
      {is_exporting ? t('toolbar.exporting') : t('toolbar.exportPdf')}
    </button>
  );
}
