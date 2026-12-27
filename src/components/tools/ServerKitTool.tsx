import React, { useEffect, useRef, useState } from 'react';
import UiSelect from '../UiSelect';
import {
  buildCanvasFill,
  buildFlowingCanvasFill,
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

type SkTab = 'design' | 'text' | 'animation' | 'media';
type SkBgAnim = 'still' | 'flow' | 'aurora' | 'pulse';
type SkRing = 'none' | 'solid' | 'spin' | 'comet' | 'neon' | 'dashes' | 'bars' | 'pulse';
type SkOverlay = 'none' | 'shine' | 'holo' | 'vignette' | 'scan';
type SkParticles = 'none' | 'stars' | 'snow' | 'embers' | 'bubbles' | 'petals' | 'hearts' | 'warp';

interface SkPreset {
  id: string;
  label: string;
  colors: FillValue;
  ring: SkRing;
  bgAnim: SkBgAnim;
  overlay: SkOverlay;
  particles: SkParticles;
}

const SK_PRESETS: SkPreset[] = [
  { id: 'blurple', label: 'Blurple', colors: gradientFill('#5865f2', '#312e81', 125), ring: 'spin', bgAnim: 'flow', overlay: 'shine', particles: 'none' },
  { id: 'aurora', label: 'Aurora', colors: gradientFill('#6a2cff', '#2dd4bf', 120), ring: 'comet', bgAnim: 'aurora', overlay: 'shine', particles: 'stars' },
  { id: 'neon', label: 'Neon', colors: gradientFill('#ec4899', '#38bdf8', 110), ring: 'neon', bgAnim: 'flow', overlay: 'holo', particles: 'stars' },
  { id: 'gold', label: 'Gold', colors: gradientFill('#78350f', '#facc15', 120, 'linear', '#fef08a'), ring: 'bars', bgAnim: 'flow', overlay: 'shine', particles: 'stars' },
  { id: 'ember', label: 'Ember', colors: gradientFill('#7f1d1d', '#f97316', 125), ring: 'neon', bgAnim: 'aurora', overlay: 'vignette', particles: 'embers' },
  { id: 'winter', label: 'Winter', colors: gradientFill('#1e3a8a', '#38bdf8', 125), ring: 'comet', bgAnim: 'flow', overlay: 'shine', particles: 'snow' },
  { id: 'sakura', label: 'Sakura', colors: gradientFill('#f472b6', '#be185d', 125), ring: 'pulse', bgAnim: 'flow', overlay: 'shine', particles: 'petals' },
  { id: 'minimal', label: 'Minimal', colors: gradientFill('#18181b', '#3f3f46', 135), ring: 'dashes', bgAnim: 'still', overlay: 'none', particles: 'none' },
];

function drawHeart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.5, y - s, x, y - s * 0.35);
  ctx.bezierCurveTo(x + s * 0.5, y - s, x + s, y - s * 0.4, x, y + s * 0.35);
  ctx.closePath();
  ctx.fill();
}

