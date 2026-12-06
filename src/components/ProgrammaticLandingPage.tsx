import {findSeoForPath} from '../../shared/seoRegistry';
import type {ProgrammaticPageContent} from '../data/programmaticPages';
import type {InspectedMedia, MediaStreamOption} from '../types/media';
import {AuthorizedUploadPanel} from './AuthorizedUploadPanel';
import {Breadcrumbs} from './Breadcrumbs';
import type {AppRoute} from './Header';
import {UniversalUrlBar} from './UniversalUrlBar';

interface ProgrammaticLandingPageProps {
  page: ProgrammaticPageContent;
  onNavigate: (route: AppRoute) => void;
  onOpenResults: (media: InspectedMedia, autoDownloadStream?: MediaStreamOption) => void;
}

export function ProgrammaticLandingPage({
  page,
  onNavigate,
  onOpenResults,
}: ProgrammaticLandingPageProps) {
  const {meta} = findSeoForPath(page.path);

  return (
    <main className="flex-1">
      {/* HERO WITH SINGLE UNIVERSAL URL BAR */}
      <section className="py-section-sm bg-surface-container-low border-b border-outline-variant/60">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-md">
          <Breadcrumbs items={meta.breadcrumbs} onNavigate={onNavigate} />

          <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-1 rounded-full bg-secondary-container text-on-secondary-container w-fit">
            <span className="font-label text-label-sm">{page.badge}</span>
          </div>

          <h1 className="font-headline text-headline-lg-mobile md:text-display-lg text-on-surface text-balance">
            {page.h1}
          </h1>

          <p className="text-body-lg text-on-surface-variant max-w-3xl text-pretty">
            {page.lead}
          </p>

          <div className="pt-gutter-sm max-w-3xl">
            <UniversalUrlBar
              inputId={`prog-url-${page.path.replace(/\W+/g, '-')}`}
              compact
              onInspected={onOpenResults}
            />
          </div>
        </div>
      </section>

      {/* OVERVIEW & WORKFLOW STEPS */}
      <section className="py-section-sm bg-surface border-b border-outline-variant/60">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-3xl">
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              {page.overviewHeading}
            </h2>
            {page.overviewParagraphs.map((para) => (
              <p key={para} className="text-body-md text-on-surface-variant text-pretty">
                {para}
              </p>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {page.steps.map((step, idx) => (
              <article
                key={step.title}
                className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm"
              >
                <span className="font-label text-label-md px-2.5 py-1 rounded bg-secondary-container text-on-secondary-container w-fit">
                  Step {idx + 1}
                </span>
                <h3 className="font-title text-title-md text-on-surface">{step.title}</h3>
                <p className="text-body-sm text-on-surface-variant text-pretty">{step.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SUPPORTED OUTPUTS + AUTHORIZED CONVERTER */}
      <section className="py-section-sm bg-surface-container-low border-b border-outline-variant/60">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-1">
            <h2 className="font-headline text-headline-md text-on-surface">
              Supported {page.platformName} Outputs &amp; Formats
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Genuine resolutions, audio bitrates, and image exports powered by official APIs, FFmpeg, and Sharp.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {page.supportedOutputs.map((out) => (
              <div
                key={out.label}
                className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col gap-1"
              >
                <h3 className="font-title text-title-md text-primary">{out.label}</h3>
                <p className="text-body-sm text-on-surface-variant text-pretty">{out.detail}</p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-md flex items-start gap-gutter-sm">
            <span className="material-symbols-outlined text-primary text-[20px] shrink-0 mt-0.5" aria-hidden="true">
              verified_user
            </span>
            <p className="text-body-sm text-on-surface-variant text-pretty">{page.complianceNote}</p>
          </div>

          <AuthorizedUploadPanel
            title={`Convert Your Own ${page.platformName} Export`}
            description="Have an original video, audio, or image file saved on your device? Upload it here for dynamic MP4 resolution scaling, MP3/M4A/WAV extraction, or Sharp image conversion."
            onFileInspected={(media) => onOpenResults(media)}
          />
        </div>
      </section>

      {/* PAGE FAQ & INTERNAL LINKS */}
      <section className="py-section-sm bg-surface">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-md max-w-3xl">
            <h2 className="font-headline text-headline-md text-on-surface">
              Frequently Asked Questions
            </h2>
            {page.faqs.map((faq, idx) => (
              <details
                key={faq.q}
                open={idx === 0}
                className="group rounded-lg border border-outline-variant bg-surface-container-lowest open:border-outline"
              >
                <summary className="flex items-center justify-between gap-gutter-md px-gutter-lg py-4 cursor-pointer list-none select-none">
                  <span className="font-title text-title-md text-on-surface">{faq.q}</span>
                  <span
                    className="material-symbols-outlined text-on-surface-variant text-[22px] group-open:rotate-180 transition-transform shrink-0"
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </summary>
                <div className="px-gutter-lg pb-4 pt-0">
                  <p className="text-body-sm text-on-surface-variant text-pretty">{faq.a}</p>
                </div>
              </details>
            ))}
          </div>

          <div className="pt-gutter-md border-t border-outline-variant/60 flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Related MediaX Tools &amp; Guides</h2>
            <div className="flex flex-wrap gap-gutter-sm">
              {page.relatedLinks.map((link) => (
                <a
                  key={link.path}
                  href={link.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(link.path as AppRoute);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant bg-surface-container-low text-on-surface font-label text-label-md hover:border-primary hover:text-primary transition-colors"
                >
                  <span>{link.label}</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
