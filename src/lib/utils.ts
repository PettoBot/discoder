import type { EmojiRef, RootNode } from './types';

export const uid = () => Math.random().toString(36).slice(2, 9);

/** Parses Unicode emoji, `<:name:id>`, `<a:name:id>`, or `name:id` into a Discord API EmojiRef. */
export function parseEmojiInput(raw?: string | null): EmojiRef | undefined {
  const s = (raw ?? '').trim();
  if (!s) return undefined;
  const tagMatch = s.match(/^<(a?):([a-zA-Z0-9_]{2,32}):(\d{15,22})>$/);
  if (tagMatch) {
    return {
      name: tagMatch[2],
      id: tagMatch[3],
      ...(tagMatch[1] === 'a' ? { animated: true } : {}),
    };
  }
  const shortMatch = s.match(/^(?:(a):)?([a-zA-Z0-9_]{2,32}):(\d{15,22})$/);
  if (shortMatch) {
    return {
      name: shortMatch[2],
      id: shortMatch[3],
      ...(shortMatch[1] === 'a' ? { animated: true } : {}),
    };
  }
  return { name: s };
}

/** Formats an EmojiRef back into editable text (`<:name:id>`, `<a:name:id>`, or Unicode). */
export function formatEmojiInput(e?: EmojiRef | null): string {
  if (!e?.name) return '';
  if (e.id) return `<${e.animated ? 'a' : ''}:${e.name}:${e.id}>`;
  return e.name;
}

// ── State URL encoding ────────────────────────────────────────────────────────

