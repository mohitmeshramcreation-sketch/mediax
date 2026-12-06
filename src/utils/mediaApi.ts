import type {
  InspectedMedia,
  InspectionErrorResponse,
  MediaJobStatus,
  MediaStreamOption,
  PlatformCapabilityInfo,
} from '../types/media';

export function isValidHttpUrl(val: string): boolean {
  try {
    const u = new URL(val.trim());
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.includes('.');
  } catch {
    return false;
  }
}

export class InspectionError extends Error {
  code: InspectionErrorResponse['code'];

  constructor(code: InspectionErrorResponse['code'], message: string) {
    super(message);
    this.code = code;
  }
}

export async function inspectMediaUrl(url: string): Promise<InspectedMedia> {
  let response: Response;
  try {
    response = await fetch('/api/inspect', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({url: url.trim()}),
    });
  } catch {
    throw new InspectionError(
      'SERVER_ERROR',
      'Temporary server connection error. Please check your connection and try again.'
    );
  }

  const rawText = await response.text();
  let data: unknown = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    throw new InspectionError(
      'SERVER_ERROR',
      `Temporary server error (HTTP ${response.status}). Please try again in a moment.`
    );
  }

  if (!response.ok) {
    const errObj = (data ?? {}) as Partial<InspectionErrorResponse>;
    throw new InspectionError(
      errObj.code || 'PROCESSING_FAILED',
      errObj.error || 'Unable to process this media link right now.'
    );
  }

  return data as InspectedMedia;
}

export function uploadAuthorizedFile(
  file: File,
  onProgress?: (percent: number) => void
): Promise<InspectedMedia> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parsed as InspectedMedia);
        } else {
          reject(new Error(parsed?.error || 'Could not process the uploaded file.'));
        }
      } catch {
        reject(new Error('Unexpected response while inspecting uploaded file.'));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Upload failed due to a network error. Please try again.'));
    };

    const formData = new FormData();
    formData.append('file', file);
    xhr.send(formData);
  });
}

export async function enqueueJobAndPoll(
  params: {
    title: string;
    durationSeconds?: number;
    stream: MediaStreamOption;
  },
  onUpdate: (status: MediaJobStatus) => void
): Promise<MediaJobStatus> {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(params),
  });
  const initial = await res.json();
  if (!res.ok) {
    throw new Error(initial?.error || 'Failed to start media processing.');
  }

  let current = initial as MediaJobStatus;
  onUpdate(current);

  while (current.state === 'queued' || current.state === 'processing') {
    await new Promise((r) => setTimeout(r, 400));
    const pollRes = await fetch(`/api/jobs/${encodeURIComponent(current.jobId)}`);
    if (!pollRes.ok) {
      throw new Error('Lost connection to background processing job.');
    }
    current = (await pollRes.json()) as MediaJobStatus;
    onUpdate(current);
  }

  if (current.state === 'failed') {
    throw new Error(current.error || 'Media processing failed.');
  }

  return current;
}

export function triggerDownloadUrl(downloadUrl: string): void {
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = '';
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function fetchPlatformCapabilities(): Promise<PlatformCapabilityInfo[]> {
  const res = await fetch('/api/platforms');
  if (!res.ok) throw new Error('Unable to load supported platforms.');
  const data = (await res.json()) as {platforms: PlatformCapabilityInfo[]};
  return data.platforms;
}

export async function submitContactForm(payload: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<{recipient: string; mailtoUri: string; message: string}> {
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error || 'Could not prepare your message.');
  }
  return data as {recipient: string; mailtoUri: string; message: string};
}
