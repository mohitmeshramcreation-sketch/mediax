import {useState} from 'react';
import {MediaXLogoIcon} from './PlatformIcons';

export type AppRoute =
  | '/'
  | '/supported-platforms'
  | '/tools'
  | '/how-it-works'
  | '/faq'
  | '/results'
  | '/about'
  | '/contact'
  | '/privacy'
  | '/terms'
  | '/blog'
  | `/blog/${string}`
  | '/instagram-video-downloader'
  | '/instagram-reels-downloader'
  | '/instagram-story-downloader'
  | '/youtube-shorts-downloader'
  | '/facebook-video-downloader'
  | '/twitter-video-downloader'
  | '/hd-video-downloader'
  | '/404';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const DESKTOP_NAV_ITEMS: Array<{label: string; route: AppRoute}> = [
  {label: 'Home', route: '/'},
  {label: 'All Tools', route: '/tools'},
  {label: 'How It Works', route: '/how-it-works'},
  {label: 'About Us', route: '/about'},
  {label: 'Contact', route: '/contact'},
];

const MOBILE_NAV_ITEMS: Array<{label: string; route: AppRoute}> = [
  {label: 'Home', route: '/'},
  {label: 'All Tools', route: '/tools'},
  {label: 'Supported Platforms', route: '/supported-platforms'},
  {label: 'How It Works', route: '/how-it-works'},
  {label: 'Guides & Blog', route: '/blog'},
  {label: 'FAQ', route: '/faq'},
  {label: 'About Us', route: '/about'},
  {label: 'Contact', route: '/contact'},
];

export function Header({currentRoute, onNavigate}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-sm border-b border-outline-variant">
      <div className="max-w-6xl mx-auto px-gutter-md sm:px-page-margin">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/');
            }}
            className="inline-flex items-center gap-gutter-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded whitespace-nowrap shrink-0"
          >
            <span
              className="w-9 h-9 rounded bg-primary text-on-primary inline-flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <MediaXLogoIcon className="w-5 h-5" />
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-headline-sm text-on-surface leading-none">
                MediaX
              </span>
            </span>
          </a>

          {/* Desktop Navigation (Exact 5-link Stitch Contract) */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-gutter-lg">
            {DESKTOP_NAV_ITEMS.map((item) => {
              const isActive = currentRoute === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.route);
                  }}
                  className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                    isActive
                      ? 'text-primary hover:text-primary-container'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded text-on-surface hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="md:hidden pb-gutter-md pt-gutter-sm border-t border-outline-variant/60"
          >
            <div className="flex flex-col gap-gutter-xs">
              {MOBILE_NAV_ITEMS.map((item) => {
                const isActive = currentRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={item.route}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.route);
                    }}
                    className={`px-gutter-sm py-2.5 rounded font-label text-label-lg ${
                      isActive
                        ? 'text-primary bg-surface-container-low'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
