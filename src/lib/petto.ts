// Moves a message between this builder and the Petto dashboard.
//
// Petto stores a message as a small template (text, embeds, link buttons). It is sent between the
// two sites as a share code in the URL fragment: "p1." followed by the template as JSON, encoded
// with URL-safe base64. The fragment is never sent to a server, so the message stays private.
// The same format and limits live in Petto's src/utils/embedSchema.ts.

export const PETTO_IMPORT_URL = 'https://petto.sbs/dash/import';

const CODE_PREFIX = 'p1.';
const MAX_CODE_LENGTH = 16000;

const LIMITS = { content: 2000, embeds: 10, title: 256, description: 4096, fields: 25, fieldName: 256, fieldValue: 1024, footer: 2048, authorName: 256, url: 512, buttonRows: 5, buttonsPerRow: 5, buttonLabel: 80 } as const;

export interface PettoEmbed {
  title: string; description: string; color: number | null; url: string;
  thumbnail: string; image: string; timestamp: boolean;
  author: { name: string; icon?: string; url?: string };
  footer: { text: string; icon?: string };
  fields: { name: string; value: string; inline: boolean }[];
}
export interface PettoButton { label: string; url: string; emoji: string; disabled: boolean }
export interface PettoTemplate { content: string; embeds: PettoEmbed[]; buttons: PettoButton[][] }

const clip = (value: unknown, max: number) => String(value ?? '').slice(0, max);
const cleanUrl = (value: unknown) => {
  const text = clip(value, LIMITS.url).trim();
  return text === '' || /^https?:\/\/\S+$/i.test(text) || /^\{[a-z_.]+\}$/.test(text) ? text : '';
};

function toBase64Url(bytes: Uint8Array) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromBase64Url(text: string) {
  const padded = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  return Uint8Array.from(atob(padded), c => c.charCodeAt(0));
}

/** True when the text looks like a Petto share code, so callers can try it before plain JSON. */
export const isPettoCode = (text: string) => text.trim().startsWith(CODE_PREFIX);

/** Cleans anything that claims to be a Petto template into one that fits Discord's limits. */
export function cleanTemplate(raw: any): PettoTemplate {
  const embeds: any[] = Array.isArray(raw?.embeds) ? raw.embeds : [];
  const buttons: any[] = Array.isArray(raw?.buttons) ? raw.buttons : [];
  return {
    content: clip(raw?.content, LIMITS.content),
    embeds: embeds.slice(0, LIMITS.embeds).map(e => ({
      title: clip(e?.title, LIMITS.title),
      description: clip(e?.description, LIMITS.description),
      color: typeof e?.color === 'number' && e.color >= 0 && e.color <= 0xffffff ? Math.floor(e.color) : null,
      url: cleanUrl(e?.url), thumbnail: cleanUrl(e?.thumbnail), image: cleanUrl(e?.image),
      timestamp: Boolean(e?.timestamp),
      author: { name: clip(e?.author?.name, LIMITS.authorName), icon: cleanUrl(e?.author?.icon), url: cleanUrl(e?.author?.url) },
      footer: { text: clip(e?.footer?.text, LIMITS.footer), icon: cleanUrl(e?.footer?.icon) },
      fields: (Array.isArray(e?.fields) ? e.fields : []).slice(0, LIMITS.fields).map((f: any) => ({ name: clip(f?.name, LIMITS.fieldName), value: clip(f?.value, LIMITS.fieldValue), inline: Boolean(f?.inline) })),
    })),
    buttons: buttons.slice(0, LIMITS.buttonRows)
      .map(row => (Array.isArray(row) ? row : []).slice(0, LIMITS.buttonsPerRow).map((b: any) => ({ label: clip(b?.label, LIMITS.buttonLabel), url: cleanUrl(b?.url), emoji: clip(b?.emoji, 8), disabled: Boolean(b?.disabled) })))
      .filter(row => row.length > 0),
  };
}

export function encodePettoCode(template: PettoTemplate): string {
  return CODE_PREFIX + toBase64Url(new TextEncoder().encode(JSON.stringify(cleanTemplate(template))));
}

export function decodePettoCode(code: string): PettoTemplate | null {
  const text = code.trim();
  if (!isPettoCode(text) || text.length > MAX_CODE_LENGTH) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(text.slice(CODE_PREFIX.length))));
    return typeof parsed === 'object' && parsed !== null ? cleanTemplate(parsed) : null;
  } catch {
    return null;
  }
}

