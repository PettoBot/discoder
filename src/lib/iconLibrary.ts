// Shared icon catalog, shapes, fonts, and gradient/solid canvas fill helpers
// for the Role Icons, Badges, and Profile Kit editors.

export type FillMode = 'solid' | 'gradient';
export type GradientDir = 'linear' | 'radial';

export interface ColorStop {
  color: string; // hex e.g. #5865f2
  pos: number;   // 0..100
}

export interface FillValue {
  mode: FillMode;
  solid: string;     // hex
  alpha: number;     // 0..1
  stops: ColorStop[];
  direction: GradientDir;
  angle: number;     // 0..360 deg
}

export const COLOR_SWATCHES = [
  '#ffffff', '#000000', '#5865f2', '#4421db',
  '#ff7abc', '#ed4245', '#f7ac00', '#fee75c',
  '#57f287', '#6adbc6', '#3498db', '#36393f',
];

export function solidFill(hex: string, alpha = 1): FillValue {
  return {
    mode: 'solid',
    solid: hex,
    alpha,
    stops: [
      { color: hex, pos: 0 },
      { color: '#7c66ff', pos: 100 },
    ],
    direction: 'linear',
    angle: 135,
  };
}

export function gradientFill(c1: string, c2: string, angle = 135, direction: GradientDir = 'linear', c3?: string): FillValue {
  const stops: ColorStop[] = c3
    ? [{ color: c1, pos: 0 }, { color: c2, pos: 50 }, { color: c3, pos: 100 }]
    : [{ color: c1, pos: 0 }, { color: c2, pos: 100 }];
  return {
    mode: 'gradient',
    solid: c1,
    alpha: 1,
    stops,
    direction,
    angle,
  };
}

export function hexToRgba(hex: string, alpha = 1): string {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}

export function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map(c => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function primaryHex(fill: FillValue): string {
  return fill.mode === 'solid' ? fill.solid : (fill.stops[0]?.color ?? fill.solid);
}

export function secondaryHex(fill: FillValue): string {
  if (fill.mode === 'solid') return fill.solid;
  return fill.stops[fill.stops.length - 1]?.color ?? fill.stops[0]?.color ?? fill.solid;
}

export function fillToCss(fill: FillValue): string {
  if (fill.mode === 'solid') return hexToRgba(fill.solid, fill.alpha);
  const sorted = [...fill.stops].sort((a, b) => a.pos - b.pos);
  const stopsStr = sorted.map(s => `${hexToRgba(s.color, fill.alpha)} ${s.pos}%`).join(', ');
  if (fill.direction === 'radial') {
    return `radial-gradient(circle, ${stopsStr})`;
  }
  return `linear-gradient(${fill.angle}deg, ${stopsStr})`;
}

export function buildCanvasFill(
  ctx: CanvasRenderingContext2D,
  fill: FillValue,
  x: number,
  y: number,
  w: number,
  h: number,
  angleOffset = 0,
  hueShift = 0,
): string | CanvasGradient {
  if (fill.mode === 'solid' && hueShift === 0) {
    return hexToRgba(fill.solid, fill.alpha);
  }
  if (fill.mode === 'solid') {
    return shiftHexColor(fill.solid, hueShift, fill.alpha);
  }
  const sorted = [...fill.stops].sort((a, b) => a.pos - b.pos);
  const cx = x + w / 2;
  const cy = y + h / 2;
  let grad: CanvasGradient;
  if (fill.direction === 'radial') {
    grad = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.04, cx, cy, Math.max(w, h) * 0.65);
  } else {
    const rad = ((fill.angle + angleOffset - 90) * Math.PI) / 180;
    const dx = Math.cos(rad) * w * 0.55;
    const dy = Math.sin(rad) * h * 0.55;
    grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  }
  for (const s of sorted) {
    const pos = Math.max(0, Math.min(1, s.pos / 100));
    grad.addColorStop(pos, hueShift ? shiftHexColor(s.color, hueShift, fill.alpha) : hexToRgba(s.color, fill.alpha));
  }
  return grad;
}

/**
 * Seamless mirrored horizontal gradient slide for "Flow" animations.
 * Mirrors stops [c0..cn..c0] over 2*w so t=0 and t=1 are identical (zero jump/flip).
 */
