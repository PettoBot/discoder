import React, { useMemo, useRef, useState } from 'react';
import { DiscordAvatar, Fi } from '../Icons';
import { addToast } from '../ToastSystem';
import { useT } from '../../lib/i18n';

type PreviewTheme = 'light' | 'ash' | 'dark' | 'onyx';

interface CharStyle {
  fg?: number;
  bg?: number;
  bold?: boolean;
  dim?: boolean;
  ul?: boolean;
}

interface StyleRun extends CharStyle {
  text: string;
}

const ESC = String.fromCharCode(0x1b);

const FG_COLORS = [
  { code: 30, name: 'Gray', hex: '#4f545c' },
  { code: 31, name: 'Red', hex: '#dc322f' },
  { code: 32, name: 'Green', hex: '#859900' },
  { code: 33, name: 'Yellow', hex: '#b58900' },
  { code: 34, name: 'Blue', hex: '#268bd2' },
  { code: 35, name: 'Pink', hex: '#d33682' },
  { code: 36, name: 'Cyan', hex: '#2aa198' },
  { code: 37, name: 'White', hex: '#dcddde' },
];

const BG_COLORS = [
  { code: 40, name: 'Firefly', hex: '#002b36' },
  { code: 41, name: 'Orange', hex: '#cb4b16' },
  { code: 42, name: 'Marble', hex: '#586e75' },
  { code: 43, name: 'Greyish', hex: '#657b83' },
  { code: 44, name: 'Slate', hex: '#839496' },
  { code: 45, name: 'Indigo', hex: '#6c71c4' },
  { code: 46, name: 'Light Gray', hex: '#93a1a1' },
  { code: 47, name: 'Cream', hex: '#fdf6e3' },
];

const THEMES: Record<PreviewTheme, { label: string; bg: string; box: string; text: string; border: string }> = {
  light: { label: 'Light', bg: '#f2f3f5', box: '#e3e5e8', text: '#2e3338', border: '#d4d7dc' },
  ash:   { label: 'Ash',   bg: '#313338', box: '#232428', text: '#dbdee1', border: '#3f4147' },
  dark:  { label: 'Dark',  bg: '#202225', box: '#141518', text: '#dbdee1', border: '#2e3035' },
  onyx:  { label: 'Onyx',  bg: '#0c0d0f', box: '#111214', text: '#e3e5e8', border: '#222428' },
};

const FG_MAP = Object.fromEntries(FG_COLORS.map(c => [c.code, c.hex]));
const BG_MAP = Object.fromEntries(BG_COLORS.map(c => [c.code, c.hex]));

function sameStyle(a: CharStyle, b: CharStyle): boolean {
  return a.fg === b.fg && a.bg === b.bg && Boolean(a.bold) === Boolean(b.bold) && Boolean(a.dim) === Boolean(b.dim) && Boolean(a.ul) === Boolean(b.ul);
}

function hasAnyStyle(s: CharStyle): boolean {
  return Boolean(s.fg || s.bg || s.bold || s.dim || s.ul);
}

function buildRuns(text: string, styles: CharStyle[]): StyleRun[] {
  const runs: StyleRun[] = [];
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const st = styles[i] ?? {};
    const prev = runs[runs.length - 1];
    if (prev && sameStyle(prev, st)) {
      prev.text += ch;
    } else {
      runs.push({ text: ch, ...st });
    }
  }
  return runs;
}

/** Generates the exact Discord ANSI payload using real U+001B escape bytes. */
function runsToAnsiBlock(runs: StyleRun[]): string {
  const parts: string[] = [];
  for (const r of runs) {
    const codes: number[] = [];
    if (r.bold) codes.push(1);
    else if (r.dim) codes.push(2);
    if (r.ul) codes.push(4);
    if (r.fg) codes.push(r.fg);
    if (r.bg) codes.push(r.bg);
    // Match message.style / Rebane2001 convention: prefix plain colored runs with 2;
    if (codes.length > 0 && !r.bold && !r.dim && !r.ul) {
      codes.unshift(2);
    }
    if (codes.length > 0) {
      parts.push(`${ESC}[${codes.join(';')}m${r.text}${ESC}[0m`);
    } else {
      parts.push(r.text);
    }
  }
  return `\`\`\`ansi\n${parts.join('')}\n\`\`\``;
}