/** A Petto template as the Discord message body the builder already knows how to import. */
export function templateToPayload(template: PettoTemplate) {
  return {
    content: template.content || undefined,
    embeds: template.embeds.map(e => ({
      title: e.title || undefined, description: e.description || undefined, url: e.url || undefined,
      color: e.color ?? undefined, timestamp: e.timestamp ? new Date().toISOString() : undefined,
      author: e.author.name ? { name: e.author.name, url: e.author.url || undefined, icon_url: e.author.icon || undefined } : undefined,
      thumbnail: e.thumbnail ? { url: e.thumbnail } : undefined,
      image: e.image ? { url: e.image } : undefined,
      footer: e.footer.text ? { text: e.footer.text, icon_url: e.footer.icon || undefined } : undefined,
      fields: e.fields.map(f => ({ name: f.name, value: f.value, inline: f.inline })),
    })),
    components: template.buttons.map(row => ({
      type: 1,
      components: row.filter(b => b.label).map(b => ({ type: 2, style: 5, label: b.label, url: b.url, ...(b.emoji ? { emoji: { name: b.emoji } } : {}), ...(b.disabled ? { disabled: true } : {}) })),
    })).filter(row => row.components.length > 0),
  };
}

/** A Discord message body as a Petto template. Only link buttons carry over. */
export function payloadToTemplate(payload: any): PettoTemplate {
  const embeds: any[] = Array.isArray(payload?.embeds) ? payload.embeds : [];
  const rows: any[] = Array.isArray(payload?.components) ? payload.components : [];
  return cleanTemplate({
    content: payload?.content,
    embeds: embeds.map(e => ({
      title: e?.title, description: e?.description, url: e?.url, color: e?.color, timestamp: Boolean(e?.timestamp),
      author: { name: e?.author?.name, url: e?.author?.url, icon: e?.author?.icon_url },
      thumbnail: e?.thumbnail?.url, image: e?.image?.url,
      footer: { text: e?.footer?.text, icon: e?.footer?.icon_url },
      fields: e?.fields,
    })),
    buttons: rows.filter(r => r?.type === 1 && Array.isArray(r.components))
      .map(r => r.components.filter((b: any) => b?.style === 5 && b.url).map((b: any) => ({ label: b.label, url: b.url, emoji: b.emoji?.name, disabled: b.disabled }))),
  });
}

/** The address that opens the Petto dashboard's import page with this message. */
export const pettoImportLink = (template: PettoTemplate) => `${PETTO_IMPORT_URL}#import=${encodeURIComponent(encodePettoCode(template))}`;

// ---- Components V2 -------------------------------------------------------------------------------------------------
//
// A V2 message moves between this builder and the dashboard as "p2." followed by { components } as JSON, encoded like the
// "p1." code. Petto's V2 editor keeps containers, text, pictures, sections, dividers and rows of link buttons, so
// select menus, buttons that are not links and anything else are left out. The limits are Discord's: 40 components and
// 4000 characters of text. The same format and limits live in Petto's src/utils/embedSchema.ts.

const V2_PREFIX = 'p2.';
const V2_MAX_CODE_LENGTH = 40000;
const V2_LIMITS = { components: 40, text: 4000, buttonLabel: 80, rowButtons: 5, galleryItems: 10, sectionTexts: 3, description: 1024 } as const;

export const isPettoV2Code = (text: string) => text.trim().startsWith(V2_PREFIX);

const cleanV2Url = (value: unknown) => {
  const text = clip(value, LIMITS.url).trim();
  return text === '' || /^https?:\/\/\S+$/i.test(text) || /^\{[a-z_.]+\}$/i.test(text) ? text : '';
};
const cleanV2Emoji = (raw: any) => {
  const name = clip(raw?.name, 64);
  if (!name) return undefined;
  return /^\d{15,25}$/.test(String(raw?.id ?? '')) ? { name, id: String(raw.id), animated: Boolean(raw.animated) } : { name };
};
const linkButton = (raw: any) => {
  if (raw?.type !== 2 || raw.style !== 5 || !raw.url) return null;
  const emoji = cleanV2Emoji(raw.emoji);
  return { type: 2, style: 5, label: clip(raw.label, V2_LIMITS.buttonLabel), url: cleanV2Url(raw.url), ...(emoji ? { emoji } : {}), ...(raw.disabled ? { disabled: true } : {}) };
};

