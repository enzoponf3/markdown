import { useDropzone } from 'react-dropzone';
import { useLanguage } from '../../hooks/useLanguage';
import { MAX_ASSET_SIZE_BYTES } from '../../services/asset.service';

interface AssetUploaderProps {
  on_files: (files: File[]) => void;
  is_uploading: boolean;
}

export function AssetUploader({ on_files, is_uploading }: AssetUploaderProps) {
  const { t } = useLanguage();
  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/webp': ['.webp'],
      'image/svg+xml': ['.svg'],
    },
    maxSize: MAX_ASSET_SIZE_BYTES,
    multiple: true,
    disabled: is_uploading,
    onDropAccepted: on_files,
  });

  const rejection = fileRejections[0]?.errors[0];
  const rejection_message = rejection
    ? rejection.code === 'file-too-large'
      ? t('errors.assetTooLarge')
      : rejection.code === 'file-invalid-type'
        ? t('errors.assetInvalidType')
        : rejection.message
    : null;

  return (
    <div>
      <div
        {...getRootProps({ role: 'button', 'aria-label': t('assets.uploadLabel') })}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 py-6 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDragActive
            ? 'border-primary bg-surface-muted'
            : 'border-line-strong bg-surface-muted hover:border-primary'
        }`}
      >
        <input {...getInputProps()} />
        <p className="title-4 text-ink">
          {is_uploading ? t('assets.uploading') : t('assets.dropHere')}
        </p>
        <p className="caption-2 text-ink-subtle">{t('assets.uploadHint')}</p>
      </div>
      {rejection_message ? (
        <p className="caption-2 mt-2 text-danger" role="alert">
          {rejection_message}
        </p>
      ) : null}
    </div>
  );
}
