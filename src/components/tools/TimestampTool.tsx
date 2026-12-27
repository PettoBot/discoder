import React, { useMemo, useState } from 'react';
import { Fi } from '../Icons';
import { addToast } from '../ToastSystem';
import { useT } from '../../lib/i18n';
import UiSelect from '../UiSelect';

function getTimezones(): string[] {
  try {
    const supported = (Intl as any).supportedValuesOf?.('timeZone');
    if (Array.isArray(supported) && supported.length > 0) return supported;
  } catch { /* fallback below */ }
  return [
    'UTC', 'America/Bogota', 'America/Mexico_City', 'America/Argentina/Buenos_Aires',
    'America/New_York', 'America/Los_Angeles', 'America/Sao_Paulo',
    'Europe/Madrid', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo',
  ];
}

function toLocalParts(unix: number): { date: string; time: string } {
  const d = new Date(unix * 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`,
  };
}

function relativeLabel(unix: number, lang: string): string {
  const diff = Date.now() - unix * 1000;
  const abs = Math.abs(diff);
  const past = diff >= 0;
  const rtf = new Intl.RelativeTimeFormat(lang === 'es' ? 'es' : lang === 'pt' ? 'pt-BR' : 'en', { numeric: 'auto' });
  const sign = past ? -1 : 1;
  if (abs < 60_000) return rtf.format(sign * Math.round(abs / 1000), 'second');
  if (abs < 3_600_000) return rtf.format(sign * Math.round(abs / 60_000), 'minute');
  if (abs < 86_400_000) return rtf.format(sign * Math.round(abs / 3_600_000), 'hour');
  if (abs < 2_592_000_000) return rtf.format(sign * Math.round(abs / 86_400_000), 'day');
  if (abs < 31_536_000_000) return rtf.format(sign * Math.round(abs / 2_592_000_000), 'month');
  return rtf.format(sign * Math.round(abs / 31_536_000_000), 'year');
}

function offsetMinutesForZone(utcMs: number, timeZone: string): number {
  const d = new Date(utcMs);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  }).formatToParts(d);
  const map: Record<string, number> = {};
  parts.forEach(p => { if (p.type !== 'literal') map[p.type] = Number(p.value); });
  const asUtc = Date.UTC(map.year, map.month - 1, map.day, map.hour === 24 ? 0 : map.hour, map.minute, map.second);
  return Math.round((asUtc - utcMs) / 60_000);
}

function parseInTimezone(dateStr: string, timeStr: string, timeZone: string): number | null {
  const dm = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const tm = timeStr.match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!dm || !tm) return null;
  const guessUtc = Date.UTC(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(tm[1]), Number(tm[2]), Number(tm[3] ?? '0'));
  try {
    const off = offsetMinutesForZone(guessUtc, timeZone);
    return Math.floor((guessUtc - off * 60_000) / 1000);
  } catch {
    return Math.floor(guessUtc / 1000);
  }
}

export default function TimestampTool() {
  const { lang } = useT();
  const timezones = useMemo(() => getTimezones(), []);
  const localTz = useMemo(() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
  }, []);

  const initialUnix = Math.floor(Date.now() / 1000);
  const init = toLocalParts(initialUnix);

  const [unix, setUnix] = useState(initialUnix);
  const [date, setDate] = useState(init.date);
  const [time, setTime] = useState(init.time);
  const [tz, setTz] = useState(localTz);
  const [tzQuery, setTzQuery] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const locale = lang === 'es' ? 'es' : lang === 'pt' ? 'pt-BR' : 'en-US';

  const L = lang === 'es'
    ? {
        title: 'Generador de Timestamps de Discord',
        desc: 'Elige una fecha y hora para obtener un timestamp que cada usuario verá en su propia zona horaria.',
        date: 'Fecha', time: 'Hora', timezone: 'Zona horaria', unix: 'Unix timestamp',
        now: 'Poner ahora', searchTz: 'Buscar zona horaria...', copied: 'Copiado',
        colFmt: 'Formato', colEx: 'Resultado', colSyn: 'Sintaxis',
      }
    : lang === 'pt'
      ? {
          title: 'Gerador de Timestamps do Discord',
          desc: 'Escolha uma data e hora para gerar um timestamp exibido no fuso horário de cada pessoa.',
          date: 'Data', time: 'Hora', timezone: 'Fuso horário', unix: 'Unix timestamp',
          now: 'Usar agora', searchTz: 'Buscar fuso horário...', copied: 'Copiado',
          colFmt: 'Formato', colEx: 'Resultado', colSyn: 'Sintaxe',
        }
      : {
          title: 'Discord Timestamp Generator',
          desc: 'Pick a date and time to get a Discord timestamp that adapts automatically to every user timezone.',
          date: 'Date', time: 'Time', timezone: 'Timezone', unix: 'Unix timestamp',
          now: 'Set to now', searchTz: 'Filter timezone...', copied: 'Copied',
          colFmt: 'Format', colEx: 'Example result', colSyn: 'Chat syntax',
        };

  const applyDateTime = (d: string, t: string, z: string) => {
    setDate(d);
    setTime(t);
    setTz(z);
    const parsed = parseInTimezone(d, t, z);
    if (parsed != null && Number.isFinite(parsed)) setUnix(parsed);
  };

  const handleUnixInput = (val: string) => {
    const n = Number(val.trim());
    if (Number.isFinite(n)) {
      const clamped = Math.floor(n);
      setUnix(clamped);
      const parts = toLocalParts(clamped);
      setDate(parts.date);
      setTime(parts.time);
    }
  };

  const setNow = () => {
    const u = Math.floor(Date.now() / 1000);
    const p = toLocalParts(u);
    setUnix(u);
    setDate(p.date);
    setTime(p.time);
  };

  const filteredZones = useMemo(() => {
    const q = tzQuery.trim().toLowerCase();
    if (!q) return timezones;
    return timezones.filter(z => z.toLowerCase().includes(q));
  }, [timezones, tzQuery]);

  const dObj = new Date(unix * 1000);
  const rows: Array<{ label: string; group: string; example: string; code: string }> = [
    { label: 'Short date', group: 'Date', example: dObj.toLocaleDateString(locale), code: `<t:${unix}:d>` },
    { label: 'Long date', group: 'Date', example: dObj.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }), code: `<t:${unix}:D>` },
    { label: 'Short time', group: 'Time', example: dObj.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' }), code: `<t:${unix}:t>` },
    { label: 'Long time', group: 'Time', example: dObj.toLocaleTimeString(locale), code: `<t:${unix}:T>` },
    { label: 'Short date and time', group: 'Date and time', example: dObj.toLocaleString(locale, { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }), code: `<t:${unix}:f>` },
    { label: 'Long date and time', group: 'Date and time', example: dObj.toLocaleString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }), code: `<t:${unix}:F>` },
    { label: 'Numeric date and time', group: 'Date and time', example: `${dObj.toLocaleDateString(locale)} ${dObj.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`, code: `<t:${unix}:s>` },
    { label: 'Numeric date and time with seconds', group: 'Date and time', example: `${dObj.toLocaleDateString(locale)} ${dObj.toLocaleTimeString(locale)}`, code: `<t:${unix}:S>` },
    { label: 'Relative time', group: 'Relative', example: relativeLabel(unix, lang), code: `<t:${unix}:R>` },
    { label: 'Unix timestamp', group: 'Seconds since 1970', example: String(unix), code: String(unix) },
  ];

  const copy = (txt: string) => {
    navigator.clipboard.writeText(txt);
    setCopiedCode(txt);
    addToast(`${L.copied}: ${txt}`, 'ok');
    setTimeout(() => setCopiedCode(c => (c === txt ? null : c)), 1400);
  };

  return (
    <div className="tool-panel">
      <div className="tool-head">
        <h2>{L.title}</h2>
        <p>{L.desc}</p>
      </div>

      <div className="tool-chip-row">
        <span className="tool-chip-label">Quick jump:</span>
        <button type="button" className="tool-chip" onClick={() => setNow()}>Now</button>
        <button type="button" className="tool-chip" onClick={() => handleUnixInput(String(unix + 3600))}>+1 hour</button>
        <button type="button" className="tool-chip" onClick={() => handleUnixInput(String(unix + 86400))}>+1 day</button>
        <button type="button" className="tool-chip" onClick={() => handleUnixInput(String(unix + 604800))}>+1 week</button>
        <button type="button" className="tool-chip" onClick={() => handleUnixInput(String(unix + 2592000))}>+30 days</button>
      </div>

      <div className="tool-card">
        <div className="tool-grid-4">
          <div className="field">
            <label>{L.date}</label>
            <input type="date" value={date} onChange={e => applyDateTime(e.target.value, time, tz)} />
          </div>
          <div className="field">
            <label>{L.time}</label>
            <input type="time" step="1" value={time} onChange={e => applyDateTime(date, e.target.value, tz)} />
          </div>
          <div className="field">
            <label>{L.unix}</label>
            <input type="number" value={unix} onChange={e => handleUnixInput(e.target.value)} style={{ width: '100%' }} />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn-secondary" style={{ height: 36 }} onClick={setNow}>
              <Fi name="clock" style={{ fontSize: 13 }} /> {L.now}
            </button>
          </div>
        </div>

        <div className="tool-grid-2">
          <div className="field">
            <label>{L.timezone}</label>
            <input
              type="text"
              value={tzQuery}
              placeholder={L.searchTz}
              onChange={e => setTzQuery(e.target.value)}
            />
          </div>
          <div className="field">
            <label>&nbsp;</label>
            <UiSelect
              value={tz}
              searchable
              searchPlaceholder="Filter timezone..."
              options={(!filteredZones.includes(tz) ? [tz, ...filteredZones.slice(0, 120)] : filteredZones.slice(0, 120)).map(z => ({ value: z, label: z }))}
              onChange={v => applyDateTime(date, time, v)}
            />
          </div>
        </div>
      </div>

      <div className="tool-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="ts-table">
          <div className="ts-row ts-head">
            <span>{L.colFmt}</span>
            <span>{L.colEx}</span>
            <span>{L.colSyn}</span>
          </div>
          {rows.map(r => (
            <div key={r.code} className="ts-row">
              <div className="ts-fmt">
                <strong>{r.label}</strong>
                <span>{r.group}</span>
              </div>
              <div className="ts-ex">{r.example}</div>
              <button type="button" className={`ts-copy${copiedCode === r.code ? ' is-copied' : ''}`} onClick={() => copy(r.code)} title={`Copy ${r.code}`}>
                <code>{r.code}</code>
                <Fi name={copiedCode === r.code ? 'check' : 'copy'} style={{ fontSize: 12 }} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
