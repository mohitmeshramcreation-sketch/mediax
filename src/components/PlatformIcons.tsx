export function MediaXLogoIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  );
}

export function InstagramIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function YouTubeIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function TikTokIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

export function PinterestIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M8 20l2-7" />
      <path d="M10.7 13.7a3 3 0 1 0 3.8-4.4 3 3 0 0 0-4.2 2.2" />
    </svg>
  );
}

export function XIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M4 4l16 16" />
      <path d="M20 4L4 20" />
    </svg>
  );
}

export function RedditIcon({className = 'w-4 h-4'}: {className?: string}) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="14" r="7" />
      <circle cx="9.5" cy="13" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="13" r="1" fill="currentColor" stroke="none" />
      <path d="M12 7V4l3-1" />
    </svg>
  );
}

export function PlatformGlyph({platformKey, className = 'w-5 h-5'}: {platformKey: string; className?: string}) {
  switch (platformKey) {
    case 'instagram':
      return <InstagramIcon className={className} />;
    case 'youtube':
      return <YouTubeIcon className={className} />;
    case 'facebook':
      return <FacebookIcon className={className} />;
    case 'tiktok':
      return <TikTokIcon className={className} />;
    case 'pinterest':
      return <PinterestIcon className={className} />;
    case 'x':
      return <XIcon className={className} />;
    case 'reddit':
      return <RedditIcon className={className} />;
    case 'vimeo':
    case 'dailymotion':
      return <span className="material-symbols-outlined text-[20px]" aria-hidden="true">smart_display</span>;
    case 'threads':
      return <span className="material-symbols-outlined text-[20px]" aria-hidden="true">alternate_email</span>;
    case 'snapchat':
      return <span className="material-symbols-outlined text-[20px]" aria-hidden="true">bolt</span>;
    default:
      return <span className="material-symbols-outlined text-[20px]" aria-hidden="true">public</span>;
  }
}
