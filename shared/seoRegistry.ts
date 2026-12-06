export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  keywords: string[];
  ogType: 'website' | 'article';
  robots: string;
  breadcrumbs: BreadcrumbItem[];
  schemaType: 'WebSite' | 'WebApplication' | 'SoftwareApplication' | 'Article' | 'CollectionPage' | 'WebPage';
  articleMeta?: {
    headline: string;
    datePublished: string;
    dateModified: string;
    authorName: string;
  };
  includeInSitemap: boolean;
  sitemapPriority: string;
  sitemapChangefreq: string;
}

export const CORE_ROUTE_SEO: RouteSeoMeta[] = [
  {
    path: '/',
    title: 'MediaX — Free Media Downloader & Online Video Downloader',
    description:
      'Download Everything. One Place. MediaX is a free online media downloader and FFmpeg converter for authorized public videos, reels, audio, and images.',
    keywords: [
      'Free Media Downloader',
      'Online Video Downloader',
      'Online Media Downloader',
      'HD Video Downloader',
      'Download Videos Online Free',
      'Free Video Downloader Without App',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [{name: 'Home', path: '/'}],
    schemaType: 'WebSite',
    includeInSitemap: true,
    sitemapPriority: '1.0',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/supported-platforms',
    title: 'Supported Platforms — Social Media Video & Photo Tools | MediaX',
    description:
      'Explore all 11 supported social platforms and direct public media URLs in MediaX, including Instagram, YouTube, Facebook, TikTok, X, Reddit, and Vimeo.',
    keywords: [
      'Online Media Downloader',
      'Download Social Media Videos',
      'Free Media Downloader',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Supported Platforms', path: '/supported-platforms'},
    ],
    schemaType: 'CollectionPage',
    includeInSitemap: true,
    sitemapPriority: '0.9',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/tools',
    title: 'HD Video, Audio & Image Converter Tools | MediaX',
    description:
      'Use MediaX tools for authorized social media inspection, HD MP4 video resolution conversion, long-duration MP3/M4A/WAV audio extraction, and Sharp image export.',
    keywords: [
      'HD Video Downloader',
      'Online Video Downloader',
      'Fast Online Video Downloader',
      'Free Video Downloader Without App',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Available Tools', path: '/tools'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.9',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/how-it-works',
    title: 'How MediaX Works — Universal URL & FFmpeg Processing Guide',
    description:
      'See how MediaX validates public media URLs, inspects genuine resolutions via official APIs and FFprobe, and converts authorized files in the background.',
    keywords: ['Online Media Downloader', 'Download Videos Online Free', 'Fast Online Video Downloader'],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'How It Works', path: '/how-it-works'},
    ],
    schemaType: 'WebPage',
    includeInSitemap: true,
    sitemapPriority: '0.8',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/faq',
    title: 'Frequently Asked Questions — Formats, Policies & Privacy | MediaX',
    description:
      'Answers about MediaX supported platforms, dynamic HD resolution detection, MP3/WAV audio extraction without duration limits, API compliance, and privacy.',
    keywords: ['Free Media Downloader', 'Online Video Downloader', 'MediaX FAQ'],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'FAQ', path: '/faq'},
    ],
    schemaType: 'WebPage',
    includeInSitemap: true,
    sitemapPriority: '0.8',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/results',
    title: 'Download Results & Quality Options | MediaX',
    description:
      'View verified media details, available resolutions, audio bitrates, and image formats ready for download on MediaX.',
    keywords: ['Online Media Downloader', 'HD Video Downloader'],
    ogType: 'website',
    robots: 'noindex, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Download Results', path: '/results'},
    ],
    schemaType: 'WebApplication',
    includeInSitemap: false,
    sitemapPriority: '0.3',
    sitemapChangefreq: 'never',
  },
  {
    path: '/blog',
    title: 'MediaX Guides & Tutorials — Social Media & Video Workflows',
    description:
      'Step-by-step guides on downloading and converting Reels, Stories, Shorts, and social media videos safely online without installing extra apps.',
    keywords: [
      'Download Instagram Reels Online',
      'Download Videos Online Free',
      'Free Video Downloader Without App',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Blog', path: '/blog'},
    ],
    schemaType: 'CollectionPage',
    includeInSitemap: true,
    sitemapPriority: '0.8',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/about',
    title: 'About MediaX — Free, Account-Free Media Tools',
    description:
      'Learn about MediaX, our commitment to free access with no registration or daily quotas, and our authorized API and FFmpeg processing architecture.',
    keywords: ['About MediaX', 'Free Media Downloader'],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'About Us', path: '/about'},
    ],
    schemaType: 'WebPage',
    includeInSitemap: true,
    sitemapPriority: '0.7',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/contact',
    title: 'Contact MediaX — Support & Platform Integration Inquiries',
    description:
      'Contact the MediaX team for platform integration questions, media rights inquiries, bug reports, or technical feedback.',
    keywords: ['Contact MediaX', 'MediaX Support'],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Contact Us', path: '/contact'},
    ],
    schemaType: 'WebPage',
    includeInSitemap: true,
    sitemapPriority: '0.7',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy — Zero Tracking & Auto-Delete Storage | MediaX',
    description:
      'Read the MediaX Privacy Policy covering account-free usage, zero download history tracking, and automatic 15-minute deletion of temporary files.',
    keywords: ['MediaX Privacy Policy'],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Privacy Policy', path: '/privacy'},
    ],
    schemaType: 'WebPage',
    includeInSitemap: true,
    sitemapPriority: '0.5',
    sitemapChangefreq: 'yearly',
  },
  {
    path: '/terms',
    title: 'Terms of Service — Authorized & Public Media Guidelines | MediaX',
    description:
      'Review MediaX Terms of Service detailing personal and authorized media processing, copyright compliance, and platform policy respect.',
    keywords: ['MediaX Terms of Service'],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Terms of Service', path: '/terms'},
    ],
    schemaType: 'WebPage',
    includeInSitemap: true,
    sitemapPriority: '0.5',
    sitemapChangefreq: 'yearly',
  },
];

