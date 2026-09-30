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
