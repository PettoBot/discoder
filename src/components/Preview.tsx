import React, { createContext, useContext } from 'react';
import ReactDOM from 'react-dom';
import type { RootNode } from '../lib/types';
import { addToast } from './ToastSystem';
import { DiscordAvatar, Fi } from './Icons';
import { Twemoji, renderTwemoji } from '../lib/twemoji';
import { formatBytes, getAttachment } from '../lib/attachments';
import SmoothCollapse from './SmoothCollapse';

// ── Selection context ─────────────────────────────────────────────────────────

const Ctx = createContext<{ sel: string | null; pick: (id: string) => void }>({ sel: null, pick: () => {} });

// ── Discord Markdown renderer ─────────────────────────────────────────────────

const M_S  = { color: '#c9cdfb', background: 'rgba(88,101,242,.3)', borderRadius: 3, padding: '0 3px', cursor: 'default' } as const;
const ME_S = { color: '#f8a8c8', background: 'rgba(255,105,180,.18)', borderRadius: 3, padding: '0 3px', cursor: 'default' } as const;
const CO_S = { background: '#1e1f22', color: '#b9bec7', borderRadius: 3, padding: '0 5px', fontFamily: 'Consolas,"Courier New",monospace', fontSize: '0.875em' } as const;
const CB_S = { background: '#1e1f22', color: '#b9bec7', borderRadius: 4, padding: '10px 14px', fontFamily: 'Consolas,"Courier New",monospace', fontSize: 13, margin: '4px 0', whiteSpace: 'pre-wrap', wordBreak: 'break-word', display: 'block', overflowX: 'auto' } as const;
const ANSI_CB_S = { ...CB_S, background: '#111214', color: '#dcddde' } as const;

// ── ANSI color renderer ───────────────────────────────────────────────────────

