import {useEffect, useRef, useState, type FormEvent} from 'react';
import type {InspectedMedia, InspectionErrorCode, MediaStreamOption} from '../types/media';
import {inspectMediaUrl, InspectionError, isValidHttpUrl} from '../utils/mediaApi';

interface UniversalUrlBarProps {
  initialValue?: string;
  autoNavigateOnSuccess?: boolean;
  compact?: boolean;
  onInspected?: (media: InspectedMedia, autoDownloadStream?: MediaStreamOption) => void;
  inputId?: string;
}

type ProcessingStage =
  | 'idle'
  | 'validating'
  | 'detecting'
  | 'retrieving'
  | 'preparing'
  | 'ready'
  | 'error';

const STAGE_COPY: Record<'validating' | 'detecting' | 'retrieving' | 'preparing', {title: string; subtitle: string}> = {
  validating: {
    title: 'Validating URL...',
    subtitle: 'Checking link structure and verifying public HTTPS access.',
  },
  detecting: {
    title: 'Detecting platform...',
    subtitle: 'Matching domain against supported platform integrations and direct media hosts.',
  },
  retrieving: {
    title: 'Retrieving media information...',
    subtitle: 'Contacting authorized APIs and probing available media metadata.',
  },
  preparing: {
    title: 'Preparing available formats...',
    subtitle: 'Organizing verified resolutions, audio bitrates, and image options.',
  },
};

function getErrorHeading(code: InspectionErrorCode): string {
  switch (code) {
    case 'INVALID_URL':
      return 'Invalid URL';
    case 'UNSUPPORTED_PLATFORM':
      return 'Unsupported platform';
    case 'PRIVATE_OR_RESTRICTED':
      return 'Private or restricted content';
    case 'SERVER_ERROR':
      return 'Temporary server error';
    default:
      return 'Processing failed';
  }
}

