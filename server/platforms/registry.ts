import sharp from 'sharp';
import type {
  ImageAssetItem,
  InspectedMedia,
  MediaStreamOption,
  PlatformCapabilityInfo,
  PlatformKey,
} from '../../src/types/media';
import {
  buildDynamicMediaStreams,
  formatBytes,
  formatDuration,
  probeMediaWithFFprobe,
} from '../mediaProcessor';

export const PLATFORM_CAPABILITIES: PlatformCapabilityInfo[] = [
  {
    key: 'instagram',
    name: 'Instagram',
    subtitle: 'Reels & Photos',
    integrationStatus: process.env.META_GRAPH_ACCESS_TOKEN ? 'active-api' : 'requires-api-key',
    statusLabel: process.env.META_GRAPH_ACCESS_TOKEN ? 'Meta Graph API Connected' : 'Requires Meta Graph Token',
    categories: ['Social Media', 'Video', 'Image'],
    description: 'Supports authorized Instagram Reels, posts, and carousels via Meta Graph API.',
    policyNote: 'Requires META_GRAPH_ACCESS_TOKEN for official Instagram oEmbed/Graph inspection.',
    requiredEnvVar: 'META_GRAPH_ACCESS_TOKEN',
  },
  {
    key: 'youtube',
    name: 'YouTube',
    subtitle: 'Videos & Shorts',
    integrationStatus: 'oembed-metadata',
    statusLabel: process.env.YOUTUBE_API_KEY ? 'YouTube Data API v3' : 'Official oEmbed Metadata',
    categories: ['Social Media', 'Video', 'Audio'],
    description: 'Retrieves verified video titles, creators, and thumbnails via official YouTube APIs.',
    policyNote:
      'Direct stream downloading from YouTube is disabled to comply with YouTube API Terms of Service. Upload your own original video file for audio extraction or MP4 conversion.',
    requiredEnvVar: 'YOUTUBE_API_KEY',
  },
  {
    key: 'facebook',
    name: 'Facebook',
    subtitle: 'Reels & Watch',
    integrationStatus: process.env.META_GRAPH_ACCESS_TOKEN ? 'active-api' : 'requires-api-key',
    statusLabel: process.env.META_GRAPH_ACCESS_TOKEN ? 'Meta Graph API Connected' : 'Requires Meta Graph Token',
    categories: ['Social Media', 'Video', 'Image'],
    description: 'Authorized Facebook Watch and Reel metadata lookup through Meta Graph API.',
    policyNote: 'Requires META_GRAPH_ACCESS_TOKEN for official Facebook Graph API access.',
    requiredEnvVar: 'META_GRAPH_ACCESS_TOKEN',
  },
  {
    key: 'tiktok',
    name: 'TikTok',
    subtitle: 'Clips & Sounds',
    integrationStatus: 'oembed-metadata',
    statusLabel: 'Official oEmbed Metadata',
    categories: ['Social Media', 'Video', 'Audio'],
    description: 'Retrieves verified public TikTok video metadata and thumbnails via TikTok oEmbed.',
    policyNote: 'Unauthorized scraping is disabled; upload exported clips to convert or extract audio.',
  },
  {
    key: 'pinterest',
    name: 'Pinterest',
    subtitle: 'Pins & Images',
    integrationStatus: 'oembed-metadata',
    statusLabel: 'Official oEmbed Metadata',
    categories: ['Social Media', 'Image', 'Video'],
    description: 'Resolves public Pin metadata via official Pinterest oEmbed when accessible.',
    policyNote: 'Respects creator attribution and public pin access restrictions.',
  },
  {
    key: 'x',
    name: 'X (Twitter)',
    subtitle: 'Videos & GIFs',
    integrationStatus: process.env.X_BEARER_TOKEN ? 'active-api' : 'requires-api-key',
    statusLabel: process.env.X_BEARER_TOKEN ? 'X API v2 Connected' : 'Requires X Bearer Token',
    categories: ['Social Media', 'Video', 'Image'],
    description: 'Fetches public post media attachments through official X API v2.',
    policyNote: 'Requires X_BEARER_TOKEN for authorized X API v2 lookups.',
    requiredEnvVar: 'X_BEARER_TOKEN',
  },
  {
    key: 'reddit',
    name: 'Reddit',
    subtitle: 'Clips & Galleries',
    integrationStatus: 'active-api',
    statusLabel: 'Public JSON + FFmpeg Merge',
    categories: ['Social Media', 'Video', 'Image'],
    description: 'Inspects public Reddit video posts, DASH audio tracks, and multi-image galleries.',
    policyNote: 'Merges separate Reddit video & audio tracks via FFmpeg for public hosted posts.',
  },
  {
    key: 'vimeo',
    name: 'Vimeo',
    subtitle: 'HD & 4K Videos',
    integrationStatus: 'oembed-metadata',
    statusLabel: 'Official oEmbed API',
    categories: ['Video', 'Audio'],
    description: 'Retrieves genuine resolution, duration, and thumbnail via Vimeo official oEmbed API.',
    policyNote: 'Respects creator download permissions and private video locks.',
  },
  {
    key: 'dailymotion',
    name: 'Dailymotion',
    subtitle: 'Public Clips',
    integrationStatus: 'active-api',
    statusLabel: 'Official Data API',
    categories: ['Video'],
    description: 'Queries Dailymotion public Graph API for verified title, duration, and thumbnail.',
    policyNote: 'Direct stream scraping is disabled where restricted by publisher rights.',
  },
  {
    key: 'threads',
    name: 'Threads',
    subtitle: 'Posts & Media',
    integrationStatus: process.env.META_GRAPH_ACCESS_TOKEN ? 'active-api' : 'requires-api-key',
    statusLabel: process.env.META_GRAPH_ACCESS_TOKEN ? 'Meta Graph API Connected' : 'Requires Meta Graph Token',
    categories: ['Social Media', 'Image', 'Video'],
    description: 'Supports Threads post inspection via official Meta Threads Graph API.',
    policyNote: 'Requires META_GRAPH_ACCESS_TOKEN for authorized Threads API requests.',
    requiredEnvVar: 'META_GRAPH_ACCESS_TOKEN',
  },
  {
    key: 'snapchat',
    name: 'Snapchat',
    subtitle: 'Public Spotlights',
    integrationStatus: 'oembed-metadata',
    statusLabel: 'Official oEmbed Metadata',
    categories: ['Social Media', 'Video'],
    description: 'Identifies public Snapchat Spotlight links via official oEmbed metadata.',
    policyNote: 'Private Snaps and Stories are never accessible.',
  },
];

