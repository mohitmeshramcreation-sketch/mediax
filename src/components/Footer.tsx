import type {AppRoute} from './Header';
import {MediaXLogoIcon} from './PlatformIcons';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

const DOWNLOADER_LINKS: Array<{label: string; route: AppRoute}> = [
  {label: 'Instagram Video Downloader', route: '/instagram-video-downloader'},
  {label: 'Instagram Reels Downloader', route: '/instagram-reels-downloader'},
  {label: 'Instagram Story Downloader', route: '/instagram-story-downloader'},
  {label: 'YouTube Shorts Downloader', route: '/youtube-shorts-downloader'},
  {label: 'Facebook Video Downloader', route: '/facebook-video-downloader'},
  {label: 'Twitter (X) Video Downloader', route: '/twitter-video-downloader'},
  {label: 'HD Video Downloader', route: '/hd-video-downloader'},
];

const RESOURCE_LINKS: Array<{label: string; route: AppRoute}> = [
  {label: 'Supported Platforms', route: '/supported-platforms'},
  {label: 'Available Tools', route: '/tools'},
  {label: 'How It Works', route: '/how-it-works'},
  {label: 'Guides & Blog', route: '/blog'},
  {label: 'FAQ', route: '/faq'},
];

const COMPANY_LINKS: Array<{label: string; route: AppRoute}> = [
  {label: 'About Us', route: '/about'},
  {label: 'Contact Us', route: '/contact'},
  {label: 'Privacy Policy', route: '/privacy'},
  {label: 'Terms of Service', route: '/terms'},
];

export function Footer({onNavigate}: FooterProps) {
  return (
    <footer className="bg-inverse-surface text-inverse-on-surface">
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin py-12 flex flex-col gap-gutter-lg">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg pb-gutter-lg border-b border-outline/30">
          {/* Footer Brand */}
          <div className="md:col-span-4 flex flex-col gap-gutter-xs">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-gutter-sm w-fit"
            >
              <span
                className="w-8 h-8 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <MediaXLogoIcon className="w-4 h-4" />
              </span>
              <span className="font-headline text-headline-sm text-inverse-on-surface">
                MediaX
              </span>
            </a>
            <p className="text-body-sm text-outline-variant">
              Download Everything. One Place.
            </p>
            <p className="text-body-sm text-outline-variant/80 text-pretty pt-1 max-w-xs">
              Universal online media inspector and FFmpeg/Sharp converter for authorized public videos, audio, and images.
            </p>
          </div>

          {/* Dedicated Downloaders */}
          <nav aria-label="Dedicated downloaders" className="md:col-span-4 flex flex-col gap-2">
            <span className="font-label text-label-md text-inverse-on-surface">Downloaders</span>
            <div className="flex flex-col gap-1.5">
              {DOWNLOADER_LINKS.map((item) => (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.route);
                  }}
                  className="font-label text-label-sm text-outline-variant hover:text-secondary-container transition-colors duration-state-change w-fit"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>

          {/* Resources & Company */}
          <div className="md:col-span-4 grid grid-cols-2 gap-gutter-md">
            <nav aria-label="Resources navigation" className="flex flex-col gap-2">
              <span className="font-label text-label-md text-inverse-on-surface">Resources</span>
              <div className="flex flex-col gap-1.5">
                {RESOURCE_LINKS.map((item) => (
                  <a
                    key={item.route}
                    href={item.route}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.route);
                    }}
                    className="font-label text-label-sm text-outline-variant hover:text-secondary-container transition-colors duration-state-change w-fit"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </nav>

            <nav aria-label="Company and legal navigation" className="flex flex-col gap-2">
              <span className="font-label text-label-md text-inverse-on-surface">Company</span>
              <div className="flex flex-col gap-1.5">
                {COMPANY_LINKS.map((item) => (
                  <a
                    key={item.route}
                    href={item.route}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.route);
                    }}
                    className="font-label text-label-sm text-outline-variant hover:text-secondary-container transition-colors duration-state-change w-fit"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </nav>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
          <p className="text-body-sm text-outline-variant">
            © 2026 MediaX. All rights reserved.
          </p>
          <p className="text-body-sm text-outline-variant text-balance">
            For personal, non-commercial use with authorized public media links.
          </p>
        </div>
      </div>
    </footer>
  );
}
