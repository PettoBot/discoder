import React, { useEffect, useRef, useState } from 'react';
import UiSelect from '../UiSelect';
import {
  buildCanvasFill,
  buildFlowingCanvasFill,
  DEMO_USER,
  FONT_WEIGHTS,
  getIconMaskImage,
  gradientFill,
  loadIconLibrary,
  primaryHex,
  ROLE_FONTS,
  solidFill,
  type FillValue,
  type IconLibraryData,
} from '../../lib/iconLibrary';
import { encodeAnimatedGif, encodeSlicedBadgeGifs } from '../../lib/gifEncoder';
import { canvasToPngBytes, createZipBlob, downloadBlob } from '../../lib/zip';
import { addToast } from '../ToastSystem';
import { Fi } from '../Icons';
import ColorFillPicker from './ColorFillPicker';
import IconPickerModal from './IconPickerModal';
import DtSlider from './DtSlider';

type BadgeTab = 'design' | 'animation' | 'text';
type BadgeShape = 'pill' | 'chevron' | 'stripe' | 'diamond' | 'stamp' | 'ribbon' | 'wings' | 'slant' | 'arrow' | 'notch' | 'tag' | 'textonly';
type BgAnim = 'still' | 'flow' | 'shift' | 'pulse';
type LightAnim = 'none' | 'shine' | 'twinkle' | 'disco' | 'snow';
type TextAnim = 'still' | 'wave' | 'typing' | 'neon' | 'rainbow' | 'scroll';
type IconAnim = 'still' | 'bounce' | 'spin' | 'beat' | 'swing';
type IconPos = 'left' | 'right' | 'both';

interface BadgePreset {
  id: string;
  label: string;
  shape: BadgeShape;
  bg: FillValue;
  textColor: string;
  font: string;
  weight: number;
  iconId: string;
  bgAnim: BgAnim;
  lightAnim: LightAnim;
  textAnim: TextAnim;
  iconAnim: IconAnim;
  stars: boolean;
  previewCss: string;
}

const BADGE_PRESETS: BadgePreset[] = [
  { id: 'booster', label: 'Booster', shape: 'pill', bg: gradientFill('#ff7abc', '#7c66ff', 105), textColor: '#ffffff', font: 'Unbounded', weight: 800, iconId: 'crown', bgAnim: 'flow', lightAnim: 'shine', textAnim: 'still', iconAnim: 'still', stars: false, previewCss: 'linear-gradient(105deg,#ff7abc,#7c66ff)' },
  { id: 'disco', label: 'Disco', shape: 'chevron', bg: gradientFill('#24006a', '#ff2d9b', 90, 'linear', '#39bfff'), textColor: '#ffffff', font: 'Fugaz One', weight: 700, iconId: 'music-notes', bgAnim: 'shift', lightAnim: 'disco', textAnim: 'wave', iconAnim: 'beat', stars: true, previewCss: 'linear-gradient(90deg,#24006a,#ff2d9b,#39bfff)' },
  { id: 'neon', label: 'Neon', shape: 'pill', bg: solidFill('#111827'), textColor: '#ff7abc', font: 'Pacifico', weight: 400, iconId: 'lightning', bgAnim: 'still', lightAnim: 'twinkle', textAnim: 'neon', iconAnim: 'still', stars: false, previewCss: '#111827' },
  { id: 'terminal', label: 'Terminal', shape: 'stripe', bg: solidFill('#0f1a14'), textColor: '#4ade80', font: 'Cousine', weight: 700, iconId: 'terminal-window', bgAnim: 'still', lightAnim: 'none', textAnim: 'typing', iconAnim: 'still', stars: false, previewCss: '#0f1a14' },
  { id: 'gold', label: 'Gold', shape: 'ribbon', bg: gradientFill('#92400e', '#facc15', 110, 'linear', '#fef08a'), textColor: '#231300', font: 'Unbounded', weight: 800, iconId: 'trophy', bgAnim: 'flow', lightAnim: 'shine', textAnim: 'still', iconAnim: 'still', stars: true, previewCss: 'linear-gradient(110deg,#92400e,#facc15,#fef08a)' },
  { id: 'winter', label: 'Winter', shape: 'slant', bg: gradientFill('#0284c7', '#38bdf8', 115, 'linear', '#bae6fd'), textColor: '#ffffff', font: 'Kanit', weight: 800, iconId: 'snowflake', bgAnim: 'pulse', lightAnim: 'snow', textAnim: 'still', iconAnim: 'spin', stars: false, previewCss: 'linear-gradient(115deg,#0284c7,#38bdf8)' },
  { id: 'rainbow', label: 'Rainbow', shape: 'pill', bg: solidFill('#1b1a24'), textColor: '#ffffff', font: 'Montserrat', weight: 900, iconId: 'star', bgAnim: 'shift', lightAnim: 'twinkle', textAnim: 'rainbow', iconAnim: 'bounce', stars: false, previewCss: 'linear-gradient(90deg,#ef4444,#f59e0b,#22c55e,#38bdf8,#a855f7)' },
  { id: 'ticker', label: 'Ticker', shape: 'arrow', bg: gradientFill('#dc2626', '#f97316', 90), textColor: '#ffffff', font: 'Oswald', weight: 700, iconId: 'flame', bgAnim: 'flow', lightAnim: 'shine', textAnim: 'scroll', iconAnim: 'swing', stars: false, previewCss: 'linear-gradient(90deg,#dc2626,#f97316)' },
  { id: 'owner', label: 'Owner', shape: 'ribbon', bg: gradientFill('#1c1917', '#eab308', 110, 'linear', '#78350f'), textColor: '#fef9c3', font: 'Unbounded', weight: 800, iconId: 'crown', bgAnim: 'flow', lightAnim: 'shine', textAnim: 'still', iconAnim: 'beat', stars: true, previewCss: 'linear-gradient(110deg,#1c1917,#ca8a04)' },
  { id: 'dev', label: 'Dev', shape: 'notch', bg: gradientFill('#0f172a', '#2563eb', 105, 'linear', '#06b6d4'), textColor: '#e0f2fe', font: 'Cousine', weight: 700, iconId: 'code', bgAnim: 'flow', lightAnim: 'shine', textAnim: 'typing', iconAnim: 'still', stars: false, previewCss: 'linear-gradient(105deg,#0f172a,#2563eb,#06b6d4)' },
  { id: 'staff', label: 'Staff', shape: 'pill', bg: gradientFill('#4338ca', '#5865f2', 120), textColor: '#ffffff', font: 'Montserrat', weight: 900, iconId: 'shield-check', bgAnim: 'pulse', lightAnim: 'shine', textAnim: 'still', iconAnim: 'still', stars: false, previewCss: 'linear-gradient(120deg,#4338ca,#5865f2)' },
  { id: 'sakura', label: 'Sakura', shape: 'slant', bg: gradientFill('#fbcfe8', '#f472b6', 115, 'linear', '#ec4899'), textColor: '#500724', font: 'Yellowtail', weight: 700, iconId: 'flower', bgAnim: 'flow', lightAnim: 'snow', textAnim: 'wave', iconAnim: 'swing', stars: false, previewCss: 'linear-gradient(115deg,#fbcfe8,#ec4899)' },
  { id: 'glitch', label: 'Glitch', shape: 'arrow', bg: gradientFill('#0891b2', '#db2777', 90), textColor: '#ffffff', font: 'Fugaz One', weight: 700, iconId: 'game-controller', bgAnim: 'shift', lightAnim: 'disco', textAnim: 'neon', iconAnim: 'bounce', stars: false, previewCss: 'linear-gradient(90deg,#0891b2,#db2777)' },
  { id: 'emerald', label: 'Emerald', shape: 'diamond', bg: gradientFill('#064e3b', '#10b981', 110, 'linear', '#6ee7b7'), textColor: '#ecfdf5', font: 'Kanit', weight: 800, iconId: 'diamond', bgAnim: 'flow', lightAnim: 'twinkle', textAnim: 'still', iconAnim: 'spin', stars: true, previewCss: 'linear-gradient(110deg,#064e3b,#10b981,#6ee7b7)' },
  { id: 'sunset', label: 'Sunset', shape: 'chevron', bg: gradientFill('#7c3aed', '#f43f5e', 100, 'linear', '#fb923c'), textColor: '#ffffff', font: 'Unbounded', weight: 700, iconId: 'sun', bgAnim: 'flow', lightAnim: 'shine', textAnim: 'wave', iconAnim: 'still', stars: false, previewCss: 'linear-gradient(100deg,#7c3aed,#f43f5e,#fb923c)' },
  { id: 'phantom', label: 'Phantom', shape: 'tag', bg: gradientFill('#1e1b4b', '#6d28d9', 120), textColor: '#ddd6fe', font: 'Oswald', weight: 700, iconId: 'ghost', bgAnim: 'pulse', lightAnim: 'twinkle', textAnim: 'neon', iconAnim: 'bounce', stars: false, previewCss: 'linear-gradient(120deg,#1e1b4b,#6d28d9)' },
];

