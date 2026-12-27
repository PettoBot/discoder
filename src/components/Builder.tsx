import { useState, useEffect, useCallback, useRef } from 'react';
import { I18nProvider, useT, type TKey } from '../lib/i18n';
import AppSidebar from './AppSidebar';
import type { BuilderState, RootNode } from '../lib/types';
import {
  uid, encodeState, decodeState,
  updateNodeById, removeNodeById, moveNode, findNodeById, addIds, serialize, formatDiscordError,
  newText, newDivider, newSection, newGallery, newFile, newCollapsible, newOverflowMenu,
  newButton, newSelectMenu,
  newUserSelect, newRoleSelect, newMentionSelect, newChannelSelect,
  newActionRow, newContainer, SEL_TYPES,
} from '../lib/utils';
import ComponentTree from './ComponentTree';
import Preview, { type BotInfo } from './Preview';
import PropertyEditor from './PropertyEditor';
import ToastContainer, { addToast } from './ToastSystem';
import WebhookManager from './WebhookManager';
import WelcomeModal, { VERSION as APP_VERSION, SEEN_KEY } from './WelcomeModal';
import ChangelogModal from './ChangelogModal';
import SendHistoryModal, { recordSend } from './SendHistoryModal';
import TemplatesModal from './TemplatesModal';
import ImportModal, { type ImportedPayload } from './ImportModal';
import DiffModal from './DiffModal';
import { decodePettoV2Code, cleanV2Components, pettoV2ImportLink } from '../lib/petto';
import { collectAttachments } from '../lib/attachments';
import WebhookAppearanceModal from './WebhookAppearanceModal';
import {
  IcSend, IcTrash, IcDownload, IcBell, IcBellOff,
  IcBox, IcGrid, IcText, IcLayout, IcImages, IcMinus,
  IcHelpCircle, IcEmbed, IcClock, IcAlertTriangle, Fi, DiscordAvatar,
} from './Icons';

// ── defaults ──────────────────────────────────────────────────────────────────

function makeDefaultV2State(): BuilderState {
  const esc = '\x1b';
  const nodes: RootNode[] = [
    {
      _id: uid(),
      type: 10,
      content: 'Hey, welcome to <:discord_builder:1586561501718777997> **Discord Builder**! The easiest way to design and send **Components V2** messages.\n\nExplore the sample below to see almost every component in action, or edit it from the tree on the left.',
    },
    {
      _id: uid(),
      type: 17,
      accent_color: 5793266,
      spoiler: false,
      components: [
        {
          _id: uid(),
          type: 9,
          components: [{
            _id: uid(),
            type: 10,
            content: '### What is Discord Builder?\n**Discord Builder** is part of the [Petto](https://petto.sbs) ecosystem. Build modern messages with containers, sections, collapsibles, and galleries before sending them via **Webhook** or **Bot Token**.\n\n> Supports **bold**, *italic*, __underline__, ~~strikethrough~~, `code`, ||spoiler||, and timestamps like <t:1766784000:R>.',
          }],
          accessory: {
            _id: uid(),
            type: 11,
            media: { url: 'https://cdn.discordapp.com/emojis/1586561501718777997.png?size=128' },
            description: 'Discord Builder',
            spoiler: false,
          },
        },
        { _id: uid(), type: 14, divider: true, spacing: 1 },
        {
          _id: uid(),
          type: 10,
          content: '### Get started\n- Choose **Webhook** or **Bot Token** at the top of the left panel.\n- Add blocks from **Add to root** or use the `+` button in the tree.\n  - Drag local images or files straight from your device into **Gallery**, **Thumbnail**, or **File**.\n- Interactive buttons, selects, and Overflow Menus require a bot like [Petto](https://petto.sbs).',
        },
        {
          _id: uid(),
          type: 24,
          items: [{
            _id: uid(),
            label: 'Features & ANSI colors',
            description: 'Click to view the ANSI block and limits',
            expanded: false,
            components: [{
              _id: uid(),
              type: 10,
              content: `\`\`\`ansi\n${esc}[1;32mGreen${esc}[0m  ${esc}[1;34mBlue${esc}[0m  ${esc}[1;33mYellow${esc}[0m\n${esc}[1;31mRed${esc}[0m    ${esc}[4;33mUnderline${esc}[0m  ${esc}[1;45m${esc}[1;37m purple ${esc}[0m\n\`\`\`\n-# Limits: up to 4000 text characters per V2 message.`,
            }],
          }],
        },
        { _id: uid(), type: 14, divider: true, spacing: 1 },
        {
          _id: uid(),
          type: 1,
          components: [
            { _id: uid(), type: 2, style: 5, label: 'Support', url: 'https://discord.gg/GXRfVf3wpf' },
            { _id: uid(), type: 2, style: 5, label: 'Petto', url: 'https://petto.sbs' },
            { _id: uid(), type: 2, style: 5, label: 'GitHub', url: 'https://github.com/liamt8d/Discord-Embed-Builder-V2' },
          ],
        },
      ],
    },
    {
      _id: uid(),
      type: 10,
      content: '-# Discord Builder · A Petto product',
    },
  ];
  return { messages: [nodes], allowedMentions: false };
}

const DEFAULT_STATE: BuilderState = makeDefaultV2State();

type SendMode = 'bot' | 'webhook';

// Set when the page was opened from a V2 message sent by the Petto dashboard, to say so once.
let openedFromPetto = false;

const V2_DRAFT_KEY = 'dcb_v2_draft';

function loadState(): BuilderState {
  try {
    const hash = window.location.hash.slice(1);
    if (hash.startsWith('import=')) {
      // A V2 message sent from the Petto dashboard, as a "p2." share code.
      const components = decodePettoV2Code(decodeURIComponent(hash.slice(7)));
      if (components && components.length) {
        openedFromPetto = true;
        return { messages: [addIds(components) as RootNode[]], allowedMentions: false };
      }
    }
    if (hash) {
      const s = decodeState(hash) as any | null;
      if (!s) return DEFAULT_STATE;
      const am = s.allowedMentions ?? false;
      // new format: messages[][]
      if (Array.isArray(s.messages)) {
        return { messages: s.messages.map((m: any[]) => addIds(m) as RootNode[]), allowedMentions: am };
      }
      // old format: nodes[]
      if (Array.isArray(s.nodes)) {
        return { messages: [addIds(s.nodes) as RootNode[]], allowedMentions: am };
      }
    }
    const saved = localStorage.getItem(V2_DRAFT_KEY);
    if (saved) {
      const s = JSON.parse(saved) as any;
      if (Array.isArray(s?.messages)) {
        return { messages: s.messages.map((m: any[]) => addIds(m) as RootNode[]), allowedMentions: Boolean(s.allowedMentions) };
      }
    }
  } catch { /* ignore */ }
  return DEFAULT_STATE;
}

