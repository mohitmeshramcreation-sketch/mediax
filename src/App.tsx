import {useEffect, useState} from 'react';
import {buildStructuredDataJsonLd, findSeoForPath} from '../shared/seoRegistry';
import {BlogArticlePage, BlogIndexPage} from './components/BlogPages';
import {DownloadResultsView} from './components/DownloadResultsView';
import {Footer} from './components/Footer';
import {Header, type AppRoute} from './components/Header';
import {HomepageView} from './components/HomepageView';
import {NotFoundPage} from './components/NotFoundPage';
import {
  AboutPage,
  AvailableToolsPage,
  ContactPage,
  FaqPage,
  HowItWorksPage,
  PrivacyPage,
  SupportedPlatformsPage,
  TermsPage,
} from './components/Pages';
import {ProgrammaticLandingPage} from './components/ProgrammaticLandingPage';
import {BLOG_ARTICLES} from './data/blogArticles';
import {PROGRAMMATIC_PAGES} from './data/programmaticPages';
import type {InspectedMedia, MediaStreamOption} from './types/media';
import {inspectMediaUrl} from './utils/mediaApi';

function normalizePath(pathname: string): AppRoute {
  const cleaned = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const {meta, isNotFound} = findSeoForPath(cleaned);
  if (isNotFound) return '/404';
  return meta.path as AppRoute;
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let tag = document.querySelector(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );
  const [selectedMedia, setSelectedMedia] = useState<InspectedMedia | null>(null);
  const [autoStartStream, setAutoStartStream] = useState<MediaStreamOption | null>(null);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Support direct ?url=... deep-links into /results
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const queryUrl = params.get('url');
    if (queryUrl) {
      inspectMediaUrl(queryUrl)
        .then((media) => {
          setSelectedMedia(media);
          setCurrentRoute('/results');
        })
        .catch(() => {
          setCurrentRoute('/');
        });
    }
  }, []);

  // Per-route SEO metadata, Canonical, OpenGraph, Twitter Cards & JSON-LD structured data
  useEffect(() => {
    const {meta} = findSeoForPath(currentRoute);
    const origin = window.location.origin;
    const canonicalHref = meta.path === '/404' ? origin : `${origin}${meta.path}`;

    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('name', 'keywords', meta.keywords.join(', '));
    upsertMetaTag('name', 'robots', meta.robots);

    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:type', meta.ogType);
    upsertMetaTag('property', 'og:url', canonicalHref);

    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalHref);

    const schemas = buildStructuredDataJsonLd(meta, origin);
    let ldScript = document.getElementById('mediax-structured-data') as HTMLScriptElement | null;
    if (!ldScript) {
      ldScript = document.createElement('script');
      ldScript.id = 'mediax-structured-data';
      ldScript.type = 'application/ld+json';
      document.head.appendChild(ldScript);
    }
    ldScript.textContent = JSON.stringify(schemas);
  }, [currentRoute]);

  const navigate = (route: AppRoute) => {
    if (route === '/results' && !selectedMedia) {
      route = '/';
    }
    setCurrentRoute(route);
    setAutoStartStream(null);
    if (window.location.pathname !== route || window.location.search) {
      window.history.pushState(null, '', route);
    }
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenResults = (media: InspectedMedia, autoStream?: MediaStreamOption) => {
    setSelectedMedia(media);
    setAutoStartStream(autoStream || null);
    setCurrentRoute('/results');
    const targetPath = media.sourceIsLocalUpload
      ? '/results'
      : `/results?url=${encodeURIComponent(media.url)}`;
    window.history.pushState(null, '', targetPath);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const renderRoute = () => {
    if (currentRoute === '/results' && selectedMedia) {
      return (
        <DownloadResultsView
          media={selectedMedia}
          autoStartStream={autoStartStream}
          onMediaUpdated={(nextMedia) => {
            setAutoStartStream(null);
            setSelectedMedia(nextMedia);
          }}
          onBackHome={() => navigate('/')}
        />
      );
    }

    const programmaticPage = PROGRAMMATIC_PAGES.find((p) => p.path === currentRoute);
    if (programmaticPage) {
      return (
        <ProgrammaticLandingPage
          page={programmaticPage}
          onNavigate={navigate}
          onOpenResults={handleOpenResults}
        />
      );
    }

    if (currentRoute === '/blog') {
      return <BlogIndexPage onNavigate={navigate} onOpenResults={handleOpenResults} />;
    }

    const blogArticle = BLOG_ARTICLES.find((a) => a.path === currentRoute);
    if (blogArticle) {
      return (
        <BlogArticlePage
          article={blogArticle}
          onNavigate={navigate}
          onOpenResults={handleOpenResults}
        />
      );
    }

    switch (currentRoute) {
      case '/':
        return <HomepageView onNavigate={navigate} onOpenResults={handleOpenResults} />;
      case '/supported-platforms':
        return <SupportedPlatformsPage onNavigate={navigate} onOpenResults={handleOpenResults} />;
      case '/tools':
        return <AvailableToolsPage onNavigate={navigate} onOpenResults={handleOpenResults} />;
      case '/how-it-works':
        return <HowItWorksPage onNavigate={navigate} onOpenResults={handleOpenResults} />;
      case '/faq':
        return <FaqPage onNavigate={navigate} onOpenResults={handleOpenResults} />;
      case '/about':
        return <AboutPage onNavigate={navigate} onOpenResults={handleOpenResults} />;
      case '/contact':
        return <ContactPage onNavigate={navigate} />;
      case '/privacy':
        return <PrivacyPage onNavigate={navigate} />;
      case '/terms':
        return <TermsPage onNavigate={navigate} />;
      case '/404':
      default:
        return <NotFoundPage onNavigate={navigate} onOpenResults={handleOpenResults} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header currentRoute={currentRoute} onNavigate={navigate} />
      {renderRoute()}
      <Footer onNavigate={navigate} />
    </div>
  );
}
