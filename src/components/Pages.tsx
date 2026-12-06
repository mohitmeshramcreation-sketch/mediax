import {useEffect, useState, type FormEvent} from 'react';
import {findSeoForPath} from '../../shared/seoRegistry';
import type {InspectedMedia, MediaStreamOption, PlatformCapabilityInfo} from '../types/media';
import {fetchPlatformCapabilities, submitContactForm} from '../utils/mediaApi';
import {AuthorizedUploadPanel} from './AuthorizedUploadPanel';
import {Breadcrumbs} from './Breadcrumbs';
import type {AppRoute} from './Header';
import {PlatformGlyph} from './PlatformIcons';
import {UniversalUrlBar} from './UniversalUrlBar';

interface SharedPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenResults: (media: InspectedMedia, autoDownloadStream?: MediaStreamOption) => void;
}

function PageBanner({
  routePath,
  onNavigate,
  badge,
  title,
  subtitle,
  children,
}: {
  routePath?: AppRoute;
  onNavigate?: (route: AppRoute) => void;
  badge: string;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}) {
  const breadcrumbs = routePath ? findSeoForPath(routePath).meta.breadcrumbs : [];

  return (
    <section className="py-section-sm bg-surface-container-low border-b border-outline-variant/60">
      <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-md">
        {breadcrumbs.length > 1 && onNavigate && (
          <Breadcrumbs items={breadcrumbs} onNavigate={onNavigate} />
        )}
        <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-1 rounded-full bg-secondary-container text-on-secondary-container w-fit">
          <span className="font-label text-label-sm">{badge}</span>
        </div>
        <h1 className="font-headline text-headline-lg-mobile md:text-display-lg text-on-surface text-balance">
          {title}
        </h1>
        <p className="text-body-lg text-on-surface-variant max-w-3xl text-pretty">{subtitle}</p>
        {children && <div className="pt-gutter-sm max-w-3xl">{children}</div>}
      </div>
    </section>
  );
}

