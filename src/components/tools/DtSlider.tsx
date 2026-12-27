import React from 'react';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (val: number) => void;
}

/** Shared Discoder range slider with filled accent progress track. */
export default function DtSlider({ label, value, min, max, step = 1, display, onChange }: Props) {
  const pct = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;
  return (
    <div className="dt-slider-row">
      <div className="dt-slider-head">
        <span>{label}</span>
        <strong>{display}</strong>
      </div>
      <input
        type="range"
        className="dt-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{
          background: `linear-gradient(to right, var(--dt-accent) 0%, var(--dt-accent) ${pct}%, #3b394d ${pct}%, #3b394d 100%)`,
        }}
        onChange={e => onChange(Number(e.target.value))}
      />
    </div>
  );
}
