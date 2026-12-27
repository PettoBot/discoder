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
  secondaryHex,
  solidFill,
  type FillValue,
  type IconLibraryData,
} from '../../lib/iconLibrary';
import { encodeAnimatedGif } from '../../lib/gifEncoder';
import { canvasToPngBytes, createZipBlob, downloadBlob } from '../../lib/zip';
import { addToast } from '../ToastSystem';
import { Fi } from '../Icons';
import ColorFillPicker from './ColorFillPicker';
import IconPickerModal from './IconPickerModal';
import DtSlider from './DtSlider';

type PkTab = 'pictures' | 'animation' | 'words';
type PkScope = 'both' | 'avatar' | 'banner';
type RingStyle = 'none' | 'solid' | 'spin' | 'comet' | 'neon' | 'dashes' | 'bars';
type BgEffect = 'none' | 'aurora' | 'pulse' | 'flow';
type DistortFx = 'none' | 'glitch' | 'wave' | 'scan';
type LightFx = 'none' | 'shine' | 'holo' | 'vignette';
type ParticleFx = 'none' | 'snow' | 'petals' | 'embers' | 'stars' | 'bubbles' | 'disco' | 'warp' | 'hearts';
type TextMove = 'still' | 'wave' | 'typing' | 'neon' | 'rainbow';
type IconMove = 'still' | 'bounce' | 'spin' | 'beat' | 'swing';

interface PkPreset {
  id: string;
  label: string;
  colors: FillValue;
  bgFx: BgEffect;
  distort: DistortFx;
  light: LightFx;
  particles: ParticleFx;
  ring: RingStyle;
}

const PK_PRESETS: PkPreset[] = [
  { id: 'aurora', label: 'Aurora', colors: gradientFill('#6a2cff', '#5eead4', 120), bgFx: 'aurora', distort: 'none', light: 'shine', particles: 'stars', ring: 'spin' },
  { id: 'sakura', label: 'Sakura', colors: gradientFill('#ff9cc8', '#d94c8a', 135), bgFx: 'flow', distort: 'none', light: 'shine', particles: 'petals', ring: 'comet' },
  { id: 'glitch', label: 'Glitch', colors: gradientFill('#e11d48', '#06b6d4', 90), bgFx: 'pulse', distort: 'glitch', light: 'none', particles: 'none', ring: 'dashes' },
  { id: 'ember', label: 'Ember', colors: gradientFill('#b91c1c', '#f59e0b', 130, 'linear', '#fde047'), bgFx: 'aurora', distort: 'none', light: 'vignette', particles: 'embers', ring: 'neon' },
  { id: 'deepsea', label: 'Deep sea', colors: gradientFill('#0e7490', '#0f172a', 120), bgFx: 'flow', distort: 'wave', light: 'holo', particles: 'bubbles', ring: 'spin' },
  { id: 'tape', label: 'Tape', colors: gradientFill('#db2777', '#4c1d95', 110), bgFx: 'pulse', distort: 'scan', light: 'vignette', particles: 'none', ring: 'bars' },
  { id: 'blizzard', label: 'Blizzard', colors: gradientFill('#38bdf8', '#1e3a8a', 135), bgFx: 'flow', distort: 'none', light: 'shine', particles: 'snow', ring: 'comet' },
  { id: 'hologram', label: 'Hologram', colors: gradientFill('#a855f7', '#38bdf8', 120, 'linear', '#f472b6'), bgFx: 'aurora', distort: 'none', light: 'holo', particles: 'stars', ring: 'neon' },
  { id: 'party', label: 'Party', colors: gradientFill('#9333ea', '#ec4899', 90, 'linear', '#38bdf8'), bgFx: 'pulse', distort: 'none', light: 'shine', particles: 'disco', ring: 'bars' },
  { id: 'hyperspace', label: 'Hyperspace', colors: gradientFill('#09092b', '#4f46e5', 120), bgFx: 'aurora', distort: 'none', light: 'shine', particles: 'warp', ring: 'comet' },
  { id: 'gold', label: 'Gold', colors: gradientFill('#92400e', '#facc15', 115, 'linear', '#fef08a'), bgFx: 'flow', distort: 'none', light: 'shine', particles: 'stars', ring: 'solid' },
  { id: 'lovestruck', label: 'Lovestruck', colors: gradientFill('#fb7185', '#be123c', 135), bgFx: 'pulse', distort: 'none', light: 'vignette', particles: 'hearts', ring: 'neon' },
  { id: 'cyberpunk', label: 'Cyberpunk', colors: gradientFill('#f43f5e', '#22d3ee', 105, 'linear', '#7c3aed'), bgFx: 'aurora', distort: 'glitch', light: 'holo', particles: 'warp', ring: 'dashes' },
  { id: 'emerald', label: 'Emerald', colors: gradientFill('#064e3b', '#10b981', 125, 'linear', '#6ee7b7'), bgFx: 'flow', distort: 'none', light: 'shine', particles: 'stars', ring: 'neon' },
  { id: 'midnight', label: 'Midnight', colors: gradientFill('#020617', '#1e3a8a', 135, 'linear', '#6366f1'), bgFx: 'aurora', distort: 'none', light: 'vignette', particles: 'snow', ring: 'comet' },
  { id: 'cotton', label: 'Cotton Candy', colors: gradientFill('#f9a8d4', '#7dd3fc', 120, 'linear', '#c4b5fd'), bgFx: 'flow', distort: 'none', light: 'shine', particles: 'bubbles', ring: 'spin' },
];

