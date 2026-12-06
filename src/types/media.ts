export type PlatformKey =
  | 'instagram'
  | 'youtube'
  | 'facebook'
  | 'tiktok'
  | 'pinterest'
  | 'x'
  | 'reddit'
  | 'vimeo'
  | 'dailymotion'
  | 'threads'
  | 'snapchat'
  | 'direct-media';

export type MediaType = 'video' | 'audio' | 'image' | 'carousel' | 'metadata-only';

export type StreamCategory = 'video-audio' | 'video-only' | 'audio-only' | 'image';

export type IntegrationStatus =
  | 'active-api'
  | 'oembed-metadata'
  | 'direct-media'
  | 'requires-api-key';

export interface PlatformCapabilityInfo {
  key: PlatformKey;
  name: string;
  subtitle: string;
  integrationStatus: IntegrationStatus;
  statusLabel: string;
  categories: string[];
  description: string;
  policyNote: string;
  requiredEnvVar?: string;
}

export interface MediaStreamOption {
  id: string;
  category: StreamCategory;
  label: string;
  sublabel: string;
  resolution?: string;
  height?: number;
  width?: number;
  bitrate?: string;
  sizeBytes?: number;
  sizeDisplay: string;
  ext: string;
  badge?: string;
  icon: string;
  sourceUrl?: string;
  audioSourceUrl?: string;
  isUploadedFile?: boolean;
  uploadedFileId?: string;
  mode: 'copy' | 'transcode-video' | 'video-only' | 'extract-audio' | 'convert-image' | 'direct-proxy';
  targetHeight?: number;
  targetWidth?: number;
  audioBitrateKbps?: number;
}

export interface ImageAssetItem {
  id: string;
  label: string;
  width?: number;
  height?: number;
  format: string;
  sizeDisplay: string;
  sourceUrl: string;
}

export interface InspectedMedia {
  url: string;
  platformKey: PlatformKey;
  platformName: string;
  platformBadgeIcon: string;
  detectedLabel: string;
  mediaType: MediaType;
  title: string;
  author?: string;
  duration: string;
  durationSeconds?: number;
  availabilitySummary: string;
  thumbnailUrl?: string;
  directDownloadPermitted: boolean;
  policyExplanation?: string;
  requiredEnvVar?: string;
  recommended?: {
    title: string;
    subtitle: string;
    streamId: string;
  };
  streams: MediaStreamOption[];
  thumbnailStreams?: MediaStreamOption[];
  images: ImageAssetItem[];
  sourceIsLocalUpload?: boolean;
  uploadedFileId?: string;
}

export type InspectionErrorCode =
  | 'INVALID_URL'
  | 'UNSUPPORTED_PLATFORM'
  | 'PRIVATE_OR_RESTRICTED'
  | 'PROCESSING_FAILED'
  | 'SERVER_ERROR';

export interface InspectionErrorResponse {
  code: InspectionErrorCode;
  error: string;
  details?: string;
}

export type JobState = 'queued' | 'processing' | 'completed' | 'failed';

export interface MediaJobStatus {
  jobId: string;
  state: JobState;
  progress: number;
  statusMessage: string;
  filename?: string;
  downloadUrl?: string;
  fileSizeBytes?: number;
  error?: string;
  expiresAt?: number;
}