/** Readable representation for displaying safely in DOM without losing ESC visually. */
function formatReadableAnsi(raw: string): string {
  return raw.replaceAll(ESC, '\\u001b');
}

function parseAnsiInput(raw: string): { text: string; styles: CharStyle[] } {
  const cleaned = raw.replace(/^```ansi\s*\n?/i, '').replace(/\n?```\s*$/, '');
  const re = new RegExp(`(?:${ESC}|\\\\u001b|\\\\x1b)\\[([0-9;]*)m`, 'g');
  let cur: CharStyle = {};
  let text = '';
  const styles: CharStyle[] = [];
  let last = 0;
  let m: RegExpExecArray | null;

  const pushChunk = (chunk: string) => {
    for (const ch of chunk) {
      text += ch;
      styles.push({ ...cur });
    }
  };

  while ((m = re.exec(cleaned)) !== null) {
    pushChunk(cleaned.slice(last, m.index));
    const codes = m[1] ? m[1].split(';').map(Number).filter(n => !Number.isNaN(n)) : [0];
    for (const c of codes) {
      if (c === 0) cur = {};
      else if (c === 1) cur = { ...cur, bold: true };
      else if (c === 2) cur = { ...cur, dim: true };
      else if (c === 4) cur = { ...cur, ul: true };
      else if (c >= 30 && c <= 37) cur = { ...cur, fg: c };
      else if (c >= 40 && c <= 47) cur = { ...cur, bg: c };
    }
    last = m.index + m[0].length;
  }
  pushChunk(cleaned.slice(last));
  return { text, styles };
}

function copyWithEscFallback(text: string): Promise<void> {
  // Prefer modern Clipboard API in secure contexts (localhost / HTTPS).
  if (typeof window !== 'undefined' && window.isSecureContext && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).catch(() => copyViaEvent(text));
  }
  return copyViaEvent(text);
}

/**
 * Writes raw bytes (including ASCII 0x1B ESC) straight to clipboardData via a copy event,
 * avoiding Chrome's <textarea> sanitization that strips control characters on HTTP LAN origins.
 */
function copyViaEvent(text: string): Promise<void> {
  return new Promise(resolve => {
    let handled = false;
    const onCopy = (e: ClipboardEvent) => {
      if (e.clipboardData) {
        e.clipboardData.setData('text/plain', text);
        e.preventDefault();
        handled = true;
      }
    };
    document.addEventListener('copy', onCopy);
    try {
      document.execCommand('copy');
    } catch {
      // ignore and fall through to contenteditable fallback
    }
    document.removeEventListener('copy', onCopy);

    if (!handled) {
      const div = document.createElement('div');
      div.contentEditable = 'true';
      div.style.position = 'fixed';
      div.style.opacity = '0';
      div.style.pointerEvents = 'none';
      div.textContent = text;
      document.body.appendChild(div);
      const range = document.createRange();
      range.selectNodeContents(div);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
      try {
        document.execCommand('copy');
      } catch {
        // ignore
      }
      sel?.removeAllRanges();
      div.remove();
    }
    resolve();
  });
}

const PRESETS: Array<{ id: string; label: string; raw: string }> = [
  { id: 'status', label: 'Status', raw: `${ESC}[1;32mONLINE${ESC}[0m   ${ESC}[2;37mAPI v10${ESC}[0m\n${ESC}[1;33mPING${ESC}[0m     42ms\n${ESC}[1;36mGUILDS${ESC}[0m   1,240` },
  { id: 'alert', label: 'Warning', raw: `${ESC}[1;43m${ESC}[1;30m WARNING ${ESC}[0m  ${ESC}[33mMaintenance starts in 10 minutes.${ESC}[0m\n${ESC}[2;37mExpected downtime: ~5 min.${ESC}[0m` },
  { id: 'error', label: 'Error', raw: `${ESC}[1;41m${ESC}[1;37m ERROR ${ESC}[0m  ${ESC}[31mMissing permissions in channel.${ESC}[0m\n${ESC}[4;34mCheck role settings${ESC}[0m` },
  { id: 'release', label: 'Release', raw: `${ESC}[1;45m${ESC}[1;37m v2.0 ${ESC}[0m  ${ESC}[1;37mDiscoder Update${ESC}[0m\n${ESC}[32m+${ESC}[0m New Utility Tools\n${ESC}[34m~${ESC}[0m Live colored ANSI editor` },
];

