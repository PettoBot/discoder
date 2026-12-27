import React, { useState } from 'react';
import { TYPE_LABEL } from '../lib/utils';
import {
  IcPlus, IcCopy, IcChevronUp, IcChevronDown, IcX,
  IcGrid, IcText, IcLayout, IcImages, IcMinus, Fi,
} from './Icons';
import { useT } from '../lib/i18n';
import SmoothCollapse from './SmoothCollapse';

function nodeIcon(type: number): React.ReactNode {
  switch (type) {
    case 1:  return <IcGrid size={13} />;
    case 2:  return <Fi name="cursor-finger" style={{ fontSize: 13 }} />;
    case 3:  return <Fi name="list" style={{ fontSize: 13 }} />;
    case 5:  return <Fi name="user" style={{ fontSize: 13 }} />;
    case 6:  return <Fi name="shield" style={{ fontSize: 13 }} />;
    case 7:  return <Fi name="comment-alt" style={{ fontSize: 13 }} />;
    case 8:  return <Fi name="hashtag" style={{ fontSize: 13 }} />;
    case 9:  return <IcLayout size={13} />;
    case 10: return <IcText size={13} />;
    case 11: return <Fi name="picture" style={{ fontSize: 13 }} />;
    case 12: return <IcImages size={13} />;
    case 13: return <Fi name="document" style={{ fontSize: 13 }} />;
    case 14: return <IcMinus size={13} />;
    case 17: return <Fi name="box" style={{ fontSize: 13 }} />;
    case 24: return <Fi name="angle-small-down" style={{ fontSize: 13 }} />;
    case 25: return <Fi name="list" style={{ fontSize: 13 }} />;
    default: return <Fi name="info" style={{ fontSize: 13 }} />;
  }
}