const ANSI_FG: Record<number, string> = {
  30:'#4f545c', 31:'#dc322f', 32:'#859900', 33:'#b58900',
  34:'#268bd2', 35:'#d33682', 36:'#2aa198', 37:'#dcddde',
  90:'#4f545c', 91:'#ff7b72', 92:'#3fb950', 93:'#d29922',
  94:'#58a6ff', 95:'#bc8cff', 96:'#39c5cf', 97:'#ffffff',
};
const ANSI_BG: Record<number, string> = {
  40:'#002b36', 41:'#cb4b16', 42:'#586e75', 43:'#657b83',
  44:'#839496', 45:'#6c71c4', 46:'#93a1a1', 47:'#fdf6e3',
  100:'#002b36', 101:'#cb4b16', 102:'#586e75', 103:'#657b83',
  104:'#839496', 105:'#6c71c4', 106:'#93a1a1', 107:'#fdf6e3',
};
interface AnsiSt { fg:string|null; bg:string|null; bold:boolean; dim:boolean; ul:boolean }
function applyAnsiCodes(codes: number[], s: AnsiSt): AnsiSt {
  const n = { ...s };
  for (const c of codes) {
    if (c===0) { n.fg=null; n.bg=null; n.bold=false; n.dim=false; n.ul=false; }
    else if (c===1) n.bold=true;
    else if (c===2) n.dim=true;
    else if (c===4) n.ul=true;
    else if (ANSI_FG[c]!==undefined) n.fg=ANSI_FG[c];
    else if (ANSI_BG[c]!==undefined) n.bg=ANSI_BG[c];
  }
  return n;
}
function ansiToStyle(s: AnsiSt): React.CSSProperties {
  const st: React.CSSProperties = {};
  if (s.fg) st.color=s.fg;
  if (s.bg) st.backgroundColor=s.bg;
  if (s.bold) st.fontWeight='bold';
  if (s.dim) st.opacity=0.65;
  if (s.ul) st.textDecoration='underline';
  return st;
}
let _ak=0;
function renderAnsi(text: string): React.ReactNode {
  const out: React.ReactNode[] = [];
  let state: AnsiSt = { fg:null, bg:null, bold:false, dim:false, ul:false };
  // match actual ESC character OR the literal string  / \x1b that some generators paste
  const re = /(?:|\x1b|\\u001b|\\x1b)\[([0-9;]*)m/g;
  let last=0, m: RegExpExecArray|null;
  while ((m=re.exec(text))!==null) {
    if (m.index>last) {
      const st=ansiToStyle(state);
      out.push(<span key={_ak++} style={Object.keys(st).length?st:undefined}>{text.slice(last,m.index)}</span>);
    }
    state=applyAnsiCodes(m[1]?m[1].split(';').map(Number).filter(n=>!isNaN(n)):[0], state);
    last=m.index+m[0].length;
  }
  if (last<text.length) {
    const st=ansiToStyle(state);
    out.push(<span key={_ak++} style={Object.keys(st).length?st:undefined}>{text.slice(last)}</span>);
  }
  return <>{out}</>;
}
const EM_S  = { height: '1.3em', verticalAlign: 'text-bottom', display: 'inline-block' } as const;
const EMO_FONT = "'gg sans','Noto Sans','Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif";

// ── Unicode emoji shortcode map ───────────────────────────────────────────────
const EMOJIS: Record<string, string> = {
  // Emotions
  smile:'😄',grin:'😁',joy:'😂',rofl:'🤣',blush:'😊',wink:'😉',sweat_smile:'😅',
  heart_eyes:'😍',kissing_heart:'😘',yum:'😋',sunglasses:'😎',smirk:'😏',
  thinking:'🤔',nerd_face:'🤓',monocle:'🧐',flushed:'😳',unamused:'😒',
  sob:'😭',cry:'😢',angry:'😠',rage:'😡',skull:'💀',innocent:'😇',
  upside_down:'🙃',partying_face:'🥳',star_struck:'🤩',shushing_face:'🤫',
  zipper_mouth:'🤐',raised_eyebrow:'🤨',rolling_eyes:'🙄',pensive:'😔',
  confused:'😕',worried:'😟',fearful:'😨',scream:'😱',triumph:'😤',
  cold_sweat:'😰',hugs:'🤗',pleading_face:'🥺',melting_face:'🫠',
  // Hands
  thumbsup:'👍','+1':'👍',thumbsdown:'👎','-1':'👎',ok_hand:'👌',
  clap:'👏',raised_hands:'🙌',wave:'👋',v:'✌️',pray:'🙏',
  muscle:'💪',fist:'✊',handshake:'🤝',point_right:'👉',point_left:'👈',
  point_up:'☝️',point_down:'👇',crossed_fingers:'🤞',pinched_fingers:'🤌',
  // Hearts
  heart:'❤️',orange_heart:'🧡',yellow_heart:'💛',green_heart:'💚',
  blue_heart:'💙',purple_heart:'💜',black_heart:'🖤',broken_heart:'💔',
  sparkling_heart:'💖',two_hearts:'💕',revolving_hearts:'💞',heartpulse:'💗',
  heart_on_fire:'❤️‍🔥',mending_heart:'❤️‍🩹',
  // Nature / Weather
  sun:'☀️',sunny:'☀️',moon:'🌙',cloud:'☁️',rainbow:'🌈',
  snowflake:'❄️',lightning:'⚡',droplet:'💧',ocean:'🌊',fire:'🔥',
  // Animals
  cat:'🐱',dog:'🐶',fox_face:'🦊',wolf:'🐺',bear:'🐻',panda_face:'🐼',
  penguin:'🐧',bird:'🐦',frog:'🐸',snake:'🐍',dragon:'🐉',unicorn:'🦄',
  butterfly:'🦋',bee:'🐝',bug:'🐛',turtle:'🐢',octopus:'🐙',shark:'🦈',
  // Symbols & Objects
  star:'⭐',star2:'🌟',sparkles:'✨',dizzy:'💫',boom:'💥',tada:'🎉',
  balloon:'🎈',gift:'🎁',trophy:'🏆',crown:'👑',gem:'💎',
  moneybag:'💰',coin:'🪙',bell:'🔔',no_bell:'🔕',
  loudspeaker:'📢',mega:'📣',speech_balloon:'💬',thought_balloon:'💭',
  lock:'🔒',unlock:'🔓',key:'🔑',wrench:'🔧',gear:'⚙️',
  mag:'🔍',warning:'⚠️',no_entry:'⛔',x:'❌',
  white_check_mark:'✅',heavy_check_mark:'✔️',
  question:'❓',exclamation:'❗',information_source:'ℹ️',
  '100':'💯',infinity:'♾️',eyes:'👀',brain:'🧠',rocket:'🚀',airplane:'✈️',
  email:'📧',phone:'📱',computer:'💻',calendar:'📅',pencil:'✏️',
  link:'🔗',paperclip:'📎',scissors:'✂️',
  // Food
  pizza:'🍕',hamburger:'🍔',coffee:'☕',beer:'🍺',wine_glass:'🍷',
  // Spanish aliases (common in Spanish-speaking servers)
  campana:'🔔', fuego:'🔥', corazon:'❤️', estrella:'⭐',
  pulgar:'👍', celebracion:'🎉', corona:'👑', calavera:'💀',
  cohete:'🚀', avion:'✈️', llave:'🔑', engranaje:'⚙️',
  ojo:'👀', cerebro:'🧠', mariposa:'🦋', unicornio:'🦄',
};

// Module-level cache: emoji CDN URL per id+type → working URL or null (failed)
const _emojiCache = new Map<string, string | null>();

// Custom emoji from Discord CDN with fallback chain + session cache (no flicker on re-render)
function EmojiImg({ name, id, animated }: { name: string; id: string; animated?: boolean }) {
  const cacheKey = `${id}:${animated ? 'a' : 's'}`;
  const URLS = animated
    ? [
        `https://cdn.discordapp.com/emojis/${id}.gif?size=64&quality=lossless`,
        `https://cdn.discordapp.com/emojis/${id}.gif`,
        `https://cdn.discordapp.com/emojis/${id}.webp?animated=true&size=64`,
        `https://cdn.discordapp.com/emojis/${id}.png`,
      ]
    : [
        `https://cdn.discordapp.com/emojis/${id}.png`,
        `https://cdn.discordapp.com/emojis/${id}.webp`,
      ];

  // Lazy init from cache so re-mounts (e.g. on selection change) start at the known-good URL
  const [idx, setIdx] = React.useState<number>(() => {
    const cached = _emojiCache.get(cacheKey);
    if (cached === null) return URLS.length;        // previously failed → skip to fallback
    if (cached) {
      const i = URLS.indexOf(cached);
      return i >= 0 ? i : 0;                        // start from the URL that worked before
    }
    return 0;
  });

  if (idx >= URLS.length) {
    return <span style={{ background: '#2b2d31', borderRadius: 3, padding: '0 3px', fontSize: '0.85em', color: '#b5bac1' }}>:{name}:</span>;
  }
  return (
    <img
      key={cacheKey + idx}
      src={URLS[idx]}
      style={EM_S}
      alt={`:${name}:`}
      title={`:${name}: (${animated ? 'animado' : 'estático'})`}
      onLoad={() => { _emojiCache.set(cacheKey, URLS[idx]); }}
      onError={() => {
        const next = idx + 1;
        if (next >= URLS.length) _emojiCache.set(cacheKey, null);
        setIdx(next);
      }}
    />
  );
}

type IPat = { re: RegExp; fn: (full: string, g1: string, g2: string) => React.ReactNode; terminal?: boolean };

const TS_S = { background: 'rgba(88,101,242,.15)', color: '#c9cdfb', borderRadius: 3, padding: '1px 4px', cursor: 'default', fontSize: '.95em' } as const;

function fmtTimestamp(ts: string, fmt?: string): string {
  const d = new Date(Number(ts) * 1000);
  const diff = Date.now() - Number(ts) * 1000;
  const abs = Math.abs(diff); const past = diff > 0;
  const rel = () => {
    if (abs < 45000)      return past ? 'just now' : 'in a few seconds';
    if (abs < 2700000)    return past ? `${Math.round(abs/60000)} min ago` : `in ${Math.round(abs/60000)} min`;
    if (abs < 79200000)   return past ? `${Math.round(abs/3600000)} h ago` : `in ${Math.round(abs/3600000)} h`;
    if (abs < 2592000000) return past ? `${Math.round(abs/86400000)} days ago` : `in ${Math.round(abs/86400000)} days`;
    return past ? `${Math.round(abs/2592000000)} months ago` : `in ${Math.round(abs/2592000000)} months`;
  };
  switch (fmt) {
    case 't': return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    case 'T': return d.toLocaleTimeString('en-US');
    case 'd': return d.toLocaleDateString('en-US');
    case 'D': return d.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
    case 'f': return d.toLocaleString('en-US', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    case 'F': return d.toLocaleString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    case 'R': return rel();
    default:  return d.toLocaleString('en-US', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
}

function SpoilerSpan({ text }: { text: string }) {
  const [open, setOpen] = React.useState(false);
  return (
    <span
      onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
      title={open ? undefined : 'Click to reveal'}
      style={{
        background: open ? 'rgba(255,255,255,.1)' : '#1e1f22',
        color: open ? 'inherit' : 'transparent',
        borderRadius: 3, padding: '0 4px', cursor: 'pointer',
        userSelect: open ? 'text' : 'none',
      }}
    >
      {text}
    </span>
  );
}

const IPATS: IPat[] = [
  // escape character  \* \_ etc.  (always first so escaped chars bypass all patterns)
  { re: /\\([*_~|`\\>])/g,           fn: (_, c) => c, terminal: true },
  // bold+italic, bold, underline combos, underline, italic, strikethrough
  // processed BEFORE inline code so **`code`** renders as bold+code
  { re: /\*\*\*([^*\n]+)\*\*\*/g,    fn: (_, t) => <strong><em>{t}</em></strong> },
  { re: /\*\*([^*\n]+)\*\*/g,        fn: (_, t) => <strong>{t}</strong> },
  { re: /__\*\*\*([^*_\n]+)\*\*\*__/g, fn: (_, t) => <u><strong><em>{t}</em></strong></u>, terminal: true },
  { re: /__\*\*([^*_\n]+)\*\*__/g,   fn: (_, t) => <u><strong>{t}</strong></u>, terminal: true },
  { re: /__\*([^*_\n]+)\*__/g,       fn: (_, t) => <u><em>{t}</em></u>, terminal: true },
  { re: /__([^_\n]+)__/g,            fn: (_, t) => <u>{t}</u> },
  { re: /\*([^*\n]+)\*/g,            fn: (_, t) => <em>{t}</em> },
  { re: /_([^_\n]+)_/g,              fn: (_, t) => <em>{t}</em> },
  { re: /~~([^~\n]+)~~/g,            fn: (_, t) => <span style={{ textDecoration: 'line-through', opacity: .65 }}>{t}</span> },
  // inline code (terminal - after bold/italic so **`code`** nests correctly)
  { re: /`([^`\n]+)`/g,              fn: (_, c) => <code style={CO_S}>{c}</code>, terminal: true },
  // spoiler (click to reveal)
  { re: /\|\|([^|]+)\|\|/g,          fn: (_, t) => <SpoilerSpan text={t} />, terminal: true },
  // Discord timestamps  <t:unix>  <t:unix:R>
  { re: /<t:(\d+)(?::([tTdDfFR]))?>/g, fn: (_, ts, fmt) => <span style={{ ...TS_S, display: 'inline-flex', alignItems: 'center', gap: 3 }}><Fi name="clock" style={{ fontSize: 12 }} /> {fmtTimestamp(ts, fmt)}</span>, terminal: true },
  // slash command mentions  </cmd:id>  </cmd sub:id>
  { re: /<\/([^:>]+):(\d+)>/g,       fn: (_, name) => <span style={M_S}>/{name}</span>, terminal: true },
  // Discord CDN custom emojis  <a:name:id>  <:name:id>
  { re: /<a:([^:>]+):(\d+)>/g,       fn: (_, name, id) => <EmojiImg name={name} id={id} animated />, terminal: true },
  { re: /<:([^:>]+):(\d+)>/g,        fn: (_, name, id) => <EmojiImg name={name} id={id} />, terminal: true },
  // Unicode shortcodes  :bell:  :campana:  etc.
  { re: /:([a-zA-Z0-9_+\-]+):/g,     fn: (_, name) => {
      const emoji = EMOJIS[name.toLowerCase()];
      if (emoji) return <Twemoji emoji={emoji} />;
      return <span style={{ opacity: .55, fontSize: '.85em' }}>:{name}:</span>;
    }, terminal: true },
  // Discord snowflake mentions
  { re: /<@!?(\d+)>/g,               fn: () => <span style={M_S}>@usuario</span>, terminal: true },
  { re: /<#(\d+)>/g,                  fn: () => <span style={M_S}>#canal</span>, terminal: true },
  { re: /<@&(\d+)>/g,                 fn: () => <span style={M_S}>@rol</span>, terminal: true },
  { re: /<id:browse>/g,               fn: () => <span style={M_S}><i className="fi fi-sr-search" style={{fontSize:'0.8em',verticalAlign:'middle',marginRight:3}}/> Browse Channels</span>, terminal: true },
  { re: /<id:customize>/g,            fn: () => <span style={M_S}><i className="fi fi-sr-list" style={{fontSize:'0.8em',verticalAlign:'middle',marginRight:3}}/> Channels &amp; Roles</span>, terminal: true },
  { re: /<id:guide>/g,                fn: () => <span style={M_S}><i className="fi fi-sr-diploma" style={{fontSize:'0.8em',verticalAlign:'middle',marginRight:3}}/> Server Guide</span>, terminal: true },
  { re: /<id:linked-roles>/g,         fn: () => <span style={M_S}><i className="fi fi-sr-link" style={{fontSize:'0.8em',verticalAlign:'middle',marginRight:3}}/> Linked Roles</span>, terminal: true },
  // plain-text @everyone / @here
  { re: /@(everyone|here)\b/g,        fn: (_, w) => <span style={ME_S}>@{w}</span>, terminal: true },
  // plain-text @palabra → chip
  { re: /@([a-zA-Z0-9_.]{1,32})\b/g,  fn: (_, w) => <span style={M_S}>@{w}</span>, terminal: true },
  // masked links [text](url)
  { re: /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, fn: (_, label, url) => <a href={url} target="_blank" rel="noreferrer" style={{ color: '#00aafc', textDecoration: 'none' }} onClick={e => e.stopPropagation()}>{label}</a>, terminal: true },
  // bare links
  { re: /(https?:\/\/[^\s<>)"]+)/g,   fn: (_, u) => <a href={u} target="_blank" rel="noreferrer" style={{ color: '#00aafc', textDecoration: 'none' }} onClick={e => e.stopPropagation()}>{u}</a>, terminal: true },
];

let _k = 0;
function applyInline(text: string, pats: IPat[]): React.ReactNode[] {
  if (!text) return [];
  if (!pats.length) return [renderTwemoji(text)];
  const { re, fn, terminal } = pats[0];
  const rest = pats.slice(1);
  const fresh = new RegExp(re.source, 'g');
  const out: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = fresh.exec(text)) !== null) {
    if (m.index > last) out.push(...applyInline(text.slice(last, m.index), rest));
    // pass ALL captured groups to fn; for non-terminal, recurse the first group
    const g1 = terminal ? (m[1] ?? '') : (applyInline(m[1] ?? '', rest) as any);
    const g2 = m[2] ?? '';
    out.push(<React.Fragment key={_k++}>{fn(m[0], g1, g2)}</React.Fragment>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(...applyInline(text.slice(last), rest));
  return out;
}

function renderInline(text: string): React.ReactNode {
  return <>{applyInline(text, IPATS)}</>;
}

function renderMarkdown(raw: string): React.ReactNode {
  if (!raw) return <span style={{ color: '#5c5f66', fontStyle: 'italic' }}>Texto vacío</span>;
  const lines = raw.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    // fenced code block
    if (line.startsWith('```')) {
      const lang = line.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) { codeLines.push(lines[i]); i++; }
      const codeContent = codeLines.join('\n');
      if (lang === 'ansi') {
        blocks.push(<pre key={_k++} style={ANSI_CB_S}>{renderAnsi(codeContent)}</pre>);
      } else {
        blocks.push(<pre key={_k++} style={CB_S}>{codeContent}</pre>);
      }
      i++;
      continue;
    }

    // >>> multiline blockquote (Discord: rest of message is quoted)
    if (line.startsWith('>>> ')) {
      const quoteContent = [line.slice(4), ...lines.slice(i + 1)].join('\n');
      blocks.push(
        <div key={_k++} style={{ display: 'flex', gap: 0, margin: '4px 0' }}>
          <div style={{ width: 4, background: '#4e5058', borderRadius: 4, flexShrink: 0, marginRight: 12, minHeight: '1em' }} />
          <div style={{ color: '#dbdee1', lineHeight: 1.375, fontFamily: EMO_FONT, flex: 1, minWidth: 0 }}>
            {renderMarkdown(quoteContent)}
          </div>
        </div>
      );
      break;
    }

    // -# subtext (Discord small footer text)
    if (line.startsWith('-# ')) {
      blocks.push(<div key={_k++} style={{ fontSize: 12, color: '#80848e', lineHeight: 1.375, fontFamily: EMO_FONT, margin: '1px 0' }}>{renderInline(line.slice(3))}</div>);
    // headings
    } else if (line.startsWith('### ')) {
      blocks.push(<div key={_k++} style={{ fontSize: 15, fontWeight: 700, color: '#f2f3f5', margin: '6px 0 2px', lineHeight: 1.2, fontFamily: EMO_FONT }}>{renderInline(line.slice(4))}</div>);
    } else if (line.startsWith('## ')) {
      blocks.push(<div key={_k++} style={{ fontSize: 20, fontWeight: 700, color: '#f2f3f5', margin: '10px 0 4px', lineHeight: 1.2, fontFamily: EMO_FONT }}>{renderInline(line.slice(3))}</div>);
    } else if (line.startsWith('# ')) {
      blocks.push(<div key={_k++} style={{ fontSize: 24, fontWeight: 700, color: '#f2f3f5', margin: '12px 0 4px', lineHeight: 1.2, fontFamily: EMO_FONT }}>{renderInline(line.slice(2))}</div>);
    // blockquote - collect consecutive > lines, render inner content as full markdown
    } else if (line.startsWith('> ')) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) { qLines.push(lines[i].slice(2)); i++; }
      blocks.push(
        <div key={_k++} style={{ display: 'flex', gap: 0, margin: '4px 0' }}>
          <div style={{ width: 4, background: '#4e5058', borderRadius: 4, flexShrink: 0, marginRight: 12, minHeight: '1em' }} />
          <div style={{ color: '#dbdee1', lineHeight: 1.375, fontFamily: EMO_FONT, flex: 1, minWidth: 0 }}>
            {renderMarkdown(qLines.join('\n'))}
          </div>
        </div>
      );
      continue;
    // bullet list (supports nested sub-bullets with 2+ leading spaces)
    } else if (/^( *)[-*] /.test(line)) {
      const m = line.match(/^( *)[-*] (.*)$/)!;
      const indent = m[1].length;
      const nested = indent >= 2;
      blocks.push(
        <div key={_k++} style={{ display: 'flex', gap: 6, lineHeight: 1.375, paddingLeft: nested ? Math.min(48, 4 + indent * 9) : 4, fontFamily: EMO_FONT }}>
          <span style={{ color: '#b5bac1', flexShrink: 0 }}>{nested ? '◦' : '•'}</span>
          <span>{renderInline(m[2])}</span>
        </div>
      );
    // numbered list
    } else if (/^\d+\. /.test(line)) {
      const dotIdx = line.indexOf('. ');
      const num = line.slice(0, dotIdx);
      blocks.push(
        <div key={_k++} style={{ display: 'flex', gap: 6, lineHeight: 1.375, paddingLeft: 4, fontFamily: EMO_FONT }}>
          <span style={{ color: '#b5bac1', flexShrink: 0, minWidth: 16, textAlign: 'right' }}>{num}.</span>
          <span>{renderInline(line.slice(dotIdx + 2))}</span>
        </div>
      );
    // empty line → spacer
    } else if (line === '') {
      blocks.push(<div key={_k++} style={{ height: 6 }} />);
    } else {
      blocks.push(<div key={_k++} style={{ lineHeight: 1.375, color: '#dbdee1', fontFamily: EMO_FONT }}>{renderInline(line)}</div>);
    }
    i++;
  }
  return <>{blocks}</>;
}

// ── Selectable wrapper ────────────────────────────────────────────────────────

function Sel({ node, children, block }: { node: any; children: React.ReactNode; block?: boolean }) {
  const { sel, pick } = useContext(Ctx);
  const isSel = sel === node._id;
  return (
    <div
      className={`preview-sel${isSel ? ' preview-sel-active' : ''}`}
      style={block ? undefined : { display: 'contents' }}
      onClick={e => { e.stopPropagation(); pick(node._id); }}
    >
      {children}
    </div>
  );
}

// ── Leaf renderers ────────────────────────────────────────────────────────────

function PText({ node }: { node: any }) {
  return (
    <Sel node={node} block>
      <div style={{ padding: '6px 12px', wordBreak: 'break-word', overflowWrap: 'anywhere', minWidth: 0 }}>{renderMarkdown(node.content ?? '')}</div>
    </Sel>
  );
}

function PDivider({ node }: { node: any }) {
  return (
    <Sel node={node} block>
      <div style={{ margin: node.spacing === 2 ? '8px 14px' : '2px 14px', height: node.divider === false ? 6 : 0, borderTop: node.divider === false ? 'none' : '1px solid #3f4147' }} />
    </Sel>
  );
}

const BTN_BG: Record<number, string>  = { 1: '#5865f2', 2: '#383a40', 3: '#248046', 4: '#da373c', 5: '#383a40' };
const BTN_HOV: Record<number, string> = { 1: '#4752c4', 2: '#43464e', 3: '#1e6f3b', 4: '#c02d32', 5: '#43464e' };
const BTN_ACT: Record<number, string> = { 1: '#3c45a5', 2: '#2f3137', 3: '#195d32', 4: '#a12529', 5: '#2f3137' };

function PButton({ node }: { node: any }) {
  const [hov, setHov] = React.useState(false);
  const [act, setAct] = React.useState(false);
  const bg = act ? (BTN_ACT[node.style] ?? '#2f3137') : hov ? (BTN_HOV[node.style] ?? '#43464e') : (BTN_BG[node.style] ?? '#383a40');
  const isNeutral = node.style === 2 || node.style === 5;
  return (
    <Sel node={node} block>
      <div
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          height: 36, padding: '0 14px', borderRadius: 8,
          background: bg,
          border: isNeutral ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
          color: '#f2f3f5', fontSize: 14, fontWeight: 500, lineHeight: 1,
          opacity: node.disabled ? 0.45 : 1,
          cursor: node.disabled ? 'not-allowed' : 'pointer',
          transition: 'background 90ms ease',
          userSelect: 'none',
        }}
        onMouseEnter={() => { if (!node.disabled) setHov(true); }}
        onMouseLeave={() => { setHov(false); setAct(false); }}
        onMouseDown={() => { if (!node.disabled) setAct(true); }}
        onMouseUp={() => setAct(false)}
      >
        {node.emoji?.name && (
          node.emoji.id
            ? <EmojiImg name={node.emoji.name} id={node.emoji.id} animated={node.emoji.animated} />
            : <Twemoji emoji={node.emoji.name} size={16} />
        )}
        <span>{node.label || 'Button'}</span>
        {node.style === 5 && <Fi name="share-square" style={{ fontSize: 13, opacity: 0.75, marginLeft: 1 }} />}
      </div>
    </Sel>
  );
}

const SEL_DEFAULTS: Record<number, string> = {
  3: 'Seleccionar…', 5: 'Seleccionar usuarios…',
  6: 'Seleccionar roles…', 7: 'Seleccionar usuarios o roles…', 8: 'Seleccionar canales…',
};
const SEL_BADGE: Record<number, React.ReactNode> = {
  5: <i className="fi fi-sr-user"    style={{ fontSize: 11, lineHeight: 1, verticalAlign: 'middle' }} />,
  6: <i className="fi fi-sr-shield"  style={{ fontSize: 11, lineHeight: 1, verticalAlign: 'middle' }} />,
  7: <i className="fi fi-sr-comment" style={{ fontSize: 11, lineHeight: 1, verticalAlign: 'middle' }} />,
  8: <span style={{ fontWeight: 700, fontSize: 12, lineHeight: 1 }}>#</span>,
};
const SEL_LABEL: Record<number, string> = { 5: 'Usuarios', 6: 'Roles', 7: 'Usuarios o roles', 8: 'Canales' };

function SelectDropdown({ anchorRef, open, onClose, isText, opts, selected, onToggle, badge, node }: {
  anchorRef: React.RefObject<HTMLDivElement | null>;
  open: boolean; onClose: () => void;
  isText: boolean; opts: Array<{ label: string; value: string; description?: string }>;
  selected: string[]; onToggle: (v: string) => void;
  badge?: React.ReactNode; node: any;
}) {
  const [rect, setRect] = React.useState<DOMRect | null>(null);

  React.useLayoutEffect(() => {
    if (open && anchorRef.current) setRect(anchorRef.current.getBoundingClientRect());
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (anchorRef.current && anchorRef.current.contains(e.target as Node)) return;
      onClose();
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  if (!open || !rect) return null;

  const dropStyle: React.CSSProperties = {
    position: 'fixed',
    top: rect.bottom,
    left: rect.left,
    width: rect.width,
    background: '#111214',
    border: '1px solid #5865f2',
    borderTop: 'none',
    borderRadius: '0 0 4px 4px',
    zIndex: 9999,
    maxHeight: 200,
    overflowY: 'auto',
  };

  return ReactDOM.createPortal(
    <div style={dropStyle}>
      {isText && opts.length > 0 && opts.map((opt, i) => {
        const isSel = selected.includes(opt.value);
        return (
          <div
            key={i}
            onClick={e => { e.stopPropagation(); onToggle(opt.value); }}
            style={{ padding: '10px 12px', cursor: 'pointer', background: isSel ? 'rgba(88,101,242,.25)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
            onMouseEnter={e => { if (!isSel) (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,.06)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = isSel ? 'rgba(88,101,242,.25)' : 'transparent'; }}
          >
            <div>
              <div style={{ color: '#dbdee1', fontSize: 14, fontWeight: isSel ? 600 : 400 }}>{opt.label}</div>
              {opt.description && <div style={{ color: '#80848e', fontSize: 12, marginTop: 2 }}>{opt.description}</div>}
            </div>
            {isSel && <span style={{ color: '#5865f2', fontSize: 13, fontWeight: 700 }}>✓</span>}
          </div>
        );
      })}
      {isText && opts.length === 0 && (
        <div style={{ padding: '12px', textAlign: 'center', color: '#80848e', fontSize: 13 }}>
          Sin opciones - añade opciones en el panel derecho
        </div>
      )}
      {!isText && (
        <div style={{ padding: '12px', color: '#80848e', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8 }}>
          {badge && <span style={{ fontSize: 16 }}>{badge}</span>}
          <span>Selección de <strong style={{ color: '#b5bac1' }}>{SEL_LABEL[node.type]}</strong> - solo disponible en Discord</span>
        </div>
      )}
    </div>,
    document.body
  );
}

function PSelectMenu({ node }: { node: any }) {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<string[]>([]);
  const triggerRef = React.useRef<HTMLDivElement>(null);

  const isText = node.type === 3;
  const opts: Array<{ label: string; value: string; description?: string }> = isText ? (node.options ?? []) : [];
  const badge = SEL_BADGE[node.type];
  const placeholder = node.placeholder || SEL_DEFAULTS[node.type] || 'Seleccionar…';
  const displayLabel = selected.length ? selected.join(', ') : placeholder;

  const toggle = (value: string) => {
    setSelected(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
  };

  return (
    <Sel node={node} block>
      <div style={{ position: 'relative', width: '100%' }}>
        <div
          ref={triggerRef}
          style={{ background: open ? '#111214' : '#1e1f22', border: `1px solid ${open ? '#5865f2' : '#3f4147'}`, borderRadius: 4, padding: '9px 12px', color: selected.length ? '#dbdee1' : '#b5bac1', fontSize: 14, width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, cursor: 'pointer', transition: 'border-color 80ms, background 80ms', boxSizing: 'border-box' }}
          onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {badge && <span style={{ fontSize: 13, flexShrink: 0 }}>{badge}</span>}
            {displayLabel}
          </span>
          <i className="fi fi-sr-angle-small-down" style={{ fontSize: 12, opacity: .6, flexShrink: 0, transition: 'transform 120ms', transform: open ? 'rotate(180deg)' : 'none', lineHeight: 1 }} />
        </div>
        <SelectDropdown
          anchorRef={triggerRef}
          open={open} onClose={() => setOpen(false)}
          isText={isText} opts={opts}
          selected={selected} onToggle={toggle}
          badge={badge} node={node}
        />
      </div>
    </Sel>
  );
}

function PActionRow({ node }: { node: any }) {
  return (
    <Sel node={node} block>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6, padding: '6px 14px' }}>
        {(node.components ?? []).map((c: any, i: number) =>
          c.type === 2 ? <PButton key={i} node={c} />
            : c.type === 25 ? <POverflowMenu key={i} node={c} />
            : <PSelectMenu key={i} node={c} />
        )}
        {!(node.components?.length) && <span style={{ color: '#8b919c', fontSize: 12, fontStyle: 'italic' }}>Action Row vacío</span>}
      </div>
    </Sel>
  );
}

function POverflowMenu({ node }: { node: any }) {
  const [open, setOpen] = React.useState(false);
  const [coords, setCoords] = React.useState<{ top: number; left: number } | null>(null);
  const groups: any[] = node.groups ?? [];
  const btnRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);

  const updatePos = React.useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const menuW = 220;
    const left = Math.max(8, Math.min(window.innerWidth - menuW - 8, r.left));
    const estH = Math.max(80, groups.reduce((s, g) => s + (g.components?.length ?? 0) * 44 + 12, 16));
    const top = r.bottom + 6 + estH > window.innerHeight ? Math.max(8, r.top - estH - 6) : r.bottom + 6;
    setCoords({ top, left });
  }, [groups]);

  React.useEffect(() => {
    if (!open) return;
    updatePos();
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onScrollOrResize = () => updatePos();
    document.addEventListener('mousedown', onDoc);
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      window.removeEventListener('resize', onScrollOrResize);
      window.removeEventListener('scroll', onScrollOrResize, true);
    };
  }, [open, updatePos]);

  return (
    <Sel node={node}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <button
          ref={btnRef}
          type="button"
          onClick={e => { e.stopPropagation(); setOpen(o => !o); }}
          title="Overflow Menu"
          style={{
            height: 36, minWidth: 40, padding: '0 10px', borderRadius: 8,
            background: open ? '#43464e' : '#383a40', color: '#f2f3f5',
            border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 90ms ease',
          }}
          onMouseEnter={e => { if (!open) e.currentTarget.style.background = '#43464e'; }}
          onMouseLeave={e => { if (!open) e.currentTarget.style.background = '#383a40'; }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="5.5" cy="12" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="18.5" cy="12" r="2" />
          </svg>
        </button>
        {open && coords && typeof document !== 'undefined' && ReactDOM.createPortal(
          <div
            ref={menuRef}
            onClick={e => e.stopPropagation()}
            style={{
              position: 'fixed', top: coords.top, left: coords.left, zIndex: 10050,
              width: 224, padding: '6px',
              background: '#2b2d31',
              border: '1px solid #3f4147',
              borderRadius: 8,
              boxShadow: 'none',
              animation: 'menu-reveal 140ms var(--ease-soft)',
            }}
          >
            {groups.length === 0 && (
              <div style={{ padding: '8px 10px', fontSize: 13, color: '#9ea5ae', fontStyle: 'italic' }}>Sin acciones</div>
            )}
            {groups.map((g, gi) => (
              <div
                key={gi}
                style={{
                  borderTop: gi > 0 ? '1px solid rgba(255,255,255,0.08)' : undefined,
                  marginTop: gi > 0 ? 6 : 0,
                  paddingTop: gi > 0 ? 6 : 0,
                  display: 'flex', flexDirection: 'column', gap: 2,
                }}
              >
                {(g.components ?? []).map((it: any, ii: number) => (
                  <button
                    key={it._id || ii}
                    type="button"
                    disabled={it.disabled}
                    onClick={() => {
                      if (it.url) window.open(it.url, '_blank', 'noopener,noreferrer');
                      else addToast(`Overflow action: ${it.label || it.custom_id}`, 'info');
                      setOpen(false);
                    }}
                    style={{
                      width: '100%', textAlign: 'left', padding: '9px 10px', borderRadius: 6,
                      background: 'transparent', border: 'none',
                      color: it.disabled ? '#6d7179' : '#dbdee1',
                      cursor: it.disabled ? 'not-allowed' : 'pointer',
                      display: 'flex', alignItems: 'center', gap: 11,
                      fontFamily: EMO_FONT,
                      transition: 'background 80ms ease, color 80ms ease',
                    }}
                    onMouseEnter={e => { if (!it.disabled) { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; e.currentTarget.style.color = '#ffffff'; } }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = it.disabled ? '#6d7179' : '#dbdee1'; }}
                  >
                    <span style={{ width: 18, height: 18, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: it.disabled ? '#6d7179' : '#b5bac1' }}>
                      {it.emoji?.name ? (
                        it.emoji.id
                          ? <EmojiImg name={it.emoji.name} id={it.emoji.id} animated={it.emoji.animated} />
                          : <Twemoji emoji={it.emoji.name} size={17} />
                      ) : (
                        <Fi name={it.url ? 'share-square' : 'document'} style={{ fontSize: 15 }} />
                      )}
                    </span>
                    <span style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <span style={{ fontSize: 14, fontWeight: 500, lineHeight: 1.25 }}>{it.label || 'Acción'}</span>
                      {it.description && <span style={{ fontSize: 11.5, color: '#9ea5ae', fontWeight: 400 }}>{it.description}</span>}
                    </span>
                  </button>
                ))}
              </div>
            ))}
          </div>,
          document.body
        )}
      </div>
    </Sel>
  );
}

function PFile({ node, nested = false }: { node: any; nested?: boolean }) {
  const [revealed, setRevealed] = React.useState(!node.spoiler);
  React.useEffect(() => { setRevealed(!node.spoiler); }, [node.spoiler]);
  const raw = String(node.file?.url ?? '');
  const att = getAttachment(raw);
  const filename = att?.name || raw.replace(/^attachment:\/\//i, '').trim() || 'archivo.txt';
  const subtitle = att ? formatBytes(att.size) : (raw || 'attachment://...');
  return (
    <Sel node={node} block>
      <div style={{ padding: nested ? '6px 14px' : '4px 0' }}>
        <div
          onClick={e => { if (node.spoiler && !revealed) { e.stopPropagation(); setRevealed(true); } }}
          style={{
            display: 'flex', alignItems: 'center', gap: 12,
            background: '#2b2d31', border: '1px solid #3f4147', borderRadius: 8,
            padding: '10px 14px', maxWidth: 420,
            filter: node.spoiler && !revealed ? 'blur(6px)' : undefined,
            cursor: node.spoiler && !revealed ? 'pointer' : undefined,
            transition: 'filter 180ms var(--ease)',
          }}
        >
          <span style={{ width: 34, height: 34, borderRadius: 7, background: 'rgba(88,101,242,.18)', color: '#a5b4fc', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Fi name="document" style={{ fontSize: 18 }} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: '#00a8fc', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{filename}</div>
            <div style={{ color: '#9ea5ae', fontSize: 11.5 }}>{subtitle}</div>
          </div>
          <span style={{ color: '#b5bac1', flexShrink: 0 }} title="Archivo adjunto">
            <Fi name="download" style={{ fontSize: 16 }} />
          </span>
        </div>
      </div>
    </Sel>
  );
}

function PCollapsible({ node, nested = false }: { node: any; nested?: boolean }) {
  const items: any[] = node.items ?? [];
  const [openMap, setOpenMap] = React.useState<Record<string, boolean>>({});

  return (
    <Sel node={node} block>
      <div className="v2-coll-wrap" style={{ padding: nested ? '6px 14px' : '4px 0' }}>
        {items.length === 0 && (
          <div className="v2-coll-empty">Collapsible vacío</div>
        )}
        {items.map((it, idx) => {
          const key = it._id || String(idx);
          const isOpen = key in openMap ? openMap[key] : Boolean(it.expanded);
          return (
            <div key={key} className={`v2-coll-card${isOpen ? ' is-open' : ''}`}>
              <button
                type="button"
                className="v2-coll-head"
                onClick={e => { e.stopPropagation(); setOpenMap(prev => ({ ...prev, [key]: !isOpen })); }}
                aria-expanded={isOpen}
              >
                <span className={`v2-coll-chev${isOpen ? ' is-open' : ''}`}>
                  <Fi name="angle-small-right" style={{ fontSize: 16 }} />
                </span>
                <div className="v2-coll-meta">
                  <div className="v2-coll-title">{it.label || `Item ${idx + 1}`}</div>
                  {it.description && <div className="v2-coll-desc">{it.description}</div>}
                </div>
              </button>
              <SmoothCollapse open={isOpen} duration={220}>
                <div className="v2-coll-content">
                  {(it.components ?? []).length === 0 && (
                    <div className="v2-coll-empty-inner">Sin contenido</div>
                  )}
                  {(it.components ?? []).map((c: any, ci: number) => (
                    <PContainerChild key={c._id || ci} node={c} />
                  ))}
                </div>
              </SmoothCollapse>
            </div>
          );
        })}
      </div>
    </Sel>
  );
}

function PThumbnail({ node }: { node: any }) {
  const [err, setErr] = React.useState(false);
  const [revealed, setRevealed] = React.useState(!node.spoiler);
  React.useEffect(() => { setRevealed(!node.spoiler); }, [node.spoiler]);
  const rawUrl = node.media?.url;
  const att = getAttachment(rawUrl);
  const url = att?.objectUrl ?? rawUrl;
  React.useEffect(() => { setErr(false); }, [url]);
  const ph = (label: string) => (
    <div style={{ width: 80, height: 80, borderRadius: 6, background: '#232428', border: '1px dashed #444750', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 10, color: '#8b919c', gap: 4 }}>
      <Fi name={label === 'error' ? 'triangle-warning' : 'picture'} style={{ fontSize: 18, color: label === 'error' ? '#f38588' : '#7f8591' }} />
      <span>{label === 'error' ? 'Error' : 'Sin URL'}</span>
    </div>
  );
  if (!url) return ph('empty');
  if (err)  return ph('error');
  return (
    <img src={url}
      onClick={e => { if (node.spoiler && !revealed) { e.stopPropagation(); setRevealed(true); } }}
      style={{
        width: 80, height: 80, borderRadius: 6, objectFit: 'cover', display: 'block',
        filter: node.spoiler && !revealed ? 'blur(8px)' : undefined,
        cursor: node.spoiler && !revealed ? 'pointer' : undefined,
      }}
      alt={node.description ?? ''}
      onError={() => { setErr(true); addToast('No se pudo cargar la imagen del thumbnail', 'warn'); }}
    />
  );
}

function PSection({ node }: { node: any }) {
  const text = node.components?.[0];
  const acc = node.accessory;
  return (
    <Sel node={node} block>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '8px 14px' }}>
        <div style={{ flex: 1, minWidth: 0, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
          {text ? renderMarkdown(text.content ?? '') : <span style={{ color: '#5c5f66', fontStyle: 'italic', fontSize: 12 }}>Texto vacío</span>}
        </div>
        {acc && (
          <div style={{ flexShrink: 0 }}>
            {acc.type === 11 ? <PThumbnail node={acc} />
              : acc.type === 2 ? <PButton node={acc} />
              : acc.type === 25 ? <POverflowMenu node={acc} />
              : null}
          </div>
        )}
      </div>
    </Sel>
  );
}

function GalleryImg({ item, idx }: { item: any; idx: number }) {
  const [err, setErr] = React.useState(false);
  const [revealed, setRevealed] = React.useState(!item.spoiler);
  React.useEffect(() => { setRevealed(!item.spoiler); }, [item.spoiler]);
  const rawUrl = item.media?.url;
  const att = getAttachment(rawUrl);
  const displayUrl = att?.objectUrl ?? rawUrl;
  React.useEffect(() => { setErr(false); }, [displayUrl]);
  const baseStyle: React.CSSProperties = { width: '100%', aspectRatio: '16/9', borderRadius: 8 };
  if (!displayUrl || err) {
    return (
      <div style={{
        ...baseStyle, maxHeight: 190,
        background: '#232428', border: '1px dashed #444750',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 500, color: '#9ea5ae', gap: 6, padding: 12, textAlign: 'center',
      }}>
        <span style={{ color: err ? '#f38588' : '#7f8591', display: 'inline-flex' }}>
          <Fi name={err ? 'triangle-warning' : 'picture'} style={{ fontSize: 24 }} />
        </span>
        <span>{err ? `No se pudo cargar la imagen ${idx + 1}` : 'Sin imagen · arrastra o pega una URL'}</span>
      </div>
    );
  }
  return (
    <img src={displayUrl}
      onClick={e => { if (item.spoiler && !revealed) { e.stopPropagation(); setRevealed(true); } }}
      style={{
        ...baseStyle, maxHeight: 300, objectFit: 'cover', display: 'block',
        filter: item.spoiler && !revealed ? 'blur(10px)' : undefined,
        cursor: item.spoiler && !revealed ? 'pointer' : undefined,
      }}
      alt={item.description ?? ''}
      onError={() => { setErr(true); addToast(`Imagen ${idx + 1} de la galería no se pudo cargar`, 'warn'); }}
    />
  );
}

function PGallery({ node, nested = false }: { node: any; nested?: boolean }) {
  const items: any[] = node.items ?? [];
  const n = items.length;
  const cols = n <= 1 ? '1fr' : n <= 2 ? '1fr 1fr' : '1fr 1fr 1fr';
  return (
    <Sel node={node} block>
      <div style={{ display: 'grid', gridTemplateColumns: cols, gap: 6, padding: nested ? '6px 14px' : '2px 0' }}>
        {items.map((it: any, i: number) => <GalleryImg key={i} item={it} idx={i} />)}
      </div>
    </Sel>
  );
}

function PContainerChild({ node }: { node: any }) {
  switch (node.type) {
    case 10: return <PText node={node} />;
    case 14: return <PDivider node={node} />;
    case 9:  return <PSection node={node} />;
    case 12: return <PGallery node={node} nested />;
    case 13: return <PFile node={node} nested />;
    case 24: return <PCollapsible node={node} nested />;
    case 1:  return <PActionRow node={node} />;
    default: return null;
  }
}

function PContainer({ node }: { node: any }) {
  const { sel } = useContext(Ctx);
  const accent = node.accent_color != null ? '#' + node.accent_color.toString(16).padStart(6, '0') : undefined;
  const bC = '#3f4147';
  const bW = 1;
  return (
    <Sel node={node} block>
      <div style={{
        borderRadius: 8,
        borderTop:    `${bW}px solid ${bC}`,
        borderRight:  `${bW}px solid ${bC}`,
        borderBottom: `${bW}px solid ${bC}`,
        borderLeft:   accent ? `4px solid ${accent}` : `${bW}px solid ${bC}`,
        background: '#2b2d31',
        padding: '6px 0',
        filter: node.spoiler ? 'blur(5px)' : undefined,
        overflow: 'hidden',
        width: '100%',
        boxSizing: 'border-box',
        minWidth: 0,
      }}>
        {(node.components ?? []).map((c: any, i: number) => <PContainerChild key={c._id || i} node={c} />)}
        {!(node.components?.length) && (
          <div style={{ padding: '16px 14px', color: '#8b919c', fontSize: 12, fontStyle: 'italic', textAlign: 'center' }}>Container vacío · usa "+" en el árbol para añadir elementos</div>
        )}
      </div>
    </Sel>
  );
}

// ── Bot message frame ─────────────────────────────────────────────────────────

export interface BotInfo { username: string; avatar: string | null }

// ── Root ──────────────────────────────────────────────────────────────────────

interface Props {
  nodes: RootNode[];
  selected: string | null;
  onSelect: (id: string) => void;
  botInfo?: BotInfo | null;
}

export default function Preview({ nodes, selected, onSelect, botInfo }: Props) {
  const now = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' });

  return (
    <Ctx.Provider value={{ sel: selected, pick: onSelect }}>
      <div className="preview-wrapper">
        {/* Discord message frame */}
        <div style={{ display: 'flex', gap: 16, padding: '4px 0 16px' }}>
          {/* Avatar */}
          <div style={{ flexShrink: 0, paddingTop: 2 }}>
            <DiscordAvatar src={botInfo?.avatar} size={40} alt={botInfo?.username ?? 'Bot'} />
          </div>
          {/* Body */}
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: -2 }}>
              <span style={{ color: '#f2f3f5', fontWeight: 600, fontSize: 15, lineHeight: 1.2 }}>{botInfo?.username ?? 'Bot'}</span>
              <span style={{ background: '#5865f2', color: '#fff', borderRadius: 4, padding: '1px 5px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.03em', display: 'inline-flex', alignItems: 'center', gap: 2, lineHeight: 1.3 }}>
                <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 1 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0z"/></svg>
                APP
              </span>
              <span style={{ color: '#949ba4', fontSize: 12, marginLeft: 2 }}>Hoy a las {now}</span>
            </div>
            {/* Components */}
            {nodes.length === 0 && (
              <div style={{ color: '#8b919c', fontSize: 13.5, fontStyle: 'italic', marginTop: 4 }}>
                Agrega un Container, Botón o Texto para comenzar…
              </div>
            )}
            {(nodes as any[]).map((n: any, i: number) => {
              if (n.type === 17) return <PContainer key={n._id || i} node={n} />;
              if (n.type === 1)  return <PActionRow key={n._id || i} node={n} />;
              if (n.type === 10) return (
                <Sel key={n._id || i} node={n} block>
                  <div style={{ padding: '2px 0', fontFamily: EMO_FONT, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>{renderMarkdown(n.content ?? '')}</div>
                </Sel>
              );
              if (n.type === 14) return <PDivider key={n._id || i} node={n} />;
              if (n.type === 9)  return <PSection key={n._id || i} node={n} />;
              if (n.type === 12) return <PGallery key={n._id || i} node={n} />;
              if (n.type === 13) return <PFile key={n._id || i} node={n} />;
              if (n.type === 24) return <PCollapsible key={n._id || i} node={n} />;
              return null;
            })}
          </div>
        </div>
      </div>
    </Ctx.Provider>
  );
}