export function encodeState(state: unknown): string {
  try {
    return btoa(encodeURIComponent(JSON.stringify(state)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  } catch { return ''; }
}

export function decodeState(encoded: string): unknown {
  try {
    const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64 + '='.repeat((4 - b64.length % 4) % 4);
    return JSON.parse(decodeURIComponent(atob(pad)));
  } catch { return null; }
}

// ── Tree operations ───────────────────────────────────────────────────────────

export function updateNodeById(nodes: any[], id: string, updater: (n: any) => any): any[] {
  return nodes.map(n => {
    if (n._id === id) return updater(n);
    const next = { ...n };
    if (Array.isArray(n.components)) next.components = updateNodeById(n.components, id, updater);
    if (Array.isArray(n.items)) {
      next.items = n.items.map((it: any) =>
        Array.isArray(it.components) ? { ...it, components: updateNodeById(it.components, id, updater) } : it
      );
    }
    if (n.accessory?._id === id) next.accessory = updater(n.accessory);
    else if (n.accessory?.components) {
      const inner = updateNodeById([n.accessory], id, updater);
      next.accessory = inner[0];
    }
    return next;
  });
}

export function removeNodeById(nodes: any[], id: string): any[] {
  return nodes
    .filter(n => n._id !== id)
    .map(n => {
      const next = { ...n };
      if (Array.isArray(n.components)) next.components = removeNodeById(n.components, id);
      if (Array.isArray(n.items)) {
        next.items = n.items.map((it: any) =>
          Array.isArray(it.components) ? { ...it, components: removeNodeById(it.components, id) } : it
        );
      }
      if (n.accessory?._id === id) next.accessory = undefined;
      return next;
    });
}

export function moveNode(nodes: any[], id: string, dir: -1 | 1): any[] {
  const idx = nodes.findIndex(n => n._id === id);
  if (idx !== -1) {
    const ni = idx + dir;
    if (ni < 0 || ni >= nodes.length) return nodes;
    const a = [...nodes];
    [a[idx], a[ni]] = [a[ni], a[idx]];
    return a;
  }
  return nodes.map(n => {
    const next = { ...n };
    if (Array.isArray(n.components)) next.components = moveNode(n.components, id, dir);
    if (Array.isArray(n.items)) {
      next.items = n.items.map((it: any) =>
        Array.isArray(it.components) ? { ...it, components: moveNode(it.components, id, dir) } : it
      );
    }
    return next;
  });
}

export function findNodeById(nodes: any[], id: string): any | null {
  for (const n of nodes) {
    if (n._id === id) return n;
    if (Array.isArray(n.components)) { const f = findNodeById(n.components, id); if (f) return f; }
    if (Array.isArray(n.items)) {
      for (const it of n.items) {
        if (Array.isArray(it.components)) { const f = findNodeById(it.components, id); if (f) return f; }
      }
    }
    if (n.accessory) { const f = findNodeById([n.accessory], id); if (f) return f; }
  }
  return null;
}

export function addIds(nodes: any[]): any[] {
  return nodes.map(n => {
    const node: any = { ...n, _id: n._id || uid() };
    if (Array.isArray(node.components)) node.components = addIds(node.components);
    if (Array.isArray(node.items) && node.type === 24) {
      node.items = node.items.map((it: any) => ({
        ...it,
        _id: it._id || uid(),
        components: Array.isArray(it.components) ? addIds(it.components) : [],
      }));
    }
    if (Array.isArray(node.groups) && node.type === 25) {
      node.groups = node.groups.map((g: any) => ({
        ...g,
        components: Array.isArray(g.components) ? addIds(g.components) : [],
      }));
    }
    if (node.accessory) node.accessory = { ...node.accessory, _id: node.accessory._id || uid() };
    return node;
  });
}

// ── Serialization (remove _id before sending to Discord) ─────────────────────

// Fields that are optional in Discord API - empty strings must be omitted
const OPTIONAL_STR_FIELDS = new Set(['placeholder', 'description', 'url', 'emoji']);

function stripNodeIds(val: any): any {
  if (Array.isArray(val)) return val.map(stripNodeIds);
  if (!val || typeof val !== 'object') return val;
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(val)) {
    if (k === '_id') continue;
    // Strip Discord-assigned component `id`, but keep `id` inside `emoji` and `default_values`
    if (k === 'id' && 'type' in val && typeof val.type === 'number') continue;
    if (v === null || v === undefined) continue;
    if (v === '' && OPTIONAL_STR_FIELDS.has(k)) continue;
    if (k === 'emoji' && v && typeof v === 'object' && typeof (v as any).name === 'string') {
      const ev = v as any;
      if (!ev.id) {
        const parsed = parseEmojiInput(ev.name);
        if (parsed?.id) {
          out[k] = parsed;
          continue;
        }
      }
      const fixed = ev.name.trim().replace(/\u200D([\u2640\u2642\u2695\u2696\u2708\u2764])(?!\uFE0F)/g, '\u200D$1\uFE0F');
      out[k] = ev.id
        ? { name: fixed, id: String(ev.id), ...(ev.animated ? { animated: true } : {}) }
        : { name: fixed };
      continue;
    }
    out[k] = stripNodeIds(v);
  }
  return out;
}

export function serialize(nodes: RootNode[]): unknown[] {
  return stripNodeIds(nodes);
}

/** Formats Discord API error payloads in plain English, explaining common causes and fixes. */
export function formatDiscordError(data: any, fallback = 'Discord error'): string {
  if (!data || typeof data !== 'object') return fallback;
  const rawBase = String(data.message ?? data.error ?? fallback).trim() || fallback;
  const codeNum = Number(data.code);
  const code = data.code ? ` (code: ${data.code})` : '';
  const fieldErrs: string[] = [];
  const seen = new Set<string>();
  const walk = (node: any, path: string) => {
    if (!node || typeof node !== 'object' || fieldErrs.length >= 3) return;
    if (Array.isArray(node._errors)) {
      for (const err of node._errors) {
        if (err && typeof err.message === 'string') {
          const line = path ? `${path}: ${err.message}` : err.message;
          const sig = err.message.trim();
          if (!seen.has(sig)) {
            seen.add(sig);
            fieldErrs.push(line);
          }
        }
      }
      return;
    }
    for (const [key, val] of Object.entries(node)) {
      if (key === '_errors') continue;
      walk(val, path ? `${path}.${key}` : key);
    }
  };
  const tree = data.errors ?? data.details;
  if (tree) walk(tree, '');

  const combined = `${rawBase} ${fieldErrs.join(' ')}`.toLowerCase();

  // Friendly explanations for frequent Discord API errors
  if (
    combined.includes('non-application') ||
    combined.includes('not owned by an application') ||
    combined.includes('webhooks que no son propiedad') ||
    combined.includes('interactive message components') ||
    combined.includes('componentes de mensajes interactivos')
  ) {
    return `Webhooks cannot send interactive components (non-link buttons, selects, or Overflow Menu). Switch to Bot Token or replace them with Link buttons.${code}`;
  }
  if (codeNum === 50001) {
    return `Missing Access: the bot cannot access this channel. Check server and channel permissions.${code}`;
  }
  if (codeNum === 50013) {
    return `Missing Permissions: the bot lacks permission to send messages or embeds in this channel.${code}`;
  }
  if (codeNum === 10003) {
    return `Unknown Channel: verify the Channel ID is valid and belongs to a server the bot is in.${code}`;
  }
  if (codeNum === 10008) {
    return `Unknown Message: the Message ID to edit or reply to was not found in this channel.${code}`;
  }
  if (codeNum === 10015) {
    return `Unknown Webhook: this webhook URL no longer exists or was deleted.${code}`;
  }
  if (codeNum === 50006) {
    return `Cannot send an empty message: add text, an embed, or a component first.${code}`;
  }
  if (codeNum === 50035 && combined.includes('emoji')) {
    return `Invalid emoji detected in a button, select menu, or text field.${code}`;
  }
  if (combined.includes('401: unauthorized') || combined.includes('invalid token')) {
    return 'Invalid Token: double-check your Bot Token in the setup panel.';
  }

  return fieldErrs.length ? `${rawBase}${code} - ${fieldErrs.join(' | ')}` : `${rawBase}${code}`;
}

// ── Labels / icons ────────────────────────────────────────────────────────────

export const TYPE_LABEL: Record<number, string> = {
  1: 'Action Row', 2: 'Button', 3: 'Select (text)',
  5: 'Select (users)', 6: 'Select (roles)',
  7: 'Select (mentions)', 8: 'Select (channels)',
  9: 'Section', 10: 'Text', 11: 'Thumbnail',
  12: 'Gallery', 13: 'File', 14: 'Divider', 17: 'Container',
  24: 'Collapsible', 25: 'Overflow Menu', 26: 'Menu Action',
};

export const TYPE_ICON: Record<number, string> = {
  1: '▦', 2: '⊙', 3: '≡', 5: '👤', 6: '🎭',
  7: '💬', 8: '#', 9: '▤', 10: '¶',
  11: '🖼', 12: '⊞', 13: '📄', 14: '─', 17: '📦',
  24: '▾', 25: '⋯', 26: '•',
};

export const BUTTON_STYLE_NAMES: Record<number, string> = {
  1: 'Primary', 2: 'Secondary', 3: 'Success', 4: 'Danger', 5: 'Link',
};

export const BUTTON_STYLE_COLORS: Record<number, string> = {
  1: '#5865F2', 2: '#4e5058', 3: '#2d7d46', 4: '#c0392b', 5: '#4e5058',
};

// ── New node factories ────────────────────────────────────────────────────────

export const newText         = (): any => ({ _id: uid(), type: 10, content: '' });
export const newDivider      = (): any => ({ _id: uid(), type: 14, divider: true, spacing: 1 });
export const newSection      = (): any => ({ _id: uid(), type: 9, components: [newText()] });
export const newGallery      = (): any => ({ _id: uid(), type: 12, items: [{ media: { url: '' }, spoiler: false }] });
export const newButton       = (): any => ({ _id: uid(), type: 2, style: 1, label: 'Button', custom_id: `btn_${uid()}` });
export const newSelectMenu   = (): any => ({ _id: uid(), type: 3, custom_id: `sel_${uid()}`, placeholder: '', options: [] });
export const newUserSelect   = (): any => ({ _id: uid(), type: 5, custom_id: `sel_${uid()}`, placeholder: '' });
export const newRoleSelect   = (): any => ({ _id: uid(), type: 6, custom_id: `sel_${uid()}`, placeholder: '' });
export const newMentionSelect= (): any => ({ _id: uid(), type: 7, custom_id: `sel_${uid()}`, placeholder: '' });
export const newChannelSelect= (): any => ({ _id: uid(), type: 8, custom_id: `sel_${uid()}`, placeholder: '' });
export const newActionRow    = (): any => ({ _id: uid(), type: 1, components: [] });
export const newContainer    = (): any => ({ _id: uid(), type: 17, accent_color: null, spoiler: false, components: [] });
export const newFile         = (): any => ({ _id: uid(), type: 13, file: { url: 'attachment://file.txt' }, spoiler: false });
export const newCollapsible  = (): any => ({
  _id: uid(), type: 24,
  items: [{
    _id: uid(),
    label: 'Details',
    description: 'Click to expand',
    expanded: true,
    components: [{ _id: uid(), type: 10, content: 'Content inside the collapsible block.' }],
  }],
});
export const newOverflowMenu = (): any => ({
  _id: uid(), type: 25,
  groups: [{
    components: [
      { _id: uid(), type: 26, label: 'View details', custom_id: `ovf_${uid()}` },
      { _id: uid(), type: 26, label: 'Open link', url: 'https://discord.com' },
    ],
  }],
});

export const SEL_TYPES = [3, 5, 6, 7, 8];
