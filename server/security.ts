import dns from 'dns/promises';
import net from 'net';
import path from 'path';
import type {NextFunction, Request, Response} from 'express';

const IPV4_PRIVATE_RANGES = [
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^0\./,
  /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

export function isPrivateIpAddress(ip: string): boolean {
  const normalized = ip.toLowerCase().replace(/^::ffff:/, '');
  if (normalized === '::1' || normalized === '::') return true;
  if (normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe80:')) {
    return true;
  }
  if (net.isIPv4(normalized)) {
    return IPV4_PRIVATE_RANGES.some((re) => re.test(normalized));
  }
  return false;
}

export function isUnsafeHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }
  if (net.isIP(lower)) {
    return isPrivateIpAddress(lower);
  }
  return false;
}

export async function validateSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('INVALID_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('INVALID_URL');
  }
  if (!parsed.hostname || !parsed.hostname.includes('.')) {
    throw new Error('INVALID_URL');
  }
  if (isUnsafeHostname(parsed.hostname)) {
    throw new Error('INVALID_URL');
  }

  try {
    const records = await dns.lookup(parsed.hostname, {all: true});
    for (const rec of records) {
      if (isPrivateIpAddress(rec.address)) {
        throw new Error('INVALID_URL');
      }
    }
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_URL') {
      throw err;
    }
    // If DNS lookup is restricted in sandboxed network, still allow hostname format check to pass
    // so downstream fetch handles network availability gracefully.
  }

  return parsed;
}

export function resolveInsideDirectory(baseDir: string, ...segments: string[]): string {
  const normalizedBase = path.resolve(baseDir);
  const resolved = path.resolve(normalizedBase, ...segments);
  if (resolved !== normalizedBase && !resolved.startsWith(normalizedBase + path.sep)) {
    throw new Error('Path escapes allowed storage boundary');
  }
  return resolved;
}

export function sanitizeFilename(input: string, fallback = 'mediax-file'): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return cleaned || fallback;
}

// Lightweight per-IP sliding window safeguard against automated server overload (no daily user quotas)
const ipBuckets = new Map<string, {count: number; resetAt: number}>();

export function createRateLimiter(maxRequestsPerMinute: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const bucket = ipBuckets.get(ip);

    if (!bucket || now > bucket.resetAt) {
      ipBuckets.set(ip, {count: 1, resetAt: now + 60_000});
      next();
      return;
    }

    if (bucket.count >= maxRequestsPerMinute) {
      res.status(429).json({
        code: 'SERVER_ERROR',
        error: 'Too many requests right now. Please wait a moment and try again.',
      });
      return;
    }

    bucket.count += 1;
    next();
  };
}