function loadConfig() {
  try {
    return {
      token:      localStorage.getItem('dcb_token')   || '',
      channelId:  localStorage.getItem('dcb_channel') || '',
      webhookUrl: localStorage.getItem('dcb_webhook') || '',
      sendMode:   (localStorage.getItem('dcb_mode') as SendMode) || 'bot',
    };
  } catch {
    return { token: '', channelId: '', webhookUrl: '', sendMode: 'bot' as SendMode };
  }
}

const CHILD_FACTORIES: Record<number, () => any> = {
  10: newText, 14: newDivider, 9: newSection, 12: newGallery,
  13: newFile, 24: newCollapsible, 25: newOverflowMenu,
  1: newActionRow, 2: newButton, 3: newSelectMenu,
  5: newUserSelect, 6: newRoleSelect, 7: newMentionSelect, 8: newChannelSelect,
};

// ── Validate before sending ────────────────────────────────────────────────────

export const TEXT_TOTAL_LIMIT = 4000;

function countTextChars(nodes: any[]): number {
  let total = 0;
  function walk(node: any) {
    if (node.type === 10) total += (node.content ?? '').length;
    if (Array.isArray(node.components)) node.components.forEach(walk);
    if (Array.isArray(node.items) && node.type === 24) {
      node.items.forEach((it: any) => {
        if (Array.isArray(it.components)) it.components.forEach(walk);
      });
    }
    if (node.accessory) walk(node.accessory);
  }
  nodes.forEach(walk);
  return total;
}

type TFn = (key: TKey, ...args: (string | number)[]) => string;

function validateNodes(nodes: any[], t: TFn): string[] {
  const errors: string[] = [];
  const totalChars = countTextChars(nodes);
  if (totalChars > TEXT_TOTAL_LIMIT) {
    errors.push(t('val_total_chars', totalChars, TEXT_TOTAL_LIMIT));
  }
  function check(node: any) {
    if (node.type === 10) {
      if (!node.content?.trim()) errors.push(t('val_empty_text'));
      else if ((node.content ?? '').length > TEXT_TOTAL_LIMIT) errors.push(t('val_text_too_long', (node.content ?? '').length, TEXT_TOTAL_LIMIT));
    }
    if (node.type === 11 && !node.media?.url?.trim()) {
      errors.push(t('val_thumb_no_url'));
    }
    if (node.type === 12) {
      (node.items ?? []).forEach((item: any, idx: number) => {
        if (!item.media?.url?.trim()) errors.push(t('val_gallery_no_url', idx + 1));
      });
    }
    if (node.type === 13 && !node.file?.url?.trim()) {
      errors.push('File: missing attachment://filename.ext');
    }
    if (node.type === 24) {
      (node.items ?? []).forEach((item: any, idx: number) => {
        if (!item.label?.trim()) errors.push(`Collapsible #${idx + 1}: missing title`);
        if (Array.isArray(item.components)) item.components.forEach(check);
      });
    }
    if (node.type === 1) {
      const comps: any[] = node.components ?? [];
      if (!comps.length) { errors.push(t('val_row_empty')); return; }
      const btns = comps.filter(c => c.type === 2).length;
      const sels = comps.filter(c => SEL_TYPES.includes(c.type)).length;
      if (btns > 0 && sels > 0) errors.push(t('val_row_conflict'));
      if (sels > 1) errors.push(t('val_row_one_sel'));
      if (btns > 5) errors.push(t('val_row_max_btns'));
      comps.filter(c => c.type === 3).forEach(sm => {
        if (!sm.options?.length) errors.push(t('val_sel_no_opts', sm.custom_id || '?'));
        if (!sm.custom_id?.trim()) errors.push(t('val_sel_no_id'));
      });
      comps.filter(c => SEL_TYPES.includes(c.type) && c.type !== 3).forEach(s => {
        if (!s.custom_id?.trim()) errors.push(t('val_dyn_sel_no_id'));
      });
      comps.filter(c => c.type === 2 && c.style !== 5).forEach(b => {
        if (!b.custom_id?.trim()) errors.push(t('val_btn_no_id', b.label || '?'));
      });
      comps.filter(c => c.type === 2 && c.style === 5).forEach(b => {
        if (!b.url?.trim()) errors.push(t('val_btn_link_no_url', b.label || '?'));
      });
    }
    if (Array.isArray(node.components)) node.components.forEach(check);
    if (node.accessory) check(node.accessory);
  }
  nodes.forEach(check);
  return [...new Set(errors)];
}

// ── component ─────────────────────────────────────────────────────────────────

export default function Builder() {
  return <I18nProvider><BuilderCore /></I18nProvider>;
}