export default function ServerKitTool() {
  const [lib, setLib] = useState<IconLibraryData | null>(null);
  const [tab, setTab] = useState<SkTab>('design');
  const [colors, setColors] = useState<FillValue>(() => SK_PRESETS[0].colors);
  const [ringColor, setRingColor] = useState<FillValue>(() => gradientFill('#60a5fa', '#a855f7', 120));
  const [useCustomRingColor, setUseCustomRingColor] = useState(false);

  // Branding / Text controls
  const [serverName, setServerName] = useState('Discoder HQ');
  const [tagline, setTagline] = useState('Official Community Server');
  const [membersLabel, setMembersLabel] = useState('1,240 members');
  const [showTagline, setShowTagline] = useState(true);
  const [showMembers, setShowMembers] = useState(true);
  const [font, setFont] = useState('Unbounded');
  const [weight, setWeight] = useState(800);
  const [titleColor, setTitleColor] = useState<FillValue>(() => solidFill('#ffffff'));
  const [taglineColor, setTaglineColor] = useState<FillValue>(() => solidFill('#e2e8f0'));
  const [titleSize, setTitleSize] = useState(52);
  const [taglineSize, setTaglineSize] = useState(22);
  const [textShadow, setTextShadow] = useState(true);
  const [textX, setTextX] = useState(0.5);
  const [textY, setTextY] = useState(0.46);

  // Icon controls
  const [iconId, setIconId] = useState('crown');
  const [iconFill, setIconFill] = useState<FillValue>(() => solidFill('#ffffff'));
  const [iconScale, setIconScale] = useState(0.54);
  const [iconRotate, setIconRotate] = useState(0);
  const [iconImg, setIconImg] = useState<HTMLImageElement | null>(null);
  const [bannerImg, setBannerImg] = useState<HTMLImageElement | null>(null);
  const [bannerBlur, setBannerBlur] = useState(0);
  const [bannerDarkness, setBannerDarkness] = useState(0.42);
  const [bannerZoom, setBannerZoom] = useState(1.0);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Animation controls (every loop uses exact integer multiples of 2*PI*t or dash period)
  const [bgAnim, setBgAnim] = useState<SkBgAnim>('flow');
  const [ring, setRing] = useState<SkRing>('spin');
  const [ringWidth, setRingWidth] = useState(0.055);
  const [overlay, setOverlay] = useState<SkOverlay>('shine');
  const [particles, setParticles] = useState<SkParticles>('none');
  const [particleCount, setParticleCount] = useState(18);
  const [loopSec, setLoopSec] = useState(2.6);
  const [reverseAnim, setReverseAnim] = useState(false);
  const [playing, setPlaying] = useState(true);

  const [fileFmt, setFileFmt] = useState<'gif' | 'png'>('gif');
  const [exporting, setExporting] = useState<string | null>(null);

  const iconRef = useRef<HTMLCanvasElement>(null);
  const bannerRef = useRef<HTMLCanvasElement>(null);
  const iconUpRef = useRef<HTMLInputElement>(null);
  const bannerUpRef = useRef<HTMLInputElement>(null);
  const maskRef = useRef<HTMLImageElement | null>(null);
  const tRef = useRef(0);
  const renderRef = useRef<{
    icon: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;
    banner: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;
    playing: boolean;
    loopSec: number;
    reverse: boolean;
  }>({ icon: () => {}, banner: () => {}, playing: true, loopSec: 2.6, reverse: false });

  useEffect(() => {
    loadIconLibrary().then(setLib);
  }, []);

  useEffect(() => {
    const ic = lib?.icons.find(i => i.id === iconId);
    if (!ic) { maskRef.current = null; return; }
    getIconMaskImage(ic, '#ffffff').then(img => { maskRef.current = img; });
  }, [lib, iconId]);

  const drawBackground = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    if (bgAnim === 'flow') {
      ctx.fillStyle = buildFlowingCanvasFill(ctx, colors, 0, 0, w, h, t);
    } else {
      ctx.fillStyle = buildCanvasFill(ctx, colors, 0, 0, w, h);
    }
    ctx.fillRect(0, 0, w, h);

    if (bgAnim === 'aurora') {
      const c1 = primaryHex(colors);
      const c2 = secondaryHex(colors);
      for (let i = 0; i < 3; i++) {
        const phase = i * 2.1;
        const px = w * (0.5 + 0.34 * Math.sin(t * Math.PI * 2 + phase));
        const py = h * (0.5 + 0.26 * Math.cos(t * Math.PI * 2 + phase));
        const g = ctx.createRadialGradient(px, py, 8, px, py, Math.max(w, h) * 0.56);
        g.addColorStop(0, i % 2 === 0 ? c1 + 'aa' : c2 + 'aa');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (bgAnim === 'pulse') {
      const a = 0.08 + 0.16 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));
      ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  };

  const drawOverlayAndParticles = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    if (overlay === 'shine') {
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
    } else if (overlay === 'holo') {
      const h1 = (t * 360) % 360;
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, `hsla(${h1},90%,65%,0.22)`);
      g.addColorStop(0.5, `hsla(${(h1 + 120) % 360},90%,65%,0.22)`);
      g.addColorStop(1, `hsla(${(h1 + 240) % 360},90%,65%,0.22)`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (overlay === 'vignette') {
      const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.72);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0.52)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (overlay === 'scan') {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = (t * 8) % 8; y < h; y += 8) ctx.fillRect(0, y, w, 2);
    }

    if (particles !== 'none') {
      for (let i = 0; i < particleCount; i++) {
        const seed = i * 73.17;
        const p = (t + i / Math.max(1, particleCount)) % 1;
        const fade = Math.sin(p * Math.PI);
        const px = ((seed * 19) % 92 + 4) / 100 * w + Math.sin(t * Math.PI * 2 + i) * 7;
        const r = 2 + (i % 3) * 1.1;

        if (particles === 'stars') {
          const sx = ((seed * 19) % 90 + 5) / 100 * w;
          const sy = ((seed * 13) % 84 + 8) / 100 * h;
          const a = Math.pow(0.5 - 0.5 * Math.cos((t + i * 0.13) * Math.PI * 2), 1.6);
          ctx.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(sx, sy, 1.5 + a * 3.5, 0, Math.PI * 2); ctx.fill();
        } else if (particles === 'snow') {
          ctx.fillStyle = `rgba(255,255,255,${(0.85 * fade).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, p * h, r, 0, Math.PI * 2); ctx.fill();
        } else if (particles === 'embers') {
          ctx.fillStyle = i % 2 === 0
            ? `rgba(253,224,71,${(0.9 * fade).toFixed(2)})`
            : `rgba(251,146,60,${(0.9 * fade).toFixed(2)})`;
          ctx.beginPath(); ctx.arc(px, h - p * h, r, 0, Math.PI * 2); ctx.fill();
        } else if (particles === 'bubbles') {
          ctx.strokeStyle = `rgba(186,230,253,${(0.75 * fade).toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(px, h - p * h, r * 1.8, 0, Math.PI * 2); ctx.stroke();
        } else if (particles === 'petals') {
          ctx.save();
          ctx.translate(px, p * h);
          ctx.rotate(t * Math.PI * 2 + i);
          ctx.fillStyle = `rgba(255,190,220,${(0.85 * fade).toFixed(2)})`;
          ctx.beginPath(); ctx.ellipse(0, 0, r * 2, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else if (particles === 'hearts') {
          ctx.fillStyle = `rgba(255,210,230,${(0.86 * fade).toFixed(2)})`;
          drawHeart(ctx, px, h - p * h, r * 1.9);
        } else if (particles === 'warp') {
          const ang = (i / Math.max(1, particleCount)) * Math.PI * 2;
          const r0 = p * Math.max(w, h) * 0.55;
          const r1 = r0 + 24 * (0.4 + p);
          ctx.strokeStyle = `rgba(255,255,255,${(0.78 * fade).toFixed(2)})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(w / 2 + Math.cos(ang) * r0, h / 2 + Math.sin(ang) * r0 * 0.65);
          ctx.lineTo(w / 2 + Math.cos(ang) * r1, h / 2 + Math.sin(ang) * r1 * 0.65);
          ctx.stroke();
        }
      }
    }
  };

  const renderIcon = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    const cx = w / 2, cy = h / 2;
    const rw = ring === 'none' ? 0 : Math.max(3, Math.round(w * ringWidth));
    const activeRingFill = useCustomRingColor ? ringColor : colors;
    const rc1 = primaryHex(activeRingFill);
    const rc2 = secondaryHex(activeRingFill);

    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, w / 2 - rw * 0.85, 0, Math.PI * 2);
    ctx.clip();
    drawBackground(ctx, t, w, h);

    if (iconImg) {
      const c = Math.max(w / iconImg.width, h / iconImg.height);
      ctx.drawImage(iconImg, (w - iconImg.width * c) / 2, (h - iconImg.height * c) / 2, iconImg.width * c, iconImg.height * c);
    } else if (maskRef.current) {
      const sz = w * iconScale;
      const curIc = lib?.icons.find(i => i.id === iconId);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((iconRotate * Math.PI) / 180);
      if (curIc?.col) {
        ctx.drawImage(maskRef.current, -sz / 2, -sz / 2, sz, sz);
      } else {
        const tmp = document.createElement('canvas');
        tmp.width = Math.max(8, Math.ceil(sz));
        tmp.height = Math.max(8, Math.ceil(sz));
        const tCtx = tmp.getContext('2d');
        if (tCtx) {
          tCtx.drawImage(maskRef.current, 0, 0, tmp.width, tmp.height);
          tCtx.globalCompositeOperation = 'source-in';
          tCtx.fillStyle = buildCanvasFill(tCtx, iconFill, 0, 0, tmp.width, tmp.height);
          tCtx.fillRect(0, 0, tmp.width, tmp.height);
          ctx.drawImage(tmp, -sz / 2, -sz / 2, sz, sz);
        }
      }
      ctx.restore();
    }

    drawOverlayAndParticles(ctx, t, w, h);
    ctx.restore();

    if (ring !== 'none') {
      const rr = w / 2 - rw / 2;
      ctx.save();
      ctx.lineWidth = rw;
      if (ring === 'solid') {
        ctx.strokeStyle = rc1;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ring === 'spin' && typeof ctx.createConicGradient === 'function') {
        const cg = ctx.createConicGradient(t * Math.PI * 2, cx, cy);
        cg.addColorStop(0, rc1); cg.addColorStop(0.5, rc2); cg.addColorStop(1, rc1);
        ctx.strokeStyle = cg;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ring === 'comet') {
        const segs = 20, head = t * Math.PI * 2, tailLen = Math.PI * 1.35;
        ctx.lineCap = 'round';
        for (let i = 0; i < segs; i++) {
          const frac = i / segs;
          const a0 = head - tailLen * (1 - frac);
          const a1 = a0 + (tailLen / segs) * 1.3;
          ctx.globalAlpha = Math.pow(frac, 1.8);
          ctx.strokeStyle = frac > 0.72 ? rc2 : rc1;
          ctx.lineWidth = Math.max(2, rw * (0.35 + 0.65 * frac));
          ctx.beginPath(); ctx.arc(cx, cy, rr, a0, a1); ctx.stroke();
        }
      } else if (ring === 'neon') {
        ctx.shadowColor = rc1; ctx.shadowBlur = rw * 1.6;
        ctx.strokeStyle = buildCanvasFill(ctx, activeRingFill, 0, 0, w, h);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ring === 'dashes') {
        // Divide circumference into an EXACT integer count of dashes (zero seam, zero vanish!)
        const circum = 2 * Math.PI * rr;
        const count = Math.max(8, Math.round(circum / (rw * 3.4)));
        const period = circum / count;
        ctx.setLineDash([period * 0.6, period * 0.4]);
        ctx.lineDashOffset = -t * period * 2;
        ctx.strokeStyle = buildCanvasFill(ctx, activeRingFill, 0, 0, w, h);
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      } else if (ring === 'bars') {
        const segs = 16;
        ctx.lineCap = 'round';
        for (let i = 0; i < segs; i++) {
          const a = (i / segs) * Math.PI * 2 + t * Math.PI * 2;
          const amp = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * Math.PI * 4 + i * 0.9));
          ctx.strokeStyle = i % 2 === 0 ? rc1 : rc2;
          ctx.lineWidth = Math.max(3, rw * amp);
          ctx.beginPath(); ctx.arc(cx, cy, rr, a, a + (Math.PI * 1.15) / segs); ctx.stroke();
        }
      } else if (ring === 'pulse') {
        ctx.globalAlpha = 0.45 + 0.55 * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));
        ctx.strokeStyle = rc2;
        ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }
  };

  const renderBanner = (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => {
    drawBackground(ctx, t, w, h);
    if (bannerImg) {
      ctx.save();
      if (bannerBlur > 0) ctx.filter = `blur(${bannerBlur}px)`;
      const c = Math.max(w / bannerImg.width, h / bannerImg.height) * bannerZoom;
      ctx.drawImage(bannerImg, (w - bannerImg.width * c) / 2, (h - bannerImg.height * c) / 2, bannerImg.width * c, bannerImg.height * c);
      ctx.restore();
      ctx.fillStyle = `rgba(12,13,18,${bannerDarkness})`;
      ctx.fillRect(0, 0, w, h);
    }
    drawOverlayAndParticles(ctx, t, w, h);

    const sc = w / 960;
    const tx = textX * w;
    const ty = textY * h;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (textShadow) { ctx.shadowColor = 'rgba(0,0,0,0.52)'; ctx.shadowBlur = 16 * sc; }
    ctx.fillStyle = buildCanvasFill(ctx, titleColor, tx - 220 * sc, ty - 40 * sc, 440 * sc, 80 * sc);
    ctx.font = `${weight} ${titleSize * sc}px "${font}", sans-serif`;
    ctx.fillText(serverName || 'Discoder HQ', tx, ty);

    let nextY = ty + titleSize * sc * 0.78;
    if (showTagline && tagline.trim()) {
      ctx.shadowBlur = textShadow ? 8 * sc : 0;
      ctx.fillStyle = buildCanvasFill(ctx, taglineColor, tx - 200 * sc, nextY - 20 * sc, 400 * sc, 40 * sc);
      ctx.font = `600 ${taglineSize * sc}px "Onest", sans-serif`;
      ctx.fillText(tagline, tx, nextY);
      nextY += taglineSize * sc * 1.9;
    }

    if (showMembers && membersLabel.trim()) {
      ctx.shadowBlur = 0;
      ctx.font = `700 ${16 * sc}px "Onest", sans-serif`;
      const pw = ctx.measureText(membersLabel).width + 44 * sc;
      const ph = 34 * sc;
      ctx.fillStyle = 'rgba(15,16,22,0.74)';
      ctx.beginPath(); ctx.roundRect(tx - pw / 2, nextY - ph / 2, pw, ph, 999); ctx.fill();
      ctx.fillStyle = '#3ecf7a';
      ctx.beginPath(); ctx.arc(tx - pw / 2 + 18 * sc, nextY, 5 * sc, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillText(membersLabel, tx + 8 * sc, nextY + 0.5 * sc);
    }
    ctx.restore();
  };

  // Update ref cleanly without ever restarting requestAnimationFrame (zero stutter!)
  renderRef.current = { icon: renderIcon, banner: renderBanner, playing, loopSec, reverse: reverseAnim };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const r = renderRef.current;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (r.playing) {
        const dir = r.reverse ? -1 : 1;
        tRef.current = ((tRef.current + (dt / Math.max(0.5, r.loopSec)) * dir) % 1 + 1) % 1;
      }
      if (iconRef.current) r.icon(iconRef.current.getContext('2d')!, tRef.current, iconRef.current.width, iconRef.current.height);
      if (bannerRef.current) r.banner(bannerRef.current.getContext('2d')!, tRef.current, bannerRef.current.width, bannerRef.current.height);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const exportKit = async (kind: 'zip' | 'icon' | 'banner') => {
    setExporting(kind);
    try {
      const frames = Math.max(14, Math.min(28, Math.round(loopSec * 10)));
      if (fileFmt === 'png') {
        const icC = document.createElement('canvas'); icC.width = 512; icC.height = 512;
        renderIcon(icC.getContext('2d')!, 0, 512, 512);
        const bnC = document.createElement('canvas'); bnC.width = 960; bnC.height = 540;
        renderBanner(bnC.getContext('2d')!, 0, 960, 540);
        if (kind === 'icon') downloadBlob(new Blob([(await canvasToPngBytes(icC)).slice()], { type: 'image/png' }), 'server-icon.png');
        else if (kind === 'banner') downloadBlob(new Blob([(await canvasToPngBytes(bnC)).slice()], { type: 'image/png' }), 'invite-banner.png');
        else downloadBlob(createZipBlob([{ name: 'server-icon.png', data: await canvasToPngBytes(icC) }, { name: 'invite-banner.png', data: await canvasToPngBytes(bnC) }]), 'discoder-server-kit-png.zip');
      } else {
        const mkIc = () => encodeAnimatedGif({ width: 256, height: 256, frameCount: frames, durationSec: loopSec, bgHex: '#242429', renderFrame: renderIcon });
        const mkBn = () => encodeAnimatedGif({ width: 480, height: 270, frameCount: frames, durationSec: loopSec, bgHex: '#242429', renderFrame: renderBanner });
        if (kind === 'icon') downloadBlob(new Blob([(await mkIc()).slice()], { type: 'image/gif' }), 'server-icon.gif');
        else if (kind === 'banner') downloadBlob(new Blob([(await mkBn()).slice()], { type: 'image/gif' }), 'invite-banner.gif');
        else {
          const [iB, bB] = await Promise.all([mkIc(), mkBn()]);
          downloadBlob(createZipBlob([{ name: 'server-icon.gif', data: iB }, { name: 'invite-banner.gif', data: bB }]), 'discoder-server-kit-gif.zip');
        }
      }
      addToast(`Exported ${kind} (${fileFmt.toUpperCase()})!`, 'ok');
    } finally {
      setExporting(null);
    }
  };

  const dragText = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTextX(Number(Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width)).toFixed(2)));
    setTextY(Number(Math.max(0.15, Math.min(0.85, (e.clientY - rect.top) / rect.height)).toFixed(2)));
  };

  return (
    <div className="dt-page dt-theme-server">
      {pickerOpen && <IconPickerModal selectedId={iconId} onSelect={id => { setIconId(id); setIconImg(null); }} onClose={() => setPickerOpen(false)} />}

      <div className="dt-hero">
        <div className="dt-hero-copy">
          <h2>Server icon &amp; invite banner</h2>
          <p>Full control over your animated server icon (512px) and invite splash (960×540): colors, fonts, draggable text, rings, particles, and seamless GIF loops.</p>
        </div>
        <div className="dt-hero-chips">
          <div className="dt-hero-pill">512px Icon</div>
          <div className="dt-hero-pill">960×540 Splash</div>
          <div className="dt-hero-pill">Seamless GIF .zip</div>
        </div>
      </div>

      <div className="dt-shell">
        <aside className="dt-sidebar">
          <div className="dt-tabbar">
            <button type="button" className={`dt-tab${tab === 'design' ? ' active' : ''}`} onClick={() => setTab('design')}>Design</button>
            <button type="button" className={`dt-tab${tab === 'text' ? ' active' : ''}`} onClick={() => setTab('text')}>Text</button>
            <button type="button" className={`dt-tab${tab === 'animation' ? ' active' : ''}`} onClick={() => setTab('animation')}>Motion</button>
            <button type="button" className={`dt-tab${tab === 'media' ? ' active' : ''}`} onClick={() => setTab('media')}>Media</button>
          </div>
          <div className="dt-side-scroll">
            <div key={tab} className="dt-tab-pane">
              {tab === 'design' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Presets</span>
                    <div className="dt-preset-grid">
                      {SK_PRESETS.map(p => (
                        <button
                          key={p.id}
                          type="button"
                          className="dt-preset-card"
                          style={{ background: `linear-gradient(120deg, ${primaryHex(p.colors)}, ${secondaryHex(p.colors)})` }}
                          onClick={() => { setColors(p.colors); setRing(p.ring); setBgAnim(p.bgAnim); setOverlay(p.overlay); setParticles(p.particles); }}
                        >
                          <span style={{ background: 'rgba(15,16,22,0.72)', padding: '2px 9px', borderRadius: 6, fontSize: 11.5 }}>{p.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Colors &amp; Ring</span>
                    <ColorFillPicker label="Theme colors" value={colors} onChange={setColors} />
                    <label className="dt-switch-row" onClick={() => setUseCustomRingColor(v => !v)}>
                      <span>Custom ring color</span>
                      <button type="button" className={`dt-switch${useCustomRingColor ? ' on' : ''}`} />
                    </label>
                    {useCustomRingColor && <ColorFillPicker label="Ring color" value={ringColor} onChange={setRingColor} />}
                    <DtSlider label="Ring width" value={ringWidth} min={0.02} max={0.12} step={0.005} display={`${(ringWidth * 100).toFixed(1)}%`} onChange={setRingWidth} />
                  </div>
                </>
              )}

              {tab === 'text' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Banner text (drag on banner to move)</span>
                    <input type="text" className="dt-input" value={serverName} onChange={e => setServerName(e.target.value)} placeholder="Server name" />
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
                    <ColorFillPicker label="Title color" value={titleColor} onChange={setTitleColor} />
                    <DtSlider label="Title size" value={titleSize} min={28} max={84} display={`${titleSize}px`} onChange={setTitleSize} />
                    <label className="dt-switch-row" onClick={() => setShowTagline(v => !v)}>
                      <span>Show tagline</span>
                      <button type="button" className={`dt-switch${showTagline ? ' on' : ''}`} />
                    </label>
                    {showTagline && (
                      <>
                        <input type="text" className="dt-input" value={tagline} onChange={e => setTagline(e.target.value)} placeholder="Tagline" />
                        <ColorFillPicker label="Tagline color" value={taglineColor} onChange={setTaglineColor} />
                        <DtSlider label="Tagline size" value={taglineSize} min={14} max={36} display={`${taglineSize}px`} onChange={setTaglineSize} />
                      </>
                    )}
                    <label className="dt-switch-row" onClick={() => setShowMembers(v => !v)}>
                      <span>Show member pill</span>
                      <button type="button" className={`dt-switch${showMembers ? ' on' : ''}`} />
                    </label>
                    {showMembers && <input type="text" className="dt-input" value={membersLabel} onChange={e => setMembersLabel(e.target.value)} placeholder="1,240 members" />}
                    <label className="dt-switch-row" onClick={() => setTextShadow(v => !v)}>
                      <span>Text shadow</span>
                      <button type="button" className={`dt-switch${textShadow ? ' on' : ''}`} />
                    </label>
                    <DtSlider label="Position X" value={textX} min={0.1} max={0.9} step={0.01} display={`${Math.round(textX * 100)}%`} onChange={setTextX} />
                    <DtSlider label="Position Y" value={textY} min={0.15} max={0.85} step={0.01} display={`${Math.round(textY * 100)}%`} onChange={setTextY} />
                  </div>
                </>
              )}

              {tab === 'animation' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Background</span>
                    <div className="dt-pill-grid">
                      {(['still', 'flow', 'aurora', 'pulse'] as const).map(b => (
                        <button key={b} type="button" className={`dt-pill-opt${bgAnim === b ? ' active' : ''}`} onClick={() => setBgAnim(b)}>{b[0].toUpperCase() + b.slice(1)}</button>
                      ))}
                    </div>
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Icon ring</span>
                    <div className="dt-pill-grid">
                      {(['none', 'solid', 'spin', 'comet', 'neon', 'dashes', 'bars', 'pulse'] as const).map(r => (
                        <button key={r} type="button" className={`dt-pill-opt${ring === r ? ' active' : ''}`} onClick={() => setRing(r)}>{r[0].toUpperCase() + r.slice(1)}</button>
                      ))}
                    </div>
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Light overlay</span>
                    <div className="dt-pill-grid">
                      {(['none', 'shine', 'holo', 'vignette', 'scan'] as const).map(o => (
                        <button key={o} type="button" className={`dt-pill-opt${overlay === o ? ' active' : ''}`} onClick={() => setOverlay(o)}>{o[0].toUpperCase() + o.slice(1)}</button>
                      ))}
                    </div>
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Particles</span>
                    <div className="dt-pill-grid">
                      {(['none', 'stars', 'snow', 'embers', 'bubbles', 'petals', 'hearts', 'warp'] as const).map(f => (
                        <button key={f} type="button" className={`dt-pill-opt${particles === f ? ' active' : ''}`} onClick={() => setParticles(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
                      ))}
                    </div>
                    <DtSlider label="Amount" value={particleCount} min={4} max={40} display={`${particleCount}`} onChange={setParticleCount} />
                  </div>
                  <div className="dt-sec">
                    <DtSlider label="Loop length" value={loopSec} min={1} max={6} step={0.1} display={`${loopSec.toFixed(1)} s`} onChange={setLoopSec} />
                    <label className="dt-switch-row" onClick={() => setReverseAnim(v => !v)}>
                      <span>Reverse direction</span>
                      <button type="button" className={`dt-switch${reverseAnim ? ' on' : ''}`} />
                    </label>
                  </div>
                </>
              )}

              {tab === 'media' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Icon symbol</span>
                    <button type="button" className="dt-btn-raised" onClick={() => setPickerOpen(true)}>
                      <Fi name="search" style={{ fontSize: 13 }} /> Pick from 553 icons &amp; brands
                    </button>
                    <ColorFillPicker label="Icon color" value={iconFill} onChange={setIconFill} />
                    <DtSlider label="Icon size" value={iconScale} min={0.2} max={0.95} step={0.02} display={`${Math.round(iconScale * 100)}%`} onChange={setIconScale} />
                    <DtSlider label="Icon rotation" value={iconRotate} min={-180} max={180} display={`${iconRotate}°`} onChange={setIconRotate} />
                    <button type="button" className="dt-upload-zone" onClick={() => iconUpRef.current?.click()}>
                      <Fi name="upload" style={{ fontSize: 15 }} />
                      <span>Upload custom server icon</span>
                    </button>
                    <input ref={iconUpRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) { const i = new Image(); i.onload = () => setIconImg(i); i.src = URL.createObjectURL(f); } e.target.value = ''; }} />
                    {iconImg && <button type="button" className="dt-btn-raised" onClick={() => setIconImg(null)}>Use vector icon</button>}
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Invite banner image</span>
                    <button type="button" className="dt-upload-zone" onClick={() => bannerUpRef.current?.click()}>
                      <Fi name="upload" style={{ fontSize: 15 }} />
                      <span>Upload splash background</span>
                    </button>
                    <input ref={bannerUpRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) { const i = new Image(); i.onload = () => setBannerImg(i); i.src = URL.createObjectURL(f); } e.target.value = ''; }} />
                    {bannerImg && (
                      <>
                        <DtSlider label="Zoom" value={bannerZoom} min={1} max={2.5} step={0.05} display={`${Math.round(bannerZoom * 100)}%`} onChange={setBannerZoom} />
                        <DtSlider label="Blur" value={bannerBlur} min={0} max={18} display={`${bannerBlur}px`} onChange={setBannerBlur} />
                        <DtSlider label="Darkness" value={bannerDarkness} min={0} max={0.85} step={0.02} display={`${Math.round(bannerDarkness * 100)}%`} onChange={setBannerDarkness} />
                        <button type="button" className="dt-btn-raised" onClick={() => setBannerImg(null)}>Use gradient only</button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>

        <div className="dt-main">
          <div className="dt-stage">
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap', justifyContent: 'center' }}>
              <canvas ref={iconRef} width={220} height={220} style={{ width: 136, height: 136, borderRadius: '50%', boxShadow: '0 14px 36px rgba(0,0,0,0.4)' }} />
              <canvas
                ref={bannerRef}
                width={480}
                height={270}
                style={{ width: 380, height: 214, borderRadius: 14, cursor: 'move', boxShadow: '0 18px 46px rgba(0,0,0,0.45)' }}
                onPointerDown={dragText}
                onPointerMove={e => { if (e.buttons === 1) dragText(e); }}
              />
            </div>
            <div className="dt-float-pill">
              <button type="button" onClick={() => setPlaying(v => !v)}>
                <Fi name={playing ? 'pause' : 'play'} style={{ fontSize: 11 }} />
                {playing ? 'Pause' : 'Play'}
              </button>
              <button type="button" onClick={() => { setTextX(0.5); setTextY(0.46); }}>Center text</button>
            </div>
          </div>
          <div className="dt-bottom">
            <div className="dt-bottom-card">
              <span className="dt-card-title">Server tips</span>
              <span className="dt-muted">Animated icons unlock at Level 1 boosts. Invite splash banners unlock at Level 1 and server banners at Level 2. Every loop wraps seamlessly with zero jumps.</span>
            </div>
            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">Download</span>
                <div className="dt-seg">
                  <button type="button" className={fileFmt === 'gif' ? 'active' : ''} onClick={() => setFileFmt('gif')}>GIF</button>
                  <button type="button" className={fileFmt === 'png' ? 'active' : ''} onClick={() => setFileFmt('png')}>PNG</button>
                </div>
              </div>
              <button type="button" className="dt-btn-mint" disabled={exporting !== null} onClick={() => exportKit('zip')}>
                <Fi name="download" style={{ fontSize: 14 }} />
                {exporting === 'zip' ? `Encoding ${fileFmt.toUpperCase()}s...` : 'Download Server Kit (.zip)'}
              </button>
              <div className="dt-dl-pair">
                <button type="button" className="dt-btn-raised" disabled={exporting !== null} onClick={() => exportKit('icon')}>Icon only</button>
                <button type="button" className="dt-btn-raised" disabled={exporting !== null} onClick={() => exportKit('banner')}>Banner only</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
