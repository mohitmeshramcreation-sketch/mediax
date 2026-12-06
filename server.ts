import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import {fileURLToPath} from 'url';
import {
  cleanupExpiredTempFiles,
  enqueueProcessingJob,
  ensureTempDirectories,
  findUploadedFilePath,
  getJobOutputFile,
  getJobStatus,
  inspectLocalUploadedFile,
  UPLOAD_TEMP_DIR,
} from './server/mediaProcessor';
import {inspectPlatformUrl, PLATFORM_CAPABILITIES} from './server/platforms/registry';
import {
  createRateLimiter,
  resolveInsideDirectory,
  sanitizeFilename,
  validateSafePublicUrl,
} from './server/security';
import {
  ALL_SEO_ROUTES,
  buildStructuredDataJsonLd,
  findSeoForPath,
} from './shared/seoRegistry';
import type {MediaStreamOption} from './src/types/media';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

ensureTempDirectories();
setInterval(cleanupExpiredTempFiles, 120_000).unref();

const uploadStorage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const fileId = crypto.randomUUID();
    (req as express.Request & {mediaFileId?: string}).mediaFileId = fileId;
    const targetDir = resolveInsideDirectory(UPLOAD_TEMP_DIR, fileId);
    fs.mkdirSync(targetDir, {recursive: true});
    cb(null, targetDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().slice(0, 10);
    const base = sanitizeFilename(path.basename(file.originalname, ext), 'upload');
    cb(null, `${base}${ext}`);
  },
});

const uploadMiddleware = multer({
  storage: uploadStorage,
  limits: {
    fileSize: 500 * 1024 * 1024, // 500 MB cap to support long-duration videos safely
  },
  fileFilter: (_req, file, cb) => {
    const allowedMime =
      file.mimetype.startsWith('video/') ||
      file.mimetype.startsWith('audio/') ||
      file.mimetype.startsWith('image/');
    if (!allowedMime) {
      cb(new Error('Only video, audio, or image files are supported.'));
      return;
    }
    cb(null, true);
  },
});

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getRequestOrigin(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured) && !configured.includes('MY_APP_URL')) {
    return configured.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol;
  const host = req.get('host') || 'localhost:3000';
  return `${proto}://${host}`.replace(/\/+$/, '');
}

function buildOptionalAnalyticsTags(): string {
  const tags: string[] = [];

  const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  if (verification && /^[a-zA-Z0-9._-]+$/.test(verification) && !verification.startsWith('MY_')) {
    tags.push(`<meta name="google-site-verification" content="${escapeHtmlAttr(verification)}" />`);
  }

  const gaId = process.env.GA_MEASUREMENT_ID?.trim();
  if (gaId && /^G-[A-Z0-9]+$/i.test(gaId)) {
    tags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');</script>`
    );
  }

  const gtmId = process.env.GTM_CONTAINER_ID?.trim();
  if (gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId)) {
    tags.push(
      `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');</script>`
    );
  }

  return tags.join('\n    ');
}