function cleanV2Child(raw: any): any | null {
  switch (raw?.type) {
    case 10: return { type: 10, content: clip(raw.content, V2_LIMITS.text) };
    case 14: return { type: 14, divider: raw.divider !== false, spacing: raw.spacing === 2 ? 2 : 1 };
    case 12: return { type: 12, items: (Array.isArray(raw.items) ? raw.items : []).slice(0, V2_LIMITS.galleryItems).map((item: any) => ({ media: { url: cleanV2Url(item?.media?.url) }, ...(item?.description ? { description: clip(item.description, V2_LIMITS.description) } : {}), ...(item?.spoiler ? { spoiler: true } : {}) })).filter((item: any) => item.media.url) };
    case 9: {
      const texts = (Array.isArray(raw.components) ? raw.components : []).filter((t: any) => t?.type === 10).slice(0, V2_LIMITS.sectionTexts).map((t: any) => ({ type: 10, content: clip(t.content, V2_LIMITS.text) }));
      if (!texts.length) return null;
      const accessory = raw.accessory?.type === 11 && cleanV2Url(raw.accessory.media?.url) ? { type: 11, media: { url: cleanV2Url(raw.accessory.media.url) }, ...(raw.accessory.description ? { description: clip(raw.accessory.description, V2_LIMITS.description) } : {}), ...(raw.accessory.spoiler ? { spoiler: true } : {}) } : raw.accessory?.type === 2 ? linkButton(raw.accessory) : null;
      return { type: 9, components: texts, ...(accessory ? { accessory } : {}) };
    }
    case 1: {
      const buttons = (Array.isArray(raw.components) ? raw.components : []).slice(0, V2_LIMITS.rowButtons).map(linkButton).filter(Boolean);
      return buttons.length ? { type: 1, components: buttons } : null;
    }
    default: return null;
  }
}

function countV2(nodes: any[]) {
  let components = 0;
  let chars = 0;
  const visit = (node: any) => {
    components += 1;
    if (typeof node.content === 'string') chars += node.content.length;
    for (const child of node.components ?? []) visit(child);
    if (node.accessory) visit(node.accessory);
  };
  nodes.forEach(visit);
  return { components, chars };
}

/** The components Petto can keep, cleaned to its limits, and whether something had to be left out. */
export function cleanV2Components(raw: unknown): { components: any[]; dropped: boolean } {
  const source: any[] = Array.isArray(raw) ? raw : [];
  const components: any[] = [];
  for (const node of source) {
    if (node?.type === 17) {
      const accent = Number.isInteger(node.accent_color) && node.accent_color >= 0 && node.accent_color <= 0xffffff ? node.accent_color : null;
      components.push({ type: 17, accent_color: accent, ...(node.spoiler ? { spoiler: true } : {}), components: (Array.isArray(node.components) ? node.components : []).map(cleanV2Child).filter(Boolean) });
    } else {
      const child = cleanV2Child(node);
      if (child) components.push(child);
    }
  }
  while (components.length > 1 && (countV2(components).components > V2_LIMITS.components || countV2(components).chars > V2_LIMITS.text)) components.pop();
  // Something was left out when the clean message has fewer components or less text than the one it came from.
  const before = countV2(stripIds(source));
  const after = countV2(components);
  return { components, dropped: after.components < before.components || after.chars < before.chars };
}

function stripIds(node: any): any {
  if (Array.isArray(node)) return node.map(stripIds);
  if (!node || typeof node !== 'object') return node;
  const isComponentNode = typeof node.type === 'number';
  const out: Record<string, any> = {};
  for (const [key, value] of Object.entries(node)) {
    if (key === '_id' || value === null || value === undefined) continue;
    // Strip only component node IDs; keep emoji.id and default_values[].id intact
    if (key === 'id' && isComponentNode) continue;
    out[key] = stripIds(value);
  }
  return out;
}

export function encodePettoV2Code(components: unknown): string {
  const { components: clean } = cleanV2Components(components);
  return V2_PREFIX + toBase64Url(new TextEncoder().encode(JSON.stringify({ components: clean })));
}

export function decodePettoV2Code(code: string): any[] | null {
  const text = code.trim();
  if (!isPettoV2Code(text) || text.length > V2_MAX_CODE_LENGTH) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(text.slice(V2_PREFIX.length))));
    return Array.isArray(parsed?.components) ? cleanV2Components(parsed.components).components : null;
  } catch {
    return null;
  }
}

/** The address that opens the Petto dashboard's import page with this V2 message. */
export const pettoV2ImportLink = (components: unknown) => `${PETTO_IMPORT_URL}#import=${encodeURIComponent(encodePettoV2Code(components))}`;