export function UniversalUrlBar({
  initialValue = '',
  autoNavigateOnSuccess = false,
  compact = false,
  onInspected,
  inputId = 'universal-media-url',
}: UniversalUrlBarProps) {
  const [urlInput, setUrlInput] = useState(initialValue);
  const [stage, setStage] = useState<ProcessingStage>('idle');
  const [errorCode, setErrorCode] = useState<InspectionErrorCode>('INVALID_URL');
  const [errorMessage, setErrorMessage] = useState('');
  const [inspected, setInspected] = useState<InspectedMedia | null>(null);
  const [clipboardFeedback, setClipboardFeedback] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUrlInput(initialValue);
  }, [initialValue]);

  const isBusy =
    stage === 'validating' ||
    stage === 'detecting' ||
    stage === 'retrieving' ||
    stage === 'preparing';

  const handleClear = () => {
    setUrlInput('');
    setStage('idle');
    setInspected(null);
    setErrorMessage('');
    setClipboardFeedback(null);
    inputRef.current?.focus();
  };

  const handlePaste = async () => {
    setClipboardFeedback(null);
    try {
      if (navigator.clipboard && navigator.clipboard.readText) {
        const text = (await navigator.clipboard.readText())?.trim();
        if (text) {
          setUrlInput(text);
          if (stage === 'error') setStage('idle');
          inputRef.current?.focus();
          return;
        }
      }
      setClipboardFeedback('Clipboard is empty. Copy a link and paste it into the field.');
    } catch {
      setClipboardFeedback('Browser clipboard access was blocked. Press Ctrl+V or Cmd+V inside the field.');
    }
    inputRef.current?.focus();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setClipboardFeedback(null);
    const val = urlInput.trim();

    setStage('validating');
    setInspected(null);

    if (!val) {
      setErrorCode('INVALID_URL');
      setErrorMessage('Please paste a media link before clicking Download.');
      setStage('error');
      inputRef.current?.focus();
      return;
    }

    if (!isValidHttpUrl(val)) {
      setErrorCode('INVALID_URL');
      setErrorMessage('That link does not look like a valid public URL. Include https:// and try again.');
      setStage('error');
      inputRef.current?.focus();
      return;
    }

    setStage('detecting');
    await new Promise((r) => setTimeout(r, 150));
    setStage('retrieving');

    try {
      const result = await inspectMediaUrl(val);
      setStage('preparing');
      await new Promise((r) => setTimeout(r, 120));
      setInspected(result);
      setStage('ready');

      if (autoNavigateOnSuccess && onInspected) {
        onInspected(result);
      }
    } catch (err) {
      if (err instanceof InspectionError) {
        setErrorCode(err.code);
        setErrorMessage(err.message);
      } else {
        setErrorCode('SERVER_ERROR');
        setErrorMessage('A temporary server error occurred. Please try again in a moment.');
      }
      setStage('error');
    }
  };

  const quickStreams = inspected?.directDownloadPermitted
    ? inspected.streams.slice(0, 3)
    : [];

  return (
    <div className="w-full flex flex-col gap-gutter-md">
      <form
        noValidate
        onSubmit={handleSubmit}
        className="w-full rounded-xl bg-surface-container-lowest border border-outline-variant p-2 sm:p-2.5 shadow-sm focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 transition-colors duration-state-change"
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
          <div className="relative flex-1 flex flex-col sm:flex-row sm:items-center min-w-0 gap-gutter-xs sm:gap-0">
            <div className="relative flex-1 flex items-center min-w-0">
              <span
                className="material-symbols-outlined absolute left-3 text-outline text-[20px] pointer-events-none"
                aria-hidden="true"
              >
                link
              </span>
              <label htmlFor={inputId} className="sr-only">
                Universal media URL input
              </label>
              <input
                ref={inputRef}
                id={inputId}
                type="url"
                inputMode="url"
                autoComplete="off"
                aria-invalid={stage === 'error' ? 'true' : undefined}
                value={urlInput}
                onChange={(e) => {
                  const next = e.target.value;
                  setUrlInput(next);
                  setClipboardFeedback(null);
                  if (next.trim().length === 0) {
                    setStage('idle');
                    setInspected(null);
                  } else if (stage === 'error') {
                    setStage('idle');
                  }
                }}
                placeholder="Paste your video, image or media link here..."
                className={`w-full border-0 bg-transparent pl-10 pr-3 ${
                  compact ? 'py-2.5' : 'py-3'
                } font-mono text-mono-md text-on-surface placeholder:font-body placeholder:text-body-sm sm:placeholder:text-body-md placeholder:text-outline focus:ring-0 focus:outline-none`}
              />
            </div>

            <div className="flex items-center justify-end gap-1.5 px-1 sm:px-1.5 pb-1 sm:pb-0 shrink-0">
              {urlInput.trim().length > 0 && (
                <button
                  type="button"
                  aria-label="Clear link"
                  onClick={handleClear}
                  className="inline-flex items-center justify-center px-2.5 py-1.5 rounded border border-transparent text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface font-label text-label-md transition-colors duration-state-change cursor-pointer"
                >
                  <span>Clear</span>
                </button>
              )}
              <button
                type="button"
                onClick={handlePaste}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-surface-container-low text-on-surface border border-outline-variant hover:bg-surface-container hover:border-outline font-label text-label-md transition-colors duration-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  content_paste
                </span>
                <span>Paste</span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className={`inline-flex items-center justify-center gap-gutter-sm px-gutter-xl ${
              compact ? 'py-3' : 'py-3.5'
            } rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.99] transition-colors duration-state-change shrink-0 disabled:opacity-75 cursor-pointer`}
          >
            <span
              className={`material-symbols-outlined text-[20px] ${isBusy ? 'animate-spin' : ''}`}
              aria-hidden="true"
            >
              {isBusy ? 'progress_activity' : 'download'}
            </span>
            <span>{isBusy ? 'Analyzing...' : 'Download'}</span>
          </button>
        </div>
      </form>

      {clipboardFeedback && (
        <p className="text-body-sm text-on-surface-variant text-left">{clipboardFeedback}</p>
      )}

      {/* Status Region */}
      <div aria-live="polite" className="flex flex-col gap-gutter-sm">
        {isBusy && (
          <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-md text-left">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px] animate-spin" aria-hidden="true">
                  progress_activity
                </span>
              </span>
              <div className="flex flex-col">
                <p className="font-label text-label-lg text-on-surface">
                  {STAGE_COPY[stage].title}
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  {STAGE_COPY[stage].subtitle}
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === 'error' && (
          <div role="alert" className="rounded-lg border border-error/40 bg-error-container p-gutter-md text-left">
            <div className="flex items-start gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-error text-on-error inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  error
                </span>
              </span>
              <div className="flex flex-col">
                <p className="font-label text-label-lg text-on-error-container">
                  {getErrorHeading(errorCode)}
                </p>
                <p className="text-body-sm text-on-error-container text-pretty">
                  {errorMessage}
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === 'ready' && inspected && !autoNavigateOnSuccess && (
          <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-md text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md pb-gutter-sm border-b border-outline-variant/60">
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span className="w-8 h-8 rounded bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check_circle
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="font-label text-label-lg text-on-surface truncate">
                    Detected: {inspected.detectedLabel} — {inspected.title}
                  </p>
                  <p className="font-mono text-mono-sm text-on-surface-variant truncate max-w-md">
                    {inspected.url}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-gutter-sm self-start sm:self-auto shrink-0">
                <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                  {inspected.directDownloadPermitted ? 'Ready to download' : 'Metadata ready'}
                </span>
                {onInspected && (
                  <button
                    type="button"
                    onClick={() => onInspected(inspected)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-state-change cursor-pointer"
                  >
                    <span>View details</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </button>
                )}
              </div>
            </div>

            {quickStreams.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm pt-gutter-sm">
                {quickStreams.map((stream) => (
                  <button
                    key={stream.id}
                    type="button"
                    onClick={() => onInspected?.(inspected, stream)}
                    className="flex items-center justify-between px-gutter-md py-2.5 rounded border border-outline-variant bg-surface hover:border-primary hover:bg-surface-container-low transition-colors duration-state-change text-left cursor-pointer"
                  >
                    <span className="font-label text-label-md text-on-surface truncate">
                      {stream.label}
                    </span>
                    <span className="material-symbols-outlined text-primary text-[18px] shrink-0" aria-hidden="true">
                      {stream.category === 'audio-only' ? 'audiotrack' : 'download'}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-body-sm text-on-surface-variant pt-gutter-sm">
                {inspected.policyExplanation}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