export function buildFlowingCanvasFill(
  ctx: CanvasRenderingContext2D,
  fill: FillValue,
  x: number,
  y: number,
  w: number,
  _h: number,
  t: number,
): CanvasGradient {
  const baseStops = fill.mode === 'gradient' && fill.stops.length >= 2
    ? [...fill.stops].sort((a, b) => a.pos - b.pos).map(s => s.color)
    : [fill.solid, shiftHexColor(fill.solid, 42, fill.alpha)];

  const colors = baseStops.length >= 2 ? baseStops : [baseStops[0], '#7c66ff'];
  // Build mirrored cycle: c0 -> c1 -> ... -> cN -> ... -> c1 -> c0
  const mirrored = [...colors, ...colors.slice(0, -1).reverse()];
  const span = Math.max(20, w * 2);
  const shift = ((t % 1) + 1) % 1;
  const startX = x - shift * span;
  const grad = ctx.createLinearGradient(startX, y, startX + span * 2, y);

  // Place two back-to-back mirrored cycles across [0..1]
  const totalSegs = (mirrored.length - 1) * 2;
  let idx = 0;
  for (let rep = 0; rep < 2; rep++) {
    for (let i = 0; i < mirrored.length; i++) {
      if (rep === 1 && i === 0) continue;
      const pos = Math.max(0, Math.min(1, idx / totalSegs));
      const c = mirrored[i];
      grad.addColorStop(pos, c.startsWith('#') ? hexToRgba(c, fill.alpha) : c);
      idx++;
    }
  }
  return grad;
}

export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  return [h * 360, s, l];
}

export function shiftHexColor(hex: string, deg: number, alpha = 1): string {
  const [r, g, b] = hexToRgbTuple(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  const nh = ((h + deg) % 360 + 360) % 360;
  return `hsla(${nh.toFixed(1)}, ${(s * 100).toFixed(1)}%, ${(l * 100).toFixed(1)}%, ${alpha})`;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const to = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

export function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function hexToHsv(hex: string): [number, number, number] {
  const [r0, g0, b0] = hexToRgbTuple(hex);
  const r = r0 / 255, g = g0 / 255, b = b0 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  return [h, max === 0 ? 0 : d / max, max];
}

// 15 exact Discotools role icon shapes
export type RoleShapeId =
  | 'none' | 'circle' | 'square' | 'badge' | 'seal' | 'hex'
  | 'diamond' | 'kite' | 'shield' | 'guard' | 'crest' | 'armor'
  | 'medal' | 'star' | 'triangle';

export interface RoleShapeDef { id: RoleShapeId; label: string }

export const ROLE_SHAPES: RoleShapeDef[] = [
  { id: 'none', label: 'None' },
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'badge', label: 'Badge' },
  { id: 'seal', label: 'Seal' },
  { id: 'hex', label: 'Hexagon' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'kite', label: 'Kite' },
  { id: 'shield', label: 'Shield' },
  { id: 'guard', label: 'Guard' },
  { id: 'crest', label: 'Crest' },
  { id: 'armor', label: 'Armor' },
  { id: 'medal', label: 'Medal' },
  { id: 'star', label: 'Star' },
  { id: 'triangle', label: 'Triangle' },
];

export const ROLE_FONTS = [
  'Montserrat', 'Unbounded', 'Kanit', 'Roboto', 'Lato',
  'Oswald', 'Fugaz One', 'Roboto Slab', 'Libre Baskerville', 'Bree Serif',
  'Cousine', 'Pacifico', 'Permanent Marker', 'Yellowtail', 'Scheherazade New',
];

export const FONT_WEIGHTS: Array<{ label: string; value: number }> = [
  { label: 'Regular', value: 400 },
  { label: 'Medium', value: 500 },
  { label: 'Bold', value: 700 },
  { label: 'Black', value: 900 },
];

export function traceRoleShape(ctx: CanvasRenderingContext2D, shape: RoleShapeId, cx: number, cy: number, r: number) {
  ctx.beginPath();
  switch (shape) {
    case 'circle':
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      break;
    case 'square':
      ctx.rect(cx - r, cy - r, r * 2, r * 2);
      break;
    case 'badge':
      ctx.roundRect(cx - r, cy - r, r * 2, r * 2, r * 0.42);
      break;
    case 'seal': {
      const lobes = 10;
      for (let i = 0; i <= lobes * 8; i++) {
        const a = (i / (lobes * 8)) * Math.PI * 2;
        const rad = r * (0.91 + 0.095 * Math.cos(lobes * a));
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'hex': {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'diamond':
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.96, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.96, cy);
      ctx.closePath();
      break;
    case 'kite':
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.84, cy - r * 0.16);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.84, cy - r * 0.16);
      ctx.closePath();
      break;
    case 'shield':
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r * 0.88, cy - r * 0.65);
      ctx.lineTo(cx + r * 0.84, cy + r * 0.06);
      ctx.quadraticCurveTo(cx + r * 0.72, cy + r * 0.68, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.72, cy + r * 0.68, cx - r * 0.84, cy + r * 0.06);
      ctx.lineTo(cx - r * 0.88, cy - r * 0.65);
      ctx.closePath();
      break;
    case 'guard':
      ctx.moveTo(cx - r * 0.82, cy - r * 0.9);
      ctx.lineTo(cx + r * 0.82, cy - r * 0.9);
      ctx.lineTo(cx + r * 0.82, cy + r * 0.16);
      ctx.quadraticCurveTo(cx + r * 0.7, cy + r * 0.74, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.7, cy + r * 0.74, cx - r * 0.82, cy + r * 0.16);
      ctx.closePath();
      break;
    case 'crest':
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.45, cy - r * 0.72, cx + r * 0.9, cy - r * 0.74);
      ctx.lineTo(cx + r * 0.78, cy + r * 0.12);
      ctx.quadraticCurveTo(cx + r * 0.52, cy + r * 0.72, cx, cy + r);
      ctx.quadraticCurveTo(cx - r * 0.52, cy + r * 0.72, cx - r * 0.78, cy + r * 0.12);
      ctx.lineTo(cx - r * 0.9, cy - r * 0.74);
      ctx.quadraticCurveTo(cx - r * 0.45, cy - r * 0.72, cx, cy - r);
      ctx.closePath();
      break;
    case 'armor':
      ctx.moveTo(cx - r * 0.62, cy - r * 0.94);
      ctx.lineTo(cx + r * 0.62, cy - r * 0.94);
      ctx.lineTo(cx + r * 0.94, cy - r * 0.48);
      ctx.lineTo(cx + r * 0.74, cy + r * 0.46);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r * 0.74, cy + r * 0.46);
      ctx.lineTo(cx - r * 0.94, cy - r * 0.48);
      ctx.closePath();
      break;
    case 'medal':
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 8;
        const px = cx + Math.cos(a) * r;
        const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    case 'star': {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? r : r * 0.48;
        const px = cx + Math.cos(a) * rad;
        const py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'triangle':
      ctx.moveTo(cx, cy - r * 0.96);
      ctx.lineTo(cx + r * 0.98, cy + r * 0.8);
      ctx.lineTo(cx - r * 0.98, cy + r * 0.8);
      ctx.closePath();
      break;
    default:
      break;
  }
}

