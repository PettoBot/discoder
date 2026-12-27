import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  COLOR_SWATCHES,
  fillToCss,
  hexToHsv,
  hsvToHex,
  type FillValue,
} from '../../lib/iconLibrary';
import { Fi } from '../Icons';
import DtSlider from './DtSlider';

interface Props {
  label: string;
  value: FillValue;
  onChange: (next: FillValue) => void;
  allowGradient?: boolean;
  allowAlpha?: boolean;
}

export default function ColorFillPicker({
  label,
  value,
  onChange,
  allowGradient = true,
  allowAlpha = true,
}: Props) {
  const [open, setOpen] = useState(false);
  const [activeStop, setActiveStop] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 288 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popRef = useRef<HTMLDivElement>(null);
  const svRef = useRef<HTMLDivElement>(null);

  const safeStopIdx = Math.min(activeStop, Math.max(0, value.stops.length - 1));
  const currentHex = value.mode === 'solid'
    ? value.solid
    : (value.stops[safeStopIdx]?.color ?? value.solid);

  const [hsv, setHsv] = useState<[number, number, number]>(() => hexToHsv(currentHex));

  useEffect(() => {
    setHsv(hexToHsv(currentHex));
  }, [currentHex]);

  // Smart fixed positioning via portal so sidebar overflow never clips the picker
  const updatePosition = () => {
    const tr = triggerRef.current;
    if (!tr) return;
    const rect = tr.getBoundingClientRect();
    const popW = Math.max(280, Math.min(320, rect.width));
    const popH = popRef.current?.offsetHeight || 390;
    const margin = 12;

    let left = rect.left;
    if (left + popW > window.innerWidth - margin) {
      left = Math.max(margin, window.innerWidth - popW - margin);
    }

    let top = rect.bottom + 6;
    if (top + popH > window.innerHeight - margin) {
      const above = rect.top - popH - 6;
      top = above >= margin ? above : Math.max(margin, window.innerHeight - popH - margin);
    }

    setPos({ top, left, width: popW });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const id = requestAnimationFrame(updatePosition);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, value.mode, value.stops.length]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || popRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const setColorHex = (hex: string) => {
    if (value.mode === 'solid') {
      onChange({ ...value, solid: hex });
    } else {
      const nextStops = value.stops.map((s, i) => (i === safeStopIdx ? { ...s, color: hex } : s));
      onChange({ ...value, stops: nextStops });
    }
  };

  const handleSvPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = svRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const s = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const v = Math.max(0, Math.min(1, 1 - (e.clientY - rect.top) / rect.height));
    setHsv([hsv[0], s, v]);
    setColorHex(hsvToHex(hsv[0], s, v));
  };

  const startSvDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    handleSvPointer(e);
  };

  const addStop = () => {
    const posPct = value.stops.length === 2 ? 50 : Math.min(95, (value.stops[value.stops.length - 1]?.pos ?? 50) + 10);
    const next = [...value.stops, { color: '#6adbc6', pos: posPct }];
    onChange({ ...value, stops: next });
    setActiveStop(next.length - 1);
  };

  const removeStop = (idx: number) => {
    if (value.stops.length <= 2) return;
    const next = value.stops.filter((_, i) => i !== idx);
    onChange({ ...value, stops: next });
    setActiveStop(Math.max(0, idx - 1));
  };

  const displayMeta = value.mode === 'solid'
    ? value.solid.toUpperCase()
    : 'Gradient';

  const popover = open ? (
    <div
      ref={popRef}
      className="dt-picker-pop"
      style={{ top: pos.top, left: pos.left, width: pos.width }}
    >
      {allowGradient && (
        <div className="dt-seg dt-seg-full">
          <button
            type="button"
            className={value.mode === 'solid' ? 'active' : ''}
            onClick={() => onChange({ ...value, mode: 'solid', solid: value.stops[0]?.color ?? value.solid })}
          >
            One color
          </button>
          <button
            type="button"
            className={value.mode === 'gradient' ? 'active' : ''}
            onClick={() => {
              const stops = value.stops.length >= 2
                ? value.stops
                : [{ color: value.solid, pos: 0 }, { color: '#7c66ff', pos: 100 }];
              onChange({ ...value, mode: 'gradient', stops });
            }}
          >
            Gradient
          </button>
        </div>
      )}

      {value.mode === 'gradient' && (
        <div className="dt-grad-controls">
          <div className="dt-grad-bar" style={{ background: fillToCss({ ...value, alpha: 1 }) }} />
          <div className="dt-stop-list">
            {value.stops.map((st, idx) => (
              <div
                key={idx}
                className={`dt-stop-chip${idx === safeStopIdx ? ' active' : ''}`}
                onClick={() => setActiveStop(idx)}
              >
                <span className="dt-stop-dot" style={{ background: st.color }} />
                <span>Color {idx + 1}</span>
                {value.stops.length > 2 && (
                  <button
                    type="button"
                    className="dt-stop-rm"
                    aria-label="Remove color"
                    onClick={e => { e.stopPropagation(); removeStop(idx); }}
                  >
                    <Fi name="cross-small" style={{ fontSize: 13 }} />
                  </button>
                )}
              </div>
            ))}
            {value.stops.length < 5 && (
              <button type="button" className="dt-stop-add" onClick={addStop}>
                <Fi name="plus" style={{ fontSize: 12 }} /> Add a color
              </button>
            )}
          </div>

          <DtSlider
            label="Color position"
            value={value.stops[safeStopIdx]?.pos ?? 0}
            min={0}
            max={100}
            display={`${value.stops[safeStopIdx]?.pos ?? 0}%`}
            onChange={posPct => {
              const next = value.stops.map((s, i) => (i === safeStopIdx ? { ...s, pos: posPct } : s));
              onChange({ ...value, stops: next });
            }}
          />

          <div className="dt-seg dt-seg-full">
            <button
              type="button"
              className={value.direction === 'linear' ? 'active' : ''}
              onClick={() => onChange({ ...value, direction: 'linear' })}
            >
              Straight
            </button>
            <button
              type="button"
              className={value.direction === 'radial' ? 'active' : ''}
              onClick={() => onChange({ ...value, direction: 'radial' })}
            >
              Round
            </button>
          </div>

          {value.direction === 'linear' && (
            <DtSlider
              label="Angle"
              value={value.angle}
              min={0}
              max={360}
              display={`${value.angle}°`}
              onChange={angle => onChange({ ...value, angle })}
            />
          )}
        </div>
      )}

      <div
        ref={svRef}
        className="dt-sv-square"
        style={{ backgroundColor: `hsl(${hsv[0]}, 100%, 50%)` }}
        onPointerDown={startSvDrag}
        onPointerMove={e => { if (e.buttons === 1) handleSvPointer(e); }}
      >
        <div className="dt-sv-white" />
        <div className="dt-sv-black" />
        <span
          className="dt-sv-thumb"
          style={{
            left: `${hsv[1] * 100}%`,
            top: `${(1 - hsv[2]) * 100}%`,
            backgroundColor: currentHex,
          }}
        />
      </div>

      <input
        type="range"
        className="dt-hue-slider"
        min={0}
        max={360}
        value={Math.round(hsv[0])}
        onChange={e => {
          const nh = Number(e.target.value);
          setHsv([nh, hsv[1], hsv[2]]);
          setColorHex(hsvToHex(nh, hsv[1], hsv[2]));
        }}
      />

      {allowAlpha && (
        <DtSlider
          label="Opacity"
          value={Math.round(value.alpha * 100)}
          min={0}
          max={100}
          display={`${Math.round(value.alpha * 100)}%`}
          onChange={v => onChange({ ...value, alpha: v / 100 })}
        />
      )}

      <div className="dt-hex-row">
        <span className="dt-hex-preview" style={{ background: currentHex }} />
        <input
          type="text"
          className="dt-input dt-hex-input"
          value={currentHex.toUpperCase()}
          onChange={e => {
            const raw = e.target.value.trim();
            if (/^#?[0-9a-fA-F]{6}$/.test(raw)) {
              setColorHex(raw.startsWith('#') ? raw : `#${raw}`);
            }
          }}
          maxLength={7}
          placeholder="#5865F2"
        />
      </div>

      <div className="dt-swatch-grid">
        {COLOR_SWATCHES.map(hex => (
          <button
            key={hex}
            type="button"
            className={`dt-swatch-btn${currentHex.toLowerCase() === hex ? ' active' : ''}`}
            style={{ backgroundColor: hex }}
            title={hex.toUpperCase()}
            onClick={() => setColorHex(hex)}
          />
        ))}
      </div>
    </div>
  ) : null;

  return (
    <div className="dt-picker-wrap">
      <button
        ref={triggerRef}
        type="button"
        className={`dt-picker-trigger${open ? ' open' : ''}`}
        onClick={() => setOpen(v => !v)}
      >
        <span className="dt-picker-swatch" style={{ background: fillToCss(value) }} />
        <span className="dt-picker-label">{label}</span>
        <span className="dt-picker-meta">{displayMeta}</span>
        <Fi name="angle-small-down" style={{ fontSize: 15, opacity: 0.7, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.16s ease' }} />
      </button>
      {popover && typeof document !== 'undefined' && createPortal(popover, document.body)}
    </div>
  );
}
