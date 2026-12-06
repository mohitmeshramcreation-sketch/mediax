import {useEffect, useMemo, useState} from 'react';
import type {
  InspectedMedia,
  MediaJobStatus,
  MediaStreamOption,
  StreamCategory,
} from '../types/media';
import {enqueueJobAndPoll, triggerDownloadUrl} from '../utils/mediaApi';
import {AuthorizedUploadPanel} from './AuthorizedUploadPanel';
import {UniversalUrlBar} from './UniversalUrlBar';

interface DownloadResultsViewProps {
  media: InspectedMedia;
  autoStartStream?: MediaStreamOption | null;
  onMediaUpdated: (media: InspectedMedia) => void;
  onBackHome: () => void;
}

const TAB_LABELS: Record<StreamCategory, string> = {
  'video-audio': 'Video + Audio',
  'video-only': 'Video Only',
  'audio-only': 'Audio Only',
  image: 'Images & Formats',
};

export function DownloadResultsView({
  media,
  autoStartStream = null,
  onMediaUpdated,
  onBackHome,
}: DownloadResultsViewProps) {
  const availableCategories = useMemo(() => {
    const order: StreamCategory[] = ['video-audio', 'video-only', 'audio-only', 'image'];
    return order.filter((cat) => media.streams.some((s) => s.category === cat));
  }, [media.streams]);

  const [activeTab, setActiveTab] = useState<StreamCategory>(availableCategories[0] || 'video-audio');
  const [jobStatus, setJobStatus] = useState<MediaJobStatus | null>(null);
  const [jobError, setJobError] = useState<string | null>(null);
  const [activeStreamId, setActiveStreamId] = useState<string | null>(null);
  const [thumbFailed, setThumbFailed] = useState(false);

  useEffect(() => {
    setActiveTab(availableCategories[0] || 'video-audio');
    setThumbFailed(false);
    setJobError(null);
    setJobStatus(null);
    setActiveStreamId(null);
  }, [media, availableCategories]);

  useEffect(() => {
    if (autoStartStream) {
      void handleProcessAndDownload(autoStartStream);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStartStream]);

  const handleProcessAndDownload = async (stream: MediaStreamOption) => {
    setJobError(null);
    setActiveStreamId(stream.id);
    setJobStatus({
      jobId: 'pending',
      state: 'queued',
      progress: 0,
      statusMessage: `Preparing ${stream.label}...`,
    });

    try {
      const completed = await enqueueJobAndPoll(
        {
          title: media.title,
          durationSeconds: media.durationSeconds,
          stream,
        },
        (status) => setJobStatus(status)
      );

      if (completed.downloadUrl) {
        triggerDownloadUrl(completed.downloadUrl);
        setJobStatus({
          ...completed,
          statusMessage: `Download completed: ${completed.filename || stream.label}`,
        });
      }
    } catch (err) {
      setJobStatus(null);
      setJobError(err instanceof Error ? err.message : 'Media processing failed. Please try again.');
    } finally {
      setActiveStreamId(null);
    }
  };

  const recommendedStream = media.recommended
    ? media.streams.find((s) => s.id === media.recommended?.streamId) || media.streams[0]
    : media.streams[0];

  const activeStreams = media.streams.filter((s) => s.category === activeTab);

  return (
    <main className="flex-1">
      {/* TOP UNIVERSAL URL BAR */}
      <section className="py-gutter-lg bg-surface-container-low border-b border-outline-variant/60">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-md">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-primary-container transition-colors duration-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span>Back to Home</span>
            </button>
            <span className="font-label text-label-sm text-on-surface-variant">
              Download Everything. One Place.
            </span>
          </div>

          <UniversalUrlBar
            inputId="results-media-url"
            initialValue={media.sourceIsLocalUpload ? '' : media.url}
            autoNavigateOnSuccess
            compact
            onInspected={(nextMedia) => onMediaUpdated(nextMedia)}
          />
        </div>
      </section>

      {/* MAIN DOWNLOAD RESULTS WORKSPACE */}
      <section className="py-section-sm lg:py-16 bg-surface">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* LEFT COLUMN: MEDIA PREVIEW, TITLE, DURATION, DETECTED PLATFORM, ORIGINAL QUALITY */}
          <aside className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <article className="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden">
              <div className="relative aspect-video bg-surface-container-high">
                {media.thumbnailUrl && !thumbFailed ? (
                  <img
                    src={media.thumbnailUrl}
                    alt={`Preview frame of ${media.title}`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setThumbFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-secondary-container via-surface-container-low to-surface-container-high flex flex-col items-center justify-center gap-2 p-6 text-center">
                    <span className="material-symbols-outlined text-primary text-[40px]" aria-hidden="true">
                      {media.platformBadgeIcon}
                    </span>
                    <span className="font-label text-label-md text-on-surface-variant line-clamp-2">
                      {media.title}
                    </span>
                  </div>
                )}

                <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-inverse-surface/90 text-inverse-on-surface">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {media.platformBadgeIcon}
                  </span>
                  <span className="font-label text-label-sm">{media.platformName}</span>
                </div>
                <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded bg-inverse-surface/90 text-inverse-on-surface">
                  <span className="font-mono text-mono-sm tabular-nums">{media.duration}</span>
                </div>
              </div>

              <div className="p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-label text-label-sm ${
                      media.directDownloadPermitted
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-secondary-container text-on-secondary-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {media.directDownloadPermitted ? 'verified' : 'info'}
                    </span>
                    <span>
                      {media.directDownloadPermitted ? 'Public Media Verified' : 'Authorized Metadata'}
                    </span>
                  </span>
                  <span className="font-label text-label-sm text-on-surface-variant">
                    {media.availabilitySummary}
                  </span>
                </div>

                <h1 className="font-headline text-headline-md text-on-surface text-balance">
                  {media.title}
                </h1>

                {media.author && (
                  <p className="text-body-sm text-on-surface-variant">
                    Creator: <span className="font-label text-on-surface">{media.author}</span>
                  </p>
                )}

                <div className="grid grid-cols-2 gap-gutter-sm pt-gutter-sm border-t border-outline-variant/60">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      Detected Platform
                    </span>
                    <span className="font-label text-label-lg text-on-surface">
                      {media.platformName}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {media.mediaType === 'image' || media.mediaType === 'carousel'
                        ? 'Resolution / Count'
                        : 'Duration'}
                    </span>
                    <span className="font-mono text-mono-md text-on-surface tabular-nums">
                      {media.duration}
                    </span>
                  </div>
                </div>
              </div>
            </article>

            {/* Recommended Original Quality Card (Only when genuinely available) */}
            {media.directDownloadPermitted && media.recommended && recommendedStream && (
              <div className="rounded-xl border border-primary/40 bg-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-primary">Recommended</span>
                    <h2 className="font-title text-title-md text-on-surface">
                      {media.recommended.title}
                    </h2>
                    <p className="text-body-sm text-on-surface-variant">
                      {media.recommended.subtitle}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                      hd
                    </span>
                  </span>
                </div>
                <button
                  type="button"
                  disabled={activeStreamId !== null}
                  onClick={() => void handleProcessAndDownload(recommendedStream)}
                  className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change cursor-pointer disabled:opacity-75"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    download
                  </span>
                  <span>Download Original Quality</span>
                </button>
              </div>
            )}
          </aside>

          {/* RIGHT COLUMN: AVAILABLE DOWNLOAD OPTIONS OR POLICY ALTERNATIVE */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
                Available Download Options
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Only genuinely available, authorized streams returned by the source are listed below.
              </p>
            </div>

            {/* Live Background Processing & Download Banner */}
            {jobStatus && (
              <div
                aria-live="polite"
                className="rounded-lg border border-success/40 bg-success-container p-gutter-md flex flex-col gap-gutter-sm"
              >
                <div className="flex items-center justify-between gap-gutter-md">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span
                      className={`material-symbols-outlined text-on-success-container text-[20px] ${
                        jobStatus.state === 'processing' || jobStatus.state === 'queued'
                          ? 'animate-spin'
                          : ''
                      }`}
                      aria-hidden="true"
                    >
                      {jobStatus.state === 'completed' ? 'download_done' : 'progress_activity'}
                    </span>
                    <p className="font-label text-label-md text-on-success-container truncate">
                      {jobStatus.statusMessage}
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-on-success-container tabular-nums shrink-0">
                    {jobStatus.progress}%
                  </span>
                </div>

                <div className="w-full h-1.5 rounded-full bg-on-success-container/15 overflow-hidden">
                  <div
                    className="h-full bg-success transition-all duration-200"
                    style={{width: `${jobStatus.progress}%`}}
                  />
                </div>

                {jobStatus.state === 'completed' && jobStatus.downloadUrl && (
                  <div className="flex items-center justify-between gap-gutter-sm pt-1">
                    <span className="text-body-sm text-on-success-container">
                      File ready in temporary storage (auto-deleted after 15 min).
                    </span>
                    <a
                      href={jobStatus.downloadUrl}
                      download
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-success text-on-success font-label text-label-md hover:opacity-90 shrink-0"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        download
                      </span>
                      <span>Save File</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {jobError && (
              <div role="alert" className="rounded-lg border border-error/40 bg-error-container p-gutter-md">
                <div className="flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-on-error-container text-[20px]" aria-hidden="true">
                    error
                  </span>
                  <p className="text-body-sm text-on-error-container">{jobError}</p>
                </div>
              </div>
            )}

            {media.directDownloadPermitted && availableCategories.length > 0 ? (
              <>
                {/* Format Category Tabs */}
                {availableCategories.length > 1 && (
                  <div
                    role="tablist"
                    aria-label="Download format categories"
                    className="grid gap-gutter-xs p-1.5 rounded-lg bg-surface-container-low border border-outline-variant"
                    style={{
                      gridTemplateColumns: `repeat(${availableCategories.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {availableCategories.map((cat) => {
                      const selected = activeTab === cat;
                      return (
                        <button
                          key={cat}
                          role="tab"
                          type="button"
                          aria-selected={selected}
                          onClick={() => setActiveTab(cat)}
                          className={`px-gutter-sm py-2.5 rounded font-label text-label-md transition-colors duration-state-change cursor-pointer whitespace-nowrap ${
                            selected
                              ? 'bg-surface-container-lowest text-primary border border-outline-variant/80'
                              : 'text-on-surface-variant hover:text-on-surface border border-transparent'
                          }`}
                        >
                          <span>{TAB_LABELS[cat]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Multi-Image Carousel Preview (when images array has items) */}
                {activeTab === 'image' && media.images.length > 1 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
                    {media.images.map((img) => (
                      <div
                        key={img.id}
                        className="rounded-lg border border-outline-variant bg-surface-container-lowest overflow-hidden flex flex-col"
                      >
                        <div className="aspect-square bg-surface-container-high">
                          <img
                            src={img.sourceUrl}
                            alt={img.label}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2 flex items-center justify-between gap-1">
                          <span className="font-label text-label-sm text-on-surface truncate">
                            {img.label}
                          </span>
                          <span className="font-mono text-label-sm text-on-surface-variant shrink-0">
                            {img.sizeDisplay}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Stream Rows */}
                <div className="rounded-xl border border-outline-variant bg-surface-container-lowest divide-y divide-outline-variant/60">
                  {activeStreams.map((stream) => {
                    const isProcessingThis = activeStreamId === stream.id;
                    return (
                      <div
                        key={stream.id}
                        className="p-gutter-md sm:px-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                      >
                        <div className="flex items-center gap-gutter-md">
                          <span
                            className={`w-10 h-10 rounded inline-flex items-center justify-center shrink-0 ${
                              stream.badge
                                ? 'bg-secondary-container text-on-secondary-container'
                                : 'bg-surface-container-low text-primary'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                              {stream.icon}
                            </span>
                          </span>
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-gutter-sm">
                              <span className="font-title text-title-md text-on-surface">
                                {stream.label}
                              </span>
                              {stream.badge && (
                                <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm">
                                  {stream.badge}
                                </span>
                              )}
                            </div>
                            <span className="text-body-sm text-on-surface-variant">
                              {stream.sublabel}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-gutter-md">
                          <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                            {stream.sizeDisplay}
                          </span>
                          <button
                            type="button"
                            disabled={activeStreamId !== null}
                            onClick={() => void handleProcessAndDownload(stream)}
                            className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-state-change cursor-pointer disabled:opacity-70"
                          >
                            <span
                              className={`material-symbols-outlined text-[18px] ${
                                isProcessingThis ? 'animate-spin' : ''
                              }`}
                              aria-hidden="true"
                            >
                              {isProcessingThis ? 'progress_activity' : 'download'}
                            </span>
                            <span>{isProcessingThis ? 'Processing' : 'Download'}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              /* Verified Thumbnail Downloads + Policy Explanation + Authorized Local File Processing */
              <div className="flex flex-col gap-gutter-lg">
                {media.thumbnailStreams && media.thumbnailStreams.length > 0 && (
                  <div className="rounded-xl border border-outline-variant bg-surface-container-lowest overflow-hidden">
                    <div className="px-gutter-lg py-gutter-md bg-surface-container-low border-b border-outline-variant/60 flex items-center justify-between gap-gutter-sm">
                      <div className="flex flex-col gap-0.5">
                        <h3 className="font-title text-title-md text-on-surface">
                          Verified Thumbnail &amp; Cover Downloads
                        </h3>
                        <p className="text-body-sm text-on-surface-variant">
                          Public cover image returned by {media.platformName} — export with Sharp in your preferred format.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap shrink-0">
                        Ready Now
                      </span>
                    </div>
                    <div className="divide-y divide-outline-variant/60">
                      {media.thumbnailStreams.map((stream) => {
                        const isProcessingThis = activeStreamId === stream.id;
                        return (
                          <div
                            key={stream.id}
                            className="p-gutter-md sm:px-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md"
                          >
                            <div className="flex items-center gap-gutter-md">
                              <span className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                                  {stream.icon}
                                </span>
                              </span>
                              <div className="flex flex-col gap-0.5">
                                <span className="font-title text-title-md text-on-surface">
                                  {stream.label}
                                </span>
                                <span className="text-body-sm text-on-surface-variant">
                                  {stream.sublabel}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center justify-between sm:justify-end gap-gutter-md">
                              <span className="font-mono text-mono-md text-on-surface-variant tabular-nums">
                                {stream.sizeDisplay}
                              </span>
                              <button
                                type="button"
                                disabled={activeStreamId !== null}
                                onClick={() => void handleProcessAndDownload(stream)}
                                className="inline-flex items-center gap-1.5 px-gutter-md py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors duration-state-change cursor-pointer disabled:opacity-70"
                              >
                                <span
                                  className={`material-symbols-outlined text-[18px] ${
                                    isProcessingThis ? 'animate-spin' : ''
                                  }`}
                                  aria-hidden="true"
                                >
                                  {isProcessingThis ? 'progress_activity' : 'download'}
                                </span>
                                <span>{isProcessingThis ? 'Processing' : 'Download'}</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="rounded-xl border border-outline-variant bg-surface-container-low p-gutter-lg flex flex-col gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-8 h-8 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        policy
                      </span>
                    </span>
                    <h3 className="font-title text-title-md text-on-surface">
                      Direct Stream Extraction Not Permitted
                    </h3>
                  </div>
                  <p className="text-body-sm text-on-surface-variant text-pretty">
                    {media.policyExplanation ||
                      'Direct downloading from this platform is restricted by platform policies or requires official API credentials.'}
                  </p>
                  {media.requiredEnvVar && (
                    <p className="font-mono text-mono-sm text-on-surface-variant">
                      Server configuration: {media.requiredEnvVar}
                    </p>
                  )}
                </div>

                <AuthorizedUploadPanel
                  title="Authorized Alternative: Upload Your Original File"
                  description="If you own or have rights to this video, audio, or image file, upload it here to unlock dynamic MP4 resolution downloads, silent Video Only tracks, MP3/M4A/WAV audio extraction (128–320 kbps), or Sharp image conversions."
                  onFileInspected={onMediaUpdated}
                />

                <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
                  <div className="flex flex-col gap-0.5">
                    <h3 className="font-title text-title-md text-on-surface">
                      Output Qualities &amp; Formats Available After Authorized Upload
                    </h3>
                    <p className="text-body-sm text-on-surface-variant">
                      MediaX probes your file with FFprobe and Sharp and dynamically displays only resolutions and bitrates genuinely supported by your source:
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                    <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant/50 flex flex-col gap-1">
                      <span className="font-label text-label-md text-primary">Video + Audio (MP4)</span>
                      <span className="text-body-sm text-on-surface-variant">
                        Original quality + 144p, 240p, 360p, 480p, 720p HD, 1080p, 1440p, 4K, 8K (bounded by source height)
                      </span>
                    </div>
                    <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant/50 flex flex-col gap-1">
                      <span className="font-label text-label-md text-primary">Video Only (MP4)</span>
                      <span className="text-body-sm text-on-surface-variant">
                        Silent H.264 / original video stream with audio track stripped
                      </span>
                    </div>
                    <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant/50 flex flex-col gap-1">
                      <span className="font-label text-label-md text-primary">Audio Only (MP3, M4A, WAV)</span>
                      <span className="text-body-sm text-on-surface-variant">
                        MP3 (128–320 kbps), M4A AAC (128–256 kbps), and uncompressed 16-bit PCM WAV
                      </span>
                    </div>
                    <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant/50 flex flex-col gap-1">
                      <span className="font-label text-label-md text-primary">Image Formats (Sharp)</span>
                      <span className="text-body-sm text-on-surface-variant">
                        Original resolution JPG, Lossless PNG, WebP Optimized, and 1280px Web JPG
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
