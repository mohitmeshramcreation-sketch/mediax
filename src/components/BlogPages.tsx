import {findSeoForPath} from '../../shared/seoRegistry';
import {BLOG_ARTICLES, type BlogArticle} from '../data/blogArticles';
import type {InspectedMedia, MediaStreamOption} from '../types/media';
import {Breadcrumbs} from './Breadcrumbs';
import type {AppRoute} from './Header';
import {UniversalUrlBar} from './UniversalUrlBar';

interface BlogProps {
  onNavigate: (route: AppRoute) => void;
  onOpenResults: (media: InspectedMedia, autoDownloadStream?: MediaStreamOption) => void;
}

export function BlogIndexPage({onNavigate, onOpenResults}: BlogProps) {
  const {meta} = findSeoForPath('/blog');

  return (
    <main className="flex-1">
      <section className="py-section-sm bg-surface-container-low border-b border-outline-variant/60">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-md">
          <Breadcrumbs items={meta.breadcrumbs} onNavigate={onNavigate} />

          <div className="inline-flex items-center gap-gutter-sm px-gutter-md py-1 rounded-full bg-secondary-container text-on-secondary-container w-fit">
            <span className="font-label text-label-sm">MediaX Guides &amp; Blog</span>
          </div>

          <h1 className="font-headline text-headline-lg-mobile md:text-display-lg text-on-surface text-balance">
            Social Media &amp; Video Conversion Guides
          </h1>

          <p className="text-body-lg text-on-surface-variant max-w-3xl text-pretty">
            Practical tutorials on saving your own Instagram Reels, Stories, and YouTube Shorts responsibly, converting MP4 resolutions, and extracting crisp MP3 or WAV audio without extra software.
          </p>

          <div className="pt-gutter-sm max-w-3xl">
            <UniversalUrlBar inputId="blog-index-url" compact onInspected={onOpenResults} />
          </div>
        </div>
      </section>

      <section className="py-section-sm bg-surface">
        <div className="max-w-5xl mx-auto px-gutter-md sm:px-page-margin grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {BLOG_ARTICLES.map((article) => (
            <article
              key={article.slug}
              className="rounded-xl border border-outline-variant bg-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md hover:border-primary/60 transition-colors"
            >
              <div className="flex flex-col gap-gutter-sm">
                <p className="font-label text-label-sm text-on-surface-variant">
                  {article.category} · {article.publishedDate} · {article.readTime}
                </p>
                <h2 className="font-headline text-headline-sm text-on-surface text-balance">
                  <a
                    href={article.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(article.path as AppRoute);
                    }}
                    className="hover:text-primary transition-colors"
                  >
                    {article.title}
                  </a>
                </h2>
                <p className="text-body-sm text-on-surface-variant text-pretty">{article.excerpt}</p>
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant/60 flex items-center justify-between gap-gutter-sm">
                <a
                  href={article.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(article.path as AppRoute);
                  }}
                  className="inline-flex items-center gap-1 font-label text-label-md text-primary hover:text-primary-container"
                >
                  <span>Read full guide</span>
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    arrow_forward
                  </span>
                </a>
                <a
                  href={article.relatedDownloader.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(article.relatedDownloader.path as AppRoute);
                  }}
                  className="font-label text-label-sm text-on-surface-variant hover:text-primary"
                >
                  {article.relatedDownloader.label}
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

interface BlogArticlePageProps extends BlogProps {
  article: BlogArticle;
}

export function BlogArticlePage({article, onNavigate, onOpenResults}: BlogArticlePageProps) {
  const {meta} = findSeoForPath(article.path);
  const otherArticles = BLOG_ARTICLES.filter((a) => a.slug !== article.slug).slice(0, 3);

  return (
    <main className="flex-1">
      <section className="py-section-sm bg-surface-container-low border-b border-outline-variant/60">
        <div className="max-w-4xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-md">
          <Breadcrumbs items={meta.breadcrumbs} onNavigate={onNavigate} />

          <p className="font-label text-label-md text-primary">
            {article.category} · {article.publishedDate} · {article.readTime}
          </p>

          <h1 className="font-headline text-headline-lg-mobile md:text-display-lg text-on-surface text-balance">
            {article.title}
          </h1>

          <p className="text-body-lg text-on-surface-variant text-pretty">{article.excerpt}</p>
        </div>
      </section>

      <article className="py-section-sm bg-surface">
        <div className="max-w-4xl mx-auto px-gutter-md sm:px-page-margin flex flex-col gap-gutter-xl">
          {article.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-on-surface">{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-body-md text-on-surface-variant text-pretty">
                  {p}
                </p>
              ))}
              {section.subpoints && (
                <div className="grid grid-cols-1 gap-gutter-sm pt-gutter-xs">
                  {section.subpoints.map((sp) => (
                    <div
                      key={sp.title}
                      className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-col gap-1"
                    >
                      <h3 className="font-title text-title-md text-on-surface">{sp.title}</h3>
                      <p className="text-body-sm text-on-surface-variant text-pretty">{sp.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ))}

          {/* Embedded Universal Input CTA */}
          <section className="rounded-xl border border-outline-variant bg-surface-container-low p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-sm text-on-surface">
                Try the Universal MediaX Inspector
              </h2>
              <p className="text-body-sm text-on-surface-variant">
                Paste any public media link below or visit our dedicated tool page.
              </p>
            </div>
            <UniversalUrlBar
              inputId={`article-url-${article.slug}`}
              compact
              onInspected={onOpenResults}
            />
            <div>
              <a
                href={article.relatedDownloader.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(article.relatedDownloader.path as AppRoute);
                }}
                className="inline-flex items-center gap-1.5 font-label text-label-md text-primary hover:text-primary-container"
              >
                <span>{article.relatedDownloader.label}</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  arrow_forward
                </span>
              </a>
            </div>
          </section>

          {/* Article FAQs */}
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-on-surface">Common Questions</h2>
            {article.faqs.map((faq, idx) => (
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
          </section>

          {/* More Guides */}
          <section className="pt-gutter-lg border-t border-outline-variant/60 flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-on-surface">More MediaX Guides</h2>
              <a
                href="/blog"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/blog');
                }}
                className="font-label text-label-md text-primary hover:text-primary-container"
              >
                View all articles
              </a>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              {otherArticles.map((other) => (
                <a
                  key={other.slug}
                  href={other.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(other.path as AppRoute);
                  }}
                  className="rounded-lg border border-outline-variant bg-surface-container-lowest p-gutter-md flex flex-col gap-1 hover:border-primary/60 transition-colors"
                >
                  <span className="font-label text-label-sm text-on-surface-variant">{other.category}</span>
                  <span className="font-title text-title-md text-on-surface">{other.title}</span>
                </a>
              ))}
            </div>
          </section>
        </div>
      </article>
    </main>
  );
}
