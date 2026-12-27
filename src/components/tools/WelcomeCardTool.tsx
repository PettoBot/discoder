import React, { useCallback, useEffect, useRef, useState } from 'react';
import UiSelect from '../UiSelect';
import {
  buildCanvasFill,
  DEMO_USER,
  FONT_WEIGHTS,
  getIconMaskImage,
  gradientFill,
  loadIconLibrary,
  ROLE_FONTS,
  solidFill,
  type FillValue,
  type IconLibraryData,
} from '../../lib/iconLibrary';
import { downloadBlob } from '../../lib/zip';
import { addToast } from '../ToastSystem';
import { Fi } from '../Icons';
import ColorFillPicker from './ColorFillPicker';
import IconPickerModal from './IconPickerModal';
import DtSlider from './DtSlider';

type LayerKind = 'image' | 'text' | 'shape' | 'icon';
type ShapeKind = 'rect' | 'rounded' | 'circle' | 'diamond' | 'triangle' | 'star';
type MaskKind = 'none' | 'circle' | 'rounded' | 'diamond' | 'hex';
type StudioTab = 'layers' | 'adjust' | 'canvas';
type ExportFmt = 'png' | 'jpeg' | 'webp';

const BLEND_MODES: Array<{ value: GlobalCompositeOperation; label: string }> = [
  { value: 'source-over', label: 'Normal' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'screen', label: 'Screen' },
  { value: 'overlay', label: 'Overlay' },
  { value: 'darken', label: 'Darken' },
  { value: 'lighten', label: 'Lighten' },
  { value: 'color-dodge', label: 'Color Dodge' },
  { value: 'soft-light', label: 'Soft Light' },
  { value: 'hard-light', label: 'Hard Light' },
  { value: 'difference', label: 'Difference' },
];

const CANVAS_PRESETS: Array<{ label: string; w: number; h: number }> = [
  { label: 'Welcome 800×280', w: 800, h: 280 },
  { label: 'Banner 680×240', w: 680, h: 240 },
  { label: 'Avatar 512×512', w: 512, h: 512 },
  { label: 'Splash 960×540', w: 960, h: 540 },
  { label: 'Thumb 1280×720', w: 1280, h: 720 },
  { label: 'Square 1080×1080', w: 1080, h: 1080 },
];

interface StudioLayer {
  id: string;
  name: string;
  kind: LayerKind;
  visible: boolean;
  locked: boolean;
  x: number; // center x in canvas px
  y: number; // center y in canvas px
  w: number;
  h: number;
  rotation: number; // degrees
  flipH: boolean;
  flipV: boolean;
  opacity: number; // 0..1
  blend: GlobalCompositeOperation;
  mask: MaskKind;
  radius: number;
  strokeWidth: number;
  strokeColor: string;
  shadowBlur: number;
  shadowColor: string;
  shadowX: number;
  shadowY: number;
  // Filters
  brightness: number;
  contrast: number;
  saturate: number;
  blur: number;
  hue: number;
  grayscale: number;
  sepia: number;
  invert: number;
  // Kind-specific
  src?: string;
  text?: string;
  font?: string;
  weight?: number;
  fontSize?: number;
  align?: CanvasTextAlign;
  fill?: FillValue;
  shape?: ShapeKind;
  iconId?: string;
}

const uid = () => Math.random().toString(36).slice(2, 9);

function baseLayer(overrides: Partial<StudioLayer> & Pick<StudioLayer, 'kind' | 'name'>): StudioLayer {
  return {
    id: uid(),
    visible: true,
    locked: false,
    x: 400,
    y: 140,
    w: 160,
    h: 160,
    rotation: 0,
    flipH: false,
    flipV: false,
    opacity: 1,
    blend: 'source-over',
    mask: 'none',
    radius: 20,
    strokeWidth: 0,
    strokeColor: '#ffffff',
    shadowBlur: 0,
    shadowColor: 'rgba(0,0,0,0.55)',
    shadowX: 0,
    shadowY: 4,
    brightness: 100,
    contrast: 100,
    saturate: 100,
    blur: 0,
    hue: 0,
    grayscale: 0,
    sepia: 0,
    invert: 0,
    ...overrides,
  };
}

