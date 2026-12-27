import React, { useEffect, useMemo, useRef, useState } from 'react';
import UiSelect from '../UiSelect';
import {
  BATCH_PALETTES,
  buildCanvasFill,
  DEMO_USER,
  FONT_WEIGHTS,
  getIconMaskImage,
  gradientFill,
  loadIconLibrary,
  primaryHex,
  ROLE_FONTS,
  ROLE_SET_PRESETS,
  ROLE_SHAPES,
  solidFill,
  traceRoleShape,
  type FillValue,
  type IconLibraryData,
  type LibIcon,
  type RoleShapeId,
} from '../../lib/iconLibrary';
import { canvasToPngBytes, createZipBlob, downloadBlob } from '../../lib/zip';
import { addToast } from '../ToastSystem';
import { Fi } from '../Icons';
import ColorFillPicker from './ColorFillPicker';
import DtSlider from './DtSlider';

type SideTab = 'icons' | 'shape' | 'layers' | 'roleset';
type LayerKind = 'icon' | 'text' | 'image';

interface RoleLayer {
  id: string;
  kind: LayerKind;
  name: string;
  iconId?: string;
  text?: string;
  font?: string;
  weight?: number;
  imageUrl?: string;
  color: FillValue;
  size: number;     // 0.05..1.5
  rotation: number; // 0..360
  x: number;        // 0..1
  y: number;        // 0..1
  opacity: number;  // 0..1
  outline: number;  // 0..30
  shadow: boolean;
}

type RoleItemMode = 'icon' | 'text' | 'same';

interface RoleSetItem {
  id: string;
  name: string;
  mode: RoleItemMode;
  iconId: string;
  text: string;
  color: string;
}

const SAMPLE_MEMBERS = [DEMO_USER.displayName, 'Mochi', 'Pixel', 'Luna', 'Koi', 'Nova', 'Orbit'];

function RolePreviewCanvas({
  size,
  cssSize,
  shape,
  shapeOutline,
  shapeRotation,
  cutout,
  layers,
  lib,
  item,
}: {
  size: number;
  cssSize: number;
  shape: RoleShapeId;
  shapeOutline: number;
  shapeRotation: number;
  cutout: boolean;
  layers: RoleLayer[];
  lib: IconLibraryData | null;
  item: RoleSetItem;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const effectiveShape: RoleShapeId = shape === 'none' ? 'shield' : shape;
    const roleLayers: RoleLayer[] =
      item.mode === 'same'
        ? layers
        : item.mode === 'text'
          ? [{
              id: 'rt',
              kind: 'text',
              name: item.text || '1',
              text: item.text || '1',
              font: 'Unbounded',
              weight: 800,
              color: solidFill('#1b1a24'),
              size: 0.72,
              rotation: 0,
              x: 0.5,
              y: 0.52,
              opacity: 1,
              outline: 0,
              shadow: false,
            }]
          : [{
              id: 'ri',
              kind: 'icon',
              name: item.iconId,
              iconId: item.iconId,
              color: solidFill('#1b1a24'),
              size: 0.64,
              rotation: 0,
              x: 0.5,
              y: 0.5,
              opacity: 1,
              outline: 0,
              shadow: false,
            }];

    renderRoleCanvas({
      canvas: c,
      size,
      shape: effectiveShape,
      shapeFill: solidFill(item.color),
      shapeOutline,
      shapeRotation,
      shapeBgUrl: null,
      cutout,
      layers: roleLayers,
      lib,
    });
  }, [size, shape, shapeOutline, shapeRotation, cutout, layers, lib, item.color, item.iconId, item.mode, item.text]);
  return <canvas ref={ref} width={size} height={size} style={{ width: cssSize, height: cssSize, display: 'block' }} />;
}

const uid = () => Math.random().toString(36).slice(2, 9);

function drawShapePathPreview(shape: RoleShapeId) {
  if (shape === 'none') return <span style={{ fontSize: 13, opacity: 0.6 }}>∅</span>;
  const shapes: Record<Exclude<RoleShapeId, 'none'>, string> = {
    circle: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
    square: 'M3 3h18v18H3z',
    badge: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5z',
    seal: 'M12 2l2.2 1.8 2.8-.3 1.1 2.6 2.5 1.3-.6 2.8 1.1 2.6-2 2-.6 2.8-2.8.6-1.8 2.2-2.8-.6-2.8.6-1.8-2.2-2.8-.6-.6-2.8-2-2 1.1-2.6-.6-2.8 2.5-1.3L7 3.5l2.8.3L12 2z',
    hex: 'M12 2l8.7 5v10L12 22l-8.7-5V7L12 2z',
    diamond: 'M12 2l10 10-10 10L2 12 12 2z',
    kite: 'M12 2l8.5 8L12 22 3.5 10 12 2z',
    shield: 'M12 2L4 5.5v6.5c0 5 3.4 9 8 10 4.6-1 8-5 8-10V5.5L12 2z',
    guard: 'M4.5 3h15v10c0 4.8-3.2 8-7.5 9-4.3-1-7.5-4.2-7.5-9V3z',
    crest: 'M12 2c2 1.4 5 2 8 2v9c0 4.5-3.2 7.5-8 9-4.8-1.5-8-4.5-8-9V4c3 0 6-.6 8-2z',
    armor: 'M6 3h12l3 4.5-2 8.5-7 6-7-6-2-8.5L6 3z',
    medal: 'M8 2h8l5 5v10l-5 5H8l-5-5V7l5-5z',
    star: 'M12 2l2.9 6.3L22 9.2l-5 4.9 1.2 6.9L12 17.7 5.8 21 7 14.1 2 9.2l7.1-.9L12 2z',
    triangle: 'M12 3l10 18H2L12 3z',
  };
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
      <path d={shapes[shape]} />
    </svg>
  );
}

