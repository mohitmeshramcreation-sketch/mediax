import type {InspectedMedia, MediaStreamOption} from '../types/media';
import type {AppRoute} from './Header';
import {UniversalUrlBar} from './UniversalUrlBar';

interface NotFoundPageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenResults: (media: InspectedMedia, autoDownloadStream?: MediaStreamOption) => void;
}

export function NotFoundPage({onNavigate, onOpenResults}: NotFoundPageProps) {
  return (
    <main className="flex-1 bg-surface py-section-sm lg:py-section-lg">
      <div className="max-w-3xl mx-auto px-gutter-md sm:px-page-margin text-center flex flex-col items-center gap-gutter-lg">
        <span className="font-mono text-label-md px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container">
          HTTP 404 — Page Not Found
        </span>

        <div className="flex flex-col gap-gutter-sm">
          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface">
            We couldn&apos;t find that page
          </h1>
          <p className="text-body-lg text-on-surface-variant text-pretty">
            The link you followed may have moved or never existed. Paste any public media link below or jump straight to one of our core pages.
          </p>
        </div>

        <div className="w-full">
          <UniversalUrlBar inputId="notfound-media-url" compact onInspected={onOpenResults} />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-sm">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="px-gutter-lg py-2.5 rounded bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors"
          >
            Go to Homepage
          </a>
          <a
            href="/supported-platforms"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/supported-platforms');
            }}
            className="px-gutter-lg py-2.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
          >
            Supported Platforms
          </a>
          <a
            href="/tools"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/tools');
            }}
            className="px-gutter-lg py-2.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
          >
            Available Tools
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/blog');
            }}
            className="px-gutter-lg py-2.5 rounded border border-outline-variant bg-surface-container-lowest text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
          >
            Read Guides &amp; Blog
          </a>
        </div>
      </div>
    </main>
  );
}