function makeTemplate(tpl: 'welcome' | 'boost' | 'avatar' | 'banner' | 'blank'): { w: number; h: number; bg: FillValue; layers: StudioLayer[] } {
  if (tpl === 'blank') {
    return { w: 800, h: 450, bg: solidFill('#1e1f22'), layers: [] };
  }
  if (tpl === 'avatar') {
    return {
      w: 512,
      h: 512,
      bg: gradientFill('#4f46e5', '#ec4899', 135),
      layers: [
        baseLayer({ kind: 'shape', name: 'Outer Ring', shape: 'circle', x: 256, y: 256, w: 488, h: 488, fill: gradientFill('#22d3ee', '#a855f7', 120), strokeWidth: 0 }),
        baseLayer({ kind: 'image', name: 'Avatar', src: DEMO_USER.avatarUrl, x: 256, y: 256, w: 444, h: 444, mask: 'circle' }),
        baseLayer({ kind: 'icon', name: 'Crown Badge', iconId: 'crown', x: 410, y: 92, w: 96, h: 96, rotation: 22, fill: solidFill('#facc15'), shadowBlur: 12 }),
      ],
    };
  }
  if (tpl === 'boost') {
    return {
      w: 800,
      h: 280,
      bg: gradientFill('#4c1d95', '#db2777', 120),
      layers: [
        baseLayer({ kind: 'image', name: 'Banner BG', src: DEMO_USER.bannerUrl, x: 400, y: 140, w: 820, h: 300, opacity: 0.45, blur: 3 }),
        baseLayer({ kind: 'shape', name: 'Glow', shape: 'circle', x: 400, y: 110, w: 320, h: 320, fill: solidFill('#f472b6', 0.25), blur: 36, blend: 'screen' }),
        baseLayer({ kind: 'image', name: 'Avatar', src: DEMO_USER.avatarUrl, x: 400, y: 92, w: 112, h: 112, mask: 'circle', strokeWidth: 6, strokeColor: '#f472b6', shadowBlur: 18, shadowColor: '#ec4899' }),
        baseLayer({ kind: 'text', name: 'Boost Title', text: 'SERVER BOOST!', font: 'Unbounded', weight: 800, fontSize: 34, x: 400, y: 188, w: 460, h: 50, fill: solidFill('#ffffff'), align: 'center', shadowBlur: 12 }),
        baseLayer({ kind: 'text', name: 'Subtitle', text: `Thank you ${DEMO_USER.displayName} for boosting!`, font: 'Onest', weight: 600, fontSize: 18, x: 400, y: 228, w: 500, h: 34, fill: solidFill('#fce7f3'), align: 'center' }),
      ],
    };
  }
  if (tpl === 'banner') {
    return {
      w: 960,
      h: 540,
      bg: gradientFill('#0f172a', '#2563eb', 135),
      layers: [
        baseLayer({ kind: 'image', name: 'BG Photo', src: DEMO_USER.bannerUrl, x: 480, y: 270, w: 980, h: 560, opacity: 0.4, blur: 2 }),
        baseLayer({ kind: 'shape', name: 'Accent Stripe', shape: 'rounded', x: 480, y: 455, w: 360, h: 8, radius: 4, fill: gradientFill('#38bdf8', '#a855f7', 90) }),
        baseLayer({ kind: 'icon', name: 'Logo', iconId: 'brand-discord-icon', x: 480, y: 180, w: 110, h: 110, shadowBlur: 18 }),
        baseLayer({ kind: 'text', name: 'Server Name', text: 'DISCODER HQ', font: 'Unbounded', weight: 800, fontSize: 54, x: 480, y: 310, w: 720, h: 74, fill: solidFill('#ffffff'), align: 'center', shadowBlur: 16 }),
        baseLayer({ kind: 'text', name: 'Tagline', text: 'Design, customize, and ship Discord visuals.', font: 'Onest', weight: 600, fontSize: 22, x: 480, y: 378, w: 660, h: 40, fill: solidFill('#bae6fd'), align: 'center' }),
      ],
    };
  }
  return {
    w: 800,
    h: 280,
    bg: gradientFill('#1e1b4b', '#0d9488', 120),
    layers: [
      baseLayer({ kind: 'image', name: 'BG Banner', src: DEMO_USER.bannerUrl, x: 400, y: 140, w: 820, h: 300, opacity: 0.45, blur: 1 }),
      baseLayer({ kind: 'shape', name: 'Bottom Bar', shape: 'rect', x: 400, y: 276, w: 800, h: 8, fill: gradientFill('#6adbc6', '#38bdf8', 90) }),
      baseLayer({ kind: 'image', name: 'Avatar', src: DEMO_USER.avatarUrl, x: 116, y: 140, w: 128, h: 128, mask: 'circle', strokeWidth: 5, strokeColor: '#6adbc6', shadowBlur: 16 }),
      baseLayer({ kind: 'text', name: 'Heading', text: 'WELCOME', font: 'Unbounded', weight: 800, fontSize: 40, x: 430, y: 112, w: 460, h: 56, fill: solidFill('#ffffff'), align: 'left', shadowBlur: 12 }),
      baseLayer({ kind: 'text', name: 'Subtitle', text: `${DEMO_USER.displayName} just joined Discoder HQ!`, font: 'Onest', weight: 600, fontSize: 20, x: 430, y: 160, w: 460, h: 36, fill: solidFill('#e2e8f0'), align: 'left' }),
      baseLayer({ kind: 'shape', name: 'Member Pill', shape: 'rounded', x: 282, y: 208, w: 156, h: 30, radius: 15, fill: solidFill('#0f1016', 0.78), strokeWidth: 2, strokeColor: '#6adbc6' }),
      baseLayer({ kind: 'text', name: 'Pill Text', text: 'Member #1,240', font: 'Onest', weight: 700, fontSize: 13, x: 282, y: 208, w: 146, h: 24, fill: solidFill('#ffffff'), align: 'center' }),
    ],
  };
}