const BADGE_SHAPES: Array<{ id: BadgeShape; label: string; d: string }> = [
  { id: 'pill', label: 'Pill', d: 'M4 7a5 5 0 0 1 5-5h14a5 5 0 0 1 0 10H9a5 5 0 0 1-5-5z' },
  { id: 'chevron', label: 'Chevron', d: 'M2 2h24l4 5-4 5H2l4-5-4-5z' },
  { id: 'stripe', label: 'Stripe', d: 'M2 2h28v10H2z' },
  { id: 'diamond', label: 'Diamond', d: 'M6 2h20l4 5-4 5H6L2 7l4-5z' },
  { id: 'stamp', label: 'Stamp', d: 'M3 2h26v10H3z' },
  { id: 'ribbon', label: 'Ribbon', d: 'M1 2h30l-3 5 3 5H1l3-5-3-5z' },
  { id: 'wings', label: 'Wings', d: 'M1 4l5-2h20l5 2-4 3 4 3-5 2H6l-5-2 4-3-4-3z' },
  { id: 'slant', label: 'Slant', d: 'M5 2h26l-4 10H1L5 2z' },
  { id: 'arrow', label: 'Arrow', d: 'M2 2h24l5 5-5 5H2z' },
  { id: 'notch', label: 'Notch', d: 'M5 2h22l3 3v4l-3 3H5L2 9V5l3-3z' },
  { id: 'tag', label: 'Tag', d: 'M6 2h24v10H6L1 7l5-5z' },
  { id: 'textonly', label: 'Text', d: '' },
];

