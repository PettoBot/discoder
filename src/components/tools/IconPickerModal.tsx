import React, { useEffect, useMemo, useState } from 'react';
import { loadIconLibrary, type IconLibraryData } from '../../lib/iconLibrary';
import { Fi } from '../Icons';
import UiSelect from '../UiSelect';

interface Props {
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export default function IconPickerModal({ selectedId, onSelect, onClose }: Props) {
  const [lib, setLib] = useState<IconLibraryData | null>(null);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');

  useEffect(() => {
    loadIconLibrary().then(setLib);
  }, []);

  const filtered = useMemo(() => {
    if (!lib) return [];
    const q = query.trim().toLowerCase();
    return lib.icons.filter(ic => {
      if (cat !== 'All' && ic.c !== cat) return false;
      if (!q) return true;
      return ic.n.toLowerCase().includes(q) || ic.id.includes(q) || ic.c.toLowerCase().includes(q);
    }).slice(0, 260);
  }, [lib, query, cat]);

  return (
    <div className="dt-modal-backdrop" onClick={onClose}>
      <div className="dt-modal-card" onClick={e => e.stopPropagation()}>
        <div className="dt-modal-head">
          <h3>Choose an icon</h3>
          <button type="button" className="dt-icon-btn" onClick={onClose} aria-label="Close">
            <Fi name="cross-small" style={{ fontSize: 18 }} />
          </button>
        </div>
        <div className="dt-search-row">
          <div className="dt-search-wrap">
            <Fi name="search" style={{ fontSize: 14, opacity: 0.6 }} />
            <input
              type="text"
              className="dt-input"
              autoFocus
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={lib ? `Search ${lib.icons.length.toLocaleString()} icons` : 'Loading icons...'}
            />
          </div>
          <UiSelect
            className="dt-select"
            value={cat}
            options={(lib?.cats ?? ['All']).map(c => ({ value: c, label: c === 'All' ? 'All categories' : c }))}
            onChange={setCat}
          />
        </div>
        <div className="dt-modal-grid">
          {!lib && <div className="dt-empty-note">Loading icon library...</div>}
          {lib && filtered.map(ic => (
            <button
              key={ic.id}
              type="button"
              className={`dt-icon-cell${selectedId === ic.id ? ' active' : ''}`}
              title={`${ic.n} (${ic.c})`}
              onClick={() => { onSelect(ic.id); onClose(); }}
            >
              <svg viewBox={ic.v || '0 0 256 256'} preserveAspectRatio="xMidYMid meet" fill="currentColor" dangerouslySetInnerHTML={{ __html: ic.b }} />
            </button>
          ))}
          {lib && filtered.length === 0 && (
            <div className="dt-empty-note">No icons match "{query}".</div>
          )}
        </div>
      </div>
    </div>
  );
}