function drawPresetHeart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.5, y - s, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.5, y - s, x + s, y - s * 0.4, x, y + s * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawFourStar(ctx: CanvasRenderingContext2D, sx: number, sy: number, sr: number) {
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const ang = (k / 8) * Math.PI * 2;
    const rad = k % 2 === 0 ? sr : sr * 0.28;
    if (k === 0) ctx.moveTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
    else ctx.lineTo(sx + Math.cos(ang) * rad, sy + Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function PresetMiniBanner({ preset }: { preset: PkPreset }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.width;
    const h = c.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = buildCanvasFill(ctx, preset.colors, 0, 0, w, h);
    ctx.fillRect(0, 0, w, h);

    if (preset.bgFx === 'aurora') {
      const c1 = primaryHex(preset.colors);
      const c2 = secondaryHex(preset.colors);
      const g = ctx.createRadialGradient(w * 0.28, h * 0.32, 4, w * 0.28, h * 0.32, w * 0.65);
      g.addColorStop(0, c2 + 'bb'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const g2 = ctx.createRadialGradient(w * 0.78, h * 0.72, 4, w * 0.78, h * 0.72, w * 0.5);
      g2.addColorStop(0, c1 + 'cc'); g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h);
    }

    if (preset.light === 'holo') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, 'rgba(255,255,255,0.18)');
      g.addColorStop(0.32, 'rgba(255,105,235,0.34)');
      g.addColorStop(0.55, 'rgba(255,255,255,0.48)');
      g.addColorStop(0.78, 'rgba(56,189,248,0.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (preset.light === 'shine') {
      const g = ctx.createLinearGradient(w * 0.35, 0, w * 0.85, h);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.36)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }

    if (preset.particles === 'disco') {
      for (let gx = 10; gx < w; gx += 16) {
        for (let gy = 8; gy < h; gy += 15) {
          const a = 0.25 + 0.55 * Math.abs(Math.sin(gx * 0.13 + gy * 0.21));
          ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(gx, gy, 3.6, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (preset.particles === 'warp') {
      ctx.strokeStyle = 'rgba(255,255,255,0.6)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const r0 = 20 + (i % 3) * 14;
        const r1 = r0 + 20 + (i % 4) * 9;
        ctx.beginPath();
        ctx.moveTo(w / 2 + Math.cos(ang) * r0, h / 2 + Math.sin(ang) * r0 * 0.6);
        ctx.lineTo(w / 2 + Math.cos(ang) * r1, h / 2 + Math.sin(ang) * r1 * 0.6);
        ctx.stroke();
      }
    } else if (preset.particles === 'bubbles') {
      for (let i = 0; i < 11; i++) {
        const bx = ((i * 39 + 14) % (w - 12)) + 6;
        const by = ((i * 23 + 10) % (h - 10)) + 5;
        const br = 2 + (i % 4) * 1.4;
        ctx.strokeStyle = 'rgba(186,230,253,0.75)';
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
      }
    } else if (preset.particles === 'hearts') {
      ctx.fillStyle = 'rgba(255,220,235,0.85)';
      for (let i = 0; i < 9; i++) {
        drawPresetHeart(ctx, ((i * 41 + 12) % (w - 12)) + 6, ((i * 29 + 12) % (h - 12)) + 6, 4.5 + (i % 2) * 2);
      }
    } else if (preset.particles === 'petals') {
      ctx.fillStyle = 'rgba(255,235,244,0.85)';
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.translate(((i * 37 + 10) % w), ((i * 21 + 8) % h));
        ctx.rotate(i * 0.7);
        ctx.beginPath(); ctx.ellipse(0, 0, 4.2, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    } else if (preset.particles === 'embers') {
      for (let i = 0; i < 14; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fb923c';
        ctx.beginPath(); ctx.arc(((i * 31 + 9) % w), ((i * 19 + 7) % h), 1.6 + (i % 2) * 1.1, 0, Math.PI * 2); ctx.fill();
      }
    } else if (preset.particles === 'snow') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 16; i++) {
        ctx.beginPath(); ctx.arc(((i * 29 + 5) % w), ((i * 17 + 6) % h), 1.4 + (i % 3) * 0.7, 0, Math.PI * 2); ctx.fill();
      }
    } else if (preset.particles === 'stars') {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      drawFourStar(ctx, w * 0.16, h * 0.72, 7);
      drawFourStar(ctx, w * 0.84, h * 0.28, 6);
      drawFourStar(ctx, w * 0.74, h * 0.78, 4.5);
      drawFourStar(ctx, w * 0.28, h * 0.24, 3.8);
    }

    if (preset.distort === 'scan') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1.4);
    } else if (preset.distort === 'glitch') {
      ctx.fillStyle = 'rgba(0,255,255,0.45)'; ctx.fillRect(0, 12, 26, 4);
      ctx.fillStyle = 'rgba(255,0,128,0.45)'; ctx.fillRect(w - 28, h - 18, 28, 5);
      ctx.fillStyle = 'rgba(27,26,36,0.65)'; ctx.fillRect(w - 14, 10, 14, 5);
    }

    ctx.save();
    ctx.font = '400 18px "Pacifico", cursive';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 5;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('just vibing', w * 0.56, h * 0.52);
    ctx.restore();
  }, [preset]);

  return <canvas ref={ref} width={168} height={64} style={{ width: '100%', height: 62, display: 'block' }} />;
}

