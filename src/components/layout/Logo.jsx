export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="dc-logo-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0D9488" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="dc-logo-drop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CCFBF1" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#dc-logo-bg)" />
      <path d="M32 13c9 11 14 19 14 26.5a14 14 0 0 1-28 0C18 32 23 24 32 13z" fill="url(#dc-logo-drop)" />
      <circle cx="32" cy="40" r="6" fill="#F05252" />
      <circle cx="32" cy="40" r="2.4" fill="#FFFFFF" opacity=".9" />
    </svg>
  );
}
