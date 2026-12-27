import React from 'react';

type P = { size?: number; style?: React.CSSProperties; className?: string };

const Svg = ({
  size = 15,
  style,
  className,
  children,
}: {
  size?: number;
  style?: React.CSSProperties;
  className?: string;
  children: React.ReactNode;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.25}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
  >
    {children}
  </svg>
);

const SolidSvg = ({
  size = 15,
  style,
  className,
  children,
}: {
  size?: number;
  style?: React.CSSProperties;
  className?: string;
  children: React.ReactNode;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style }}
  >
    {children}
  </svg>
);

const FI_MAP: Record<string, (size: number) => React.ReactNode> = {
  box: (s) => (
    <Svg size={s}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.3 7 12 12 20.7 7" />
      <line x1="12" y1="22" x2="12" y2="12" />
    </Svg>
  ),
  bug: (s) => (
    <Svg size={s}>
      <rect x="8" y="7" width="8" height="12" rx="4" />
      <path d="M12 7V5a2 2 0 0 0-2-2M12 5a2 2 0 0 1 2-2" />
      <path d="M4 11h4M16 11h4M5 16l3-1M19 16l-3-1M6 7l2.5 1.5M18 7l-2.5 1.5" />
    </Svg>
  ),
  compass: (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" />
    </Svg>
  ),
  grid: (s) => (
    <Svg size={s}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </Svg>
  ),
  layers: (s) => (
    <Svg size={s}>
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 12 12 17 22 12" />
      <polyline points="2 17 12 22 22 17" />
    </Svg>
  ),
  link: (s) => (
    <Svg size={s}>
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </Svg>
  ),
  robot: (s) => (
    <Svg size={s}>
      <rect x="4" y="8" width="16" height="12" rx="3" />
      <line x1="12" y1="4" x2="12" y2="8" />
      <circle cx="12" cy="3.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="9" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="15" cy="14" r="1.5" fill="currentColor" stroke="none" />
      <line x1="2" y1="14" x2="4" y2="14" />
      <line x1="20" y1="14" x2="22" y2="14" />
    </Svg>
  ),
  upload: (s) => (
    <Svg size={s}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </Svg>
  ),
  download: (s) => (
    <Svg size={s}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </Svg>
  ),
  bookmark: (s) => (
    <Svg size={s}>
      <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
    </Svg>
  ),
  'book-alt': (s) => (
    <Svg size={s}>
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 1 2 15.5z" />
      <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v15a2 2 0 0 1 2-2h5.5a2.5 2.5 0 0 0 2.5-2.5z" />
    </Svg>
  ),
  clock: (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <polyline points="12 6.5 12 12 16 14" />
    </Svg>
  ),
  list: (s) => (
    <Svg size={s}>
      <line x1="9" y1="6" x2="20" y2="6" />
      <line x1="9" y1="12" x2="20" y2="12" />
      <line x1="9" y1="18" x2="20" y2="18" />
      <circle cx="4.5" cy="6" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="4.5" cy="18" r="1.3" fill="currentColor" stroke="none" />
    </Svg>
  ),
  picture: (s) => (
    <Svg size={s}>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <circle cx="8.5" cy="8.5" r="1.8" fill="currentColor" stroke="none" />
      <path d="M21 15.5l-4.5-4.5L6 21" />
    </Svg>
  ),
  'paper-plane': (s) => (
    <SolidSvg size={s}>
      <path d="M21.426 11.095l-17-8A1 1 0 0 0 3.03 4.242l1.212 4.849L12 12l-7.758 2.909-1.212 4.849a1 1 0 0 0 1.396 1.147l17-8a1 1 0 0 0 0-1.81z" />
    </SolidSvg>
  ),
  lock: (s) => (
    <Svg size={s}>
      <rect x="4" y="11" width="16" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </Svg>
  ),
  hammer: (s) => (
    <Svg size={s}>
      <path d="M15 12l-8.5 8.5a2.12 2.12 0 1 1-3-3L12 9" />
      <path d="M17.64 15L22 10.64" />
      <path d="M20.91 11.7l-1.25-1.25c-.6-.6-.93-1.4-.93-2.25V7.86c0-.55-.45-1-1-1H16.4c-.84 0-1.65-.33-2.25-.93L12.9 4.68" />
      <path d="M16.25 3.75L13 7l4 4 3.25-3.25" />
    </Svg>
  ),
  'triangle-warning': (s) => (
    <Svg size={s}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13.5" />
      <circle cx="12" cy="17" r="1" fill="currentColor" stroke="none" />
    </Svg>
  ),
  eye: (s) => (
    <Svg size={s}>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </Svg>
  ),
  'settings-sliders': (s) => (
    <Svg size={s}>
      <line x1="4" y1="7" x2="20" y2="7" />
      <line x1="4" y1="17" x2="20" y2="17" />
      <circle cx="9" cy="7" r="2.5" fill="var(--bg2, #2b2d31)" />
      <circle cx="15" cy="17" r="2.5" fill="var(--bg2, #2b2d31)" />
    </Svg>
  ),
  settings: (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </Svg>
  ),
  pencil: (s) => (
    <Svg size={s}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Svg>
  ),
  'comment-alt': (s) => (
    <Svg size={s}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </Svg>
  ),
  'rectangle-list': (s) => (
    <Svg size={s}>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <line x1="8" y1="9" x2="16" y2="9" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="12" y2="17" />
    </Svg>
  ),
  compress: (s) => (
    <Svg size={s}>
      <polyline points="4 14 10 14 10 20" />
      <polyline points="20 10 14 10 14 4" />
      <line x1="14" y1="10" x2="21" y2="3" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </Svg>
  ),
  expand: (s) => (
    <Svg size={s}>
      <polyline points="15 3 21 3 21 9" />
      <polyline points="9 21 3 21 3 15" />
      <line x1="21" y1="3" x2="14" y2="10" />
      <line x1="3" y1="21" x2="10" y2="14" />
    </Svg>
  ),
  spinner: (s) => (
    <Svg size={s} className="ic-spin">
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </Svg>
  ),
  trash: (s) => (
    <Svg size={s}>
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </Svg>
  ),
  copy: (s) => (
    <Svg size={s}>
      <rect x="9" y="9" width="12" height="12" rx="2.5" />
      <path d="M5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
    </Svg>
  ),
  duplicate: (s) => (
    <Svg size={s}>
      <rect x="9" y="9" width="12" height="12" rx="2.5" />
      <path d="M5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
    </Svg>
  ),
  plus: (s) => (
    <Svg size={s}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </Svg>
  ),
  check: (s) => (
    <Svg size={s}>
      <polyline points="20 6 9 17 4 12" />
    </Svg>
  ),
  cross: (s) => (
    <Svg size={s}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </Svg>
  ),
  calendar: (s) => (
    <Svg size={s}>
      <rect x="3" y="4" width="18" height="18" rx="2.5" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </Svg>
  ),
  smile: (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <path d="M8 14.5s1.5 2 4 2 4-2 4-2" />
      <circle cx="9" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
    </Svg>
  ),
  hashtag: (s) => (
    <Svg size={s}>
      <line x1="4" y1="9" x2="20" y2="9" />
      <line x1="4" y1="15" x2="20" y2="15" />
      <line x1="10" y1="3" x2="8" y2="21" />
      <line x1="16" y1="3" x2="14" y2="21" />
    </Svg>
  ),
  globe: (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <ellipse cx="12" cy="12" rx="4" ry="9.5" />
      <line x1="2.5" y1="12" x2="21.5" y2="12" />
    </Svg>
  ),
  'arrow-up': (s) => (
    <Svg size={s}>
      <polyline points="18 15 12 9 6 15" />
    </Svg>
  ),
  'arrow-down': (s) => (
    <Svg size={s}>
      <polyline points="6 9 12 15 18 9" />
    </Svg>
  ),
  'chevron-right': (s) => (
    <Svg size={s}>
      <polyline points="9 18 15 12 9 6" />
    </Svg>
  ),
  star: (s) => (
    <SolidSvg size={s}>
      <path d="M12 2.5l2.9 6.08 6.6.87-4.8 4.6 1.2 6.55L12 17.4l-5.9 3.2 1.2-6.55-4.8-4.6 6.6-.87L12 2.5z" />
    </SolidSvg>
  ),
  bolt: (s) => (
    <SolidSvg size={s}>
      <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
    </SolidSvg>
  ),
  'cursor-finger': (s) => (
    <Svg size={s}>
      <path d="M8 13V4.5a1.5 1.5 0 0 1 3 0V12" />
      <path d="M11 11.5v-2a1.5 1.5 0 0 1 3 0V12" />
      <path d="M14 10.5a1.5 1.5 0 0 1 3 0V12" />
      <path d="M17 11.5a1.5 1.5 0 0 1 3 0V16a6 6 0 0 1-6 6h-2 .208a6 6 0 0 1-5.012-2.7L7 19c-.312-.479-1.407-2.388-3.286-5.728a1.5 1.5 0 0 1 .536-2.022 1.867 1.867 0 0 1 2.28.28L8 13" />
    </Svg>
  ),
  'angle-small-down': (s) => (
    <Svg size={s}>
      <polyline points="6 9 12 15 18 9" />
    </Svg>
  ),
  'angle-small-up': (s) => (
    <Svg size={s}>
      <polyline points="18 15 12 9 6 15" />
    </Svg>
  ),
  'angle-small-right': (s) => (
    <Svg size={s}>
      <polyline points="9 18 15 12 9 6" />
    </Svg>
  ),
  'angle-small-left': (s) => (
    <Svg size={s}>
      <polyline points="15 18 9 12 15 6" />
    </Svg>
  ),
  'check-circle': (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <polyline points="8.5 12.5 11 15 16 9.5" />
    </Svg>
  ),
  'cross-circle': (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </Svg>
  ),
  info: (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <line x1="12" y1="16" x2="12" y2="11.5" />
      <circle cx="12" cy="8.2" r="1.1" fill="currentColor" stroke="none" />
    </Svg>
  ),
  document: (s) => (
    <Svg size={s}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="13" y2="17" />
    </Svg>
  ),
  user: (s) => (
    <Svg size={s}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </Svg>
  ),
  users: (s) => (
    <Svg size={s}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </Svg>
  ),
  'comment-quote': (s) => (
    <Svg size={s}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <line x1="8" y1="9" x2="16" y2="9" />
      <line x1="8" y1="13" x2="12" y2="13" />
    </Svg>
  ),
  palette: (s) => (
    <Svg size={s}>
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="8.5" cy="10" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="12" cy="7.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="10" r="1.2" fill="currentColor" stroke="none" />
      <path d="M12 21.5a2.5 2.5 0 0 1-2-4 2 2 0 0 1 1.6-3.2h.4a9.5 9.5 0 0 1 9.5-2" />
    </Svg>
  ),
  disk: (s) => (
    <Svg size={s}>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </Svg>
  ),
  shield: (s) => (
    <Svg size={s}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </Svg>
  ),
  'rocket-lunch': (s) => (
    <Svg size={s}>
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
    </Svg>
  ),
  minus: (s) => (
    <Svg size={s}>
      <line x1="5" y1="12" x2="19" y2="12" />
    </Svg>
  ),
  'share-square': (s) => (
    <Svg size={s}>
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </Svg>
  ),
  search: (s) => (
    <Svg size={s}>
      <circle cx="11" cy="11" r="7.5" />
      <line x1="21" y1="21" x2="16.3" y2="16.3" />
    </Svg>
  ),
  refresh: (s) => (
    <Svg size={s}>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </Svg>
  ),
  'arrows-h': (s) => (
    <Svg size={s}>
      <polyline points="7 8 3 12 7 16" />
      <polyline points="17 8 21 12 17 16" />
      <line x1="3" y1="12" x2="21" y2="12" />
    </Svg>
  ),
  pause: (s) => (
    <SolidSvg size={s}>
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </SolidSvg>
  ),
  play: (s) => (
    <SolidSvg size={s}>
      <path d="M6 4l14 8-14 8V4z" />
    </SolidSvg>
  ),
  'cross-small': (s) => (
    <Svg size={s}>
      <line x1="17" y1="7" x2="7" y2="17" />
      <line x1="7" y1="7" x2="17" y2="17" />
    </Svg>
  ),
  sparkles: (s) => (
    <Svg size={s}>
      <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
      <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
    </Svg>
  ),
};