function traceMaskPath(ctx: CanvasRenderingContext2D, mask: MaskKind, hw: number, hh: number, r: number) {
  ctx.beginPath();
  if (mask === 'circle') ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
  else if (mask === 'rounded') ctx.roundRect(-hw, -hh, hw * 2, hh * 2, Math.min(r, hw, hh));
  else if (mask === 'diamond') { ctx.moveTo(0, -hh); ctx.lineTo(hw, 0); ctx.lineTo(0, hh); ctx.lineTo(-hw, 0); ctx.closePath(); }
  else if (mask === 'hex') {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(a) * hw, py = Math.sin(a) * hh;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else {
    ctx.rect(-hw, -hh, hw * 2, hh * 2);
  }
}

const FILTER_LOOKS: Array<{ id: string; label: string; vals: Partial<StudioLayer> }> = [
  { id: 'none', label: 'None', vals: { brightness: 100, contrast: 100, saturate: 100, blur: 0, hue: 0, grayscale: 0, sepia: 0, invert: 0 } },
  { id: 'cinema', label: 'Cinema', vals: { brightness: 96, contrast: 122, saturate: 112, sepia: 12, hue: -6, grayscale: 0, invert: 0 } },
  { id: 'warm', label: 'Warm', vals: { brightness: 106, contrast: 108, saturate: 120, sepia: 24, hue: -8, grayscale: 0, invert: 0 } },
  { id: 'cool', label: 'Cool', vals: { brightness: 102, contrast: 110, saturate: 96, sepia: 0, hue: 14, grayscale: 0, invert: 0 } },
  { id: 'noir', label: 'Noir', vals: { brightness: 104, contrast: 132, saturate: 0, grayscale: 100, sepia: 0, hue: 0, invert: 0 } },
  { id: 'vintage', label: 'Vintage', vals: { brightness: 98, contrast: 92, saturate: 78, sepia: 42, hue: 0, grayscale: 0, invert: 0 } },
  { id: 'neon', label: 'Neon', vals: { brightness: 108, contrast: 128, saturate: 175, sepia: 0, hue: 22, grayscale: 0, invert: 0 } },
  { id: 'faded', label: 'Faded', vals: { brightness: 110, contrast: 82, saturate: 85, sepia: 8, grayscale: 0, invert: 0 } },
];

export default function WelcomeCardTool() {
  const init = makeTemplate('welcome');
  const [lib, setLib] = useState<IconLibraryData | null>(null);
  const [tab, setTab] = useState<StudioTab>('layers');
  const [cw, setCw] = useState(init.w);
  const [ch, setCh] = useState(init.h);
  const [bgFill, setBgFill] = useState<FillValue>(init.bg);
  const [transparentBg, setTransparentBg] = useState(false);

  const [layers, setLayers] = useState<StudioLayer[]>(init.layers);
  const [selId, setSelId] = useState<string>(init.layers[2]?.id ?? init.layers[0]?.id ?? '');
  const [past, setPast] = useState<StudioLayer[][]>([]);
  const [future, setFuture] = useState<StudioLayer[][]>([]);
  const [snap, setSnap] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const [showOutline, setShowOutline] = useState(true);
  const [showGrid, setShowGrid] = useState(false);

  const [exportFmt, setExportFmt] = useState<ExportFmt>('png');
  const [exportScale, setExportScale] = useState<1 | 2>(1);
  const [exportQuality, setExportQuality] = useState(92);
  const [pickerOpen, setPickerOpen] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const imgUpRef = useRef<HTMLInputElement>(null);
  const jsonUpRef = useRef<HTMLInputElement>(null);
  const layersRef = useRef<StudioLayer[]>(layers);
  layersRef.current = layers;

  const pendingSnapRef = useRef<StudioLayer[] | null>(null);
  const snapTimerRef = useRef<number | null>(null);

  const dragRef = useRef<{
    mode: 'move' | 'resize' | 'rotate';
    startX: number; startY: number;
    layer: StudioLayer;
    snapshot: StudioLayer[];
    moved: boolean;
  } | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => { loadIconLibrary().then(setLib); }, []);

  useEffect(() => {
    if (past.length === 0) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [past.length]);

  const flushPendingSnap = useCallback(() => {
    if (snapTimerRef.current) {
      window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = null;
    }
    if (pendingSnapRef.current) {
      const s = pendingSnapRef.current;
      pendingSnapRef.current = null;
      setPast(p => [...p.slice(-39), s]);
      setFuture([]);
    }
  }, []);

  const commit = useCallback((next: StudioLayer[]) => {
    flushPendingSnap();
    setPast(p => [...p.slice(-39), layersRef.current]);
    setFuture([]);
    setLayers(next);
  }, [flushPendingSnap]);

  const undo = useCallback(() => {
    flushPendingSnap();
    setPast(p => {
      if (p.length === 0) return p;
      const prev = p[p.length - 1];
      const cur = layersRef.current;
      setFuture(f => [cur, ...f.slice(0, 39)]);
      layersRef.current = prev;
      setLayers(prev);
      setSelId(id => (prev.some(l => l.id === id) ? id : prev[prev.length - 1]?.id ?? ''));
      return p.slice(0, -1);
    });
  }, [flushPendingSnap]);

  const redo = useCallback(() => {
    flushPendingSnap();
    setFuture(f => {
      if (f.length === 0) return f;
      const next = f[0];
      const cur = layersRef.current;
      setPast(p => [...p.slice(-39), cur]);
      layersRef.current = next;
      setLayers(next);
      setSelId(id => (next.some(l => l.id === id) ? id : next[next.length - 1]?.id ?? ''));
      return f.slice(1);
    });
  }, [flushPendingSnap]);

  const selected = layers.find(l => l.id === selId) ?? null;

  /** Updates a layer and records a single debounced pre-edit snapshot for clean Undo/Redo. */
  const updateLayer = (id: string, patch: Partial<StudioLayer>, trackHistory = true) => {
    if (trackHistory) {
      if (!pendingSnapRef.current) {
        pendingSnapRef.current = layersRef.current.map(l => ({ ...l }));
      }
      if (snapTimerRef.current) window.clearTimeout(snapTimerRef.current);
      snapTimerRef.current = window.setTimeout(flushPendingSnap, 380);
    }
    setLayers(prev => {
      const next = prev.map(l => (l.id === id ? { ...l, ...patch } : l));
      layersRef.current = next;
      return next;
    });
  };

  // Preload image/icon assets used by layers
  useEffect(() => {
    layers.forEach(l => {
      if (l.kind === 'image' && l.src && !imgCacheRef.current.has(l.src)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => { imgCacheRef.current.set(l.src!, img); setTick(t => t + 1); };
        img.src = l.src;
      } else if (l.kind === 'icon' && l.iconId && lib) {
        const key = `ic::${l.iconId}`;
        const ic = lib.icons.find(i => i.id === l.iconId);
        if (ic && !imgCacheRef.current.has(key)) {
          getIconMaskImage(ic, '#ffffff').then(img => { imgCacheRef.current.set(key, img); setTick(t => t + 1); });
        }
      }
    });
  }, [layers, lib]);

  const renderScene = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, drawGuides: boolean) => {
    ctx.clearRect(0, 0, w, h);
    if (!transparentBg) {
      ctx.fillStyle = buildCanvasFill(ctx, bgFill, 0, 0, w, h);
      ctx.fillRect(0, 0, w, h);
    }

    for (const l of layers) {
      if (!l.visible) continue;
      ctx.save();
      ctx.globalAlpha = l.opacity;
      ctx.globalCompositeOperation = l.blend;
      ctx.translate(l.x, l.y);
      ctx.rotate((l.rotation * Math.PI) / 180);
      ctx.scale(l.flipH ? -1 : 1, l.flipV ? -1 : 1);

      const filters: string[] = [
        `brightness(${l.brightness}%)`,
        `contrast(${l.contrast}%)`,
        `saturate(${l.saturate}%)`,
      ];
      if (l.blur > 0) filters.push(`blur(${l.blur}px)`);
      if (l.hue !== 0) filters.push(`hue-rotate(${l.hue}deg)`);
      if (l.grayscale > 0) filters.push(`grayscale(${l.grayscale}%)`);
      if (l.sepia > 0) filters.push(`sepia(${l.sepia}%)`);
      if (l.invert > 0) filters.push(`invert(${l.invert}%)`);
      ctx.filter = filters.join(' ');

      if (l.shadowBlur > 0) {
        ctx.shadowColor = l.shadowColor;
        ctx.shadowBlur = l.shadowBlur;
        ctx.shadowOffsetX = l.shadowX;
        ctx.shadowOffsetY = l.shadowY;
      }

      const hw = l.w / 2, hh = l.h / 2;

      if (l.kind === 'image' && l.src) {
        const img = imgCacheRef.current.get(l.src);
        if (img) {
          ctx.save();
          if (l.mask !== 'none') { traceMaskPath(ctx, l.mask, hw, hh, l.radius); ctx.clip(); }
          const cover = Math.max(l.w / img.width, l.h / img.height);
          const iw = img.width * cover, ih = img.height * cover;
          ctx.drawImage(img, -iw / 2, -ih / 2, iw, ih);
          ctx.restore();
          if (l.strokeWidth > 0) {
            ctx.filter = 'none';
            ctx.strokeStyle = l.strokeColor;
            ctx.lineWidth = l.strokeWidth;
            traceMaskPath(ctx, l.mask, hw, hh, l.radius);
            ctx.stroke();
          }
        }
      } else if (l.kind === 'shape') {
        const fill = l.fill ?? solidFill('#5865f2');
        ctx.beginPath();
        if (l.shape === 'circle') ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
        else if (l.shape === 'rounded') ctx.roundRect(-hw, -hh, l.w, l.h, l.radius);
        else if (l.shape === 'diamond') { ctx.moveTo(0, -hh); ctx.lineTo(hw, 0); ctx.lineTo(0, hh); ctx.lineTo(-hw, 0); ctx.closePath(); }
        else if (l.shape === 'triangle') { ctx.moveTo(0, -hh); ctx.lineTo(hw, hh); ctx.lineTo(-hw, hh); ctx.closePath(); }
        else if (l.shape === 'star') {
          for (let i = 0; i < 10; i++) {
            const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
            const rx = i % 2 === 0 ? hw : hw * 0.45, ry = i % 2 === 0 ? hh : hh * 0.45;
            if (i === 0) ctx.moveTo(Math.cos(a) * rx, Math.sin(a) * ry); else ctx.lineTo(Math.cos(a) * rx, Math.sin(a) * ry);
          }
          ctx.closePath();
        } else ctx.rect(-hw, -hh, l.w, l.h);
        ctx.fillStyle = buildCanvasFill(ctx, fill, -hw, -hh, l.w, l.h);
        ctx.fill();
        if (l.strokeWidth > 0) {
          ctx.strokeStyle = l.strokeColor; ctx.lineWidth = l.strokeWidth; ctx.stroke();
        }
      } else if (l.kind === 'icon' && l.iconId) {
        const img = imgCacheRef.current.get(`ic::${l.iconId}`);
        const ic = lib?.icons.find(i => i.id === l.iconId);
        if (img) {
          if (ic?.col) {
            ctx.drawImage(img, -hw, -hh, l.w, l.h);
          } else {
            const tmp = document.createElement('canvas');
            tmp.width = Math.max(8, Math.ceil(l.w)); tmp.height = Math.max(8, Math.ceil(l.h));
            const tCtx = tmp.getContext('2d')!;
            tCtx.drawImage(img, 0, 0, tmp.width, tmp.height);
            tCtx.globalCompositeOperation = 'source-in';
            tCtx.fillStyle = buildCanvasFill(tCtx, l.fill ?? solidFill('#ffffff'), 0, 0, tmp.width, tmp.height);
            tCtx.fillRect(0, 0, tmp.width, tmp.height);
            ctx.drawImage(tmp, -hw, -hh, l.w, l.h);
          }
        }
      } else if (l.kind === 'text') {
        const fSize = l.fontSize ?? 32;
        ctx.font = `${l.weight ?? 700} ${fSize}px "${l.font ?? 'Unbounded'}", sans-serif`;
        ctx.textAlign = l.align ?? 'center';
        ctx.textBaseline = 'middle';
        const lines = (l.text ?? 'Text').split('\n');
        const lineH = fSize * 1.22;
        const startY = -((lines.length - 1) * lineH) / 2;
        const tx = l.align === 'left' ? -hw : l.align === 'right' ? hw : 0;
        if (l.strokeWidth > 0) {
          ctx.strokeStyle = l.strokeColor; ctx.lineWidth = l.strokeWidth; ctx.lineJoin = 'round';
          lines.forEach((ln, i) => ctx.strokeText(ln, tx, startY + i * lineH));
        }
        ctx.fillStyle = buildCanvasFill(ctx, l.fill ?? solidFill('#ffffff'), -hw, -hh, l.w, l.h);
        lines.forEach((ln, i) => ctx.fillText(ln, tx, startY + i * lineH));
      }
      ctx.restore();
    }

    if (drawGuides && showGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      for (let i = 1; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo((w / 3) * i, 0); ctx.lineTo((w / 3) * i, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, (h / 3) * i); ctx.lineTo(w, (h / 3) * i); ctx.stroke();
      }
      ctx.restore();
    }

    if (drawGuides && showOutline && selected && selected.visible) {
      if (snap.x) {
        ctx.save(); ctx.strokeStyle = '#6adbc6'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h); ctx.stroke(); ctx.restore();
      }
      if (snap.y) {
        ctx.save(); ctx.strokeStyle = '#6adbc6'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke(); ctx.restore();
      }
      ctx.save();
      ctx.translate(selected.x, selected.y);
      ctx.rotate((selected.rotation * Math.PI) / 180);
      const hw = selected.w / 2, hh = selected.h / 2;
      ctx.strokeStyle = '#6adbc6';
      ctx.lineWidth = 2;
      ctx.strokeRect(-hw, -hh, selected.w, selected.h);
      // Resize handle (bottom-right)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(hw - 6, hh - 6, 12, 12);
      ctx.strokeRect(hw - 6, hh - 6, 12, 12);
      // Rotate handle (top-center)
      ctx.beginPath(); ctx.moveTo(0, -hh); ctx.lineTo(0, -hh - 22); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -hh - 24, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
  }, [bgFill, transparentBg, layers, selected, showOutline, showGrid, snap, lib]);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    renderScene(c.getContext('2d')!, cw, ch, true);
  }, [cw, ch, renderScene, tick]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * cw,
      y: ((e.clientY - rect.top) / rect.height) * ch,
    };
  };

  const onCanvasDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toCanvasCoords(e);
    if (selected && !selected.locked) {
      const rad = (-selected.rotation * Math.PI) / 180;
      const dx = pt.x - selected.x, dy = pt.y - selected.y;
      const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
      const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
      if (Math.hypot(lx - selected.w / 2, ly - selected.h / 2) < 18) {
        dragRef.current = { mode: 'resize', startX: pt.x, startY: pt.y, layer: { ...selected }, snapshot: layersRef.current.map(x => ({ ...x })), moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
      if (Math.hypot(lx, ly - (-selected.h / 2 - 24)) < 16) {
        dragRef.current = { mode: 'rotate', startX: pt.x, startY: pt.y, layer: { ...selected }, snapshot: layersRef.current.map(x => ({ ...x })), moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
    // Hit test top-most visible unlocked layer
    for (let i = layers.length - 1; i >= 0; i--) {
      const l = layers[i];
      if (!l.visible) continue;
      if (Math.abs(pt.x - l.x) <= l.w / 2 + 6 && Math.abs(pt.y - l.y) <= l.h / 2 + 6) {
        setSelId(l.id);
        if (!l.locked) {
          dragRef.current = { mode: 'move', startX: pt.x, startY: pt.y, layer: { ...l }, snapshot: layersRef.current.map(x => ({ ...x })), moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }
        return;
      }
    }
    setSelId('');
  };

  const onCanvasMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (!d) return;
    const pt = toCanvasCoords(e);
    d.moved = true;
    if (d.mode === 'move') {
      let nx = d.layer.x + (pt.x - d.startX);
      let ny = d.layer.y + (pt.y - d.startY);
      const sx = Math.abs(nx - cw / 2) < 8;
      const sy = Math.abs(ny - ch / 2) < 8;
      if (sx) nx = cw / 2;
      if (sy) ny = ch / 2;
      setSnap({ x: sx, y: sy });
      updateLayer(d.layer.id, { x: Math.round(nx), y: Math.round(ny) }, false);
    } else if (d.mode === 'resize') {
      const nw = Math.max(20, Math.round(d.layer.w + (pt.x - d.startX) * 2));
      const nh = Math.max(20, Math.round(d.layer.h + (pt.y - d.startY) * 2));
      updateLayer(d.layer.id, { w: nw, h: nh }, false);
    } else if (d.mode === 'rotate') {
      const ang = Math.atan2(pt.y - d.layer.y, pt.x - d.layer.x) * (180 / Math.PI) + 90;
      updateLayer(d.layer.id, { rotation: Math.round(ang) }, false);
    }
  };

  const onCanvasUp = () => {
    const d = dragRef.current;
    if (d) {
      // Push the PRE-drag snapshot (not the post-drag state!) so Undo truly reverts the drag
      if (d.moved) {
        flushPendingSnap();
        setPast(p => [...p.slice(-39), d.snapshot]);
        setFuture([]);
      }
      dragRef.current = null;
      setSnap({ x: false, y: false });
    }
  };

  const copyPngToClipboard = () => {
    const out = document.createElement('canvas');
    out.width = cw * exportScale;
    out.height = ch * exportScale;
    const ctx = out.getContext('2d')!;
    ctx.scale(exportScale, exportScale);
    renderScene(ctx, cw, ch, false);
    out.toBlob(async blob => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        addToast('Copied PNG to clipboard!', 'ok');
      } catch {
        addToast('Clipboard image copy blocked in this browser. Use Export PNG.', 'err');
      }
    }, 'image/png');
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (target.closest?.('[role="combobox"], [role="listbox"], [role="option"]')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redo(); else undo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault(); redo();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selected) {
      e.preventDefault();
      const copy = { ...selected, id: uid(), x: selected.x + 18, y: selected.y + 18 };
      commit([...layers, copy]); setSelId(copy.id);
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected && !selected.locked) {
      e.preventDefault();
      commit(layers.filter(l => l.id !== selected.id)); setSelId('');
    } else if (selected && !selected.locked) {
      const step = e.shiftKey ? 12 : 2;
      if (e.key === 'ArrowLeft') { e.preventDefault(); updateLayer(selected.id, { x: selected.x - step }); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); updateLayer(selected.id, { x: selected.x + step }); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); updateLayer(selected.id, { y: selected.y - step }); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); updateLayer(selected.id, { y: selected.y + step }); }
    }
  };

  const addLayer = (l: StudioLayer) => {
    commit([...layers, l]);
    setSelId(l.id);
    setTab('adjust');
  };

  const moveLayer = (id: string, dir: -1 | 1) => {
    const idx = layers.findIndex(l => l.id === id);
    const nxt = idx + dir;
    if (idx < 0 || nxt < 0 || nxt >= layers.length) return;
    const arr = [...layers];
    const [item] = arr.splice(idx, 1);
    arr.splice(nxt, 0, item);
    commit(arr);
  };

  const exportImage = () => {
    const out = document.createElement('canvas');
    out.width = cw * exportScale;
    out.height = ch * exportScale;
    const ctx = out.getContext('2d')!;
    ctx.scale(exportScale, exportScale);
    renderScene(ctx, cw, ch, false);
    const mime = exportFmt === 'jpeg' ? 'image/jpeg' : exportFmt === 'webp' ? 'image/webp' : 'image/png';
    out.toBlob(b => {
      if (b) {
        downloadBlob(b, `discoder-studio-${out.width}x${out.height}.${exportFmt}`);
        addToast(`Exported ${out.width}×${out.height} ${exportFmt.toUpperCase()}!`, 'ok');
      }
    }, mime, exportQuality / 100);
  };

  const saveProject = () => {
    const data = JSON.stringify({ cw, ch, bgFill, transparentBg, layers }, null, 2);
    downloadBlob(new Blob([data], { type: 'application/json' }), 'discoder-studio-project.json');
    addToast('Saved project JSON!', 'ok');
  };

  const openProject = (file: File) => {
    file.text().then(t => {
      try {
        const j = JSON.parse(t);
        if (j.cw && j.ch) { setCw(j.cw); setCh(j.ch); }
        if (j.bgFill) setBgFill(j.bgFill);
        if (typeof j.transparentBg === 'boolean') setTransparentBg(j.transparentBg);
        if (Array.isArray(j.layers)) { commit(j.layers); setSelId(j.layers[0]?.id ?? ''); }
        addToast('Opened project!', 'ok');
      } catch {
        addToast('Invalid project JSON.', 'err');
      }
    });
  };

  const loadTpl = (id: 'welcome' | 'boost' | 'avatar' | 'banner' | 'blank') => {
    const t = makeTemplate(id);
    setCw(t.w); setCh(t.h); setBgFill(t.bg); setTransparentBg(false);
    commit(t.layers); setSelId(t.layers[0]?.id ?? '');
  };

  return (
    <div className="dt-page dt-theme-welcome" tabIndex={0} onKeyDown={onKeyDown} style={{ outline: 'none' }}>
      {pickerOpen && (
        <IconPickerModal
          selectedId={selected?.iconId ?? 'crown'}
          onSelect={id => {
            if (selected?.kind === 'icon') updateLayer(selected.id, { iconId: id, name: id });
            else addLayer(baseLayer({ kind: 'icon', name: id, iconId: id, x: cw / 2, y: ch / 2, w: 96, h: 96, fill: solidFill('#ffffff') }));
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      <div className="dt-hero">
        <div className="dt-hero-copy">
          <h2>Discoder Photo Studio</h2>
          <p>Full multi-layer canvas editor: drag, resize &amp; rotate handles, blend modes, masks, shadows, filters, undo/redo, custom sizes, and PNG/JPG/WebP/JSON export.</p>
        </div>
        <div className="dt-hero-chips">
          <div className="dt-hero-pill">Layers + Blend Modes</div>
          <div className="dt-hero-pill">Undo / Redo</div>
          <div className="dt-hero-pill">{cw}×{ch}px</div>
        </div>
      </div>

      <div className="dt-shell">
        <aside className="dt-sidebar">
          <div className="dt-tabbar">
            <button type="button" className={`dt-tab${tab === 'layers' ? ' active' : ''}`} onClick={() => setTab('layers')}>Layers ({layers.length})</button>
            <button type="button" className={`dt-tab${tab === 'adjust' ? ' active' : ''}`} onClick={() => setTab('adjust')}>Adjust</button>
            <button type="button" className={`dt-tab${tab === 'canvas' ? ' active' : ''}`} onClick={() => setTab('canvas')}>Canvas</button>
          </div>

          <div className="dt-side-scroll">
            <div key={tab} className="dt-tab-pane">
              {tab === 'layers' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Add layer</span>
                    <div className="dt-pill-grid">
                      <button type="button" className="dt-pill-opt" onClick={() => addLayer(baseLayer({ kind: 'text', name: 'Text', text: 'New Text', font: 'Unbounded', weight: 800, fontSize: 36, x: cw / 2, y: ch / 2, w: 320, h: 52, fill: solidFill('#ffffff'), align: 'center' }))}>+ Text</button>
                      <button type="button" className="dt-pill-opt" onClick={() => addLayer(baseLayer({ kind: 'shape', name: 'Shape', shape: 'rounded', x: cw / 2, y: ch / 2, w: 180, h: 120, radius: 16, fill: gradientFill('#6adbc6', '#38bdf8', 120) }))}>+ Shape</button>
                      <button type="button" className="dt-pill-opt" onClick={() => addLayer(baseLayer({ kind: 'image', name: 'Avatar', src: DEMO_USER.avatarUrl, x: cw / 2, y: ch / 2, w: 140, h: 140, mask: 'circle', strokeWidth: 4, strokeColor: '#6adbc6' }))}>+ Avatar</button>
                      <button type="button" className="dt-pill-opt" onClick={() => setPickerOpen(true)}>+ Icon / Brand</button>
                      <button type="button" className="dt-pill-opt" onClick={() => imgUpRef.current?.click()}>+ Image</button>
                      <input ref={imgUpRef} type="file" accept="image/*" hidden onChange={e => {
                        const f = e.target.files?.[0];
                        if (f) {
                          const url = URL.createObjectURL(f);
                          addLayer(baseLayer({ kind: 'image', name: f.name.slice(0, 18), src: url, x: cw / 2, y: ch / 2, w: 220, h: 160 }));
                        }
                        e.target.value = '';
                      }} />
                    </div>
                  </div>

                  <div className="dt-sec">
                    <div className="dt-sec-head">
                      <span className="dt-sec-title">Layer stack (top = front)</span>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button type="button" className="dt-icon-btn" title="Undo (Ctrl+Z)" disabled={past.length === 0} onClick={undo}>↶</button>
                        <button type="button" className="dt-icon-btn" title="Redo (Ctrl+Y)" disabled={future.length === 0} onClick={redo}>↷</button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      {[...layers].reverse().map(l => (
                        <div key={l.id} className={`dt-layer-item${l.id === selId ? ' active' : ''}`} onClick={() => setSelId(l.id)}>
                          <button type="button" className="dt-icon-btn" title="Toggle visibility" onClick={e => { e.stopPropagation(); updateLayer(l.id, { visible: !l.visible }); }}>
                            <Fi name="eye" style={{ fontSize: 13, opacity: l.visible ? 1 : 0.3 }} />
                          </button>
                          <span className="dt-layer-name" style={{ opacity: l.visible ? 1 : 0.45 }}>{l.name}</span>
                          <div className="dt-layer-actions" onClick={e => e.stopPropagation()}>
                            <button type="button" className="dt-icon-btn" title="Lock" onClick={() => updateLayer(l.id, { locked: !l.locked })}>
                              <Fi name="lock" style={{ fontSize: 11, opacity: l.locked ? 1 : 0.3 }} />
                            </button>
                            <button type="button" className="dt-icon-btn" title="Bring forward" onClick={() => moveLayer(l.id, 1)}>
                              <Fi name="angle-small-up" style={{ fontSize: 13 }} />
                            </button>
                            <button type="button" className="dt-icon-btn" title="Send backward" onClick={() => moveLayer(l.id, -1)}>
                              <Fi name="angle-small-down" style={{ fontSize: 13 }} />
                            </button>
                            <button type="button" className="dt-icon-btn" title="Duplicate" onClick={() => { const cp = { ...l, id: uid(), x: l.x + 16, y: l.y + 16 }; commit([...layers, cp]); setSelId(cp.id); }}>
                              <Fi name="copy" style={{ fontSize: 11 }} />
                            </button>
                            <button type="button" className="dt-icon-btn danger" title="Delete" onClick={() => { commit(layers.filter(x => x.id !== l.id)); if (selId === l.id) setSelId(''); }}>
                              <Fi name="trash" style={{ fontSize: 11 }} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {layers.length === 0 && <span className="dt-muted">No layers yet. Add one above or pick a starter template in Canvas.</span>}
                    </div>
                  </div>
                </>
              )}

              {tab === 'adjust' && (
                !selected ? (
                  <div className="dt-muted">Click any layer on the canvas or in Layers to adjust it.</div>
                ) : (
                  <>
                    <div className="dt-sec">
                      <span className="dt-sec-title">{selected.name}</span>
                      <input type="text" className="dt-input" value={selected.name} onChange={e => updateLayer(selected.id, { name: e.target.value })} />
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                        <UiSelect
                          className="dt-select"
                          value={selected.blend}
                          options={BLEND_MODES.map(m => ({ value: m.value, label: m.label }))}
                          onChange={v => updateLayer(selected.id, { blend: v as GlobalCompositeOperation })}
                        />
                        <div className="dt-dl-pair">
                          <button type="button" className="dt-btn-raised" style={{ height: 36 }} onClick={() => updateLayer(selected.id, { flipH: !selected.flipH })}>Flip H</button>
                          <button type="button" className="dt-btn-raised" style={{ height: 36 }} onClick={() => updateLayer(selected.id, { flipV: !selected.flipV })}>Flip V</button>
                        </div>
                      </div>
                      <DtSlider label="Opacity" value={selected.opacity} min={0} max={1} step={0.02} display={`${Math.round(selected.opacity * 100)}%`} onChange={v => updateLayer(selected.id, { opacity: v })} />
                      <DtSlider label="Rotation" value={selected.rotation} min={-180} max={180} display={`${selected.rotation}°`} onChange={v => updateLayer(selected.id, { rotation: v })} />
                    </div>

                    {selected.kind === 'text' && (
                      <div className="dt-sec">
                        <span className="dt-sec-title">Text</span>
                        <textarea className="dt-input" style={{ height: 64, paddingTop: 8, lineHeight: '1.35', resize: 'none' }} value={selected.text ?? ''} onChange={e => updateLayer(selected.id, { text: e.target.value })} />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: 6 }}>
                          <UiSelect
                            className="dt-select"
                            value={selected.font ?? 'Unbounded'}
                            options={ROLE_FONTS.map(f => ({ value: f, label: f }))}
                            onChange={v => updateLayer(selected.id, { font: v })}
                          />
                          <UiSelect
                            className="dt-select"
                            value={selected.weight ?? 700}
                            options={FONT_WEIGHTS.map(w => ({ value: w.value, label: w.label }))}
                            onChange={v => updateLayer(selected.id, { weight: Number(v) })}
                          />
                        </div>
                        <DtSlider label="Font size" value={selected.fontSize ?? 32} min={10} max={128} display={`${selected.fontSize ?? 32}px`} onChange={v => updateLayer(selected.id, { fontSize: v })} />
                        <div className="dt-seg dt-seg-full">
                          {(['left', 'center', 'right'] as const).map(al => (
                            <button key={al} type="button" className={selected.align === al ? 'active' : ''} onClick={() => updateLayer(selected.id, { align: al })}>{al[0].toUpperCase() + al.slice(1)}</button>
                          ))}
                        </div>
                        <ColorFillPicker label="Text fill" value={selected.fill ?? solidFill('#ffffff')} onChange={fill => updateLayer(selected.id, { fill })} />
                      </div>
                    )}

                    {selected.kind === 'shape' && (
                      <div className="dt-sec">
                        <span className="dt-sec-title">Shape</span>
                        <div className="dt-pill-grid">
                          {(['rect', 'rounded', 'circle', 'diamond', 'triangle', 'star'] as const).map(s => (
                            <button key={s} type="button" className={`dt-pill-opt${selected.shape === s ? ' active' : ''}`} onClick={() => updateLayer(selected.id, { shape: s })}>{s[0].toUpperCase() + s.slice(1)}</button>
                          ))}
                        </div>
                        <ColorFillPicker label="Fill" value={selected.fill ?? solidFill('#5865f2')} onChange={fill => updateLayer(selected.id, { fill })} />
                      </div>
                    )}

                    {selected.kind === 'icon' && (
                      <div className="dt-sec">
                        <button type="button" className="dt-btn-raised" onClick={() => setPickerOpen(true)}>Change icon / brand</button>
                        <ColorFillPicker label="Tint (mono icons)" value={selected.fill ?? solidFill('#ffffff')} onChange={fill => updateLayer(selected.id, { fill })} />
                      </div>
                    )}

                    {selected.kind === 'image' && (
                      <div className="dt-sec">
                        <span className="dt-sec-title">Mask / Crop</span>
                        <div className="dt-pill-grid">
                          {(['none', 'circle', 'rounded', 'diamond', 'hex'] as const).map(m => (
                            <button key={m} type="button" className={`dt-pill-opt${selected.mask === m ? ' active' : ''}`} onClick={() => updateLayer(selected.id, { mask: m })}>{m[0].toUpperCase() + m.slice(1)}</button>
                          ))}
                        </div>
                        {selected.mask === 'rounded' && <DtSlider label="Corner radius" value={selected.radius} min={0} max={120} display={`${selected.radius}px`} onChange={v => updateLayer(selected.id, { radius: v })} />}
                      </div>
                    )}

                    <div className="dt-sec">
                      <span className="dt-sec-title">Align &amp; Size</span>
                      <div className="dt-pill-grid">
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { x: Math.round(selected.w / 2) })}>Left</button>
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { x: Math.round(cw / 2) })}>Center H</button>
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { x: Math.round(cw - selected.w / 2) })}>Right</button>
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { y: Math.round(selected.h / 2) })}>Top</button>
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { y: Math.round(ch / 2) })}>Center V</button>
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { y: Math.round(ch - selected.h / 2) })}>Bottom</button>
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { x: cw / 2, y: ch / 2, w: cw, h: ch })}>Fit</button>
                        <button type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, { rotation: 0, flipH: false, flipV: false, opacity: 1 })}>Reset</button>
                      </div>
                    </div>

                    <div className="dt-sec">
                      <span className="dt-sec-title">Border &amp; Shadow</span>
                      <DtSlider label="Stroke width" value={selected.strokeWidth} min={0} max={24} display={`${selected.strokeWidth}px`} onChange={v => updateLayer(selected.id, { strokeWidth: v })} />
                      {selected.strokeWidth > 0 && (
                        <ColorFillPicker label="Stroke color" value={solidFill(selected.strokeColor)} allowGradient={false} allowAlpha={false} onChange={f => updateLayer(selected.id, { strokeColor: f.solid })} />
                      )}
                      <DtSlider label="Shadow blur" value={selected.shadowBlur} min={0} max={50} display={`${selected.shadowBlur}px`} onChange={v => updateLayer(selected.id, { shadowBlur: v })} />
                      {selected.shadowBlur > 0 && (
                        <>
                          <ColorFillPicker label="Shadow color" value={solidFill(selected.shadowColor.startsWith('#') ? selected.shadowColor : '#000000')} allowGradient={false} allowAlpha={false} onChange={f => updateLayer(selected.id, { shadowColor: f.solid })} />
                          <DtSlider label="Shadow X" value={selected.shadowX} min={-40} max={40} display={`${selected.shadowX}px`} onChange={v => updateLayer(selected.id, { shadowX: v })} />
                          <DtSlider label="Shadow Y" value={selected.shadowY} min={-40} max={40} display={`${selected.shadowY}px`} onChange={v => updateLayer(selected.id, { shadowY: v })} />
                        </>
                      )}
                    </div>

                    <div className="dt-sec">
                      <span className="dt-sec-title">Filter looks</span>
                      <div className="dt-pill-grid">
                        {FILTER_LOOKS.map(lk => (
                          <button key={lk.id} type="button" className="dt-pill-opt" onClick={() => updateLayer(selected.id, lk.vals)}>{lk.label}</button>
                        ))}
                      </div>
                      <span className="dt-sub-label">Manual adjustments</span>
                      <DtSlider label="Brightness" value={selected.brightness} min={20} max={200} display={`${selected.brightness}%`} onChange={v => updateLayer(selected.id, { brightness: v })} />
                      <DtSlider label="Contrast" value={selected.contrast} min={20} max={200} display={`${selected.contrast}%`} onChange={v => updateLayer(selected.id, { contrast: v })} />
                      <DtSlider label="Saturation" value={selected.saturate} min={0} max={250} display={`${selected.saturate}%`} onChange={v => updateLayer(selected.id, { saturate: v })} />
                      <DtSlider label="Blur" value={selected.blur} min={0} max={30} display={`${selected.blur}px`} onChange={v => updateLayer(selected.id, { blur: v })} />
                      <DtSlider label="Hue rotate" value={selected.hue} min={-180} max={180} display={`${selected.hue}°`} onChange={v => updateLayer(selected.id, { hue: v })} />
                      <DtSlider label="Grayscale" value={selected.grayscale} min={0} max={100} display={`${selected.grayscale}%`} onChange={v => updateLayer(selected.id, { grayscale: v })} />
                      <DtSlider label="Sepia" value={selected.sepia} min={0} max={100} display={`${selected.sepia}%`} onChange={v => updateLayer(selected.id, { sepia: v })} />
                      <DtSlider label="Invert" value={selected.invert} min={0} max={100} display={`${selected.invert}%`} onChange={v => updateLayer(selected.id, { invert: v })} />
                    </div>
                  </>
                )
              )}

              {tab === 'canvas' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Starter templates</span>
                    <div className="dt-pill-grid">
                      {(['welcome', 'boost', 'avatar', 'banner', 'blank'] as const).map(tp => (
                        <button key={tp} type="button" className="dt-pill-opt" onClick={() => loadTpl(tp)}>{tp[0].toUpperCase() + tp.slice(1)}</button>
                      ))}
                    </div>
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Canvas size</span>
                    <div className="dt-pill-grid">
                      {CANVAS_PRESETS.map(p => (
                        <button key={p.label} type="button" className={`dt-pill-opt${cw === p.w && ch === p.h ? ' active' : ''}`} onClick={() => { setCw(p.w); setCh(p.h); }}>{p.label}</button>
                      ))}
                    </div>
                    <div className="dt-dl-pair">
                      <input type="number" className="dt-input" value={cw} min={128} max={2560} onChange={e => setCw(Math.max(128, Math.min(2560, Number(e.target.value) || 800)))} aria-label="Canvas width" />
                      <input type="number" className="dt-input" value={ch} min={128} max={2560} onChange={e => setCh(Math.max(128, Math.min(2560, Number(e.target.value) || 280)))} aria-label="Canvas height" />
                    </div>
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Background</span>
                    <label className="dt-switch-row" onClick={() => setTransparentBg(v => !v)}>
                      <span>Transparent background</span>
                      <button type="button" className={`dt-switch${transparentBg ? ' on' : ''}`} />
                    </label>
                    {!transparentBg && <ColorFillPicker label="Background fill" value={bgFill} onChange={setBgFill} />}
                    <label className="dt-switch-row" onClick={() => setShowOutline(v => !v)}>
                      <span>Show selection handles</span>
                      <button type="button" className={`dt-switch${showOutline ? ' on' : ''}`} />
                    </label>
                    <label className="dt-switch-row" onClick={() => setShowGrid(v => !v)}>
                      <span>Rule-of-thirds grid</span>
                      <button type="button" className={`dt-switch${showGrid ? ' on' : ''}`} />
                    </label>
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>

        <div className="dt-main">
          <div className="dt-stage" style={{ padding: 20 }}>
            <canvas
              ref={canvasRef}
              width={cw}
              height={ch}
              style={{
                maxWidth: '100%',
                maxHeight: 380,
                width: 'auto',
                height: 'auto',
                borderRadius: 10,
                cursor: 'crosshair',
                boxShadow: '0 20px 52px rgba(0,0,0,0.48)',
                backgroundImage: transparentBg
                  ? 'repeating-conic-gradient(#2c2b3a 0% 25%, #1d1c27 0% 50%)'
                  : undefined,
                backgroundSize: '18px 18px',
              }}
              onPointerDown={onCanvasDown}
              onPointerMove={onCanvasMove}
              onPointerUp={onCanvasUp}
              onPointerCancel={onCanvasUp}
            />
            <div className="dt-float-pill">
              <button type="button" disabled={past.length === 0} onClick={undo}>Undo ({past.length})</button>
              <button type="button" disabled={future.length === 0} onClick={redo}>Redo ({future.length})</button>
              <button type="button" onClick={() => setShowGrid(v => !v)}>{showGrid ? 'Hide Grid' : 'Grid'}</button>
              <span className="dt-float-pill-info">{cw}×{ch}</span>
            </div>
          </div>

          <div className="dt-bottom">
            <div className="dt-bottom-card">
              <span className="dt-card-title">Project file (.json)</span>
              <span className="dt-muted">Shortcuts: Ctrl+Z / Ctrl+Y, Ctrl+D duplicate, Arrows nudge, Delete remove. Drag corner to resize, top dot to rotate.</span>
              <div className="dt-dl-pair">
                <button type="button" className="dt-btn-raised" onClick={saveProject}><Fi name="download" style={{ fontSize: 12 }} /> Save JSON</button>
                <button type="button" className="dt-btn-raised" onClick={() => jsonUpRef.current?.click()}><Fi name="upload" style={{ fontSize: 12 }} /> Open JSON</button>
                <input ref={jsonUpRef} type="file" accept=".json,application/json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) openProject(f); e.target.value = ''; }} />
              </div>
            </div>

            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">Export</span>
                <div className="dt-seg">
                  {(['png', 'jpeg', 'webp'] as const).map(f => (
                    <button key={f} type="button" className={exportFmt === f ? 'active' : ''} onClick={() => setExportFmt(f)}>{f.toUpperCase()}</button>
                  ))}
                </div>
              </div>
              <div className="dt-seg dt-seg-full">
                <button type="button" className={exportScale === 1 ? 'active' : ''} onClick={() => setExportScale(1)}>1× ({cw}×{ch})</button>
                <button type="button" className={exportScale === 2 ? 'active' : ''} onClick={() => setExportScale(2)}>2× HD ({cw * 2}×{ch * 2})</button>
              </div>
              {exportFmt !== 'png' && (
                <DtSlider label="Quality" value={exportQuality} min={40} max={100} display={`${exportQuality}%`} onChange={setExportQuality} />
              )}
              <div className="dt-dl-pair">
                <button type="button" className="dt-btn-mint" style={{ height: 38 }} onClick={exportImage}>
                  <Fi name="download" style={{ fontSize: 13 }} /> Export {exportFmt.toUpperCase()}
                </button>
                <button type="button" className="dt-btn-raised" style={{ height: 38 }} onClick={copyPngToClipboard}>
                  <Fi name="copy" style={{ fontSize: 13 }} /> Copy PNG
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