function getLabel(node: any): string {
  const base = TYPE_LABEL[node.type] ?? `Type ${node.type}`;
  if (node.type === 10 && node.content) {
    const clean = node.content.replace(/\x1b\[[0-9;]*m/g, '');
    return `${clean.slice(0, 24)}${clean.length > 24 ? '…' : ''}`;
  }
  if (node.type === 2  && node.label)   return node.label;
  if (node.type === 11) return 'Thumbnail';
  if (node.type === 13) return (node.file?.url ?? '').replace(/^attachment:\/\//i, '') || 'sin archivo';
  if (node.type === 24) return 'Collapsible';
  if (node.type === 25) return 'Overflow Menu';
  return base;
}

function getCount(node: any): number | null {
  if (Array.isArray(node.components) && node.components.length > 0) return node.components.length;
  if (node.type === 24 && Array.isArray(node.items)) return node.items.length;
  if (node.type === 25 && Array.isArray(node.groups)) {
    return node.groups.reduce((s: number, g: any) => s + (g.components?.length ?? 0), 0);
  }
  return null;
}

interface Props {
  nodes: any[];
  selected: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onAddChild: (parentId: string, type: number) => void;
  onDuplicate: (id: string) => void;
}

function NodeRow({
  node,
  isRoot,
  selected,
  onSelect,
  onRemove,
  onMove,
  onAddChild,
  onDuplicate,
}: {
  node: any;
  isRoot: boolean;
  selected: string | null;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onMove: (id: string, dir: -1 | 1) => void;
  onAddChild: (pid: string, type: number) => void;
  onDuplicate: (id: string) => void;
}) {
  const { t } = useT();
  const [addOpen, setAddOpen] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const isSel = selected === node._id;

  const children: any[] = Array.isArray(node.components) ? node.components : [];
  const collItems: any[] = node.type === 24 && Array.isArray(node.items) ? node.items : [];
  const acc = node.accessory;
  const hasBranches = children.length > 0 || collItems.length > 0 || Boolean(acc);

  const addOpts17 = [
    { type: 10, icon: nodeIcon(10), label: t('comp_text') },
    { type: 14, icon: nodeIcon(14), label: t('comp_divider') },
    { type: 9,  icon: nodeIcon(9),  label: t('comp_section') },
    { type: 12, icon: nodeIcon(12), label: t('comp_gallery') },
    { type: 13, icon: nodeIcon(13), label: t('comp_file') },
    { type: 24, icon: nodeIcon(24), label: t('comp_collapsible') },
    { type: 1,  icon: nodeIcon(1),  label: 'Action Row' },
  ];
  const addOpts1 = [
    { type: 2,  icon: nodeIcon(2),  label: t('comp_button') },
    { type: 3,  icon: nodeIcon(3),  label: t('comp_select_text') },
    { type: 6,  icon: nodeIcon(6),  label: t('comp_select_roles') },
    { type: 5,  icon: nodeIcon(5),  label: t('comp_select_users') },
    { type: 7,  icon: nodeIcon(7),  label: t('comp_select_mentions') },
    { type: 8,  icon: nodeIcon(8),  label: t('comp_select_channels') },
    { type: 25, icon: nodeIcon(25), label: t('comp_overflow') },
  ];
  const addOpts = node.type === 17 ? addOpts17 : node.type === 1 ? addOpts1 : [];
  const canAdd = addOpts.length > 0;

  const label = getLabel(node);
  const count = getCount(node);
  const typeTag = TYPE_LABEL[node.type] ?? '';

  return (
    <div className={isRoot ? 'tree-root-item' : 'tree-branch'}>
      <div
        className={`tree-node${isSel ? ' selected' : ''}${hasBranches ? ' is-branch' : ''}`}
        onClick={() => { onSelect(node._id); setAddOpen(false); }}
        title={typeTag}
      >
        {hasBranches ? (
          <button
            type="button"
            className={`tree-twist${expanded ? ' open' : ''}`}
            onClick={e => { e.stopPropagation(); setExpanded(v => !v); }}
            aria-label={expanded ? 'Collapse' : 'Expand'}
          >
            <Fi name="angle-small-right" style={{ fontSize: 13 }} />
          </button>
        ) : (
          <span className="tree-twist-spacer" />
        )}

        <span className="tree-node-icon">{nodeIcon(node.type)}</span>
        <span className="tree-node-label">{label}</span>
        {count != null && <span className="tree-node-count">{count}</span>}

        <span className="tree-actions">
          {canAdd && (
            <button
              className="btn-icon add-btn"
              title="Añadir"
              onClick={e => { e.stopPropagation(); setExpanded(true); setAddOpen(o => !o); }}
            >
              <IcPlus size={13} />
            </button>
          )}
          <button className="btn-icon" style={{ color: '#a5c8ff' }} title="Duplicar"
            onClick={e => { e.stopPropagation(); onDuplicate(node._id); }}><IcCopy size={12} /></button>
          <button className="btn-icon" title="Subir" onClick={e => { e.stopPropagation(); onMove(node._id, -1); }}><IcChevronUp size={13} /></button>
          <button className="btn-icon" title="Bajar" onClick={e => { e.stopPropagation(); onMove(node._id, 1); }}><IcChevronDown size={13} /></button>
          <button className="btn-icon del-btn" title="Eliminar" onClick={e => { e.stopPropagation(); onRemove(node._id); }}><IcX size={13} /></button>
        </span>
      </div>

      <SmoothCollapse open={addOpen} duration={180}>
        <div className="tree-branches">
          <div className="tree-branch">
            <div className="tree-add-menu">
              {addOpts.map(opt => (
                <button
                  key={opt.type}
                  className="tree-add-opt"
                  onClick={() => { onAddChild(node._id, opt.type); setAddOpen(false); }}
                >
                  <span className="tree-add-ic">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </SmoothCollapse>

      {hasBranches && (
        <SmoothCollapse open={expanded} duration={200}>
          <div className="tree-branches">
            {children.map((c: any) => (
              <NodeRow
                key={c._id}
                node={c}
                isRoot={false}
                selected={selected}
                onSelect={onSelect}
                onRemove={onRemove}
                onMove={onMove}
                onAddChild={onAddChild}
                onDuplicate={onDuplicate}
              />
            ))}

            {collItems.map((it: any, idx: number) => (
              <div key={it._id || idx} className="tree-branch">
                <div className="tree-group-row">
                  <span className="tree-node-icon"><Fi name="angle-small-down" style={{ fontSize: 12 }} /></span>
                  <span>{it.label || `Item ${idx + 1}`}</span>
                </div>
                {Array.isArray(it.components) && it.components.length > 0 && (
                  <div className="tree-branches">
                    {it.components.map((c: any) => (
                      <NodeRow
                        key={c._id}
                        node={c}
                        isRoot={false}
                        selected={selected}
                        onSelect={onSelect}
                        onRemove={onRemove}
                        onMove={onMove}
                        onAddChild={onAddChild}
                        onDuplicate={onDuplicate}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}

            {acc && (
              <NodeRow
                node={acc}
                isRoot={false}
                selected={selected}
                onSelect={onSelect}
                onRemove={onRemove}
                onMove={onMove}
                onAddChild={onAddChild}
                onDuplicate={onDuplicate}
              />
            )}
          </div>
        </SmoothCollapse>
      )}
    </div>
  );
}

export default function ComponentTree({ nodes, selected, onSelect, onRemove, onMove, onAddChild, onDuplicate }: Props) {
  if (!nodes.length) {
    return (
      <div style={{ color: '#8b919c', fontSize: 12, padding: '18px 12px', textAlign: 'center', fontStyle: 'italic' }}>
        Sin componentes todavía
      </div>
    );
  }
  return (
    <div className="tree-root">
      {nodes.map((n: any) => (
        <NodeRow
          key={n._id}
          node={n}
          isRoot
          selected={selected}
          onSelect={onSelect}
          onRemove={onRemove}
          onMove={onMove}
          onAddChild={onAddChild}
          onDuplicate={onDuplicate}
        />
      ))}
    </div>
  );
}