export const Fi = ({ name, size: sizeProp, style, className }: { name: string; size?: number; style?: React.CSSProperties; className?: string }) => {
  const render = FI_MAP[name];
  if (render) {
    const size = typeof sizeProp === 'number' ? sizeProp : (typeof style?.fontSize === 'number' ? style.fontSize : 15);
    return (
      <span
        className={className}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          lineHeight: 1,
          verticalAlign: 'middle',
          flexShrink: 0,
          ...style,
        }}
      >
        {render(size)}
      </span>
    );
  }
  return (
    <i
      className={`fi fi-sr-${name}${className ? ` ${className}` : ''}`}
      style={{ fontSize: '1em', verticalAlign: 'middle', lineHeight: 1, ...style }}
    />
  );
};

export const IcSend = ({ size }: P) => (
  <SolidSvg size={size}>
    <path d="M21.426 11.095l-17-8A1 1 0 0 0 3.03 4.242l1.212 4.849L12 12l-7.758 2.909-1.212 4.849a1 1 0 0 0 1.396 1.147l17-8a1 1 0 0 0 0-1.81z" />
  </SolidSvg>
);

export const IcTrash = ({ size }: P) => (
  <Svg size={size}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </Svg>
);

export const IcDownload = ({ size }: P) => (
  <Svg size={size}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </Svg>
);