function traceBadgeShape(ctx: CanvasRenderingContext2D, shape: BadgeShape, x: number, y: number, w: number, h: number, radius: number) {
  if (shape === 'textonly') return false;
  const r = Math.min(radius, h / 2, w / 2);
  ctx.beginPath();
  if (shape === 'pill') {
    ctx.roundRect(x, y, w, h, Math.min(h / 2, Math.max(r, h * 0.48)));
  } else if (shape === 'stripe') {
    ctx.roundRect(x, y, w, h, r * 0.35);
  } else if (shape === 'stamp') {
    // True scalloped postage-stamp border
    const step = Math.max(10, h * 0.22);
    const toothR = step * 0.28;
    const cols = Math.max(4, Math.round(w / step));
    const dx = w / cols;
    const rows = Math.max(2, Math.round(h / step));
    const dy = h / rows;
    ctx.moveTo(x, y);
    for (let i = 0; i < cols; i++) {
      ctx.lineTo(x + i * dx + dx * 0.2, y);
      ctx.arc(x + i * dx + dx * 0.5, y, toothR, Math.PI, 0, true);
      ctx.lineTo(x + (i + 1) * dx, y);
    }
    for (let j = 0; j < rows; j++) {
      ctx.lineTo(x + w, y + j * dy + dy * 0.2);
      ctx.arc(x + w, y + j * dy + dy * 0.5, toothR, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(x + w, y + (j + 1) * dy);
    }
    for (let i = cols; i > 0; i--) {
      ctx.lineTo(x + i * dx - dx * 0.2, y + h);
      ctx.arc(x + i * dx - dx * 0.5, y + h, toothR, 0, Math.PI, true);
      ctx.lineTo(x + (i - 1) * dx, y + h);
    }
    for (let j = rows; j > 0; j--) {
      ctx.lineTo(x, y + j * dy - dy * 0.2);
      ctx.arc(x, y + j * dy - dy * 0.5, toothR, Math.PI / 2, -Math.PI / 2, true);
      ctx.lineTo(x, y + (j - 1) * dy);
    }
    ctx.closePath();
  } else if (shape === 'chevron') {
    const cut = h * 0.28;
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + cut, y + h / 2);
    ctx.closePath();
  } else if (shape === 'ribbon') {
    const cut = h * 0.24;
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - cut, y + h / 2);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + cut, y + h / 2);
    ctx.closePath();
  } else if (shape === 'diamond') {
    const cut = h * 0.34;
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x + cut, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
  } else if (shape === 'wings') {
    const cut = h * 0.3;
    ctx.moveTo(x + cut, y);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + h * 0.22);
    ctx.lineTo(x + w - cut * 0.6, y + h / 2);
    ctx.lineTo(x + w, y + h * 0.78);
    ctx.lineTo(x + w - cut, y + h);
    ctx.lineTo(x + cut, y + h);
    ctx.lineTo(x, y + h * 0.78);
    ctx.lineTo(x + cut * 0.6, y + h / 2);
    ctx.lineTo(x, y + h * 0.22);
    ctx.closePath();
  } else if (shape === 'slant') {
    const sl = h * 0.26;
    ctx.moveTo(x + sl, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - sl, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (shape === 'arrow') {
    const tip = h * 0.38;
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - tip, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - tip, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (shape === 'notch') {
    const c = Math.min(h * 0.24, r + 6);
    ctx.moveTo(x + c, y);
    ctx.lineTo(x + w - c, y);
    ctx.lineTo(x + w, y + c);
    ctx.lineTo(x + w, y + h - c);
    ctx.lineTo(x + w - c, y + h);
    ctx.lineTo(x + c, y + h);
    ctx.lineTo(x, y + h - c);
    ctx.lineTo(x, y + c);
    ctx.closePath();
  } else if (shape === 'tag') {
    const tip = h * 0.36;
    ctx.moveTo(x + tip, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + tip, y + h);
    ctx.lineTo(x, y + h / 2);
    ctx.closePath();
  }
  return true;
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i % 2 === 0 ? r : r * 0.28;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export default function BadgeMakerTool() {
  const [lib, setLib] = useState<IconLibraryData | null>(null);
  const [tab, setTab] = useState<BadgeTab>('design');
  const [activePreset, setActivePreset] = useState('booster');
  const [shape, setShape] = useState<BadgeShape>('pill');
  const [minPieces, setMinPieces] = useState(6);
  const [radius, setRadius] = useState(14);
  const [fullHeight, setFullHeight] = useState(false);

  const [bgSource, setBgSource] = useState<'color' | 'image'>('color');
  const [bgFill, setBgFill] = useState<FillValue>(() => gradientFill('#ff7abc', '#7c66ff', 105));
  const [bgImg, setBgImg] = useState<HTMLImageElement | null>(null);

  const [bgAnim, setBgAnim] = useState<BgAnim>('flow');
  const [lightAnim, setLightAnim] = useState<LightAnim>('shine');
  const [textAnim, setTextAnim] = useState<TextAnim>('still');
  const [iconAnim, setIconAnim] = useState<IconAnim>('still');
  const [loopSec, setLoopSec] = useState(2.0);
  const [playing, setPlaying] = useState(true);

  const [words, setWords] = useState('DISCODER');
  const [textFill, setTextFill] = useState<FillValue>(() => solidFill('#ffffff'));
  const [font, setFont] = useState('Unbounded');
  const [weight, setWeight] = useState(800);
  const [fontSize, setFontSize] = useState(18);
  const [letterSpacing, setLetterSpacing] = useState(0);

  const [showIcon, setShowIcon] = useState(true);
  const [iconId, setIconId] = useState('crown');
  const [iconPos, setIconPos] = useState<IconPos>('left');
  const [iconFill, setIconFill] = useState<FillValue>(() => solidFill('#ffffff'));
  const [cornerStars, setCornerStars] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [previewTheme, setPreviewTheme] = useState<'dark' | 'light'>('dark');
  const [emojiName, setEmojiName] = useState('badge');
  const [fileFmt, setFileFmt] = useState<'gif' | 'png'>('gif');
  const [exporting, setExporting] = useState<string | null>(null);

  const sliceRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const profileRef = useRef<HTMLCanvasElement>(null);
  const iconMaskRef = useRef<HTMLImageElement | null>(null);
  const bgUploadRef = useRef<HTMLInputElement>(null);
  const tRef = useRef(0);

  useEffect(() => {
    loadIconLibrary().then(setLib);
  }, []);

  useEffect(() => {
    const ic = lib?.icons.find(i => i.id === iconId);
    if (!ic) { iconMaskRef.current = null; return; }
    getIconMaskImage(ic, '#ffffff').then(img => { iconMaskRef.current = img; });
  }, [lib, iconId]);

  const pieces = Math.max(1, Math.min(12, minPieces));

  const drawStrip = (ctx: CanvasRenderingContext2D, t: number, totalW: number, totalH: number) => {
    const scale = totalH / 128;
    const padX = 6 * scale;
    const badgeH = fullHeight ? totalH - 4 * scale : totalH * 0.64;
    const bx = padX;
    const by = (totalH - badgeH) / 2;
    const bw = totalW - padX * 2;
    const rad = radius * scale * 2.2;

    ctx.clearRect(0, 0, totalW, totalH);
    ctx.save();

    const hasShape = traceBadgeShape(ctx, shape, bx, by, bw, badgeH, rad);

    if (hasShape) {
      ctx.save();
      const hueOff = bgAnim === 'shift' ? t * 360 : 0;
      if (bgAnim === 'pulse') {
        const sc = 0.98 + 0.02 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2));
        ctx.translate(totalW / 2, totalH / 2);
        ctx.scale(sc, sc);
        ctx.translate(-totalW / 2, -totalH / 2);
      }

      traceBadgeShape(ctx, shape, bx, by, bw, badgeH, rad);
      if (bgSource === 'image' && bgImg) {
        ctx.save();
        ctx.clip();
        const cover = Math.max(bw / bgImg.width, badgeH / bgImg.height);
        ctx.drawImage(bgImg, bx + (bw - bgImg.width * cover) / 2, by + (badgeH - bgImg.height * cover) / 2, bgImg.width * cover, bgImg.height * cover);
        ctx.restore();
      } else if (bgAnim === 'flow') {
        // Seamless mirrored horizontal gradient slide (zero jump/flip on loop)
        ctx.fillStyle = buildFlowingCanvasFill(ctx, bgFill, bx, by, bw, badgeH, t);
        ctx.fill();
      } else {
        ctx.fillStyle = buildCanvasFill(ctx, bgFill, bx, by, bw, badgeH, 0, hueOff);
        ctx.fill();
      }

      if (bgAnim === 'pulse') {
        const glowA = 0.14 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2));
        traceBadgeShape(ctx, shape, bx, by, bw, badgeH, rad);
        ctx.fillStyle = `rgba(255,255,255,${glowA.toFixed(3)})`;
        ctx.fill();
      }

      // Clip light & particle effects inside badge shape
      ctx.save();
      traceBadgeShape(ctx, shape, bx, by, bw, badgeH, rad);
      ctx.clip();

      if (lightAnim === 'shine') {
        const p = Math.min(1, t / 0.7);
        if (t <= 0.7) {
          const eased = (1 - Math.cos(Math.PI * p)) / 2;
          const alpha = Math.sin(Math.PI * p) * 0.62;
          const sx = bx - bw * 0.25 + bw * 1.5 * eased;
          const sg = ctx.createLinearGradient(sx - 58 * scale, by, sx + 58 * scale, by + badgeH * 0.5);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, `rgba(255,255,255,${alpha.toFixed(3)})`);
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sg;
          ctx.fillRect(bx, by, bw, badgeH);
        }
      } else if (lightAnim === 'twinkle') {
        for (let k = 0; k < 10; k++) {
          const px = bx + (((k * 97 + 31) % 94) + 3) / 100 * bw;
          const py = by + (((k * 61 + 19) % 80) + 10) / 100 * badgeH;
          const wave = 0.5 - 0.5 * Math.cos((t + k * 0.1) * Math.PI * 2);
          const a = Math.pow(wave, 1.8);
          drawFourPointStar(ctx, px, py, (2.5 + a * 6.5) * scale, `rgba(255,255,255,${(a * 0.9).toFixed(2)})`);
        }
      } else if (lightAnim === 'disco') {
        // Pure periodic Lissajous orbs (zero loop seam)
        for (let k = 0; k < 5; k++) {
          const phase = (k / 5) * Math.PI * 2;
          const px = bx + (0.5 + 0.42 * Math.sin(t * Math.PI * 2 + phase)) * bw;
          const py = by + (0.5 + 0.34 * Math.cos(t * Math.PI * 4 + phase * 1.4)) * badgeH;
          const grad = ctx.createRadialGradient(px, py, 2, px, py, 52 * scale);
          const hue = (k * 72 + t * 360) % 360;
          grad.addColorStop(0, `hsla(${hue},95%,72%,0.58)`);
          grad.addColorStop(1, `hsla(${hue},95%,72%,0)`);
          ctx.fillStyle = grad;
          ctx.fillRect(bx, by, bw, badgeH);
        }
      } else if (lightAnim === 'snow') {
        for (let k = 0; k < 18; k++) {
          const p = (t + k * 0.09) % 1;
          const fade = Math.sin(p * Math.PI);
          const px = bx + ((k * 53) % 100) / 100 * bw + Math.sin(t * Math.PI * 2 + k) * 6 * scale;
          const py = by + p * badgeH;
          ctx.fillStyle = `rgba(255,255,255,${(0.85 * fade).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px, py, (1.8 + (k % 3) * 0.8) * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
      ctx.restore();
    }

    // Draw icon & text
    const fPx = fontSize * 2.15 * scale;
    ctx.font = `${weight} ${fPx}px "${font}", sans-serif`;
    ctx.textBaseline = 'middle';
    const fullText = words || 'BADGE';
    // Typing with smooth type -> hold -> delete cycle + blinking cursor
    let shownText = fullText;
    let showCursor = false;
    if (textAnim === 'typing') {
      const len = fullText.length;
      if (t < 0.45) {
        shownText = fullText.slice(0, Math.max(1, Math.round((t / 0.45) * len)));
      } else if (t < 0.78) {
        shownText = fullText;
      } else {
        shownText = fullText.slice(0, Math.max(1, Math.round((1 - (t - 0.78) / 0.22) * len)));
      }
      showCursor = Math.floor(t * 6) % 2 === 0;
    }

    const iconSize = badgeH * 0.62;
    const gap = 12 * scale;
    const hasLeft = showIcon && iconMaskRef.current && (iconPos === 'left' || iconPos === 'both');
    const hasRight = showIcon && iconMaskRef.current && (iconPos === 'right' || iconPos === 'both');

    // Measure text width (with letter spacing)
    const chars = [...shownText];
    const ls = letterSpacing * scale * 2;
    const fullChars = [...fullText];
    const baseTextW = fullChars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) + Math.max(0, fullChars.length - 1) * ls;
    const textW = chars.reduce((acc, ch) => acc + ctx.measureText(ch).width, 0) + Math.max(0, chars.length - 1) * ls;
    const contentW = baseTextW + (hasLeft ? iconSize + gap : 0) + (hasRight ? iconSize + gap : 0);

    let cursorX = bx + (bw - contentW) / 2;

    const drawTintIcon = (cx: number, cy: number) => {
      const mask = iconMaskRef.current;
      if (!mask) return;
      ctx.save();
      ctx.translate(cx, cy);
      if (iconAnim === 'bounce') {
        const b = 0.5 - 0.5 * Math.cos(t * Math.PI * 2);
        ctx.translate(0, -b * 8 * scale);
      } else if (iconAnim === 'spin') ctx.rotate(t * Math.PI * 2);
      else if (iconAnim === 'beat') {
        const s = 1 + 0.14 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 2);
        ctx.scale(s, s);
      } else if (iconAnim === 'swing') ctx.rotate(Math.sin(t * Math.PI * 2) * 0.22);

      const icTmp = document.createElement('canvas');
      icTmp.width = Math.max(4, Math.ceil(iconSize));
      icTmp.height = Math.max(4, Math.ceil(iconSize));
      const iCtx = icTmp.getContext('2d');
      if (iCtx) {
        const curIc = lib?.icons.find(i => i.id === iconId);
        iCtx.drawImage(mask, 0, 0, icTmp.width, icTmp.height);
        if (!curIc?.col) {
          iCtx.globalCompositeOperation = 'source-in';
          iCtx.fillStyle = buildCanvasFill(iCtx, iconFill, 0, 0, icTmp.width, icTmp.height);
          iCtx.fillRect(0, 0, icTmp.width, icTmp.height);
        }
        ctx.drawImage(icTmp, -iconSize / 2, -iconSize / 2, iconSize, iconSize);
      }
      ctx.restore();
    };

    const drawCharsAt = (startX: number, list: string[]) => {
      let cx = startX;
      list.forEach((ch, idx) => {
        const cw = ctx.measureText(ch).width;
        const yOff = textAnim === 'wave' ? Math.sin(t * Math.PI * 2 + idx * 0.55) * 5.5 * scale : 0;
        ctx.save();
        if (textAnim === 'neon') {
          const glow = 8 + 7 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2));
          ctx.shadowColor = textFill.solid;
          ctx.shadowBlur = glow * scale;
          ctx.fillStyle = textFill.solid;
          ctx.fillText(ch, cx, totalH / 2 + yOff + scale);
          ctx.shadowBlur = glow * 0.4 * scale;
          ctx.fillStyle = '#ffffff';
          ctx.globalAlpha = 0.32;
          ctx.fillText(ch, cx, totalH / 2 + yOff + scale);
        } else {
          ctx.fillStyle = textAnim === 'rainbow'
            ? `hsl(${((t * 360) + idx * 28) % 360}, 95%, 72%)`
            : buildCanvasFill(ctx, textFill, cx, by, Math.max(10, textW), badgeH);
          ctx.fillText(ch, cx, totalH / 2 + yOff + scale);
        }
        ctx.restore();
        cx += cw + ls;
      });
      return cx;
    };

    if (textAnim === 'scroll') {
      // Seamless dual-copy marquee clipped inside the badge
      ctx.save();
      if (hasShape) {
        traceBadgeShape(ctx, shape, bx, by, bw, badgeH, rad);
        ctx.clip();
      }
      const period = baseTextW + bw * 0.42;
      const offset = t * period;
      ctx.textAlign = 'left';
      drawCharsAt(bx - offset, fullChars);
      drawCharsAt(bx + period - offset, fullChars);
      ctx.restore();
    } else {
      if (hasLeft) {
        drawTintIcon(cursorX + iconSize / 2, totalH / 2);
        cursorX += iconSize + gap;
      }

      ctx.textAlign = 'left';
      const endX = drawCharsAt(cursorX, chars);

      if (showCursor) {
        ctx.fillStyle = textFill.solid;
        ctx.fillRect(endX + 2 * scale, totalH / 2 - fPx * 0.42, 3 * scale, fPx * 0.84);
      }

      if (hasRight) {
        drawTintIcon(cursorX + baseTextW + gap - ls + iconSize / 2, totalH / 2);
      }
    }

    if (cornerStars) {
      const sa = 0.6 + 0.4 * Math.sin(t * Math.PI * 2);
      drawFourPointStar(ctx, bx + 12 * scale, by + 6 * scale, 10 * scale * sa, '#ffffff');
      drawFourPointStar(ctx, bx + bw - 14 * scale, by + badgeH - 8 * scale, 8 * scale * sa, '#fef08a');
    }

    ctx.restore();
  };

  // Animation loop driving both sliced stage cells and profile card preview
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const strip = document.createElement('canvas');

    const tick = (now: number) => {
      if (playing) {
        const dt = (now - last) / 1000;
        tRef.current = (tRef.current + dt / Math.max(0.4, loopSec)) % 1;
      }
      last = now;

      const pieceSize = 128;
      const totalW = pieces * pieceSize;
      strip.width = totalW;
      strip.height = pieceSize;
      const sCtx = strip.getContext('2d');
      if (sCtx) {
        drawStrip(sCtx, tRef.current, totalW, pieceSize);
        for (let i = 0; i < pieces; i++) {
          const c = sliceRefs.current[i];
          if (!c) continue;
          const ctx = c.getContext('2d');
          if (!ctx) continue;
          ctx.clearRect(0, 0, c.width, c.height);
          ctx.drawImage(strip, i * pieceSize, 0, pieceSize, pieceSize, 0, 0, c.width, c.height);
        }
        if (profileRef.current) {
          const pc = profileRef.current;
          const pCtx = pc.getContext('2d');
          if (pCtx) {
            pc.width = Math.max(120, pieces * 26);
            pc.height = 26;
            pCtx.clearRect(0, 0, pc.width, pc.height);
            pCtx.drawImage(strip, 0, 0, pc.width, pc.height);
          }
        }
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });

  const applyPreset = (p: BadgePreset) => {
    setActivePreset(p.id);
    setShape(p.shape);
    setBgSource('color');
    setBgFill(p.bg);
    setTextFill(solidFill(p.textColor));
    setFont(p.font);
    setWeight(p.weight);
    setIconId(p.iconId);
    setShowIcon(true);
    setBgAnim(p.bgAnim);
    setLightAnim(p.lightAnim);
    setTextAnim(p.textAnim);
    setIconAnim(p.iconAnim);
    setCornerStars(p.stars);
  };

  const resetMovement = () => {
    setBgAnim('still');
    setLightAnim('none');
    setTextAnim('still');
    setIconAnim('still');
  };

  const safeBase = emojiName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'badge';
  const codesString = Array.from({ length: pieces }, (_, i) => `:${safeBase}${i + 1}:`).join('');
  const blendHex = previewTheme === 'dark' ? '#242429' : '#ffffff';

  const handleDownloadZip = async () => {
    setExporting('zip');
    try {
      const entries = [];
      if (fileFmt === 'gif') {
        const frames = Math.max(12, Math.min(28, Math.round(loopSec * 12)));
        const gifs = await encodeSlicedBadgeGifs({
          pieces,
          pieceSize: 128,
          frameCount: frames,
          durationSec: loopSec,
          bgHex: blendHex,
          renderStrip: drawStrip,
        });
        for (let i = 0; i < gifs.length; i++) {
          entries.push({ name: `${safeBase}${i + 1}.gif`, data: gifs[i] });
        }
        downloadBlob(createZipBlob(entries), `${safeBase}-gifs.zip`);
        addToast(`Downloaded ${pieces} GIFs (.zip)`, 'ok');
      } else {
        const strip = document.createElement('canvas');
        strip.width = pieces * 128;
        strip.height = 128;
        const sCtx = strip.getContext('2d');
        if (sCtx) drawStrip(sCtx, 0, strip.width, strip.height);
        for (let i = 0; i < pieces; i++) {
          const cell = document.createElement('canvas');
          cell.width = 128;
          cell.height = 128;
          cell.getContext('2d')?.drawImage(strip, i * 128, 0, 128, 128, 0, 0, 128, 128);
          entries.push({ name: `${safeBase}${i + 1}.png`, data: await canvasToPngBytes(cell) });
        }
        downloadBlob(createZipBlob(entries), `${safeBase}-pngs.zip`);
        addToast(`Downloaded ${pieces} PNGs (.zip)`, 'ok');
      }
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadUncut = async () => {
    setExporting('uncut');
    try {
      const w = pieces * 128;
      const h = 128;
      if (fileFmt === 'gif') {
        const frames = Math.max(12, Math.min(28, Math.round(loopSec * 12)));
        const bytes = await encodeAnimatedGif({
          width: w,
          height: h,
          frameCount: frames,
          durationSec: loopSec,
          bgHex: blendHex,
          transparent: true,
          renderFrame: (ctx, t) => drawStrip(ctx, t, w, h),
        });
        downloadBlob(new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], { type: 'image/gif' }), `${safeBase}-uncut.gif`);
        addToast('Downloaded uncut GIF!', 'ok');
      } else {
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const ctx = c.getContext('2d');
        if (ctx) drawStrip(ctx, 0, w, h);
        const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/png'));
        if (blob) downloadBlob(blob, `${safeBase}-uncut.png`);
      }
    } finally {
      setExporting(null);
    }
  };

  const copyCodes = () => {
    navigator.clipboard?.writeText(codesString);
    addToast(`Copied ${codesString}`, 'ok');
  };

  const activeIcon = lib?.icons.find(i => i.id === iconId);

  return (
    <div className="dt-page dt-theme-badges">
      {pickerOpen && (
        <IconPickerModal
          selectedId={iconId}
          onSelect={id => setIconId(id)}
          onClose={() => setPickerOpen(false)}
        />
      )}

      <div className="dt-hero">
        <div className="dt-hero-copy">
          <h2>Make animated Discord badges</h2>
          <p>Design a banner-style badge with animated gradients, light sweeps, colored brands, and Twemoji, then slice it into emoji pieces ready to paste side-by-side.</p>
        </div>
        <div className="dt-hero-chips">
          {['FOUNDER', 'Night owl', 'PARTY HOST', 'SNOW CREW'].map(tag => (
            <div key={tag} className="dt-hero-pill">{tag}</div>
          ))}
        </div>
      </div>

      <div className="dt-shell">
        <aside className="dt-sidebar">
          <div className="dt-tabbar">
            <button type="button" className={`dt-tab${tab === 'design' ? ' active' : ''}`} onClick={() => setTab('design')}>Design</button>
            <button type="button" className={`dt-tab${tab === 'animation' ? ' active' : ''}`} onClick={() => setTab('animation')}>Animation</button>
            <button type="button" className={`dt-tab${tab === 'text' ? ' active' : ''}`} onClick={() => setTab('text')}>Text and icon</button>
          </div>

          <div className="dt-side-scroll">
            <div key={tab} className="dt-tab-pane">
            {tab === 'design' && (
              <>
                <div className="dt-sec">
                  <div className="dt-sec-head">
                    <span className="dt-sec-title">Start from a style</span>
                    <button type="button" className="dt-btn-raised" style={{ height: 26, fontSize: 11, padding: '0 9px' }} onClick={() => applyPreset(BADGE_PRESETS[0])}>
                      Reset
                    </button>
                  </div>
                  <div className="dt-preset-grid">
                    {BADGE_PRESETS.map(p => {
                      const ic = lib?.icons.find(i => i.id === p.iconId);
                      const isRainbow = p.id === 'rainbow';
                      const clipMap: Partial<Record<BadgeShape, string>> = {
                        chevron: 'polygon(0 0, 88% 0, 100% 50%, 88% 100%, 0 100%, 12% 50%)',
                        ribbon: 'polygon(0 0, 100% 0, 90% 50%, 100% 100%, 0 100%, 10% 50%)',
                        slant: 'polygon(12% 0, 100% 0, 88% 100%, 0 100%)',
                        notch: 'polygon(10% 0, 90% 0, 100% 24%, 100% 76%, 90% 100%, 10% 100%, 0 76%, 0 24%)',
                        tag: 'polygon(12% 0, 100% 0, 100% 100%, 12% 100%, 0 50%)',
                        arrow: 'polygon(0 0, 86% 0, 100% 50%, 86% 100%, 0 100%)',
                      };
                      const shapeClip = clipMap[p.shape];
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`dt-preset-card${activePreset === p.id ? ' active' : ''}`}
                          style={{ background: '#171620' }}
                          onClick={() => applyPreset(p)}
                        >
                          <span
                            className={p.bgAnim === 'flow' ? 'dt-pk-preset-drift' : ''}
                            style={{
                              background: isRainbow ? '#1b1a24' : p.previewCss,
                              color: isRainbow ? '#ffffff' : p.textColor,
                              padding: shapeClip ? '4px 14px' : '4px 10px',
                              borderRadius: shapeClip ? 0 : (p.shape === 'pill' ? 999 : p.shape === 'stripe' ? 3 : 6),
                              clipPath: shapeClip,
                              fontFamily: `"${p.font}", sans-serif`,
                              fontWeight: p.id === 'neon' ? 700 : p.weight,
                              fontSize: p.id === 'neon' ? 12.5 : 11,
                              textShadow: p.id === 'neon' ? `0 0 8px ${p.textColor}` : undefined,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              maxWidth: '94%',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {ic && (
                              <svg viewBox="0 0 256 256" width={11} height={11} style={{ flexShrink: 0, color: p.id === 'gold' ? '#231300' : p.textColor }} dangerouslySetInnerHTML={{ __html: ic.b }} />
                            )}
                            {p.id === 'rainbow' ? (
                              <span style={{ background: p.previewCss, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: 900 }}>
                                {p.label}
                              </span>
                            ) : p.label}
                            {p.id === 'terminal' && <span style={{ opacity: 0.75 }}>|</span>}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Shape</span>
                  <div className="dt-shape-grid">
                    {BADGE_SHAPES.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        className={`dt-shape-btn${shape === s.id ? ' active' : ''}`}
                        onClick={() => setShape(s.id)}
                      >
                        {s.d ? (
                          <svg viewBox="0 0 32 14" width={26} height={12} fill="currentColor">
                            <path d={s.d} />
                          </svg>
                        ) : (
                          <span style={{ fontWeight: 800, fontSize: 11 }}>Abc</span>
                        )}
                      </button>
                    ))}
                  </div>

                  <DtSlider label="Minimum length" value={minPieces} min={1} max={12} display={`${pieces} ${pieces === 1 ? 'piece' : 'pieces'}`} onChange={setMinPieces} />
                  <DtSlider label="Corner radius" value={radius} min={0} max={16} display={`${radius}`} onChange={setRadius} />
                  <label className="dt-switch-row" onClick={() => setFullHeight(v => !v)}>
                    <span>Use the full height of an emoji</span>
                    <button type="button" className={`dt-switch${fullHeight ? ' on' : ''}`} />
                  </label>
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Background</span>
                  <div className="dt-seg dt-seg-full">
                    <button type="button" className={bgSource === 'color' ? 'active' : ''} onClick={() => setBgSource('color')}>Color</button>
                    <button type="button" className={bgSource === 'image' ? 'active' : ''} onClick={() => setBgSource('image')}>GIF or image</button>
                  </div>
                  {bgSource === 'color' ? (
                    <ColorFillPicker label="Background color" value={bgFill} onChange={setBgFill} />
                  ) : (
                    <>
                      <button type="button" className="dt-upload-zone" onClick={() => bgUploadRef.current?.click()}>
                        <Fi name="upload" style={{ fontSize: 15 }} />
                        <span>{bgImg ? 'Replace background image' : 'Add a GIF or image'}</span>
                        <small style={{ opacity: 0.65, fontSize: 10.5 }}>It gets split with the badge.</small>
                      </button>
                      <input
                        ref={bgUploadRef}
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={e => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const url = URL.createObjectURL(f);
                          const img = new Image();
                          img.onload = () => setBgImg(img);
                          img.src = url;
                          e.target.value = '';
                        }}
                      />
                    </>
                  )}
                </div>
              </>
            )}

            {tab === 'animation' && (
              <>
                <div className="dt-sec">
                  <span className="dt-sec-title">Background</span>
                  <div className="dt-pill-grid">
                    {([['still', 'Still'], ['flow', 'Flow'], ['shift', 'Color shift'], ['pulse', 'Pulse']] as const).map(([id, lbl]) => (
                      <button key={id} type="button" className={`dt-pill-opt${bgAnim === id ? ' active' : ''}`} onClick={() => setBgAnim(id)}>{lbl}</button>
                    ))}
                  </div>
                </div>
                <div className="dt-sec">
                  <span className="dt-sec-title">Light and particles</span>
                  <div className="dt-pill-grid">
                    {([['none', 'None'], ['shine', 'Shine'], ['twinkle', 'Twinkle'], ['disco', 'Disco lights'], ['snow', 'Snow']] as const).map(([id, lbl]) => (
                      <button key={id} type="button" className={`dt-pill-opt${lightAnim === id ? ' active' : ''}`} onClick={() => setLightAnim(id)}>{lbl}</button>
                    ))}
                  </div>
                </div>
                <div className="dt-sec">
                  <span className="dt-sec-title">Text</span>
                  <div className="dt-pill-grid">
                    {([['still', 'Still'], ['wave', 'Wave'], ['typing', 'Typing'], ['neon', 'Neon'], ['rainbow', 'Rainbow'], ['scroll', 'Scroll']] as const).map(([id, lbl]) => (
                      <button key={id} type="button" className={`dt-pill-opt${textAnim === id ? ' active' : ''}`} onClick={() => setTextAnim(id)}>{lbl}</button>
                    ))}
                  </div>
                </div>
                <div className="dt-sec">
                  <span className="dt-sec-title">Icon</span>
                  <div className="dt-pill-grid">
                    {([['still', 'Still'], ['bounce', 'Bounce'], ['spin', 'Spin'], ['beat', 'Beat'], ['swing', 'Swing']] as const).map(([id, lbl]) => (
                      <button key={id} type="button" className={`dt-pill-opt${iconAnim === id ? ' active' : ''}`} onClick={() => setIconAnim(id)}>{lbl}</button>
                    ))}
                  </div>
                </div>
                <div className="dt-sec">
                  <span className="dt-sec-title">Timing</span>
                  <DtSlider label="Loop length" value={loopSec} min={0.8} max={5} step={0.1} display={`${loopSec.toFixed(1)} s`} onChange={setLoopSec} />
                  <button type="button" className="dt-btn-raised" onClick={resetMovement}>Remove all movement</button>
                </div>
              </>
            )}

            {tab === 'text' && (
              <>
                <div className="dt-sec">
                  <span className="dt-sec-title">Words</span>
                  <input type="text" className="dt-input" value={words} onChange={e => setWords(e.target.value)} placeholder="DISCODER" />
                  <ColorFillPicker label="Text color" value={textFill} onChange={setTextFill} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 8 }}>
                    <UiSelect
                      className="dt-select"
                      value={font}
                      options={ROLE_FONTS.map(f => ({ value: f, label: f }))}
                      onChange={setFont}
                    />
                    <UiSelect
                      className="dt-select"
                      value={weight}
                      options={FONT_WEIGHTS.map(w => ({ value: w.value, label: w.label }))}
                      onChange={v => setWeight(Number(v))}
                    />
                  </div>
                  <DtSlider label="Size" value={fontSize} min={10} max={24} display={`${fontSize} px`} onChange={setFontSize} />
                  <DtSlider label="Letter spacing" value={letterSpacing} min={-1} max={8} step={0.5} display={letterSpacing.toFixed(1)} onChange={setLetterSpacing} />
                </div>

                <div className="dt-sec">
                  <label className="dt-switch-row" onClick={() => setShowIcon(v => !v)}>
                    <span className="dt-sec-title">Icon</span>
                    <button type="button" className={`dt-switch${showIcon ? ' on' : ''}`} />
                  </label>
                  {showIcon && (
                    <>
                      <button type="button" className="dt-btn-raised" onClick={() => setPickerOpen(true)}>
                        {activeIcon && <svg viewBox={activeIcon.v || '0 0 256 256'} preserveAspectRatio="xMidYMid meet" width={15} height={15} fill="currentColor" dangerouslySetInnerHTML={{ __html: activeIcon.b }} />}
                        Change icon
                      </button>
                      <div className="dt-seg dt-seg-full">
                        {(['left', 'right', 'both'] as const).map(pos => (
                          <button key={pos} type="button" className={iconPos === pos ? 'active' : ''} onClick={() => setIconPos(pos)}>
                            {pos[0].toUpperCase() + pos.slice(1)}
                          </button>
                        ))}
                      </div>
                      <ColorFillPicker label="Icon color" value={iconFill} onChange={setIconFill} />
                    </>
                  )}
                  <label className="dt-switch-row" onClick={() => setCornerStars(v => !v)}>
                    <span>Corner stars</span>
                    <button type="button" className={`dt-switch${cornerStars ? ' on' : ''}`} />
                  </label>
                </div>
              </>
            )}
            </div>
          </div>
        </aside>

        <div className="dt-main">
          <div className="dt-stage">
            <div className="dt-slice-row">
              {Array.from({ length: pieces }, (_, i) => (
                <div
                  key={i}
                  className="dt-slice-cell"
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <canvas
                    ref={el => { sliceRefs.current[i] = el; }}
                    width={128}
                    height={128}
                    style={{ width: '100%', height: '100%' }}
                  />
                </div>
              ))}
            </div>
            <div className="dt-float-pill">
              <span className="dt-float-pill-info">{pieces} {pieces === 1 ? 'piece' : 'pieces'}</span>
              <button type="button" onClick={() => setPlaying(v => !v)}>
                <Fi name={playing ? 'pause' : 'play'} style={{ fontSize: 11 }} />
                {playing ? 'Pause' : 'Play'}
              </button>
            </div>
          </div>

          <div className="dt-bottom">
            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">On your profile</span>
                <div className="dt-seg">
                  <button type="button" className={previewTheme === 'dark' ? 'active' : ''} onClick={() => setPreviewTheme('dark')}>Dark</button>
                  <button type="button" className={previewTheme === 'light' ? 'active' : ''} onClick={() => setPreviewTheme('light')}>Light</button>
                </div>
              </div>
              <div className={`dt-dc-profile-mock ${previewTheme}`}>
                <div style={{ height: 52, background: `url(${DEMO_USER.bannerUrl}) center/cover, ${primaryHex(bgFill)}` }} />
                <div style={{ padding: '0 14px 14px' }}>
                  <img
                    src={DEMO_USER.avatarUrl}
                    alt={DEMO_USER.displayName}
                    style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: `4px solid ${blendHex}`, marginTop: -26, display: 'block' }}
                  />
                  <div style={{ marginTop: 6, fontWeight: 800, fontSize: 14 }}>{DEMO_USER.displayName}</div>
                  <div style={{ fontSize: 11.5, opacity: 0.65, marginBottom: 8 }}>{DEMO_USER.username}</div>
                  <canvas ref={profileRef} style={{ height: 22, maxWidth: '100%' }} />
                </div>
              </div>
            </div>

            <div className="dt-bottom-card">
              <span className="dt-card-title">Download</span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="text"
                  className="dt-input"
                  value={emojiName}
                  onChange={e => setEmojiName(e.target.value)}
                  placeholder="badge"
                  aria-label="Emoji name"
                />
                <div className="dt-seg">
                  <button type="button" className={fileFmt === 'gif' ? 'active' : ''} onClick={() => setFileFmt('gif')}>GIF</button>
                  <button type="button" className={fileFmt === 'png' ? 'active' : ''} onClick={() => setFileFmt('png')}>PNG</button>
                </div>
              </div>
              <button type="button" className="dt-btn-mint" disabled={exporting !== null} onClick={handleDownloadZip}>
                <Fi name="download" style={{ fontSize: 14 }} />
                {exporting === 'zip'
                  ? `Encoding ${fileFmt.toUpperCase()}s...`
                  : `Download ${pieces} ${fileFmt.toUpperCase()}${pieces === 1 ? '' : 's'} (.zip)`}
              </button>
              <div className="dt-dl-pair">
                <button type="button" className="dt-btn-raised" onClick={copyCodes}>
                  <Fi name="copy" style={{ fontSize: 12 }} /> Copy codes
                </button>
                <button type="button" className="dt-btn-raised" disabled={exporting !== null} onClick={handleDownloadUncut}>
                  <Fi name="picture" style={{ fontSize: 12 }} /> {exporting === 'uncut' ? 'Encoding...' : `Uncut ${fileFmt.toUpperCase()}`}
                </button>
              </div>
              <span className="dt-muted">
                {fileFmt === 'gif'
                  ? 'Soft edges are blended for the theme chosen in the preview.'
                  : 'Transparent PNGs, 128 px each.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="dt-steps">
        <div className="dt-step-card">
          <span className="dt-step-num">1</span>
          <strong>Upload the pieces</strong>
          <span>Extract the .zip and upload {safeBase}1..{safeBase}{pieces} as custom emojis in a server.</span>
        </div>
        <div className="dt-step-card">
          <span className="dt-step-num">2</span>
          <strong>Copy the codes</strong>
          <span>Click Copy codes to grab the exact sequence: {codesString}</span>
        </div>
        <div className="dt-step-card">
          <span className="dt-step-num">3</span>
          <strong>Paste them</strong>
          <span>Paste all codes side-by-side in your bio or a message to stitch the full badge.</span>
        </div>
      </div>
    </div>
  );
}