export function SupportedPlatformsPage({onNavigate, onOpenResults}: SharedPageProps) {
  const [platforms, setPlatforms] = useState<PlatformCapabilityInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlatformCapabilities()
      .then(setPlatforms)
      .catch(() => setPlatforms([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="flex-1">
      <PageBanner
        routePath="/supported-platforms"
        onNavigate={onNavigate}
        badge="11 Platforms + Direct Media"
        title="Supported Platforms"
        subtitle="Paste any public social link or direct media URL (.mp4, .mp3, .wav, .jpg, .png) into the universal input below. MediaX detects the source and uses authorized integrations only."
      >
        <UniversalUrlBar inputId="platforms-media-url" compact onInspected={onOpenResults} />
      </PageBanner>

      <section className="py-section-sm bg-surface">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-lg">
          {loading ? (
            <p className="text-body-md text-on-surface-variant">Loading live platform integration status...</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
              {platforms.map((p) => (
                <article
                  key={p.key}
                  className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="w-10 h-10 rounded bg-surface-container-low text-primary inline-flex items-center justify-center shrink-0">
                          <PlatformGlyph platformKey={p.key} />
                        </span>
                        <div>
                          <h2 className="font-headline text-headline-sm text-on-surface">{p.name}</h2>
                          <p className="font-label text-label-sm text-on-surface-variant">{p.subtitle}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full font-label text-label-sm whitespace-nowrap ${
                          p.integrationStatus === 'active-api'
                            ? 'bg-success-container text-on-success-container'
                            : 'bg-secondary-container text-on-secondary-container'
                        }`}
                      >
                        {p.statusLabel}
                      </span>
                    </div>

                    <p className="text-body-sm text-on-surface-variant text-pretty">{p.description}</p>
                    <p className="text-body-sm text-on-surface-variant/90 text-pretty">{p.policyNote}</p>
                  </div>

                  <div className="pt-gutter-sm border-t border-outline-variant/60 flex items-center justify-between gap-gutter-sm">
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {p.categories.join(' · ')}
                    </span>
                    {p.requiredEnvVar && (
                      <span className="font-mono text-label-sm text-primary truncate">
                        {p.requiredEnvVar}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="pt-gutter-md border-t border-outline-variant/60 flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Dedicated Downloader Pages</h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {[
                {label: 'Instagram Video Downloader', route: '/instagram-video-downloader' as AppRoute},
                {label: 'Instagram Reels Downloader', route: '/instagram-reels-downloader' as AppRoute},
                {label: 'Instagram Story Downloader', route: '/instagram-story-downloader' as AppRoute},
                {label: 'YouTube Shorts Downloader', route: '/youtube-shorts-downloader' as AppRoute},
                {label: 'Facebook Video Downloader', route: '/facebook-video-downloader' as AppRoute},
                {label: 'Twitter Video Downloader', route: '/twitter-video-downloader' as AppRoute},
              ].map((item) => (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.route);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-outline-variant bg-surface-container-lowest font-label text-label-md text-on-surface hover:border-primary hover:text-primary transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export function AvailableToolsPage({onNavigate, onOpenResults}: SharedPageProps) {
  return (
    <main className="flex-1">
      <PageBanner
        routePath="/tools"
        onNavigate={onNavigate}
        badge="4 Core Categories"
        title="Available Tools"
        subtitle="Social media downloads, multi-resolution video conversion, long-form audio extraction (MP3, M4A, WAV), and original-resolution image processing—powered by one universal bar plus authorized file processing."
      >
        <UniversalUrlBar inputId="tools-media-url" compact onInspected={onOpenResults} />
      </PageBanner>

      <section className="py-section-sm bg-surface border-b border-outline-variant/60">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {[
              {
                icon: 'share',
                title: 'A. Social Media Downloader',
                desc: 'Detects links from Instagram, YouTube, Facebook, TikTok, Pinterest, X (Twitter), Reddit, Vimeo, Dailymotion, Threads, and Snapchat through authorized public APIs and oEmbed integrations.',
                bullets: [
                  'Automatic single-bar platform detection',
                  'Reddit video + DASH audio FFmpeg merging',
                  'Multi-image gallery & carousel support',
                ],
              },
              {
                icon: 'movie',
                title: 'B. Video Downloader & Converter',
                desc: 'Dynamically probes real source resolutions via FFprobe—never fabricates unavailable resolutions—from 144p up to 4K (2160p) and 8K (4320p) when present in the source.',
                bullets: [
                  'Video + Audio combined MP4 exports',
                  'Video-only silent stream extraction',
                  'Original Source Quality remux without re-encoding',
                ],
              },
              {
                icon: 'music_note',
                title: 'C. Audio Downloader & Extractor',
                desc: 'Extract MP3, M4A, and lossless WAV audio from authorized video files or public audio links with background job progress and no arbitrary short-duration limits.',
                bullets: [
                  'MP3 & M4A bitrates: 128, 192, 256, 320 kbps',
                  'Studio uncompressed WAV (16-bit PCM)',
                  'Background FFmpeg processing for long videos',
                ],
              },
              {
                icon: 'image',
                title: 'D. Image Downloader & Processor',
                desc: 'Save single images or multi-image galleries in original resolution and convert between JPG, PNG, and WebP using Sharp.',
                bullets: [
                  'Original resolution preservation',
                  'Individual & carousel image inspection',
                  'Fast Sharp format conversion & resizing',
                ],
              },
            ].map((cat) => (
              <article
                key={cat.title}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <span className="w-11 h-11 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      {cat.icon}
                    </span>
                  </span>
                  <h2 className="font-headline text-headline-sm text-on-surface">{cat.title}</h2>
                </div>
                <p className="text-body-sm text-on-surface-variant text-pretty">{cat.desc}</p>
                <ul className="flex flex-col gap-1.5 text-body-sm text-on-surface pt-gutter-xs border-t border-outline-variant/50">
                  {cat.bullets.map((b) => (
                    <li key={b} className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary text-[16px]" aria-hidden="true">
                        check
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <AuthorizedUploadPanel onFileInspected={(media) => onOpenResults(media)} />

          <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-sm">
            <a
              href="/hd-video-downloader"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/hd-video-downloader');
              }}
              className="px-4 py-2 rounded-lg border border-outline-variant bg-surface-container-low font-label text-label-md text-on-surface hover:border-primary hover:text-primary transition-colors"
            >
              Open HD Video Downloader
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/blog');
              }}
              className="px-4 py-2 rounded-lg border border-outline-variant bg-surface-container-low font-label text-label-md text-on-surface hover:border-primary hover:text-primary transition-colors"
            >
              Read Workflow Guides &amp; Blog
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

export function HowItWorksPage({onNavigate, onOpenResults}: SharedPageProps) {
  return (
    <main className="flex-1">
      <PageBanner
        routePath="/how-it-works"
        onNavigate={onNavigate}
        badge="Step-by-Step Guide"
        title="How MediaX Works"
        subtitle="One universal input bar connects URL validation, authorized API lookup, FFprobe stream inspection, and FFmpeg/Sharp background processing."
      >
        <UniversalUrlBar inputId="how-media-url" compact onInspected={onOpenResults} />
      </PageBanner>

      <section className="py-section-sm bg-surface">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {[
            {
              step: 'Step 1',
              title: 'Validate & Protect Public URLs',
              desc: 'MediaX checks that your link uses public HTTP/HTTPS and belongs to a supported platform or direct media file.',
            },
            {
              step: 'Step 2',
              title: 'Inspect Through Authorized Sources',
              desc: 'Official platform APIs, oEmbed endpoints, FFprobe, and Sharp inspect only genuine resolutions, bitrates, and dimensions.',
            },
            {
              step: 'Step 3',
              title: 'Process in Background Queue',
              desc: 'Video merging, resolution scaling, audio extraction, and image conversion run asynchronously with live progress updates.',
            },
            {
              step: 'Step 4',
              title: 'Download & Auto-Cleanup',
              desc: 'Your file downloads directly to your device, and temporary workspace files are automatically deleted after expiry.',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <span className="font-label text-label-md px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container w-fit">
                {item.step}
              </span>
              <h2 className="font-title text-title-md text-on-surface">{item.title}</h2>
              <p className="text-body-sm text-on-surface-variant text-pretty">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export function FaqPage({onNavigate}: SharedPageProps) {
  const faqs = [
    {
      q: 'Why is there only one universal URL input bar across the whole site?',
      a: 'Instead of forcing you to pick separate downloaders for Instagram, YouTube, Reddit, or direct media files, MediaX automatically detects the platform and media type from one unified input.',
    },
    {
      q: 'Does MediaX fabricate 4K or 320 kbps options if the source file is lower quality?',
      a: 'No. MediaX probes actual stream metadata via FFprobe, Sharp, and official APIs so only resolutions and bitrates genuinely supported by the source appear.',
    },
    {
      q: 'How does long-duration audio extraction work?',
      a: 'MediaX imposes no artificial short-duration cutoffs. Audio extraction to MP3 (128–320 kbps), M4A, or WAV runs inside a background FFmpeg job queue with live percentage progress.',
    },
    {
      q: 'What if direct downloading from a platform like YouTube is restricted?',
      a: 'MediaX complies strictly with YouTube API policies and never bypasses DRM or access controls. When direct stream downloading is not permitted, MediaX shows verified metadata and lets you upload your own authorized video file for FFmpeg processing.',
    },
    {
      q: 'Is MediaX free with no registration or daily quotas?',
      a: 'Yes. MediaX requires no accounts, credits, or subscriptions, and imposes no user-facing daily download limits. Only lightweight server rate-limiting protects uptime.',
    },
    {
      q: 'How long are processed files kept on the server?',
      a: 'Temporary upload and converted output files live in isolated temporary storage and are automatically deleted within 15 minutes.',
    },
  ];

  return (
    <main className="flex-1">
      <PageBanner
        routePath="/faq"
        onNavigate={onNavigate}
        badge="Help & Answers"
        title="Frequently Asked Questions"
        subtitle="Everything you need to know about supported integrations, FFmpeg/Sharp processing, API compliance, and privacy."
      />

      <section className="py-section-sm bg-surface">
        <div className="max-w-3xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-md">
          {faqs.map((faq, idx) => (
            <details
              key={faq.q}
              open={idx === 0}
              className="group rounded-lg border border-outline-variant bg-surface-container-lowest open:border-outline"
            >
              <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-5 cursor-pointer list-none select-none">
                <span className="font-title text-title-md text-on-surface">{faq.q}</span>
                <span className="material-symbols-outlined text-on-surface-variant text-[22px] group-open:rotate-180 transition-transform" aria-hidden="true">
                  expand_more
                </span>
              </summary>
              <div className="px-gutter-lg pb-5 pt-0">
                <p className="text-body-md text-on-surface-variant text-pretty">{faq.a}</p>
              </div>
            </details>
          ))}

          <div className="pt-gutter-md text-center">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-gutter-lg py-3 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
            >
              <span>Still have a question? Contact Us</span>
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export function AboutPage({onNavigate}: SharedPageProps) {
  return (
    <main className="flex-1">
      <PageBanner
        routePath="/about"
        onNavigate={onNavigate}
        badge="About MediaX"
        title="Download Everything. One Place."
        subtitle="MediaX is built around clarity, honest media capabilities, and respect for creators and platform policies."
      />

      <section className="py-section-sm bg-surface">
        <div className="max-w-4xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">Always Free &amp; Open Access</h2>
              <p className="text-body-md text-on-surface-variant text-pretty">
                No mandatory registration, no paid subscriptions, no download credits, and no artificial daily quotas. MediaX works identically across Android, iOS, tablets, laptops, and desktops.
              </p>
            </div>
            <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-sm text-on-surface">Authorized Integrations Only</h2>
              <p className="text-body-md text-on-surface-variant text-pretty">
                We rely on official platform APIs, public oEmbed endpoints, and real FFmpeg/Sharp processing rather than bypassing DRM or fabricating stream options.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-gutter-md">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-gutter-lg py-3 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container cursor-pointer"
            >
              Try Universal Downloader
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/supported-platforms')}
              className="px-gutter-lg py-3 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low cursor-pointer"
            >
              View Supported Platforms
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

const CONTACT_EMAIL = 'filmviewmedia@gmail.com';

export function ContactPage({onNavigate}: {onNavigate?: (route: AppRoute) => void}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Platform Integration Request');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    recipient: string;
    mailtoUri: string;
    message: string;
  } | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const triggerMailto = (uri: string) => {
    const anchor = document.createElement('a');
    anchor.href = uri;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await submitContactForm({name, email, subject, message});
      setConfirmation(res);
      triggerMailto(res.mailtoUri);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to prepare email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="flex-1">
      <PageBanner
        routePath="/contact"
        onNavigate={onNavigate}
        badge="Contact Us"
        title="Get in Touch"
        subtitle={`Have a question about supported integrations, API configuration, or media rights? All contact inquiries must be sent by email to ${CONTACT_EMAIL}.`}
      />

      <section className="py-section-sm bg-surface">
        <div className="max-w-2xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-lg">
          {/* Direct Email Box */}
          <div className="rounded-xl border border-outline-variant bg-surface-container-low p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
            <div className="flex items-start gap-gutter-md">
              <span className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container inline-flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  mail
                </span>
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-on-surface-variant">
                  Official Contact Email
                </span>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="font-title text-title-md text-primary hover:underline break-all"
                >
                  {CONTACT_EMAIL}
                </a>
                <p className="text-body-sm text-on-surface-variant">
                  Send your inquiry directly to this address or compose below.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={() => void handleCopyEmail()}
                className="px-3.5 py-2 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-md hover:bg-surface-container-low transition-colors cursor-pointer"
              >
                {copiedEmail ? 'Copied' : 'Copy Email'}
              </button>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="px-4 py-2 rounded bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors"
              >
                Email Now
              </a>
            </div>
          </div>

          {confirmation ? (
            <div className="rounded-xl border border-success/40 bg-success-container p-gutter-lg flex flex-col gap-gutter-sm">
              <p className="font-headline text-headline-sm text-on-success-container">
                Send Email to {confirmation.recipient}
              </p>
              <p className="text-body-md text-on-success-container">{confirmation.message}</p>
              <div className="flex flex-wrap items-center gap-gutter-sm pt-2">
                <a
                  href={confirmation.mailtoUri}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-success text-on-success font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    mail
                  </span>
                  <span>Open Email App ({confirmation.recipient})</span>
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="px-4 py-2 rounded border border-on-success-container/30 text-on-success-container font-label text-label-md cursor-pointer"
                >
                  Compose another message
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md"
            >
              {error && (
                <div role="alert" className="rounded-lg border border-error/40 bg-error-container p-gutter-md">
                  <p className="text-body-sm text-on-error-container">{error}</p>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-name" className="font-label text-label-md text-on-surface">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-email" className="font-label text-label-md text-on-surface">
                  Your Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-subject" className="font-label text-label-md text-on-surface">
                  Topic
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="Platform Integration Request">Platform Integration Request</option>
                  <option value="Media Rights & Policy Inquiry">Media Rights &amp; Policy Inquiry</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-message" className="font-label text-label-md text-on-surface">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Write your message to send to ${CONTACT_EMAIL}...`}
                  className="rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-fit px-gutter-xl py-3 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer disabled:opacity-75"
              >
                {submitting ? 'Preparing Email...' : `Send Email to ${CONTACT_EMAIL}`}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}

export function PrivacyPage({onNavigate}: {onNavigate?: (route: AppRoute) => void}) {
  return (
    <main className="flex-1">
      <PageBanner
        routePath="/privacy"
        onNavigate={onNavigate}
        badge="Legal & Privacy"
        title="Privacy Policy"
        subtitle="Last updated: December 2026. MediaX processes only what is strictly required to inspect your submitted link or convert your uploaded file."
      />

      <section className="py-section-sm bg-surface">
        <div className="max-w-3xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-lg text-body-md text-on-surface-variant">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">1. No User Accounts or Tracking Profiles</h2>
            <p>MediaX does not require registration, login credentials, or personal profiles. We do not build personal download histories.</p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">2. Temporary Processing Storage</h2>
            <p>Uploaded files and FFmpeg/Sharp processed outputs are stored in isolated temporary directories strictly for conversion and delivery, and are automatically purged within 15 minutes.</p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">3. Infrastructure Safeguards</h2>
            <p>Server-side request rate checks operate transiently in memory to keep MediaX responsive and available for all users.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export function TermsPage({onNavigate}: {onNavigate?: (route: AppRoute) => void}) {
  return (
    <main className="flex-1">
      <PageBanner
        routePath="/terms"
        onNavigate={onNavigate}
        badge="Legal & Terms"
        title="Terms of Service"
        subtitle="Last updated: December 2026. Guidelines for responsible, authorized use of MediaX."
      />

      <section className="py-section-sm bg-surface">
        <div className="max-w-3xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-lg text-body-md text-on-surface-variant">
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">1. Authorized &amp; Public Media Only</h2>
            <p>You agree to use MediaX solely with media you own, have explicit permission to process, or that is made publicly downloadable by the rights holder.</p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">2. Platform Policies &amp; DRM</h2>
            <p>MediaX does not circumvent authentication, paywalls, or DRM protections, and disables direct stream extraction where prohibited by platform Terms of Service.</p>
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-on-surface">3. Fair Infrastructure Use</h2>
            <p>Automated scraping, denial-of-service attempts, or abusive concurrent traffic against MediaX APIs may be temporarily rate-limited to protect service availability.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