export const IcCopy = ({ size }: P) => (
  <Svg size={size}>
    <rect x="9" y="9" width="12" height="12" rx="2.5" />
    <path d="M5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1" />
  </Svg>
);

export const IcBell = ({ size }: P) => (
  <Svg size={size}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </Svg>
);

export const IcBellOff = ({ size }: P) => (
  <Svg size={size}>
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    <path d="M18.63 13A17.89 17.89 0 0 1 18 8" />
    <path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14" />
    <path d="M18 8a6 6 0 0 0-9.33-4.97" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </Svg>
);

export const IcBox = ({ size }: P) => (
  <Svg size={size}>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.3 7 12 12 20.7 7" />
    <line x1="12" y1="22" x2="12" y2="12" />
  </Svg>
);

export const IcGrid = ({ size }: P) => (
  <Svg size={size}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
  </Svg>
);

export const IcText = ({ size }: P) => (
  <Svg size={size}>
    <polyline points="4 7 4 4 20 4 20 7" />
    <line x1="9" y1="20" x2="15" y2="20" />
    <line x1="12" y1="4" x2="12" y2="20" />
  </Svg>
);

export const IcLayout = ({ size }: P) => (
  <Svg size={size}>
    <rect x="3" y="3" width="18" height="18" rx="2.5" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </Svg>
);