export interface LibIcon {
  id: string;
  n: string;
  c: string;
  v?: string; // SVG viewBox e.g. "0 0 256 256" or "0 0 36 36"
  col?: number; // 1 when icon is multi-color (Twemoji / official brand logo)
  b: string; // raw SVG inner body
}

export const DEMO_USER = {
  id: '293504726505357312',
  displayName: 'liam',
  username: 'ft8d',
  avatarUrl: '/assets/demo/liam-avatar.png',
  bannerUrl: '/assets/demo/liam-banner.png',
};

export interface IconLibraryData {
  v: number;
  cats: string[];
  icons: LibIcon[];
}

let cachedLib: IconLibraryData | null = null;
let pendingLib: Promise<IconLibraryData> | null = null;
const iconBitmapCache = new Map<string, HTMLImageElement>();

export function loadIconLibrary(): Promise<IconLibraryData> {
  if (cachedLib) return Promise.resolve(cachedLib);
  if (pendingLib) return pendingLib;
  pendingLib = fetch('/data/icons.json')
    .then(r => r.json())
    .then((j: IconLibraryData) => {
      cachedLib = j;
      return j;
    });
  return pendingLib;
}

export function getCachedIcon(id: string): LibIcon | undefined {
  return cachedLib?.icons.find(i => i.id === id);
}

