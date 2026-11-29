import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Star, Upload, X } from 'lucide-react';
import { cn } from '../../../utils/intl';
import { Badge } from '../../core/Badge';
import { FormField } from '../FormField';

export interface UploadedPreviewFile {
  id?: string;
  name: string;
  sizeBytes: number;
  previewUrl?: string;
  isPrimary?: boolean;
}

export interface FileUploadProps {
  id?: string;
  label: string;
  helpText?: string;
  error?: string;
  accept?: string;
  files?: UploadedPreviewFile[];
  defaultFiles?: UploadedPreviewFile[];
  onFilesChange?: (files: UploadedPreviewFile[]) => void;
  dropzoneLabel?: string;
  listAriaLabel?: string;
  primaryBadgeLabel?: string;
  setPrimaryLabel?: (name: string) => string;
  moveUpLabel?: (name: string) => string;
  moveDownLabel?: (name: string) => string;
  removeLabel?: (name: string) => string;
}

function normalizePrimary(items: UploadedPreviewFile[]): UploadedPreviewFile[] {
  if (items.length === 0) return [];
  const hasPrimary = items.some((f) => f.isPrimary);
  return items.map((f, idx) => ({
    ...f,
    isPrimary: hasPrimary ? Boolean(f.isPrimary) : idx === 0,
  }));
}