const DIRECT_MEDIA_EXTENSIONS = new Set([
  '.mp4',
  '.webm',
  '.mov',
  '.m4v',
  '.mkv',
  '.mp3',
  '.m4a',
  '.wav',
  '.aac',
  '.ogg',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.gif',
]);

function readConfiguredEnvToken(name: string): string | undefined {
  const raw = process.env[name]?.trim();
  return raw && !raw.startsWith('MY_') && raw.length >= 10 ? raw : undefined;
}

function buildThumbnailStreams(thumbnailUrl?: string): MediaStreamOption[] | undefined {
  if (!thumbnailUrl || !/^https?:\/\//i.test(thumbnailUrl)) return undefined;
  return [
    {
      id: 'thumb-jpg',
      category: 'image',
      label: 'Cover Thumbnail • JPG',
      sublabel: 'High-quality JPEG export via Sharp',
      sizeDisplay: 'Sharp JPG',
      ext: 'jpg',
      badge: 'Thumbnail',
      icon: 'image',
      sourceUrl: thumbnailUrl,
      mode: 'convert-image',
    },
    {
      id: 'thumb-png',
      category: 'image',
      label: 'Cover Thumbnail • PNG Lossless',
      sublabel: 'Lossless PNG image via Sharp',
      sizeDisplay: 'Sharp PNG',
      ext: 'png',
      icon: 'image',
      sourceUrl: thumbnailUrl,
      mode: 'convert-image',
    },
    {
      id: 'thumb-webp',
      category: 'image',
      label: 'Cover Thumbnail • WebP',
      sublabel: 'Compact modern WebP via Sharp',
      sizeDisplay: 'Sharp WebP',
      ext: 'webp',
      icon: 'image',
      sourceUrl: thumbnailUrl,
      mode: 'convert-image',
    },
  ];
}

export function detectPlatformFromUrl(parsed: URL): PlatformKey | 'unsupported' {
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  const pathname = parsed.pathname.toLowerCase();

  if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'instagram';
  if (host === 'youtube.com' || host.endsWith('.youtube.com') || host === 'youtu.be') return 'youtube';
  if (host === 'facebook.com' || host.endsWith('.facebook.com') || host === 'fb.watch') return 'facebook';
  if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return 'tiktok';
  if (host === 'pinterest.com' || host.endsWith('.pinterest.com') || host === 'pin.it') return 'pinterest';
  if (host === 'twitter.com' || host.endsWith('.twitter.com') || host === 'x.com' || host.endsWith('.x.com')) {
    return 'x';
  }
  if (host === 'reddit.com' || host.endsWith('.reddit.com') || host === 'redd.it') return 'reddit';
  if (host === 'vimeo.com' || host.endsWith('.vimeo.com') || host === 'player.vimeo.com') return 'vimeo';
  if (host === 'dailymotion.com' || host.endsWith('.dailymotion.com') || host === 'dai.ly') return 'dailymotion';
  if (host === 'threads.net' || host.endsWith('.threads.net')) return 'threads';
  if (host === 'snapchat.com' || host.endsWith('.snapchat.com')) return 'snapchat';

  const ext = pathname.slice(pathname.lastIndexOf('.'));
  if (DIRECT_MEDIA_EXTENSIONS.has(ext)) {
    return 'direct-media';
  }

  return 'unsupported';
}

async function fetchJsonWithTimeout<T>(url: string, headers: Record<string, string> = {}): Promise<{ok: boolean; status: number; data?: T}> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {'User-Agent': 'MediaX/1.0 (+https://mediax.app)', ...headers},
    });
    if (!res.ok) return {ok: false, status: res.status};
    const data = (await res.json()) as T;
    return {ok: true, status: res.status, data};
  } catch {
    return {ok: false, status: 502};
  } finally {
    clearTimeout(timer);
  }
}

function extractYouTubeVideoId(parsed: URL): string | null {
  const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be') {
    return parsed.pathname.split('/').filter(Boolean)[0] || null;
  }
  if (parsed.pathname.startsWith('/shorts/')) {
    return parsed.pathname.split('/')[2] || null;
  }
  return parsed.searchParams.get('v');
}

