import React, { useMemo, useState } from 'react';
import { Fi } from '../Icons';
import { addToast } from '../ToastSystem';
import { useT } from '../../lib/i18n';

const DISCORD_EPOCH = 1420070400000n;

function extractId(raw: string): string {
  const s = raw.trim();
  const msgMatch = s.match(/\/(\d{15,22})(?:\D*)$/);
  if (msgMatch) return msgMatch[1];
  const anyMatch = s.match(/(\d{15,22})/);
  return anyMatch ? anyMatch[1] : '';
}

function decodeSnowflake(raw: string) {
  const idStr = extractId(raw);
  if (!idStr) return null;
  try {
    const id = BigInt(idStr);
    if (id < 4194304n) return null;
    const ms = (id >> 22n) + DISCORD_EPOCH;
    const workerId = (id & 0x3E0000n) >> 17n;
    const processId = (id & 0x1F000n) >> 12n;
    const increment = id & 0xFFFn;
    const bin = id.toString(2).padStart(64, '0');
    const date = new Date(Number(ms));
    if (Number.isNaN(date.getTime())) return null;
    return {
      id: idStr,
      ms: Number(ms),
      unix: Math.floor(Number(ms) / 1000),
      date,
      workerId: Number(workerId),
      processId: Number(processId),
      increment: Number(increment),
      binTs: bin.slice(0, 42),
      binWorker: bin.slice(42, 47),
      binProc: bin.slice(47, 52),
      binInc: bin.slice(52, 64),
    };
  } catch {
    return null;
  }
}

function toDatetimeLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export default function SnowflakeTool() {
  const { lang } = useT();
  const [input, setInput] = useState('175928847299117063');
  const [dateInput, setDateInput] = useState(() => toDatetimeLocal(new Date()));

  const decoded = useMemo(() => decodeSnowflake(input), [input]);

  const generatedId = useMemo(() => {
    const ms = Date.parse(dateInput);
    if (!Number.isFinite(ms) || ms < Number(DISCORD_EPOCH)) return null;
    try {
      return ((BigInt(Math.floor(ms)) - DISCORD_EPOCH) << 22n).toString();
    } catch {
      return null;
    }
  }, [dateInput]);

  const copy = (val: string) => {
    navigator.clipboard.writeText(val);
    addToast(`Copied: ${val}`, 'ok');
  };

  const L = lang === 'es'
    ? {
        title: 'Decodificador de Snowflake (IDs de Discord)',
        desc: 'Cada ID de Discord guarda la fecha exacta en la que se creó. Pega una ID, mención o link de mensaje para ver sus detalles, o convierte una fecha en ID.',
        sec1: 'ID a fecha',
        idLabel: 'Discord ID (mención o URL de mensaje)',
        sec2: 'Fecha a ID',
        dateLabel: 'Fecha y hora (tu zona horaria)',
        genLabel: 'Primera ID en ese momento',
        invalid: 'Ingresa una ID de Discord válida (15-22 dígitos).',
      }
    : lang === 'pt'
      ? {
          title: 'Decodificador Snowflake (IDs do Discord)',
          desc: 'Cada ID do Discord guarda o momento exato de criação. Cole um ID, menção ou link de mensagem, ou converta uma data em ID.',
          sec1: 'ID para data',
          idLabel: 'Discord ID (menção ou URL da mensagem)',
          sec2: 'Data para ID',
          dateLabel: 'Data e hora (seu fuso horário)',
          genLabel: 'Primeiro ID nesse momento',
          invalid: 'Digite um ID do Discord válido (15-22 dígitos).',
        }
      : {
          title: 'Discord Snowflake Decoder',
          desc: 'Every Discord ID stores the exact moment it was created. Paste an ID, mention, or message link to decode it, or convert any date into a Snowflake ID.',
          sec1: 'ID to date',
          idLabel: 'Discord ID (mention or message link)',
          sec2: 'Date to ID',
          dateLabel: 'Date and time (your timezone)',
          genLabel: 'First ID at that time',
          invalid: 'Enter a valid Discord Snowflake ID (15-22 digits).',
        };

  return (
    <div className="tool-panel">
      <div className="tool-head">
        <h2>{L.title}</h2>
        <p>{L.desc}</p>
      </div>

      <div className="tool-card">
        <div className="tool-row-between">
          <span className="tool-label" style={{ marginBottom: 0 }}>{L.sec1}</span>
          <div className="tool-chip-row" style={{ margin: 0 }}>
            <button type="button" className="tool-chip" onClick={() => setInput('175928847299117063')}>Discord Example</button>
            <button type="button" className="tool-chip" onClick={() => setInput('293504726505357312')}>User ID</button>
            <button type="button" className="tool-chip" onClick={() => setInput(((BigInt(Date.now()) - DISCORD_EPOCH) << 22n).toString())}>Now</button>
          </div>
        </div>
        <div className="field">
          <label>{L.idLabel}</label>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="175928847299117063" />
        </div>

        {decoded ? (
          <div className="sf-grid">
            <div className="sf-stat">
              <span>Created (Local)</span>
              <strong>{decoded.date.toLocaleString(lang === 'es' ? 'es' : lang === 'pt' ? 'pt-BR' : 'en-US')}</strong>
            </div>
            <div className="sf-stat">
              <span>Created (UTC)</span>
              <strong>{decoded.date.toISOString()}</strong>
            </div>
            <div className="sf-stat">
              <span>Unix timestamp</span>
              <button type="button" className="sf-copy" onClick={() => copy(String(decoded.unix))}>
                <code>{decoded.unix}</code> <Fi name="copy" style={{ fontSize: 12 }} />
              </button>
            </div>
            <div className="sf-stat">
              <span>Discord timestamp</span>
              <button type="button" className="sf-copy" onClick={() => copy(`<t:${decoded.unix}:F>`)}>
                <code>{`<t:${decoded.unix}:F>`}</code> <Fi name="copy" style={{ fontSize: 12 }} />
              </button>
            </div>
            <div className="sf-stat">
              <span>Worker ID (5 bits)</span>
              <strong>{decoded.workerId}</strong>
            </div>
            <div className="sf-stat">
              <span>Process ID (5 bits)</span>
              <strong>{decoded.processId}</strong>
            </div>
            <div className="sf-stat">
              <span>Increment (12 bits)</span>
              <strong>{decoded.increment}</strong>
            </div>
            <div className="sf-stat sf-wide">
              <span>Binary (64 bits)</span>
              <div className="sf-bar" aria-hidden="true">
                <i className="b-ts" style={{ flex: 42 }} />
                <i className="b-wk" style={{ flex: 5 }} />
                <i className="b-pr" style={{ flex: 5 }} />
                <i className="b-in" style={{ flex: 12 }} />
              </div>
              <div className="sf-bin">
                <span className="b-ts" title="Timestamp (42 bits)">{decoded.binTs}</span>
                <span className="b-wk" title="Worker (5 bits)">{decoded.binWorker}</span>
                <span className="b-pr" title="Process (5 bits)">{decoded.binProc}</span>
                <span className="b-in" title="Increment (12 bits)">{decoded.binInc}</span>
              </div>
              <div className="sf-legend">
                <span><i className="b-ts" /> Timestamp</span>
                <span><i className="b-wk" /> Worker</span>
                <span><i className="b-pr" /> Process</span>
                <span><i className="b-in" /> Increment</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="tool-hint" style={{ color: '#f38588' }}>{L.invalid}</div>
        )}
      </div>

      <div className="tool-card">
        <span className="tool-label">{L.sec2}</span>
        <div className="tool-grid-2">
          <div className="field">
            <label>{L.dateLabel}</label>
            <input type="datetime-local" step="1" value={dateInput} onChange={e => setDateInput(e.target.value)} />
          </div>
          <div className="field">
            <label>{L.genLabel}</label>
            {generatedId ? (
              <button type="button" className="btn-secondary" style={{ height: 36, justifyContent: 'space-between' }} onClick={() => copy(generatedId)}>
                <code style={{ fontFamily: 'monospace' }}>{generatedId}</code>
                <Fi name="copy" style={{ fontSize: 13 }} />
              </button>
            ) : (
              <div className="tool-hint">Invalid date</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
