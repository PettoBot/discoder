import React, { useMemo, useState } from 'react';
import { DiscordAvatar, Fi } from '../Icons';
import { addToast } from '../ToastSystem';
import { useT } from '../../lib/i18n';
import UiSwitch from '../UiSwitch';

interface LinkPayload {
  url: string;
  title: string;
  description: string;
  color: string;
  image_url: string;
  large_image: boolean;
  provider: { name: string; url: string };
  author: { name: string; url: string };
}

const DEFAULT_LINK: LinkPayload = {
  url: 'https://petto.sbs',
  title: 'Discoder',
  description: 'Design embeds and Components V2 messages visually for Discord.',
  color: '#5865f2',
  image_url: '',
  large_image: false,
  provider: { name: 'Petto', url: 'https://petto.sbs' },
  author: { name: '', url: '' },
};

function encodeBase64Url(obj: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default function EmbedLinkTool() {
  const { lang } = useT();
  const [data, setData] = useState<LinkPayload>(DEFAULT_LINK);
  const [jsonOpen, setJsonOpen] = useState(false);
  const [jsonDraft, setJsonDraft] = useState('');

  const shareUrl = useMemo(() => {
    const clean: Record<string, any> = {};
    if (data.url.trim()) clean.url = data.url.trim();
    if (data.title.trim()) clean.title = data.title.trim();
    if (data.description.trim()) clean.description = data.description.trim();
    if (/^#[0-9a-fA-F]{6}$/.test(data.color)) clean.color = data.color;
    if (data.image_url.trim()) clean.image_url = data.image_url.trim();
    if (data.large_image) clean.large_image = true;
    if (data.provider.name.trim()) clean.provider = { name: data.provider.name.trim(), ...(data.provider.url.trim() ? { url: data.provider.url.trim() } : {}) };
    if (data.author.name.trim()) clean.author = { name: data.author.name.trim(), ...(data.author.url.trim() ? { url: data.author.url.trim() } : {}) };
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://discoder.petto.sbs';
    return `${origin}/e/${encodeBase64Url(clean)}`;
  }, [data]);

  const metaSnippet = useMemo(() => {
    const lines: string[] = [
      `<meta name="theme-color" content="${escapeHtml(data.color)}" />`,
      `<meta property="og:title" content="${escapeHtml(data.title)}" />`,
    ];
    if (data.description.trim()) lines.push(`<meta property="og:description" content="${escapeHtml(data.description)}" />`);
    if (data.provider.name.trim()) lines.push(`<meta property="og:site_name" content="${escapeHtml(data.provider.name)}" />`);
    if (data.image_url.trim()) lines.push(`<meta property="og:image" content="${escapeHtml(data.image_url)}" />`);
    lines.push(`<meta name="twitter:card" content="${data.large_image && data.image_url.trim() ? 'summary_large_image' : 'summary'}" />`);
    if (data.url.trim()) lines.push(`<meta http-equiv="refresh" content="0;url=${escapeHtml(data.url.trim())}" />`);
    return lines.join('\n');
  }, [data]);

  const copy = (txt: string, msg: string) => {
    navigator.clipboard.writeText(txt);
    addToast(msg, 'ok');
  };

  const openJson = () => {
    setJsonDraft(JSON.stringify(data, null, 2));
    setJsonOpen(true);
  };

  const saveJson = () => {
    try {
      const parsed = JSON.parse(jsonDraft);
      setData({
        url: String(parsed.url ?? ''),
        title: String(parsed.title ?? ''),
        description: String(parsed.description ?? ''),
        color: String(parsed.color ?? '#5865f2'),
        image_url: String(parsed.image_url ?? ''),
        large_image: Boolean(parsed.large_image),
        provider: { name: String(parsed.provider?.name ?? ''), url: String(parsed.provider?.url ?? '') },
        author: { name: String(parsed.author?.name ?? ''), url: String(parsed.author?.url ?? '') },
      });
      setJsonOpen(false);
    } catch {
      addToast('Invalid JSON', 'err');
    }
  };

  const L = lang === 'es'
    ? {
        title: 'Embed Links (Enlaces con vista previa)',
        desc: 'Genera enlaces con vista previa OpenGraph real (sin base de datos) listos para compartir en Discord o copiar las meta etiquetas HTML.',
        copyUrl: 'Copiar enlace',
        copyHtml: 'Copiar meta HTML',
        jsonBtn: 'Código JSON',
      }
    : lang === 'pt'
      ? {
          title: 'Embed Links (Links com preview)',
          desc: 'Gere links com preview OpenGraph real (sem banco de dados) prontos para compartilhar no Discord ou copie as meta tags HTML.',
          copyUrl: 'Copiar link',
          copyHtml: 'Copiar meta HTML',
          jsonBtn: 'Código JSON',
        }
      : {
          title: 'Embed Links',
          desc: 'Create shareable OpenGraph embed links powered directly by /e/[data] with zero database required, or copy the raw HTML meta tags.',
          copyUrl: 'Copy Link',
          copyHtml: 'Copy HTML Meta',
          jsonBtn: 'JSON Code',
        };

  return (
    <div className="tool-panel">
      <div className="tool-head tool-row-between">
        <div>
          <h2>{L.title}</h2>
          <p>{L.desc}</p>
        </div>
        <button type="button" className="btn-secondary" style={{ height: 34, flexShrink: 0 }} onClick={openJson}>
          {L.jsonBtn}
        </button>
      </div>

      <div className="el-layout">
        <div className="tool-card">
          <div className="field">
            <label>Redirect URL</label>
            <input value={data.url} onChange={e => setData({ ...data, url: e.target.value })} placeholder="https://..." />
          </div>
          <div className="tool-grid-2">
            <div className="field">
              <label>Title ({data.title.length}/256)</label>
              <input value={data.title} maxLength={256} onChange={e => setData({ ...data, title: e.target.value })} />
            </div>
          <div className="field">
            <label>Color</label>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <input type="color" value={/^#[0-9a-fA-F]{6}$/.test(data.color) ? data.color : '#5865f2'} onChange={e => setData({ ...data, color: e.target.value })} style={{ width: 38, height: 34, flexShrink: 0 }} />
              <input value={data.color} onChange={e => setData({ ...data, color: e.target.value })} placeholder="#5865f2" style={{ width: 92, fontFamily: 'monospace' }} />
              <div style={{ display: 'flex', gap: 4 }}>
                {['#5865f2', '#57f287', '#fee75c', '#eb459e', '#ed4245'].map(c => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    className={`eb-swatch${data.color.toLowerCase() === c ? ' active' : ''}`}
                    style={{ background: c, padding: 0, minHeight: 0 }}
                    onClick={() => setData({ ...data, color: c })}
                  />
                ))}
              </div>
            </div>
          </div>
          </div>
          <div className="tool-grid-2">
            <div className="field">
              <label>Provider</label>
              <input value={data.provider.name} onChange={e => setData({ ...data, provider: { ...data.provider, name: e.target.value } })} />
            </div>
            <div className="field">
              <label>Provider URL</label>
              <input value={data.provider.url} onChange={e => setData({ ...data, provider: { ...data.provider, url: e.target.value } })} placeholder="https://..." />
            </div>
          </div>
          <div className="tool-grid-2">
            <div className="field">
              <label>Author</label>
              <input value={data.author.name} onChange={e => setData({ ...data, author: { ...data.author, name: e.target.value } })} />
            </div>
            <div className="field">
              <label>Author URL</label>
              <input value={data.author.url} onChange={e => setData({ ...data, author: { ...data.author, url: e.target.value } })} placeholder="https://..." />
            </div>
          </div>
          <div className="field">
            <label>Description ({data.description.length}/4096)</label>
            <textarea value={data.description} maxLength={4096} onChange={e => setData({ ...data, description: e.target.value })} />
          </div>
          <div className="tool-grid-2">
            <div className="field">
              <label>Image URL</label>
              <input value={data.image_url} onChange={e => setData({ ...data, image_url: e.target.value })} placeholder="https://..." />
            </div>
            <div className="field" style={{ justifyContent: 'flex-end' }}>
              <div style={{ height: 34, display: 'flex', alignItems: 'center' }}>
                <UiSwitch
                  label="Large image"
                  checked={data.large_image}
                  onChange={v => setData({ ...data, large_image: v })}
                />
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="tool-card">
            <span className="tool-label">Discord Preview</span>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <DiscordAvatar src={null} size={38} alt="User" />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 7, marginBottom: 4 }}>
                  <strong style={{ color: '#f2f3f5', fontSize: 14 }}>Discoder</strong>
                  <span style={{ fontSize: 10, background: '#5865f2', color: '#fff', borderRadius: 4, padding: '1px 5px', fontWeight: 700 }}>APP</span>
                </div>
                <a href={shareUrl} target="_blank" rel="noreferrer" style={{ color: '#00a8fc', fontSize: 13, wordBreak: 'break-all', textDecoration: 'none' }}>
                  {shareUrl.length > 72 ? `${shareUrl.slice(0, 72)}...` : shareUrl}
                </a>
                <div style={{ display: 'flex', marginTop: 8, borderRadius: 8, overflow: 'hidden', background: '#23252a', maxWidth: 420 }}>
                  <div style={{ width: 4, background: /^#[0-9a-fA-F]{6}$/.test(data.color) ? data.color : '#5865f2', flexShrink: 0 }} />
                  <div style={{ padding: '10px 12px', flex: 1, minWidth: 0, display: 'flex', gap: 12 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      {data.provider.name && <div style={{ fontSize: 11.5, color: '#9ea5ae', marginBottom: 3 }}>{data.provider.name}</div>}
                      {data.author.name && <div style={{ fontSize: 12.5, fontWeight: 600, color: '#dbdee1', marginBottom: 3 }}>{data.author.name}</div>}
                      {data.title && <div style={{ fontSize: 14.5, fontWeight: 700, color: '#00a8fc', marginBottom: 4 }}>{data.title}</div>}
                      {data.description && <div style={{ fontSize: 13, color: '#dbdee1', lineHeight: 1.45, whiteSpace: 'pre-wrap' }}>{data.description}</div>}
                      {data.large_image && data.image_url && (
                        <img src={data.image_url} alt="" style={{ maxWidth: '100%', borderRadius: 4, marginTop: 8 }} onError={e => (e.currentTarget.style.display = 'none')} />
                      )}
                    </div>
                    {!data.large_image && data.image_url && (
                      <img src={data.image_url} alt="" style={{ width: 72, height: 72, borderRadius: 4, objectFit: 'cover', flexShrink: 0 }} onError={e => (e.currentTarget.style.display = 'none')} />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="tool-card">
            <div className="tool-row-between">
              <span className="tool-label" style={{ marginBottom: 0 }}>Shareable Link</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <a href={shareUrl} target="_blank" rel="noreferrer" className="btn-secondary" style={{ height: 32, padding: '0 10px', fontSize: 12, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Fi name="share-square" style={{ fontSize: 12 }} /> Preview
                </a>
                <button type="button" className="btn-success" style={{ height: 32, padding: '0 12px', fontSize: 12 }} onClick={() => copy(shareUrl, 'Embed link copied')}>
                  <Fi name="link" style={{ fontSize: 12 }} /> {L.copyUrl}
                </button>
              </div>
            </div>
            <pre className="tool-code" style={{ maxHeight: 72 }}>{shareUrl}</pre>
          </div>

          <div className="tool-card">
            <div className="tool-row-between">
              <span className="tool-label">HTML Meta Tags</span>
              <button type="button" className="btn-secondary" style={{ height: 32, padding: '0 12px', fontSize: 12 }} onClick={() => copy(metaSnippet, 'Meta HTML copied')}>
                <Fi name="copy" style={{ fontSize: 12 }} /> {L.copyHtml}
              </button>
            </div>
            <pre className="tool-code">{metaSnippet}</pre>
          </div>
        </div>
      </div>

      {jsonOpen && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setJsonOpen(false); }}>
          <div className="modal" style={{ width: 520 }}>
            <div className="modal-header">
              <div className="modal-header-icon"><Fi name="document" /></div>
              <div className="modal-header-text">
                <h2>{L.jsonBtn}</h2>
                <p>Edit embed link JSON directly</p>
              </div>
              <button className="modal-close" onClick={() => setJsonOpen(false)}>✕</button>
            </div>
            <div className="modal-body">
              <textarea
                value={jsonDraft}
                onChange={e => setJsonDraft(e.target.value)}
                style={{ minHeight: 260, fontFamily: 'monospace', fontSize: 12 }}
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" onClick={() => setJsonOpen(false)}>Cancel</button>
              <button type="button" className="btn-success" onClick={saveJson}>Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
