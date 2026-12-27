import { useRef } from 'react';
import { uid, newText, newDivider, newSection, newGallery, newFile, newActionRow, parseEmojiInput, formatEmojiInput } from '../lib/utils';
import { useT } from '../lib/i18n';
import FormatToolbar from './FormatToolbar';
import AutoTextarea from './AutoTextarea';
import FileDropzone from './FileDropzone';
import { addToast } from './ToastSystem';
import { Fi } from './Icons';
import { removeAttachment } from '../lib/attachments';

interface Props {
  node: any | null;
  onChange: (patch: any) => void;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="field">
      <label>{label}</label>
      {children}
    </div>
  );
}

// ─── sub-editors ──────────────────────────────────────────────────────────────

const TEXT_LIMIT = 4000;

function TextEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t } = useT();
  const taRef = useRef<HTMLTextAreaElement>(null);
  const len = (node.content ?? '').length;
  const over = len > TEXT_LIMIT;
  const warn = !over && len > TEXT_LIMIT * 0.85;
  return (
    <div className="props-section">
      <Field label={t('pe_content')}>
        <FormatToolbar targetRef={taRef} onChange={v => onChange({ content: v })} />
        <AutoTextarea inputRef={taRef} value={node.content ?? ''} minLines={4} onChange={v => onChange({ content: v })}
          style={over ? { borderColor: '#ed4245' } : warn ? { borderColor: '#fcc419' } : undefined} />
        <div style={{ textAlign: 'right', fontSize: 11, fontWeight: 600, marginTop: 4,
          color: over ? '#f38588' : warn ? '#fcc419' : '#8b919c' }}>
          {len} / {TEXT_LIMIT}{over ? ' !' : ''}
        </div>
      </Field>
    </div>
  );
}

function DividerEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t } = useT();
  return (
    <div className="props-section">
      <Field label={t('pe_spacing')}>
        <select value={node.spacing ?? 1} onChange={e => onChange({ spacing: Number(e.target.value) })}>
          <option value={1}>{t('pe_sp_normal')}</option>
          <option value={2}>{t('pe_sp_large')}</option>
        </select>
      </Field>
      <Field label={t('pe_divider_visible')}>
        <select value={node.divider ? 'true' : 'false'} onChange={e => onChange({ divider: e.target.value === 'true' })}>
          <option value="true">{t('yes')}</option>
          <option value="false">{t('no')}</option>
        </select>
      </Field>
    </div>
  );
}

function ThumbnailEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t, lang } = useT();
  const dropLabel = lang === 'en' ? 'Drop image or click' : lang === 'pt' ? 'Arraste uma imagem ou clique' : 'Arrastra una imagen o haz clic';
  return (
    <div className="props-section">
      <FileDropzone
        value={node.media?.url ?? ''}
        accept="image/*"
        label={dropLabel}
        hint="PNG, JPG, GIF, WEBP · máx. 10 MB"
        onChange={url => onChange({ media: { url } })}
        onError={msg => addToast(msg, 'err')}
      />
      <Field label={t('pe_image_url')}>
        <input value={node.media?.url ?? ''} placeholder="https://..." onChange={e => onChange({ media: { url: e.target.value } })} />
      </Field>
      <Field label={t('pe_alt')}>
        <input value={node.description ?? ''} onChange={e => onChange({ description: e.target.value || null })} />
      </Field>
      <Field label={t('pe_spoiler')}>
        <select value={node.spoiler ? 'true' : 'false'} onChange={e => onChange({ spoiler: e.target.value === 'true' })}>
          <option value="false">{t('no')}</option>
          <option value="true">{t('yes')}</option>
        </select>
      </Field>
    </div>
  );
}

function SectionEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t } = useT();
  const acc = node.accessory;
  return (
    <div className="props-section">
      <div className="props-title">{t('pe_accessory')}</div>
      <div className="row wrap">
        <button className={`btn-secondary ${!acc ? 'btn-primary' : ''}`} onClick={() => onChange({ accessory: undefined })}>{t('pe_accessory_none')}</button>
        <button className={`btn-secondary ${acc?.type === 11 ? 'btn-primary' : ''}`}
          onClick={() => onChange({ accessory: { _id: uid(), type: 11, media: { url: '' }, description: null, spoiler: false } })}>Thumbnail</button>
        <button className={`btn-secondary ${acc?.type === 2 ? 'btn-primary' : ''}`}
          onClick={() => onChange({ accessory: { _id: uid(), type: 2, style: 1, label: 'Button', custom_id: `btn_${uid()}` } })}>{t('pe_accessory_btn')}</button>
        <button className={`btn-secondary ${acc?.type === 25 ? 'btn-primary' : ''}`}
          onClick={() => onChange({ accessory: { _id: uid(), type: 25, groups: [{ components: [{ _id: uid(), type: 26, label: 'Acción', custom_id: `ovf_${uid()}` }] }] } })}>Overflow</button>
      </div>
      {acc && <small>{t('pe_accessory_edit')}</small>}
    </div>
  );
}

function GalleryEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t, lang } = useT();
  const items: any[] = node.items ?? [];
  const setItem = (i: number, patch: any) => {
    const next = items.map((it: any, j: number) => j === i ? { ...it, ...patch } : it);
    onChange({ items: next });
  };
  const addItem = () => onChange({ items: [...items, { media: { url: '' }, spoiler: false }] });
  const removeItem = (i: number) => {
    removeAttachment(items[i]?.media?.url);
    onChange({ items: items.filter((_: any, j: number) => j !== i) });
  };
  const delLabel = lang === 'en' ? 'Remove' : lang === 'pt' ? 'Remover' : 'Eliminar';
  const dropLabel = lang === 'en' ? 'Drop image or click' : lang === 'pt' ? 'Arraste uma imagem ou clique' : 'Arrastra una imagen o haz clic';

  return (
    <div className="props-section">
      <div className="row">
        <div className="props-title grow">{t('pe_gallery_images', items.length)}</div>
        {items.length < 10 && <button className="btn-secondary" style={{ fontSize: 12, padding: '4px 9px' }} onClick={addItem}>{t('pe_gallery_add')}</button>}
      </div>
      <div className="gallery-items">
        {items.map((it: any, i: number) => (
          <div key={i} className="gallery-item">
            <div className="gallery-item-header">
              <span>{t('pe_image_n', i + 1)}</span>
              <button type="button" className="gallery-del-btn" onClick={() => removeItem(i)} title={delLabel}>
                <Fi name="trash" style={{ fontSize: 12 }} />
                <span>{delLabel}</span>
              </button>
            </div>
            <FileDropzone
              value={it.media?.url ?? ''}
              accept="image/*"
              label={dropLabel}
              hint="PNG, JPG, GIF, WEBP · máx. 10 MB"
              onChange={url => setItem(i, { media: { url } })}
              onError={msg => addToast(msg, 'err')}
            />
            <Field label="URL">
              <input value={it.media?.url ?? ''} placeholder="https://..." onChange={e => setItem(i, { media: { url: e.target.value } })} />
            </Field>
            <Field label={t('pe_description')}>
              <input value={it.description ?? ''} onChange={e => setItem(i, { description: e.target.value || undefined })} />
            </Field>
            <Field label={t('pe_spoiler')}>
              <select value={it.spoiler ? 'true' : 'false'} onChange={e => setItem(i, { spoiler: e.target.value === 'true' })}>
                <option value="false">{t('no')}</option>
                <option value="true">{t('yes')}</option>
              </select>
            </Field>
          </div>
        ))}
      </div>
    </div>
  );
}

