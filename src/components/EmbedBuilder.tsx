import React, { useState, useEffect, useCallback, useRef } from 'react';
import ToastContainer, { addToast } from './ToastSystem';
import WebhookManager from './WebhookManager';
import { I18nProvider, useT } from '../lib/i18n';
import AppSidebar from './AppSidebar';
import ChangelogModal from './ChangelogModal';
import FormatToolbar from './FormatToolbar';
import SendHistoryModal, { recordSend } from './SendHistoryModal';
import TemplatesModal from './TemplatesModal';
import ImportModal, { type ImportedPayload } from './ImportModal';
import { decodePettoCode, templateToPayload, payloadToTemplate, pettoImportLink } from '../lib/petto';
import { formatDiscordError, parseEmojiInput, formatEmojiInput } from '../lib/utils';
import DiffModal from './DiffModal';
import WebhookAppearanceModal from './WebhookAppearanceModal';
import { Fi, DiscordAvatar } from './Icons';
import AutoTextarea from './AutoTextarea';
import SmoothCollapse from './SmoothCollapse';
import FileDropzone from './FileDropzone';
import { getAttachment, collectEmbedAttachments } from '../lib/attachments';
import { Twemoji, renderTwemoji } from '../lib/twemoji';

const resolvePreviewImg = (url?: string): string => {
  if (!url) return '';
  return getAttachment(url)?.objectUrl || url;
};

// ── Types ─────────────────────────────────────────────────────────────────────

interface EmbedField { _id: string; name: string; value: string; inline: boolean }
interface DiscordEmbed {
  _id: string; color: number | null;
  author_name: string; author_url: string; author_icon: string;
  title: string; url: string; description: string;
  fields: EmbedField[];
  image: string; thumbnail: string;
  footer_text: string; footer_icon: string; timestamp: boolean;
}
interface LinkButton { _id: string; label: string; url: string; emoji: string; disabled: boolean }
interface ButtonRow  { _id: string; buttons: LinkButton[] }
interface DiscordMessage { _id: string; content: string; embeds: DiscordEmbed[]; rows: ButtonRow[] }
interface AppState { messages: DiscordMessage[] }
type SendMode = 'bot' | 'webhook';

// ── Helpers ───────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2, 9);
const colorToHex = (c: number | null) => c != null ? `#${c.toString(16).padStart(6, '0')}` : '#555e70';
const hexToColor = (h: string) => parseInt(h.replace('#', ''), 16);

const newField  = (): EmbedField  => ({ _id: uid(), name: '', value: '', inline: false });
const newEmbed  = (): DiscordEmbed => ({ _id: uid(), color: 5592405, author_name: '', author_url: '', author_icon: '', title: '', url: '', description: '', fields: [], image: '', thumbnail: '', footer_text: '', footer_icon: '', timestamp: false });
const newBtn    = (): LinkButton  => ({ _id: uid(), label: '', url: '', emoji: '', disabled: false });
const newRow    = (): ButtonRow   => ({ _id: uid(), buttons: [newBtn()] });
const newMessage = (): DiscordMessage => ({ _id: uid(), content: '', embeds: [], rows: [] });

const ESC = '';
function makeExample(): AppState {
  const esc = '\x1b';
  return {
    messages: [{
      _id: uid(),
      content: 'Hey, welcome to <:discord_builder:1586561501718777997> **Discord Builder**! The easiest way to personalize your Discord server.\n\nBelow is an example using almost every embed feature. When you are ready, edit it on the left or create a new message.',
      rows: [{
        _id: uid(),
        buttons: [
          { _id: uid(), label: 'Support Server', url: 'https://discord.gg/GXRfVf3wpf', emoji: '', disabled: false },
          { _id: uid(), label: 'Go to Petto', url: 'https://petto.sbs', emoji: '', disabled: false },
          { _id: uid(), label: 'GitHub', url: 'https://github.com/liamt8d/Discord-Embed-Builder-V2', emoji: '', disabled: false },
        ],
      }],
      embeds: [
        {
          _id: uid(),
          color: 5793266,
          author_name: 'Discord Builder · Petto',
          author_url: 'https://petto.sbs',
          author_icon: 'https://cdn.discordapp.com/emojis/1586561501718777997.png?size=64',
          title: 'What is Discord Builder?',
          url: 'https://petto.sbs',
          description: `**Discord Builder** is a visual message designer for Discord, part of the [Petto](https://petto.sbs) ecosystem. Customize and send messages using **webhooks** or a **Bot Token**.\n\n> Supports full **markdown**: *italic*, __underline__, ~~strikethrough~~, \`code\`, ||spoiler||, [links](https://petto.sbs), and emojis like <:discord_builder:1586561501718777997>.`,
          fields: [
            { _id: uid(), name: 'Complementary bot', value: 'For interactive buttons, role menus, and automated actions, try [Petto](https://petto.sbs).', inline: true },
            { _id: uid(), name: 'Dynamic timestamp', value: 'Relative: <t:1766784000:R>\nShort time: <t:1766784000:t>', inline: true },
            { _id: uid(), name: 'ANSI colors', value: `\`\`\`ansi\n${esc}[1;32mGreen${esc}[0m  ${esc}[1;34mBlue${esc}[0m  ${esc}[1;33mYellow${esc}[0m  ${esc}[1;31mRed${esc}[0m  ${esc}[1;35mMagenta${esc}[0m\n${esc}[2;37mDim text${esc}[0m  ${esc}[4;33mUnderline${esc}[0m  ${esc}[1;45m${esc}[1;37m purple bg ${esc}[0m\n\`\`\``, inline: false },
          ],
          image: '',
          thumbnail: 'https://cdn.discordapp.com/emojis/1586561501718777997.png?size=128',
          footer_text: '',
          footer_icon: '',
          timestamp: false,
        },
        {
          _id: uid(),
          color: 5814783,
          author_name: '',
          author_url: '',
          author_icon: '',
          title: 'Get started',
          url: '',
          description: `- To send your first message, pick **Webhook** or **Bot Token** at the top left.\n- In **Webhook** mode, paste the webhook URL for the channel you want to post in.\n  - You can also customize its **name** and **avatar** from the appearance button.\n- To attach **local images**, expand **Images** and drag a file straight into the editor.\n  - Switching to **Components V2** in the sidebar keeps your draft saved automatically.\n- When you are ready, click **Send** at the bottom left.`,
          fields: [],
          image: '',
          thumbnail: '',
          footer_text: 'Discord Builder · A Petto product',
          footer_icon: 'https://cdn.discordapp.com/emojis/1586561501718777997.png?size=64',
          timestamp: true,
        },
      ],
    }],
  };
}

