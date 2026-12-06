import type {InspectedMedia, MediaStreamOption} from '../types/media';
import type {AppRoute} from './Header';
import {
  FacebookIcon,
  InstagramIcon,
  PinterestIcon,
  RedditIcon,
  TikTokIcon,
  XIcon,
  YouTubeIcon,
} from './PlatformIcons';
import {UniversalUrlBar} from './UniversalUrlBar';

interface HomepageViewProps {
  onNavigate: (route: AppRoute) => void;
  onOpenResults: (media: InspectedMedia, autoDownloadStream?: MediaStreamOption) => void;
}

export function HomepageView({onNavigate, onOpenResults}: HomepageViewProps) {
  const focusUniversalInput = () => {
    const el = document.getElementById('universal-downloader');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'center'});
    }
    setTimeout(() => {
      document.getElementById('universal-media-url')?.focus();
    }, 250);
  };

  return (
    <main className="flex-1">
      {/* 2. HERO SECTION (SINGLE UNIVERSAL URL INPUT) */}
      <section id="home" className="py-section-sm lg:py-section-lg bg-surface border-b border-outline-variant/60">
        <div className="max-w-4xl mx-auto px-gutter-md sm:px-page-margin text-center flex flex-col items-center gap-gutter-lg">
          {/* Tagline Pill */}
          <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-1.5 rounded-full bg-secondary-container text-on-secondary-container border border-outline-variant/40">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              bolt
            </span>
            <span className="font-label text-label-md">Download Everything. One Place.</span>
          </div>

          {/* Hero Heading & Subtitle */}
          <div className="flex flex-col items-center gap-gutter-md">
            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Download Your Favourite Media
            </h1>
            <p className="text-body-lg text-on-surface-variant max-w-2xl text-pretty">
              One link. Multiple platforms. Simple downloads.
            </p>
          </div>

          {/* UNIVERSAL URL INPUT (THE ONLY URL INPUT ON THE HOMEPAGE) */}
          <div id="universal-downloader" className="w-full max-w-3xl flex flex-col gap-gutter-md">
            <UniversalUrlBar onInspected={onOpenResults} />

            {/* Small Supported-Platform Icons Underneath the Universal Input */}
            <div
              className="flex flex-wrap items-center justify-center gap-x-gutter-lg gap-y-gutter-sm pt-gutter-xs"
              aria-label="Supported platforms"
            >
              <span className="font-label text-label-sm text-on-surface-variant">Auto-detects:</span>
              <div className="flex flex-wrap items-center justify-center gap-gutter-md text-on-surface-variant">
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label" title="Instagram">
                  <InstagramIcon />
                  <span>Instagram</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label" title="YouTube">
                  <YouTubeIcon />
                  <span>YouTube</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label" title="Facebook">
                  <FacebookIcon />
                  <span>Facebook</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label" title="TikTok">
                  <TikTokIcon />
                  <span>TikTok</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label" title="Pinterest">
                  <PinterestIcon />
                  <span>Pinterest</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label" title="X (Twitter)">
                  <XIcon />
                  <span>X</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-label-sm font-label" title="Reddit">
                  <RedditIcon />
                  <span>Reddit</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PLATFORM SUPPORT SECTION (INFORMATIONAL ONLY — NO URL INPUTS) */}
      <section className="py-section-sm lg:py-section-lg bg-surface-container-low border-b border-outline-variant/60">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                Supported Platforms
              </h2>
              <p className="text-body-md text-on-surface-variant text-pretty">
                MediaX recognizes links from major social networks and public media URLs automatically. Paste any authorized link into the universal bar above.
              </p>
            </div>
            <div className="flex items-center gap-gutter-md shrink-0">
              <a
                href="/supported-platforms"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/supported-platforms');
                }}
                className="inline-flex items-center gap-1 font-label text-label-lg text-on-surface-variant hover:text-primary transition-colors duration-state-change"
              >
                <span>All 11 platforms</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </a>
              <button
                type="button"
                onClick={focusUniversalInput}
                className="inline-flex items-center gap-1.5 font-label text-label-lg text-primary hover:text-primary-container transition-colors duration-state-change cursor-pointer"
              >
                <span>Paste a link above</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_upward
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            <article className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change">
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <InstagramIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">Instagram</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">Reels &amp; Photos</p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Authorized Reels, video posts, and single or multi-photo carousels via Meta Graph API.
              </p>
            </article>

            <article className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change">
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <YouTubeIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">YouTube</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">Videos &amp; Shorts</p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Official video metadata inspection with policy-compliant local file processing options.
              </p>
            </article>

            <article className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change">
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <FacebookIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">Facebook</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">Reels &amp; Watch</p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Authorized Facebook Watch videos, Reels, and public posts through official APIs.
              </p>
            </article>

            <article className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change">
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <TikTokIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">TikTok</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">Clips &amp; Sounds</p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Verified TikTok clip metadata lookup via official oEmbed and local audio extraction.
              </p>
            </article>

            <article className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change">
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <PinterestIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">Pinterest</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">Pins &amp; Images</p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Public Pinterest pin recognition and Sharp image format conversion for your media.
              </p>
            </article>

            <article className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change">
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <XIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">X (Twitter)</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">Videos &amp; GIFs</p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Authorized X API v2 resolution lookup for embedded videos, GIFs, and post images.
              </p>
            </article>

            <article className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-outline transition-colors duration-state-change">
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-surface-container-low text-primary flex items-center justify-center shrink-0">
                  <RedditIcon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-headline text-headline-sm text-on-surface">Reddit</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">Clips &amp; Galleries</p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Download Reddit-hosted videos with FFmpeg-merged audio tracks and multi-image galleries.
              </p>
            </article>

            <a
              href="/supported-platforms"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/supported-platforms');
              }}
              className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm hover:border-primary/60 transition-colors duration-state-change"
            >
              <header className="flex items-center gap-gutter-sm">
                <div className="w-10 h-10 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    public
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-title-md text-on-surface">More Platforms</h3>
                  <p className="font-label text-label-sm text-on-surface-variant">
                    Vimeo, Dailymotion &amp; Threads
                  </p>
                </div>
              </header>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Includes Vimeo, Dailymotion, Threads, Snapchat, and direct public media URLs.
              </p>
            </a>
          </div>
        </div>
      </section>

      {/* 4. AVAILABLE TOOLS SECTION */}
      <section id="all-tools" className="py-section-sm lg:py-section-lg bg-surface border-b border-outline-variant/60">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                Available Tools
              </h2>
              <p className="text-body-md text-on-surface-variant text-pretty">
                Every format works through the same universal input bar—no switching pages or hunting for separate downloaders.
              </p>
            </div>
            <a
              href="/tools"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/tools');
              }}
              className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-primary-container transition-colors duration-state-change shrink-0"
            >
              <span>Open tools &amp; file converter</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {[
              {
                icon: 'share',
                title: 'Social Media Downloader',
                desc: 'Save authorized Reels, Shorts, galleries, and public posts across supported social platforms.',
              },
              {
                icon: 'movie',
                title: 'Video Downloader',
                desc: 'Inspect real available resolutions (144p up to 4K/8K) and combine video + audio with FFmpeg.',
              },
              {
                icon: 'music_note',
                title: 'Audio Downloader',
                desc: 'Extract MP3, M4A, or lossless WAV audio in 128–320 kbps with background progress.',
              },
              {
                icon: 'image',
                title: 'Image Downloader',
                desc: 'Save single or carousel images in original resolution and convert formats via Sharp.',
              },
            ].map((tool) => (
              <article
                key={tool.title}
                className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-primary/60 transition-colors duration-state-change"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <div className="w-11 h-11 rounded bg-secondary-container text-on-secondary-container flex items-center justify-center">
                    <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                      {tool.icon}
                    </span>
                  </div>
                  <header>
                    <h3 className="font-title text-title-md text-on-surface">{tool.title}</h3>
                    <p className="text-body-sm text-on-surface-variant mt-1.5 text-pretty">{tool.desc}</p>
                  </header>
                </div>
                <footer className="pt-gutter-sm border-t border-outline-variant/50">
                  <button
                    type="button"
                    onClick={focusUniversalInput}
                    className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-primary-container transition-colors duration-state-change cursor-pointer"
                  >
                    <span>Try in universal bar</span>
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      arrow_upward
                    </span>
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. HOW IT WORKS */}
      <section id="how-it-works" className="py-section-sm lg:py-section-lg bg-surface-container-low border-b border-outline-variant/60">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                How It Works
              </h2>
              <p className="text-body-md text-on-surface-variant text-pretty">
                Four quick steps from link to saved file—with zero configuration.
              </p>
            </div>
            <a
              href="/how-it-works"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/how-it-works');
              }}
              className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-primary-container transition-colors duration-state-change shrink-0"
            >
              <span>Learn more</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-stretch">
            {[
              {
                step: 'Step 1',
                icon: 'content_copy',
                title: 'Copy a media link',
                desc: 'Copy the URL of any public video, photo, or direct media file from your browser or app.',
              },
              {
                step: 'Step 2',
                icon: 'content_paste',
                title: 'Paste it into the universal input',
                desc: 'Drop your link into the single MediaX search bar using the Paste button.',
              },
              {
                step: 'Step 3',
                icon: 'travel_explore',
                title: 'The website detects the platform',
                desc: 'MediaX automatically identifies the source platform and retrieves verified formats.',
              },
              {
                step: 'Step 4',
                icon: 'download_done',
                title: 'Choose an available download option',
                desc: 'Pick your preferred video resolution, audio bitrate, or original image and save.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="h-full rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container">
                    {item.step}
                  </span>
                  <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
                    {item.icon}
                  </span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                  <p className="text-body-sm text-on-surface-variant text-pretty">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. WHY MEDIAX */}
      <section id="about-us" className="py-section-sm lg:py-section-lg bg-surface border-b border-outline-variant/60">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-2xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              Why MediaX
            </h2>
            <p className="text-body-md text-on-surface-variant text-pretty">
              Built to stay fast, uncluttered, and accessible on every device you use.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {[
              {
                icon: 'sell',
                title: 'Free to use',
                desc: 'Core video, photo, and audio tools are free with no paywalls or credits.',
              },
              {
                icon: 'no_accounts',
                title: 'No mandatory registration',
                desc: 'Start immediately—no sign-ups, passwords, or email verification.',
              },
              {
                icon: 'all_inclusive',
                title: 'No daily download quotas',
                desc: 'Process authorized public media files without artificial daily user caps.',
              },
              {
                icon: 'hub',
                title: 'Multiple supported platforms',
                desc: '11 social platforms plus direct public media URLs in one unified bar.',
              },
              {
                icon: 'hd',
                title: 'Real available quality options',
                desc: 'Resolutions and audio bitrates reflect genuine source streams—never fabricated.',
              },
              {
                icon: 'devices',
                title: 'Mobile and desktop compatible',
                desc: 'Works smoothly in Chrome, Safari, Firefox, and Edge on phones, tablets, and desktops.',
              },
            ].map((feat) => (
              <div
                key={feat.title}
                className="flex items-start gap-gutter-md p-gutter-lg rounded-lg border border-outline-variant bg-surface-container-lowest"
              >
                <span className="w-10 h-10 rounded bg-surface-container-low text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                    {feat.icon}
                  </span>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-label text-label-lg text-on-surface">{feat.title}</h3>
                  <p className="text-body-sm text-on-surface-variant text-pretty">{feat.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ SECTION */}
      <section id="faq" className="py-section-sm lg:py-section-lg bg-surface-container-low">
        <div className="max-w-3xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="text-center flex flex-col items-center gap-gutter-sm">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              Frequently Asked Questions
            </h2>
            <p className="text-body-md text-on-surface-variant text-pretty">
              Answers about supported platforms, quality options, audio extraction, and privacy.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {[
              {
                q: 'Which platforms are supported by MediaX?',
                a: 'MediaX supports architecture for Instagram, YouTube, Facebook, TikTok, Pinterest, X (Twitter), Reddit, Vimeo, Dailymotion, Threads, Snapchat, and direct public media URLs (.mp4, .mp3, .wav, .jpg, .png).',
                defaultOpen: true,
              },
              {
                q: 'What video quality options are available?',
                a: 'MediaX dynamically inspects source resolutions via FFprobe and authorized APIs (from 144p up to 4K/8K when genuinely present). Unavailable resolutions are never fabricated.',
              },
              {
                q: 'Can I extract audio from a video link or file?',
                a: 'Yes. MediaX extracts MP3 (128–320 kbps), M4A (128–256 kbps), and uncompressed WAV using FFmpeg background jobs with real progress updates and no short-duration limits.',
              },
              {
                q: 'Why do some platforms show a policy notice instead of direct downloads?',
                a: 'MediaX strictly respects platform Terms of Service, copyright, and access controls. When direct stream downloading is restricted (such as YouTube), MediaX displays verified metadata and offers an authorized file upload tool so you can process your own videos.',
              },
              {
                q: 'How does MediaX handle my privacy and temporary files?',
                a: 'MediaX requires no login and stores no personal download history. Any temporary media files created during FFmpeg or Sharp processing are automatically deleted from server storage.',
              },
            ].map((faq) => (
              <details
                key={faq.q}
                open={faq.defaultOpen}
                className="group rounded-lg border border-outline-variant bg-surface-container-lowest open:border-outline transition-colors duration-state-change"
              >
                <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-5 cursor-pointer list-none select-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded-lg">
                  <span className="font-title text-title-md text-on-surface">{faq.q}</span>
                  <span
                    className="material-symbols-outlined text-on-surface-variant text-[22px] transition-transform duration-surface-enter group-open:rotate-180 shrink-0"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <div className="px-gutter-lg pb-5 pt-0">
                  <p className="text-body-md text-on-surface-variant text-pretty">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