export default function ProfileKitTool() {
  const [lib, setLib] = useState<IconLibraryData | null>(null);
  const [tab, setTab] = useState<PkTab>('animation');
  const [activePreset, setActivePreset] = useState('aurora');
  const [keepColors, setKeepColors] = useState(false);

  const [kitColors, setKitColors] = useState<FillValue>(() => gradientFill('#6a2cff', '#ffb02e', 120));
  const [bannerImg, setBannerImg] = useState<HTMLImageElement | null>(null);
  const [avatarImg, setAvatarImg] = useState<HTMLImageElement | null>(null);

  const [fxScope, setFxScope] = useState<PkScope>('both');
  const [bgFx, setBgFx] = useState<BgEffect>('aurora');
  const [distortFx, setDistortFx] = useState<DistortFx>('none');
  const [lightFx, setLightFx] = useState<LightFx>('shine');
  const [particleFx, setParticleFx] = useState<ParticleFx>('stars');
  const [density, setDensity] = useState(0.8);
  const [loopSec, setLoopSec] = useState(2.5);
  const [firstFrame, setFirstFrame] = useState(0);
  const [playing, setPlaying] = useState(true);

  const [ringStyle, setRingStyle] = useState<RingStyle>('spin');
  const [ringWidth, setRingWidth] = useState(0.05);

  const [showWords, setShowWords] = useState(true);
  const [wordsTarget, setWordsTarget] = useState<'banner' | 'avatar'>('banner');
  const [words, setWords] = useState('just vibing');
  const [textFill, setTextFill] = useState<FillValue>(() => solidFill('#ffffff'));
  const [font, setFont] = useState('Pacifico');
  const [weight, setWeight] = useState(400);
  const [textMove, setTextMove] = useState<TextMove>('wave');
  const [showIcon, setShowIcon] = useState(true);
  const [iconId, setIconId] = useState('music-notes');
  const [iconFill, setIconFill] = useState<FillValue>(() => solidFill('#ffffff'));
  const [iconMove, setIconMove] = useState<IconMove>('bounce');
  const [wordSize, setWordSize] = useState(0.82);
  const [wordX, setWordX] = useState(0.62);
  const [wordY, setWordY] = useState(0.5);
  const [pickerOpen, setPickerOpen] = useState(false);

  const [chatTheme, setChatTheme] = useState<'dark' | 'light'>('dark');
  const [previewName, setPreviewName] = useState(DEMO_USER.displayName);
  const [fileFmt, setFileFmt] = useState<'gif' | 'png'>('gif');
  const [exporting, setExporting] = useState<string | null>(null);

  const bannerRef = useRef<HTMLCanvasElement>(null);
  const avatarRef = useRef<HTMLCanvasElement>(null);
  const chatAvRef = useRef<HTMLCanvasElement>(null);
  const bannerUploadRef = useRef<HTMLInputElement>(null);
  const avatarUploadRef = useRef<HTMLInputElement>(null);
  const iconMaskRef = useRef<HTMLImageElement | null>(null);
  const catMaskRef = useRef<HTMLImageElement | null>(null);
  const tRef = useRef(0);
  const hoverChatRef = useRef(false);

  useEffect(() => {
    loadIconLibrary().then(loaded => {
      setLib(loaded);
      const cat = loaded.icons.find(i => i.id === 'cat');
      if (cat) getIconMaskImage(cat, '#ffffff').then(img => { catMaskRef.current = img; });
    });
    // Preload Liam's real Discord avatar locally (zero CORS, clean canvas export)
    const av = new Image();
    av.onload = () => setAvatarImg(av);
    av.src = DEMO_USER.avatarUrl;
  }, []);

  useEffect(() => {
    const ic = lib?.icons.find(i => i.id === iconId);
    if (!ic) { iconMaskRef.current = null; return; }
    getIconMaskImage(ic, '#ffffff').then(img => { iconMaskRef.current = img; });
  }, [lib, iconId]);

  const drawEffects = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number, applyFx: boolean) => {
    const c1 = primaryHex(kitColors);
    const c2 = secondaryHex(kitColors);
    if (applyFx && bgFx === 'aurora') {
      // Smooth periodic aurora blobs (zero % 1 teleport jumps)
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const phase = i * 2.1;
        const px = w * (0.5 + 0.34 * Math.sin(t * Math.PI * 2 + phase));
        const py = h * (0.5 + 0.28 * Math.cos(t * Math.PI * 2 + phase * 0.8));
        const g = ctx.createRadialGradient(px, py, 8, px, py, Math.max(w, h) * 0.56);
        g.addColorStop(0, i % 2 === 0 ? c1 + 'aa' : c2 + 'aa');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
    } else if (applyFx && bgFx === 'pulse') {
      const a = 0.08 + 0.16 * (0.5 + 0.5 * Math.sin(t * Math.PI * 2));
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (applyFx && lightFx === 'shine') {
      const p = Math.min(1, t / 0.72);
      if (t <= 0.72) {
        const eased = (1 - Math.cos(Math.PI * p)) / 2;
        const alpha = Math.sin(Math.PI * p) * 0.34;
        const sx = -w * 0.35 + w * 1.7 * eased;
        const g = ctx.createLinearGradient(sx - 75, 0, sx + 75, h * 0.65);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, `rgba(255,255,255,${alpha.toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (applyFx && lightFx === 'holo') {
      const g = ctx.createLinearGradient(0, 0, w, h);
      const h1 = (t * 360) % 360;
      g.addColorStop(0, `hsla(${h1},90%,65%,0.22)`);
      g.addColorStop(0.5, `hsla(${(h1 + 120) % 360},90%,65%,0.22)`);
      g.addColorStop(1, `hsla(${(h1 + 240) % 360},90%,65%,0.22)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (applyFx && lightFx === 'vignette') {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    if (applyFx && particleFx !== 'none') {
      const count = Math.round(20 * density);
      for (let i = 0; i < count; i++) {
        const seed = i * 73.17;
        const p = (t + i * 0.085) % 1;
        const edgeFade = Math.sin(p * Math.PI);
        const px = ((seed * 19) % 94 + 3) / 100 * w + Math.sin(t * Math.PI * 2 + i) * 9;
        const py = particleFx === 'embers' ? h - p * h : p * h;
        const r = 1.6 + (i % 4) * 0.9;
        if (particleFx === 'snow') {
          ctx.fillStyle = `rgba(255,255,255,${(0.84 * edgeFade).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        } else if (particleFx === 'petals') {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(t * Math.PI * 2 + i);
          ctx.fillStyle = `rgba(255,182,217,${(0.86 * edgeFade).toFixed(2)})`;
          ctx.beginPath(); ctx.ellipse(0, 0, r * 2.2, r * 1.1, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (particleFx === 'embers') {
          ctx.fillStyle = i % 2 === 0
            ? `rgba(253,224,71,${(0.9 * edgeFade).toFixed(2)})`
            : `rgba(251,146,60,${(0.9 * edgeFade).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        } else if (particleFx === 'stars') {
          const sx = ((seed * 19) % 92 + 4) / 100 * w;
          const sy = ((seed * 11) % 86 + 7) / 100 * h;
          const wave = 0.5 - 0.5 * Math.cos((t + i * 0.13) * Math.PI * 2);
          const a = Math.pow(wave, 1.5);
          ctx.save();
          ctx.fillStyle = `rgba(255,255,255,${(a * 0.92).toFixed(2)})`;
          drawFourStar(ctx, sx, sy, 2 + a * 4.5);
          ctx.restore();
        } else if (particleFx === 'bubbles') {
          const by = h - p * h;
          ctx.save();
          ctx.strokeStyle = `rgba(186,230,253,${(0.75 * edgeFade).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(px, by, r * 2.1, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        } else if (particleFx === 'hearts') {
          const hy = h - p * h;
          ctx.save();
          ctx.fillStyle = `rgba(255,220,235,${(0.85 * edgeFade).toFixed(2)})`;
          drawPresetHeart(ctx, px, hy, r * 2.3);
          ctx.restore();
        } else if (particleFx === 'disco') {
          const gx = ((i % 7) + 0.5) * (w / 7);
          const gy = (Math.floor(i / 7) % 3 + 0.5) * (h / 3);
          const a = 0.15 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(t * Math.PI * 2 + i * 0.9), 2);
          ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(gx, gy, Math.min(w, h) * 0.08, 0, Math.PI * 2); ctx.fill();
        } else if (particleFx === 'warp') {
          const ang = (i / Math.max(1, count)) * Math.PI * 2;
          const r0 = p * Math.max(w, h) * 0.55;
          const r1 = r0 + 28 * (0.4 + p);
          ctx.save();
          ctx.strokeStyle = `rgba(255,255,255,${(0.78 * edgeFade).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(w / 2 + Math.cos(ang) * r0, h / 2 + Math.sin(ang) * r0 * 0.65);
          ctx.lineTo(w / 2 + Math.cos(ang) * r1, h / 2 + Math.sin(ang) * r1 * 0.65);
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    if (applyFx && distortFx === 'scan') {
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (let y = (t * 8) % 8; y < h; y += 8) {
        ctx.fillRect(0, y, w, 2);
      }
    } else if (applyFx && distortFx === 'wave') {
      // Smooth horizontal sine-wave ripple with overscan so edges never show dark gaps
      const snap = document.createElement('canvas');
      snap.width = w;
      snap.height = h;
      const sCtx = snap.getContext('2d');
      if (sCtx) {
        sCtx.drawImage(ctx.canvas, 0, 0);
        const stripH = 6;
        const pad = 8;
        ctx.clearRect(0, 0, w, h);
        for (let y = 0; y < h; y += stripH) {
          const dx = Math.sin(t * Math.PI * 2 + y * 0.065) * 4.5;
          ctx.drawImage(snap, 0, y, w, stripH, dx - pad, y, w + pad * 2, stripH);
        }
      }
    } else if (applyFx && distortFx === 'glitch') {
      // Periodic subtle RGB chromatic slice bursts with overscan
      const burst = Math.sin(t * Math.PI * 6) > 0.72;
      if (burst) {
        const snap = document.createElement('canvas');
        snap.width = w; snap.height = h;
        snap.getContext('2d')?.drawImage(ctx.canvas, 0, 0);
        const y1 = Math.floor(((t * 3.7) % 0.8) * h);
        ctx.drawImage(snap, 0, y1, w, 14, -4, y1, w + 16, 14);
        ctx.fillStyle = 'rgba(0,255,255,0.18)';
        ctx.fillRect(0, y1, w, 4);
        ctx.fillStyle = 'rgba(255,0,128,0.18)';
        ctx.fillRect(0, y1 + 10, w, 3);
      }
    }
  };

  const drawOverlayWordsAndIcon = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number, isBanner: boolean) => {
    if (!showWords) return;
    if ((isBanner && wordsTarget !== 'banner') || (!isBanner && wordsTarget !== 'avatar')) return;

    const basePx = (isBanner ? 42 : 34) * wordSize;
    const cx = wordX * w;
    const cy = wordY * h;
    const txt = words.trim();
    let shown = txt;
    let showCursor = false;
    if (textMove === 'typing' && txt) {
      if (t < 0.48) shown = txt.slice(0, Math.max(1, Math.round((t / 0.48) * txt.length)));
      else if (t < 0.78) shown = txt;
      else shown = txt.slice(0, Math.max(1, Math.round((1 - (t - 0.78) / 0.22) * txt.length)));
      showCursor = Math.floor(t * 6) % 2 === 0;
    }

    ctx.save();
    ctx.font = `${weight} ${basePx}px "${font}", sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';

    const iconSize = showIcon && iconMaskRef.current ? basePx * 1.05 : 0;
    const gap = iconSize ? basePx * 0.25 : 0;
    const textW = shown ? ctx.measureText(shown).width : 0;
    const totalW = iconSize + (shown ? gap + textW : 0);
    let x = cx - totalW / 2;

    if (iconSize && iconMaskRef.current) {
      ctx.save();
      ctx.translate(x + iconSize / 2, cy);
      if (iconMove === 'bounce') ctx.translate(0, -(0.5 - 0.5 * Math.cos(t * Math.PI * 2)) * 9);
      else if (iconMove === 'spin') ctx.rotate(t * Math.PI * 2);
      else if (iconMove === 'beat') { const s = 1 + 0.14 * Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 2); ctx.scale(s, s); }
      else if (iconMove === 'swing') ctx.rotate(Math.sin(t * Math.PI * 2) * 0.22);

      const tmp = document.createElement('canvas');
      tmp.width = Math.max(4, Math.ceil(iconSize));
      tmp.height = Math.max(4, Math.ceil(iconSize));
      const tCtx = tmp.getContext('2d');
      if (tCtx) {
        const curIc = lib?.icons.find(i => i.id === iconId);
        tCtx.drawImage(iconMaskRef.current, 0, 0, tmp.width, tmp.height);
        if (!curIc?.col) {
          tCtx.globalCompositeOperation = 'source-in';
          tCtx.fillStyle = buildCanvasFill(tCtx, iconFill, 0, 0, tmp.width, tmp.height);
          tCtx.fillRect(0, 0, tmp.width, tmp.height);
        }
        ctx.drawImage(tmp, -iconSize / 2, -iconSize / 2, iconSize, iconSize);
      }
      ctx.restore();
      x += iconSize + gap;
    }

    if (shown) {
      const chars = [...shown];
      chars.forEach((ch, idx) => {
        const cw = ctx.measureText(ch).width;
        const yOff = textMove === 'wave' ? Math.sin(t * Math.PI * 2 + idx * 0.45) * 6 : 0;
        ctx.save();
        ctx.shadowColor = textMove === 'neon' ? textFill.solid : 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = textMove === 'neon' ? 14 : 8;
        ctx.fillStyle = textMove === 'rainbow'
          ? `hsl(${(t * 360 + idx * 25) % 360}, 95%, 72%)`
          : buildCanvasFill(ctx, textFill, x, cy - basePx / 2, Math.max(8, textW), basePx);
        ctx.fillText(ch, x, cy + yOff);
        ctx.restore();
        x += cw;
      });
      if (showCursor) {
        ctx.fillStyle = textFill.solid;
        ctx.fillRect(x + 3, cy - basePx * 0.42, 3, basePx * 0.84);
      }
    }
    ctx.restore();
  };

  const renderBanner = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    ctx.fillStyle = bgFx === 'flow'
      ? buildFlowingCanvasFill(ctx, kitColors, 0, 0, w, h, t)
      : buildCanvasFill(ctx, kitColors, 0, 0, w, h);
    ctx.fillRect(0, 0, w, h);

    if (bannerImg) {
      const cover = Math.max(w / bannerImg.width, h / bannerImg.height);
      const bw = bannerImg.width * cover;
      const bh = bannerImg.height * cover;
      ctx.drawImage(bannerImg, (w - bw) / 2, (h - bh) / 2, bw, bh);
    }

    drawEffects(ctx, t, w, h, fxScope === 'both' || fxScope === 'banner');
    drawOverlayWordsAndIcon(ctx, t, w, h, true);
  };

  const renderAvatar = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    const cx = w / 2;
    const cy = h / 2;
    const r = Math.min(w, h) / 2;
    const rw = ringStyle === 'none' ? 0 : Math.max(4, Math.min(w, h) * ringWidth);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - rw * 0.85, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = bgFx === 'flow'
      ? buildFlowingCanvasFill(ctx, kitColors, 0, 0, w, h, t)
      : buildCanvasFill(ctx, kitColors, 0, 0, w, h);
    ctx.fillRect(0, 0, w, h);

    if (avatarImg) {
      const cover = Math.max(w / avatarImg.width, h / avatarImg.height);
      const aw = avatarImg.width * cover;
      const ah = avatarImg.height * cover;
      ctx.drawImage(avatarImg, (w - aw) / 2, (h - ah) / 2, aw, ah);
    } else if (catMaskRef.current) {
      const sz = w * 0.56;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 10;
      ctx.drawImage(catMaskRef.current, cx - sz / 2, cy - sz / 2, sz, sz);
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = `800 ${Math.round(w * 0.42)}px "Unbounded", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((previewName || 'C').charAt(0).toUpperCase(), cx, cy + 4);
    }

    drawEffects(ctx, t, w, h, fxScope === 'both' || fxScope === 'avatar');
    drawOverlayWordsAndIcon(ctx, t, w, h, false);
    ctx.restore();

    if (ringStyle !== 'none') {
      const rr = r - rw / 2;
      ctx.save();
      ctx.lineWidth = rw;
      const c1 = primaryHex(kitColors);
      const c2 = secondaryHex(kitColors);
      if (ringStyle === 'solid') {
        ctx.strokeStyle = c1;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ringStyle === 'spin') {
        if (typeof ctx.createConicGradient === 'function') {
          const cg = ctx.createConicGradient(t * Math.PI * 2, cx, cy);
          cg.addColorStop(0, c1);
          cg.addColorStop(0.5, c2);
          cg.addColorStop(1, c1);
          ctx.strokeStyle = cg;
        } else {
          ctx.translate(cx, cy); ctx.rotate(t * Math.PI * 2); ctx.translate(-cx, -cy);
          ctx.strokeStyle = buildCanvasFill(ctx, kitColors, 0, 0, w, h);
        }
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ringStyle === 'comet') {
        // Tapered 20-segment glowing comet trail
        const segs = 20;
        const head = t * Math.PI * 2;
        const tailLen = Math.PI * 1.35;
        ctx.lineCap = 'round';
        for (let i = 0; i < segs; i++) {
          const frac = i / segs;
          const a0 = head - tailLen * (1 - frac);
          const a1 = a0 + (tailLen / segs) * 1.25;
          ctx.globalAlpha = Math.pow(frac, 1.8);
          ctx.strokeStyle = frac > 0.72 ? c2 : c1;
          ctx.lineWidth = Math.max(2, rw * (0.35 + 0.65 * frac));
          ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a1); ctx.stroke();
        }
      } else if (ringStyle === 'neon') {
        ctx.shadowColor = c1;
        ctx.shadowBlur = rw * 1.5;
        ctx.strokeStyle = buildCanvasFill(ctx, kitColors, 0, 0, w, h, t * 360);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ringStyle === 'dashes') {
        const circum = 2 * Math.PI * rr;
        const count = Math.max(8, Math.round(circum / (rw * 3.4)));
        const period = circum / count;
        ctx.setLineDash([period * 0.6, period * 0.4]);
        ctx.lineDashOffset = -t * period * 2;
        ctx.strokeStyle = buildCanvasFill(ctx, kitColors, 0, 0, w, h);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ringStyle === 'bars') {
        const segs = 16;
        ctx.lineCap = 'round';
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2 + t * Math.PI * 2;
          const amp = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * Math.PI * 4 + i * 0.9));
          ctx.strokeStyle = i % 2 === 0 ? c1 : c2;
          ctx.lineWidth = Math.max(3, rw * amp);
          ctx.beginPath(); ctx.arc(cx, cy, rr, a, a + (Math.PI * 1.15) / segs); ctx.stroke();
        }
      }
      ctx.restore();
    }
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (playing) {
        const dt = (now - last) / 1000;
        tRef.current = (tRef.current + dt / Math.max(0.5, loopSec)) % 1;
      }
      last = now;
      const t = playing ? tRef.current : firstFrame;
      if (bannerRef.current) {
        const bCtx = bannerRef.current.getContext('2d');
        if (bCtx) renderBanner(bCtx, t, bannerRef.current.width, bannerRef.current.height);
      }
      if (avatarRef.current) {
        const aCtx = avatarRef.current.getContext('2d');
        if (aCtx) renderAvatar(aCtx, t, avatarRef.current.width, avatarRef.current.height);
      }
      if (chatAvRef.current) {
        const cCtx = chatAvRef.current.getContext('2d');
        if (cCtx) renderAvatar(cCtx, hoverChatRef.current ? t : firstFrame, chatAvRef.current.width, chatAvRef.current.height);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });

  const applyPreset = (p: PkPreset) => {
    setActivePreset(p.id);
    if (!keepColors) setKitColors(p.colors);
    setBgFx(p.bgFx);
    setDistortFx(p.distort);
    setLightFx(p.light);
    setParticleFx(p.particles);
    setRingStyle(p.ring);
  };

  const surpriseMe = () => {
    const pick = PK_PRESETS[Math.floor(Math.random() * PK_PRESETS.length)];
    applyPreset(pick);
  };

  const handleUpload = (file: File, target: 'banner' | 'avatar') => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (target === 'banner') setBannerImg(img);
      else setAvatarImg(img);
    };
    img.src = url;
  };

  const dragPosition = (e: React.PointerEvent<HTMLCanvasElement>, isBanner: boolean) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if ((isBanner && wordsTarget !== 'banner') || (!isBanner && wordsTarget !== 'avatar')) {
      setWordsTarget(isBanner ? 'banner' : 'avatar');
    }
    setWordX(Number(Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width)).toFixed(2)));
    setWordY(Number(Math.max(0.1, Math.min(0.9, (e.clientY - rect.top) / rect.height)).toFixed(2)));
  };

  const exportFile = async (kind: 'zip' | 'avatar' | 'banner') => {
    setExporting(kind);
    try {
      const frames = Math.max(12, Math.min(26, Math.round(loopSec * 10)));
      if (fileFmt === 'png') {
        const avC = document.createElement('canvas'); avC.width = 512; avC.height = 512;
        renderAvatar(avC.getContext('2d')!, firstFrame, 512, 512);
        const bnC = document.createElement('canvas'); bnC.width = 680; bnC.height = 240;
        renderBanner(bnC.getContext('2d')!, firstFrame, 680, 240);
        if (kind === 'avatar') {
          downloadBlob(new Blob([(await canvasToPngBytes(avC)).slice()], { type: 'image/png' }), 'avatar.png');
        } else if (kind === 'banner') {
          downloadBlob(new Blob([(await canvasToPngBytes(bnC)).slice()], { type: 'image/png' }), 'banner.png');
        } else {
          const zip = createZipBlob([
            { name: 'avatar.png', data: await canvasToPngBytes(avC) },
            { name: 'banner.png', data: await canvasToPngBytes(bnC) },
          ]);
          downloadBlob(zip, 'discord-profile-kit-png.zip');
        }
        addToast('Downloaded PNG export!', 'ok');
      } else {
        const makeAvatarGif = () => encodeAnimatedGif({
          width: 300, height: 300, frameCount: frames, durationSec: loopSec, bgHex: '#242429', renderFrame: renderAvatar,
        });
        const makeBannerGif = () => encodeAnimatedGif({
          width: 540, height: 190, frameCount: frames, durationSec: loopSec, bgHex: '#242429', renderFrame: renderBanner,
        });
        if (kind === 'avatar') {
          const b = await makeAvatarGif();
          downloadBlob(new Blob([b.slice()], { type: 'image/gif' }), 'avatar.gif');
        } else if (kind === 'banner') {
          const b = await makeBannerGif();
          downloadBlob(new Blob([b.slice()], { type: 'image/gif' }), 'banner.gif');
        } else {
          const [avB, bnB] = await Promise.all([makeAvatarGif(), makeBannerGif()]);
          downloadBlob(createZipBlob([
            { name: 'avatar.gif', data: avB },
            { name: 'banner.gif', data: bnB },
          ]), 'discord-profile-kit-gif.zip');
        }
        addToast('Downloaded animated GIF export!', 'ok');
      }
    } finally {
      setExporting(null);
    }
  };

  const pHex = primaryHex(kitColors).toUpperCase();
  const sHex = secondaryHex(kitColors).toUpperCase();
  const activeIcon = lib?.icons.find(i => i.id === iconId);

  return (
    <div className="dt-page dt-theme-profile">
      {pickerOpen && (
        <IconPickerModal selectedId={iconId} onSelect={id => setIconId(id)} onClose={() => setPickerOpen(false)} />
      )}

      <div className="dt-hero">
        <div className="dt-hero-copy">
          <h2>Animate your Discord profile</h2>
          <p>Match your avatar ring, animated banner, particles, and profile theme colors, then export the whole kit as real animated GIFs or crisp PNGs.</p>
        </div>
        <div className="dt-hero-chips">
          <div className="dt-hero-pill">Avatar + Banner .zip</div>
          <div className="dt-hero-pill">16 presets</div>
          <div className="dt-hero-pill">Real GIF export</div>
        </div>
      </div>

      <div className="dt-shell">
        <aside className="dt-sidebar">
          <div className="dt-tabbar">
            <button type="button" className={`dt-tab${tab === 'pictures' ? ' active' : ''}`} onClick={() => setTab('pictures')}>Pictures</button>
            <button type="button" className={`dt-tab${tab === 'animation' ? ' active' : ''}`} onClick={() => setTab('animation')}>Animation</button>
            <button type="button" className={`dt-tab${tab === 'words' ? ' active' : ''}`} onClick={() => setTab('words')}>Words and ring</button>
          </div>

          <div className="dt-side-scroll">
            <div key={tab} className="dt-tab-pane">
            {tab === 'pictures' && (
              <>
                <div className="dt-sec">
                  <span className="dt-sec-title">Banner</span>
                  <button type="button" className="dt-upload-zone" onClick={() => bannerUploadRef.current?.click()}>
                    <Fi name="upload" style={{ fontSize: 15 }} />
                    <span>{bannerImg ? 'Replace banner image' : 'PNG, JPG, WebP or GIF'}</span>
                  </button>
                  <input ref={bannerUploadRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, 'banner'); e.target.value = ''; }} />
                  {bannerImg && <button type="button" className="dt-btn-raised" onClick={() => setBannerImg(null)}>Clear banner</button>}
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Avatar</span>
                  <button type="button" className="dt-upload-zone" onClick={() => avatarUploadRef.current?.click()}>
                    <Fi name="upload" style={{ fontSize: 15 }} />
                    <span>{avatarImg ? 'Replace avatar image' : 'PNG, JPG, WebP or GIF'}</span>
                  </button>
                  <input ref={avatarUploadRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, 'avatar'); e.target.value = ''; }} />
                  {avatarImg && <button type="button" className="dt-btn-raised" onClick={() => setAvatarImg(null)}>Clear avatar</button>}
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Colors</span>
                  <ColorFillPicker label="Kit colors" value={kitColors} onChange={setKitColors} />
                </div>
              </>
            )}

            {tab === 'animation' && (
              <>
                <div className="dt-sec">
                  <div className="dt-sec-head">
                    <span className="dt-sec-title">Start from a style</span>
                    <button type="button" className="dt-btn-raised" style={{ height: 26, fontSize: 11, gap: 5 }} onClick={surpriseMe}>
                      <svg viewBox="0 0 24 24" width={12} height={12} fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="3" width="18" height="18" rx="4" /><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" /><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /></svg>
                      Surprise me
                    </button>
                  </div>
                  <div className="dt-preset-grid">
                    {PK_PRESETS.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        className={`dt-pk-thumb-card${activePreset === p.id ? ' active' : ''}`}
                        onClick={() => applyPreset(p)}
                      >
                        <PresetMiniBanner preset={p} />
                        <span className="dt-pk-thumb-label">{p.label}</span>
                      </button>
                    ))}
                  </div>
                  <label className="dt-switch-row" onClick={() => setKeepColors(v => !v)}>
                    <span>Keep my colors</span>
                    <button type="button" className={`dt-switch${keepColors ? ' on' : ''}`} />
                  </label>
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Effects</span>
                  <div className="dt-seg dt-seg-full">
                    {(['both', 'avatar', 'banner'] as const).map(sc => (
                      <button key={sc} type="button" className={fxScope === sc ? 'active' : ''} onClick={() => setFxScope(sc)}>
                        {sc[0].toUpperCase() + sc.slice(1)}
                      </button>
                    ))}
                  </div>
                  <span className="dt-sub-label">Background</span>
                  <div className="dt-pill-grid">
                    {(['none', 'aurora', 'pulse', 'flow'] as const).map(x => (
                      <button key={x} type="button" className={`dt-pill-opt${bgFx === x ? ' active' : ''}`} onClick={() => setBgFx(x)}>{x[0].toUpperCase() + x.slice(1)}</button>
                    ))}
                  </div>
                  <span className="dt-sub-label">Distortion</span>
                  <div className="dt-pill-grid">
                    {(['none', 'glitch', 'wave', 'scan'] as const).map(x => (
                      <button key={x} type="button" className={`dt-pill-opt${distortFx === x ? ' active' : ''}`} onClick={() => setDistortFx(x)}>{x[0].toUpperCase() + x.slice(1)}</button>
                    ))}
                  </div>
                  <span className="dt-sub-label">Light</span>
                  <div className="dt-pill-grid">
                    {(['none', 'shine', 'holo', 'vignette'] as const).map(x => (
                      <button key={x} type="button" className={`dt-pill-opt${lightFx === x ? ' active' : ''}`} onClick={() => setLightFx(x)}>{x[0].toUpperCase() + x.slice(1)}</button>
                    ))}
                  </div>
                  <span className="dt-sub-label">Particles</span>
                  <div className="dt-pill-grid">
                    {(['none', 'snow', 'petals', 'embers', 'stars', 'bubbles', 'disco', 'warp', 'hearts'] as const).map(x => (
                      <button key={x} type="button" className={`dt-pill-opt${particleFx === x ? ' active' : ''}`} onClick={() => setParticleFx(x)}>{x[0].toUpperCase() + x.slice(1)}</button>
                    ))}
                  </div>
                  <DtSlider label="How many" value={density} min={0.1} max={1.5} step={0.01} display={`${Math.round(density * 100)}%`} onChange={setDensity} />
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Timing</span>
                  <DtSlider label="Loop length" value={loopSec} min={1} max={6} step={0.1} display={`${loopSec.toFixed(1)} s`} onChange={setLoopSec} />
                  <DtSlider label="First frame" value={firstFrame} min={0} max={1} step={0.01} display={`${Math.round(firstFrame * 100)}%`} onChange={setFirstFrame} />
                </div>
              </>
            )}

            {tab === 'words' && (
              <>
                <div className="dt-sec">
                  <span className="dt-sec-title">Avatar ring</span>
                  <div className="dt-pill-grid">
                    {([['none', 'None'], ['solid', 'Solid'], ['spin', 'Spin'], ['comet', 'Comet'], ['neon', 'Neon'], ['dashes', 'Dashes'], ['bars', 'Sound bars']] as const).map(([id, lbl]) => (
                      <button key={id} type="button" className={`dt-pill-opt${ringStyle === id ? ' active' : ''}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }} onClick={() => setRingStyle(id)}>
                        <svg viewBox="0 0 18 18" width={13} height={13} fill="none">
                          {id === 'none' && <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2 2" opacity="0.5" />}
                          {id === 'solid' && <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2.2" />}
                          {id === 'spin' && <><circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2.2" opacity="0.35" /><path d="M9 3a6 6 0 0 1 6 6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></>}
                          {id === 'comet' && <path d="M3 9a6 6 0 0 1 11-3.3" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />}
                          {id === 'neon' && <circle cx="9" cy="9" r="6" stroke="var(--dt-accent)" strokeWidth="2.4" />}
                          {id === 'dashes' && <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2.2" strokeDasharray="3.2 2.4" />}
                          {id === 'bars' && <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2.8" strokeDasharray="1.5 2.4" />}
                        </svg>
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <DtSlider label="Width" value={ringWidth} min={0.02} max={0.12} step={0.005} display={`${(ringWidth * 100).toFixed(1)} %`} onChange={setRingWidth} />
                </div>

                <div className="dt-sec">
                  <label className="dt-switch-row" onClick={() => setShowWords(v => !v)}>
                    <span className="dt-sec-title">Words on the {wordsTarget}</span>
                    <button type="button" className={`dt-switch${showWords ? ' on' : ''}`} />
                  </label>
                  <div className="dt-seg dt-seg-full">
                    <button type="button" className={wordsTarget === 'banner' ? 'active' : ''} onClick={() => setWordsTarget('banner')}>Banner</button>
                    <button type="button" className={wordsTarget === 'avatar' ? 'active' : ''} onClick={() => setWordsTarget('avatar')}>Avatar</button>
                  </div>
                  <input type="text" className="dt-input" value={words} onChange={e => setWords(e.target.value)} placeholder="Leave empty for an icon alone" />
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
                  <span className="dt-sub-label">Text movement</span>
                  <div className="dt-pill-grid">
                    {([['still', 'Still'], ['wave', 'Wave'], ['typing', 'Typing'], ['neon', 'Neon'], ['rainbow', 'Rainbow']] as const).map(([id, lbl]) => (
                      <button key={id} type="button" className={`dt-pill-opt${textMove === id ? ' active' : ''}`} onClick={() => setTextMove(id)}>{lbl}</button>
                    ))}
                  </div>
                  <label className="dt-switch-row" onClick={() => setShowIcon(v => !v)}>
                    <span>Icon</span>
                    <button type="button" className={`dt-switch${showIcon ? ' on' : ''}`} />
                  </label>
                  {showIcon && (
                    <>
                      <button type="button" className="dt-btn-raised" onClick={() => setPickerOpen(true)}>
                        {activeIcon && <svg viewBox={activeIcon.v || '0 0 256 256'} preserveAspectRatio="xMidYMid meet" width={15} height={15} fill="currentColor" dangerouslySetInnerHTML={{ __html: activeIcon.b }} />}
                        Change icon
                      </button>
                      <ColorFillPicker label="Icon color" value={iconFill} onChange={setIconFill} />
                      <span className="dt-sub-label">Icon movement</span>
                      <div className="dt-pill-grid">
                        {([['still', 'Still'], ['bounce', 'Bounce'], ['spin', 'Spin'], ['beat', 'Beat'], ['swing', 'Swing']] as const).map(([id, lbl]) => (
                          <button key={id} type="button" className={`dt-pill-opt${iconMove === id ? ' active' : ''}`} onClick={() => setIconMove(id)}>{lbl}</button>
                        ))}
                      </div>
                    </>
                  )}
                  <DtSlider label="Size" value={wordSize} min={0.15} max={1.6} step={0.01} display={`${Math.round(wordSize * 100)}%`} onChange={setWordSize} />
                  <DtSlider label="Left to right" value={wordX} min={0} max={1} step={0.01} display={`${Math.round(wordX * 100)}%`} onChange={setWordX} />
                  <DtSlider label="Top to bottom" value={wordY} min={0} max={1} step={0.01} display={`${Math.round(wordY * 100)}%`} onChange={setWordY} />
                </div>
              </>
            )}
            </div>
          </div>
        </aside>

        <div className="dt-main">
          <div className="dt-stage">
            <div className="dt-pk-card" style={{ background: `linear-gradient(180deg, ${pHex}44 0%, #242429 65%)` }}>
              <div className="dt-pk-banner-wrap">
                <canvas
                  ref={bannerRef}
                  width={610}
                  height={215}
                  style={{ width: '100%', height: '100%', display: 'block' }}
                  onPointerDown={e => dragPosition(e, true)}
                  onPointerMove={e => { if (e.buttons === 1) dragPosition(e, true); }}
                />
              </div>
              <div className="dt-pk-body">
                <div className="dt-pk-av-row">
                  <div className="dt-pk-av-shell" style={{ background: '#242429' }}>
                    <canvas
                      ref={avatarRef}
                      width={165}
                      height={165}
                      style={{ width: '100%', height: '100%', borderRadius: '50%', display: 'block' }}
                      onPointerDown={e => dragPosition(e, false)}
                      onPointerMove={e => { if (e.buttons === 1) dragPosition(e, false); }}
                    />
                    <span className="dt-pk-status" />
                  </div>
                </div>
                <div style={{ fontSize: 19, fontWeight: 800, color: '#ffffff' }}>{previewName || DEMO_USER.displayName}</div>
                <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.65)' }}>
                  {previewName === DEMO_USER.displayName ? DEMO_USER.username : (previewName || DEMO_USER.username).toLowerCase().replace(/\s+/g, '')}
                </div>
              </div>
            </div>

            <div className="dt-float-pill">
              <button type="button" onClick={() => setPlaying(v => !v)}>
                <Fi name={playing ? 'pause' : 'play'} style={{ fontSize: 11 }} />
                {playing ? 'Pause' : 'Play'}
              </button>
              <button type="button" onClick={surpriseMe}>Theme</button>
              <button type="button" onClick={() => applyPreset(PK_PRESETS[0])}>
                <Fi name="refresh" style={{ fontSize: 11 }} /> Reset
              </button>
            </div>
          </div>

          <div className="dt-bottom">
            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">In chat</span>
                <div className="dt-seg">
                  <button type="button" className={chatTheme === 'dark' ? 'active' : ''} onClick={() => setChatTheme('dark')}>Dark</button>
                  <button type="button" className={chatTheme === 'light' ? 'active' : ''} onClick={() => setChatTheme('light')}>Light</button>
                </div>
              </div>
              <div
                className={`dt-dc-chat ${chatTheme}`}
                onMouseEnter={() => { hoverChatRef.current = true; }}
                onMouseLeave={() => { hoverChatRef.current = false; }}
              >
                <canvas ref={chatAvRef} width={80} height={80} style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 14 }}>{previewName || DEMO_USER.displayName}</strong>
                    <span style={{ fontSize: 11, opacity: 0.55 }}>11:23 PM</span>
                  </div>
                  <div style={{ fontSize: 12.5, opacity: 0.85, marginTop: 2 }}>Hover me, I only move then.</div>
                </div>
              </div>
              <div>
                <span className="dt-sub-label">Name on the preview</span>
                <input type="text" className="dt-input" style={{ marginTop: 4 }} value={previewName} onChange={e => setPreviewName(e.target.value)} />
              </div>
              <div>
                <span className="dt-sub-label">Profile theme colors</span>
                <div className="dt-theme-pills" style={{ marginTop: 4 }}>
                  <button type="button" className="dt-theme-pill" onClick={() => { navigator.clipboard?.writeText(pHex); addToast(`Copied ${pHex}`, 'ok'); }}>
                    <span className="dt-theme-dot" style={{ background: pHex }} /> {pHex}
                  </button>
                  <button type="button" className="dt-theme-pill" onClick={() => { navigator.clipboard?.writeText(sHex); addToast(`Copied ${sHex}`, 'ok'); }}>
                    <span className="dt-theme-dot" style={{ background: sHex }} /> {sHex}
                  </button>
                </div>
              </div>
            </div>

            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">Download</span>
                <div className="dt-seg">
                  <button type="button" className={fileFmt === 'gif' ? 'active' : ''} onClick={() => setFileFmt('gif')}>GIF</button>
                  <button type="button" className={fileFmt === 'png' ? 'active' : ''} onClick={() => setFileFmt('png')}>PNG</button>
                </div>
              </div>
              <button type="button" className="dt-btn-mint" disabled={exporting !== null} onClick={() => exportFile('zip')}>
                <Fi name="download" style={{ fontSize: 14 }} />
                {exporting === 'zip' ? `Encoding ${fileFmt.toUpperCase()}s...` : 'Download the kit (.zip)'}
              </button>
              <div className="dt-dl-pair">
                <button type="button" className="dt-btn-raised" disabled={exporting !== null} onClick={() => exportFile('avatar')}>
                  {exporting === 'avatar' ? 'Encoding...' : 'Avatar only'}
                </button>
                <button type="button" className="dt-btn-raised" disabled={exporting !== null} onClick={() => exportFile('banner')}>
                  {exporting === 'banner' ? 'Encoding...' : 'Banner only'}
                </button>
              </div>
              <span className="dt-muted">
                {fileFmt === 'gif'
                  ? 'Discord asks for Nitro for banners and animated avatars. Longer loops stay compact to fit Discord limits.'
                  : 'The first frame of each picture. A PNG avatar works without Nitro.'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="dt-steps">
        <div className="dt-step-card">
          <span className="dt-step-num">1</span>
          <strong>Check your plan</strong>
          <span>Animated avatars and custom banners require Discord Nitro; static PNG avatars work for everyone.</span>
        </div>
        <div className="dt-step-card">
          <span className="dt-step-num">2</span>
          <strong>Upload both files</strong>
          <span>Unzip your kit and upload avatar.{fileFmt} and banner.{fileFmt} under User Settings -&gt; Profiles.</span>
        </div>
        <div className="dt-step-card">
          <span className="dt-step-num">3</span>
          <strong>Match the theme</strong>
          <span>Click {pHex} and {sHex} above to copy them straight into Discord's profile theme colors.</span>
        </div>
      </div>
    </div>
  );
}