/** Loads an HTMLImageElement preserving multi-color SVGs (brands/Twemoji) or tinting monochrome masks. */
export function getIconMaskImage(icon: LibIcon, fillColor = '#ffffff'): Promise<HTMLImageElement> {
  const isColored = Boolean(icon.col);
  const vb = icon.v || '0 0 256 256';
  const key = isColored ? `${icon.id}::color` : `${icon.id}::${fillColor}`;
  const cached = iconBitmapCache.get(key);
  if (cached && cached.complete) return Promise.resolve(cached);
  const inner = isColored ? icon.b : `<g fill="${fillColor}">${icon.b}</g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="256" height="256" preserveAspectRatio="xMidYMid meet" style="color:${fillColor}">${inner}</svg>`;
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      iconBitmapCache.set(key, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}

export interface RoleSetPreset {
  id: string;
  label: string;
  roles: Array<{ name: string; iconId: string; color: string }>;
}

export const ROLE_SET_PRESETS: RoleSetPreset[] = [
  {
    id: 'staff',
    label: 'Staff',
    roles: [
      { name: 'Founder', iconId: 'crown', color: '#f7ac00' },
      { name: 'Admin', iconId: 'shield-check', color: '#ff5d73' },
      { name: 'Moderator', iconId: 'shield', color: '#5865f2' },
      { name: 'Helper', iconId: 'lifebuoy', color: '#57f287' },
      { name: 'Developer', iconId: 'code', color: '#38bdf8' },
      { name: 'Designer', iconId: 'palette', color: '#ff7abc' },
      { name: 'Booster', iconId: 'rocket', color: '#e879f9' },
    ],
  },
  {
    id: 'levels',
    label: 'Levels',
    roles: [
      { name: 'Legend', iconId: 'trophy', color: '#fee75c' },
      { name: 'Master', iconId: 'medal', color: '#f97316' },
      { name: 'Expert', iconId: 'star', color: '#a855f7' },
      { name: 'Veteran', iconId: 'sword', color: '#38bdf8' },
      { name: 'Regular', iconId: 'flame', color: '#22c55e' },
      { name: 'Member', iconId: 'check-circle', color: '#94a3b8' },
    ],
  },
  {
    id: 'ranks',
    label: 'Ranks',
    roles: [
      { name: 'Diamond', iconId: 'diamond', color: '#38bdf8' },
      { name: 'Platinum', iconId: 'crown', color: '#6adbc6' },
      { name: 'Gold', iconId: 'star', color: '#facc15' },
      { name: 'Silver', iconId: 'shield', color: '#cbd5e1' },
      { name: 'Bronze', iconId: 'medal', color: '#d97706' },
    ],
  },
  {
    id: 'pronouns',
    label: 'Pronouns',
    roles: [
      { name: 'He / Him', iconId: 'heart', color: '#60a5fa' },
      { name: 'She / Her', iconId: 'heart', color: '#ff7abc' },
      { name: 'They / Them', iconId: 'heart', color: '#c084fc' },
      { name: 'Any', iconId: 'star', color: '#6adbc6' },
    ],
  },
  {
    id: 'community',
    label: 'Community',
    roles: [
      { name: 'Artist', iconId: 'palette', color: '#fb7185' },
      { name: 'Musician', iconId: 'music-notes', color: '#c084fc' },
      { name: 'Photographer', iconId: 'camera', color: '#38bdf8' },
      { name: 'Writer', iconId: 'pen-nib', color: '#fbbf24' },
      { name: 'Streamer', iconId: 'video-camera', color: '#a855f7' },
      { name: 'Verified', iconId: 'seal-check', color: '#57f287' },
    ],
  },
  {
    id: 'gaming',
    label: 'Gaming',
    roles: [
      { name: 'DPS', iconId: 'sword', color: '#ef4444' },
      { name: 'Tank', iconId: 'shield', color: '#3b82f6' },
      { name: 'Support', iconId: 'heartbeat', color: '#22c55e' },
      { name: 'Sniper', iconId: 'crosshair', color: '#f59e0b' },
      { name: 'MVP', iconId: 'trophy', color: '#fde047' },
      { name: 'Coach', iconId: 'compass', color: '#6adbc6' },
    ],
  },
];

export const BATCH_PALETTES: Array<{ id: string; label: string; colors: string[] }> = [
  { id: 'diamond', label: 'Diamond to bronze', colors: ['#38bdf8', '#6adbc6', '#facc15', '#cbd5e1', '#d97706', '#b45309', '#92400e'] },
  { id: 'rainbow', label: 'Rainbow', colors: ['#ff5c7c', '#ff9f43', '#fee75c', '#57f287', '#38bdf8', '#818cf8', '#e879f9'] },
  { id: 'sunset', label: 'Sunset', colors: ['#fef08a', '#fb923c', '#f43f5e', '#c026d3', '#7c3aed', '#4c1d95'] },
  { id: 'ocean', label: 'Ocean', colors: ['#ecfeff', '#67e8f9', '#22d3ee', '#0284c7', '#1d4ed8', '#312e81'] },
  { id: 'candy', label: 'Candy', colors: ['#ff7abc', '#f472b6', '#c084fc', '#818cf8', '#38bdf8', '#6adbc6'] },
  { id: 'fire', label: 'Fire', colors: ['#fef08a', '#facc15', '#fb923c', '#f97316', '#ef4444', '#b91c1c'] },
  { id: 'cyber', label: 'Cyberpunk', colors: ['#f43f5e', '#e879f9', '#6366f1', '#22d3ee', '#4ade80', '#fde047'] },
  { id: 'pastel', label: 'Pastel', colors: ['#fecdd3', '#fed7aa', '#fef08a', '#bbf7d0', '#bae6fd', '#ddd6fe'] },
];
