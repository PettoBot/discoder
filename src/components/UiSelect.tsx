import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Fi } from './Icons';

export interface UiSelectOption {
  value: string | number;
  label: string;
  hint?: string;
  disabled?: boolean;
}

export interface UiSelectProps {
  id?: string;
  value: string | number;
  options: UiSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  size?: 'sm' | 'md';
  searchable?: boolean;
  searchPlaceholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
}

export default function UiSelect({
  id,
  value,
  options,
  onChange,
  placeholder = 'Select...',
  className,
  style,
  size = 'md',
  searchable = false,
  searchPlaceholder = 'Search...',
  disabled = false,
  ariaLabel,
}: UiSelectProps) {
  const reactId = useId();
  const menuId = `${id || reactId}-listbox`;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [hiIdx, setHiIdx] = useState(-1);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number; maxHeight: number; up: boolean }>({
    top: 0,
    left: 0,
    width: 180,
    maxHeight: 260,
    up: false,
  });

  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const strVal = String(value);
  const selected = useMemo(
    () => options.find(o => String(o.value) === strVal),
    [options, strVal],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return options;
    return options.filter(o => o.label.toLowerCase().includes(q) || String(o.value).toLowerCase().includes(q));
  }, [options, query, searchable]);

  const activeOptId = open && hiIdx >= 0 && filtered[hiIdx] ? `${menuId}-opt-${hiIdx}` : undefined;

  const computePosition = () => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const spaceBelow = window.innerHeight - r.bottom - 10;
    const spaceAbove = r.top - 10;
    const preferred = Math.min(280, Math.max(120, filtered.length * 36 + (searchable ? 46 : 12)));
    const up = spaceBelow < 210 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(120, Math.min(280, up ? spaceAbove : spaceBelow));
    const width = Math.max(r.width, 130);
    const maxLeft = window.innerWidth - width - 8;
    const left = Math.max(8, Math.min(r.left, maxLeft));
    setCoords({
      top: up ? r.top - 6 : r.bottom + 6,
      left,
      width,
      maxHeight: Math.min(maxHeight, preferred + 20),
      up,
    });
  };

  useEffect(() => {
    if (!open) return;
    computePosition();
    const cur = filtered.findIndex(o => String(o.value) === strVal);
    setHiIdx(cur >= 0 ? cur : 0);
    if (searchable) {
      requestAnimationFrame(() => searchRef.current?.focus());
    }
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (btnRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onScroll = (e: Event) => {
      if (menuRef.current?.contains(e.target as Node)) return;
      computePosition();
    };
    const onResize = () => computePosition();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKey);
    };
  }, [open, searchable, filtered.length, strVal]);

  useEffect(() => {
    if (!open || hiIdx < 0) return;
    const row = listRef.current?.children[hiIdx] as HTMLElement | undefined;
    if (row) row.scrollIntoView({ block: 'nearest' });
  }, [hiIdx, open]);

  const choose = (opt: UiSelectOption) => {
    if (opt.disabled) return;
    if (String(opt.value) !== strVal) {
      onChange(String(opt.value));
    }
    setOpen(false);
    setQuery('');
    btnRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent, source: 'button' | 'search' | 'option', optIdx?: number) => {
    if (disabled) return;
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHiIdx(i => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHiIdx(i => Math.max(0, i - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setHiIdx(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setHiIdx(Math.max(0, filtered.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = source === 'option' && optIdx !== undefined ? filtered[optIdx] : filtered[hiIdx];
      if (target) choose(target);
    } else if (e.key === ' ' && source !== 'search') {
      e.preventDefault();
      const target = source === 'option' && optIdx !== undefined ? filtered[optIdx] : filtered[hiIdx];
      if (target) choose(target);
    }
  };

  const menu = open && typeof document !== 'undefined'
    ? createPortal(
      <div
        id={menuId}
        ref={menuRef}
        className={`ui-select-menu${coords.up ? ' up' : ''}`}
        role="listbox"
        aria-label={ariaLabel}
        style={{
          top: coords.top,
          left: coords.left,
          minWidth: coords.width,
          maxWidth: Math.min(window.innerWidth - 16, Math.max(coords.width, 320)),
          maxHeight: coords.maxHeight,
          transform: coords.up ? 'translateY(-100%)' : undefined,
        }}
      >
        {searchable && (
          <div className="ui-select-search-wrap">
            <input
              ref={searchRef}
              type="text"
              role="searchbox"
              className="ui-select-search"
              value={query}
              onChange={e => { setQuery(e.target.value); setHiIdx(0); }}
              onKeyDown={e => handleKeyDown(e, 'search')}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              aria-controls={menuId}
              aria-activedescendant={activeOptId}
            />
          </div>
        )}
        <div ref={listRef} className="ui-select-list">
          {filtered.length === 0 && (
            <div className="ui-select-empty">No matches</div>
          )}
          {filtered.map((opt, idx) => {
            const isSel = String(opt.value) === strVal;
            const isHi = idx === hiIdx;
            return (
              <button
                key={`${opt.value}-${idx}`}
                id={`${menuId}-opt-${idx}`}
                type="button"
                role="option"
                aria-selected={isSel}
                disabled={opt.disabled}
                className={`ui-select-opt${isSel ? ' selected' : ''}${isHi ? ' hi' : ''}`}
                onMouseEnter={() => setHiIdx(idx)}
                onFocus={() => setHiIdx(idx)}
                onKeyDown={e => handleKeyDown(e, 'option', idx)}
                onClick={() => choose(opt)}
              >
                <span className="ui-select-opt-label">
                  <span>{opt.label}</span>
                  {opt.hint && <small>{opt.hint}</small>}
                </span>
                {isSel && (
                  <span className="ui-select-check">
                    <Fi name="check" size={13} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>,
      document.body,
    )
    : null;

  return (
    <>
      <button
        ref={btnRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-activedescendant={!searchable ? activeOptId : undefined}
        aria-label={ariaLabel}
        disabled={disabled}
        className={`ui-select-btn${size === 'sm' ? ' sm' : ''}${open ? ' open' : ''}${className ? ` ${className}` : ''}`}
        style={style}
        onClick={() => { if (!disabled) { setQuery(''); setOpen(v => !v); } }}
        onKeyDown={e => handleKeyDown(e, 'button')}
      >
        <span className="ui-select-val">
          {selected ? selected.label : placeholder}
        </span>
        <span className="ui-select-chev">
          <Fi name="angle-small-down" size={14} />
        </span>
      </button>
      {menu}
    </>
  );
}
