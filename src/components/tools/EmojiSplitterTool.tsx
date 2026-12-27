import React, { useEffect, useRef, useState } from 'react';
import { DEMO_USER, ROLE_FONTS, solidFill, type FillValue } from '../../lib/iconLibrary';
import { canvasToPngBytes, createZipBlob, downloadBlob } from '../../lib/zip';
import { addToast } from '../ToastSystem';
import { Fi } from '../Icons';
import ColorFillPicker from './ColorFillPicker';
import DtSlider from './DtSlider';
import UiSelect from '../UiSelect';

type EsTab = 'grid' | 'style' | 'text';
type FitMode = 'cover' | 'contain';
type FilterId = 'none' | 'grayscale' | 'sepia' | 'vivid' | 'invert';

const GRID_PRESETS: Array<{ label: string; rows: number; cols: number }> = [
  { label: '2×2 (4)', rows: 2, cols: 2 },
  { label: '3×3 (9)', rows: 3, cols: 3 },
  { label: '1×4 Strip', rows: 1, cols: 4 },
  { label: '1×6 Strip', rows: 1, cols: 6 },
  { label: '2×4 (8)', rows: 2, cols: 4 },
];

export default function EmojiSplitterTool() {
  const [tab, setTab] = useState<EsTab>('grid');
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [rows, setRows] = useState(2);
  const [cols, setCols] = useState(2);
  const [baseName, setBaseName] = useState('discoder');
  const [fitMode, setFitMode] = useState<FitMode>('cover');
  const [zoom, setZoom] = useState(1.0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);

  // Per-tile styling & filters
  const [transparentBg, setTransparentBg] = useState(true);
  const [bgColor, setBgColor] = useState<FillValue>(() => solidFill('#1e1f22'));
  const [borderColor, setBorderColor] = useState<FillValue>(() => solidFill('#ffffff'));
  const [borderWidth, setBorderWidth] = useState(0);
  const [cellRadius, setCellRadius] = useState(0);
  const [gapPx, setGapPx] = useState(0);
  const [filter, setFilter] = useState<FilterId>('none');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturate, setSaturate] = useState(100);

  // Optional watermark text across the grid
  const [wmText, setWmText] = useState('');
  const [wmFont, setWmFont] = useState('Unbounded');
  const [wmColor, setWmColor] = useState<FillValue>(() => solidFill('#ffffff'));
  const [wmSize, setWmSize] = useState(32);

  const [cellSize, setCellSize] = useState<64 | 128 | 256 | 320 | 512>(128);
  const [zipping, setZipping] = useState(false);

  const previewRef = useRef<HTMLCanvasElement>(null);
  const upRef = useRef<HTMLInputElement>(null);
  const chatRefs = useRef<Array<HTMLCanvasElement | null>>([]);
  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    const a = new Image(); a.onload = () => setImg(a); a.src = DEMO_USER.avatarUrl;
  }, []);

  const buildFilterString = () => {
    const parts: string[] = [`brightness(${brightness}%)`, `contrast(${contrast}%)`, `saturate(${saturate}%)`];
    if (filter === 'grayscale') parts.push('grayscale(100%)');
    else if (filter === 'sepia') parts.push('sepia(100%)');
    else if (filter === 'vivid') parts.push('saturate(155%) contrast(115%)');
    else if (filter === 'invert') parts.push('invert(100%)');
    return parts.join(' ');
  };

  const drawGridCanvas = (canvas: HTMLCanvasElement, drawGuides: boolean) => {
    const cw = cols * cellSize;
    const ch = rows * cellSize;
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);

    if (!transparentBg) {
      ctx.fillStyle = bgColor.solid;
      ctx.fillRect(0, 0, cw, ch);
    }

    if (img) {
      ctx.save();
      ctx.filter = buildFilterString();
      ctx.translate(cw / 2 + (panX / 100) * cw * 0.5, ch / 2 + (panY / 100) * ch * 0.5);
      ctx.rotate((rotate * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      const baseScale = fitMode === 'cover'
        ? Math.max(cw / img.width, ch / img.height)
        : Math.min(cw / img.width, ch / img.height);
      const sw = img.width * baseScale * zoom;
      const sh = img.height * baseScale * zoom;
      ctx.drawImage(img, -sw / 2, -sh / 2, sw, sh);
      ctx.restore();
    }

    if (wmText.trim()) {
      ctx.save();
      ctx.font = `800 ${wmSize * (cellSize / 128)}px "${wmFont}", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 10;
      ctx.fillStyle = wmColor.solid;
      ctx.fillText(wmText, cw / 2, ch / 2);
      ctx.restore();
    }

    if (drawGuides) {
      ctx.save();
      ctx.strokeStyle = 'rgba(106, 219, 198, 0.85)';
      ctx.lineWidth = Math.max(2, cw / 240);
      ctx.setLineDash([8, 6]);
      for (let c = 1; c < cols; c++) { ctx.beginPath(); ctx.moveTo(c * cellSize, 0); ctx.lineTo(c * cellSize, ch); ctx.stroke(); }
      for (let r = 1; r < rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * cellSize); ctx.lineTo(cw, r * cellSize); ctx.stroke(); }
      ctx.restore();
    }
  };

  useEffect(() => {
    if (previewRef.current) drawGridCanvas(previewRef.current, true);
    const full = document.createElement('canvas');
    drawGridCanvas(full, false);
    const total = rows * cols;
    for (let i = 0; i < total; i++) {
      const c = chatRefs.current[i];
      if (!c) continue;
      const r = Math.floor(i / cols);
      const col = i % cols;
      const cCtx = c.getContext('2d');
      if (!cCtx) continue;
      cCtx.clearRect(0, 0, c.width, c.height);
      cCtx.drawImage(full, col * cellSize, r * cellSize, cellSize, cellSize, 0, 0, c.width, c.height);
    }
  });

  const safeBase = baseName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'discoder';
  const totalPieces = rows * cols;
  const codeLines = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => `:${safeBase}_${r + 1}_${c + 1}:`).join('')
  ).join('\n');

  const handleDownloadZip = async () => {
    setZipping(true);
    try {
      const full = document.createElement('canvas');
      drawGridCanvas(full, false);
      const entries = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tile = document.createElement('canvas');
          tile.width = cellSize; tile.height = cellSize;
          const tCtx = tile.getContext('2d')!;
          if (cellRadius > 0) {
            tCtx.beginPath();
            tCtx.roundRect(0, 0, cellSize, cellSize, (cellRadius / 100) * (cellSize / 2));
            tCtx.clip();
          }
          const inset = (gapPx / 100) * (cellSize * 0.2);
          tCtx.drawImage(full, c * cellSize + inset, r * cellSize + inset, cellSize - inset * 2, cellSize - inset * 2, 0, 0, cellSize, cellSize);
          if (borderWidth > 0) {
            tCtx.strokeStyle = borderColor.solid;
            tCtx.lineWidth = borderWidth * 2;
            tCtx.beginPath();
            tCtx.roundRect(0, 0, cellSize, cellSize, (cellRadius / 100) * (cellSize / 2));
            tCtx.stroke();
          }
          entries.push({ name: `${safeBase}_${r + 1}_${c + 1}.png`, data: await canvasToPngBytes(tile) });
        }
      }
      downloadBlob(createZipBlob(entries), `${safeBase}-${rows}x${cols}-${cellSize}px.zip`);
      addToast(`Downloaded ${totalPieces} PNGs (.zip)!`, 'ok');
    } finally {
      setZipping(false);
    }
  };

  const handleDownloadSheet = () => {
    const full = document.createElement('canvas');
    drawGridCanvas(full, false);
    full.toBlob(b => {
      if (b) { downloadBlob(b, `${safeBase}-grid-${rows}x${cols}.png`); addToast('Downloaded grid sheet PNG!', 'ok'); }
    }, 'image/png');
  };

  const loadSample = (url: string) => {
    const i = new Image(); i.onload = () => setImg(i); i.src = url;
  };

  return (
    <div className="dt-page dt-theme-splitter">
      <div className="dt-hero">
        <div className="dt-hero-copy">
          <h2>Emoji Grid Splitter</h2>
          <p>Drag to pan, scroll to zoom, rotate, flip, apply filters, add borders or watermarks, and slice into any custom emoji/sticker grid (.zip + copy codes).</p>
        </div>
        <div className="dt-hero-chips">
          <div className="dt-hero-pill">64..512px</div>
          <div className="dt-hero-pill">Filters &amp; flip</div>
          <div className="dt-hero-pill">{totalPieces} pieces</div>
        </div>
      </div>

      <div className="dt-shell">
        <aside className="dt-sidebar">
          <div className="dt-tabbar">
            <button type="button" className={`dt-tab${tab === 'grid' ? ' active' : ''}`} onClick={() => setTab('grid')}>Grid</button>
            <button type="button" className={`dt-tab${tab === 'style' ? ' active' : ''}`} onClick={() => setTab('style')}>Style &amp; FX</button>
            <button type="button" className={`dt-tab${tab === 'text' ? ' active' : ''}`} onClick={() => setTab('text')}>Overlay</button>
          </div>
          <div className="dt-side-scroll">
            <div key={tab} className="dt-tab-pane">
              {tab === 'grid' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Source image</span>
                    <button type="button" className="dt-upload-zone" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) loadSample(URL.createObjectURL(f)); }} onClick={() => upRef.current?.click()}>
                      <Fi name="upload" style={{ fontSize: 15 }} />
                      <span>Drop or pick any image</span>
                    </button>
                    <input ref={upRef} type="file" accept="image/*" hidden onChange={e => { const f = e.target.files?.[0]; if (f) loadSample(URL.createObjectURL(f)); e.target.value = ''; }} />
                    <div className="dt-pill-grid">
                      <button type="button" className="dt-pill-opt" onClick={() => loadSample(DEMO_USER.avatarUrl)}>Liam avatar</button>
                      <button type="button" className="dt-pill-opt" onClick={() => loadSample(DEMO_USER.bannerUrl)}>Liam banner</button>
                    </div>
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Grid preset</span>
                    <div className="dt-pill-grid">
                      {GRID_PRESETS.map(p => (
                        <button key={p.label} type="button" className={`dt-pill-opt${rows === p.rows && cols === p.cols ? ' active' : ''}`} onClick={() => { setRows(p.rows); setCols(p.cols); }}>
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <DtSlider label="Rows" value={rows} min={1} max={5} display={`${rows}`} onChange={setRows} />
                    <DtSlider label="Columns" value={cols} min={1} max={7} display={`${cols}`} onChange={setCols} />
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Transform (drag canvas to pan)</span>
                    <div className="dt-seg dt-seg-full">
                      <button type="button" className={fitMode === 'cover' ? 'active' : ''} onClick={() => setFitMode('cover')}>Cover</button>
                      <button type="button" className={fitMode === 'contain' ? 'active' : ''} onClick={() => setFitMode('contain')}>Contain</button>
                    </div>
                    <div className="dt-dl-pair">
                      <button type="button" className={`dt-btn-raised`} style={{ borderColor: flipH ? 'var(--dt-accent)' : undefined }} onClick={() => setFlipH(v => !v)}>Flip H</button>
                      <button type="button" className={`dt-btn-raised`} style={{ borderColor: flipV ? 'var(--dt-accent)' : undefined }} onClick={() => setFlipV(v => !v)}>Flip V</button>
                    </div>
                    <DtSlider label="Zoom" value={zoom} min={0.4} max={3.0} step={0.05} display={`${Math.round(zoom * 100)}%`} onChange={setZoom} />
                    <DtSlider label="Rotate" value={rotate} min={-180} max={180} display={`${rotate}°`} onChange={setRotate} />
                    <DtSlider label="Pan X" value={panX} min={-100} max={100} display={`${panX}%`} onChange={setPanX} />
                    <DtSlider label="Pan Y" value={panY} min={-100} max={100} display={`${panY}%`} onChange={setPanY} />
                  </div>
                </>
              )}

              {tab === 'style' && (
                <>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Filter presets</span>
                    <div className="dt-pill-grid">
                      {(['none', 'grayscale', 'sepia', 'vivid', 'invert'] as const).map(f => (
                        <button key={f} type="button" className={`dt-pill-opt${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</button>
                      ))}
                    </div>
                    <DtSlider label="Brightness" value={brightness} min={30} max={200} display={`${brightness}%`} onChange={setBrightness} />
                    <DtSlider label="Contrast" value={contrast} min={30} max={200} display={`${contrast}%`} onChange={setContrast} />
                    <DtSlider label="Saturation" value={saturate} min={0} max={250} display={`${saturate}%`} onChange={setSaturate} />
                  </div>
                  <div className="dt-sec">
                    <span className="dt-sec-title">Tile finish</span>
                    <label className="dt-switch-row" onClick={() => setTransparentBg(v => !v)}>
                      <span>Transparent background</span>
                      <button type="button" className={`dt-switch${transparentBg ? ' on' : ''}`} />
                    </label>
                    {!transparentBg && <ColorFillPicker label="Tile BG color" value={bgColor} allowGradient={false} allowAlpha={false} onChange={setBgColor} />}
                    <DtSlider label="Tile rounding" value={cellRadius} min={0} max={100} display={`${cellRadius}%`} onChange={setCellRadius} />
                    <DtSlider label="Edge trim" value={gapPx} min={0} max={40} display={`${gapPx}%`} onChange={setGapPx} />
                    <DtSlider label="Border width" value={borderWidth} min={0} max={12} display={`${borderWidth}px`} onChange={setBorderWidth} />
                    {borderWidth > 0 && <ColorFillPicker label="Border color" value={borderColor} allowGradient={false} allowAlpha={false} onChange={setBorderColor} />}
                  </div>
                </>
              )}

              {tab === 'text' && (
                <div className="dt-sec">
                  <span className="dt-sec-title">Text overlay across grid</span>
                  <input type="text" className="dt-input" value={wmText} onChange={e => setWmText(e.target.value)} placeholder="Optional label (e.g. GG)" />
                  <UiSelect
                    className="dt-select"
                    value={wmFont}
                    options={ROLE_FONTS.map(f => ({ value: f, label: f }))}
                    onChange={setWmFont}
                  />
                  <ColorFillPicker label="Text color" value={wmColor} allowGradient={false} allowAlpha={false} onChange={setWmColor} />
                  <DtSlider label="Text size" value={wmSize} min={12} max={96} display={`${wmSize}px`} onChange={setWmSize} />
                </div>
              )}
            </div>
          </div>
        </aside>

        <div className="dt-main">
          <div className="dt-stage">
            <canvas
              ref={previewRef}
              style={{ maxWidth: '92%', maxHeight: 300, borderRadius: 10, cursor: 'grab', boxShadow: '0 16px 40px rgba(0,0,0,0.45)' }}
              onWheel={e => {
                e.preventDefault();
                setZoom(z => Number(Math.max(0.4, Math.min(3, z - e.deltaY * 0.001)).toFixed(2)));
              }}
              onPointerDown={e => {
                e.currentTarget.setPointerCapture(e.pointerId);
                dragStartRef.current = { x: e.clientX, y: e.clientY, px: panX, py: panY };
              }}
              onPointerMove={e => {
                const st = dragStartRef.current;
                if (!st) return;
                setPanX(Math.max(-100, Math.min(100, Math.round(st.px + (e.clientX - st.x) * 0.6))));
                setPanY(Math.max(-100, Math.min(100, Math.round(st.py + (e.clientY - st.y) * 0.6))));
              }}
              onPointerUp={() => { dragStartRef.current = null; }}
            />
            <div className="dt-float-pill">
              <span className="dt-float-pill-info">{rows}×{cols} = {totalPieces} pieces</span>
              <button type="button" onClick={() => { setZoom(1); setPanX(0); setPanY(0); setRotate(0); setFlipH(false); setFlipV(false); setFilter('none'); setBrightness(100); setContrast(100); setSaturate(100); }}>Reset all</button>
            </div>
          </div>

          <div className="dt-bottom">
            <div className="dt-bottom-card">
              <span className="dt-card-title">In Discord chat</span>
              <div className="dt-dc-chat dark">
                <img src={DEMO_USER.avatarUrl} alt={DEMO_USER.displayName} style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <strong style={{ fontSize: 14 }}>{DEMO_USER.displayName}</strong>
                    <span style={{ fontSize: 11, opacity: 0.55 }}>11:23 PM</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 28px)`, gap: 2 }}>
                    {Array.from({ length: totalPieces }, (_, i) => (
                      <canvas
                        key={`${rows}x${cols}-${i}`}
                        ref={el => { chatRefs.current[i] = el; }}
                        width={64}
                        height={64}
                        style={{ width: 28, height: 28, borderRadius: `${cellRadius / 2}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="dt-bottom-card">
              <div className="dt-sec-head">
                <span className="dt-card-title">Download</span>
                <span className="dt-muted">{cellSize}px</span>
              </div>
              <input type="text" className="dt-input" value={baseName} onChange={e => setBaseName(e.target.value)} placeholder="discoder" />
              <div className="dt-seg dt-seg-full">
                {([64, 128, 256, 320, 512] as const).map(sz => (
                  <button key={sz} type="button" className={cellSize === sz ? 'active' : ''} onClick={() => setCellSize(sz)}>{sz}</button>
                ))}
              </div>
              <button type="button" className="dt-btn-mint" disabled={zipping} onClick={handleDownloadZip}>
                <Fi name="download" style={{ fontSize: 14 }} />
                {zipping ? 'Building ZIP...' : `Download ${totalPieces} PNGs (.zip)`}
              </button>
              <div className="dt-dl-pair">
                <button type="button" className="dt-btn-raised" onClick={() => { navigator.clipboard?.writeText(codeLines); addToast('Copied emoji grid codes!', 'ok'); }}>
                  <Fi name="copy" style={{ fontSize: 12 }} /> Copy codes
                </button>
                <button type="button" className="dt-btn-raised" onClick={handleDownloadSheet}>Grid PNG</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