function encodeState(s: unknown) {
  try { return btoa(encodeURIComponent(JSON.stringify(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,''); } catch { return ''; }
}
function decodeState(s: string): unknown {
  try { const b=s.replace(/-/g,'+').replace(/_/g,'/'); return JSON.parse(decodeURIComponent(atob(b+'='.repeat((4-b.length%4)%4)))); } catch { return null; }
}

function serializeEmbed(e: DiscordEmbed): Record<string, unknown> {
  const o: any = {};
  if (e.color!=null) o.color=e.color;
  if (e.author_name.trim()) { const a:any={name:e.author_name}; if(e.author_url.trim())a.url=e.author_url; if(e.author_icon.trim())a.icon_url=e.author_icon; o.author=a; }
  if (e.title.trim()) o.title=e.title;
  if (e.url.trim()&&e.title.trim()) o.url=e.url;
  if (e.description.trim()) o.description=e.description;
  const fs=e.fields.filter(f=>f.name.trim()&&f.value.trim()).map(f=>({name:f.name,value:f.value,inline:f.inline}));
  if(fs.length) o.fields=fs;
  if(e.image.trim()) o.image={url:e.image};
  if(e.thumbnail.trim()) o.thumbnail={url:e.thumbnail};
  if(e.footer_text.trim()) { const ft:any={text:e.footer_text}; if(e.footer_icon.trim())ft.icon_url=e.footer_icon; o.footer=ft; }
  if(e.timestamp) o.timestamp=new Date().toISOString();
  return o;
}
function serializeMessage(m: DiscordMessage, whName='', whAvatar='') {
  const o: any = { embeds: m.embeds.map(serializeEmbed).filter(e=>Object.keys(e).length>0) };
  if(m.content.trim()) o.content=m.content;
  if(whName.trim()) o.username=whName;
  if(whAvatar.trim()) o.avatar_url=whAvatar;
  const validRows = (m.rows||[]).filter(r=>r.buttons.some(b=>b.label.trim()&&b.url.trim()));
  if(validRows.length) o.components = validRows.map(r=>({
    type:1,
    components: r.buttons.filter(b=>b.label.trim()&&b.url.trim()).map(b=>({
      type:2, style:5, label:b.label.trim(),
      url:b.url.trim(),
      ...(parseEmojiInput(b.emoji)?{emoji:parseEmojiInput(b.emoji)}:{}),
      ...(b.disabled?{disabled:true}:{}),
    }))
  }));
  return o;
}

// ── ANSI renderer ─────────────────────────────────────────────────────────────

const ANSI_FG: Record<number,string> = {
  30:'#4f545c', 31:'#dc322f', 32:'#859900', 33:'#b58900',
  34:'#268bd2', 35:'#d33682', 36:'#2aa198', 37:'#dcddde',
  90:'#4f545c', 91:'#ff7b72', 92:'#3fb950', 93:'#d29922',
  94:'#58a6ff', 95:'#bc8cff', 96:'#39c5cf', 97:'#ffffff',
};
const ANSI_BG: Record<number,string> = {
  40:'#002b36', 41:'#cb4b16', 42:'#586e75', 43:'#657b83',
  44:'#839496', 45:'#6c71c4', 46:'#93a1a1', 47:'#fdf6e3',
  100:'#002b36', 101:'#cb4b16', 102:'#586e75', 103:'#657b83',
  104:'#839496', 105:'#6c71c4', 106:'#93a1a1', 107:'#fdf6e3',
};
interface AnsiSt { fg:string|null; bg:string|null; bold:boolean; dim:boolean; ul:boolean }
function applyAnsi(codes: number[], s: AnsiSt): AnsiSt {
  const n={...s};
  for(const c of codes){
    if(c===0){n.fg=null;n.bg=null;n.bold=false;n.dim=false;n.ul=false;}
    else if(c===1)n.bold=true; else if(c===2)n.dim=true; else if(c===4)n.ul=true;
    else if(ANSI_FG[c]!==undefined)n.fg=ANSI_FG[c];
    else if(ANSI_BG[c]!==undefined)n.bg=ANSI_BG[c];
  }
  return n;
}
function ansiSt(s: AnsiSt): React.CSSProperties {
  const st:React.CSSProperties={};
  if(s.fg)st.color=s.fg; if(s.bg)st.backgroundColor=s.bg;
  if(s.bold)st.fontWeight='bold'; if(s.dim)st.opacity=0.65; if(s.ul)st.textDecoration='underline';
  return st;
}
let _ak=0;
function renderAnsi(text: string): React.ReactNode {
  const out:React.ReactNode[]=[];
  let state:AnsiSt={fg:null,bg:null,bold:false,dim:false,ul:false};
  const re=/(?:|\\u001b|\\x1b)\[([0-9;]*)m/g;
  let last=0, m:RegExpExecArray|null;
  while((m=re.exec(text))!==null){
    if(m.index>last){const st=ansiSt(state);out.push(<span key={_ak++} style={Object.keys(st).length?st:undefined}>{text.slice(last,m.index)}</span>);}
    state=applyAnsi(m[1]?m[1].split(';').map(Number).filter(n=>!isNaN(n)):[0],state);
    last=m.index+m[0].length;
  }
  if(last<text.length){const st=ansiSt(state);out.push(<span key={_ak++} style={Object.keys(st).length?st:undefined}>{text.slice(last)}</span>);}
  return <>{out}</>;
}

// ── Discord markdown renderer ─────────────────────────────────────────────────

const M_S  = {color:'#c9cdfb',background:'rgba(88,101,242,.3)',borderRadius:3,padding:'0 3px',cursor:'default'} as const;
const ME_S = {color:'#f8a8c8',background:'rgba(255,105,180,.18)',borderRadius:3,padding:'0 3px',cursor:'default'} as const;
const CO_S = {background:'#1e1f22',color:'#b9bec7',borderRadius:3,padding:'0 5px',fontFamily:'Consolas,"Courier New",monospace',fontSize:'0.875em'} as const;
const CB_S:React.CSSProperties = {background:'#1e1f22',color:'#b9bec7',borderRadius:4,padding:'10px 14px',fontFamily:'Consolas,"Courier New",monospace',fontSize:13,margin:'4px 0',whiteSpace:'pre-wrap',wordBreak:'break-word',overflowX:'auto',display:'block'};
const ANSI_CB:React.CSSProperties = {...CB_S, background:'#111214', color:'#dcddde'};
const EM_S = {height:'1.3em',verticalAlign:'text-bottom',display:'inline-block'} as const;
const EMO  = "'gg sans','Noto Sans','Apple Color Emoji','Segoe UI Emoji',sans-serif";

const EMOJIS:Record<string,string>={
  smile:'😄',grin:'😁',joy:'😂',blush:'😊',wink:'😉',sweat_smile:'😅',heart_eyes:'😍',kissing_heart:'😘',
  thinking:'🤔',nerd_face:'🤓',flushed:'😳',unamused:'😒',sob:'😭',cry:'😢',angry:'😠',rage:'😡',skull:'💀',
  innocent:'😇',upside_down:'🙃',partying_face:'🥳',star_struck:'🤩',pleading_face:'🥺',
  thumbsup:'👍','+1':'👍',thumbsdown:'👎',ok_hand:'👌',clap:'👏',raised_hands:'🙌',wave:'👋',pray:'🙏',muscle:'💪',
  heart:'❤️',orange_heart:'🧡',yellow_heart:'💛',green_heart:'💚',blue_heart:'💙',purple_heart:'💜',broken_heart:'💔',sparkling_heart:'💖',
  fire:'🔥',sun:'☀️',moon:'🌙',rainbow:'🌈',snowflake:'❄️',lightning:'⚡',
  star:'⭐',star2:'🌟',sparkles:'✨',boom:'💥',tada:'🎉',balloon:'🎈',trophy:'🏆',crown:'👑',gem:'💎',
  bell:'🔔',lock:'🔒',key:'🔑',gear:'⚙️',mag:'🔍',warning:'⚠️',x:'❌',white_check_mark:'✅',
  eyes:'👀',rocket:'🚀',link:'🔗',computer:'💻',email:'📧',
  campana:'🔔',fuego:'🔥',corazon:'❤️',estrella:'⭐',pulgar:'👍',celebracion:'🎉',corona:'👑',calavera:'💀',cohete:'🚀',
};

const _eCache=new Map<string,string|null>();
function EmojiImg({name,id,animated}:{name:string;id:string;animated?:boolean}){
  const key=`${id}:${animated?'a':'s'}`;
  const URLS=animated
    ?[`https://cdn.discordapp.com/emojis/${id}.gif?size=64&quality=lossless`,`https://cdn.discordapp.com/emojis/${id}.webp?animated=true&size=64`,`https://cdn.discordapp.com/emojis/${id}.png`]
    :[`https://cdn.discordapp.com/emojis/${id}.png`,`https://cdn.discordapp.com/emojis/${id}.webp?size=64`];
  const [idx,setIdx]=useState<number>(()=>{const c=_eCache.get(key);if(c===null)return URLS.length;if(c){const i=URLS.indexOf(c);return i>=0?i:0;}return 0;});
  if(idx>=URLS.length)return<span style={{background:'#2b2d31',borderRadius:3,padding:'0 3px',fontSize:'.85em',color:'#b5bac1'}}>:{name}:</span>;
  return<img key={key+idx}src={URLS[idx]}style={EM_S}alt={`:${name}:`}onLoad={()=>_eCache.set(key,URLS[idx])}onError={()=>{const n=idx+1;if(n>=URLS.length)_eCache.set(key,null);setIdx(n);}}/>;
}

type IPat={re:RegExp;fn:(f:string,g1:string,g2:string)=>React.ReactNode;t?:boolean};
const ID_ICON_S:React.CSSProperties={fontSize:'0.8em',verticalAlign:'middle',marginRight:3};
const ID_CH:{[k:string]:{icon:React.ReactNode;label:string}}={
  browse:       {icon:<i className="fi fi-sr-search"style={ID_ICON_S}/>,label:'Browse Channels'},
  customize:    {icon:<i className="fi fi-sr-list"style={ID_ICON_S}/>,label:'Channels & Roles'},
  guide:        {icon:<i className="fi fi-sr-diploma"style={ID_ICON_S}/>,label:'Server Guide'},
  'linked-roles':{icon:<i className="fi fi-sr-link"style={ID_ICON_S}/>,label:'Linked Roles'},
};

function SpoilerSpan({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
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

const TS_S = { background: 'rgba(88,101,242,.15)', color: '#c9cdfb', borderRadius: 3, padding: '1px 4px', cursor: 'default', fontSize: '.95em' } as const;
function fmtTimestamp(ts: string, fmt?: string): string {
  const d = new Date(Number(ts) * 1000);
  const diff = Date.now() - Number(ts) * 1000;
  const abs = Math.abs(diff); const past = diff > 0;
  const rel = () => {
    if (abs < 45000)      return past ? 'just now' : 'in a few seconds';
    if (abs < 2700000)    return past ? `${Math.round(abs / 60000)} min ago` : `in ${Math.round(abs / 60000)} min`;
    if (abs < 79200000)   return past ? `${Math.round(abs / 3600000)} h ago` : `in ${Math.round(abs / 3600000)} h`;
    if (abs < 2592000000) return past ? `${Math.round(abs / 86400000)} days ago` : `in ${Math.round(abs / 86400000)} days`;
    return past ? `${Math.round(abs / 2592000000)} months ago` : `in ${Math.round(abs / 2592000000)} months`;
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

const IPATS:IPat[]=[
  {re:/\\([*_~|`\\>])/g,fn:(_,c)=>c,t:true},
  {re:/\*\*\*([^*\n]+)\*\*\*/g,fn:(_,t)=><strong><em>{t}</em></strong>},
  {re:/\*\*([^*\n]+)\*\*/g,fn:(_,t)=><strong>{t}</strong>},
  {re:/__\*\*\*([^*_\n]+)\*\*\*__/g,fn:(_,t)=><u><strong><em>{t}</em></strong></u>,t:true},
  {re:/__\*\*([^*_\n]+)\*\*__/g,fn:(_,t)=><u><strong>{t}</strong></u>,t:true},
  {re:/__\*([^*_\n]+)\*__/g,fn:(_,t)=><u><em>{t}</em></u>,t:true},
  {re:/__([^_\n]+)__/g,fn:(_,t)=><u>{t}</u>},
  {re:/\*([^*\n]+)\*/g,fn:(_,t)=><em>{t}</em>},
  {re:/_([^_\n]+)_/g,fn:(_,t)=><em>{t}</em>},
  {re:/~~([^~\n]+)~~/g,fn:(_,t)=><span style={{textDecoration:'line-through',opacity:.65}}>{t}</span>},
  {re:/`([^`\n]+)`/g,fn:(_,c)=><code style={CO_S}>{c}</code>,t:true},
  {re:/\|\|([^|]+)\|\|/g,fn:(_,t)=><SpoilerSpan text={t}/>,t:true},
  {re:/<t:(\d+)(?::([tTdDfFR]))?>/g,fn:(_,ts,fmt)=><span style={{...TS_S,display:'inline-flex',alignItems:'center',gap:3}}><Fi name="clock" style={{fontSize:12}}/> {fmtTimestamp(ts,fmt)}</span>,t:true},
  {re:/<\/([^:>]+):(\d+)>/g,fn:(_,name)=><span style={M_S}>/{name}</span>,t:true},
  {re:/<a:([^:>]+):(\d+)>/g,fn:(_,n,id)=><EmojiImg name={n}id={id}animated/>,t:true},
  {re:/<:([^:>]+):(\d+)>/g,fn:(_,n,id)=><EmojiImg name={n}id={id}/>,t:true},
  {re:/:([a-zA-Z0-9_+\-]+):/g,fn:(_,n)=>{const e=EMOJIS[n.toLowerCase()];return e?<Twemoji emoji={e}/>:<span style={{opacity:.55,fontSize:'.85em'}}>:{n}:</span>;},t:true},
  {re:/<@!?(\d+)>/g,fn:()=><span style={M_S}>@usuario</span>,t:true},
  {re:/<#(\d+)>/g,fn:()=><span style={M_S}>#canal</span>,t:true},
  {re:/<@&(\d+)>/g,fn:()=><span style={M_S}>@rol</span>,t:true},
  {re:/<id:(browse|customize|guide|linked-roles)>/g,fn:(_,id)=>{const ch=ID_CH[id];return ch?<span style={M_S}>{ch.icon} {ch.label}</span>:<span style={M_S}>{id}</span>;},t:true},
  {re:/@(everyone|here)\b/g,fn:(_,w)=><span style={ME_S}>@{w}</span>,t:true},
  {re:/@([a-zA-Z0-9_.]{1,32})\b/g,fn:(_,w)=><span style={M_S}>@{w}</span>,t:true},
  {re:/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,fn:(_,lb,url)=><a href={url}target="_blank"rel="noreferrer"style={{color:'#00aafc',textDecoration:'none'}}>{lb}</a>,t:true},
  {re:/(https?:\/\/[^\s<>)"]+)/g,fn:(_,u)=><a href={u}target="_blank"rel="noreferrer"style={{color:'#00aafc',textDecoration:'none'}}>{u}</a>,t:true},
];

let _k=0;
function applyInline(text:string,pats:IPat[]):React.ReactNode[]{
  if(!text||!pats.length)return[<React.Fragment key={_k++}>{renderTwemoji(text)}</React.Fragment>];
  const{re,fn,t}=pats[0];const rest=pats.slice(1);
  const fresh=new RegExp(re.source,'g');const out:React.ReactNode[]=[];let last=0,m:RegExpExecArray|null;
  while((m=fresh.exec(text))!==null){
    if(m.index>last)out.push(...applyInline(text.slice(last,m.index),rest));
    const g1=t?(m[1]??''):(applyInline(m[1]??'',rest) as any);
    out.push(<React.Fragment key={_k++}>{fn(m[0],g1,m[2]??'')}</React.Fragment>);
    last=m.index+m[0].length;
  }
  if(last<text.length)out.push(...applyInline(text.slice(last),rest));
  return out;
}
function ri(text:string):React.ReactNode{return<>{applyInline(text,IPATS)}</>;}

function renderMd(raw:string):React.ReactNode{
  if(!raw)return null;
  const lines=raw.split('\n');const blocks:React.ReactNode[]=[];let i=0;
  while(i<lines.length){
    const line=lines[i];
    if(line.startsWith('```')){
      const lang=line.slice(3).trim();const cl:string[]=[];i++;
      while(i<lines.length&&!lines[i].startsWith('```')){cl.push(lines[i]);i++;}
      const content=cl.join('\n');
      if(lang==='ansi'){blocks.push(<pre key={_k++}style={ANSI_CB}>{renderAnsi(content)}</pre>);}
      else{blocks.push(<pre key={_k++}style={CB_S}>{content}</pre>);}
      i++;continue;
    }
    if(line.startsWith('>>> ')){const q=[line.slice(4),...lines.slice(i+1)].join('\n');blocks.push(<div key={_k++}style={{display:'flex',margin:'4px 0'}}><div style={{width:4,background:'#4e5058',borderRadius:4,flexShrink:0,marginRight:12}}/><div style={{flex:1,minWidth:0}}>{renderMd(q)}</div></div>);break;}
    if(line.startsWith('-# '))     {blocks.push(<div key={_k++}style={{fontSize:12,color:'#80848e',lineHeight:1.375,fontFamily:EMO}}>{ri(line.slice(3))}</div>);}
    else if(line.startsWith('### ')){blocks.push(<div key={_k++}style={{fontSize:15,fontWeight:700,color:'#f2f3f5',margin:'4px 0 2px',fontFamily:EMO}}>{ri(line.slice(4))}</div>);}
    else if(line.startsWith('## ')) {blocks.push(<div key={_k++}style={{fontSize:18,fontWeight:700,color:'#f2f3f5',margin:'6px 0 2px',fontFamily:EMO}}>{ri(line.slice(3))}</div>);}
    else if(line.startsWith('# '))  {blocks.push(<div key={_k++}style={{fontSize:22,fontWeight:700,color:'#f2f3f5',margin:'8px 0 2px',fontFamily:EMO}}>{ri(line.slice(2))}</div>);}
    else if(line.startsWith('> ')){
      const ql:string[]=[];
      while(i<lines.length&&lines[i].startsWith('> ')){ql.push(lines[i].slice(2));i++;}
      blocks.push(<div key={_k++}style={{display:'flex',margin:'4px 0'}}><div style={{width:4,background:'#4e5058',borderRadius:4,flexShrink:0,marginRight:12}}/><div style={{flex:1,minWidth:0}}>{renderMd(ql.join('\n'))}</div></div>);
      continue;
    }else if(/^( *)[-*] /.test(line)){
      const bm=line.match(/^( *)[-*] (.*)$/)!;
      const indent=bm[1].length;
      const nested=indent>=2;
      blocks.push(<div key={_k++}style={{display:'flex',gap:6,lineHeight:1.375,paddingLeft:nested?Math.min(48,4+indent*9):4,fontFamily:EMO}}><span style={{color:'#b5bac1',flexShrink:0}}>{nested?'◦':'•'}</span><span>{ri(bm[2])}</span></div>);
    }else if(/^\d+\. /.test(line)){
      const dot=line.indexOf('. ');const num=line.slice(0,dot);
      blocks.push(<div key={_k++}style={{display:'flex',gap:6,lineHeight:1.375,paddingLeft:4,fontFamily:EMO}}><span style={{color:'#b5bac1',flexShrink:0,minWidth:16,textAlign:'right'}}>{num}.</span><span>{ri(line.slice(dot+2))}</span></div>);
    }else if(line===''){blocks.push(<div key={_k++}style={{height:6}}/>);}
    else{blocks.push(<div key={_k++}style={{lineHeight:1.375,color:'#dbdee1',fontFamily:EMO}}>{ri(line)}</div>);}
    i++;
  }
  return<>{blocks}</>;
}

// ── Preview ───────────────────────────────────────────────────────────────────

function EmbedPreview({embed}:{embed:DiscordEmbed}){
  const { lang } = useT();
  const locales: Record<string,string> = { es: 'es', en: 'en', pt: 'pt-BR' };
  const bar=colorToHex(embed.color);
  const rows:EmbedField[][]=[];let row:EmbedField[]=[];
  for(const f of embed.fields){if(!f.inline){if(row.length){rows.push(row);row=[];}rows.push([f]);}else{row.push(f);if(row.length===3){rows.push(row);row=[];}}}
  if(row.length)rows.push(row);
  const has=embed.title||embed.description||embed.author_name||embed.fields.length||embed.image||embed.thumbnail||embed.footer_text||embed.timestamp;
  if(!has)return null;
  return(
    <div style={{display:'flex',maxWidth:520,borderRadius:8,overflow:'hidden',background:'#2b2d31',border:'1px solid rgba(255,255,255,0.04)',marginBottom:6}}>
      <div style={{width:4,background:bar,flexShrink:0}}/>
      <div style={{flex:1,padding:'12px 16px 12px 12px',minWidth:0}}>
        <div style={{display:'flex',gap:16}}>
          <div style={{flex:1,minWidth:0}}>
            {embed.author_name&&<div style={{display:'flex',alignItems:'center',gap:7,marginBottom:7}}>
              {embed.author_icon&&<img src={resolvePreviewImg(embed.author_icon)}style={{width:20,height:20,borderRadius:'50%',objectFit:'cover'}}alt=""onError={e=>(e.currentTarget.style.display='none')}/>}
              <span style={{fontSize:13,fontWeight:600,color:'#dbdee1'}}>{embed.author_url?<a href={embed.author_url}target="_blank"rel="noreferrer"style={{color:'inherit',textDecoration:'none'}}>{embed.author_name}</a>:embed.author_name}</span>
            </div>}
            {embed.title&&<div style={{fontSize:15,fontWeight:700,color:embed.url?'#00a8fc':'#dbdee1',marginBottom:6,wordBreak:'break-word'}}>{embed.url?<a href={embed.url}target="_blank"rel="noreferrer"style={{color:'inherit',textDecoration:'none'}}>{ri(embed.title)}</a>:ri(embed.title)}</div>}
            {embed.description&&<div style={{fontSize:14,color:'#dbdee1',lineHeight:1.5,marginBottom:rows.length?8:0,wordBreak:'break-word'}}>{renderMd(embed.description)}</div>}
          </div>
          {embed.thumbnail&&<div style={{flexShrink:0}}><img src={resolvePreviewImg(embed.thumbnail)}style={{width:80,height:80,borderRadius:4,objectFit:'cover'}}alt=""onError={e=>(e.currentTarget.style.display='none')}/></div>}
        </div>
        {rows.length>0&&<div style={{marginTop:8,display:'flex',flexDirection:'column',gap:8}}>
          {rows.map((row,ri2)=>(
            <div key={ri2}style={{display:'grid',gridTemplateColumns:`repeat(${row.length===1&&!row[0].inline?1:row.length},1fr)`,gap:8}}>
              {row.map(f=><div key={f._id}>
                <div style={{fontSize:13,fontWeight:700,color:'#dbdee1',marginBottom:2,wordBreak:'break-word'}}>{ri(f.name)}</div>
                <div style={{fontSize:13,color:'#dbdee1',lineHeight:1.45,wordBreak:'break-word'}}>{renderMd(f.value)}</div>
              </div>)}
            </div>
          ))}
        </div>}
        {embed.image&&<div style={{marginTop:12}}><img src={resolvePreviewImg(embed.image)}style={{maxWidth:'100%',borderRadius:4}}alt=""onError={e=>(e.currentTarget.style.display='none')}/></div>}
        {(embed.footer_text||embed.timestamp)&&<div style={{display:'flex',alignItems:'center',gap:6,marginTop:10}}>
          {embed.footer_icon&&<img src={resolvePreviewImg(embed.footer_icon)}style={{width:16,height:16,borderRadius:'50%'}}alt=""onError={e=>(e.currentTarget.style.display='none')}/>}
          <span style={{fontSize:12,color:'#87898c'}}>{embed.footer_text}{embed.footer_text&&embed.timestamp?' • ':''}{embed.timestamp&&new Date().toLocaleDateString(locales[lang]??'en',{year:'numeric',month:'long',day:'numeric'})}</span>
        </div>}
      </div>
    </div>
  );
}

function MessagePreview({msg,idx,whName,whAvatar,fetchedInfo}:{msg:DiscordMessage;idx:number;whName:string;whAvatar:string;fetchedInfo?:{username:string;avatar:string|null}|null}){
  const { t, lang } = useT();
  const locales: Record<string,string> = { es: 'es', en: 'en', pt: 'pt-BR' };
  const now=new Date().toLocaleTimeString(locales[lang]??'en',{hour:'2-digit',minute:'2-digit'});
  const displayName=whName||fetchedInfo?.username||'Bot';
  const displayAvatar=whAvatar||(fetchedInfo?.avatar??'');
  const hasAny=msg.content.trim()||msg.embeds.some(e=>e.title||e.description||e.author_name||e.image||e.thumbnail||e.footer_text||e.fields.length);
  if(!hasAny)return<div style={{padding:'8px 0',color:'#5c5f66',fontSize:12,fontStyle:'italic'}}>{t('eb_message',idx+1)} - </div>;
  return(
    <div style={{display:'flex',gap:14,fontFamily:EMO,padding:'4px 0 12px',borderBottom:'1px solid #1e1f22',marginBottom:8}}>
      <div style={{flexShrink:0}}>
        <DiscordAvatar src={displayAvatar || null} size={40} alt={displayName} />
      </div>
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:'flex',alignItems:'baseline',gap:8,marginBottom:6}}>
          <span style={{fontSize:15,fontWeight:600,color:'#f2f3f5'}}>{displayName}</span>
          <span style={{fontSize:10,background:'#5865f2',color:'#fff',borderRadius:4,padding:'1px 5px',fontWeight:700,letterSpacing:'.03em',display:'inline-flex',alignItems:'center',gap:2,lineHeight:1.3}}>
            <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 1 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0z"/></svg>
            APP
          </span>
          <span style={{fontSize:12,color:'#949ba4'}}>{now}</span>
        </div>
        {msg.content&&<div style={{fontSize:15,color:'#dbdee1',lineHeight:1.5,marginBottom:6,wordBreak:'break-word'}}>{renderMd(msg.content)}</div>}
        {msg.embeds.map(e=><EmbedPreview key={e._id}embed={e}/>)}
        {/* Link button rows preview */}
        {(msg.rows||[]).filter(r=>r.buttons.some(b=>b.label||b.url)).map(row=>(
          <div key={row._id} style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:8}}>
            {row.buttons.filter(b=>b.label||b.url).map(btn=>(
              <a key={btn._id} href={btn.url||'#'} target="_blank" rel="noreferrer"
                style={{display:'inline-flex',alignItems:'center',gap:7,height:36,padding:'0 14px',background:'#383a40',border:'1px solid rgba(255,255,255,0.08)',borderRadius:8,color:'#f2f3f5',textDecoration:'none',fontSize:14,fontWeight:500,cursor:btn.disabled?'not-allowed':'pointer',opacity:btn.disabled?0.45:1,transition:'background 90ms ease'}}
                onMouseEnter={e=>{if(!btn.disabled)e.currentTarget.style.background='#43464e';}}
                onMouseLeave={e=>{e.currentTarget.style.background='#383a40';}}
                onClick={e=>{if(!btn.url||btn.disabled)e.preventDefault();}}>
                {btn.emoji&&(()=>{const em=parseEmojiInput(btn.emoji);return em?.id?<EmojiImg name={em.name} id={em.id} animated={em.animated}/>:em?.name?<Twemoji emoji={em.name} size={16}/>:null;})()}
                <span>{btn.label||'Button'}</span>
                <Fi name="share-square" style={{fontSize:13,opacity:0.75,marginLeft:1}}/>
              </a>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Form atoms ────────────────────────────────────────────────────────────────

const IS:React.CSSProperties={background:'#1e1f22',border:'1px solid #3f4147',borderRadius:6,color:'#f2f3f5',fontSize:13,padding:'8px 11px',outline:'none',width:'100%',boxSizing:'border-box',fontFamily:'inherit'};
const LS:React.CSSProperties={fontSize:10.5,fontWeight:700,color:'#9ea5ae',textTransform:'uppercase',letterSpacing:'.055em',marginBottom:4,display:'block'};
const IB:React.CSSProperties={background:'none',border:'none',cursor:'pointer',borderRadius:4,padding:'4px 6px',display:'inline-flex',alignItems:'center',justifyContent:'center',lineHeight:1};

function Inp({label,value,onChange,placeholder,type='text',hint,maxLen}:{label?:string;value:string;onChange:(v:string)=>void;placeholder?:string;type?:string;hint?:string;maxLen?:number}){
  const over=maxLen&&value.length>maxLen;
  return(
    <div style={{display:'flex',flexDirection:'column',marginBottom:9}}>
      {(label||hint||maxLen)&&<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:3}}>
        {label&&<label style={LS}>{label}</label>}
        {maxLen&&<span style={{fontSize:10.5,fontWeight:600,color:over?'#f38588':value.length>maxLen*0.85?'#fcc419':'#8b919c'}}>{value.length}/{maxLen}</span>}
      </div>}
      <input type={type}value={value}onChange={e=>onChange(e.target.value)}placeholder={placeholder}style={{...IS,borderColor:over?'#ed4245':undefined}}/>
      {hint&&<span style={{fontSize:10.5,color:'#8b919c',marginTop:3}}>{hint}</span>}
    </div>
  );
}
function Tex({label,value,onChange,placeholder,rows=4,maxLen,toolbar=false}:{label?:string;value:string;onChange:(v:string)=>void;placeholder?:string;rows?:number;maxLen?:number;toolbar?:boolean}){
  const over=maxLen&&value.length>maxLen;
  const taRef=useRef<HTMLTextAreaElement>(null);
  return(
    <div style={{display:'flex',flexDirection:'column',marginBottom:9}}>
      {(label||maxLen)&&<div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:3}}>
        {label&&<label style={LS}>{label}</label>}
        {maxLen&&<span style={{fontSize:10.5,fontWeight:600,color:over?'#f38588':value.length>maxLen*0.85?'#fcc419':'#8b919c'}}>{value.length}/{maxLen}</span>}
      </div>}
      {toolbar&&<FormatToolbar targetRef={taRef} onChange={onChange}/>}
      <AutoTextarea inputRef={taRef} value={value} onChange={onChange} placeholder={placeholder} minLines={Math.max(4, rows)} style={{...IS,borderColor:over?'#ed4245':undefined}}/>
    </div>
  );
}
function Row2({children}:{children:React.ReactNode}){return<div className="grid-2">{children}</div>;}
function Row3({children}:{children:React.ReactNode}){return<div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8}}>{children}</div>;}

function Collapsible({label,icon,children,defaultOpen=false}:{label:string;icon?:string;children:React.ReactNode;defaultOpen?:boolean}){
  const [open,setOpen]=useState(defaultOpen);
  return(
    <div style={{borderTop:'1px solid #3f4147',paddingTop:6,marginTop:6}}>
      <button onClick={()=>setOpen(o=>!o)}style={{background:'none',border:'none',cursor:'pointer',color:open?'#f2f3f5':'#b5bac1',fontSize:11,fontWeight:700,textTransform:'uppercase',letterSpacing:'.05em',padding:'4px 0',display:'flex',alignItems:'center',justifyContent:'flex-start',gap:6,width:'100%',textAlign:'left'}}>
        <span className={`acc-chev${open?' is-open':''}`}><Fi name="angle-small-right" style={{fontSize:14}}/></span>
        {icon&&<Fi name={icon} style={{fontSize:12,color:open?'#c9ced6':'#9ea5ae'}}/>}
        {label}
      </button>
      <SmoothCollapse open={open}>
        <div style={{paddingTop:8}}>{children}</div>
      </SmoothCollapse>
    </div>
  );
}

// ── Embed item ────────────────────────────────────────────────────────────────

function EmbedItem({embed,onChange,onRemove,onDup,onMoveUp,onMoveDown,canUp,canDown}:{
  embed:DiscordEmbed;onChange:(p:Partial<DiscordEmbed>)=>void;onRemove:()=>void;onDup:()=>void;
  onMoveUp:()=>void;onMoveDown:()=>void;canUp:boolean;canDown:boolean;
}){
  const { t } = useT();
  const [open,setOpen]=useState(false);
  const bar=colorToHex(embed.color);
  const label=embed.title?embed.title.slice(0,34)+(embed.title.length>34?'…':''):t('eb_no_title');
  const DTOT=embed.author_name.length+embed.title.length+embed.description.length+embed.fields.reduce((t,f)=>t+f.name.length+f.value.length,0)+embed.footer_text.length;

  const updField=(fid:string,p:Partial<EmbedField>)=>onChange({fields:embed.fields.map(f=>f._id===fid?{...f,...p}:f)});
  const delField=(fid:string)=>onChange({fields:embed.fields.filter(f=>f._id!==fid)});
  const addField=()=>{if(embed.fields.length<25)onChange({fields:[...embed.fields,newField()]});};

  return(
    <div className="eb-embed-card" style={{borderLeft:`4px solid ${bar}`}}>
      {/* Header row */}
      <div className="eb-embed-head" onClick={()=>setOpen(o=>!o)}>
        <span className={`acc-chev${open?' is-open':''}`} style={{color:'#9ea5ae',width:16}}><Fi name="angle-small-right" style={{fontSize:14}}/></span>
        <div style={{flex:1,minWidth:0}}>
          <span style={{fontSize:13,fontWeight:600,color:'#f2f3f5',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',display:'block'}}>{label}</span>
        </div>
        <div style={{display:'flex',alignItems:'center',gap:2,flexShrink:0}}onClick={e=>e.stopPropagation()}>
          <span style={{fontSize:10.5,fontWeight:700,color:DTOT>6000?'#f38588':DTOT>5000?'#fcc419':'#9ea5ae',background:'#1e1f22',border:'1px solid #3f4147',borderRadius:99,padding:'1px 6px',marginRight:4,fontVariantNumeric:'tabular-nums'}}>{DTOT}</span>
          <button className="eb-icon-btn" onClick={onMoveUp}disabled={!canUp}title="Move up"><Fi name="arrow-up" style={{fontSize:13}}/></button>
          <button className="eb-icon-btn" onClick={onMoveDown}disabled={!canDown}title="Move down"><Fi name="arrow-down" style={{fontSize:13}}/></button>
          <button className="eb-icon-btn" onClick={onDup}title="Duplicate"><Fi name="copy" style={{fontSize:13}}/></button>
          <button className="eb-icon-btn danger" onClick={()=>{if(confirm(t('eb_confirm_embed')))onRemove();}}title="Delete"><Fi name="trash" style={{fontSize:13}}/></button>
        </div>
      </div>

      <SmoothCollapse open={open}>
        <div style={{padding:'0 12px 12px',borderTop:'1px solid #35373e'}}>
          <div style={{height:10}}/>

          {/* Color */}
          <div style={{display:'flex',flexDirection:'column',marginBottom:10}}>
            <label style={LS}>{t('eb_color')}</label>
            <div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}>
              <input type="color"value={colorToHex(embed.color)}onChange={e=>onChange({color:hexToColor(e.target.value)})}style={{width:36,height:30,border:'1px solid #3f4147',borderRadius:6,cursor:'pointer',padding:2,background:'#1e1f22',flexShrink:0}}/>
              <input value={colorToHex(embed.color)}onChange={e=>{const v=e.target.value;if(/^#[0-9a-fA-F]{6}$/.test(v))onChange({color:hexToColor(v)});}}style={{...IS,width:92,fontFamily:'monospace',padding:'6px 8px'}}placeholder="#5865f2"/>
              <div style={{display:'flex',gap:5,flexWrap:'wrap',alignItems:'center'}}>
                {['#5865f2','#57f287','#fee75c','#eb459e','#ed4245','#ff7b00','#2aa198'].map(c=>(
                  <div key={c}className={`eb-swatch${colorToHex(embed.color)===c?' active':''}`}onClick={()=>onChange({color:hexToColor(c)})}style={{background:c}}/>
                ))}
                <button onClick={()=>onChange({color:null})}style={{background:'#1e1f22',border:'1px solid #3f4147',borderRadius:5,color:'#9ea5ae',cursor:'pointer',fontSize:10.5,fontWeight:600,padding:'4px 8px',minHeight:0}}>{t('eb_no_color')}</button>
              </div>
            </div>
          </div>

          {/* Author */}
          <Collapsible label={t('eb_author')} icon="user">
            <Inp label={t('eb_author_name')}value={embed.author_name}onChange={v=>onChange({author_name:v})}placeholder={t('eb_author_name')}maxLen={256}/>
            <Row2>
              <Inp label={t('eb_author_url')}value={embed.author_url}onChange={v=>onChange({author_url:v})}placeholder="https://..."/>
              <Inp label={t('eb_author_icon')}value={embed.author_icon}onChange={v=>onChange({author_icon:v})}placeholder="https://..."/>
            </Row2>
          </Collapsible>

          {/* Title + URL */}
          <div style={{height:6}}/>
          <Inp label={t('eb_title_f')}value={embed.title}onChange={v=>onChange({title:v})}placeholder={t('eb_title_f')}maxLen={256}/>
          <Inp label={t('eb_title_url')}value={embed.url}onChange={v=>onChange({url:v})}placeholder={t('eb_title_url_hint')}/>

          {/* Description */}
          <Tex label={t('eb_description')}value={embed.description}onChange={v=>onChange({description:v})}placeholder={t('eb_desc_ph')}rows={4}maxLen={4096}toolbar/>

          {/* Fields */}
          <Collapsible label={t('eb_fields',embed.fields.length)}icon="list"defaultOpen={embed.fields.length>0}>
            {embed.fields.map((f,fi)=>(
              <div key={f._id}style={{background:'#1e1f22',borderRadius:7,padding:'10px',marginBottom:7,border:'1px solid #3f4147'}}>
                <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:6}}>
                  <span style={{fontSize:10.5,color:'#9ea5ae',fontWeight:700,flex:1}}>{t('eb_field_n',fi+1)}</span>
                  <label style={{display:'flex',alignItems:'center',gap:5,fontSize:11.5,color:'#c8ccd2',cursor:'pointer',marginRight:4}}>
                    <input type="checkbox"checked={f.inline}onChange={e=>updField(f._id,{inline:e.target.checked})}style={{width:'auto',margin:0}}/>{t('eb_inline')}
                  </label>
                  <button className="eb-icon-btn" onClick={()=>{const arr=[...embed.fields];arr.splice(fi,0,{...f,_id:uid()});onChange({fields:arr});}}title="Duplicate"><Fi name="copy" style={{fontSize:12}}/></button>
                  <button className="eb-icon-btn danger" onClick={()=>delField(f._id)}title="Delete"><Fi name="trash" style={{fontSize:12}}/></button>
                </div>
                <Inp value={f.name}onChange={v=>updField(f._id,{name:v})}placeholder={t('eb_field_name_ph')}maxLen={256}/>
                <Tex value={f.value}onChange={v=>updField(f._id,{value:v})}placeholder={t('eb_field_value_ph')}rows={4}maxLen={1024}toolbar/>
              </div>
            ))}
            <button className="eb-ghost-btn" onClick={addField}disabled={embed.fields.length>=25}>
              <Fi name="plus" style={{fontSize:13}}/>{t('eb_add_field')}
            </button>
          </Collapsible>

          {/* Images */}
          <Collapsible label={t('eb_images')} icon="picture">
            <div style={{display:'flex',flexDirection:'column',gap:10}}>
              <div>
                <Inp label={t('eb_image')}value={embed.image}onChange={v=>onChange({image:v})}placeholder="https://... or attachment://image.png"/>
                <FileDropzone
                  value={embed.image}
                  onChange={url=>onChange({image:url})}
                  accept="image/*"
                  label="Drag an image or click"
                  hint="PNG, JPG, GIF, or WebP · Max 10 MB"
                  onError={msg=>addToast(msg,'err')}
                />
              </div>
              <div>
                <Inp label={t('eb_thumbnail')}value={embed.thumbnail}onChange={v=>onChange({thumbnail:v})}placeholder="https://... or attachment://thumb.png"/>
                <FileDropzone
                  value={embed.thumbnail}
                  onChange={url=>onChange({thumbnail:url})}
                  accept="image/*"
                  label="Drag a thumbnail or click"
                  hint="PNG, JPG, GIF, or WebP · Max 10 MB"
                  onError={msg=>addToast(msg,'err')}
                />
              </div>
            </div>
          </Collapsible>

          {/* Footer */}
          <Collapsible label={t('eb_footer')} icon="info">
            <Inp label={t('eb_footer_text')}value={embed.footer_text}onChange={v=>onChange({footer_text:v})}placeholder={t('eb_footer_text')}maxLen={2048}/>
            <Inp label={t('eb_footer_icon')}value={embed.footer_icon}onChange={v=>onChange({footer_icon:v})}placeholder="https://..."/>
            <label style={{display:'flex',alignItems:'center',gap:7,fontSize:12,color:'#b5bac1',cursor:'pointer',marginTop:2}}>
              <input type="checkbox"checked={embed.timestamp}onChange={e=>onChange({timestamp:e.target.checked})}style={{width:'auto',margin:0}}/>
              {t('eb_timestamp')}
            </label>
          </Collapsible>

          {/* ANSI helper */}
          <Collapsible label={t('eb_ansi')} icon="palette">
            <div style={{fontSize:11,color:'#9ea5ae',lineHeight:1.6}}>
              {t('eb_ansi_tip')} <code style={{background:'#1e1f22',border:'1px solid #3f4147',color:'#dbdee1',padding:'1px 5px',borderRadius:3,fontSize:10}}>{`\`\`\`ansi`}</code><br/>
              Color codes: <span style={{color:'#dc322f'}}>31</span> <span style={{color:'#859900'}}>32</span> <span style={{color:'#b58900'}}>33</span> <span style={{color:'#268bd2'}}>34</span> <span style={{color:'#d33682'}}>35</span> <span style={{color:'#2aa198'}}>36</span> <span style={{color:'#dcddde'}}>37</span><br/>
              Modifiers: <code style={{background:'#1e1f22',border:'1px solid #3f4147',color:'#dbdee1',padding:'1px 5px',borderRadius:3,fontSize:10}}>1</code>=bold <code style={{background:'#1e1f22',border:'1px solid #3f4147',color:'#dbdee1',padding:'1px 5px',borderRadius:3,fontSize:10}}>2</code>=dim <code style={{background:'#1e1f22',border:'1px solid #3f4147',color:'#dbdee1',padding:'1px 5px',borderRadius:3,fontSize:10}}>4</code>=underline <code style={{background:'#1e1f22',border:'1px solid #3f4147',color:'#dbdee1',padding:'1px 5px',borderRadius:3,fontSize:10}}>0</code>=reset
            </div>
            <pre style={{...ANSI_CB,fontSize:11,marginTop:6}}>{renderAnsi(`\x1b[1;32mGreen bold\x1b[0m  \x1b[2;33mYellow dim\x1b[0m  \x1b[4;34mBlue underline\x1b[0m\n\x1b[1;45m\x1b[1;37m purple bg \x1b[0m  \x1b[2;31mRed dim\x1b[0m`)}</pre>
          </Collapsible>
        </div>
      </SmoothCollapse>
    </div>
  );
}

// ── Message section ───────────────────────────────────────────────────────────

function MessageSection({msg,onChange,onRemove,onDup,index,total,forceCollapse,disabled,onToggleDisabled}:{
  msg:DiscordMessage;onChange:(p:Partial<DiscordMessage>)=>void;onRemove:()=>void;onDup:()=>void;index:number;total:number;forceCollapse?:boolean;disabled?:boolean;onToggleDisabled?:()=>void;
}){
  const { t } = useT();
  const [open,setOpen]=useState(true);
  const effectiveOpen=forceCollapse?false:open;
  const contentRef=useRef<HTMLTextAreaElement>(null);
  const preview=msg.content.trim().slice(0,50)||(msg.embeds[0]?.title?msg.embeds[0].title.slice(0,50):'');
  const LIMIT=2000;const len=msg.content.length;
  const rows=msg.rows||[];

  const updRow=(rid:string,patch:Partial<ButtonRow>)=>onChange({rows:rows.map(r=>r._id===rid?{...r,...patch}:r)});
  const delRow=(rid:string)=>onChange({rows:rows.filter(r=>r._id!==rid)});
  const addRow=()=>{if(rows.length>=5){addToast(t('eb_max_rows'),'warn');return;}onChange({rows:[...rows,newRow()]});};
  const updBtn=(rid:string,bid:string,p:Partial<LinkButton>)=>updRow(rid,{buttons:rows.find(r=>r._id===rid)!.buttons.map(b=>b._id===bid?{...b,...p}:b)});
  const delBtn=(rid:string,bid:string)=>updRow(rid,{buttons:rows.find(r=>r._id===rid)!.buttons.filter(b=>b._id!==bid)});
  const addBtn=(rid:string)=>{const r=rows.find(x=>x._id===rid)!;if(r.buttons.length>=5){addToast(t('eb_max_btns_row'),'warn');return;}updRow(rid,{buttons:[...r.buttons,newBtn()]});};

  const updateEmbed=(eid:string,patch:Partial<DiscordEmbed>)=>onChange({embeds:msg.embeds.map(e=>e._id===eid?{...e,...patch}:e)});
  const removeEmbed=(eid:string)=>onChange({embeds:msg.embeds.filter(e=>e._id!==eid)});
  const dupEmbed=(eid:string)=>{
    const idx=msg.embeds.findIndex(e=>e._id===eid);if(idx===-1)return;
    const copy={...msg.embeds[idx],_id:uid(),fields:msg.embeds[idx].fields.map(f=>({...f,_id:uid()}))};
    const arr=[...msg.embeds];arr.splice(idx+1,0,copy);onChange({embeds:arr});
  };
  const moveEmbed=(idx:number,dir:-1|1)=>{
    const arr=[...msg.embeds];const t=idx+dir;if(t<0||t>=arr.length)return;
    [arr[idx],arr[t]]=[arr[t],arr[idx]];onChange({embeds:arr});
  };

  return(
    <div className={`eb-msg-card${disabled?' is-disabled':''}`}>
      <div className="eb-msg-head" onClick={()=>setOpen(o=>!o)}>
        <span className={`acc-chev${effectiveOpen?' is-open':''}`} style={{color:'#9ea5ae',width:16}}><Fi name="angle-small-right" style={{fontSize:14}}/></span>
        <div style={{flex:1,minWidth:0}}>
          <span style={{fontSize:12.5,fontWeight:700,color:disabled?'#6d7179':'#f2f3f5',textDecoration:disabled?'line-through':'none'}}>{t('eb_message',index+1)}</span>
          {preview&&!disabled&&<span style={{fontSize:11.5,color:'#8b919c',marginLeft:6,overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',maxWidth:170,display:'inline-block',verticalAlign:'bottom'}}> - {preview}</span>}
        </div>
        <div style={{display:'flex',alignItems:'center',gap:2}}onClick={e=>e.stopPropagation()}>
          {total>1&&onToggleDisabled&&(
            <button className="eb-icon-btn" style={{color:disabled?'#f38588':'#57f287'}}onClick={onToggleDisabled}title={disabled?'Include in send':'Exclude from send'}>
              <Fi name={disabled?'cross':'check'} style={{fontSize:13}}/>
            </button>
          )}
          <button className="eb-icon-btn" onClick={onDup}title="Duplicate message"><Fi name="copy" style={{fontSize:13}}/></button>
          {total>1&&<button className="eb-icon-btn danger" onClick={()=>{if(confirm(t('eb_confirm_msg')))onRemove();}}title="Delete message"><Fi name="trash" style={{fontSize:13}}/></button>}
        </div>
      </div>

      <SmoothCollapse open={effectiveOpen}>
        <div style={{padding:'12px',background:'#2b2d31'}}>
          {/* Content */}
          <div style={{display:'flex',flexDirection:'column',marginBottom:12}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:4}}>
              <label style={LS}>{t('eb_content')}</label>
              <span style={{fontSize:10.5,fontWeight:600,fontVariantNumeric:'tabular-nums',color:len>LIMIT?'#f38588':len>LIMIT*0.85?'#fcc419':'#8b919c'}}>{len}/{LIMIT}</span>
            </div>
            <FormatToolbar targetRef={contentRef} onChange={v=>onChange({content:v})}/>
            <AutoTextarea inputRef={contentRef} value={msg.content} onChange={v=>onChange({content:v})}
              placeholder={t('eb_content_ph')} minLines={4}
              style={{...IS,borderColor:len>LIMIT?'#ed4245':undefined}}/>
          </div>

          {/* Embed list */}
          {msg.embeds.map((e,ei)=>(
            <EmbedItem key={e._id}embed={e}canUp={ei>0}canDown={ei<msg.embeds.length-1}
              onChange={p=>updateEmbed(e._id,p)}
              onRemove={()=>removeEmbed(e._id)}
              onDup={()=>dupEmbed(e._id)}
              onMoveUp={()=>moveEmbed(ei,-1)}
              onMoveDown={()=>moveEmbed(ei,1)}
            />
          ))}

          {/* Add embed button */}
          <button className="eb-ghost-btn" style={{marginTop:6}} onClick={()=>{if(msg.embeds.length>=10){addToast(t('eb_max_embeds'),'warn');return;}onChange({embeds:[...msg.embeds,newEmbed()]});}}
            disabled={msg.embeds.length>=10}>
            <Fi name="plus" style={{fontSize:13}}/>{t('eb_add_embed',msg.embeds.length)}
          </button>

          {/* Link button rows */}
          <div style={{marginTop:10,borderTop:'1px solid #35373e',paddingTop:10}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:rows.length?6:0}}>
              <span style={{...LS,marginBottom:0}}>{t('eb_link_btns',rows.length,5)}</span>
              <button className="btn-secondary" onClick={addRow}disabled={rows.length>=5}style={{color:rows.length>=5?'#6d7179':'#57f287',fontSize:11,fontWeight:700,padding:'4px 9px',minHeight:0}}>
                {t('eb_add_row')}
              </button>
            </div>
            {rows.length>0&&(
              <div style={{fontSize:10.5,color:'#8b919c',marginBottom:8,lineHeight:1.4}}>
                Link buttons only (URL required). Emoji: <code style={{background:'#1e1f22',border:'1px solid #3f4147',borderRadius:3,padding:'0 4px',color:'#dbdee1'}}>😀</code>, <code style={{background:'#1e1f22',border:'1px solid #3f4147',borderRadius:3,padding:'0 4px',color:'#dbdee1'}}>&lt;:name:id&gt;</code>, or <code style={{background:'#1e1f22',border:'1px solid #3f4147',borderRadius:3,padding:'0 4px',color:'#dbdee1'}}>name:id</code>
              </div>
            )}
            {rows.map((row,ri)=>(
              <div key={row._id} style={{background:'#23252a',borderRadius:7,padding:'10px',marginBottom:7,border:'1px solid #3f4147'}}>
                <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:7}}>
                  <span style={{fontSize:10.5,color:'#9ea5ae',fontWeight:700,flex:1}}>{t('eb_btn_row_n',ri+1)}</span>
                  <button className="btn-secondary" onClick={()=>addBtn(row._id)}disabled={row.buttons.length>=5}style={{fontSize:11,fontWeight:600,padding:'3px 8px',minHeight:0}}>{t('eb_add_link_btn')}</button>
                  <button className="eb-icon-btn danger" onClick={()=>delRow(row._id)}title="Delete row"><Fi name="trash" style={{fontSize:12}}/></button>
                </div>
                {row.buttons.map((btn,bi)=>(
                  <div key={btn._id} style={{display:'flex',gap:5,alignItems:'flex-start',marginBottom:6}}>
                    <div style={{flex:1,display:'flex',flexDirection:'column',gap:4,minWidth:0}}>
                      <div style={{display:'flex',gap:5}}>
                        <input value={btn.label}onChange={e=>updBtn(row._id,btn._id,{label:e.target.value})}placeholder={t('eb_btn_label_ph')}style={{...IS,flex:1,padding:'6px 9px',fontSize:12}}/>
                        <input value={btn.emoji}onChange={e=>updBtn(row._id,btn._id,{emoji:e.target.value})}placeholder={t('eb_btn_emoji_ph')}title="Unicode emoji, <:name:id>, <a:name:id>, or name:id"style={{...IS,width:138,padding:'6px 9px',fontSize:12}}/>
                      </div>
                      <input value={btn.url}onChange={e=>updBtn(row._id,btn._id,{url:e.target.value})}placeholder={t('eb_btn_url_ph')}style={{...IS,padding:'6px 9px',fontSize:12}}/>
                    </div>
                    <button className="eb-icon-btn danger" style={{marginTop:2}} onClick={()=>delBtn(row._id,btn._id)}title="Delete button"><Fi name="trash" style={{fontSize:12}}/></button>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </SmoothCollapse>
    </div>
  );
}

// ── App ───────────────────────────────────────────────────────────────────────

let openedFromPetto=false;

// A Discord message body as one of the builder's messages. Returns null when there is nothing to show.
function messageFromPayload(payload:ImportedPayload):DiscordMessage|null{
  if(!(payload.embeds||payload.content||payload.components))return null;
  return {
      _id:uid(),
      content:payload.content||'',
      rows:(payload.components||[]).filter((c:any)=>c.type===1&&Array.isArray(c.components)).map((row:any)=>({
        _id:uid(),
        buttons:row.components.filter((b:any)=>b.style===5).map((b:any)=>({
          _id:uid(),label:b.label||'',url:b.url||'',emoji:formatEmojiInput(b.emoji),disabled:!!b.disabled,
        }))
      })),
      embeds:(payload.embeds||[]).map((e:any)=>({
        _id:uid(),
        color:e.color??null,
        author_name:e.author?.name||'',author_url:e.author?.url||'',author_icon:e.author?.icon_url||'',
        title:e.title||'',url:e.url||'',description:e.description||'',
        fields:(e.fields||[]).map((f:any)=>({_id:uid(),name:f.name||'',value:f.value||'',inline:!!f.inline})),
        image:e.image?.url||'',thumbnail:e.thumbnail?.url||'',
        footer_text:e.footer?.text||'',footer_icon:e.footer?.icon_url||'',timestamp:!!e.timestamp,
      })),
    };
}

const EMBED_DRAFT_KEY = 'dcb_embed_draft';

function loadState():AppState{
  try{
    const h=typeof window!=='undefined'?window.location.hash.slice(1):'';
    if(h.startsWith('import=')){
      // A message sent from the Petto dashboard, as a share code.
      const template=decodePettoCode(decodeURIComponent(h.slice(7)));
      const message=template?messageFromPayload(templateToPayload(template)):null;
      if(message){openedFromPetto=true;return {messages:[message]};}
    }
    if(h){
      const s=decodeState(h) as any;
      if(s?.messages){
        return {messages:(s.messages as any[]).map(m=>({...m,rows:m.rows||[]}))};
      }
    }
    if(typeof window!=='undefined'){
      const saved=localStorage.getItem(EMBED_DRAFT_KEY);
      if(saved){
        const s=JSON.parse(saved) as any;
        if(Array.isArray(s?.messages)&&s.messages.length){
          return {messages:(s.messages as any[]).map(m=>({...m,rows:m.rows||[]}))};
        }
      }
    }
  }catch{}
  return makeExample();
}

export default function EmbedBuilder(){
  return <I18nProvider><EmbedBuilderCore/></I18nProvider>;
}

function EmbedBuilderCore(){
  const { t } = useT();
  const [state,setState]=useState<AppState>(()=>({messages:[newMessage()]}));
  const [mode,setMode]=useState<SendMode>('webhook');
  const [token,setToken]=useState('');
  const [channelId,setChannelId]=useState('');
  const [webhookUrl,setWebhookUrl]=useState('');
  const [whName,setWhName]=useState('');
  const [whAvatar,setWhAvatar]=useState('');
  const [threadId,setThreadId]=useState('');
  const [messageId,setMessageId]=useState('');
  const [replyId,setReplyId]=useState('');
  const [sending,setSending]=useState(false);
  const [progress,setProgress]=useState('');
  const [status,setStatus]=useState<{msg:string;kind:'ok'|'err'|'info'}|null>(null);
  const [changelogOpen,setChangelogOpen]=useState(false);
  const [historyOpen,setHistoryOpen]=useState(false);
  const [templatesOpen,setTemplatesOpen]=useState(false);
  const [importOpen,setImportOpen]=useState(false);
  const [mobileTab,setMobileTab]=useState<'setup'|'edit'|'preview'>('edit');
  const [compactAll,setCompactAll]=useState(false);
  const [disabledMsgs,setDisabledMsgs]=useState<Set<string>>(new Set());
  const [diffOpen,setDiffOpen]=useState(false);
  const [whAppearanceOpen,setWhAppearanceOpen]=useState(false);
  const [webhookFetchedInfo,setWebhookFetchedInfo]=useState<{username:string;avatar:string|null}|null>(null);
  const [botFetchedInfo,setBotFetchedInfo]=useState<{username:string;avatar:string|null}|null>(null);
  const [securityWarning,setSecurityWarning]=useState<'token'|'webhook'|null>(null);
  const diffSnapshotRef=useRef<unknown>(null);
  const warnedRef=useRef(new Set<string>());
  const previewRef=useRef<HTMLDivElement>(null);
  const loaded=useRef(false);

  useEffect(()=>{
    if(loaded.current)return;loaded.current=true;
    setState(loadState());
    try{
      setToken(localStorage.getItem('dcb_token')||'');
      setChannelId(localStorage.getItem('dcb_channel')||'');
      setWebhookUrl(localStorage.getItem('dcb_webhook')||'');
      setMode((localStorage.getItem('dcb_mode') as SendMode)||'webhook');
      setWhName(localStorage.getItem('dcb_wh_name')||'');
      setWhAvatar(localStorage.getItem('dcb_wh_avatar')||'');
      const warned=JSON.parse(localStorage.getItem('dcb_security_warned')||'[]');
      warnedRef.current=new Set(warned);
    }catch{}
  },[]);

  useEffect(()=>{
    if(typeof window!=='undefined'){
      window.history.replaceState(null,'','#'+encodeState(state));
      try{localStorage.setItem(EMBED_DRAFT_KEY,JSON.stringify(state));}catch{}
    }
  },[state]);

  const handleCredentialFocus=(type:'token'|'webhook')=>{
    const isEmpty=type==='token'?!token:!webhookUrl;
    if(isEmpty&&!warnedRef.current.has(type)){
      warnedRef.current.add(type);
      try{localStorage.setItem('dcb_security_warned',JSON.stringify([...warnedRef.current]));}catch{}
      setSecurityWarning(type);
    }
  };

  // auto-fetch webhook info for preview
  useEffect(()=>{
    if(mode!=='webhook'||!webhookUrl.includes('/api/webhooks/')){setWebhookFetchedInfo(null);return;}
    const id=setTimeout(()=>{
      fetch('/api/webhook-info',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({webhookUrl})})
        .then(r=>r.ok?r.json():null)
        .then((d:any)=>{if(d?.username)setWebhookFetchedInfo({username:d.username,avatar:d.avatar??null});})
        .catch(()=>{});
    },800);
    return()=>clearTimeout(id);
  },[webhookUrl,mode]);

  // auto-fetch bot info for preview (bot token mode)
  useEffect(()=>{
    if(mode!=='bot'||!token||token.length<20){setBotFetchedInfo(null);return;}
    const id=setTimeout(async()=>{
      try{
        const res=await fetch(`/api/bot-info?token=${encodeURIComponent(token)}`);
        if(res.ok)setBotFetchedInfo(await res.json());
        else setBotFetchedInfo(null);
      }catch{setBotFetchedInfo(null);}
    },800);
    return()=>clearTimeout(id);
  },[token,mode]);

  // snapshot for diff: capture state when messageId is first set
  const prevMsgId=useRef('');
  useEffect(()=>{
    if(messageId&&messageId!==prevMsgId.current){
      diffSnapshotRef.current=JSON.parse(JSON.stringify(state.messages.map(m=>serializeMessage(m,whName,whAvatar))));
    }
    if(!messageId)diffSnapshotRef.current=null;
    prevMsgId.current=messageId;
  },[messageId]);

  // keyboard shortcuts
  useEffect(()=>{
    const handler=(e:KeyboardEvent)=>{
      if(!e.ctrlKey&&!e.metaKey)return;
      const tag=(e.target as HTMLElement)?.tagName;
      if(tag==='INPUT'||tag==='TEXTAREA'){if(e.key==='Enter'){e.preventDefault();handleSend();}return;}
      if(e.key==='s'){e.preventDefault();handleExport();}
      if(e.key==='Enter'){e.preventDefault();handleSend();}
    };
    document.addEventListener('keydown',handler);
    return()=>document.removeEventListener('keydown',handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[sending,state,mode,token,channelId,webhookUrl,threadId,messageId,whName,whAvatar]);

  const sv=(k:string,v:string)=>{try{localStorage.setItem(k,v);}catch{}};

  const updateMsg=useCallback((mid:string,patch:Partial<DiscordMessage>)=>
    setState(s=>({messages:s.messages.map(m=>m._id===mid?{...m,...patch}:m)})),[]);
  const removeMsg=useCallback((mid:string)=>
    setState(s=>({messages:s.messages.filter(m=>m._id!==mid)})),[]);
  const dupMsg=useCallback((mid:string)=>{
    setState(s=>{
      const idx=s.messages.findIndex(m=>m._id===mid);if(idx===-1)return s;
      const orig=s.messages[idx];
      const copy:DiscordMessage={...orig,_id:uid(),
        embeds:orig.embeds.map(e=>({...e,_id:uid(),fields:e.fields.map(f=>({...f,_id:uid()}))})),
        rows:(orig.rows||[]).map(r=>({...r,_id:uid(),buttons:r.buttons.map(b=>({...b,_id:uid()}))})),
      };
      const arr=[...s.messages];arr.splice(idx+1,0,copy);return{messages:arr};
    });
  },[]);

  const handleImport=useCallback((payload:ImportedPayload)=>{
    const message=messageFromPayload(payload);
    const msgs=message?[message]:null;
    if(!msgs){addToast(t('import_err'),'err');return;}
    setState({messages:msgs});
    if(payload.username)setWhName(payload.username);
    if(payload.avatar_url)setWhAvatar(payload.avatar_url);
  },[t]);

  // Sends the first enabled message to the Petto dashboard, where it can be saved as a template.
  const handleSendToPetto=()=>{
    const enabled=state.messages.filter(m=>!disabledMsgs.has(m._id));
    const first=enabled[0];
    const payload=first?serializeMessage(first):null;
    if(!payload||(!payload.content&&(!payload.embeds||!payload.embeds.length))){addToast(t('eb_no_content'),'err');return;}
    if(enabled.length>1)addToast(t('petto_multi'),'warn');
    window.open(pettoImportLink(payloadToTemplate(payload)),'_blank','noopener');
  };

  useEffect(()=>{if(openedFromPetto){openedFromPetto=false;addToast(t('petto_imported'),'ok');}},[]);

  const getErr=(data:any)=>`Error ${data.status??''}: ${formatDiscordError(data)}`;

  const toggleDisabledMsg=(id:string)=>setDisabledMsgs(prev=>{const next=new Set(prev);next.has(id)?next.delete(id):next.add(id);return next;});

  const parseMsgId=(v:string)=>{const m=v.match(/\/(\d+)$/);return m?m[1]:v.trim();};

  const handleSend=async()=>{
    const enabledMsgs=state.messages.filter(m=>!disabledMsgs.has(m._id));
    if(!enabledMsgs.length){addToast('No messages selected to send.','err');return;}
    const msgs=enabledMsgs.map(m=>serializeMessage(m,whName,whAvatar));
    if(msgs.every(m=>!m.content&&(!m.embeds||!m.embeds.length)&&(!m.components||!m.components.length))){addToast(t('eb_no_content'),'err');return;}
    const targetMsgId=parseMsgId(messageId);
    if(targetMsgId&&msgs.length>1){addToast(t('eb_only_one_edit'),'warn');return;}
    setSending(true);setStatus({msg:'…',kind:'info'});let ok=0;
    for(let i=0;i<msgs.length;i++){
      const payload=msgs[i];
      if(!payload.content&&(!payload.embeds||!payload.embeds.length)&&(!payload.components||!payload.components.length))continue;
      const atts=collectEmbedAttachments(enabledMsgs[i].embeds);
      const attachMeta=atts.map((a,idx)=>({id:idx,filename:a.name}));
      setProgress(msgs.length>1?`Msg ${i+1}/${msgs.length}…`:'');
      try{
        let res:Response;
        if(mode==='webhook'){
          if(!webhookUrl){addToast(t('eb_err_webhook'),'err');setMobileTab('setup');setSending(false);return;}
          let u:URL;
          try{
            u=new URL(webhookUrl);
          }catch{
            setStatus({msg:t('eb_err_webhook_invalid'),kind:'err'});
            addToast(t('eb_err_webhook_invalid'),'err');
            setSending(false);
            return;
          }
          if(u.pathname.startsWith('/api/webhooks/')){
            u.pathname='/api/v10/webhooks/'+u.pathname.slice('/api/webhooks/'.length);
          }
          u.searchParams.set('wait','true');
          if(Array.isArray(payload.components)&&payload.components.length>0){
            u.searchParams.set('with_components','true');
          }
          if(threadId.trim())u.searchParams.set('thread_id',threadId.trim());
          if(targetMsgId){
            u.pathname=u.pathname+`/messages/${targetMsgId}`;
            // A message that uses components V2 cannot be changed into a normal one: it is told before Discord answers a bare 400.
            const current=await fetch(u.toString()).then(r=>r.ok?r.json():null).catch(()=>null) as any;
            if(current&&typeof current.flags==='number'&&(current.flags&(1<<15))){const m=t('eb_v2_message');setStatus({msg:m,kind:'err'});addToast(m,'err');setSending(false);return;}
          }
          const whBody:any={...payload};
          if(replyId.trim()&&!targetMsgId)whBody.message_reference={message_id:replyId.trim(),fail_if_not_exists:false};
          if(atts.length>0){
            whBody.attachments=attachMeta;
            const fd=new FormData();
            fd.append('payload_json',JSON.stringify(whBody));
            atts.forEach((a,idx)=>fd.append(`files[${idx}]`,a.file,a.name));
            res=await fetch(u.toString(),{method:targetMsgId?'PATCH':'POST',body:fd});
          }else{
            res=await fetch(u.toString(),{method:targetMsgId?'PATCH':'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(whBody)});
          }
        }else{
          if(!token||!channelId){addToast(t('eb_err_creds'),'err');setMobileTab('setup');setSending(false);return;}
          const apiBody={...payload,token,channelId,threadId:threadId||undefined,messageId:targetMsgId||undefined,replyId:replyId.trim()||undefined};
          if(atts.length>0){
            const fd=new FormData();
            fd.append('payload',JSON.stringify({...apiBody,attachments:attachMeta}));
            atts.forEach((a,idx)=>fd.append(`files[${idx}]`,a.file,a.name));
            res=await fetch('/api/embed-send',{method:'POST',body:fd});
          }else{
            res=await fetch('/api/embed-send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(apiBody)});
          }
        }
        const data=await res.json() as any;
        if(!res.ok&&data?.code==='v2_message'){const m=t('eb_v2_message');setStatus({msg:m,kind:'err'});addToast(m,'err');setSending(false);return;}
        if(!res.ok){const msg=getErr({...data,status:res.status});setStatus({msg,kind:'err'});addToast(msg,'err');setSending(false);return;}
        ok++;if(msgs.length===1)setStatus({msg:`✓ ${t('eb_sent',data.id)}`,kind:'ok'});
        if(data.id)recordSend({id:data.id+Date.now(),msgId:data.id,mode});
      }catch(e){const msg=`Network error: ${e}`;setStatus({msg,kind:'err'});addToast(msg,'err');setSending(false);return;}
    }
    if(ok>1){const m=`✓ ${t('eb_sent_multi',ok)}`;setStatus({msg:m,kind:'ok'});addToast(m,'ok');}
    setProgress('');setSending(false);
  };

  const handleExportPng=async()=>{
    const el=previewRef.current;if(!el)return;
    addToast(t('export_png'),'info');
    const h2c=(await import('html2canvas')).default;
    const canvas=await h2c(el,{backgroundColor:'#313338',scale:2,useCORS:true,logging:false});
    const a=document.createElement('a');
    a.href=canvas.toDataURL('image/png');
    a.download='discord-preview.png';
    a.click();
  };

  const handleExport=()=>{
    const msgs=state.messages.map(m=>serializeMessage(m,whName,whAvatar));
    const out=msgs.length===1?msgs[0]:msgs;
    const blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);const a=document.createElement('a');
    a.href=url;a.download='embed.json';a.click();URL.revokeObjectURL(url);
    addToast(t('eb_exported'),'ok');
  };

  const totalEmbeds=state.messages.reduce((t,m)=>t+m.embeds.length,0);

  return(
    <div id="root">
      <ToastContainer/>
      {changelogOpen&&<ChangelogModal onClose={()=>setChangelogOpen(false)}/>}
      {historyOpen&&<SendHistoryModal onClose={()=>setHistoryOpen(false)} onLoadId={id=>setMessageId(id)}/>}
      {templatesOpen&&<TemplatesModal currentState={state} onLoad={s=>setState(s as AppState)} onClose={()=>setTemplatesOpen(false)}/>}
      {importOpen&&<ImportModal onImport={handleImport} onClose={()=>setImportOpen(false)}/>}
      {whAppearanceOpen&&<WebhookAppearanceModal webhookUrl={webhookUrl} overrideName={whName} overrideAvatar={whAvatar} onSave={(n,a)=>{setWhName(n);setWhAvatar(a);sv('dcb_wh_name',n);sv('dcb_wh_avatar',a);}} onClose={()=>setWhAppearanceOpen(false)}/>}
      {diffOpen&&<DiffModal original={diffSnapshotRef.current} current={state.messages.map(m=>serializeMessage(m,whName,whAvatar))} onClose={()=>setDiffOpen(false)}/>}

      {/* Security warning */}
      {securityWarning&&(
        <div className="modal-overlay">
          <div className="modal"style={{width:420}}>
            <div className="modal-header">
              <div className="modal-header-icon"style={{background:'rgba(252,196,25,.12)',color:'#fcc419'}}><i className="fi fi-sr-triangle-warning"/></div>
              <div className="modal-header-text">
                <h2 style={{color:'#fcc419'}}>{t('security_title')}</h2>
                <p>{securityWarning==='token'?t('security_label_token'):t('security_label_webhook')}</p>
              </div>
            </div>
            <div className="modal-body">
              <div className="tutorial-step">
                <div className="tutorial-step-desc">
                  {securityWarning==='token'?t('security_desc_token'):t('security_desc_webhook')}
                </div>
                <div className="security-tip">
                  <i className="fi fi-sr-lock"/> {t('security_local')}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary"style={{fontSize:12}}onClick={()=>{
                if(securityWarning)warnedRef.current.delete(securityWarning);
                setSecurityWarning(null);
                (document.activeElement as HTMLElement)?.blur();
              }}>{t('cancel')}</button>
              <button style={{background:'#b7950b',color:'#fff',fontSize:12,padding:'6px 16px',borderRadius:6,border:'none',cursor:'pointer',fontWeight:600}}
                onClick={()=>setSecurityWarning(null)}>{t('security_confirm')}</button>
            </div>
          </div>
        </div>
      )}

      <AppSidebar
        activeMode="embed"
        botInfo={mode === 'bot' ? botFetchedInfo : null}
        sending={sending}
        sendLabel={sending ? (progress || t('eb_sending')) : t('eb_send')}
        onSend={handleSend}
        onCopyLink={() => { navigator.clipboard.writeText(window.location.href); addToast(t('copy_link_ok'), 'ok'); }}
        onSendToPetto={handleSendToPetto}
        onOpenImport={() => setImportOpen(true)}
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenChangelog={() => setChangelogOpen(true)}
        compactAll={compactAll}
        onToggleCompact={() => setCompactAll(v => !v)}
        onExportPng={handleExportPng}
        onExportJson={handleExport}
        exportLabel={t('eb_export')}
      />

      <div className="workspace-main">
      <div className="app-body" data-mtab={mobileTab}>
        {/* Left panel */}
        <div className="panel-left panel-wide mp-tree">
          {/* Config */}
          <div className="config-bar mp-cfg">
            <div className="send-mode-toggle">
              <button className={`mode-btn${mode==='bot'?' active':''}`}onClick={()=>{setMode('bot');sv('dcb_mode','bot');}}>
                <i className="fi fi-sr-robot"style={{marginRight:5,fontSize:11}}/>{t('bot_token_mode')}
              </button>
              <button className={`mode-btn${mode==='webhook'?' active':''}`}onClick={()=>{setMode('webhook');sv('dcb_mode','webhook');}}>
                <i className="fi fi-sr-link"style={{marginRight:5,fontSize:11}}/>{t('webhook_mode')}
              </button>
            </div>

            {mode==='bot'?(
              <Row2>
                <div className="field"><label>{t('bot_token_label')}</label><input type="password"value={token}onChange={e=>{setToken(e.target.value);sv('dcb_token',e.target.value);}} onFocus={()=>handleCredentialFocus('token')} placeholder="Bot token…"/></div>
                <div className="field"><label>{t('channel_id')}</label><input value={channelId}onChange={e=>{setChannelId(e.target.value);sv('dcb_channel',e.target.value);}}placeholder="123456…"/></div>
              </Row2>
            ):(
              <>
                <div className="field"><label>{t('webhook_url')}</label><input type="password"value={webhookUrl}onChange={e=>{setWebhookUrl(e.target.value);sv('dcb_webhook',e.target.value);}} onFocus={()=>handleCredentialFocus('webhook')} placeholder="https://discord.com/api/webhooks/…"/>
                  <WebhookManager currentUrl={webhookUrl} onSelect={url=>{setWebhookUrl(url);sv('dcb_webhook',url);}} />
                </div>
                <button onClick={()=>setWhAppearanceOpen(true)} style={{display:'flex',alignItems:'center',gap:8,background:'rgba(88,101,242,.08)',border:'1px solid rgba(88,101,242,.2)',borderRadius:6,padding:'6px 12px',cursor:'pointer',width:'100%',textAlign:'left'}}>
                  <DiscordAvatar src={whAvatar || webhookFetchedInfo?.avatar || null} size={28} alt={whName || webhookFetchedInfo?.username || 'Webhook'} />
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{fontSize:12,fontWeight:600,color:'#f2f3f5',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{whName||webhookFetchedInfo?.username||'Webhook'}</div>
                    <div style={{fontSize:10.5,color:'#9ea5ae'}}>{t('wh_appearance_btn')} →</div>
                  </div>
                </button>
              </>
            )}

            <Row2>
              <div className="field">
                <label style={{display:'flex',alignItems:'center',gap:5}}>{t('thread_id')} <span style={{color:'#8b919c',fontWeight:500,textTransform:'none',fontSize:10.5}}>{t('optional')}</span></label>
                <input value={threadId}onChange={e=>setThreadId(e.target.value.trim())}placeholder={t('thread_placeholder')}/>
              </div>
              <div className="field">
                <label style={{display:'flex',alignItems:'center',gap:5}}>{t('message_id')} <span style={{color:'#8b919c',fontWeight:500,textTransform:'none',fontSize:10.5}}>{t('eb_msg_id_hint')}</span></label>
                <input value={messageId}onChange={e=>setMessageId(e.target.value.trim())}placeholder={t('msg_placeholder')}/>
              </div>
            </Row2>
            {!messageId&&(
              <div className="field">
                <label style={{display:'flex',alignItems:'center',gap:5}}>{t('reply_to')} <span style={{color:'#8b919c',fontWeight:500,textTransform:'none',fontSize:10.5}}>{t('optional')}</span></label>
                <input value={replyId} onChange={e=>setReplyId(e.target.value.trim())} placeholder={t('reply_placeholder')}/>
              </div>
            )}
            {!!(messageId&&diffSnapshotRef.current!=null)&&(
              <button onClick={()=>setDiffOpen(true)}style={{background:'#23252a',border:'1px solid #3f4147',borderLeft:'3px solid #f0b232',borderRadius:6,color:'#f2f3f5',cursor:'pointer',fontSize:11.5,fontWeight:600,padding:'6px 10px',width:'100%',display:'flex',alignItems:'center',justifyContent:'center',gap:6}}>
                <Fi name="bolt" style={{fontSize:12,color:'#f0b232'}}/> {t('diff_title')}
              </button>
            )}
          </div>

          {/* Message list */}
          <div className="panel-body mp-msgs"style={{padding:'10px 12px'}}>
            {state.messages.map((m,mi)=>(
              <MessageSection key={m._id}msg={m}index={mi}total={state.messages.length}
                forceCollapse={compactAll}
                disabled={disabledMsgs.has(m._id)}
                onToggleDisabled={()=>toggleDisabledMsg(m._id)}
                onChange={p=>updateMsg(m._id,p)}
                onRemove={()=>removeMsg(m._id)}
                onDup={()=>dupMsg(m._id)}
              />
            ))}

            <button className="eb-ghost-btn" onClick={()=>{if(state.messages.length>=10){addToast(t('eb_max_msgs'),'warn');return;}setState(s=>({messages:[...s.messages,newMessage()]}));}}
              disabled={state.messages.length>=10}
              style={{marginTop:4,padding:'10px'}}>
              <Fi name="comment-alt" style={{fontSize:13}}/>{t('eb_add_message',state.messages.length)}
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="preview-column mp-preview">
          <div className="preview-chrome">
            <span className="preview-chrome-hash"><Fi name="hashtag" /></span>
            <span>preview</span>
            <span className="preview-chrome-sub">Embeds</span>
          </div>
          <div className="preview-scroll" style={{flex:1,overflowY:'auto',padding:'18px 28px'}}>
            <div ref={previewRef} style={{maxWidth:700,margin:'0 auto'}}>
              {state.messages.map((m,mi)=><MessagePreview key={m._id}msg={m}idx={mi}whName={whName}whAvatar={whAvatar}fetchedInfo={mode==='webhook'?webhookFetchedInfo:botFetchedInfo}/>)}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile tab bar (hidden on desktop) */}
      <nav className="mobile-tabs">
        <button className={mobileTab==='setup'?'active':''}onClick={()=>setMobileTab('setup')}><Fi name="settings"/> <span>{t('tab_setup')}</span>{(mode==='bot'?!(token&&channelId):!webhookUrl)&&<b className="tab-dot"/>}</button>
        <button className={mobileTab==='edit'?'active':''}onClick={()=>setMobileTab('edit')}><Fi name="pencil"/> <span>{t('tab_edit')}</span></button>
        <button className={mobileTab==='preview'?'active':''}onClick={()=>setMobileTab('preview')}><Fi name="eye"/> <span>{t('tab_preview')}</span></button>
      </nav>

      {/* Status bar */}
      <div className="status-bar">
        <span className={`msg${status?' '+status.kind:''}`} title={status?.msg ?? ''}>{status?.msg??t('eb_ready')}</span>
        <small>{state.messages.length!==1?t('eb_sb_msgs',state.messages.length):t('eb_sb_msg',state.messages.length)}</small>
        <span className="sb-sep" style={{color:'#6d7179'}}>·</span>
        <small>{totalEmbeds!==1?t('eb_sb_embeds',totalEmbeds):t('eb_sb_embed',totalEmbeds)}</small>
        <span className="sb-sep" style={{color:'#6d7179'}}>·</span>
        <small>{mode==='bot'?t('bot_token_mode'):t('webhook_mode')}</small>
      </div>
      </div>
    </div>
  );
}
