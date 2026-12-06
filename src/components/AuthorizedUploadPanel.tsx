import {useRef, useState, type ChangeEvent, type DragEvent} from 'react';
import type {InspectedMedia} from '../types/media';
import {uploadAuthorizedFile} from '../utils/mediaApi';

interface AuthorizedUploadPanelProps {
  title?: string;
  description?: string;
  onFileInspected: (media: InspectedMedia) => void;
}

export function AuthorizedUploadPanel({
  title = 'Authorized Media Upload & Converter',
  description = 'Upload your own video, audio, or image file to inspect real streams with FFprobe/Sharp, transcode MP4 resolutions, extract MP3/M4A/WAV audio (no duration limits), or convert image formats.',
  onFileInspected,
}: AuthorizedUploadPanelProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError(null);
    setUploadProgress(0);
    try {
      const inspected = await uploadAuthorizedFile(file, (pct) => setUploadProgress(pct));
      setUploadProgress(null);
      onFileInspected(inspected);
    } catch (err) {
      setUploadProgress(null);
      setError(err instanceof Error ? err.message : 'Unable to process the selected file.');
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void handleFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
      <div className="flex items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-1">
          <h3 className="font-title text-title-md text-on-surface">{title}</h3>
          <p className="text-body-sm text-on-surface-variant text-pretty">{description}</p>
        </div>
        <span className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            upload_file
          </span>
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`rounded-lg border-2 border-dashed p-gutter-lg text-center transition-colors duration-state-change ${
          isDragging
            ? 'border-primary bg-secondary-container/30'
            : 'border-outline-variant bg-surface-container-low/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,audio/*,image/*"
          onChange={handleFileChange}
          className="sr-only"
          aria-label="Upload authorized video, audio, or image file"
        />

        {uploadProgress !== null ? (
          <div className="flex flex-col items-center gap-gutter-sm">
            <span className="font-label text-label-lg text-on-surface tabular-nums">
              Uploading &amp; inspecting media... {uploadProgress}%
            </span>
            <div className="w-full max-w-xs h-2 rounded-full bg-surface-container-high overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-150"
                style={{width: `${uploadProgress}%`}}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-primary text-[28px]" aria-hidden="true">
              cloud_upload
            </span>
            <p className="text-body-sm text-on-surface-variant">
              Drag and drop a video, audio, or image file here, or select from your device (up to 500 MB, any duration).
            </p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                folder_open
              </span>
              <span>Choose Authorized File</span>
            </button>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-error/40 bg-error-container p-gutter-sm">
          <p className="text-body-sm text-on-error-container">{error}</p>
        </div>
      )}
    </div>
  );
}