async function renderRoleCanvas(opts: {
  canvas: HTMLCanvasElement;
  size: number;
  shape: RoleShapeId;
  shapeFill: FillValue;
  shapeOutline: number;
  shapeRotation: number;
  shapeBgUrl: string | null;
  cutout: boolean;
  layers: RoleLayer[];
  lib: IconLibraryData | null;
  overrideShapeColor?: string;
  overrideIconId?: string;
}) {
  const { canvas, size, shape, shapeFill, shapeOutline, shapeRotation, shapeBgUrl, cutout, layers, lib, overrideShapeColor, overrideIconId } = opts;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const scale = size / 416;
  const effectiveFill: FillValue = overrideShapeColor ? solidFill(overrideShapeColor) : shapeFill;

  // Draw shape layer
  if (shape !== 'none') {
    const r = (size * 0.44) - (shapeOutline * scale * 0.45);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((shapeRotation * Math.PI) / 180);
    ctx.translate(-cx, -cy);
    traceRoleShape(ctx, shape, cx, cy, Math.max(12, r));
    ctx.fillStyle = buildCanvasFill(ctx, effectiveFill, 0, 0, size, size);
    ctx.fill();

    if (shapeBgUrl) {
      try {
        const bgImg = await loadImg(shapeBgUrl);
        ctx.save();
        ctx.clip();
        const cover = Math.max(size / bgImg.width, size / bgImg.height);
        const bw = bgImg.width * cover;
        const bh = bgImg.height * cover;
        ctx.drawImage(bgImg, (size - bw) / 2, (size - bh) / 2, bw, bh);
        ctx.restore();
      } catch {
        // ignore invalid image
      }
    }

    if (shapeOutline > 0) {
      traceRoleShape(ctx, shape, cx, cy, Math.max(12, r));
      ctx.lineWidth = shapeOutline * scale;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  }

  // Draw content layers (icon / text / image)
  const list = overrideIconId
    ? [{
        id: 'override',
        kind: 'icon' as const,
        name: 'Icon',
        iconId: overrideIconId,
        color: solidFill('#ffffff'),
        size: 0.62,
        rotation: 0,
        x: 0.5,
        y: 0.5,
        opacity: 1,
        outline: 0,
        shadow: false,
      }]
    : layers;

  for (const layer of list) {
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    if (cutout && shape !== 'none') {
      ctx.globalCompositeOperation = 'destination-out';
    }
    const lx = layer.x * size;
    const ly = layer.y * size;
    ctx.translate(lx, ly);
    ctx.rotate((layer.rotation * Math.PI) / 180);

    if (layer.shadow && !cutout) {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 12 * scale;
      ctx.shadowOffsetY = 4 * scale;
    }

    const box = size * 0.56 * layer.size;

    if (layer.kind === 'icon' && layer.iconId) {
      const def: LibIcon | undefined = lib?.icons.find(i => i.id === layer.iconId);
      if (def) {
        const tmp = document.createElement('canvas');
        tmp.width = Math.max(8, Math.ceil(box * 1.4));
        tmp.height = Math.max(8, Math.ceil(box * 1.4));
        const tCtx = tmp.getContext('2d');
        if (tCtx) {
          const drawW = box;
          const ox = (tmp.width - drawW) / 2;
          const oy = (tmp.height - drawW) / 2;
          const mask = await getIconMaskImage(def, '#ffffff');
          if (layer.outline > 0 && !cutout) {
            const oImg = await getIconMaskImage(def, '#1b1a24');
            const spread = Math.max(1, layer.outline * scale * 0.45);
            const steps = layer.outline > 6 ? 16 : 8;
            for (let a = 0; a < steps; a++) {
              const ang = (a / steps) * Math.PI * 2;
              tCtx.drawImage(oImg, ox + Math.cos(ang) * spread, oy + Math.sin(ang) * spread, drawW, drawW);
            }
          }
          tCtx.save();
          tCtx.drawImage(mask, ox, oy, drawW, drawW);
          // Preserve multi-color official brand logos & Twemoji unless cutting out of shape
          if (!cutout && !def.col) {
            tCtx.globalCompositeOperation = 'source-in';
            tCtx.fillStyle = buildCanvasFill(tCtx, layer.color, ox, oy, drawW, drawW);
            tCtx.fillRect(0, 0, tmp.width, tmp.height);
          }
          tCtx.restore();
          ctx.drawImage(tmp, -tmp.width / 2, -tmp.height / 2);
        }
      }
    } else if (layer.kind === 'text') {
      const fName = layer.font || 'Unbounded';
      const fWeight = layer.weight || 800;
      const fSize = Math.max(10, box * 0.52);
      ctx.font = `${fWeight} ${fSize}px "${fName}", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const txt = layer.text || '10';
      if (layer.outline > 0 && !cutout) {
        ctx.lineWidth = layer.outline * scale * 0.8;
        ctx.strokeStyle = '#1b1a24';
        ctx.lineJoin = 'round';
        ctx.strokeText(txt, 0, 0);
      }
      ctx.fillStyle = cutout ? '#000' : buildCanvasFill(ctx, layer.color, -box / 2, -box / 2, box, box);
      ctx.fillText(txt, 0, 0);
    } else if (layer.kind === 'image' && layer.imageUrl) {
      try {
        const img = await loadImg(layer.imageUrl);
        const aspect = img.width / Math.max(1, img.height);
        const dw = aspect >= 1 ? box : box * aspect;
        const dh = aspect >= 1 ? box / aspect : box;
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
      } catch {
        // ignore broken image
      }
    }
    ctx.restore();
  }
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function defaultLayer(): RoleLayer {
  return {
    id: uid(),
    kind: 'icon',
    name: 'Crown',
    iconId: 'crown',
    color: solidFill('#ffffff'),
    size: 0.72,
    rotation: 0,
    x: 0.5,
    y: 0.5,
    opacity: 1,
    outline: 0,
    shadow: false,
  };
}

export default function IconMakerTool() {
  const [lib, setLib] = useState<IconLibraryData | null>(null);
  const [tab, setTab] = useState<SideTab>('icons');
  const [iconMode, setIconMode] = useState<'replace' | 'add'>('replace');
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  const [shape, setShape] = useState<RoleShapeId>('seal');
  const [shapeFill, setShapeFill] = useState<FillValue>(() => solidFill('#5865f2'));
  const [shapeOutline, setShapeOutline] = useState(0);
  const [shapeRotation, setShapeRotation] = useState(0);
  const [shapeBgUrl, setShapeBgUrl] = useState<string | null>(null);
  const [cutout, setCutout] = useState(false);

  const [layers, setLayers] = useState<RoleLayer[]>(() => [defaultLayer()]);
  const [activeLayerId, setActiveLayerId] = useState<string>(() => layers[0].id);

  const [chatTheme, setChatTheme] = useState<'dark' | 'light'>('dark');
  const [exportSize, setExportSize] = useState<64 | 128 | 256 | 512>(128);
  const [approxKb, setApproxKb] = useState<string>('');
  const [zipping, setZipping] = useState(false);

  const [roleSet, setRoleSet] = useState<RoleSetItem[]>(() =>
    ROLE_SET_PRESETS[0].roles.map(r => ({ id: uid(), mode: 'icon', text: '1', ...r }))
  );
  const [expandedRoleId, setExpandedRoleId] = useState<string>(() => '');
  const [rsQuery, setRsQuery] = useState('');
  const [rsCat, setRsCat] = useState('All');

  useEffect(() => {
    if (!expandedRoleId && roleSet[0]) setExpandedRoleId(roleSet[0].id);
  }, [expandedRoleId, roleSet]);

  const rsFilteredIcons = useMemo(() => {
    if (!lib) return [];
    const q = rsQuery.trim().toLowerCase();
    return lib.icons.filter(ic => {
      if (rsCat !== 'All' && ic.c !== rsCat) return false;
      if (!q) return true;
      return ic.n.toLowerCase().includes(q) || ic.id.includes(q) || ic.c.toLowerCase().includes(q);
    }).slice(0, 84);
  }, [lib, rsQuery, rsCat]);

  const updateRole = (id: string, patch: Partial<RoleSetItem>) => {
    setRoleSet(prev => prev.map(r => (r.id === id ? { ...r, ...patch } : r)));
  };

  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const chatIconRef = useRef<HTMLCanvasElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const shapeBgInputRef = useRef<HTMLInputElement>(null);
  const draggingRef = useRef(false);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const [snapGuide, setSnapGuide] = useState<{ x: boolean; y: boolean }>({ x: false, y: false });
  const bumpPop = () => {
    const el = canvasWrapRef.current;
    if (!el) return;
    el.classList.remove('dt-stage-pop');
    void el.offsetWidth;
    el.classList.add('dt-stage-pop');
  };

  useEffect(() => {
    loadIconLibrary().then(setLib);
  }, []);

  const activeLayer = layers.find(l => l.id === activeLayerId) ?? layers[0];

  const updateLayer = (id: string, patch: Partial<RoleLayer>) => {
    setLayers(prev => prev.map(l => (l.id === id ? { ...l, ...patch } : l)));
  };

  // Re-render main canvas + chat mini preview whenever settings change
  useEffect(() => {
    const c = mainCanvasRef.current;
    if (!c) return;
    let alive = true;
    renderRoleCanvas({
      canvas: c,
      size: 416,
      shape,
      shapeFill,
      shapeOutline,
      shapeRotation,
      shapeBgUrl,
      cutout,
      layers,
      lib,
    }).then(() => {
      if (!alive || !chatIconRef.current) return;
      const mc = chatIconRef.current;
      mc.width = 40;
      mc.height = 40;
      const mCtx = mc.getContext('2d');
      if (mCtx) {
        mCtx.clearRect(0, 0, 40, 40);
        mCtx.drawImage(c, 0, 0, 40, 40);
      }
    });
    return () => { alive = false; };
  }, [shape, shapeFill, shapeOutline, shapeRotation, shapeBgUrl, cutout, layers, lib]);

  // Estimate PNG byte size at selected resolution
  useEffect(() => {
    const t = setTimeout(async () => {
      const tmp = document.createElement('canvas');
      await renderRoleCanvas({
        canvas: tmp, size: exportSize, shape, shapeFill, shapeOutline, shapeRotation, shapeBgUrl, cutout, layers, lib,
      });
      const bytes = await canvasToPngBytes(tmp);
      setApproxKb(bytes.length > 0 ? `${(bytes.length / 1024).toFixed(1)} KB` : '');
    }, 180);
    return () => clearTimeout(t);
  }, [exportSize, shape, shapeFill, shapeOutline, shapeRotation, shapeBgUrl, cutout, layers, lib]);

  const filteredIcons = useMemo(() => {
    if (!lib) return [];
    const q = query.trim().toLowerCase();
    return lib.icons.filter(ic => {
      if (cat !== 'All' && ic.c !== cat) return false;
      if (!q) return true;
      return ic.n.toLowerCase().includes(q) || ic.id.includes(q) || ic.c.toLowerCase().includes(q);
    }).slice(0, 224);
  }, [lib, query, cat]);

  const pickIcon = (ic: LibIcon) => {
    bumpPop();
    if (iconMode === 'replace' && activeLayer && activeLayer.kind === 'icon') {
      updateLayer(activeLayer.id, { iconId: ic.id, name: ic.n });
    } else {
      const nl: RoleLayer = {
        id: uid(),
        kind: 'icon',
        name: ic.n,
        iconId: ic.id,
        color: solidFill('#ffffff'),
        size: 0.65,
        rotation: 0,
        x: 0.5,
        y: 0.5,
        opacity: 1,
        outline: 0,
        shadow: false,
      };
      setLayers(prev => [...prev, nl]);
      setActiveLayerId(nl.id);
    }
  };

  const addTextLayer = () => {
    const nl: RoleLayer = {
      id: uid(),
      kind: 'text',
      name: 'Text 10',
      text: '10',
      font: 'Unbounded',
      weight: 800,
      color: solidFill('#ffffff'),
      size: 0.72,
      rotation: 0,
      x: 0.5,
      y: 0.52,
      opacity: 1,
      outline: 0,
      shadow: false,
    };
    setLayers(prev => [...prev, nl]);
    setActiveLayerId(nl.id);
    setTab('layers');
  };

  const handleImageUpload = (file: File, target: 'layer' | 'shapeBg') => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || '');
      if (target === 'shapeBg') {
        setShapeBgUrl(url);
      } else {
        const nl: RoleLayer = {
          id: uid(),
          kind: 'image',
          name: file.name.slice(0, 22),
          imageUrl: url,
          color: solidFill('#ffffff'),
          size: 0.85,
          rotation: 0,
          x: 0.5,
          y: 0.5,
          opacity: 1,
          outline: 0,
          shadow: false,
        };
        setLayers(prev => [...prev, nl]);
        setActiveLayerId(nl.id);
        setTab('layers');
      }
    };
    reader.readAsDataURL(file);
  };

  const moveLayer = (id: string, dir: -1 | 1) => {
    setLayers(prev => {
      const idx = prev.findIndex(l => l.id === id);
      const next = idx + dir;
      if (idx < 0 || next < 0 || next >= prev.length) return prev;
      const arr = [...prev];
      const [item] = arr.splice(idx, 1);
      arr.splice(next, 0, item);
      return arr;
    });
  };

  const dupLayer = (l: RoleLayer) => {
    const copy: RoleLayer = { ...l, id: uid(), x: Math.min(0.9, l.x + 0.06), y: Math.min(0.9, l.y + 0.06) };
    setLayers(prev => [...prev, copy]);
    setActiveLayerId(copy.id);
  };

  const rmLayer = (id: string) => {
    setLayers(prev => {
      const next = prev.filter(l => l.id !== id);
      if (activeLayerId === id && next.length > 0) setActiveLayerId(next[0].id);
      return next;
    });
  };

  // Drag active layer directly on canvas with soft magnetic center snap
  const onCanvasPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeLayer || !mainCanvasRef.current) return;
    const rect = mainCanvasRef.current.getBoundingClientRect();
    let nx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    let ny = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    const snapX = Math.abs(nx - 0.5) < 0.025;
    const snapY = Math.abs(ny - 0.5) < 0.025;
    if (snapX) nx = 0.5;
    if (snapY) ny = 0.5;
    setSnapGuide({ x: snapX, y: snapY });
    updateLayer(activeLayer.id, { x: Number(nx.toFixed(2)), y: Number(ny.toFixed(2)) });
  };

  const onCanvasKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (!activeLayer) return;
    const step = e.shiftKey ? 0.05 : 0.01;
    let dx = 0, dy = 0;
    if (e.key === 'ArrowLeft') dx = -step;
    else if (e.key === 'ArrowRight') dx = step;
    else if (e.key === 'ArrowUp') dy = -step;
    else if (e.key === 'ArrowDown') dy = step;
    else return;
    e.preventDefault();
    updateLayer(activeLayer.id, {
      x: Number(Math.max(0.05, Math.min(0.95, activeLayer.x + dx)).toFixed(2)),
      y: Number(Math.max(0.05, Math.min(0.95, activeLayer.y + dy)).toFixed(2)),
    });
  };

  const handleDownloadPng = async () => {
    const tmp = document.createElement('canvas');
    await renderRoleCanvas({
      canvas: tmp, size: exportSize, shape, shapeFill, shapeOutline, shapeRotation, shapeBgUrl, cutout, layers, lib,
    });
    const blob = await new Promise<Blob | null>(r => tmp.toBlob(r, 'image/png'));
    if (blob) {
      downloadBlob(blob, `role-icon-${exportSize}px.png`);
      addToast(`Downloaded role-icon-${exportSize}px.png`, 'ok');
    }
  };

  const handleDownloadSetZip = async () => {
    setZipping(true);
    try {
      const entries = [];
      for (let i = 0; i < roleSet.length; i++) {
        const item = roleSet[i];
        const tmp = document.createElement('canvas');
        const effectiveLayers: RoleLayer[] = item.mode === 'same'
          ? layers
          : item.mode === 'text'
            ? [{ id: 'rt', kind: 'text', name: item.text || '1', text: item.text || '1', font: 'Unbounded', weight: 800, color: solidFill('#1b1a24'), size: 0.72, rotation: 0, x: 0.5, y: 0.52, opacity: 1, outline: 0, shadow: false }]
            : [{ id: 'ri', kind: 'icon', name: item.iconId, iconId: item.iconId, color: solidFill('#1b1a24'), size: 0.64, rotation: 0, x: 0.5, y: 0.5, opacity: 1, outline: 0, shadow: false }];
        await renderRoleCanvas({
          canvas: tmp,
          size: exportSize,
          shape: shape === 'none' ? 'shield' : shape,
          shapeFill: solidFill(item.color),
          shapeOutline,
          shapeRotation,
          shapeBgUrl: null,
          cutout,
          layers: effectiveLayers,
          lib,
        });
        const bytes = await canvasToPngBytes(tmp);
        const safe = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || `role_${i + 1}`;
        entries.push({ name: `${safe}.png`, data: bytes });
      }
      const zip = createZipBlob(entries);
      downloadBlob(zip, `discord-role-set-${exportSize}px.zip`);
      addToast(`Downloaded ${roleSet.length} PNGs (.zip)`, 'ok');
    } finally {
      setZipping(false);
    }
  };

  const applyBatchPalette = (colors: string[]) => {
    setRoleSet(prev =>
      prev.map((r, i) => ({ ...r, color: colors[i % colors.length] }))
    );
  };

  const copyRoleColors = () => {
    const txt = roleSet.map(r => `${r.name}: ${r.color.toUpperCase()}`).join('\n');
    navigator.clipboard?.writeText(txt);
    addToast('Role colors copied!', 'ok');
  };

  const handleReset = () => {
    setShape('seal');
    setShapeFill(solidFill('#5865f2'));
    setShapeOutline(0);
    setShapeRotation(0);
    setShapeBgUrl(null);
    setCutout(false);
    const fresh = defaultLayer();
    setLayers([fresh]);
    setActiveLayerId(fresh.id);
  };

  return (
    <div className="dt-page dt-theme-icons">
      <div className="dt-hero">
        <div className="dt-hero-copy">
          <h2>Make your own Discord role icons</h2>
          <p>Mix 15 shapes, {lib ? `${lib.icons.length.toLocaleString()}` : '550+'} curated icons, full-color brand logos, Twemoji, text fonts, and your own images, then turn one design into a matching set for every role.</p>
        </div>
        <div className="dt-hero-chips">
          {[
            { name: 'Captain Astro', role: 'Founder', color: '#facc15' },
            { name: 'Mochi', role: 'Moderator', color: '#ff7abc' },
            { name: 'Pixel', role: 'Booster', color: '#6adbc6' },
            { name: 'Luna', role: 'Night shift', color: '#a5b4fc' },
          ].map(p => (
            <div key={p.name} className="dt-hero-pill">
              <span style={{ width: 9, height: 9, borderRadius: '50%', background: p.color }} />
              <span style={{ color: p.color, fontWeight: 700 }}>{p.name}</span>
              <span style={{ opacity: 0.6, fontSize: 11 }}>{p.role}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="dt-shell">
        {/* Left Sidebar */}
        <aside className="dt-sidebar">
          <div className="dt-tabbar">
            <button type="button" className={`dt-tab${tab === 'icons' ? ' active' : ''}`} onClick={() => setTab('icons')}>Icons</button>
            <button type="button" className={`dt-tab${tab === 'shape' ? ' active' : ''}`} onClick={() => setTab('shape')}>Shape</button>
            <button type="button" className={`dt-tab${tab === 'layers' ? ' active' : ''}`} onClick={() => setTab('layers')}>
              Layers ({layers.length})
            </button>
            <button type="button" className={`dt-tab${tab === 'roleset' ? ' active' : ''}`} onClick={() => setTab('roleset')}>
              Role set<span className="dt-tab-badge">New</span>
            </button>
          </div>

          <div className="dt-side-scroll">
            <div key={tab} className="dt-tab-pane">
            {tab === 'icons' && (
              <>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <div className="dt-seg" style={{ flex: 1 }}>
                    <button type="button" className={iconMode === 'replace' ? 'active' : ''} onClick={() => setIconMode('replace')}>Replace</button>
                    <button type="button" className={iconMode === 'add' ? 'active' : ''} onClick={() => setIconMode('add')}>Add</button>
                  </div>
                  <button type="button" className="dt-btn-raised" onClick={addTextLayer}>
                    <span style={{ fontWeight: 800 }}>T</span> Text
                  </button>
                  <button type="button" className="dt-btn-raised" onClick={() => uploadInputRef.current?.click()}>
                    <Fi name="picture" style={{ fontSize: 13 }} /> Image
                  </button>
                  <input
                    ref={uploadInputRef}
                    type="file"
                    accept="image/*,.svg"
                    hidden
                    onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f, 'layer');
                      e.target.value = '';
                    }}
                  />
                </div>

                <div className="dt-search-row">
                  <div className="dt-search-wrap">
                    <Fi name="search" style={{ fontSize: 13 }} />
                    <input
                      type="text"
                      className="dt-input"
                      value={query}
                      onChange={e => setQuery(e.target.value)}
                      placeholder={lib ? `Search ${lib.icons.length.toLocaleString()} icons` : 'Search icons...'}
                    />
                  </div>
                  <UiSelect
                    className="dt-select"
                    value={cat}
                    options={(lib?.cats ?? ['All']).map(c => ({ value: c, label: c === 'All' ? 'All categories' : c }))}
                    onChange={setCat}
                  />
                </div>

                <div className="dt-pill-grid">
                  {(['All', 'Color Brands', 'Color Emojis'] as const).map(quick => (
                    <button
                      key={quick}
                      type="button"
                      className={`dt-pill-opt${cat === quick ? ' active' : ''}`}
                      onClick={() => setCat(quick)}
                    >
                      {quick === 'All' ? 'All' : quick === 'Color Brands' ? 'Brands (Color)' : 'Emojis (Color)'}
                    </button>
                  ))}
                </div>

                <div className="dt-icon-count">
                  <span>{lib ? `${filteredIcons.length} shown of ${lib.icons.length.toLocaleString()}` : 'Loading library...'}</span>
                  <span>{cat}</span>
                </div>

                <div className="dt-icon-grid">
                  {!lib && Array.from({ length: 49 }, (_, i) => (
                    <div
                      key={i}
                      className="dt-icon-skel"
                      style={{ animationDelay: `${(i % 7) * 40}ms` }}
                    />
                  ))}
                  {lib && filteredIcons.map((ic, idx) => (
                    <button
                      key={`${cat}-${ic.id}`}
                      type="button"
                      className={`dt-icon-cell dt-icon-reveal${activeLayer?.iconId === ic.id ? ' active' : ''}`}
                      style={{ animationDelay: `${Math.min(idx, 35) * 14}ms` }}
                      title={`${ic.n} (${ic.c})`}
                      onClick={() => pickIcon(ic)}
                    >
                      <svg viewBox={ic.v || '0 0 256 256'} preserveAspectRatio="xMidYMid meet" fill="currentColor" dangerouslySetInnerHTML={{ __html: ic.b }} />
                    </button>
                  ))}
                </div>
              </>
            )}

            {tab === 'shape' && (
              <>
                <div className="dt-sec">
                  <span className="dt-sec-title">Shape</span>
                  <div className="dt-shape-grid">
                    {ROLE_SHAPES.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        className={`dt-shape-btn${shape === s.id ? ' active' : ''}`}
                        title={s.label}
                        onClick={() => { setShape(s.id); bumpPop(); }}
                      >
                        {drawShapePathPreview(s.id)}
                        <span>{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Fill</span>
                  <ColorFillPicker label="Shape color" value={shapeFill} onChange={setShapeFill} />
                  <button type="button" className="dt-upload-zone" onClick={() => shapeBgInputRef.current?.click()}>
                    <Fi name="upload" style={{ fontSize: 15 }} />
                    <span>{shapeBgUrl ? 'Replace background image' : 'Add a background image'}</span>
                  </button>
                  {shapeBgUrl && (
                    <button type="button" className="dt-btn-raised" onClick={() => setShapeBgUrl(null)}>
                      Remove background image
                    </button>
                  )}
                  <input
                    ref={shapeBgInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => {
                      const f = e.target.files?.[0];
                      if (f) handleImageUpload(f, 'shapeBg');
                      e.target.value = '';
                    }}
                  />
                  <label className="dt-switch-row" onClick={() => setCutout(v => !v)}>
                    <span>Cut the icon out of the shape</span>
                    <button type="button" className={`dt-switch${cutout ? ' on' : ''}`} aria-pressed={cutout} />
                  </label>
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Outline and angle</span>
                  <DtSlider label="Outline" value={shapeOutline} min={0} max={48} display={`${shapeOutline}px`} onChange={setShapeOutline} />
                  <DtSlider label="Rotation" value={shapeRotation} min={0} max={360} display={`${shapeRotation}°`} onChange={setShapeRotation} />
                </div>
              </>
            )}

            {tab === 'layers' && (
              <>
                <div className="dt-sec">
                  <div className="dt-sec-head">
                    <span className="dt-sec-title">Layers</span>
                    <button type="button" className="dt-btn-raised" style={{ height: 28, fontSize: 11.5 }} onClick={addTextLayer}>+ Text</button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {layers.map((l, idx) => {
                      const ic = l.iconId ? lib?.icons.find(i => i.id === l.iconId) : null;
                      return (
                        <div
                          key={l.id}
                          className={`dt-layer-item${l.id === activeLayer?.id ? ' active' : ''}`}
                          onClick={() => setActiveLayerId(l.id)}
                        >
                          <div className="dt-layer-thumb">
                            {l.kind === 'icon' && ic ? (
                              <svg viewBox={ic.v || '0 0 256 256'} preserveAspectRatio="xMidYMid meet" fill="currentColor" dangerouslySetInnerHTML={{ __html: ic.b }} />
                            ) : l.kind === 'text' ? (
                              <span style={{ fontWeight: 800, fontSize: 12 }}>T</span>
                            ) : (
                              <Fi name="picture" style={{ fontSize: 13 }} />
                            )}
                          </div>
                          <span className="dt-layer-name">{l.name}</span>
                          <div className="dt-layer-actions" onClick={e => e.stopPropagation()}>
                            <button type="button" className="dt-icon-btn" disabled={idx === 0} title="Move up" onClick={() => moveLayer(l.id, -1)}>
                              <Fi name="angle-small-up" style={{ fontSize: 14 }} />
                            </button>
                            <button type="button" className="dt-icon-btn" disabled={idx === layers.length - 1} title="Move down" onClick={() => moveLayer(l.id, 1)}>
                              <Fi name="angle-small-down" style={{ fontSize: 14 }} />
                            </button>
                            <button type="button" className="dt-icon-btn" title="Duplicate" onClick={() => dupLayer(l)}>
                              <Fi name="copy" style={{ fontSize: 12 }} />
                            </button>
                            <button type="button" className="dt-icon-btn danger" disabled={layers.length <= 1} title="Delete" onClick={() => rmLayer(l.id)}>
                              <Fi name="trash" style={{ fontSize: 12 }} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {activeLayer && (
                  <div className="dt-sec">
                    <span className="dt-sec-title">Edit {activeLayer.name}</span>
                    {activeLayer.kind === 'text' && (
                      <>
                        <input
                          type="text"
                          className="dt-input"
                          value={activeLayer.text ?? ''}
                          onChange={e => updateLayer(activeLayer.id, { text: e.target.value, name: e.target.value || 'Text' })}
                          placeholder="Text..."
                        />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 112px', gap: 8 }}>
                          <UiSelect
                            className="dt-select"
                            value={activeLayer.font ?? 'Unbounded'}
                            options={ROLE_FONTS.map(f => ({ value: f, label: f }))}
                            onChange={v => updateLayer(activeLayer.id, { font: v })}
                          />
                          <UiSelect
                            className="dt-select"
                            value={activeLayer.weight ?? 800}
                            options={FONT_WEIGHTS.map(w => ({ value: w.value, label: w.label }))}
                            onChange={v => updateLayer(activeLayer.id, { weight: Number(v) })}
                          />
                        </div>
                      </>
                    )}

                    {activeLayer.kind !== 'image' && (
                      <ColorFillPicker
                        label="Color"
                        value={activeLayer.color}
                        onChange={color => updateLayer(activeLayer.id, { color })}
                      />
                    )}

                    <DtSlider label="Size" value={activeLayer.size} min={0.05} max={1.5} step={0.01} display={`${Math.round(activeLayer.size * 100)}%`} onChange={v => updateLayer(activeLayer.id, { size: v })} />
                    <DtSlider label="Rotation" value={activeLayer.rotation} min={0} max={360} display={`${activeLayer.rotation}°`} onChange={v => updateLayer(activeLayer.id, { rotation: v })} />
                    <DtSlider label="Left to right" value={activeLayer.x} min={0} max={1} step={0.01} display={`${Math.round(activeLayer.x * 100)}%`} onChange={v => updateLayer(activeLayer.id, { x: v })} />
                    <DtSlider label="Top to bottom" value={activeLayer.y} min={0} max={1} step={0.01} display={`${Math.round(activeLayer.y * 100)}%`} onChange={v => updateLayer(activeLayer.id, { y: v })} />
                    <DtSlider label="Opacity" value={activeLayer.opacity} min={0} max={1} step={0.01} display={`${Math.round(activeLayer.opacity * 100)}%`} onChange={v => updateLayer(activeLayer.id, { opacity: v })} />
                    <DtSlider label="Outline" value={activeLayer.outline} min={0} max={30} display={`${activeLayer.outline}px`} onChange={v => updateLayer(activeLayer.id, { outline: v })} />
                    <label className="dt-switch-row" onClick={() => updateLayer(activeLayer.id, { shadow: !activeLayer.shadow })}>
                      <span>Shadow</span>
                      <button type="button" className={`dt-switch${activeLayer.shadow ? ' on' : ''}`} aria-pressed={activeLayer.shadow} />
                    </label>
                  </div>
                )}
              </>
            )}

            {tab === 'roleset' && (
              <>
                <div className="dt-sec">
                  <span className="dt-sec-title">Start from</span>
                  <div className="dt-pill-grid">
                    {ROLE_SET_PRESETS.map(p => (
                      <button
                        key={p.id}
                        type="button"
                        className="dt-pill-opt"
                        onClick={() => {
                          const next = p.roles.map(r => ({ id: uid(), mode: 'icon' as const, text: '1', ...r }));
                          setRoleSet(next);
                          setExpandedRoleId(next[0]?.id ?? '');
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                  <span className="dt-muted">Every role shares the design from the other tabs, with its own color and icon.</span>
                </div>

                <div className="dt-sec">
                  <span className="dt-sec-title">Color all roles</span>
                  <div className="dt-rs-pal-grid">
                    {BATCH_PALETTES.map(pal => (
                      <button
                        key={pal.id}
                        type="button"
                        className="dt-rs-pal-swatch"
                        title={pal.label}
                        aria-label={pal.label}
                        style={{ background: `linear-gradient(90deg, ${pal.colors.slice(0, 5).join(', ')})` }}
                        onClick={() => applyBatchPalette(pal.colors)}
                      />
                    ))}
                  </div>
                </div>

                <div className="dt-sec">
                  <div className="dt-sec-head">
                    <span className="dt-sec-title">Roles ({roleSet.length})</span>
                    <button
                      type="button"
                      className="dt-btn-raised"
                      style={{ height: 28, fontSize: 11.5 }}
                      onClick={() => {
                        const nr: RoleSetItem = { id: uid(), name: 'New Role', mode: 'icon', iconId: 'star', text: '1', color: '#7c66ff' };
                        setRoleSet(prev => [...prev, nr]);
                        setExpandedRoleId(nr.id);
                      }}
                    >
                      + Add role
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {roleSet.map((item, idx) => {
                      const isOpen = expandedRoleId === item.id;
                      return (
                        <div key={item.id} className={`dt-rs-acc${isOpen ? ' open' : ''}`}>
                          <div className="dt-rs-acc-head" onClick={() => setExpandedRoleId(isOpen ? '' : item.id)}>
                            <RolePreviewCanvas
                              size={64}
                              cssSize={26}
                              shape={shape}
                              shapeOutline={shapeOutline}
                              shapeRotation={shapeRotation}
                              cutout={cutout}
                              layers={layers}
                              lib={lib}
                              item={item}
                            />
                            <Fi name={isOpen ? 'angle-small-up' : 'angle-small-down'} style={{ fontSize: 14, opacity: 0.7 }} />
                            <span className="dt-layer-name">{item.name}</span>
                            <div className="dt-layer-actions" onClick={e => e.stopPropagation()}>
                              <button
                                type="button"
                                className="dt-icon-btn"
                                disabled={idx === 0}
                                onClick={() => setRoleSet(prev => {
                                  const a = [...prev];
                                  const [m] = a.splice(idx, 1);
                                  a.splice(idx - 1, 0, m);
                                  return a;
                                })}
                              >
                                <Fi name="angle-small-up" style={{ fontSize: 14 }} />
                              </button>
                              <button
                                type="button"
                                className="dt-icon-btn"
                                disabled={idx === roleSet.length - 1}
                                onClick={() => setRoleSet(prev => {
                                  const a = [...prev];
                                  const [m] = a.splice(idx, 1);
                                  a.splice(idx + 1, 0, m);
                                  return a;
                                })}
                              >
                                <Fi name="angle-small-down" style={{ fontSize: 14 }} />
                              </button>
                              <button
                                type="button"
                                className="dt-icon-btn danger"
                                disabled={roleSet.length <= 1}
                                onClick={() => setRoleSet(prev => prev.filter((_, i) => i !== idx))}
                              >
                                <Fi name="trash" style={{ fontSize: 12 }} />
                              </button>
                            </div>
                          </div>

                          {isOpen && (
                            <div className="dt-rs-acc-body">
                              <input
                                type="text"
                                className="dt-input"
                                style={{ height: 32, fontSize: 12.5 }}
                                value={item.name}
                                onChange={e => updateRole(item.id, { name: e.target.value })}
                                placeholder="Role name"
                              />
                              <ColorFillPicker
                                label="Role color"
                                value={solidFill(item.color)}
                                allowGradient={false}
                                allowAlpha={false}
                                onChange={fill => updateRole(item.id, { color: fill.solid })}
                              />
                              <div className="dt-seg dt-seg-full">
                                <button type="button" className={item.mode === 'icon' ? 'active' : ''} onClick={() => updateRole(item.id, { mode: 'icon' })}>Icon</button>
                                <button type="button" className={item.mode === 'text' ? 'active' : ''} onClick={() => updateRole(item.id, { mode: 'text' })}>Text</button>
                                <button type="button" className={item.mode === 'same' ? 'active' : ''} onClick={() => updateRole(item.id, { mode: 'same' })}>Same as design</button>
                              </div>

                              {item.mode === 'text' && (
                                <input
                                  type="text"
                                  className="dt-input"
                                  style={{ height: 32, fontSize: 12.5 }}
                                  value={item.text}
                                  onChange={e => updateRole(item.id, { text: e.target.value })}
                                  placeholder="Short text (e.g. 10, VIP)"
                                />
                              )}

                              {item.mode === 'icon' && (
                                <>
                                  <div className="dt-search-row">
                                    <div className="dt-search-wrap">
                                      <Fi name="search" style={{ fontSize: 12 }} />
                                      <input
                                        type="text"
                                        className="dt-input"
                                        style={{ height: 32, fontSize: 12 }}
                                        value={rsQuery}
                                        onChange={e => setRsQuery(e.target.value)}
                                        placeholder="Search icons"
                                      />
                                    </div>
                                    <UiSelect
                                      className="dt-select"
                                      size="sm"
                                      value={rsCat}
                                      options={(lib?.cats ?? ['All']).map(c => ({ value: c, label: c === 'All' ? 'All categories' : c }))}
                                      onChange={setRsCat}
                                    />
                                  </div>
                                  <div className="dt-rs-icon-grid">
                                    {rsFilteredIcons.map(ic => (
                                      <button
                                        key={ic.id}
                                        type="button"
                                        className={`dt-icon-cell${item.iconId === ic.id ? ' active' : ''}`}
                                        title={ic.n}
                                        onClick={() => updateRole(item.id, { iconId: ic.id })}
                                      >
                                        <svg viewBox={ic.v || '0 0 256 256'} preserveAspectRatio="xMidYMid meet" fill="currentColor" dangerouslySetInnerHTML={{ __html: ic.b }} />
                                      </button>
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
            </div>
          </div>
        </aside>

        {/* Right Workspace */}
        <div className="dt-main">
          <div className="dt-stage">
            {tab === 'roleset' ? (
              <div className="dt-roleset-stage">
                {roleSet.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    className={`dt-rs-stage-card${expandedRoleId === item.id ? ' active' : ''}`}
                    onClick={() => setExpandedRoleId(item.id)}
                  >
                    <RolePreviewCanvas
                      size={128}
                      cssSize={62}
                      shape={shape}
                      shapeOutline={shapeOutline}
                      shapeRotation={shapeRotation}
                      cutout={cutout}
                      layers={layers}
                      lib={lib}
                      item={item}
                    />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            ) : (
              <>
                <div ref={canvasWrapRef} className="dt-canvas-wrap">
                  <canvas
                    ref={mainCanvasRef}
                    width={416}
                    height={416}
                    tabIndex={0}
                    aria-label="Role icon canvas. Drag or use arrow keys to move the active layer."
                    style={{ width: 216, height: 216, cursor: 'grab', touchAction: 'none', borderRadius: 12 }}
                    onPointerDown={e => {
                      draggingRef.current = true;
                      e.currentTarget.setPointerCapture(e.pointerId);
                      onCanvasPointer(e);
                    }}
                    onPointerMove={e => { if (draggingRef.current) onCanvasPointer(e); }}
                    onPointerUp={() => { draggingRef.current = false; setSnapGuide({ x: false, y: false }); }}
                    onPointerCancel={() => { draggingRef.current = false; setSnapGuide({ x: false, y: false }); }}
                    onKeyDown={onCanvasKeyDown}
                  />
                  {snapGuide.x && <span className="dt-guide-y" />}
                  {snapGuide.y && <span className="dt-guide-x" />}
                </div>
                <div className="dt-float-pill">
                  <button type="button" onClick={() => activeLayer && updateLayer(activeLayer.id, { x: 0.5, y: 0.5 })}>
                    <Fi name="arrows-h" style={{ fontSize: 12 }} /> Center
                  </button>
                  <button type="button" onClick={handleReset}>
                    <Fi name="refresh" style={{ fontSize: 12 }} /> Reset
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="dt-bottom">
            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">{tab === 'roleset' ? 'In the member list' : 'In chat'}</span>
                <div className="dt-seg">
                  <button type="button" className={chatTheme === 'dark' ? 'active' : ''} onClick={() => setChatTheme('dark')}>Dark</button>
                  <button type="button" className={chatTheme === 'light' ? 'active' : ''} onClick={() => setChatTheme('light')}>Light</button>
                </div>
              </div>

              {tab === 'roleset' ? (
                <div className={`dt-dc-chat ${chatTheme} dt-rs-member-list`}>
                  {roleSet.slice(0, 3).map((item, idx) => {
                    const memberName = SAMPLE_MEMBERS[idx % SAMPLE_MEMBERS.length];
                    return (
                      <div key={item.id} className="dt-rs-member-group">
                        <div className="dt-rs-member-hdr">{item.name} - 1</div>
                        <div className="dt-rs-member-row">
                          <span className="dt-rs-member-av" style={{ background: item.color, overflow: 'hidden' }}>
                            {idx === 0 ? (
                              <img src={DEMO_USER.avatarUrl} alt={DEMO_USER.displayName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : memberName.charAt(0)}
                          </span>
                          <strong style={{ color: item.color, fontSize: 13.5 }}>{memberName}</strong>
                          <RolePreviewCanvas
                            size={44}
                            cssSize={19}
                            shape={shape}
                            shapeOutline={shapeOutline}
                            shapeRotation={shapeRotation}
                            cutout={cutout}
                            layers={layers}
                            lib={lib}
                            item={item}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={`dt-dc-chat ${chatTheme}`}>
                  <img
                    src={DEMO_USER.avatarUrl}
                    alt={DEMO_USER.displayName}
                    style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <strong style={{ color: primaryHex(shapeFill), fontSize: 14 }}>{DEMO_USER.displayName}</strong>
                      <canvas ref={chatIconRef} width={40} height={40} style={{ width: 18, height: 18 }} />
                      <span style={{ fontSize: 11, opacity: 0.55 }}>11:23 PM</span>
                    </div>
                    <div style={{ fontSize: 13, marginTop: 2, opacity: 0.9 }}>
                      That new role icon looks super clean in chat.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">Download</span>
                {tab !== 'roleset' && approxKb && <span className="dt-muted">{approxKb}</span>}
              </div>
              {tab === 'roleset' && <span className="dt-sub-label" style={{ marginTop: -4 }}>Size in pixels</span>}
              <div className="dt-seg dt-seg-full">
                {([64, 128, 256, 512] as const).map(sz => (
                  <button key={sz} type="button" className={exportSize === sz ? 'active' : ''} onClick={() => setExportSize(sz)}>
                    {tab === 'roleset' ? sz : `${sz} px`}
                  </button>
                ))}
              </div>
              {tab === 'roleset' ? (
                <>
                  <button type="button" className="dt-btn-mint" disabled={zipping} onClick={handleDownloadSetZip}>
                    <Fi name="download" style={{ fontSize: 14 }} />
                    {zipping ? 'Building ZIP...' : `Download ${roleSet.length} PNGs (.zip)`}
                  </button>
                  <button type="button" className="dt-btn-raised" onClick={copyRoleColors}>
                    <Fi name="copy" style={{ fontSize: 13 }} /> Copy role colors
                  </button>
                  <span className="dt-muted">Each file is named after its role. Not enough boosts for role icons? Upload them as emojis.</span>
                </>
              ) : (
                <>
                  <button type="button" className="dt-btn-mint" onClick={handleDownloadPng}>
                    <Fi name="download" style={{ fontSize: 14 }} /> Download PNG
                  </button>
                  <button type="button" className="dt-btn-raised" onClick={() => setTab('roleset')}>
                    Make a set for all your roles
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="dt-steps">
        <div className="dt-step-card">
          <span className="dt-step-num">1</span>
          <strong>Pick or draw an icon</strong>
          <span>Choose from curated vectors, colored brand logos, Twemoji, 15 fonts, or your own PNG/SVG.</span>
        </div>
        <div className="dt-step-card">
          <span className="dt-step-num">2</span>
          <strong>Download PNG</strong>
          <span>Use 64px for role icons, 128px for custom emojis, or generate a full role pack .zip.</span>
        </div>
        <div className="dt-step-card">
          <span className="dt-step-num">3</span>
          <strong>Upload to Discord</strong>
          <span>Server Settings -&gt; Roles -&gt; Display -&gt; Role Icon (available on Level 2+ servers).</span>
        </div>
      </div>
    </div>
  );
}
