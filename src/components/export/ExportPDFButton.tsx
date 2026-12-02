interface ExportPDFButtonProps {
  on_export: () => void;
  is_exporting: boolean;
}

export function ExportPDFButton({ on_export, is_exporting }: ExportPDFButtonProps) {
  return (
    <button
      type="button"
      className="button-base button-primary"
      onClick={on_export}
      disabled={is_exporting}
    >
      {is_exporting ? 'Exporting' : 'Export PDF'}
    </button>
  );
}