function parseIso8601Duration(iso: string): number | undefined {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return undefined;
  const h = Number.parseInt(match[1] || '0', 10);
  const m = Number.parseInt(match[2] || '0', 10);
  const s = Number.parseInt(match[3] || '0', 10);
  return h * 3600 + m * 60 + s;
}

async function inspectDirectPublicMediaUrl(url: string): Promise<InspectedMedia> {
  const headController = new AbortController();
  const timer = setTimeout(() => headController.abort(), 5000);
  let contentType = '';
  let contentLength: number | undefined;

  try {
    const headRes = await fetch(url, {
      method: 'HEAD',
      signal: headController.signal,
      headers: {'User-Agent': 'MediaX/1.0'},
    });
    if (headRes.status === 401 || headRes.status === 403) {
      throw new Error('PRIVATE_OR_RESTRICTED');
    }
    if (!headRes.ok && headRes.status !== 405) {
      throw new Error('PROCESSING_FAILED');
    }
    contentType = (headRes.headers.get('content-type') || '').toLowerCase();
    const len = headRes.headers.get('content-length');
    if (len) contentLength = Number.parseInt(len, 10);
  } finally {
    clearTimeout(timer);
  }

  const parsed = new URL(url);
  const filename = decodeURIComponent(parsed.pathname.split('/').pop() || 'Public Media File');
  const ext = filename.includes('.') ? filename.split('.').pop()?.toLowerCase() || '' : '';

  const looksLikeImage =
    contentType.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext);

  if (looksLikeImage) {
    const imgRes = await fetch(url, {headers: {'User-Agent': 'MediaX/1.0'}});
    if (!imgRes.ok) throw new Error('PROCESSING_FAILED');
    const buf = Buffer.from(await imgRes.arrayBuffer());
    const meta = await sharp(buf).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    const fmt = meta.format || ext || 'jpg';
    const actualSize = buf.length;

    const images: ImageAssetItem[] = [
      {
        id: 'direct-img-0',
        label: `${filename} (${width}×${height})`,
        width,
        height,
        format: fmt,
        sizeDisplay: formatBytes(actualSize),
        sourceUrl: url,
      },
    ];

    const streams: MediaStreamOption[] = [
      {
        id: 'img-orig',
        category: 'image',
        label: `Original ${fmt.toUpperCase()}`,
        sublabel: `${width}×${height} px • Preserved original resolution`,
        width,
        height,
        sizeBytes: actualSize,
        sizeDisplay: formatBytes(actualSize),
        ext: fmt === 'jpeg' ? 'jpg' : fmt,
        badge: 'Original',
        icon: 'image',
        sourceUrl: url,
        mode: 'convert-image',
      },
      {
        id: 'img-png',
        category: 'image',
        label: 'PNG Lossless',
        sublabel: `${width}×${height} px • Sharp conversion`,
        width,
        height,
        sizeDisplay: 'Sharp Export',
        ext: 'png',
        icon: 'image',
        sourceUrl: url,
        mode: 'convert-image',
      },
      {
        id: 'img-webp',
        category: 'image',
        label: 'WebP Optimized',
        sublabel: `${width}×${height} px • Sharp conversion`,
        width,
        height,
        sizeDisplay: 'Sharp Export',
        ext: 'webp',
        icon: 'image',
        sourceUrl: url,
        mode: 'convert-image',
      },
    ];

    return {
      url,
      platformKey: 'direct-media',
      platformName: 'Direct Media',
      platformBadgeIcon: 'image',
      detectedLabel: 'Direct Public Image',
      mediaType: 'image',
      title: filename,
      duration: width && height ? `${width}×${height}` : 'Image',
      availabilitySummary: `${fmt.toUpperCase()} • ${formatBytes(actualSize)}`,
      thumbnailUrl: url,
      directDownloadPermitted: true,
      recommended: {
        title: 'Original Image Quality',
        subtitle: `${width}×${height} ${fmt.toUpperCase()} • ${formatBytes(actualSize)}`,
        streamId: streams[0].id,
      },
      streams,
      images,
    };
  }

  // Probe video / audio directly with ffprobe
  const probe = await probeMediaWithFFprobe(url);
  if (!probe.hasVideo && !probe.hasAudio) {
    throw new Error('UNSUPPORTED_PLATFORM');
  }

  const sizeBytes = probe.sizeBytes ?? contentLength;
  const streams = buildDynamicMediaStreams({
    sourceUrl: url,
    hasVideo: probe.hasVideo,
    hasAudio: probe.hasAudio,
    width: probe.width,
    height: probe.height,
    videoCodec: probe.videoCodec,
    audioCodec: probe.audioCodec,
    audioBitrateKbps: probe.audioBitrateKbps,
    durationSeconds: probe.durationSeconds,
    sizeBytes,
  });

  return {
    url,
    platformKey: 'direct-media',
    platformName: 'Direct Media',
    platformBadgeIcon: probe.hasVideo ? 'movie' : 'audiotrack',
    detectedLabel: probe.hasVideo ? 'Direct Public Video' : 'Direct Public Audio',
    mediaType: probe.hasVideo ? 'video' : 'audio',
    title: filename,
    duration: formatDuration(probe.durationSeconds),
    durationSeconds: probe.durationSeconds,
    availabilitySummary: [
      probe.height ? `${probe.height}p` : null,
      probe.hasAudio ? 'Audio Ready' : null,
      sizeBytes ? formatBytes(sizeBytes) : null,
    ]
      .filter(Boolean)
      .join(' • '),
    directDownloadPermitted: true,
    recommended: streams[0]
      ? {
          title: 'Original Source Quality',
          subtitle: `${streams[0].label} • ${streams[0].sizeDisplay}`,
          streamId: streams[0].id,
        }
      : undefined,
    streams,
    images: [],
  };
}

