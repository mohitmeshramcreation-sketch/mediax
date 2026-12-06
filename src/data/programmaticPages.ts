export interface ProgrammaticPageContent {
  path: string;
  badge: string;
  h1: string;
  lead: string;
  platformName: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  steps: Array<{title: string; detail: string}>;
  supportedOutputs: Array<{label: string; detail: string}>;
  complianceNote: string;
  faqs: Array<{q: string; a: string}>;
  relatedLinks: Array<{label: string; path: string}>;
}

export const PROGRAMMATIC_PAGES: ProgrammaticPageContent[] = [
  {
    path: '/instagram-video-downloader',
    badge: 'Instagram Tool',
    h1: 'Instagram Video Downloader',
    lead: 'Inspect public Instagram video posts via official Meta Graph / OpenGraph metadata, save verified thumbnails, and convert your own Instagram video exports to HD MP4 or MP3 online.',
    platformName: 'Instagram',
    overviewHeading: 'How MediaX Handles Instagram Videos Responsibly',
    overviewParagraphs: [
      'When you paste a public Instagram post URL into the MediaX universal bar, the backend checks authorized Meta Graph oEmbed (when META_GRAPH_ACCESS_TOKEN is configured) and public OpenGraph tags to retrieve the verified caption, creator handle, and preview thumbnail.',
      'Because Instagram restricts unauthenticated scraping of video streams, MediaX never bypasses authentication or private account locks. Instead, you can download verified preview images directly with Sharp or upload your own exported Instagram video to convert resolutions or extract audio.',
    ],
    steps: [
      {title: 'Copy the public Instagram post link', detail: 'Open the Share menu on a public Instagram video post and tap Copy Link.'},
      {title: 'Paste into the MediaX universal bar', detail: 'MediaX automatically detects Instagram and retrieves verified metadata.'},
      {title: 'Download thumbnail or convert your export', detail: 'Save the preview thumbnail in JPG/PNG/WebP or upload your original file for MP4/MP3 conversion.'},
    ],
    supportedOutputs: [
      {label: 'Verified Thumbnail Export', detail: 'Original JPG, Lossless PNG, and WebP via Sharp'},
      {label: 'Authorized Video Conversion', detail: 'MP4 resolution scaling (up to source 1080p/4K) via FFmpeg'},
      {label: 'Audio Extraction', detail: 'MP3 (128–320 kbps), M4A, and uncompressed WAV'},
    ],
    complianceNote:
      'MediaX supports public metadata inspection and user-owned media conversion only. Private accounts and copyrighted third-party videos cannot be scraped without authorization.',
    faqs: [
      {
        q: 'Can MediaX download videos from private Instagram accounts?',
        a: 'No. MediaX never bypasses Instagram login walls or private account restrictions.',
      },
      {
        q: 'How can I remove watermarks or convert my own Instagram video to MP3?',
        a: 'Export or record your original clip directly from your camera roll or Instagram Drafts/Archive, then upload it to MediaX to convert to clean MP4 or extract 320 kbps MP3 audio.',
      },
    ],
    relatedLinks: [
      {label: 'Instagram Reels Downloader', path: '/instagram-reels-downloader'},
      {label: 'Instagram Story Downloader', path: '/instagram-story-downloader'},
      {label: 'Guide: Download Instagram Videos', path: '/blog/how-to-download-instagram-videos'},
    ],
  },
  {
    path: '/instagram-reels-downloader',
    badge: 'Instagram Reels',
    h1: 'Instagram Reels Downloader',
    lead: 'Check public Instagram Reels metadata online, download verified Reel cover images in JPG/PNG/WebP, and transcode your authorized Reel exports without installing any app.',
    platformName: 'Instagram Reels',
    overviewHeading: 'Fast Browser Workflow for Instagram Reels',
    overviewParagraphs: [
      'Short-form vertical Reels are easy to inspect through MediaX without browser extensions or mobile app installs. Paste any `/reel/` link into the universal bar to detect the creator handle, caption, and cover thumbnail.',
      'If you are a creator repurposing your own Reels for YouTube Shorts, podcasts, or editing backups, upload your original Reel file on the Results page to extract crisp MP3/WAV audio or convert MP4 sizes in seconds.',
    ],
    steps: [
      {title: 'Copy the Instagram Reel URL', detail: 'Tap the Share icon on the Reel and choose Copy Link.'},
      {title: 'Inspect in the universal input', detail: 'Click Download to validate the URL and fetch verified Reel metadata.'},
      {title: 'Save cover image or convert your Reel file', detail: 'Download the cover thumbnail or process your authorized Reel video with FFmpeg.'},
    ],
    supportedOutputs: [
      {label: 'Reel Cover Image', detail: 'Original JPG, PNG, and WebP conversion via Sharp'},
      {label: 'Authorized MP4 Video', detail: 'Original quality remux or 720p/480p mobile MP4'},
      {label: 'Reel Audio Track', detail: 'MP3 (up to 320 kbps), M4A, and WAV PCM'},
    ],
    complianceNote:
      'Direct unauthenticated video stream scraping from Instagram is disabled to respect Meta platform terms. Use the built-in file converter for your own authorized Reels.',
    faqs: [
      {
        q: 'Do I need to install an Android or iPhone app to use MediaX?',
        a: 'No. MediaX runs entirely in Chrome, Safari, Firefox, and Edge across mobile and desktop devices.',
      },
      {
        q: 'Are there daily limits on Reel inspections or conversions?',
        a: 'No. MediaX has no user-facing daily download quotas or account requirements.',
      },
    ],
    relatedLinks: [
      {label: 'Instagram Video Downloader', path: '/instagram-video-downloader'},
      {label: 'YouTube Shorts Downloader', path: '/youtube-shorts-downloader'},
      {label: 'Guide: Download Instagram Reels Online', path: '/blog/how-to-download-instagram-reels-online'},
    ],
  },
  {
    path: '/instagram-story-downloader',
    badge: 'Instagram Stories',
    h1: 'Instagram Story Downloader & Saver',
    lead: 'Learn how to inspect public Instagram Story links, save your own Stories from official Instagram Archives without quality loss, and convert Story clips online.',
    platformName: 'Instagram Stories',
    overviewHeading: 'Saving & Converting Instagram Stories Safely',
    overviewParagraphs: [
      'Instagram Stories expire after 24 hours and require account authentication for viewing, which means third-party tools cannot lawfully access private or follower-only Stories.',
      'For creators and brands archiving their own Stories, Instagram automatically saves every Story in your private Archive. Once exported to your phone or computer, MediaX converts your Story clips into universal MP4, WebP, or MP3 audio.',
    ],
    steps: [
      {title: 'Export from your Instagram Story Archive', detail: 'Open Profile > Menu > Archive > Stories Archive and save your original Story video or photo.'},
      {title: 'Upload to MediaX Tools or Results', detail: 'Drop your saved Story file into the Authorized Media Converter.'},
      {title: 'Download in your target format', detail: 'Export clean MP4 resolutions, extract audio, or convert images via Sharp.'},
    ],
    supportedOutputs: [
      {label: 'Story Video Conversion', detail: 'MP4 (Original, 720p, 480p) and silent video-only streams'},
      {label: 'Story Photo Formats', detail: 'JPG, PNG, and WebP conversion'},
      {label: 'Extracted Audio', detail: 'MP3, M4A, and WAV audio tracks'},
    ],
    complianceNote:
      'MediaX never requests your Instagram password or accesses private Stories. Only public links and files you upload directly are processed.',
    faqs: [
      {
        q: 'Why does MediaX never ask for my Instagram login?',
        a: 'Asking for social media logins puts your account security at risk and violates platform terms. MediaX stays 100% login-free.',
      },
      {
        q: 'Can I convert multiple Story images into WebP or PNG?',
        a: 'Yes, upload any saved Story image to convert between JPG, PNG, and WebP using Sharp.',
      },
    ],
    relatedLinks: [
      {label: 'Instagram Reels Downloader', path: '/instagram-reels-downloader'},
      {label: 'Guide: How to Save Instagram Stories', path: '/blog/how-to-save-instagram-stories'},
      {label: 'Available Tools', path: '/tools'},
    ],
  },
  {
    path: '/youtube-shorts-downloader',
    badge: 'YouTube Shorts',
    h1: 'YouTube Shorts Downloader & Audio Converter',
    lead: 'Inspect verified YouTube Shorts titles, channels, durations, and HD thumbnails via official YouTube APIs, and convert your own creator exports to MP4, MP3, M4A, or WAV.',
    platformName: 'YouTube Shorts',
    overviewHeading: 'Policy-Compliant YouTube Shorts Workflow',
    overviewParagraphs: [
      'MediaX integrates with official YouTube Data API v3 (when YOUTUBE_API_KEY is configured) and YouTube oEmbed to display accurate video titles, channel names, durations, and thumbnails without scraping.',
      'In compliance with YouTube Terms of Service, MediaX does not extract direct YouTube video streams. You can download the verified HD thumbnail immediately or upload your own YouTube Studio / camera export to extract long-form MP3/WAV audio or scale MP4 resolutions.',
    ],
    steps: [
      {title: 'Paste a YouTube Shorts or watch link', detail: 'MediaX validates the URL and queries official YouTube metadata endpoints.'},
      {title: 'Review verified metadata & thumbnail', detail: 'View channel attribution, duration, and download the thumbnail in JPG/PNG/WebP.'},
      {title: 'Convert authorized creator files', detail: 'Upload your own video file in the Results workspace for FFmpeg MP4/MP3/WAV export.'},
    ],
    supportedOutputs: [
      {label: 'HD Thumbnail Export', detail: 'Original JPG, PNG, and WebP processed via Sharp'},
      {label: 'Authorized Video Transcoding', detail: 'Dynamic MP4 resolutions (144p up to source 4K/8K)'},
      {label: 'Long-Duration Audio', detail: 'MP3 (128–320 kbps), M4A, and WAV with no duration cap'},
    ],
    complianceNote:
      'Direct downloading of YouTube streams is disabled to honor YouTube API policies and creator copyrights.',
    faqs: [
      {
        q: 'Is there a video length limit when extracting audio from my own video?',
        a: 'No. MediaX processes long-duration videos inside a background FFmpeg job queue with live percentage progress.',
      },
      {
        q: 'How do I see exact durations on YouTube results?',
        a: 'Configure YOUTUBE_API_KEY in your server environment variables to enable full YouTube Data API v3 duration metadata.',
      },
    ],
    relatedLinks: [
      {label: 'HD Video Downloader', path: '/hd-video-downloader'},
      {label: 'Guide: YouTube Shorts Workflow', path: '/blog/how-to-download-youtube-shorts'},
      {label: 'Available Tools', path: '/tools'},
    ],
  },
  {
    path: '/facebook-video-downloader',
    badge: 'Facebook Video',
    h1: 'Facebook Video Downloader',
    lead: 'Inspect public Facebook Watch and Reels links via Meta Graph oEmbed and OpenGraph metadata, save verified preview thumbnails, and convert authorized Facebook video files online.',
    platformName: 'Facebook',
    overviewHeading: 'Inspecting & Converting Facebook Watch & Reels',
    overviewParagraphs: [
      'MediaX recognizes standard facebook.com/watch, facebook.com/reel, and fb.watch URLs directly inside the single universal URL bar.',
      'When META_GRAPH_ACCESS_TOKEN is configured, MediaX queries official Meta Graph oEmbed; otherwise it falls back to public OpenGraph metadata so you can verify the post and export thumbnails or process your own authorized video exports.',
    ],
    steps: [
      {title: 'Copy a public Facebook video URL', detail: 'Copy the link from Facebook Watch or a public Facebook Reel.'},
      {title: 'Submit in the universal bar', detail: 'MediaX verifies the link and checks official Meta Graph / OpenGraph metadata.'},
      {title: 'Save thumbnail or process your file', detail: 'Download the verified thumbnail or convert your uploaded MP4 with FFmpeg.'},
    ],
    supportedOutputs: [
      {label: 'Preview Thumbnail', detail: 'JPG, PNG, and WebP image exports via Sharp'},
      {label: 'Authorized Video Formats', detail: 'SD & HD MP4 conversion for uploaded creator clips'},
      {label: 'Audio Extraction', detail: 'MP3, M4A, and uncompressed WAV'},
    ],
    complianceNote:
      'MediaX accesses public metadata only and respects Facebook privacy settings and content ownership rules.',
    faqs: [
      {
        q: 'Can MediaX access private Facebook group videos?',
        a: 'No. Private groups, friend-only posts, and authenticated feeds are never accessible.',
      },
    ],
    relatedLinks: [
      {label: 'Instagram Video Downloader', path: '/instagram-video-downloader'},
      {label: 'Twitter Video Downloader', path: '/twitter-video-downloader'},
      {label: 'Supported Platforms', path: '/supported-platforms'},
    ],
  },
  {
    path: '/twitter-video-downloader',
    badge: 'X (Twitter)',
    h1: 'Twitter (X) Video Downloader',
    lead: 'Retrieve authorized X (Twitter) post MP4 video variants and high-resolution images through X API v2, or convert your own video clips cleanly in your browser.',
    platformName: 'X (Twitter)',
    overviewHeading: 'Official X API v2 Media Resolution Detection',
    overviewParagraphs: [
      'When X_BEARER_TOKEN is configured on the server, MediaX queries the official X API v2 tweets endpoint to inspect genuine attached MP4 bitrate variants, animated GIFs, and post photos.',
      'Unlike scrapers that guess URLs, MediaX lists only the exact variants returned by X API v2 and processes them cleanly through our FFmpeg/Sharp pipeline.',
    ],
    steps: [
      {title: 'Copy the X / Twitter post link', detail: 'Copy any public x.com or twitter.com status URL.'},
      {title: 'Paste into the universal bar', detail: 'MediaX detects X automatically and inspects authorized media attachments.'},
      {title: 'Pick your MP4 variant or image', detail: 'Download available MP4 streams or convert your own clips via the upload tool.'},
    ],
    supportedOutputs: [
      {label: 'Authorized X MP4 Variants', detail: 'All genuine bitrate variants returned by X API v2'},
      {label: 'Post Images', detail: 'Original JPG, PNG, and WebP exports'},
      {label: 'Audio Extraction', detail: 'Extract MP3/M4A/WAV from authorized clips'},
    ],
    complianceNote:
      'Protected tweets and unconfigured X API v2 environments never return fabricated streams.',
    faqs: [
      {
        q: 'What is required for direct X (Twitter) video variant lookups?',
        a: 'Set a valid X_BEARER_TOKEN in your server environment secrets to enable official X API v2 media lookups.',
      },
    ],
    relatedLinks: [
      {label: 'Facebook Video Downloader', path: '/facebook-video-downloader'},
      {label: 'HD Video Downloader', path: '/hd-video-downloader'},
      {label: 'Supported Platforms', path: '/supported-platforms'},
    ],
  },
  {
    path: '/hd-video-downloader',
    badge: 'HD & 4K Video',
    h1: 'HD Video Downloader & Resolution Converter',
    lead: 'Inspect direct public video URLs, Reddit-hosted videos, and uploaded files for genuine 720p, 1080p Full HD, 1440p, and 2160p (4K) streams with real FFprobe detection.',
    platformName: 'HD Video & Direct Media',
    overviewHeading: 'Dynamic Resolution Detection Without Fake Upscaling',
    overviewParagraphs: [
      'Many online tools display hardcoded "4K" or "1080p" buttons even when the source video is only 480p. MediaX inspects every direct video URL, Reddit post, and uploaded file using FFprobe to read its true width, height, codec, and bitrate.',
      'MediaX then builds download options exclusively for the source original quality and valid downscaled tiers (such as 1080p, 720p, 480p, 360p), plus Video-Only and Audio-Only exports.',
    ],
    steps: [
      {title: 'Paste a public .mp4 / Reddit link or upload a file', detail: 'MediaX probes real stream dimensions and duration.'},
      {title: 'Compare Video + Audio, Video Only, and Audio Only', detail: 'Every resolution shown matches the actual source capabilities.'},
      {title: 'Track FFmpeg progress & save', detail: 'Background processing reports live percentage progress and cleans up temp files automatically.'},
    ],
    supportedOutputs: [
      {label: 'Original Quality Remux', detail: 'Lossless stream copy into faststart MP4'},
      {label: 'Dynamic Scaled Resolutions', detail: '144p, 240p, 360p, 480p, 720p, 1080p, 1440p, 2160p (4K) when in source'},
      {label: 'Reddit DASH Merging', detail: 'Automatically merges separate Reddit video and audio tracks'},
    ],
    complianceNote:
      'Use HD Video Downloader only with public-domain, Creative Commons, self-owned, or explicitly authorized direct video URLs.',
    faqs: [
      {
        q: 'Why do I see 720p max on one video and 4K on another?',
        a: 'Because MediaX probes the real source height via FFprobe and never fabricates resolutions higher than the original upload.',
      },
      {
        q: 'Does MediaX merge Reddit video and audio?',
        a: 'Yes. For public Reddit-hosted videos with separate DASH audio tracks, FFmpeg automatically combines them into one playable MP4.',
      },
    ],
    relatedLinks: [
      {label: 'Available Tools', path: '/tools'},
      {label: 'Guide: Download Videos Without Apps', path: '/blog/how-to-download-videos-without-installing-apps'},
      {label: 'How It Works', path: '/how-it-works'},
    ],
  },
];