const INITIAL_TEXT = 'Highlight any words here and click a color or style to toggle it!';

export default function AnsiTool() {
  const { lang } = useT();
  const taRef = useRef<HTMLTextAreaElement>(null);
  const mirrorRef = useRef<HTMLPreElement>(null);
  const [theme, setTheme] = useState<PreviewTheme>('ash');
  const [text, setText] = useState<string>(INITIAL_TEXT);
  const [styles, setStyles] = useState<CharStyle[]>(() => {
    const arr: CharStyle[] = Array.from({ length: INITIAL_TEXT.length }, () => ({}));
    for (let i = 10; i < 19; i++) arr[i] = { fg: 36, bold: true };
    for (let i = 37; i < 42; i++) arr[i] = { fg: 32, bold: true };
    for (let i = 46; i < 51; i++) arr[i] = { fg: 33, ul: true };
    return arr;
  });
  const [selRange, setSelRange] = useState<{ start: number; end: number }>({ start: 0, end: 0 });
  const [copied, setCopied] = useState(false);

  const L = lang === 'es'
    ? {
        title: 'Generador de Texto de Color (ANSI)',
        desc: 'Edita con colores en vivo directo dentro del texto. Cada botón alterna limpio (sin apilarse al infinito) y el botón Copiar incluye los bytes ESC reales para Discord.',
        fg: 'Texto (30-37)',
        bg: 'Fondo (40-47)',
        presets: 'Plantillas rápidas',
        resetSel: 'Limpiar selección',
        resetAll: 'Limpiar todo',
        bold: 'Negrita',
        ul: 'Subrayado',
        dim: 'Tenue',
        editorLabel: 'Editor en vivo (selecciona texto para colorear)',
        previewLabel: 'Vista previa en Discord',
        outputLabel: 'Salida ANSI (usa el botón Copiar)',
        copyNote: 'Usa "Copiar bloque ANSI": seleccionar manualmente del cuadro quita el carácter invisible ESC (\\u001b). Se renderiza con color en Discord Desktop y Web.',
        copy: 'Copiar bloque ANSI',
        copied: 'Copiado con ESC',
      }
    : lang === 'pt'
      ? {
          title: 'Gerador de Texto Colorido (ANSI)',
          desc: 'Edite com cores ao vivo direto no texto. Cada botão alterna sem empilhar infinitamente e Copiar inclui os bytes ESC reais do Discord.',
          fg: 'Texto (30-37)',
          bg: 'Fundo (40-47)',
          presets: 'Modelos rápidos',
          resetSel: 'Limpar seleção',
          resetAll: 'Resetar tudo',
          bold: 'Negrito',
          ul: 'Sublinhado',
          dim: 'Esmaecido',
          editorLabel: 'Editor ao vivo (selecione para colorir)',
          previewLabel: 'Pré-visualização no Discord',
          outputLabel: 'Saída ANSI (use o botão Copiar)',
          copyNote: 'Use "Copiar bloco ANSI": selecionar manualmente remove o caractere invisível ESC (\\u001b). Cores funcionam no Discord Desktop e Web.',
          copy: 'Copiar bloco ANSI',
          copied: 'Copiado com ESC',
        }
      : {
          title: 'Colored Text Generator (ANSI)',
          desc: 'Color text live right inside the editor. Every style toggles cleanly (no infinite stacking) and Copy includes the real ESC bytes Discord requires.',
          fg: 'Text color (30-37)',
          bg: 'Background (40-47)',
          presets: 'Quick presets',
          resetSel: 'Clear selection',
          resetAll: 'Reset all',
          bold: 'Bold',
          ul: 'Underline',
          dim: 'Dim',
          editorLabel: 'Live editor (highlight words to style)',
          previewLabel: 'Discord Preview',
          outputLabel: 'ANSI Output (use Copy button)',
          copyNote: 'Always click "Copy ANSI Block": selecting manually strips the invisible ESC byte (\\u001b). Colors render on Discord Desktop and Web.',
          copy: 'Copy ANSI Block',
          copied: 'Copied with ESC',
        };

  const syncSelection = () => {
    const el = taRef.current;
    if (!el) return;
    setSelRange({ start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 });
  };

  const syncScroll = () => {
    if (taRef.current && mirrorRef.current) {
      mirrorRef.current.scrollTop = taRef.current.scrollTop;
      mirrorRef.current.scrollLeft = taRef.current.scrollLeft;
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const nextText = e.target.value;
    if (nextText.includes(ESC + '[') || nextText.includes('\\u001b[') || nextText.includes('```ansi')) {
      const parsed = parseAnsiInput(nextText);
      setText(parsed.text);
      setStyles(parsed.styles);
      return;
    }

    const oldText = text;
    let start = 0;
    while (start < oldText.length && start < nextText.length && oldText[start] === nextText[start]) {
      start++;
    }
    let oldEnd = oldText.length;
    let newEnd = nextText.length;
    while (oldEnd > start && newEnd > start && oldText[oldEnd - 1] === nextText[newEnd - 1]) {
      oldEnd--;
      newEnd--;
    }
    const insertedLen = newEnd - start;
    const inherit: CharStyle = start > 0 ? { ...(styles[start - 1] ?? {}) } : {};
    const inserted = Array.from({ length: insertedLen }, () => ({ ...inherit }));
    const nextStyles = [
      ...styles.slice(0, start),
      ...inserted,
      ...styles.slice(oldEnd),
    ];
    setText(nextText);
    setStyles(nextStyles);
    setSelRange({ start: e.target.selectionStart ?? 0, end: e.target.selectionEnd ?? 0 });
  };

  const activeSelectionStyle = useMemo<CharStyle>(() => {
    const hasSel = selRange.end > selRange.start;
    const from = hasSel ? selRange.start : 0;
    const to = hasSel ? selRange.end : text.length;
    if (to <= from) return {};
    const first = styles[from] ?? {};
    let allBold = Boolean(first.bold);
    let allDim = Boolean(first.dim);
    let allUl = Boolean(first.ul);
    let sameFg: number | undefined = first.fg;
    let sameBg: number | undefined = first.bg;
    for (let i = from + 1; i < to; i++) {
      const s = styles[i] ?? {};
      if (!s.bold) allBold = false;
      if (!s.dim) allDim = false;
      if (!s.ul) allUl = false;
      if (s.fg !== sameFg) sameFg = undefined;
      if (s.bg !== sameBg) sameBg = undefined;
    }
    return { fg: sameFg, bg: sameBg, bold: allBold, dim: allDim, ul: allUl };
  }, [styles, selRange, text.length]);

  const applyPatch = (patch: { fg?: number; bg?: number; toggle?: 'bold' | 'dim' | 'ul'; reset?: 'selection' | 'all' }) => {
    if (patch.reset === 'all') {
      setStyles(Array.from({ length: text.length }, () => ({})));
      return;
    }
    const el = taRef.current;
    const start = el ? (el.selectionStart ?? selRange.start) : selRange.start;
    const end = el ? (el.selectionEnd ?? selRange.end) : selRange.end;
    const hasSel = end > start;
    const from = hasSel ? start : 0;
    const to = hasSel ? end : text.length;
    if (to <= from) return;

    const next = styles.map(s => ({ ...s }));
    if (patch.reset === 'selection') {
      for (let i = from; i < to; i++) next[i] = {};
    } else if (patch.fg !== undefined) {
      const turnOff = activeSelectionStyle.fg === patch.fg;
      for (let i = from; i < to; i++) next[i] = { ...next[i], fg: turnOff ? undefined : patch.fg };
    } else if (patch.bg !== undefined) {
      const turnOff = activeSelectionStyle.bg === patch.bg;
      for (let i = from; i < to; i++) next[i] = { ...next[i], bg: turnOff ? undefined : patch.bg };
    } else if (patch.toggle) {
      const key = patch.toggle;
      const turnOff = Boolean(activeSelectionStyle[key]);
      for (let i = from; i < to; i++) next[i] = { ...next[i], [key]: turnOff ? undefined : true };
    }
    setStyles(next);
    if (el) {
      el.focus();
      el.setSelectionRange(start, end);
    }
  };

  const loadPreset = (raw: string) => {
    const parsed = parseAnsiInput(raw);
    setText(parsed.text);
    setStyles(parsed.styles);
    setSelRange({ start: 0, end: 0 });
  };

  const runs = useMemo(() => buildRuns(text, styles), [text, styles]);
  const rawOutput = useMemo(() => runsToAnsiBlock(runs), [runs]);
  const readableOutput = useMemo(() => formatReadableAnsi(rawOutput), [rawOutput]);
  const tStyle = THEMES[theme];
  const charCount = rawOutput.length;
  const overField = charCount > 1024;
  const overMsg = charCount > 2000;

  const handleCopy = () => {
    copyWithEscFallback(rawOutput).then(() => {
      setCopied(true);
      addToast(L.copied, 'ok');
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const renderStyledRuns = () => (
    runs.length === 0 ? ' ' : runs.map((r, i) => {
      if (!hasAnyStyle(r)) return <React.Fragment key={i}>{r.text}</React.Fragment>;
      return (
        <span
          key={i}
          style={{
            color: r.fg ? FG_MAP[r.fg] : undefined,
            backgroundColor: r.bg ? BG_MAP[r.bg] : undefined,
            borderRadius: r.bg ? 3 : undefined,
            fontWeight: r.bold ? 700 : undefined,
            opacity: r.dim ? 0.65 : undefined,
            textDecoration: r.ul ? 'underline' : undefined,
          }}
        >
          {r.text}
        </span>
      );
    })
  );

  const hasSelection = selRange.end > selRange.start;

  return (
    <div className="tool-panel">
      <div className="tool-head tool-row-between">
        <div>
          <h2>{L.title}</h2>
          <p>{L.desc}</p>
        </div>
        <div className="tool-seg">
          {(Object.keys(THEMES) as PreviewTheme[]).map(k => (
            <button key={k} type="button" className={theme === k ? 'active' : ''} onClick={() => setTheme(k)}>
              {THEMES[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="tool-chip-row">
        <span className="tool-chip-label">{L.presets}:</span>
        {PRESETS.map(p => (
          <button key={p.id} type="button" className="tool-chip" onClick={() => loadPreset(p.raw)}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="el-layout">
        <div className="tool-card">
          <div className="tool-grid-2">
            <div>
              <span className="tool-label">{L.fg}</span>
              <div className="ansi-swatches">
                {FG_COLORS.map(c => (
                  <button
                    key={c.code}
                    type="button"
                    className={`ansi-swatch${activeSelectionStyle.fg === c.code ? ' active' : ''}`}
                    title={`${c.name} (${c.code})`}
                    style={{ color: c.hex, background: '#1e1f22' }}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => applyPatch({ fg: c.code })}
                  >
                    Aa
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="tool-label">{L.bg}</span>
              <div className="ansi-swatches">
                {BG_COLORS.map(c => (
                  <button
                    key={c.code}
                    type="button"
                    className={`ansi-swatch${activeSelectionStyle.bg === c.code ? ' active' : ''}`}
                    title={`${c.name} (${c.code})`}
                    style={{ background: c.hex, color: c.code >= 46 ? '#1e1f22' : '#f2f3f5' }}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() => applyPatch({ bg: c.code })}
                  >
                    Aa
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="tool-format-row">
            <button
              type="button"
              className={`ansi-fmt-btn${activeSelectionStyle.bold ? ' active' : ''}`}
              style={{ fontWeight: 800 }}
              onMouseDown={e => e.preventDefault()}
              onClick={() => applyPatch({ toggle: 'bold' })}
            >
              B {L.bold}
            </button>
            <button
              type="button"
              className={`ansi-fmt-btn${activeSelectionStyle.ul ? ' active' : ''}`}
              style={{ textDecoration: 'underline' }}
              onMouseDown={e => e.preventDefault()}
              onClick={() => applyPatch({ toggle: 'ul' })}
            >
              U {L.ul}
            </button>
            <button
              type="button"
              className={`ansi-fmt-btn${activeSelectionStyle.dim ? ' active' : ''}`}
              style={{ opacity: activeSelectionStyle.dim ? 1 : 0.78 }}
              onMouseDown={e => e.preventDefault()}
              onClick={() => applyPatch({ toggle: 'dim' })}
            >
              {L.dim}
            </button>
            <div style={{ flex: 1 }} />
            <button
              type="button"
              className="btn-secondary"
              style={{ height: 32, padding: '0 10px', fontSize: 12 }}
              onMouseDown={e => e.preventDefault()}
              onClick={() => applyPatch({ reset: hasSelection ? 'selection' : 'all' })}
            >
              {hasSelection ? L.resetSel : L.resetAll}
            </button>
          </div>

          <div className="field">
            <label style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{L.editorLabel}</span>
              <span style={{ color: hasSelection ? '#60a5fa' : '#8b919c', textTransform: 'none', fontWeight: 600 }}>
                {hasSelection ? `${selRange.end - selRange.start} chars selected` : 'All text targeted'}
              </span>
            </label>
            {/* Synchronized live-colored backdrop + transparent native textarea */}
            <div className="ansi-stack" style={{ background: tStyle.box, borderColor: tStyle.border }}>
              <pre
                ref={mirrorRef}
                className="ansi-mirror"
                aria-hidden="true"
                style={{ color: tStyle.text }}
              >
                {renderStyledRuns()}{'\n'}
              </pre>
              <textarea
                ref={taRef}
                className="ansi-overlay-ta"
                value={text}
                onChange={handleTextChange}
                onSelect={syncSelection}
                onKeyUp={syncSelection}
                onMouseUp={syncSelection}
                onScroll={syncScroll}
                spellCheck={false}
                style={{ caretColor: theme === 'light' ? '#060607' : '#ffffff' }}
                placeholder="Type text or paste an ```ansi block..."
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="tool-card">
            <span className="tool-label">{L.previewLabel}</span>
            <div className="ansi-preview-shell" style={{ background: tStyle.bg, borderColor: tStyle.border }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <DiscordAvatar src={null} size={36} alt="Discoder" />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginBottom: 6 }}>
                    <strong style={{ color: theme === 'light' ? '#060607' : '#f2f3f5', fontSize: 14 }}>Discoder</strong>
                    <span style={{ fontSize: 10, background: '#5865f2', color: '#fff', borderRadius: 4, padding: '1px 5px', fontWeight: 700 }}>APP</span>
                  </div>
                  <pre className="ansi-live-pre" style={{ background: tStyle.box, color: tStyle.text, borderColor: tStyle.border }}>
                    {renderStyledRuns()}
                  </pre>
                </div>
              </div>
            </div>
          </div>

          <div className="tool-card">
            <div className="tool-row-between">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="tool-label" style={{ marginBottom: 0 }}>{L.outputLabel}</span>
                <span className={`tool-limit${overMsg ? ' err' : overField ? ' warn' : ''}`}>
                  {charCount} / 2000
                </span>
              </div>
              <button type="button" className="btn-success" style={{ height: 34, padding: '0 14px' }} onClick={handleCopy}>
                <Fi name={copied ? 'check' : 'copy'} style={{ fontSize: 13 }} /> {copied ? L.copied : L.copy}
              </button>
            </div>
            <pre className="tool-code" style={{ maxHeight: 150, userSelect: 'none' }}>{readableOutput}</pre>
            <span className="tool-hint" style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 6 }}>
              <Fi name="info" style={{ fontSize: 12, marginTop: 2, flexShrink: 0 }} />
              <span>{L.copyNote}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