export function FileUpload({
  id,
  label,
  helpText = 'PNG, JPG veya WEBP (Maks. 5MB)',
  error,
  accept = 'image/*',
  files: controlledFiles,
  defaultFiles = [],
  onFilesChange,
  dropzoneLabel = 'Ürün görseli seçin veya buraya sürükleyin',
  listAriaLabel = 'Yüklenen dosyalar',
  primaryBadgeLabel = 'Ana Görsel',
  setPrimaryLabel = (name) => `${name} görselini ana görsel yap`,
  moveUpLabel = (name) => `${name} görselini yukarı taşı`,
  moveDownLabel = (name) => `${name} görselini aşağı taşı`,
  removeLabel = (name) => `${name} görselini kaldır`,
}: FileUploadProps): React.JSX.Element {
  const [internalFiles, setInternalFiles] = useState<UploadedPreviewFile[]>(() =>
    normalizePrimary(defaultFiles),
  );
  const [isDragging, setIsDragging] = useState(false);

  const files = controlledFiles !== undefined ? normalizePrimary(controlledFiles) : internalFiles;

  const commitFiles = (nextRaw: UploadedPreviewFile[]): void => {
    const next = normalizePrimary(nextRaw);
    setInternalFiles(next);
    onFilesChange?.(next);
  };

  const handleFileList = (fileList: FileList | null): void => {
    if (!fileList || fileList.length === 0) return;
    const mapped: UploadedPreviewFile[] = Array.from(fileList).map((f, idx) => ({
      id: `img-${Date.now()}-${idx}-${f.name}`,
      name: f.name,
      sizeBytes: f.size,
      previewUrl:
        typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
          ? URL.createObjectURL(f)
          : `blob:mock-${encodeURIComponent(f.name)}`,
      isPrimary: false,
    }));
    commitFiles([...files, ...mapped]);
  };

  const removeFile = (targetIdx: number): void => {
    const next = files.filter((_, idx) => idx !== targetIdx);
    commitFiles(next);
  };

  const moveFile = (fromIdx: number, delta: -1 | 1): void => {
    const toIdx = fromIdx + delta;
    if (toIdx < 0 || toIdx >= files.length) return;
    const next = [...files];
    const current = next[fromIdx];
    const swapWith = next[toIdx];
    if (!current || !swapWith) return;
    next[fromIdx] = swapWith;
    next[toIdx] = current;
    commitFiles(next);
  };

  const markPrimary = (targetIdx: number): void => {
    const next = files.map((f, idx) => ({
      ...f,
      isPrimary: idx === targetIdx,
    }));
    commitFiles(next);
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
              {dropzoneLabel}
              <input
                type="file"
                accept={accept}
                multiple
                onChange={(e) => {
                  handleFileList(e.target.files);
                  e.target.value = '';
                }}
                className="sr-only"
                {...controlProps}
              />
            </label>
          </div>

          {files.length > 0 && (
            <ul
              className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--tz-space-2)]"
              aria-label={listAriaLabel}
            >
              {files.map((file, idx) => (
                <li
                  key={file.id ?? `${file.name}-${idx}`}
                  className={cn(
                    'flex items-center justify-between gap-[var(--tz-space-2)] p-[var(--tz-space-2)] border rounded-[var(--tz-radius-default)] bg-[var(--tz-bg-surface)]',
                    file.isPrimary
                      ? 'border-[var(--tz-accent-8)]'
                      : 'border-[var(--tz-border-default)]',
                  )}
                >
                  <div className="flex items-center gap-[var(--tz-space-2)] min-w-0">
                    {file.previewUrl && !file.previewUrl.startsWith('blob:mock-') ? (
                      <img
                        src={file.previewUrl}
                        alt={file.name}
                        className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] object-cover rounded-[var(--tz-radius-sm)] border border-[var(--tz-border-subtle)] shrink-0"
                      />
                    ) : (
                      <div className="w-[var(--tz-space-10)] h-[var(--tz-space-10)] rounded-[var(--tz-radius-sm)] bg-[var(--tz-neutral-3)] flex items-center justify-center tz-text-xs font-mono text-[var(--tz-text-secondary)] shrink-0">
                        IMG
                      </div>
                    )}
                    <div className="flex flex-col gap-[var(--tz-space-0-5)] min-w-0">
                      <div className="flex items-center gap-[var(--tz-space-1)] min-w-0">
                        <span className="tz-text-xs font-[var(--tz-weight-medium)] text-[var(--tz-text-primary)] truncate">
                          {file.name}
                        </span>
                        {file.isPrimary && (
                          <Badge tone="accent" dot={false}>
                            {primaryBadgeLabel}
                          </Badge>
                        )}
                      </div>
                      <span className="tz-text-xs text-[var(--tz-text-muted)] font-mono">
                        {Math.max(1, Math.round(file.sizeBytes / 1024))} KB
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-[var(--tz-space-0-5)] shrink-0">
                    {!file.isPrimary && (
                      <button
                        type="button"
                        aria-label={setPrimaryLabel(file.name)}
                        onClick={() => markPrimary(idx)}
                        className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-accent-10)] rounded-[var(--tz-radius-sm)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                      >
                        <Star
                          className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                          strokeWidth={1.5}
                        />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={moveUpLabel(file.name)}
                      onClick={() => moveFile(idx, -1)}
                      className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-text-primary)] disabled:opacity-40 disabled:pointer-events-none rounded-[var(--tz-radius-sm)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                    >
                      <ArrowUp
                        className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                        strokeWidth={1.5}
                      />
                    </button>
                    <button
                      type="button"
                      disabled={idx === files.length - 1}
                      aria-label={moveDownLabel(file.name)}
                      onClick={() => moveFile(idx, 1)}
                      className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-text-primary)] disabled:opacity-40 disabled:pointer-events-none rounded-[var(--tz-radius-sm)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                    >
                      <ArrowDown
                        className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                        strokeWidth={1.5}
                      />
                    </button>
                    <button
                      type="button"
                      aria-label={removeLabel(file.name)}
                      onClick={() => removeFile(idx)}
                      className="p-[var(--tz-space-1)] text-[var(--tz-text-muted)] hover:text-[var(--tz-critical-text)] rounded-[var(--tz-radius-sm)] cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--tz-border-focus)]"
                    >
                      <X
                        className="w-[var(--tz-space-4)] h-[var(--tz-space-4)]"
                        strokeWidth={1.5}
                      />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </FormField>
  );
}