export const PROGRAMMATIC_ROUTE_SEO: RouteSeoMeta[] = [
  {
    path: '/instagram-video-downloader',
    title: 'Instagram Video Downloader — Inspect & Convert Videos | MediaX',
    description:
      'Check public Instagram video metadata via official Meta Graph/OpenGraph and convert your authorized Instagram exports to HD MP4 or MP3 without watermarks.',
    keywords: [
      'Instagram Video Downloader',
      'Download Instagram Videos Without Watermark',
      'Free Media Downloader',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Supported Platforms', path: '/supported-platforms'},
      {name: 'Instagram Video Downloader', path: '/instagram-video-downloader'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.9',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/instagram-reels-downloader',
    title: 'Instagram Reels Downloader — Free Online Reel Tool | MediaX',
    description:
      'Inspect public Instagram Reels metadata, download verified Reel thumbnails, and convert authorized Reels videos to MP4 or MP3 online without installing an app.',
    keywords: [
      'Instagram Reels Downloader',
      'Download Instagram Reels Online',
      'Free Instagram Reels Downloader',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Supported Platforms', path: '/supported-platforms'},
      {name: 'Instagram Reels Downloader', path: '/instagram-reels-downloader'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.9',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/instagram-story-downloader',
    title: 'Instagram Story Downloader & Saver Guide | MediaX',
    description:
      'Understand authorized Instagram Story saving workflows, public post metadata inspection, and MP4/JPG format conversion for your own exported Stories.',
    keywords: [
      'Instagram Story Downloader',
      'Instagram Story Saver Online',
      'Online Media Downloader',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Supported Platforms', path: '/supported-platforms'},
      {name: 'Instagram Story Downloader', path: '/instagram-story-downloader'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.8',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/youtube-shorts-downloader',
    title: 'YouTube Shorts Downloader & Audio Extractor | MediaX',
    description:
      'Retrieve verified YouTube Shorts metadata and thumbnails via official YouTube APIs, and convert your authorized video exports into MP4 or MP3/WAV audio.',
    keywords: [
      'YouTube Shorts Downloader',
      'Online Video Downloader',
      'Free Video Downloader Without App',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Supported Platforms', path: '/supported-platforms'},
      {name: 'YouTube Shorts Downloader', path: '/youtube-shorts-downloader'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.9',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/facebook-video-downloader',
    title: 'Facebook Video Downloader — Watch & Reels Tool | MediaX',
    description:
      'Inspect public Facebook Watch and Reels posts via Meta Graph APIs and process authorized Facebook videos into SD or HD MP4 and MP3 audio online.',
    keywords: [
      'Facebook Video Downloader',
      'Download Social Media Videos',
      'Download Videos Online Free',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Supported Platforms', path: '/supported-platforms'},
      {name: 'Facebook Video Downloader', path: '/facebook-video-downloader'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.8',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/twitter-video-downloader',
    title: 'Twitter (X) Video Downloader — MP4 & GIF Tool | MediaX',
    description:
      'Fetch authorized X (Twitter) post MP4 video variants and high-resolution images using X API v2, or convert your own video clips cleanly in your browser.',
    keywords: [
      'Twitter Video Downloader',
      'Download Social Media Videos',
      'Fast Online Video Downloader',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Supported Platforms', path: '/supported-platforms'},
      {name: 'Twitter Video Downloader', path: '/twitter-video-downloader'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.8',
    sitemapChangefreq: 'weekly',
  },
  {
    path: '/hd-video-downloader',
    title: 'HD Video Downloader — Dynamic 1080p & 4K MP4 Tool | MediaX',
    description:
      'Inspect direct public video URLs and authorized video files for genuine 720p, 1080p Full HD, 1440p, and 4K resolutions with real FFmpeg processing.',
    keywords: [
      'HD Video Downloader',
      'Fast Online Video Downloader',
      'Download Videos Online Free',
    ],
    ogType: 'website',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Available Tools', path: '/tools'},
      {name: 'HD Video Downloader', path: '/hd-video-downloader'},
    ],
    schemaType: 'SoftwareApplication',
    includeInSitemap: true,
    sitemapPriority: '0.9',
    sitemapChangefreq: 'weekly',
  },
];

export const BLOG_ROUTE_SEO: RouteSeoMeta[] = [
  {
    path: '/blog/how-to-download-instagram-reels-online',
    title: 'How to Download Instagram Reels Online Safely | MediaX Blog',
    description:
      'Learn the official ways to save your own Instagram Reels, inspect public Reel metadata with MediaX, and convert exported Reels to MP4 or MP3.',
    keywords: [
      'Download Instagram Reels Online',
      'Free Instagram Reels Downloader',
      'Instagram Reels Downloader',
    ],
    ogType: 'article',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Blog', path: '/blog'},
      {name: 'How to Download Instagram Reels Online', path: '/blog/how-to-download-instagram-reels-online'},
    ],
    schemaType: 'Article',
    articleMeta: {
      headline: 'How to Download Instagram Reels Online Safely and Without Extra Apps',
      datePublished: '2026-11-12',
      dateModified: '2026-12-06',
      authorName: 'MediaX Editorial Team',
    },
    includeInSitemap: true,
    sitemapPriority: '0.7',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/blog/how-to-download-instagram-videos',
    title: 'How to Download Instagram Videos & Extract Audio | MediaX Blog',
    description:
      'A complete guide to inspecting public Instagram video posts, respecting creator rights, and converting your authorized video exports into MP4 or MP3.',
    keywords: [
      'Instagram Video Downloader',
      'Download Instagram Videos Without Watermark',
      'Download Social Media Videos',
    ],
    ogType: 'article',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Blog', path: '/blog'},
      {name: 'How to Download Instagram Videos', path: '/blog/how-to-download-instagram-videos'},
    ],
    schemaType: 'Article',
    articleMeta: {
      headline: 'How to Download Instagram Videos and Convert Formats Responsibly',
      datePublished: '2026-11-18',
      dateModified: '2026-12-06',
      authorName: 'MediaX Editorial Team',
    },
    includeInSitemap: true,
    sitemapPriority: '0.7',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/blog/how-to-save-instagram-stories',
    title: 'How to Save Instagram Stories Using Official Archives | MediaX Blog',
    description:
      'Discover how to save your Instagram Stories using Instagram Archive, export high-resolution clips, and convert formats online with MediaX.',
    keywords: [
      'Instagram Story Saver Online',
      'Instagram Story Downloader',
      'Online Media Downloader',
    ],
    ogType: 'article',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Blog', path: '/blog'},
      {name: 'How to Save Instagram Stories', path: '/blog/how-to-save-instagram-stories'},
    ],
    schemaType: 'Article',
    articleMeta: {
      headline: 'How to Save Instagram Stories Using Official Built-In Archives',
      datePublished: '2026-11-22',
      dateModified: '2026-12-06',
      authorName: 'MediaX Editorial Team',
    },
    includeInSitemap: true,
    sitemapPriority: '0.7',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/blog/how-to-download-youtube-shorts',
    title: 'How to Inspect YouTube Shorts & Convert Clips | MediaX Blog',
    description:
      'Understand YouTube Shorts API metadata, platform policy compliance, and how to convert or extract MP3/WAV audio from your own YouTube Studio exports.',
    keywords: [
      'YouTube Shorts Downloader',
      'Online Video Downloader',
      'Download Videos Online Free',
    ],
    ogType: 'article',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Blog', path: '/blog'},
      {name: 'How to Download YouTube Shorts', path: '/blog/how-to-download-youtube-shorts'},
    ],
    schemaType: 'Article',
    articleMeta: {
      headline: 'How to Inspect YouTube Shorts and Convert Your Own Creator Exports',
      datePublished: '2026-11-28',
      dateModified: '2026-12-06',
      authorName: 'MediaX Editorial Team',
    },
    includeInSitemap: true,
    sitemapPriority: '0.7',
    sitemapChangefreq: 'monthly',
  },
  {
    path: '/blog/how-to-download-videos-without-installing-apps',
    title: 'How to Download Videos Without Installing Apps | MediaX Blog',
    description:
      'Use browser-based tools to inspect direct public video links, merge Reddit video and audio, and transcode MP4 or MP3 files without desktop software.',
    keywords: [
      'Free Video Downloader Without App',
      'Fast Online Video Downloader',
      'Download Videos Online Free',
    ],
    ogType: 'article',
    robots: 'index, follow',
    breadcrumbs: [
      {name: 'Home', path: '/'},
      {name: 'Blog', path: '/blog'},
      {
        name: 'How to Download Videos Without Installing Apps',
        path: '/blog/how-to-download-videos-without-installing-apps',
      },
    ],
    schemaType: 'Article',
    articleMeta: {
      headline: 'How to Download and Convert Videos Online Without Installing Apps',
      datePublished: '2026-12-02',
      dateModified: '2026-12-06',
      authorName: 'MediaX Editorial Team',
    },
    includeInSitemap: true,
    sitemapPriority: '0.7',
    sitemapChangefreq: 'monthly',
  },
];

export const ALL_SEO_ROUTES: RouteSeoMeta[] = [
  ...CORE_ROUTE_SEO,
  ...PROGRAMMATIC_ROUTE_SEO,
  ...BLOG_ROUTE_SEO,
];

export const NOT_FOUND_SEO: RouteSeoMeta = {
  path: '/404',
  title: 'Page Not Found (404) — MediaX',
  description:
    'The page you requested could not be found. Return to the MediaX universal media downloader or explore supported platforms and tools.',
  keywords: ['MediaX'],
  ogType: 'website',
  robots: 'noindex, follow',
  breadcrumbs: [
    {name: 'Home', path: '/'},
    {name: 'Page Not Found', path: '/404'},
  ],
  schemaType: 'WebPage',
  includeInSitemap: false,
  sitemapPriority: '0.0',
  sitemapChangefreq: 'never',
};

export function findSeoForPath(pathname: string): {meta: RouteSeoMeta; isNotFound: boolean} {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  const found = ALL_SEO_ROUTES.find((r) => r.path === normalized);
  if (found) {
    return {meta: found, isNotFound: false};
  }
  return {meta: NOT_FOUND_SEO, isNotFound: true};
}

export function buildStructuredDataJsonLd(meta: RouteSeoMeta, origin: string): object[] {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const canonicalUrl = `${cleanOrigin}${meta.path === '/404' ? '' : meta.path}`;
  const schemas: object[] = [];

  // Organization Schema (consistent brand entity across site)
  schemas.push({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'MediaX',
    url: cleanOrigin,
    description:
      'Universal media downloader and FFmpeg/Sharp media converter for authorized public video, audio, and image files.',
    contactPoint: {
      '@type': 'ContactPoint',
      email: 'filmviewmedia@gmail.com',
      contactType: 'customer support',
    },
  });

  // WebSite Schema on Homepage
  if (meta.schemaType === 'WebSite') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'MediaX',
      url: cleanOrigin,
      description: meta.description,
    });
  }

  // WebApplication / SoftwareApplication Schema
  if (meta.schemaType === 'WebApplication' || meta.schemaType === 'SoftwareApplication' || meta.path === '/') {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': meta.schemaType === 'SoftwareApplication' ? 'SoftwareApplication' : 'WebApplication',
      name: meta.path === '/' ? 'MediaX Universal Media Downloader' : meta.title.replace(' | MediaX', ''),
      url: canonicalUrl,
      applicationCategory: 'MultimediaApplication',
      operatingSystem: 'All',
      description: meta.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    });
  }

  // Article Schema for Blog Posts
  if (meta.schemaType === 'Article' && meta.articleMeta) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: meta.articleMeta.headline,
      description: meta.description,
      datePublished: meta.articleMeta.datePublished,
      dateModified: meta.articleMeta.dateModified,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      author: {
        '@type': 'Organization',
        name: meta.articleMeta.authorName,
      },
      publisher: {
        '@type': 'Organization',
        name: 'MediaX',
      },
    });
  }

  // BreadcrumbList Schema
  if (meta.breadcrumbs.length > 1) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: `${cleanOrigin}${b.path}`,
      })),
    });
  }

  return schemas;
}
