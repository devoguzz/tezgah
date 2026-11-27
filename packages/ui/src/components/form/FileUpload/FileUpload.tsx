import React, { useState } from 'react';
import { Upload, X } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { FormField } from '../FormField';

export interface UploadedPreviewFile {
  name: string;
  sizeBytes: number;
  previewUrl?: string;
}

export interface FileUploadProps {
  id?: string;
  label: string;
  helpText?: string;
  error?: string;
  accept?: string;
  defaultFiles?: UploadedPreviewFile[];
  onFilesChange?: (files: UploadedPreviewFile[]) => void;
}

export function FileUpload({
  id,
  label,
  helpText = 'PNG, JPG veya WEBP (Maks. 5MB)',
  error,
  accept = 'image/*',
  defaultFiles = [],
  onFilesChange,
}: FileUploadProps): React.JSX.Element {
  const [files, setFiles] = useState<UploadedPreviewFile[]>(defaultFiles);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileList = (fileList: FileList | null): void => {
    if (!fileList || fileList.length === 0) return;
    const mapped: UploadedPreviewFile[] = Array.from(fileList).map((f) => ({
      name: f.name,
      sizeBytes: f.size,
      previewUrl:
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(f)
          : undefined,
    }));
    const next = [...files, ...mapped];
    setFiles(next);
    onFilesChange?.(next);
  };

  const removeFile = (name: string): void => {
    const next = files.filter((f) => f.name !== name);
    setFiles(next);
    onFilesChange?.(next);
  };

  return (
    <FormField id={id} label={label} helpText={helpText} error={error}>
      {(controlProps) => (
        <div className="flex flex-col gap-[var(--tz-space-3)]">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              handleFileList(e.dataTransfer.files);
            }}
            className={cn(
              'flex flex-col items-center justify-center p-[var(--tz-space-6)] border border-dashed rounded-[var(--tz-radius-default)]',
              'transition-colors duration-[var(--tz-duration-fast)] text-center',
              isDragging
                ? 'border-[var(--tz-accent-8)] bg-[var(--tz-accent-1)]'
                : 'border-[var(--tz-border-strong)] bg-[var(--tz-bg-surface-subtle)]',
            )}
          >
            <Upload
              className="w-[var(--tz-space-5)] h-[var(--tz-space-5)] text-[var(--tz-text-secondary)] mb-[var(--tz-space-2)]"
              strokeWidth={1.5}
            />
            <label
              htmlFor={controlProps.id}
              className="tz-text-sm font-[var(--tz-weight-medium)] text-[var(--tz-accent-10)] hover:underline cursor-pointer"
            >
              Ürün görseli seçin veya buraya sürükleyin
              <input
                type="file"
                accept={accept}
                multiple
                onChange={(e) => handleFileList(e.target.files)}
                className="sr-only"
                {...controlProps}
              />
            </label>
          </div>

          {files.length > 0 && (
            <ul
              className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--tz-space-2)]"
              aria-label="Yüklenen dosyalar"
            >
              {files.map((file) => (
                <li
                  key={file.name}
                  className="flex items-center justify-between gap-[var(--tz-space-2)] p-[var(--tz-space-2)] border border-[var(--tz-border-default)] rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]"
                >
                  <div className="flex items-center gap-[var(--tz-space-2)] min-w-0">
                    {file.previewUrl ? (
                      <img
                        src={file.previewUrl}
                        alt={file.name}
                        className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] object-cover rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-subtle)]"
                      />
                    ) : (
                      <div className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-neutral-3)] flex items-center justify-center tz-text-xs font-[var(--tz-font-mono)] text-[var(--tz-text-secondary)]">
                        IMG
                      </div>
                    )}
                    <div className="flex flex-col min-w-0">
                      <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] truncate">
                        {file.name}
                      </span>
                      <span className="tz-text-xs text-[var(--tz-text-muted)] font-[var(--tz-font-mono)]">
                        {Math.max(1, Math.round(file.sizeBytes / 1024))} KB
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`${file.name} görselini kaldır`}
                    onClick={() => removeFile(file.name)}
                    className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-critical-text)] rounded-[var(--tz-radius-sm)] cursor-pointer"
                  >
                    <X className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]" strokeWidth={1.5} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </FormField>
  );
}