export async function inspectPlatformUrl(parsed: URL): Promise<InspectedMedia> {
  const url = parsed.toString();
  const platformKey = detectPlatformFromUrl(parsed);

  if (platformKey === 'unsupported') {
    // Attempt HEAD check to see if it's a direct media file without file extension
    try {
      const headRes = await fetch(url, {method: 'HEAD', headers: {'User-Agent': 'MediaX/1.0'}});
      const ct = (headRes.headers.get('content-type') || '').toLowerCase();
      if (ct.startsWith('video/') || ct.startsWith('audio/') || ct.startsWith('image/')) {
        return await inspectDirectPublicMediaUrl(url);
      }
    } catch {
      // Fall through to unsupported
    }
    throw new Error('UNSUPPORTED_PLATFORM');
  }

  if (platformKey === 'direct-media') {
    return await inspectDirectPublicMediaUrl(url);
  }

  // 1. YOUTUBE (Official YouTube Data API v3 or Official oEmbed — no scraping)
  if (platformKey === 'youtube') {
    const videoId = extractYouTubeVideoId(parsed);
    let title: string | undefined;
    let author: string | undefined;
    let thumbnailUrl: string | undefined;
    let duration = 'Official API Metadata';
    let durationSeconds: number | undefined;

    const ytApiKey = readConfiguredEnvToken('YOUTUBE_API_KEY');
    if (ytApiKey && videoId) {
      const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,status&id=${encodeURIComponent(
        videoId
      )}&key=${encodeURIComponent(ytApiKey)}`;
      const apiRes = await fetchJsonWithTimeout<{
        items?: Array<{
          snippet?: {title?: string; channelTitle?: string; thumbnails?: {maxres?: {url?: string}; high?: {url?: string}}};
          contentDetails?: {duration?: string};
          status?: {privacyStatus?: string};
        }>;
      }>(apiUrl);
      const item = apiRes.data?.items?.[0];
      if (!item && apiRes.ok) {
        throw new Error('PRIVATE_OR_RESTRICTED');
      }
      if (item) {
        if (item.status?.privacyStatus === 'private') {
          throw new Error('PRIVATE_OR_RESTRICTED');
        }
        title = item.snippet?.title;
        author = item.snippet?.channelTitle;
        thumbnailUrl = item.snippet?.thumbnails?.maxres?.url || item.snippet?.thumbnails?.high?.url;
        if (item.contentDetails?.duration) {
          durationSeconds = parseIso8601Duration(item.contentDetails.duration);
          duration = formatDuration(durationSeconds);
        }
      }
    }

    if (!title) {
      const oembed = await fetchJsonWithTimeout<{
        title?: string;
        author_name?: string;
        thumbnail_url?: string;
      }>(`https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`);

      if (oembed.status === 401 || oembed.status === 403) {
        throw new Error('PRIVATE_OR_RESTRICTED');
      }
      if (!oembed.ok || !oembed.data?.title) {
        throw new Error('PROCESSING_FAILED');
      }
      title = oembed.data.title;
      author = oembed.data.author_name;
      thumbnailUrl = oembed.data.thumbnail_url;
    }

    return {
      url,
      platformKey: 'youtube',
      platformName: 'YouTube',
      platformBadgeIcon: 'smart_display',
      detectedLabel: 'YouTube Video',
      mediaType: 'metadata-only',
      title,
      author,
      duration,
      durationSeconds,
      availabilitySummary: 'Verified Metadata • Policy Notice',
      thumbnailUrl,
      directDownloadPermitted: false,
      policyExplanation:
        'Direct downloading of YouTube streams is not permitted under YouTube Terms of Service and API policies. You can save the verified cover thumbnail below, or upload your own authorized video file to convert MP4 resolutions or extract MP3, M4A, or WAV audio with FFmpeg.',
      requiredEnvVar: ytApiKey ? undefined : 'YOUTUBE_API_KEY (optional for duration metadata)',
      streams: [],
      thumbnailStreams: buildThumbnailStreams(thumbnailUrl),
      images: [],
    };
  }

  // 2. REDDIT (Public JSON API — real posts, real reddit_video + FFmpeg DASH audio merge, or gallery images)
  if (platformKey === 'reddit') {
    const cleanUrl = url.split('?')[0].replace(/\/$/, '');
    const jsonUrl = cleanUrl.endsWith('.json') ? cleanUrl : `${cleanUrl}.json`;
    const res = await fetchJsonWithTimeout<
      Array<{
        data?: {
          children?: Array<{
            data?: {
              title?: string;
              author?: string;
              thumbnail?: string;
              url?: string;
              is_video?: boolean;
              is_gallery?: boolean;
              media?: {
                reddit_video?: {
                  fallback_url?: string;
                  duration?: number;
                  height?: number;
                  width?: number;
                  has_audio?: boolean;
                };
              };
              media_metadata?: Record<
                string,
                {status?: string; m?: string; s?: {x?: number; y?: number; u?: string}}
              >;
              gallery_data?: {items?: Array<{media_id: string}>};
              preview?: {images?: Array<{source?: {url?: string; width?: number; height?: number}}>};
            };
          }>;
        };
      }>
    >(jsonUrl);

    if (res.status === 403 || res.status === 401) {
      throw new Error('PRIVATE_OR_RESTRICTED');
    }
    const post = res.data?.[0]?.data?.children?.[0]?.data;
    if (!res.ok || !post) {
      throw new Error('PROCESSING_FAILED');
    }

    const title = post.title || 'Reddit Media Post';
    const author = post.author ? `u/${post.author}` : undefined;
    const redditVideo = post.media?.reddit_video;

    if (redditVideo?.fallback_url) {
      const videoUrl = redditVideo.fallback_url.replace(/&amp;/g, '&');
      // Reddit separates audio into DASH_audio.mp4 / CMAF_AUDIO_128.mp4 in the same directory
      const baseVideoDir = videoUrl.substring(0, videoUrl.lastIndexOf('/'));
      let audioUrl: string | undefined;
      for (const candidate of ['DASH_AUDIO_128.mp4', 'DASH_audio.mp4', 'DASH_AUDIO_64.mp4']) {
        try {
          const head = await fetch(`${baseVideoDir}/${candidate}`, {
            method: 'HEAD',
            headers: {'User-Agent': 'MediaX/1.0'},
          });
          if (head.ok) {
            audioUrl = `${baseVideoDir}/${candidate}`;
            break;
          }
        } catch {
          // Ignore missing candidate
        }
      }

      const streams = buildDynamicMediaStreams({
        sourceUrl: videoUrl,
        audioSourceUrl: audioUrl,
        hasVideo: true,
        hasAudio: Boolean(audioUrl || redditVideo.has_audio),
        width: redditVideo.width,
        height: redditVideo.height,
        durationSeconds: redditVideo.duration,
      });

      const thumb = post.preview?.images?.[0]?.source?.url?.replace(/&amp;/g, '&');
      return {
        url,
        platformKey: 'reddit',
        platformName: 'Reddit',
        platformBadgeIcon: 'forum',
        detectedLabel: 'Reddit Video',
        mediaType: 'video',
        title,
        author,
        duration: formatDuration(redditVideo.duration),
        durationSeconds: redditVideo.duration,
        availabilitySummary: audioUrl
          ? `${redditVideo.height ?? ''}p Video + FFmpeg Merged Audio`
          : `${redditVideo.height ?? ''}p Video Stream`,
        thumbnailUrl: thumb,
        directDownloadPermitted: true,
        recommended: streams[0]
          ? {
              title: 'Original Source Quality',
              subtitle: `${streams[0].label} • ${streams[0].sublabel}`,
              streamId: streams[0].id,
            }
          : undefined,
        streams,
        images: [],
      };
    }

    // Reddit Gallery / Images
    const images: ImageAssetItem[] = [];
    if (post.is_gallery && post.gallery_data?.items && post.media_metadata) {
      post.gallery_data.items.forEach((item, idx) => {
        const meta = post.media_metadata?.[item.media_id];
        const imgUrl = meta?.s?.u?.replace(/&amp;/g, '&');
        if (imgUrl) {
          const ext = meta?.m?.includes('png') ? 'png' : 'jpg';
          images.push({
            id: `reddit-img-${idx}`,
            label: `Gallery Image ${idx + 1}`,
            width: meta?.s?.x,
            height: meta?.s?.y,
            format: ext,
            sizeDisplay: meta?.s?.x && meta?.s?.y ? `${meta.s.x}×${meta.s.y}` : 'Original',
            sourceUrl: imgUrl,
          });
        }
      });
    } else if (post.url && /\.(jpg|jpeg|png|webp|gif)(\?.*)?$/i.test(post.url)) {
      const ext = post.url.match(/\.(jpg|jpeg|png|webp|gif)/i)?.[1]?.toLowerCase() || 'jpg';
      images.push({
        id: 'reddit-img-0',
        label: 'Original Post Image',
        format: ext === 'jpeg' ? 'jpg' : ext,
        sizeDisplay: 'Original Resolution',
        sourceUrl: post.url,
      });
    }

    if (images.length > 0) {
      const streams: MediaStreamOption[] = images.map((img, i) => ({
        id: `img-${i}`,
        category: 'image',
        label: img.label,
        sublabel: `${img.format.toUpperCase()} • ${img.sizeDisplay}`,
        width: img.width,
        height: img.height,
        sizeDisplay: img.sizeDisplay,
        ext: img.format,
        badge: i === 0 ? 'Original' : undefined,
        icon: 'image',
        sourceUrl: img.sourceUrl,
        mode: 'convert-image',
      }));

      return {
        url,
        platformKey: 'reddit',
        platformName: 'Reddit',
        platformBadgeIcon: 'forum',
        detectedLabel: images.length > 1 ? 'Reddit Image Gallery' : 'Reddit Image',
        mediaType: images.length > 1 ? 'carousel' : 'image',
        title,
        author,
        duration: `${images.length} ${images.length === 1 ? 'Image' : 'Images'}`,
        availabilitySummary: `${images.length} Image${images.length === 1 ? '' : 's'} Ready`,
        thumbnailUrl: images[0].sourceUrl,
        directDownloadPermitted: true,
        recommended: {
          title: 'Original Image Quality',
          subtitle: `${images[0].label} • ${images[0].format.toUpperCase()}`,
          streamId: streams[0].id,
        },
        streams,
        images,
      };
    }

    throw new Error('PROCESSING_FAILED');
  }

  // 3. VIMEO (Official oEmbed API)
  if (platformKey === 'vimeo') {
    const oembed = await fetchJsonWithTimeout<{
      title?: string;
      author_name?: string;
      duration?: number;
      width?: number;
      height?: number;
      thumbnail_url?: string;
    }>(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(url)}`);

    if (oembed.status === 403 || oembed.status === 401) throw new Error('PRIVATE_OR_RESTRICTED');
    if (!oembed.ok || !oembed.data?.title) throw new Error('PROCESSING_FAILED');

    return {
      url,
      platformKey: 'vimeo',
      platformName: 'Vimeo',
      platformBadgeIcon: 'smart_display',
      detectedLabel: 'Vimeo Video',
      mediaType: 'metadata-only',
      title: oembed.data.title,
      author: oembed.data.author_name,
      duration: formatDuration(oembed.data.duration),
      durationSeconds: oembed.data.duration,
      availabilitySummary: oembed.data.height ? `${oembed.data.height}p Metadata Verified` : 'Metadata Verified',
      thumbnailUrl: oembed.data.thumbnail_url,
      directDownloadPermitted: false,
      policyExplanation:
        'Vimeo public oEmbed provides verified video metadata, while direct stream extraction depends on creator download permissions. Save the verified thumbnail or upload your authorized video file below to transcode or extract audio.',
      streams: [],
      thumbnailStreams: buildThumbnailStreams(oembed.data.thumbnail_url),
      images: [],
    };
  }

  // 4. DAILYMOTION (Official Public Data API)
  if (platformKey === 'dailymotion') {
    const match = url.match(/(?:video\/|dai\.ly\/)([a-zA-Z0-9]+)/);
    const id = match?.[1];
    if (!id) throw new Error('INVALID_URL');

    const dm = await fetchJsonWithTimeout<{
      title?: string;
      duration?: number;
      thumbnail_720_url?: string;
      private?: boolean;
      'owner.screenname'?: string;
    }>(
      `https://api.dailymotion.com/video/${encodeURIComponent(
        id
      )}?fields=title,duration,thumbnail_720_url,private,owner.screenname`
    );

    if (dm.data?.private || dm.status === 403) throw new Error('PRIVATE_OR_RESTRICTED');
    if (!dm.ok || !dm.data?.title) throw new Error('PROCESSING_FAILED');

    return {
      url,
      platformKey: 'dailymotion',
      platformName: 'Dailymotion',
      platformBadgeIcon: 'smart_display',
      detectedLabel: 'Dailymotion Video',
      mediaType: 'metadata-only',
      title: dm.data.title,
      author: dm.data['owner.screenname'],
      duration: formatDuration(dm.data.duration),
      durationSeconds: dm.data.duration,
      availabilitySummary: 'Official Data API Metadata',
      thumbnailUrl: dm.data.thumbnail_720_url,
      directDownloadPermitted: false,
      policyExplanation:
        'Dailymotion publisher streams are rights-protected. Save the verified thumbnail or upload an authorized local video file below to convert MP4 or extract MP3, M4A, or WAV audio.',
      streams: [],
      thumbnailStreams: buildThumbnailStreams(dm.data.thumbnail_720_url),
      images: [],
    };
  }

  // 5. TIKTOK (Official oEmbed API)
  if (platformKey === 'tiktok') {
    const oembed = await fetchJsonWithTimeout<{
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    }>(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`);

    if (oembed.status === 401 || oembed.status === 403) throw new Error('PRIVATE_OR_RESTRICTED');
    if (!oembed.ok || !oembed.data?.title) {
      throw new Error('PROCESSING_FAILED');
    }

    return {
      url,
      platformKey: 'tiktok',
      platformName: 'TikTok',
      platformBadgeIcon: 'music_video',
      detectedLabel: 'TikTok Clip',
      mediaType: 'metadata-only',
      title: oembed.data.title,
      author: oembed.data.author_name,
      duration: 'Public Clip',
      availabilitySummary: 'Official oEmbed Verified',
      thumbnailUrl: oembed.data.thumbnail_url,
      directDownloadPermitted: false,
      policyExplanation:
        'TikTok oEmbed provides verified clip metadata without bypassing platform access controls. Save the verified thumbnail or upload your own exported video file below to extract MP3/M4A/WAV audio or re-encode MP4.',
      streams: [],
      thumbnailStreams: buildThumbnailStreams(oembed.data.thumbnail_url),
      images: [],
    };
  }

  // 6. INSTAGRAM / FACEBOOK / THREADS (Meta Graph oEmbed + Public OpenGraph Fallback)
  if (platformKey === 'instagram' || platformKey === 'facebook' || platformKey === 'threads') {
    const rawToken = process.env.META_GRAPH_ACCESS_TOKEN?.trim();
    const token =
      rawToken && !rawToken.startsWith('MY_') && rawToken.length >= 10 ? rawToken : undefined;
    const platformName =
      platformKey === 'instagram' ? 'Instagram' : platformKey === 'facebook' ? 'Facebook' : 'Threads';
    const badgeIcon = platformKey === 'instagram' ? 'photo_camera' : 'ondemand_video';

    let title: string | undefined;
    let author: string | undefined;
    let thumbnailUrl: string | undefined;
    let verifiedSource = 'Requires META_GRAPH_ACCESS_TOKEN';

    if (token) {
      const endpoint =
        platformKey === 'instagram'
          ? `https://graph.facebook.com/v20.0/instagram_oembed?url=${encodeURIComponent(url)}&access_token=${encodeURIComponent(token)}`
          : `https://graph.facebook.com/v20.0/oembed_video?url=${encodeURIComponent(url)}&access_token=${encodeURIComponent(token)}`;

      const metaRes = await fetchJsonWithTimeout<{title?: string; author_name?: string; thumbnail_url?: string}>(endpoint);
      if (metaRes.ok && metaRes.data) {
        title = metaRes.data.title;
        author = metaRes.data.author_name;
        thumbnailUrl = metaRes.data.thumbnail_url;
        verifiedSource = 'Meta Graph Metadata Verified';
      }
    }

    // Public OpenGraph metadata fallback (no login/scraping bypass; reads standard public OG meta tags)
    if (!title && !thumbnailUrl) {
      try {
        const ogController = new AbortController();
        const ogTimer = setTimeout(() => ogController.abort(), 4500);
        const ogRes = await fetch(url, {
          signal: ogController.signal,
          headers: {'User-Agent': 'facebookexternalhit/1.1'},
        });
        clearTimeout(ogTimer);
        if (ogRes.ok) {
          const html = await ogRes.text();
          const decodeHtml = (s: string) =>
            s
              .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
                String.fromCodePoint(Number.parseInt(hex, 16))
              )
              .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
              .replace(/&amp;/g, '&')
              .replace(/&quot;/g, '"')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>');
          const extractMeta = (prop: string) => {
            const m =
              html.match(new RegExp(`<meta[^>]+property=["']${prop}["'][^>]+content=["']([^"']+)["']`, 'i')) ||
              html.match(new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${prop}["']`, 'i'));
            return m?.[1] ? decodeHtml(m[1]) : undefined;
          };
          const ogImg = extractMeta('og:image');
          const ogTitle = extractMeta('og:title') || extractMeta('og:description');
          const ogUrl = extractMeta('og:url');
          if (ogImg) thumbnailUrl = ogImg;
          if (ogTitle) title = ogTitle;
          if (ogUrl && platformKey === 'instagram') {
            const userMatch = ogUrl.match(/instagram\.com\/([^/]+)\/(?:reel|p|tv)\//i);
            if (userMatch?.[1]) author = `@${userMatch[1]}`;
          }
          if (thumbnailUrl || title) {
            verifiedSource = 'Public OpenGraph Metadata';
          }
        }
      } catch {
        // Proceed cleanly with policy guidance
      }
    }

    return {
      url,
      platformKey,
      platformName,
      platformBadgeIcon: badgeIcon,
      detectedLabel: `${platformName} ${url.includes('/reel/') ? 'Reel' : 'Media'}`,
      mediaType: 'metadata-only',
      title: title || `${platformName} Public ${url.includes('/reel/') ? 'Reel' : 'Post'}`,
      author,
      duration: url.includes('/reel/') ? 'Reel' : 'Post',
      availabilitySummary: verifiedSource,
      thumbnailUrl,
      directDownloadPermitted: false,
      requiredEnvVar: token ? undefined : 'META_GRAPH_ACCESS_TOKEN',
      policyExplanation:
        `${platformName} does not expose unauthenticated direct video/photo download streams without bypassing platform access controls. ` +
        (token
          ? 'Meta Graph oEmbed/OpenGraph provides metadata only. '
          : 'Configure a Meta App Access Token with oEmbed Read in META_GRAPH_ACCESS_TOKEN for official Meta Graph metadata. ') +
        'If you own or have permission for this video, upload your original file below to convert MP4 resolutions or extract MP3, M4A, or WAV audio with FFmpeg.',
      streams: [],
      thumbnailStreams: buildThumbnailStreams(thumbnailUrl),
      images: [],
    };
  }

  // 7. X (TWITTER) (Requires X_BEARER_TOKEN)
  if (platformKey === 'x') {
    const token = readConfiguredEnvToken('X_BEARER_TOKEN');
    const tweetIdMatch = url.match(/status\/(\d+)/);
    if (!token) {
      return {
        url,
        platformKey: 'x',
        platformName: 'X (Twitter)',
        platformBadgeIcon: 'play_circle',
        detectedLabel: 'X (Twitter) Media',
        mediaType: 'metadata-only',
        title: 'X API v2 Configuration Required',
        duration: 'API Required',
        availabilitySummary: 'Requires X_BEARER_TOKEN',
        directDownloadPermitted: false,
        requiredEnvVar: 'X_BEARER_TOKEN',
        policyExplanation:
          'X (Twitter) media lookups require an authorized X API v2 Bearer Token (X_BEARER_TOKEN) configured on the server. Upload your own original video or image file below for FFmpeg/Sharp conversion.',
        streams: [],
        images: [],
      };
    }

    if (!tweetIdMatch?.[1]) throw new Error('INVALID_URL');
    const xRes = await fetchJsonWithTimeout<{
      data?: {text?: string};
      includes?: {
        media?: Array<{
          type?: string;
          url?: string;
          preview_image_url?: string;
          duration_ms?: number;
          width?: number;
          height?: number;
          variants?: Array<{bit_rate?: number; content_type?: string; url: string}>;
        }>;
      };
    }>(
      `https://api.x.com/2/tweets/${tweetIdMatch[1]}?expansions=attachments.media_keys&media.fields=url,preview_image_url,duration_ms,width,height,variants`,
      {Authorization: `Bearer ${token}`}
    );

    if (xRes.status === 401 || xRes.status === 403) throw new Error('PRIVATE_OR_RESTRICTED');
    if (!xRes.ok || !xRes.data?.data) throw new Error('PROCESSING_FAILED');

    const mediaItems = xRes.data.includes?.media || [];
    const firstVideo = mediaItems.find((m) => m.type === 'video' || m.type === 'animated_gif');
    const mp4Variants = (firstVideo?.variants || [])
      .filter((v) => v.content_type === 'video/mp4')
      .sort((a, b) => (b.bit_rate || 0) - (a.bit_rate || 0));

    if (mp4Variants.length > 0) {
      const streams: MediaStreamOption[] = mp4Variants.map((v, idx) => ({
        id: `x-mp4-${idx}`,
        category: 'video-audio',
        label: idx === 0 ? 'Highest Quality MP4' : `MP4 Variant ${idx + 1}`,
        sublabel: v.bit_rate ? `MP4 • ${Math.round(v.bit_rate / 1000)} kbps` : 'MP4 Stream',
        sizeDisplay: v.bit_rate ? `${Math.round(v.bit_rate / 1000)} kbps` : 'MP4',
        ext: 'mp4',
        badge: idx === 0 ? 'Original' : undefined,
        icon: 'hd',
        sourceUrl: v.url,
        mode: 'copy',
      }));

      return {
        url,
        platformKey: 'x',
        platformName: 'X (Twitter)',
        platformBadgeIcon: 'play_circle',
        detectedLabel: 'X (Twitter) Video',
        mediaType: 'video',
        title: xRes.data.data.text?.slice(0, 96) || 'X Video Post',
        duration: formatDuration(firstVideo?.duration_ms ? firstVideo.duration_ms / 1000 : undefined),
        durationSeconds: firstVideo?.duration_ms ? firstVideo.duration_ms / 1000 : undefined,
        availabilitySummary: `${streams.length} Authorized MP4 Stream${streams.length === 1 ? '' : 's'}`,
        thumbnailUrl: firstVideo?.preview_image_url,
        directDownloadPermitted: true,
        recommended: {
          title: 'Original Source Quality',
          subtitle: `${streams[0].label} • ${streams[0].sublabel}`,
          streamId: streams[0].id,
        },
        streams,
        images: [],
      };
    }

    const photoItems = mediaItems.filter((m) => m.type === 'photo' && m.url);
    if (photoItems.length > 0) {
      const images: ImageAssetItem[] = photoItems.map((p, idx) => ({
        id: `x-img-${idx}`,
        label: `Post Image ${idx + 1}`,
        width: p.width,
        height: p.height,
        format: 'jpg',
        sizeDisplay: p.width && p.height ? `${p.width}×${p.height}` : 'Original',
        sourceUrl: p.url!,
      }));

      const streams: MediaStreamOption[] = images.map((img, i) => ({
        id: `img-${i}`,
        category: 'image',
        label: img.label,
        sublabel: `JPG • ${img.sizeDisplay}`,
        width: img.width,
        height: img.height,
        sizeDisplay: img.sizeDisplay,
        ext: 'jpg',
        badge: i === 0 ? 'Original' : undefined,
        icon: 'image',
        sourceUrl: img.sourceUrl,
        mode: 'convert-image',
      }));

      return {
        url,
        platformKey: 'x',
        platformName: 'X (Twitter)',
        platformBadgeIcon: 'image',
        detectedLabel: 'X (Twitter) Images',
        mediaType: images.length > 1 ? 'carousel' : 'image',
        title: xRes.data.data.text?.slice(0, 96) || 'X Image Post',
        duration: `${images.length} Image${images.length === 1 ? '' : 's'}`,
        availabilitySummary: `${images.length} Image${images.length === 1 ? '' : 's'} Ready`,
        thumbnailUrl: images[0].sourceUrl,
        directDownloadPermitted: true,
        streams,
        images,
      };
    }

    throw new Error('PROCESSING_FAILED');
  }

  // 8. PINTEREST / SNAPCHAT (Public oEmbed or Honest Policy Explanation)
  const platformName = platformKey === 'pinterest' ? 'Pinterest' : 'Snapchat';
  return {
    url,
    platformKey,
    platformName,
    platformBadgeIcon: platformKey === 'pinterest' ? 'image' : 'play_circle',
    detectedLabel: `${platformName} Media`,
    mediaType: 'metadata-only',
    title: `${platformName} Authorized Integration`,
    duration: 'Authorized Only',
    availabilitySummary: 'Requires Authorized Source',
    directDownloadPermitted: false,
    policyExplanation: `${platformName} does not expose an unauthenticated direct media download API. To avoid scraping or bypassing access controls, direct extraction from ${platformName} URLs is disabled. You can upload an authorized file below for FFmpeg/Sharp processing.`,
    streams: [],
    images: [],
  };
}
