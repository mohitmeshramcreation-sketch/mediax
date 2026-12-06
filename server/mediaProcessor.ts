import {execFile, spawn} from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import {promisify} from 'util';
import type {
  ImageAssetItem,
  InspectedMedia,
  MediaJobStatus,
  MediaStreamOption,
  MediaType,
  PlatformKey,
} from '../src/types/media';
import {resolveInsideDirectory, sanitizeFilename} from './security';

const execFileAsync = promisify(execFile);

export const TEMP_ROOT_DIR = path.resolve('/tmp/mediax-workspace');
export const UPLOAD_TEMP_DIR = path.join(TEMP_ROOT_DIR, 'uploads');
export const JOB_OUTPUT_DIR = path.join(TEMP_ROOT_DIR, 'jobs');

const JOB_TTL_MS = 15 * 60 * 1000; // 15 minutes automatic temp cleanup
const MAX_CONCURRENT_JOBS = 2;

export function ensureTempDirectories(): void {
  fs.mkdirSync(UPLOAD_TEMP_DIR, {recursive: true});
  fs.mkdirSync(JOB_OUTPUT_DIR, {recursive: true});
}

export function formatBytes(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return 'Stream size varies';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function formatDuration(seconds?: number): string {
  if (!seconds || !Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const total = Math.round(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

interface ProbeStream {
  codec_type?: string;
  codec_name?: string;
  width?: number;
  height?: number;
  bit_rate?: string;
}

interface ProbeResult {
  format?: {
    duration?: string;
    size?: string;
    bit_rate?: string;
    format_name?: string;
  };
  streams?: ProbeStream[];
}

export async function probeMediaWithFFprobe(target: string): Promise<{
  durationSeconds?: number;
  sizeBytes?: number;
  width?: number;
  height?: number;
  videoCodec?: string;
  audioCodec?: string;
  audioBitrateKbps?: number;
  hasVideo: boolean;
  hasAudio: boolean;
}> {
  const {stdout} = await execFileAsync(
    'ffprobe',
    ['-v', 'quiet', '-print_format', 'json', '-show_format', '-show_streams', target],
    {timeout: 15_000, maxBuffer: 2 * 1024 * 1024}
  );

  const data = JSON.parse(stdout) as ProbeResult;
  const streams = data.streams ?? [];
  const videoStream = streams.find((s) => s.codec_type === 'video');
  const audioStream = streams.find((s) => s.codec_type === 'audio');

  const durationSeconds = data.format?.duration ? Number.parseFloat(data.format.duration) : undefined;
  const sizeBytes = data.format?.size ? Number.parseInt(data.format.size, 10) : undefined;
  const audioBitrate = audioStream?.bit_rate
    ? Math.round(Number.parseInt(audioStream.bit_rate, 10) / 1000)
    : undefined;

  return {
    durationSeconds: Number.isFinite(durationSeconds) ? durationSeconds : undefined,
    sizeBytes: Number.isFinite(sizeBytes) ? sizeBytes : undefined,
    width: videoStream?.width,
    height: videoStream?.height,
    videoCodec: videoStream?.codec_name?.toUpperCase(),
    audioCodec: audioStream?.codec_name?.toUpperCase(),
    audioBitrateKbps: audioBitrate,
    hasVideo: Boolean(videoStream),
    hasAudio: Boolean(audioStream),
  };
}

const STANDARD_HEIGHTS = [
  {height: 4320, label: '4320p 8K', icon: '8k'},
  {height: 2160, label: '2160p 4K', icon: '4k'},
  {height: 1440, label: '1440p QHD', icon: 'hd'},
  {height: 1080, label: '1080p Full HD', icon: 'hd'},
  {height: 720, label: '720p HD', icon: 'movie'},
  {height: 480, label: '480p SD', icon: 'sd'},
  {height: 360, label: '360p Compact', icon: 'sd'},
  {height: 240, label: '240p Low', icon: 'sd'},
  {height: 144, label: '144p Minimal', icon: 'sd'},
];

export function buildDynamicMediaStreams(params: {
  sourceUrl?: string;
  audioSourceUrl?: string;
  uploadedFileId?: string;
  hasVideo: boolean;
  hasAudio: boolean;
  width?: number;
  height?: number;
  videoCodec?: string;
  audioCodec?: string;
  audioBitrateKbps?: number;
  durationSeconds?: number;
  sizeBytes?: number;
}): MediaStreamOption[] {
  const streams: MediaStreamOption[] = [];
  const isLocal = Boolean(params.uploadedFileId);
  const srcHeight = params.height ?? 0;
  const srcWidth = params.width ?? 0;

  if (params.hasVideo) {
    const codecText = [params.videoCodec || 'H.264', params.hasAudio ? params.audioCodec || 'AAC' : null]
      .filter(Boolean)
      .join(' + ');

    // Original source stream (copy/merge)
    const origLabel =
      srcHeight > 0 ? `${srcHeight}p Original` : 'Original Video Quality';
    streams.push({
      id: 'va-original',
      category: 'video-audio',
      label: origLabel,
      sublabel: `MP4 • ${codecText}${srcWidth && srcHeight ? ` (${srcWidth}×${srcHeight})` : ''}`,
      resolution: srcHeight > 0 ? `${srcHeight}p` : undefined,
      height: srcHeight || undefined,
      width: srcWidth || undefined,
      sizeBytes: params.sizeBytes,
      sizeDisplay: formatBytes(params.sizeBytes),
      ext: 'mp4',
      badge: 'Original',
      icon: srcHeight >= 2160 ? '4k' : srcHeight >= 720 ? 'hd' : 'movie',
      sourceUrl: params.sourceUrl,
      audioSourceUrl: params.audioSourceUrl,
      isUploadedFile: isLocal,
      uploadedFileId: params.uploadedFileId,
      mode: 'copy',
    });

    // Only offer lower standard resolutions genuinely supported by source height
    if (srcHeight > 0) {
      for (const tier of STANDARD_HEIGHTS) {
        if (tier.height < srcHeight) {
          const estRatio = Math.pow(tier.height / srcHeight, 1.35);
          const estBytes = params.sizeBytes ? Math.round(params.sizeBytes * estRatio) : undefined;
          streams.push({
            id: `va-${tier.height}`,
            category: 'video-audio',
            label: tier.label,
            sublabel: `MP4 • H.264${params.hasAudio ? ' + AAC Stereo' : ''}`,
            resolution: `${tier.height}p`,
            height: tier.height,
            sizeBytes: estBytes,
            sizeDisplay: estBytes ? `~${formatBytes(estBytes)}` : 'Transcoded MP4',
            ext: 'mp4',
            icon: tier.icon,
            sourceUrl: params.sourceUrl,
            audioSourceUrl: params.audioSourceUrl,
            isUploadedFile: isLocal,
            uploadedFileId: params.uploadedFileId,
            mode: 'transcode-video',
            targetHeight: tier.height,
          });
        }
      }

      // Video Only streams (no audio)
      streams.push({
        id: `vo-${srcHeight}`,
        category: 'video-only',
        label: `${srcHeight}p Original (Video Only)`,
        sublabel: `MP4 • Silent video stream (${params.videoCodec || 'H.264'})`,
        resolution: `${srcHeight}p`,
        height: srcHeight,
        sizeBytes: params.sizeBytes ? Math.round(params.sizeBytes * 0.9) : undefined,
        sizeDisplay: params.sizeBytes ? `~${formatBytes(Math.round(params.sizeBytes * 0.9))}` : 'Silent MP4',
        ext: 'mp4',
        icon: 'videocam',
        sourceUrl: params.sourceUrl,
        isUploadedFile: isLocal,
        uploadedFileId: params.uploadedFileId,
        mode: 'video-only',
      });
    }
  }

  // Audio extraction streams (only if audio is actually present)
  if (params.hasAudio) {
    const duration = params.durationSeconds ?? 0;
    const bitrates = [320, 256, 192, 128];
    const sourceMaxKbps = params.audioBitrateKbps;

    for (const kbps of bitrates) {
      // Do not fabricate higher compressed quality if source audio bitrate is known to be lower
      if (sourceMaxKbps && kbps > sourceMaxKbps + 32 && kbps > 128) {
        continue;
      }
      const estBytes = duration > 0 ? Math.round((kbps * 1000 * duration) / 8) : undefined;
      streams.push({
        id: `ao-mp3-${kbps}`,
        category: 'audio-only',
        label: `MP3 • ${kbps} kbps`,
        sublabel: kbps >= 256 ? 'High-bitrate MP3 audio' : 'Standard MP3 audio',
        bitrate: `${kbps} kbps`,
        sizeBytes: estBytes,
        sizeDisplay: estBytes ? `~${formatBytes(estBytes)}` : 'MP3 Audio',
        ext: 'mp3',
        icon: 'audiotrack',
        sourceUrl: params.audioSourceUrl || params.sourceUrl,
        isUploadedFile: isLocal,
        uploadedFileId: params.uploadedFileId,
        mode: 'extract-audio',
        audioBitrateKbps: kbps,
      });
    }

    for (const kbps of [256, 192, 128]) {
      if (sourceMaxKbps && kbps > sourceMaxKbps + 32 && kbps > 128) {
        continue;
      }
      const estBytes = duration > 0 ? Math.round((kbps * 1000 * duration) / 8) : undefined;
      streams.push({
        id: `ao-m4a-${kbps}`,
        category: 'audio-only',
        label: `M4A • ${kbps} kbps`,
        sublabel: 'AAC audio container',
        bitrate: `${kbps} kbps`,
        sizeBytes: estBytes,
        sizeDisplay: estBytes ? `~${formatBytes(estBytes)}` : 'M4A Audio',
        ext: 'm4a',
        icon: 'graphic_eq',
        sourceUrl: params.audioSourceUrl || params.sourceUrl,
        isUploadedFile: isLocal,
        uploadedFileId: params.uploadedFileId,
        mode: 'extract-audio',
        audioBitrateKbps: kbps,
      });
    }

    const wavBytes = duration > 0 ? Math.round(44100 * 2 * 2 * duration) : undefined;
    streams.push({
      id: 'ao-wav',
      category: 'audio-only',
      label: 'WAV • Uncompressed',
      sublabel: 'Studio 16-bit PCM audio export',
      bitrate: '1411 kbps',
      sizeBytes: wavBytes,
      sizeDisplay: wavBytes ? `~${formatBytes(wavBytes)}` : 'Lossless WAV',
      ext: 'wav',
      icon: 'album',
      sourceUrl: params.audioSourceUrl || params.sourceUrl,
      isUploadedFile: isLocal,
      uploadedFileId: params.uploadedFileId,
      mode: 'extract-audio',
    });
  }

  return streams;
}

export async function inspectLocalUploadedFile(params: {
  fileId: string;
  filePath: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
}): Promise<InspectedMedia> {
  const isImage = params.mimeType.startsWith('image/');

  if (isImage) {
    const meta = await sharp(params.filePath).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    const format = (meta.format || 'jpeg').toUpperCase();

    const images: ImageAssetItem[] = [
      {
        id: 'img-original',
        label: `Original (${width}×${height} ${format})`,
        width,
        height,
        format: meta.format || 'jpeg',
        sizeDisplay: formatBytes(params.sizeBytes),
        sourceUrl: '',
      },
    ];

    const streams: MediaStreamOption[] = [
      {
        id: 'img-orig',
        category: 'image',
        label: `Original ${format}`,
        sublabel: `${width}×${height} px • Preserved original quality`,
        width,
        height,
        sizeBytes: params.sizeBytes,
        sizeDisplay: formatBytes(params.sizeBytes),
        ext: meta.format === 'png' ? 'png' : meta.format === 'webp' ? 'webp' : 'jpg',
        badge: 'Original',
        icon: 'image',
        isUploadedFile: true,
        uploadedFileId: params.fileId,
        mode: 'convert-image',
      },
      {
        id: 'img-png',
        category: 'image',
        label: 'PNG Lossless',
        sublabel: `${width}×${height} px • Lossless PNG conversion`,
        width,
        height,
        sizeDisplay: 'Sharp Export',
        ext: 'png',
        icon: 'image',
        isUploadedFile: true,
        uploadedFileId: params.fileId,
        mode: 'convert-image',
      },
      {
        id: 'img-webp',
        category: 'image',
        label: 'WebP Optimized',
        sublabel: `${width}×${height} px • Modern web format`,
        width,
        height,
        sizeDisplay: 'Sharp Export',
        ext: 'webp',
        icon: 'image',
        isUploadedFile: true,
        uploadedFileId: params.fileId,
        mode: 'convert-image',
      },
    ];

    if (width > 1280) {
      streams.push({
        id: 'img-1280',
        category: 'image',
        label: 'JPG • 1280px Web Width',
        sublabel: 'Resized proportionally via Sharp',
        targetWidth: 1280,
        sizeDisplay: 'Sharp Export',
        ext: 'jpg',
        icon: 'photo_size_select_large',
        isUploadedFile: true,
        uploadedFileId: params.fileId,
        mode: 'convert-image',
      });
    }

    return {
      url: `uploaded://${params.originalName}`,
      platformKey: 'direct-media',
      platformName: 'Authorized File',
      platformBadgeIcon: 'image',
      detectedLabel: 'Uploaded Image File',
      mediaType: 'image',
      title: params.originalName,
      duration: `${width}×${height}`,
      availabilitySummary: `${format} Image Verified`,
      directDownloadPermitted: true,
      recommended: {
        title: 'Original Image Quality',
        subtitle: `${width}×${height} ${format} • ${formatBytes(params.sizeBytes)}`,
        streamId: streams[0].id,
      },
      streams,
      images,
      sourceIsLocalUpload: true,
      uploadedFileId: params.fileId,
    };
  }

  // Video or Audio file via ffprobe
  const probe = await probeMediaWithFFprobe(params.filePath);
  if (!probe.hasVideo && !probe.hasAudio) {
    throw new Error('Uploaded file does not contain recognizable video or audio streams.');
  }

  const streams = buildDynamicMediaStreams({
    uploadedFileId: params.fileId,
    hasVideo: probe.hasVideo,
    hasAudio: probe.hasAudio,
    width: probe.width,
    height: probe.height,
    videoCodec: probe.videoCodec,
    audioCodec: probe.audioCodec,
    audioBitrateKbps: probe.audioBitrateKbps,
    durationSeconds: probe.durationSeconds,
    sizeBytes: params.sizeBytes,
  });

  const mediaType: MediaType = probe.hasVideo ? 'video' : 'audio';
  const durationStr = formatDuration(probe.durationSeconds);

  return {
    url: `uploaded://${params.originalName}`,
    platformKey: 'direct-media',
    platformName: 'Authorized File',
    platformBadgeIcon: probe.hasVideo ? 'movie' : 'audiotrack',
    detectedLabel: probe.hasVideo ? 'Uploaded Video File' : 'Uploaded Audio File',
    mediaType,
    title: params.originalName,
    duration: durationStr,
    durationSeconds: probe.durationSeconds,
    availabilitySummary: [
      probe.hasVideo ? `${probe.height ?? ''}p Video`.trim() : null,
      probe.hasAudio ? 'Audio Extraction Ready' : null,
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
    sourceIsLocalUpload: true,
    uploadedFileId: params.fileId,
  };
}

// --- Background Processing Job Queue ---
interface InternalJobRecord {
  status: MediaJobStatus;
  outputPath?: string;
  createdAt: number;
  runTask: () => Promise<void>;
}

const jobs = new Map<string, InternalJobRecord>();
const pendingQueue: string[] = [];
let activeCount = 0;

export function getJobStatus(jobId: string): MediaJobStatus | null {
  const rec = jobs.get(jobId);
  return rec ? rec.status : null;
}

export function getJobOutputFile(jobId: string): {path: string; filename: string} | null {
  const rec = jobs.get(jobId);
  if (!rec || rec.status.state !== 'completed' || !rec.outputPath || !rec.status.filename) {
    return null;
  }
  if (!fs.existsSync(rec.outputPath)) return null;
  return {path: rec.outputPath, filename: rec.status.filename};
}

function drainQueue(): void {
  while (activeCount < MAX_CONCURRENT_JOBS && pendingQueue.length > 0) {
    const nextId = pendingQueue.shift();
    if (!nextId) break;
    const rec = jobs.get(nextId);
    if (!rec) continue;
    activeCount += 1;
    rec.status.state = 'processing';
    rec.status.statusMessage = 'Processing media...';
    rec
      .runTask()
      .catch((err) => {
        rec.status.state = 'failed';
        rec.status.statusMessage = 'Processing failed';
        rec.status.error = err instanceof Error ? err.message : 'Media processing failed.';
      })
      .finally(() => {
        activeCount -= 1;
        drainQueue();
      });
  }
}

export function cleanupExpiredTempFiles(): void {
  const now = Date.now();
  for (const [jobId, rec] of jobs.entries()) {
    if (now - rec.createdAt > JOB_TTL_MS) {
      if (rec.outputPath) {
        const dir = path.dirname(rec.outputPath);
        fs.rmSync(dir, {recursive: true, force: true});
      }
      jobs.delete(jobId);
    }
  }

  if (fs.existsSync(UPLOAD_TEMP_DIR)) {
    for (const entry of fs.readdirSync(UPLOAD_TEMP_DIR)) {
      const fullPath = path.join(UPLOAD_TEMP_DIR, entry);
      try {
        const stat = fs.statSync(fullPath);
        if (now - stat.mtimeMs > JOB_TTL_MS) {
          fs.rmSync(fullPath, {recursive: true, force: true});
        }
      } catch {
        // Ignore transient cleanup error
      }
    }
  }
}

export function enqueueProcessingJob(params: {
  title: string;
  stream: MediaStreamOption;
  durationSeconds?: number;
  uploadedFilePath?: string;
}): MediaJobStatus {
  ensureTempDirectories();
  const jobId = crypto.randomUUID();
  const jobDir = resolveInsideDirectory(JOB_OUTPUT_DIR, jobId);
  fs.mkdirSync(jobDir, {recursive: true});

  const safeTitle = sanitizeFilename(params.title, 'mediax-export');
  const safeVariant = sanitizeFilename(params.stream.label, params.stream.ext);
  const outputFilename = `${safeTitle}-${safeVariant}.${params.stream.ext}`;
  const outputPath = resolveInsideDirectory(jobDir, outputFilename);

  const status: MediaJobStatus = {
    jobId,
    state: 'queued',
    progress: 0,
    statusMessage: 'Preparing available formats...',
    filename: outputFilename,
    expiresAt: Date.now() + JOB_TTL_MS,
  };

  const runTask = async () => {
    const inputSource = params.uploadedFilePath || params.stream.sourceUrl;
    if (!inputSource) {
      throw new Error('No authorized media stream source was provided for this job.');
    }

    // Image conversion / resizing via Sharp
    if (params.stream.mode === 'convert-image') {
      status.statusMessage = 'Processing image with Sharp...';
      status.progress = 30;

      let inputBuffer: Buffer;
      if (params.uploadedFilePath) {
        inputBuffer = fs.readFileSync(params.uploadedFilePath);
      } else {
        const res = await fetch(inputSource, {headers: {'User-Agent': 'MediaX/1.0'}});
        if (!res.ok) throw new Error('Unable to retrieve source image.');
        inputBuffer = Buffer.from(await res.arrayBuffer());
      }

      let pipeline = sharp(inputBuffer);
      if (params.stream.targetWidth) {
        pipeline = pipeline.resize({width: params.stream.targetWidth, withoutEnlargement: true});
      }

      if (params.stream.ext === 'png') {
        pipeline = pipeline.png({compressionLevel: 8});
      } else if (params.stream.ext === 'webp') {
        pipeline = pipeline.webp({quality: 90});
      } else {
        pipeline = pipeline.jpeg({quality: 92, mozjpeg: true});
      }

      await pipeline.toFile(outputPath);
      const stat = fs.statSync(outputPath);
      status.state = 'completed';
      status.progress = 100;
      status.fileSizeBytes = stat.size;
      status.downloadUrl = `/api/jobs/${jobId}/file`;
      status.statusMessage = 'Ready to download';
      return;
    }

    // Video / Audio processing via FFmpeg
    const args: string[] = ['-y', '-i', inputSource];

    if (params.stream.audioSourceUrl && params.stream.mode === 'copy') {
      args.push('-i', params.stream.audioSourceUrl);
    }

    if (params.stream.mode === 'copy') {
      if (params.stream.audioSourceUrl) {
        args.push('-map', '0:v:0', '-map', '1:a:0?', '-c:v', 'copy', '-c:a', 'aac', '-movflags', '+faststart');
      } else {
        args.push('-c', 'copy', '-movflags', '+faststart');
      }
    } else if (params.stream.mode === 'video-only') {
      args.push('-an', '-c:v', 'copy', '-movflags', '+faststart');
    } else if (params.stream.mode === 'transcode-video') {
      const h = params.stream.targetHeight || 720;
      args.push(
        '-vf',
        `scale=-2:${h}`,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '22',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-movflags',
        '+faststart'
      );
    } else if (params.stream.mode === 'extract-audio') {
      args.push('-vn');
      if (params.stream.ext === 'mp3') {
        args.push('-c:a', 'libmp3lame', '-b:a', `${params.stream.audioBitrateKbps || 192}k`);
      } else if (params.stream.ext === 'm4a') {
        args.push('-c:a', 'aac', '-b:a', `${params.stream.audioBitrateKbps || 192}k`);
      } else {
        args.push('-c:a', 'pcm_s16le', '-ar', '44100');
      }
    }

    args.push('-progress', 'pipe:1', '-nostats', outputPath);

    await new Promise<void>((resolve, reject) => {
      const child = spawn('ffmpeg', args, {shell: false});
      let stderrTail = '';

      child.stdout.on('data', (chunk: Buffer) => {
        const text = chunk.toString('utf8');
        const match = text.match(/out_time_us=(\d+)/);
        if (match && params.durationSeconds && params.durationSeconds > 0) {
          const outSec = Number.parseInt(match[1], 10) / 1_000_000;
          const pct = Math.max(5, Math.min(98, Math.round((outSec / params.durationSeconds) * 100)));
          status.progress = pct;
          status.statusMessage = `Processing media (${pct}%)...`;
        } else if (status.progress < 75) {
          status.progress = Math.min(75, status.progress + 10);
        }
      });

      child.stderr.on('data', (chunk: Buffer) => {
        stderrTail = (stderrTail + chunk.toString('utf8')).slice(-1500);
      });

      child.on('error', (err) => {
        reject(new Error(`FFmpeg execution failed: ${err.message}`));
      });

      child.on('close', (code) => {
        if (code === 0 && fs.existsSync(outputPath)) {
          resolve();
        } else {
          reject(new Error(`Media processing exited with code ${code ?? 'unknown'}. ${stderrTail.trim().slice(-240)}`));
        }
      });
    });

    const stat = fs.statSync(outputPath);
    status.state = 'completed';
    status.progress = 100;
    status.fileSizeBytes = stat.size;
    status.downloadUrl = `/api/jobs/${jobId}/file`;
    status.statusMessage = 'Ready to download';
  };

  jobs.set(jobId, {
    status,
    outputPath,
    createdAt: Date.now(),
    runTask,
  });
  pendingQueue.push(jobId);
  drainQueue();

  return status;
}

export function findUploadedFilePath(fileId: string): string | null {
  const safeId = fileId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeId || safeId !== fileId) return null;
  const dir = resolveInsideDirectory(UPLOAD_TEMP_DIR, safeId);
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir);
  if (files.length === 0) return null;
  return resolveInsideDirectory(dir, files[0]);
}