function BuilderCore() {
  const { t } = useT();
  const [state, setState]       = useState<BuilderState>(DEFAULT_STATE);
  const [activeMsg, setActiveMsg] = useState(0);
  const [disabledMsgs, setDisabledMsgs] = useState<Set<number>>(new Set());
  const [selected, setSelectedRaw] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<'tree' | 'preview' | 'props'>('tree');
  const setSelected = useCallback((id: string | null) => {
    setSelectedRaw(id);
    // On phones the panels are tabs: jump to the editor when a component is picked
    if (id && typeof window !== 'undefined' && window.matchMedia('(max-width: 900px)').matches) setMobileTab('props');
  }, []);
  const [token, setToken]       = useState('');
  const [channelId, setChannelId] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [sendMode, setSendMode] = useState<SendMode>('bot');
  const [threadId, setThreadId]   = useState('');
  const [messageId, setMessageId] = useState('');
  const [replyId, setReplyId]     = useState('');
  const [botInfo, setBotInfo]   = useState<BotInfo | null>(null);
  const [status, setStatus]     = useState<{ msg: string; kind: 'ok' | 'err' | 'info' } | null>(null);
  const [sending, setSending]   = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [comingSoonOpen, setComingSoonOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [securityWarning, setSecurityWarning] = useState<'token' | 'webhook' | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [diffOpen, setDiffOpen] = useState(false);
  const [whAppearanceOpen, setWhAppearanceOpen] = useState(false);
  const [whName, setWhName] = useState('');
  const [whAvatar, setWhAvatar] = useState('');
  const diffSnapshotRef = useRef<unknown>(null);
  const warnedRef = useRef(new Set<string>());

  // hydrate on mount
  useEffect(() => {
    setState(loadState());
    const cfg = loadConfig();
    setToken(cfg.token);
    setChannelId(cfg.channelId);
    setWebhookUrl(cfg.webhookUrl);
    setSendMode(cfg.sendMode);
    try { if (localStorage.getItem(SEEN_KEY) !== APP_VERSION) setWelcomeOpen(true); } catch { setWelcomeOpen(true); }
    try {
      const warned = JSON.parse(localStorage.getItem('dcb_security_warned') || '[]');
      warnedRef.current = new Set(warned);
    } catch {}
  }, []);

  // sync hash
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.history.replaceState(null, '', '#' + encodeState(state));
    try { localStorage.setItem(V2_DRAFT_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }, [state]);

  // diff snapshot: capture state when messageId is first set
  const prevMsgIdRef = useRef('');
  useEffect(() => {
    if (messageId && messageId !== prevMsgIdRef.current) {
      diffSnapshotRef.current = JSON.parse(JSON.stringify(state.messages.map(m => ({ flags: 1 << 15, components: serialize(m as any[]) }))));
    }
    if (!messageId) diffSnapshotRef.current = null;
    prevMsgIdRef.current = messageId;
  }, [messageId]);

  // keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.key === 'Enter') { e.preventDefault(); handleSend(); }
        return;
      }
      if (e.key === 's') { e.preventDefault(); handleExport(); }
      if (e.key === 'Enter') { e.preventDefault(); handleSend(); }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sending, state, sendMode, token, channelId, webhookUrl, threadId, messageId]);

  // fetch bot info when token changes (debounced)
  useEffect(() => {
    if (sendMode !== 'bot') return;
    if (!token || token.length < 20) { setBotInfo(null); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/bot-info?token=${encodeURIComponent(token)}`);
        if (res.ok) setBotInfo(await res.json() as BotInfo);
        else setBotInfo(null);
      } catch { setBotInfo(null); }
    }, 800);
    return () => clearTimeout(t);
  }, [token, sendMode]);

  // fetch webhook info when webhookUrl changes (debounced)
  useEffect(() => {
    if (sendMode !== 'webhook') { return; }
    if (!webhookUrl || !webhookUrl.includes('/api/webhooks/')) { setBotInfo(null); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/webhook-info', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ webhookUrl }),
        });
        if (res.ok) setBotInfo(await res.json() as BotInfo);
        else setBotInfo(null);
      } catch { setBotInfo(null); }
    }, 800);
    return () => clearTimeout(t);
  }, [webhookUrl, sendMode]);

  // clamp activeMsg if messages shrink
  const safeMsgIdx = Math.min(activeMsg, Math.max(0, state.messages.length - 1));
  const activeNodes: RootNode[] = state.messages[safeMsgIdx] ?? [];

  const updateNodes = useCallback((nodes: RootNode[]) =>
    setState(s => {
      const msgs = [...s.messages];
      const idx = Math.min(activeMsg, Math.max(0, msgs.length - 1));
      msgs[idx] = nodes;
      return { ...s, messages: msgs };
    }), [activeMsg]);

  const addMessage = () => {
    setState(s => ({ ...s, messages: [...s.messages, []] }));
    setActiveMsg(state.messages.length); // next index
    setSelected(null);
    addToast(t('toast_msg_added'), 'info');
  };

  const removeMessage = (idx: number) => {
    if (state.messages.length <= 1) { addToast(t('err_min_msg'), 'warn'); return; }
    if (!window.confirm(t('confirm_del_msg', idx + 1))) return;
    setState(s => {
      const msgs = s.messages.filter((_, i) => i !== idx);
      return { ...s, messages: msgs };
    });
    setActiveMsg(prev => Math.min(prev, state.messages.length - 2));
    setDisabledMsgs(prev => {
      const next = new Set<number>();
      prev.forEach(i => { if (i < idx) next.add(i); else if (i > idx) next.add(i - 1); });
      return next;
    });
    setSelected(null);
    addToast(t('toast_msg_removed', idx + 1), 'warn');
  };

  // ── credential security warning ────────────────────────────────────────────

  const handleCredentialFocus = (type: 'token' | 'webhook') => {
    const isEmpty = type === 'token' ? !token : !webhookUrl;
    if (isEmpty && !warnedRef.current.has(type)) {
      warnedRef.current.add(type);
      try { localStorage.setItem('dcb_security_warned', JSON.stringify([...warnedRef.current])); } catch {}
      setSecurityWarning(type);
    }
  };

  // ── config helpers ─────────────────────────────────────────────────────────

  const handleToken = (v: string) => {
    setToken(v);
    try { localStorage.setItem('dcb_token', v); } catch { /* ignore */ }
  };
  const handleChannel = (v: string) => {
    setChannelId(v);
    try { localStorage.setItem('dcb_channel', v); } catch { /* ignore */ }
  };
  const handleWebhook = (v: string) => {
    setWebhookUrl(v);
    try { localStorage.setItem('dcb_webhook', v); } catch { /* ignore */ }
  };
  const handleSendMode = (m: SendMode) => {
    setSendMode(m);
    try { localStorage.setItem('dcb_mode', m); } catch { /* ignore */ }
  };

  // ── tree ops ────────────────────────────────────────────────────────────────

  const handleRemove = (id: string) => {
    updateNodes(removeNodeById(activeNodes as any[], id) as RootNode[]);
    if (selected === id) setSelected(null);
    addToast(t('toast_removed'), 'warn');
  };

  const handleMove = (id: string, dir: -1 | 1) =>
    updateNodes(moveNode(activeNodes as any[], id, dir) as RootNode[]);

  const handleChange = (patch: any) => {
    if (!selected) return;
    updateNodes(updateNodeById(activeNodes as any[], selected, (n: any) => ({ ...n, ...patch })) as RootNode[]);
  };

  const handleAddChild = useCallback((parentId: string, type: number) => {
    const factory = CHILD_FACTORIES[type];
    if (!factory) return;
    const child = factory();
    const newNodes = updateNodeById(activeNodes as any[], parentId, (n: any) => {
      if (!Array.isArray(n.components)) return n;
      return { ...n, components: [...n.components, child] };
    }) as RootNode[];
    updateNodes(newNodes);
    setSelected(child._id);
  }, [activeNodes, updateNodes]);

  const handleDuplicate = useCallback((id: string) => {
    const node = findNodeById(activeNodes as any[], id);
    if (!node) return;
    function deepClone(n: any): any {
      const clone = { ...n, _id: Math.random().toString(36).slice(2, 9) };
      if (Array.isArray(n.components)) clone.components = n.components.map(deepClone);
      if (n.accessory) clone.accessory = deepClone(n.accessory);
      if (Array.isArray(n.items)) clone.items = [...n.items];
      if (Array.isArray(n.options)) clone.options = [...n.options];
      return clone;
    }
    const cloned = deepClone(node);
    function insertAfter(nodes: any[]): any[] | null {
      const idx = nodes.findIndex((n: any) => n._id === id);
      if (idx !== -1) { const next = [...nodes]; next.splice(idx + 1, 0, cloned); return next; }
      for (let i = 0; i < nodes.length; i++) {
        if (Array.isArray(nodes[i].components)) {
          const inner = insertAfter(nodes[i].components);
          if (inner) return nodes.map((n: any, j: number) => j === i ? { ...n, components: inner } : n);
        }
      }
      return null;
    }
    const newNodes = insertAfter(activeNodes as any[]) ?? [...(activeNodes as any[]), cloned];
    updateNodes(newNodes as RootNode[]);
    setSelected(cloned._id);
    addToast(t('toast_duplicated'), 'info');
  }, [activeNodes, updateNodes]);

  const addRoot = (node: any, label?: string) => {
    updateNodes([...activeNodes, node]);
    setSelected(node._id);
    if (label) addToast(t('toast_added', label), 'info');
  };

  // ── helpers ─────────────────────────────────────────────────────────────────

  const parseMessageId = (v: string) => {
    const m = v.match(/\/(\d+)$/);
    return m ? m[1] : v.trim();
  };

  const buildWebhookUrl = (base: string, extra?: Record<string, string>) => {
    const u = new URL(base);
    if (u.pathname.startsWith('/api/webhooks/')) {
      u.pathname = '/api/v10/webhooks/' + u.pathname.slice('/api/webhooks/'.length);
    }
    u.searchParams.set('wait', 'true');
    u.searchParams.set('with_components', 'true');
    if (threadId) u.searchParams.set('thread_id', threadId);
    if (extra) Object.entries(extra).forEach(([k, val]) => u.searchParams.set(k, val));
    return u;
  };

  // ── restore ─────────────────────────────────────────────────────────────────

  const handleRestore = async () => {
    const mid = parseMessageId(messageId);
    if (!mid) { addToast(t('err_no_msg_id'), 'err'); return; }
    setSending(true); setStatus({ msg: '…', kind: 'info' });
    try {
      let components: any[];
      if (sendMode === 'webhook') {
        const u = buildWebhookUrl(webhookUrl);
        const pathParts = u.pathname.split('/');
        const basePath = pathParts.slice(0, pathParts.length).join('/');
        const restoreUrl = new URL(`${u.origin}${basePath}/messages/${mid}`);
        if (threadId) restoreUrl.searchParams.set('thread_id', threadId);
        const res = await fetch(restoreUrl.toString());
        if (!res.ok) { const d = await res.json() as any; throw new Error(d.message ?? `Error ${res.status}`); }
        const data = await res.json() as any;
        components = data.components ?? [];
      } else {
        const ch = threadId || channelId;
        const res = await fetch('/api/restore', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, channelId: ch, messageId: mid }),
        });
        const data = await res.json() as any;
        if (!res.ok) throw new Error(data.error ?? `Error ${res.status}`);
        components = data.components ?? [];
      }
      if (!components.length) { addToast(t('err_no_components'), 'warn'); return; }
      updateNodes(addIds(components) as RootNode[]);
      setStatus({ msg: `✓ ${t('toast_restored')}`, kind: 'ok' });
      addToast(t('toast_restored'), 'ok');
    } catch (e: any) {
      const msg = `Restore failed: ${e.message ?? e}`;
      setStatus({ msg, kind: 'err' }); addToast(msg, 'err');
    } finally { setSending(false); }
  };

  // ── edit ────────────────────────────────────────────────────────────────────

  const handleEdit = async () => {
    const mid = parseMessageId(messageId);
    if (!mid) { addToast(t('err_no_msg_id'), 'err'); return; }
    if (!activeNodes.length) { addToast(t('err_no_components'), 'err'); return; }
    const errs = validateNodes(activeNodes as any[], t);
    if (errs.length) { addToast(errs[0], 'err'); return; }
    if (sendMode === 'webhook' && hasDynamicSelects(activeNodes as any[])) {
      addToast(t('err_dynamic_sel'), 'err'); return;
    }
    setSending(true); setStatus({ msg: '…', kind: 'info' });
    try {
      let res: Response;
      if (sendMode === 'webhook') {
        const u = buildWebhookUrl(webhookUrl);
        const pathParts = u.pathname.split('/');
        const editUrl = new URL(`${u.origin}${pathParts.join('/')}/messages/${mid}`);
        editUrl.searchParams.set('wait', 'true');
        editUrl.searchParams.set('with_components', 'true');
        if (threadId) editUrl.searchParams.set('thread_id', threadId);
        // The message may have been sent with text or embeds. A components message cannot have them, so they are cleared (Discord answers 50035 otherwise).
        const body: any = { flags: 1 << 15, content: null, embeds: [], components: serialize(activeNodes) };
        if (!state.allowedMentions) body.allowed_mentions = { parse: [] };
        res = await fetch(editUrl.toString(), {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
      } else {
        const ch = threadId || channelId;
        res = await fetch('/api/edit', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, channelId: ch, messageId: mid, components: serialize(activeNodes), allowedMentions: state.allowedMentions }),
        });
      }
      const data = await res.json() as any;
      if (!res.ok) {
        const msg = `Error ${res.status}: ${formatDiscordError(data)}`;
        setStatus({ msg, kind: 'err' }); addToast(msg, 'err');
      } else {
        setStatus({ msg: `✓ ${t('toast_edited')} (ID: ${data.id})`, kind: 'ok' });
        addToast(t('toast_edited'), 'ok');
      }
    } catch (e: any) {
      const msg = `Error: ${e.message ?? e}`;
      setStatus({ msg, kind: 'err' }); addToast(msg, 'err');
    } finally { setSending(false); }
  };

  // ── send ────────────────────────────────────────────────────────────────────

  // Link buttons work in any webhook. Buttons that answer to a click and the selects need a message that an app owns.
  const needsBotToken = (nodes: any[]): boolean => {
    const scan = (n: any): boolean => {
      if (!n || typeof n !== 'object') return false;
      if (n.type === 2 && n.style !== 5) return true;
      if ([3, 5, 6, 7, 8].includes(n.type)) return true;
      if (n.type === 25) return true;
      if (Array.isArray(n.components) && n.components.some(scan)) return true;
      if (n.type === 24 && Array.isArray(n.items)) {
        if (n.items.some((it: any) => Array.isArray(it.components) && it.components.some(scan))) return true;
      }
      return n.accessory ? scan(n.accessory) : false;
    };
    return nodes.some(scan);
  };

  const hasDynamicSelects = (nodes: any[]): boolean => {
    const dynTypes = [5, 6, 7, 8];
    const scan = (n: any): boolean => {
      if (dynTypes.includes(n.type)) return true;
      if (Array.isArray(n.components)) return n.components.some(scan);
      return false;
    };
    return nodes.some(scan);
  };

  const toggleDisabledMsg = (i: number) => {
    setDisabledMsgs(prev => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  };

  const handleSend = async () => {
    const enabledIdxs = state.messages.map((_, i) => i).filter(i => !disabledMsgs.has(i));
    if (!enabledIdxs.length) { addToast('No messages selected to send.', 'err'); return; }
    // validate enabled messages
    for (const i of enabledIdxs) {
      const nodes = state.messages[i];
      if (!nodes.length) {
        const msg = t('err_empty_msg', i + 1);
        setStatus({ msg: `⚠ ${msg}`, kind: 'err' }); addToast(msg, 'err'); return;
      }
      const errs = validateNodes(nodes as any[], t);
      if (errs.length) {
        const msg = state.messages.length > 1 ? `Msg ${i + 1}: ${errs[0]}` : errs[0];
        setStatus({ msg: `⚠ ${msg}`, kind: 'err' }); addToast(msg, 'err'); return;
      }
      if (sendMode === 'webhook' && hasDynamicSelects(nodes as any[])) {
        const msg = state.messages.length > 1 ? `Msg ${i + 1}: ${t('err_dynamic_sel')}` : t('err_dynamic_sel');
        setStatus({ msg: `⚠ ${msg}`, kind: 'err' }); addToast(msg, 'err'); return;
      }
    }

    if (sendMode === 'bot') {
      if (!token || !channelId) {
        setStatus({ msg: t('err_empty_token'), kind: 'err' });
        addToast(t('err_empty_token'), 'err'); return;
      }
    } else {
      if (!webhookUrl) {
        setStatus({ msg: t('err_empty_webhook'), kind: 'err' });
        addToast(t('err_empty_webhook'), 'err'); return;
      }
      if (!webhookUrl.includes('discord.com/api/webhooks/') && !webhookUrl.includes('discordapp.com/api/webhooks/')) {
        setStatus({ msg: t('err_invalid_webhook'), kind: 'err' });
        addToast(t('err_invalid_webhook'), 'err'); return;
      }
    }

    setSending(true);
    const total = enabledIdxs.length;
    const sentIds: string[] = [];

    try {
      for (let n = 0; n < enabledIdxs.length; n++) {
        const i = enabledIdxs[n];
        const nodes = state.messages[i];
        setStatus({ msg: `Sending${total > 1 ? ` Msg ${i + 1}/${state.messages.length}` : ''}…`, kind: 'info' });
        let res: Response;

        const atts = collectAttachments(nodes as any[]);
        if (sendMode === 'webhook') {
          const parsedUrl = buildWebhookUrl(webhookUrl);
          const discordBody: any = { flags: 1 << 15, components: serialize(nodes) };
          if (whName.trim()) discordBody.username = whName.trim();
          if (whAvatar.trim()) discordBody.avatar_url = whAvatar.trim();
          if (!state.allowedMentions) discordBody.allowed_mentions = { parse: [] };
          if (replyId.trim()) discordBody.message_reference = { message_id: replyId.trim(), fail_if_not_exists: false };
          if (atts.length > 0) {
            const fd = new FormData();
            discordBody.attachments = atts.map((a, idx) => ({ id: idx, filename: a.name }));
            fd.append('payload_json', JSON.stringify(discordBody));
            atts.forEach((a, idx) => fd.append(`files[${idx}]`, a.file, a.name));
            res = await fetch(parsedUrl.toString(), { method: 'POST', body: fd });
          } else {
            res = await fetch(parsedUrl.toString(), {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(discordBody),
            });
          }
        } else {
          if (atts.length > 0) {
            const fd = new FormData();
            fd.append('payload', JSON.stringify({
              components: serialize(nodes),
              channelId: threadId || channelId,
              token,
              allowedMentions: state.allowedMentions,
              replyId: replyId.trim() || undefined,
              attachments: atts.map((a, idx) => ({ id: idx, filename: a.name })),
            }));
            atts.forEach((a, idx) => fd.append(`files[${idx}]`, a.file, a.name));
            res = await fetch('/api/send', { method: 'POST', body: fd });
          } else {
            res = await fetch('/api/send', {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ components: serialize(nodes), channelId: threadId || channelId, token, allowedMentions: state.allowedMentions, replyId: replyId.trim() || undefined }),
            });
          }
        }

        const data = await res.json() as any;
        if (!res.ok) {
          const msg = `${total > 1 ? `Msg ${i + 1}: ` : ''}Error ${res.status}: ${formatDiscordError(data)}`;
          setStatus({ msg, kind: 'err' }); addToast(msg, 'err');
          return;
        }
        sentIds.push(data.id);
      }

      const okMsg = total > 1
        ? `✓ ${t('toast_sent_multi', total)} (IDs: ${sentIds.join(', ')})`
        : `✓ ${t('toast_sent')} (ID: ${sentIds[0]})`;
      setStatus({ msg: okMsg, kind: 'ok' });
      addToast(total > 1 ? t('toast_sent_multi', total) : t('toast_sent'), 'ok');
      sentIds.forEach(id => recordSend({ id: id + Date.now(), msgId: id, mode: sendMode }));
    } catch (e) {
      const msg = `Error de red: ${e}`;
      setStatus({ msg, kind: 'err' }); addToast(msg, 'err');
    } finally { setSending(false); }
  };

  // ── misc ────────────────────────────────────────────────────────────────────

  const handleClear = () => {
    const label = state.messages.length > 1 ? t('confirm_clear_msg', safeMsgIdx + 1) : t('confirm_clear_one');
    if (!window.confirm(label)) return;
    updateNodes([]); setSelected(null);
    addToast(t('toast_cleared'), 'warn');
  };

  const handleExport = () => {
    const payload = state.messages.length > 1
      ? state.messages.map(m => ({ flags: 1 << 15, components: serialize(m) }))
      : { flags: 1 << 15, components: serialize(activeNodes) };
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = state.messages.length > 1 ? 'messages.json' : 'message.json'; a.click();
    URL.revokeObjectURL(url);
    addToast(t('toast_exported'), 'ok');
  };

  const handleImport = (payload: ImportedPayload) => {
    // V2 import: accept either exported V2 JSON or a raw embed-style message JSON
    // Try to read components[] from V2 export format
    const src = Array.isArray(payload.components) ? payload.components : null;
    if (src && src.length > 0) {
      setState(s => {
        const msgs = [...s.messages];
        msgs[safeMsgIdx] = addIds(src) as RootNode[];
        return { ...s, messages: msgs };
      });
      addToast(t('import_ok'), 'ok');
    } else {
      addToast(t('import_err'), 'err');
    }
  };

  // Sends the message being edited to the Petto dashboard, where it is saved as a V2 template. Petto keeps containers,
  // text, pictures, sections, dividers and link buttons, so the rest is left out.
  const handleSendToPetto = () => {
    const nodes = state.messages[safeMsgIdx] ?? [];
    const { components, dropped } = cleanV2Components(serialize(nodes));
    if (!components.length) { addToast(t('eb_no_content'), 'err'); return; }
    if (dropped) addToast(t('petto_v2_dropped'), 'warn');
    window.open(pettoV2ImportLink(components), '_blank', 'noopener');
  };

  useEffect(() => { if (openedFromPetto) { openedFromPetto = false; addToast(t('petto_imported'), 'ok'); } }, []);

  const previewRef = useRef<HTMLElement>(null);

  const handleExportPng = async () => {
    const el = previewRef.current;
    if (!el) return;
    addToast(t('export_png'), 'info');
    const h2c = (await import('html2canvas')).default;
    const canvas = await h2c(el, { backgroundColor: '#313338', scale: 2, useCORS: true, logging: false });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'discord-preview.png';
    a.click();
  };

  const handlePingsToggle = () => {
    setState(s => ({ ...s, allowedMentions: !s.allowedMentions }));
    addToast(state.allowedMentions ? t('toast_pings_off') : t('toast_pings_on'), 'info');
  };

  const selectedNode = selected ? findNodeById(activeNodes as any[], selected) : null;

  // ── render ──────────────────────────────────────────────────────────────────

  return (
    <div id="root">
      {/* ── Toasts ── */}
      <ToastContainer />

      {/* ── Welcome modal ── */}
      {welcomeOpen && <WelcomeModal onClose={() => setWelcomeOpen(false)} />}
      {changelogOpen && <ChangelogModal onClose={() => setChangelogOpen(false)} />}
      {historyOpen && <SendHistoryModal onClose={() => setHistoryOpen(false)} onLoadId={id => setMessageId(id)} />}
      {templatesOpen && <TemplatesModal currentState={state} onLoad={s => setState(s as BuilderState)} onClose={() => setTemplatesOpen(false)} />}
      {importOpen && <ImportModal onImport={handleImport} onClose={() => setImportOpen(false)} />}
      {whAppearanceOpen && <WebhookAppearanceModal webhookUrl={webhookUrl} overrideName={whName} overrideAvatar={whAvatar} onSave={(n, a) => { setWhName(n); setWhAvatar(a); }} onClose={() => setWhAppearanceOpen(false)} />}
      {diffOpen && <DiffModal original={diffSnapshotRef.current} current={state.messages.map(m => ({ flags: 1 << 15, components: serialize(m as any[]) }))} onClose={() => setDiffOpen(false)} />}

      {/* ── Security warning ── */}
      {securityWarning && (
        <div className="modal-overlay">
          <div className="modal" style={{ width: 420 }}>
            <div className="modal-header" style={{ borderBottomColor: 'rgba(252,196,25,.18)' }}>
              <div className="modal-header-icon" style={{ background: 'rgba(252,196,25,.12)', color: '#fcc419' }}>
                <IcAlertTriangle size={22} />
              </div>
              <div className="modal-header-text">
                <h2 style={{ color: '#fcc419' }}>{t('security_title')}</h2>
                <p>{securityWarning === 'token' ? t('security_label_token') : t('security_label_webhook')}</p>
              </div>
            </div>
            <div className="modal-body">
              <div className="tutorial-step">
                <div className="tutorial-step-desc">
                  {securityWarning === 'token' ? t('security_desc_token') : t('security_desc_webhook')}
                </div>
                <div className="security-tip">
                  <Fi name="lock" /> {t('security_local')}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" style={{ fontSize: 12 }} onClick={() => {
                if (securityWarning) warnedRef.current.delete(securityWarning);
                setSecurityWarning(null);
                (document.activeElement as HTMLElement)?.blur();
              }}>
                {t('cancel')}
              </button>
              <button
                style={{ background: '#b7950b', color: '#fff', fontSize: 12, padding: '6px 16px', borderRadius: 6, border: 'none', cursor: 'pointer', fontWeight: 600 }}
                onClick={() => setSecurityWarning(null)}>
                {t('security_confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Coming soon modal ── */}
      {comingSoonOpen && (
        <div className="modal-overlay" onClick={() => setComingSoonOpen(false)}>
          <div className="modal" style={{ width: 380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-icon"><IcClock size={22} /></div>
              <div className="modal-header-text">
                <h2>{t('cs_title')}</h2>
                <p>{t('cs_sub')}</p>
              </div>
            </div>
            <div className="modal-body">
              <div className="tutorial-step">
                <div className="tutorial-step-desc">
                  {t('cs_desc')}
                </div>
                <div className="tutorial-tip">
                  <Fi name="hammer" /> {t('cs_tip')}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-primary" style={{ fontSize: 12, padding: '6px 16px' }} onClick={() => setComingSoonOpen(false)}>
                {t('cs_ok')}
              </button>
            </div>
          </div>
        </div>
      )}

      <AppSidebar
        activeMode="v2"
        botInfo={botInfo}
        sending={sending}
        sendLabel={sending ? t('sending_btn') : t('send_btn')}
        onSend={handleSend}
        onCopyLink={() => { navigator.clipboard.writeText(window.location.href); addToast(t('copy_link_ok'), 'ok'); }}
        onSendToPetto={handleSendToPetto}
        onOpenImport={() => setImportOpen(true)}
        onOpenTemplates={() => setTemplatesOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
        onOpenChangelog={() => setChangelogOpen(true)}
        onOpenHelp={() => setWelcomeOpen(true)}
        pingsOn={state.allowedMentions}
        onTogglePings={handlePingsToggle}
        onExportPng={handleExportPng}
        onExportJson={handleExport}
        exportLabel={t('export_btn')}
        onClear={handleClear}
        charCount={countTextChars(activeNodes as any[])}
        charLimit={TEXT_TOTAL_LIMIT}
        charPrefix={state.messages.length > 1 ? `M${safeMsgIdx + 1}` : undefined}
        charTitle={t('char_counter_title', safeMsgIdx + 1, TEXT_TOTAL_LIMIT)}
      />

      <div className="workspace-main">
      <div className="app-body" data-mtab={mobileTab}>
        {/* ── LEFT ── */}
        <aside className="panel-left mp-tree">
          <div className="config-bar">
            {/* Send mode toggle */}
            <div className="send-mode-toggle">
              <button className={`mode-btn ${sendMode === 'bot' ? 'active' : ''}`} onClick={() => handleSendMode('bot')}>
                <Fi name="robot" style={{ marginRight: 5 }} /> {t('bot_token_mode')}
              </button>
              <button className={`mode-btn ${sendMode === 'webhook' ? 'active' : ''}`} onClick={() => handleSendMode('webhook')}>
                <Fi name="link" style={{ marginRight: 5 }} /> {t('webhook_mode')}
              </button>
            </div>

            {sendMode === 'bot' ? (
              <>
                <div className="field">
                  <label>{t('bot_token_label')}</label>
                  <input type="password" value={token}
                    onFocus={() => handleCredentialFocus('token')}
                    onChange={e => handleToken(e.target.value)}
                    placeholder="Bot token..." />
                </div>
                <div className="field">
                  <label>{t('channel_id')}</label>
                  <input value={channelId} onChange={e => handleChannel(e.target.value)} placeholder="1234567890..." />
                </div>
              </>
            ) : (
              <div className="field">
                <label>{t('webhook_url')}</label>
                <input type="password" value={webhookUrl}
                  onFocus={() => handleCredentialFocus('webhook')}
                  onChange={e => handleWebhook(e.target.value)}
                  placeholder="https://discord.com/api/webhooks/..." />
                <WebhookManager currentUrl={webhookUrl} onSelect={url => handleWebhook(url)} />
                <button onClick={() => setWhAppearanceOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(88,101,242,.08)', border: '1px solid rgba(88,101,242,.2)', borderRadius: 6, padding: '6px 12px', cursor: 'pointer', width: '100%', textAlign: 'left', marginTop: 4 }}>
                  <DiscordAvatar src={whAvatar || botInfo?.avatar || null} size={28} alt={whName || botInfo?.username || 'Webhook'} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#f2f3f5', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{whName || botInfo?.username || 'Webhook'}</div>
                    <div style={{ fontSize: 10.5, color: '#9ea5ae' }}>{t('wh_appearance_btn')} →</div>
                  </div>
                </button>
              </div>
            )}

            {/* Thread ID + Message ID */}
            <div style={{ display: 'flex', gap: 8 }}>
              <div className="field" style={{ flex: 1, minWidth: 0 }}>
                <label style={{ fontSize: 10.5 }}>{t('thread_id')} <span style={{ color: '#8b919c', fontWeight: 500, textTransform: 'none' }}>· {t('optional')}</span></label>
                <input value={threadId} onChange={e => setThreadId(e.target.value.trim())} placeholder={t('thread_placeholder')} />
              </div>
              <div className="field" style={{ flex: 1, minWidth: 0 }}>
                <label style={{ fontSize: 10.5 }}>{t('message_id')} <span style={{ color: '#8b919c', fontWeight: 500, textTransform: 'none' }}>· {t('edit_hint')}</span></label>
                <input value={messageId} onChange={e => setMessageId(e.target.value.trim())} placeholder={t('msg_placeholder')} />
              </div>
            </div>
            {!messageId && (
              <div className="field">
                <label style={{ fontSize: 10.5 }}>{t('reply_to')} <span style={{ color: '#8b919c', fontWeight: 500, textTransform: 'none' }}>· {t('optional')}</span></label>
                <input value={replyId} onChange={e => setReplyId(e.target.value.trim())} placeholder={t('reply_placeholder')} />
              </div>
            )}
            {messageId && (
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn-secondary" style={{ flex: 1, fontSize: 12 }} onClick={handleRestore} disabled={sending}>
                  {t('restore_btn')}
                </button>
                <button className="btn-secondary" style={{ flex: 1, fontSize: 12, color: '#57f287', borderColor: 'rgba(87,242,135,.4)' }} onClick={handleEdit} disabled={sending}>
                  {t('edit_btn')}
                </button>
              </div>
            )}
            {!!(messageId && diffSnapshotRef.current != null) && (
              <button onClick={() => setDiffOpen(true)} style={{ background: '#23252a', border: '1px solid #3f4147', borderLeft: '3px solid #f0b232', borderRadius: 6, color: '#f2f3f5', cursor: 'pointer', fontSize: 11.5, fontWeight: 600, padding: '6px 10px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <Fi name="bolt" style={{ fontSize: 12, color: '#f0b232' }} /> {t('diff_title')}
              </button>
            )}
          </div>

          <div className="toolbar">
            <span className="toolbar-label">{t('add_to_root')}</span>
            <button className="btn-secondary" onClick={() => addRoot(newContainer(), 'Container')} title="Container"><Fi name="box" /> {t('comp_container')}</button>
            <button className="btn-secondary" onClick={() => addRoot(newActionRow(), 'Action Row')} title="Action Row"><IcGrid size={12} /> {t('comp_row')}</button>
            <button
              className="btn-secondary"
              title={t('comp_button')}
              onClick={() => {
                const row = { ...newActionRow(), components: [newButton()] };
                addRoot(row, t('comp_button'));
              }}
            >
              <Fi name="cursor-finger" style={{ fontSize: 12 }} /> {t('comp_button')}
            </button>
            <button className="btn-secondary" onClick={() => addRoot(newText(), t('comp_text'))} title={t('comp_text')}><IcText size={12} /> {t('comp_text')}</button>
            <button className="btn-secondary" onClick={() => addRoot(newSection(), 'Section')} title="Section"><IcLayout size={12} /> {t('comp_section')}</button>
            <button className="btn-secondary" onClick={() => addRoot(newGallery(), 'Gallery')} title="Gallery"><IcImages size={12} /> {t('comp_gallery')}</button>
            <button className="btn-secondary" onClick={() => addRoot(newFile(), 'File')} title="File"><Fi name="document" style={{ fontSize: 12 }} /> {t('comp_file')}</button>
            <button className="btn-secondary" onClick={() => addRoot(newCollapsible(), 'Collapsible')} title="Collapsible (Preview)"><Fi name="angle-small-down" style={{ fontSize: 13 }} /> {t('comp_collapsible')}</button>
            <button className="btn-secondary" onClick={() => addRoot(newDivider(), 'Divider')} title="Divider"><IcMinus size={12} /> {t('comp_divider')}</button>
          </div>

          {/* Message tabs */}
          <div style={{ display: 'flex', alignItems: 'center', borderBottom: '1px solid #3f4147', background: '#2b2d31' }}>
            <span style={{ fontSize: 10, color: '#9ea5ae', fontWeight: 700, textTransform: 'uppercase', padding: '0 8px 0 12px', letterSpacing: '.06em', flexShrink: 0 }}>{t('messages_label')}</span>
            <div style={{ display: 'flex', flex: 1, gap: 2, overflow: 'auto', padding: '4px 4px 0' }}>
              {state.messages.map((m, i) => {
                const disabled = disabledMsgs.has(i);
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'stretch', flexShrink: 0 }}>
                    <button
                      onClick={() => { setActiveMsg(i); setSelected(null); }}
                      style={{
                        padding: '5px 9px 5px 10px', fontSize: 11.5, borderRadius: '5px 5px 0 0', border: 'none', cursor: 'pointer', fontWeight: 600,
                        background: i === safeMsgIdx ? '#313338' : 'rgba(255,255,255,.04)',
                        color: disabled ? '#6d7179' : i === safeMsgIdx ? '#f2f3f5' : '#9ea5ae',
                        whiteSpace: 'nowrap', textDecoration: disabled ? 'line-through' : 'none',
                      }}>
                      {`Msg ${i + 1}`}
                      {m.length > 0 && <span style={{ marginLeft: 5, fontSize: 9, opacity: .6 }}>{m.length}</span>}
                    </button>
                    {state.messages.length > 1 && (
                      <button
                        title={disabled ? 'Incluir en envío' : 'Excluir del envío'}
                        onClick={e => { e.stopPropagation(); toggleDisabledMsg(i); }}
                        style={{
                          padding: '0 5px', fontSize: 9, border: 'none', cursor: 'pointer', fontWeight: 700,
                          background: i === safeMsgIdx ? '#313338' : 'rgba(255,255,255,.04)',
                          color: disabled ? '#ed4245' : '#57f287', borderRadius: '0 4px 0 0',
                        }}>
                        {disabled ? '✕' : '✓'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', gap: 2, padding: '0 4px', flexShrink: 0 }}>
              <button onClick={addMessage} title={t('add_message_btn')}
                style={{ padding: '4px 9px', fontSize: 14, border: 'none', cursor: 'pointer', background: 'transparent', color: '#57f287', fontWeight: 700, lineHeight: 1 }}>
                +
              </button>
              {state.messages.length > 1 && (
                <button onClick={() => removeMessage(safeMsgIdx)} title={`Eliminar Msg ${safeMsgIdx + 1}`}
                  style={{ padding: '4px 7px', fontSize: 11, border: 'none', cursor: 'pointer', background: 'transparent', color: '#ed4245', fontWeight: 700 }}>
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="panel-header" style={{ marginTop: 0 }}>{t('panel_tree', safeMsgIdx + 1)}</div>
          <div className="panel-body">
            {/* Only buttons that need an app (everything but link buttons) and selects need a Bot Token. The note scrolls with the tree, so it never covers it. */}
            {sendMode === 'webhook' && needsBotToken(activeNodes as any[]) && (
              <div style={{ margin: '0 0 8px', padding: '8px 10px', background: '#23252a', border: '1px solid #3f4147', borderLeft: '3px solid #f0b232', borderRadius: 6, fontSize: 11.5, color: '#b5bac1', lineHeight: 1.45, display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span style={{ color: '#f0b232', flexShrink: 0, marginTop: 1, display: 'inline-flex' }}>
                  <Fi name="info" style={{ fontSize: 13 }} />
                </span>
                <span>{t('row_webhook_warn')}</span>
              </div>
            )}
            <ComponentTree
              nodes={activeNodes as any[]}
              selected={selected}
              onSelect={setSelected}
              onRemove={handleRemove}
              onMove={handleMove}
              onAddChild={handleAddChild}
              onDuplicate={handleDuplicate}
            />
          </div>
        </aside>

        {/* ── CENTER ── */}
        <div className="preview-column mp-preview">
          <div className="preview-chrome">
            <span className="preview-chrome-hash"><Fi name="hashtag" /></span>
            <span>preview</span>
            <span className="preview-chrome-sub">Components V2</span>
          </div>
          <main ref={previewRef} className="panel-center" style={{ flex: 1 }}>
            <Preview nodes={activeNodes} selected={selected} onSelect={setSelected} botInfo={sendMode==='webhook'&&(whName||whAvatar)?{username:whName||botInfo?.username||'Webhook',avatar:whAvatar||botInfo?.avatar||null}:botInfo} />
          </main>
        </div>

        {/* ── RIGHT ── */}
        <aside className="panel-right mp-props">
          <div className="panel-header">{t('panel_props')}</div>
          <div className="panel-body">
            <PropertyEditor node={selectedNode} onChange={handleChange} />
          </div>
        </aside>
      </div>

      {/* Mobile tab bar (hidden on desktop) */}
      <nav className="mobile-tabs">
        {([['tree', 'tab_tree', 'box'], ['preview', 'tab_preview', 'eye'], ['props', 'tab_props', 'settings-sliders']] as const).map(([id, label, icon]) => (
          <button key={id} className={mobileTab === id ? 'active' : ''} onClick={() => setMobileTab(id)}>
            <Fi name={icon} /> <span>{t(label)}</span>
          </button>
        ))}
      </nav>

      {/* Status bar */}
      <div className="status-bar">
        <span className={`msg ${status?.kind ?? ''}`} title={status?.msg ?? ''}>{status?.msg ?? t('status_ready')}</span>
        <small style={{ background: sendMode === 'webhook' ? 'rgba(88,101,242,.15)' : 'transparent', padding: '1px 6px', borderRadius: 4 }}>
          {sendMode === 'bot' ? <><Fi name="robot" style={{ marginRight: 4 }} /> Bot</> : <><Fi name="link" style={{ marginRight: 4 }} /> Webhook</>}
        </small>
        <small>{t('status_msg', safeMsgIdx + 1, state.messages.length, activeNodes.length)}</small>
        <small>{state.allowedMentions ? <><IcBell size={11} /> {t('pings_on')}</> : <><IcBellOff size={11} /> {t('pings_off')}</>}</small>
      </div>
      </div>
    </div>
  );
}