function BotRequiredNotice({ extra }: { extra?: React.ReactNode }) {
  const { lang } = useT();
  const text = lang === 'en'
    ? {
        title: 'Requires a Bot',
        body: 'Webhooks only support link buttons. Interactive actions (roles, tickets, commands) need a bot or ',
      }
    : lang === 'pt'
      ? {
          title: 'Requer um Bot',
          body: 'Webhooks só suportam botões de link. Ações interativas (cargos, tickets, comandos) precisam de bot ou ',
        }
      : {
          title: 'Requiere un Bot',
          body: 'Webhooks solo soportan botones de enlace. Las acciones (roles, tickets, comandos) requieren un bot o ',
        };
  return (
    <div style={{
      background: '#23252a',
      border: '1px solid #3f4147',
      borderLeft: '3px solid #f0b232',
      borderRadius: 6,
      padding: '9px 11px',
      fontSize: 12,
      color: '#b5bac1',
      lineHeight: 1.45,
      display: 'flex',
      gap: 9,
      alignItems: 'flex-start',
    }}>
      <span style={{ color: '#f0b232', flexShrink: 0, marginTop: 1, display: 'inline-flex' }}>
        <Fi name="info" style={{ fontSize: 14 }} />
      </span>
      <div style={{ minWidth: 0 }}>
        <strong style={{ color: '#f2f3f5', fontWeight: 700, fontSize: 12 }}>{text.title}</strong>
        <div style={{ marginTop: 2, color: '#a3a9b3' }}>
          {text.body}
          <a href="https://petto.sbs" target="_blank" rel="noopener noreferrer" style={{ color: '#a5b4fc', fontWeight: 600, textDecoration: 'none' }}>Petto</a>.
        </div>
        {extra && <div style={{ marginTop: 5, fontSize: 11.5, color: '#9ea5ae' }}>{extra}</div>}
      </div>
    </div>
  );
}

function ButtonEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t } = useT();
  const STYLES = [
    { v: 1, label: 'Primary', bg: '#5865f2' },
    { v: 2, label: 'Secondary', bg: '#4e5058' },
    { v: 3, label: 'Success', bg: '#2d7d46' },
    { v: 4, label: 'Danger', bg: '#c0392b' },
    { v: 5, label: 'Link', bg: '#4e5058' },
  ];
  return (
    <div className="props-section">
      <Field label={t('pe_btn_label')}>
        <input value={node.label ?? ''} onChange={e => onChange({ label: e.target.value })} />
      </Field>
      <Field label={t('pe_btn_style')}>
        <div className="row wrap">
          {STYLES.map(s => (
            <button key={s.v}
              style={{ background: s.bg, color: '#fff', padding: '4px 10px', fontSize: 12, opacity: node.style === s.v ? 1 : .45 }}
              onClick={() => onChange({ style: s.v })}>{s.label}</button>
          ))}
        </div>
      </Field>
      {node.style === 5
        ? <Field label={t('pe_btn_url')}><input value={node.url ?? ''} placeholder="https://..." onChange={e => onChange({ url: e.target.value, custom_id: undefined })} /></Field>
        : (
          <>
            <BotRequiredNotice />
            <Field label={t('pe_btn_custom_id')}><input value={node.custom_id ?? ''} onChange={e => onChange({ custom_id: e.target.value })} /></Field>
          </>
        )
      }
      <Field label={t('pe_btn_emoji')}>
        <input value={formatEmojiInput(node.emoji)} placeholder="😀, <:name:id> or name:id" onChange={e => onChange({ emoji: parseEmojiInput(e.target.value) })} />
        <small style={{ color: '#8b919c', fontSize: 10.5, marginTop: 2, lineHeight: 1.4 }}>
          Use a Unicode emoji, <code style={{ color: '#dbdee1' }}>&lt;:name:id&gt;</code>, <code style={{ color: '#dbdee1' }}>&lt;a:name:id&gt;</code>, or <code style={{ color: '#dbdee1' }}>name:id</code>
        </small>
      </Field>
      <Field label={t('pe_btn_disabled')}>
        <select value={node.disabled ? 'true' : 'false'} onChange={e => onChange({ disabled: e.target.value === 'true' })}>
          <option value="false">{t('no')}</option>
          <option value="true">{t('yes')}</option>
        </select>
      </Field>
    </div>
  );
}

function SelectMenuEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t } = useT();
  const opts: any[] = node.options ?? [];
  const setOpt = (i: number, patch: any) => onChange({ options: opts.map((o: any, j: number) => j === i ? { ...o, ...patch } : o) });
  const addOpt = () => onChange({ options: [...opts, { label: 'Option', value: `opt_${uid()}` }] });
  const removeOpt = (i: number) => onChange({ options: opts.filter((_: any, j: number) => j !== i) });
  const isString = node.type === 3;

  const SEL_LABELS: Record<number, string> = {
    3: t('comp_select_text'),
    5: t('comp_select_users'),
    6: t('comp_select_roles'),
    7: t('comp_select_mentions'),
    8: t('comp_select_channels'),
  };
  const SEL_HINTS: Record<number, string> = {
    3: t('pe_sel_hint_3'), 5: t('pe_sel_hint_5'), 6: t('pe_sel_hint_6'),
    7: t('pe_sel_hint_7'), 8: t('pe_sel_hint_8'),
  };
  const hint = SEL_HINTS[node.type] ?? SEL_HINTS[3];
  const phFallback = node.type === 6 ? t('pe_cont_sel_placeholder_rol') : node.type === 5 ? t('pe_cont_sel_placeholder_user') : '…';

  return (
    <div className="props-section">
      <Field label={t('pe_sel_type')}>
        <select value={node.type} onChange={e => onChange({ type: Number(e.target.value), options: [] })}>
          {Object.entries(SEL_LABELS).map(([tp, label]) => (
            <option key={tp} value={tp}>{label}</option>
          ))}
        </select>
      </Field>
      <BotRequiredNotice extra={
        <>
          {hint}
          {node.type === 6 && <span style={{ display: 'block', marginTop: 3, color: '#57f287', fontWeight: 600 }}>{t('pe_sel_role_warn')}</span>}
        </>
      } />

      <Field label={t('pe_sel_custom_id')}>
        <input value={node.custom_id ?? ''} onChange={e => onChange({ custom_id: e.target.value })} />
      </Field>
      <Field label={t('pe_sel_placeholder')}>
        <input value={node.placeholder ?? ''} placeholder={isString ? '…' : phFallback}
          onChange={e => onChange({ placeholder: e.target.value })} />
      </Field>
      <div className="row">
        <div className="field grow"><label>{t('pe_sel_min')}</label><input type="number" min={0} max={25} value={node.min_values ?? 1} onChange={e => onChange({ min_values: Number(e.target.value) })} /></div>
        <div className="field grow"><label>{t('pe_sel_max')}</label><input type="number" min={1} max={25} value={node.max_values ?? 1} onChange={e => onChange({ max_values: Number(e.target.value) })} /></div>
      </div>

      {isString && (
        <>
          <div className="row">
            <div className="props-title grow">{t('pe_opts_title', opts.length)}</div>
            {opts.length < 25 && <button className="btn-secondary" style={{ fontSize: 12, padding: '3px 8px' }} onClick={addOpt}>{t('pe_opts_add')}</button>}
          </div>
          {!opts.length && <small style={{ color: '#ed4245' }}>{t('pe_opt_warn')}</small>}
          <div className="options-list">
            {opts.map((o: any, i: number) => (
              <div key={i} className="option-item">
                <div className="option-item-header">
                  <span>{t('pe_opt_n', i + 1)}</span>
                  <button className="btn-icon" style={{ color: '#c0392b', opacity: 1, pointerEvents: 'auto' }} onClick={() => removeOpt(i)}>✕</button>
                </div>
                <Field label={t('pe_opt_label')}><input value={o.label ?? ''} onChange={e => setOpt(i, { label: e.target.value })} /></Field>
                <Field label={t('pe_opt_value')}><input value={o.value ?? ''} onChange={e => setOpt(i, { value: e.target.value })} /></Field>
                <Field label={t('pe_description')}><input value={o.description ?? ''} onChange={e => setOpt(i, { description: e.target.value || undefined })} /></Field>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function ActionRowEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t } = useT();
  const kids: any[] = node.components ?? [];
  const hasButtons = kids.some((c: any) => c.type === 2);
  const hasSel = kids.some((c: any) => [3,5,6,7,8].includes(c.type));
  const conflict = hasButtons && hasSel;

  return (
    <div className="props-section">
      {conflict && (
        <div style={{ background: 'rgba(192,57,43,.2)', borderRadius: 4, padding: '6px 10px', fontSize: 12, color: '#ed4245' }}>
          {t('pe_row_conflict')}
        </div>
      )}
      <small>{t('pe_row_hint')}</small>
      <small style={{ marginTop: 4 }}>
        {t('pe_row_rule')}
      </small>
    </div>
  );
}

function ContainerEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t } = useT();
  const hexVal = node.accent_color != null ? '#' + node.accent_color.toString(16).padStart(6, '0') : '#000000';

  return (
    <div className="props-section">
      <Field label={t('pe_accent_color')}>
        <div className="row">
          <input type="color" value={hexVal}
            onChange={e => onChange({ accent_color: parseInt(e.target.value.replace('#', ''), 16) })} />
          <button className="btn-secondary" style={{ fontSize: 12, padding: '3px 8px' }} onClick={() => onChange({ accent_color: null })}>{t('pe_no_color')}</button>
        </div>
      </Field>
      <Field label={t('pe_spoiler')}>
        <select value={node.spoiler ? 'true' : 'false'} onChange={e => onChange({ spoiler: e.target.value === 'true' })}>
          <option value="false">{t('no')}</option>
          <option value="true">{t('yes')}</option>
        </select>
      </Field>
    </div>
  );
}

function FileEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { t, lang } = useT();
  const hint = lang === 'en'
    ? 'Drop a file from your device or enter attachment://filename.ext manually.'
    : lang === 'pt'
      ? 'Arraste um arquivo do dispositivo ou digite attachment://arquivo.ext.'
      : 'Arrastra un archivo desde tu dispositivo o escribe attachment://archivo.ext.';
  const dropLabel = lang === 'en' ? 'Drop a file here or click' : lang === 'pt' ? 'Arraste um arquivo aqui ou clique' : 'Arrastra un archivo aquí o haz clic';
  return (
    <div className="props-section">
      <FileDropzone
        value={node.file?.url ?? ''}
        label={dropLabel}
        hint="Máx. 10 MB"
        onChange={url => onChange({ file: { url } })}
        onError={msg => addToast(msg, 'err')}
      />
      <Field label="File URL (attachment://...)">
        <input
          value={node.file?.url ?? ''}
          placeholder="attachment://documento.pdf"
          onChange={e => onChange({ file: { url: e.target.value } })}
        />
      </Field>
      <Field label={t('pe_spoiler')}>
        <select value={node.spoiler ? 'true' : 'false'} onChange={e => onChange({ spoiler: e.target.value === 'true' })}>
          <option value="false">{t('no')}</option>
          <option value="true">{t('yes')}</option>
        </select>
      </Field>
      <div style={{ fontSize: 11.5, color: '#9ea5ae', lineHeight: 1.4 }}>{hint}</div>
    </div>
  );
}

function CollapsibleEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { lang } = useT();
  const items: any[] = node.items ?? [];
  const L = lang === 'en'
    ? { note: 'Preview API component (type 24). Clicking items toggles them live in the preview.', addItem: '+ Add item', item: 'Item', label: 'Header label', desc: 'Description (optional)', expanded: 'Expanded by default', addChild: 'Add inside item:' }
    : lang === 'pt'
      ? { note: 'Componente preview da API (type 24). Clique nos itens para abrir/fechar no preview.', addItem: '+ Adicionar item', item: 'Item', label: 'Título do item', desc: 'Descrição (opcional)', expanded: 'Expandido por padrão', addChild: 'Adicionar dentro:' }
      : { note: 'Componente preview de la API (type 24). Haz clic en los ítems para expandir/colapsar en vivo.', addItem: '+ Añadir ítem', item: 'Ítem', label: 'Título del ítem', desc: 'Descripción (opcional)', expanded: 'Expandido por defecto', addChild: 'Añadir dentro:' };

  const setItem = (i: number, patch: any) =>
    onChange({ items: items.map((it, j) => j === i ? { ...it, ...patch } : it) });
  const addItem = () => {
    if (items.length >= 10) return;
    onChange({ items: [...items, { _id: uid(), label: `${L.item} ${items.length + 1}`, expanded: false, components: [newText()] }] });
  };
  const removeItem = (i: number) => onChange({ items: items.filter((_, j) => j !== i) });
  const addChild = (i: number, child: any) =>
    setItem(i, { components: [...(items[i].components ?? []), child] });

  return (
    <div className="props-section">
      <div className="row">
        <div className="props-title grow">{L.item}s ({items.length}/10)</div>
        {items.length < 10 && (
          <button className="btn-secondary" style={{ fontSize: 11.5, padding: '4px 9px' }} onClick={addItem}>{L.addItem}</button>
        )}
      </div>
      <div style={{ fontSize: 11.5, color: '#9ea5ae', lineHeight: 1.4 }}>{L.note}</div>
      <div className="gallery-items">
        {items.map((it, i) => (
          <div key={it._id || i} className="gallery-item">
            <div className="gallery-item-header">
              <span>{L.item} {i + 1}</span>
              <button className="btn-icon" style={{ color: '#f38588', opacity: 1, pointerEvents: 'auto' }} onClick={() => removeItem(i)}>✕</button>
            </div>
            <Field label={L.label}>
              <input value={it.label ?? ''} onChange={e => setItem(i, { label: e.target.value })} />
            </Field>
            <Field label={L.desc}>
              <input value={it.description ?? ''} onChange={e => setItem(i, { description: e.target.value || undefined })} />
            </Field>
            <Field label={L.expanded}>
              <select value={it.expanded ? 'true' : 'false'} onChange={e => setItem(i, { expanded: e.target.value === 'true' })}>
                <option value="true">Sí</option>
                <option value="false">No</option>
              </select>
            </Field>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 2 }}>
              <small>{L.addChild}</small>
              <div className="row wrap" style={{ gap: 4 }}>
                <button className="btn-secondary" style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => addChild(i, newText())}>+ Text</button>
                <button className="btn-secondary" style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => addChild(i, newDivider())}>+ Divider</button>
                <button className="btn-secondary" style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => addChild(i, newSection())}>+ Section</button>
                <button className="btn-secondary" style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => addChild(i, newGallery())}>+ Gallery</button>
                <button className="btn-secondary" style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => addChild(i, newFile())}>+ File</button>
                <button className="btn-secondary" style={{ fontSize: 11, padding: '3px 7px' }} onClick={() => addChild(i, newActionRow())}>+ Row</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OverflowMenuEditor({ node, onChange }: { node: any; onChange: (p: any) => void }) {
  const { lang } = useT();
  const groups: any[] = node.groups ?? [];
  const L = lang === 'en'
    ? { note: 'Preview API component (type 25). Click the "…" button in the preview to test it.', addGroup: '+ Group', group: 'Group', addAction: '+ Action', label: 'Label', desc: 'Description', url: 'URL (optional link)', cid: 'custom_id' }
    : lang === 'pt'
      ? { note: 'Componente preview da API (type 25). Clique em "…" no preview para testar.', addGroup: '+ Grupo', group: 'Grupo', addAction: '+ Ação', label: 'Texto', desc: 'Descrição', url: 'URL (link opcional)', cid: 'custom_id' }
      : { note: 'Componente preview de la API (type 25). Haz clic en "…" en el preview para probarlo.', addGroup: '+ Grupo', group: 'Grupo', addAction: '+ Acción', label: 'Etiqueta', desc: 'Descripción', url: 'URL (enlace opcional)', cid: 'custom_id' };

  const setGroup = (gi: number, comps: any[]) =>
    onChange({ groups: groups.map((g, j) => j === gi ? { ...g, components: comps } : g) });
  const addGroup = () =>
    onChange({ groups: [...groups, { components: [{ _id: uid(), type: 26, label: 'Acción', custom_id: `ovf_${uid()}` }] }] });
  const removeGroup = (gi: number) => onChange({ groups: groups.filter((_, j) => j !== gi) });

  return (
    <div className="props-section">
      <div className="row">
        <div className="props-title grow">{L.group}s ({groups.length})</div>
        <button className="btn-secondary" style={{ fontSize: 11.5, padding: '4px 9px' }} onClick={addGroup}>{L.addGroup}</button>
      </div>
      <div style={{ fontSize: 11.5, color: '#9ea5ae', lineHeight: 1.4 }}>{L.note}</div>
      {(node.groups ?? []).some((g: any) => (g.components ?? []).some((c: any) => Boolean(c.custom_id))) && <BotRequiredNotice />}
      <div className="gallery-items">
        {groups.map((g, gi) => (
          <div key={gi} className="gallery-item">
            <div className="gallery-item-header">
              <span>{L.group} {gi + 1}</span>
              <div className="row" style={{ gap: 4 }}>
                <button className="btn-secondary" style={{ fontSize: 10.5, padding: '2px 7px' }}
                  onClick={() => setGroup(gi, [...(g.components ?? []), { _id: uid(), type: 26, label: 'Nueva acción', custom_id: `ovf_${uid()}` }])}>{L.addAction}</button>
                <button className="btn-icon" style={{ color: '#f38588', opacity: 1, pointerEvents: 'auto' }} onClick={() => removeGroup(gi)}>✕</button>
              </div>
            </div>
            {(g.components ?? []).map((it: any, ii: number) => {
              const upd = (p: any) => setGroup(gi, g.components.map((c: any, k: number) => k === ii ? { ...c, ...p } : c));
              const del = () => setGroup(gi, g.components.filter((_: any, k: number) => k !== ii));
              return (
                <div key={it._id || ii} className="option-item">
                  <div className="option-item-header">
                    <span>Action {ii + 1}</span>
                    <button className="btn-icon" style={{ color: '#f38588', opacity: 1, pointerEvents: 'auto' }} onClick={del}>✕</button>
                  </div>
                  <Field label={L.label}><input value={it.label ?? ''} onChange={e => upd({ label: e.target.value })} /></Field>
                  <Field label={L.desc}><input value={it.description ?? ''} onChange={e => upd({ description: e.target.value || undefined })} /></Field>
                  <Field label="Emoji (optional)"><input value={formatEmojiInput(it.emoji)} placeholder="😀, <:name:id> or name:id" onChange={e => upd({ emoji: parseEmojiInput(e.target.value) })} /></Field>
                  <Field label={L.url}>
                    <input value={it.url ?? ''} placeholder="https://..." onChange={e => upd(e.target.value.trim() ? { url: e.target.value, custom_id: undefined } : { url: undefined, custom_id: it.custom_id || `ovf_${uid()}` })} />
                  </Field>
                  {!it.url && (
                    <Field label={L.cid}><input value={it.custom_id ?? ''} onChange={e => upd({ custom_id: e.target.value })} /></Field>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── main ─────────────────────────────────────────────────────────────────────

export default function PropertyEditor({ node, onChange }: Props) {
  const { t } = useT();

  if (!node) {
    return <div className="props-empty">{t('props_empty')}</div>;
  }

  const SEL_TYPES = [3, 5, 6, 7, 8];
  const typeName = {
    10: 'Text', 14: 'Divider', 9: 'Section', 11: 'Thumbnail', 12: 'Gallery',
    13: 'File', 2: 'Button', 3: 'Select Menu', 5: 'User Select', 6: 'Role Select',
    7: 'Mention Select', 8: 'Channel Select', 1: 'Action Row', 17: 'Container',
    24: 'Collapsible', 25: 'Overflow Menu', 26: 'Menu Action',
  }[node.type as number] ?? `Type ${node.type}`;

  const isPreview = node.type === 24 || node.type === 25 || node.type === 26;
  return (
    <div>
      <div style={{ padding: '10px 14px', borderBottom: '1px solid #3f4147', color: '#9ea5ae', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span>{t('props_editing')}</span>
        <strong style={{ color: '#f2f3f5' }}>{typeName}</strong>
        {isPreview && <span className="pe-preview-badge">Preview</span>}
      </div>
      {node.type === 10 && <TextEditor node={node} onChange={onChange} />}
      {node.type === 14 && <DividerEditor node={node} onChange={onChange} />}
      {node.type === 11 && <ThumbnailEditor node={node} onChange={onChange} />}
      {node.type === 9  && <SectionEditor node={node} onChange={onChange} />}
      {node.type === 12 && <GalleryEditor node={node} onChange={onChange} />}
      {node.type === 13 && <FileEditor node={node} onChange={onChange} />}
      {node.type === 24 && <CollapsibleEditor node={node} onChange={onChange} />}
      {node.type === 25 && <OverflowMenuEditor node={node} onChange={onChange} />}
      {node.type === 2  && <ButtonEditor node={node} onChange={onChange} />}
      {SEL_TYPES.includes(node.type) && <SelectMenuEditor node={node} onChange={onChange} />}
      {node.type === 1  && <ActionRowEditor node={node} onChange={onChange} />}
      {node.type === 17 && <ContainerEditor node={node} onChange={onChange} />}
    </div>
  );
}
