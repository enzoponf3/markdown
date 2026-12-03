import { useDropzone } from 'react-dropzone';
import { MAX_ASSET_SIZE_BYTES } from '../../services/asset.service';

interface AssetUploaderProps {
  on_files: (files: File[]) => void;
  is_uploading: boolean;
}

export function AssetUploader({ on_files, is_uploading }: AssetUploaderProps) {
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

  const rejection = fileRejections[0]?.errors[0]?.message;

  return (
    <div>
      <div
        {...getRootProps({ role: 'button', 'aria-label': 'Upload images' })}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-4 py-6 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDragActive
            ? 'border-primary bg-surface-muted'
            : 'border-line-strong bg-surface-muted hover:border-primary'
        }`}
      >
        <input {...getInputProps()} />
        <p className="title-4 text-ink">
          {is_uploading ? 'Uploading images' : 'Drop images here'}
        </p>
        <p className="caption-2 text-ink-subtle">PNG, JPG, WebP, or SVG up to 20 MB</p>
      </div>
      {rejection ? (
        <p className="caption-2 mt-2 text-danger" role="alert">
          {rejection}
        </p>
      ) : null}
    </div>
  );
}