function injectSeoIntoHtml(html: string, pathname: string, origin: string): {html: string; statusCode: number} {
  const {meta, isNotFound} = findSeoForPath(pathname);
  const canonicalUrl = meta.path === '/404' ? origin : `${origin}${meta.path}`;
  const schemas = buildStructuredDataJsonLd(meta, origin);
  const safeJsonLd = JSON.stringify(schemas).replace(/<\/script/gi, '<\\/script');

  const safeTitle = escapeHtmlAttr(meta.title);
  const safeDesc = escapeHtmlAttr(meta.description);
  const safeKeywords = escapeHtmlAttr(meta.keywords.join(', '));
  const safeRobots = escapeHtmlAttr(meta.robots);
  const safeCanonical = escapeHtmlAttr(canonicalUrl);
  const analyticsTags = buildOptionalAnalyticsTags();

  const updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${safeKeywords}" />`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${safeRobots}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${escapeHtmlAttr(meta.ogType)}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${safeCanonical}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${safeTitle}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${safeDesc}" />`
    )
    .replace(
      /<script\s+id="mediax-structured-data"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="mediax-structured-data" type="application/ld+json">${safeJsonLd}</script>`
    )
    .replace('<!--MEDIAX_ANALYTICS_TAGS-->', analyticsTags);

  return {
    html: updated,
    statusCode: isNotFound ? 404 : 200,
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({limit: '128kb'}));

  const apiLimiter = createRateLimiter(120);

  // 301 canonical trailing-slash normalization (excluding root '/' and '/api/*')
  app.use((req, res, next) => {
    if (
      (req.method === 'GET' || req.method === 'HEAD') &&
      req.path.length > 1 &&
      req.path.endsWith('/') &&
      !req.path.startsWith('/api/')
    ) {
      const cleanPath = req.path.replace(/\/+$/, '') || '/';
      const queryIndex = req.originalUrl.indexOf('?');
      const querySuffix = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : '';
      res.redirect(301, `${cleanPath}${querySuffix}`);
      return;
    }
    next();
  });

  // Dynamic SEO robots.txt
  app.get('/robots.txt', (req, res) => {
    const origin = getRequestOrigin(req);
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /results',
        '',
        `Sitemap: ${origin}/sitemap.xml`,
        '',
      ].join('\n')
    );
  });

  // Dynamic XML Sitemap generated from centralized SEO registry
  app.get('/sitemap.xml', (req, res) => {
    const origin = getRequestOrigin(req);
    const today = '2026-12-06';
    const entries = ALL_SEO_ROUTES.filter((r) => r.includeInSitemap)
      .map(
        (r) =>
          `  <url>\n    <loc>${escapeHtmlAttr(`${origin}${r.path}`)}</loc>\n    <lastmod>${r.articleMeta?.dateModified || today}</lastmod>\n    <changefreq>${r.sitemapChangefreq}</changefreq>\n    <priority>${r.sitemapPriority}</priority>\n  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Platform capabilities list
  app.get('/api/platforms', (_req, res) => {
    res.json({platforms: PLATFORM_CAPABILITIES});
  });

  // Universal URL inspection endpoint
  app.post('/api/inspect', apiLimiter, async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl) {
      res.status(400).json({
        code: 'INVALID_URL',
        error: 'Please paste a media link before clicking Download.',
      });
      return;
    }

    let parsed: URL;
    try {
      parsed = await validateSafePublicUrl(rawUrl);
    } catch {
      res.status(400).json({
        code: 'INVALID_URL',
        error: 'That link does not look like a valid public URL. Include https:// and try again.',
      });
      return;
    }

    try {
      const inspected = await inspectPlatformUrl(parsed);
      res.json(inspected);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'PROCESSING_FAILED';
      if (code === 'UNSUPPORTED_PLATFORM') {
        res.status(422).json({
          code: 'UNSUPPORTED_PLATFORM',
          error:
            'This domain is not yet integrated. Paste a link from a supported platform or a direct public .mp4, .mp3, .wav, .jpg, or .png media URL.',
        });
        return;
      }
      if (code === 'PRIVATE_OR_RESTRICTED') {
        res.status(403).json({
          code: 'PRIVATE_OR_RESTRICTED',
          error:
            'This content appears to be private, age-restricted, or requires login. MediaX can only access public or authorized media.',
        });
        return;
      }
      if (code === 'INVALID_URL') {
        res.status(400).json({
          code: 'INVALID_URL',
          error: 'Unable to parse this media URL. Verify the link and try again.',
        });
        return;
      }
      res.status(422).json({
        code: 'PROCESSING_FAILED',
        error:
          'Unable to retrieve media details from the source right now. Check that the link is public and try again.',
      });
    }
  });

  // Authorized local file upload for real FFmpeg / Sharp video, audio & image processing
  app.post('/api/upload', apiLimiter, (req, res) => {
    uploadMiddleware.single('file')(req, res, async (err) => {
      if (err) {
        res.status(400).json({
          code: 'PROCESSING_FAILED',
          error: err instanceof Error ? err.message : 'File upload failed.',
        });
        return;
      }

      const file = req.file;
      const fileId = (req as express.Request & {mediaFileId?: string}).mediaFileId;
      if (!file || !fileId) {
        res.status(400).json({
          code: 'PROCESSING_FAILED',
          error: 'Please select a video, audio, or image file to process.',
        });
        return;
      }

      try {
        const inspected = await inspectLocalUploadedFile({
          fileId,
          filePath: file.path,
          originalName: file.originalname,
          mimeType: file.mimetype,
          sizeBytes: file.size,
        });
        res.json(inspected);
      } catch (inspectErr) {
        fs.rmSync(path.dirname(file.path), {recursive: true, force: true});
        res.status(422).json({
          code: 'PROCESSING_FAILED',
          error:
            inspectErr instanceof Error
              ? inspectErr.message
              : 'Could not read media streams from the uploaded file.',
        });
      }
    });
  });

  // Enqueue FFmpeg / Sharp background job
  app.post('/api/jobs', apiLimiter, async (req, res) => {
    const title = typeof req.body?.title === 'string' ? req.body.title : 'mediax-export';
    const durationSeconds =
      typeof req.body?.durationSeconds === 'number' ? req.body.durationSeconds : undefined;
    const stream = req.body?.stream as MediaStreamOption | undefined;

    if (!stream || typeof stream !== 'object' || !stream.ext || !stream.mode) {
      res.status(400).json({error: 'Invalid processing option requested.'});
      return;
    }

    let uploadedFilePath: string | undefined;
    if (stream.isUploadedFile && stream.uploadedFileId) {
      const found = findUploadedFilePath(stream.uploadedFileId);
      if (!found) {
        res.status(404).json({
          error: 'Temporary uploaded file expired. Please re-upload your file to process.',
        });
        return;
      }
      uploadedFilePath = found;
    } else if (stream.sourceUrl) {
      try {
        await validateSafePublicUrl(stream.sourceUrl);
        if (stream.audioSourceUrl) {
          await validateSafePublicUrl(stream.audioSourceUrl);
        }
      } catch {
        res.status(400).json({error: 'Source media URL is not valid or public.'});
        return;
      }
    } else {
      res.status(400).json({error: 'No authorized media source was provided.'});
      return;
    }

    const job = enqueueProcessingJob({
      title,
      stream,
      durationSeconds,
      uploadedFilePath,
    });

    res.status(202).json(job);
  });

  // Poll background job progress
  app.get('/api/jobs/:jobId', (req, res) => {
    const jobId = req.params.jobId.replace(/[^a-zA-Z0-9-]/g, '');
    const status = getJobStatus(jobId);
    if (!status) {
      res.status(404).json({error: 'Processing job not found or expired.'});
      return;
    }
    res.json(status);
  });

  // Download completed file from temp workspace
  app.get('/api/jobs/:jobId/file', (req, res) => {
    const jobId = req.params.jobId.replace(/[^a-zA-Z0-9-]/g, '');
    const file = getJobOutputFile(jobId);
    if (!file) {
      res.status(404).json({error: 'Processed file not found or expired.'});
      return;
    }
    res.download(file.path, file.filename);
  });

  // Contact form submission endpoint
  app.post('/api/contact', apiLimiter, (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const subject = typeof req.body?.subject === 'string' ? req.body.subject.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
      res.status(400).json({
        error: 'Please enter your name, a valid email address, and a message (at least 10 characters).',
      });
      return;
    }

    const recipient = 'filmviewmedia@gmail.com';
    const mailSubject = `[MediaX] ${subject || 'General Inquiry'} — ${name}`;
    const mailBody = `From: ${name} (${email})\nTopic: ${subject || 'General Inquiry'}\n\n${message}`;
    const mailtoUri = `mailto:${recipient}?subject=${encodeURIComponent(mailSubject)}&body=${encodeURIComponent(mailBody)}`;

    res.json({
      ok: true,
      recipient,
      mailtoUri,
      subject: subject || 'General Inquiry',
      message: `Your email to ${recipient} is ready. Complete sending it in your email app or write directly to ${recipient}.`,
    });
  });

  // Return JSON 404 for unknown /api/* endpoints instead of falling through to HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({error: 'API endpoint not found.'});
  });

  // Global JSON error fallback
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (res.headersSent) {
      next(err);
      return;
    }
    res.status(500).json({
      code: 'SERVER_ERROR',
      error: 'A temporary server error occurred. Please try again in a moment.',
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      try {
        const templatePath = path.join(__dirname, 'index.html');
        const rawTemplate = fs.readFileSync(templatePath, 'utf8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawTemplate);
        const origin = getRequestOrigin(req);
        const {html, statusCode} = injectSeoIntoHtml(transformed, req.path, origin);
        res.status(statusCode).setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distPath = path.join(__dirname, 'dist');
    const distHtmlPath = path.join(distPath, 'index.html');
    app.use(express.static(distPath, {index: false}));
    app.get('*', (req, res) => {
      const template = fs.readFileSync(distHtmlPath, 'utf8');
      const origin = getRequestOrigin(req);
      const {html, statusCode} = injectSeoIntoHtml(template, req.path, origin);
      res.status(statusCode).setHeader('Content-Type', 'text/html; charset=utf-8').end(html);
    });
  }

  app.listen(3000, '0.0.0.0', () => {
    console.log('MediaX server listening on http://0.0.0.0:3000');
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