export const IcImages = ({ size }: P) => (
  <Svg size={size}>
    <rect x="3" y="3" width="18" height="18" rx="2.5" />
    <circle cx="8.5" cy="8.5" r="1.7" fill="currentColor" stroke="none" />
    <path d="M21 15.5l-4.5-4.5L6 21" />
  </Svg>
);

export const IcMinus = ({ size }: P) => (
  <Svg size={size}>
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);

export const IcPlus = ({ size }: P) => (
  <Svg size={size}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);

export const IcChevronUp = ({ size }: P) => (
  <Svg size={size}>
    <polyline points="18 15 12 9 6 15" />
  </Svg>
);

export const IcChevronDown = ({ size }: P) => (
  <Svg size={size}>
    <polyline points="6 9 12 15 18 9" />
  </Svg>
);

export const IcX = ({ size }: P) => (
  <Svg size={size}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Svg>
);

export const IcHelpCircle = ({ size }: P) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2.8-3 3" />
    <circle cx="12" cy="17" r="1.1" fill="currentColor" stroke="none" />
  </Svg>
);

export const IcInfo = ({ size }: P) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9.5" />
    <line x1="12" y1="16" x2="12" y2="11.5" />
    <circle cx="12" cy="8.2" r="1.1" fill="currentColor" stroke="none" />
  </Svg>
);

export const IcUser = ({ size }: P) => (
  <Svg size={size}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </Svg>
);

export const IcClock = ({ size }: P) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9.5" />
    <polyline points="12 6.5 12 12 16 14" />
  </Svg>
);

export const IcEmbed = ({ size }: P) => (
  <Svg size={size}>
    <rect x="3" y="4" width="18" height="16" rx="2.5" />
    <line x1="7" y1="4" x2="7" y2="20" />
    <line x1="10.5" y1="9" x2="17" y2="9" />
    <line x1="10.5" y1="13" x2="15" y2="13" />
  </Svg>
);

export const IcCheck = ({ size }: P) => (
  <Svg size={size}>
    <polyline points="20 6 9 17 4 12" />
  </Svg>
);

export const IcAlertTriangle = ({ size }: P) => (
  <Svg size={size}>
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13.5" />
    <circle cx="12" cy="17" r="1.1" fill="currentColor" stroke="none" />
  </Svg>
);

export const IcMenu = ({ size }: P) => (
  <Svg size={size}>
    <line x1="4" y1="6.5" x2="20" y2="6.5" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17.5" x2="20" y2="17.5" />
  </Svg>
);

export const IcChevronLeft = ({ size }: P) => (
  <Svg size={size}>
    <polyline points="15 18 9 12 15 6" />
  </Svg>
);

export const IcChevronRight = ({ size }: P) => (
  <Svg size={size}>
    <polyline points="9 18 15 12 9 6" />
  </Svg>
);

export const DiscordMark = ({ size = 22 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 127.14 96.36" fill="currentColor" aria-hidden="true" style={{ display: 'block', flexShrink: 0 }}>
    <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
  </svg>
);

export function DiscordAvatar({
  src,
  size = 40,
  bg = '#5865f2',
  alt = '',
  className,
}: {
  src?: string | null;
  size?: number;
  bg?: string;
  alt?: string;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    setFailed(false);
  }, [src]);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        className={className}
        onError={() => setFailed(true)}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          objectFit: 'cover',
          display: 'block',
          flexShrink: 0,
        }}
      />
    );
  }

  return (
    <div
      className={className}
      aria-label={alt || 'Discord'}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <DiscordMark size={Math.round(size * 0.58)} />
    </div>
  );
}
