import React, { useEffect, useMemo, useRef, useState } from 'react';
import { I18nProvider, LangSwitch, useT } from '../lib/i18n';
import ToastContainer, { addToast } from './ToastSystem';
import ChangelogModal from './ChangelogModal';
import { Fi } from './Icons';
import { ALL_DOC_IDS, DOC_GROUPS, getDocPages, type DocBlock, type DocLang, type DocPageDef } from '../lib/docsPages';

function CodeCard({ title, code, copiedLabel, copyLabel }: { title: string; code: string; copiedLabel: string; copyLabel: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      addToast(copiedLabel, 'ok');
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      addToast('Copy failed', 'err');
    }
  };
  return (
    <div className="dcode">
      <div className="dcode-head">
        <span>{title}</span>
        <button type="button" className={`dcopy${copied ? ' copied' : ''}`} onClick={copy}>
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <pre>{code}</pre>
    </div>
  );
}

function pageSearchText(p: DocPageDef): string {
  const parts = [p.id, p.title, p.summary];
  p.blocks.forEach(b => {
    if (b.type === 'h2' || b.type === 'h3' || b.type === 'p') parts.push(b.text);
    if (b.type === 'list' || b.type === 'steps') parts.push(...b.items);
    if (b.type === 'callout') parts.push(b.title, b.body);
    if (b.type === 'table') parts.push(...b.headers, ...b.rows.flat());
    if (b.type === 'code') parts.push(b.title, b.code);
    if (b.type === 'image') parts.push(b.alt, b.caption ?? '');
  });
  return parts.join(' ').toLowerCase();
}

function DocsCore() {
  const { lang } = useT();
  const L: DocLang = lang === 'es' ? 'es' : lang === 'pt' ? 'pt' : 'en';
  const pages = useMemo(() => getDocPages(L), [L]);
  const [pageId, setPageId] = useState<string>('getting-started');
  const [query, setQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [changelogOpen, setChangelogOpen] = useState(false);
  const [zoomImg, setZoomImg] = useState<{ src: string; alt: string; caption?: string } | null>(null);
  const [activeAnchor, setActiveAnchor] = useState('');
  const mainRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash.replace(/^#/, '').trim();
      if (ALL_DOC_IDS.has(h)) setPageId(h);
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape' && zoomImg) {
        setZoomImg(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomImg]);

  const currentIdx = Math.max(0, pages.findIndex(p => p.id === pageId));
  const current = pages[currentIdx];
  const prevPage = currentIdx > 0 ? pages[currentIdx - 1] : null;
  const nextPage = currentIdx < pages.length - 1 ? pages[currentIdx + 1] : null;
  const groupMeta = DOC_GROUPS.find(g => g.id === current.group);

  const headings = useMemo(
    () => current.blocks.filter((b): b is Extract<DocBlock, { type: 'h2' }> => b.type === 'h2'),
    [current],
  );

  useEffect(() => {
    setActiveAnchor(headings[0]?.id ?? '');
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [current, headings]);

  const selectPage = (id: string) => {
    setPageId(id);
    setQuery('');
    setDrawerOpen(false);
    window.history.replaceState(null, '', `/docs#${id}`);
  };

  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return pages.filter(p => pageSearchText(p).includes(q));
  }, [query, pages]);

  const UI = L === 'es'
    ? {
        docs: 'Docs', openApp: 'Abrir Editor', searchPh: 'Buscar en toda la doc...', toc: 'En esta página',
        prev: 'Anterior', next: 'Siguiente', noMatch: 'No hay páginas que coincidan con tu búsqueda.',
        copy: 'Copiar', copied: 'Copiado', zoomHint: 'Haz clic para ampliar',
        results: (n: number) => `${n} resultados`,
      }
    : L === 'pt'
      ? {
          docs: 'Docs', openApp: 'Abrir Editor', searchPh: 'Buscar em toda a doc...', toc: 'Nesta página',
          prev: 'Anterior', next: 'Próximo', noMatch: 'Nenhuma página corresponde à busca.',
          copy: 'Copiar', copied: 'Copiado', zoomHint: 'Clique para ampliar',
          results: (n: number) => `${n} resultados`,
        }
      : {
          docs: 'Docs', openApp: 'Open App', searchPh: 'Search all docs...', toc: 'On this page',
          prev: 'Previous', next: 'Next', noMatch: 'No documentation pages match your search.',
          copy: 'Copy', copied: 'Copied', zoomHint: 'Click to zoom',
          results: (n: number) => `${n} results`,
        };

  const renderBlock = (b: DocBlock, idx: number) => {
    switch (b.type) {
      case 'h2':
        return <h2 key={idx} id={b.id} className="darticle-h2">{b.text}</h2>;
      case 'h3':
        return <h3 key={idx} className="darticle-h3">{b.text}</h3>;
      case 'p':
        return <p key={idx} className="darticle-p">{b.text}</p>;
      case 'list':
        return (
          <ul key={idx} className="darticle-list">
            {b.items.map((it, i) => <li key={i}>{it}</li>)}
          </ul>
        );
      case 'steps':
        return (
          <ol key={idx} className="dsteps">
            {b.items.map((it, i) => <li key={i}><span>{it}</span></li>)}
          </ol>
        );
      case 'callout':
        return (
          <div key={idx} className={`dcallout ${b.tone}`}>
            <strong>{b.title}</strong>
            <span>{b.body}</span>
          </div>
        );
      case 'table':
        return (
          <div key={idx} className="dtable-wrap">
            <table className="dtable">
              <thead>
                <tr>{b.headers.map(h => <th key={h}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {b.rows.map((r, ri) => (
                  <tr key={ri}>
                    {r.map((cell, ci) => <td key={ci}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'code':
        return <CodeCard key={idx} title={b.title} code={b.code} copyLabel={UI.copy} copiedLabel={UI.copied} />;
      case 'image':
        return (
          <figure key={idx} className="dfig">
            <button
              type="button"
              className="dfig-btn"
              title={UI.zoomHint}
              onClick={() => setZoomImg({ src: b.src, alt: b.alt, caption: b.caption })}
            >
              <img src={b.src} alt={b.alt} loading="lazy" />
            </button>
            {b.caption && <figcaption>{b.caption}</figcaption>}
          </figure>
        );
      case 'cta':
        return (
          <div key={idx} className="dcta-row">
            <a href={b.href} className="dcta-btn">
              {b.label} <Fi name="angle-small-right" style={{ fontSize: 15 }} />
            </a>
            {b.note && <span className="dcta-note">{b.note}</span>}
          </div>
        );
    }
  };

  return (
    <div className="dportal">
      <ToastContainer />
      {changelogOpen && <ChangelogModal onClose={() => setChangelogOpen(false)} />}
      {zoomImg && (
        <div className="dlightbox" role="dialog" aria-modal="true" onClick={() => setZoomImg(null)}>
          <div className="dlightbox-inner" onClick={e => e.stopPropagation()}>
            <button type="button" className="dlightbox-close" aria-label="Close" onClick={() => setZoomImg(null)}>
              ✕
            </button>
            <img src={zoomImg.src} alt={zoomImg.alt} />
            {zoomImg.caption && <p>{zoomImg.caption}</p>}
          </div>
        </div>
      )}

      <header className="dnav">
        <button
          type="button"
          className="dnav-menu-btn"
          aria-label="Open documentation menu"
          onClick={() => setDrawerOpen(v => !v)}
        >
          <Fi name="list" style={{ fontSize: 17 }} />
        </button>

        <a href="/docs#getting-started" className="dnav-brand" onClick={e => { e.preventDefault(); selectPage('getting-started'); }}>
          <span className="dnav-logo">
            <img src="/discoder-icon.png" alt="Discoder" />
          </span>
          <strong>Discoder</strong>
          <span className="dnav-brand-tag">{UI.docs}</span>
        </a>

        <div className="dnav-search-wrap">
          <span className="dnav-search-ic"><Fi name="search" style={{ fontSize: 14 }} /></span>
          <input
            ref={searchRef}
            type="search"
            className="dnav-search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={UI.searchPh}
            aria-label={UI.searchPh}
          />
          <span className="dnav-kbd">Ctrl K</span>
        </div>

        <div className="dnav-spacer" />

        <nav className="dnav-links">
          <a href="/app/editor#components" className="dnav-link">Components V2</a>
          <a href="/app/editor#embed" className="dnav-link">Embeds</a>
          <a href="/app/editor#tools" className="dnav-link">Tools</a>
          <button type="button" className="dnav-link" onClick={() => setChangelogOpen(true)}>Changelog</button>
        </nav>

        <a href="/app/editor#components" className="dnav-cta">
          {UI.openApp} <Fi name="angle-small-right" style={{ fontSize: 15 }} />
        </a>
      </header>

      <div className="dbody">
        {drawerOpen && <div className="dside-backdrop" onClick={() => setDrawerOpen(false)} />}

        <aside className={`dside${drawerOpen ? ' open' : ''}`} aria-label="Documentation sidebar">
          {DOC_GROUPS.map(grp => {
            const grpPages = pages.filter(p => p.group === grp.id);
            return (
              <div key={grp.id} className="dside-group">
                <div className="dside-label">{grp.label[L]}</div>
                {grpPages.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    className={`dside-item${!searchHits && pageId === p.id ? ' active' : ''}`}
                    onClick={() => selectPage(p.id)}
                  >
                    <span className="dside-ic"><Fi name={p.icon} style={{ fontSize: 14 }} /></span>
                    <span className="dside-text">{p.title}</span>
                  </button>
                ))}
              </div>
            );
          })}
          <div className="dside-lang">
            <LangSwitch />
          </div>
        </aside>

        <main className="dmain" ref={mainRef}>
          <article className="darticle">
            {searchHits ? (
              <>
                <div className="dbread">
                  <span>{UI.docs}</span>
                  <span>›</span>
                  <span className="cur">{UI.results(searchHits.length)}</span>
                </div>
                {searchHits.length === 0 ? (
                  <div className="dcallout"><strong>{UI.noMatch}</strong></div>
                ) : (
                  <div className="dsearch-results">
                    {searchHits.map(hit => (
                      <button
                        key={hit.id}
                        type="button"
                        className="dsearch-hit"
                        onClick={() => selectPage(hit.id)}
                      >
                        <strong>{hit.title}</strong>
                        <span>{hit.summary}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="dbread">
                  <span>{UI.docs}</span>
                  <span>›</span>
                  <span>{groupMeta?.label[L]}</span>
                  <span>›</span>
                  <span className="cur">{current.title}</span>
                </div>

                <div className="darticle-hero">
                  <div className="darticle-ic">
                    <Fi name={current.icon} style={{ fontSize: 22 }} />
                  </div>
                  <div>
                    <h1>{current.title}</h1>
                    <p>{current.summary}</p>
                  </div>
                </div>

                {current.blocks.map((b, i) => renderBlock(b, i))}

                <div className="dpager">
                  {prevPage ? (
                    <button type="button" className="dpager-btn" onClick={() => selectPage(prevPage.id)}>
                      <small>← {UI.prev}</small>
                      <strong>{prevPage.title}</strong>
                    </button>
                  ) : <div />}
                  {nextPage ? (
                    <button type="button" className="dpager-btn next" onClick={() => selectPage(nextPage.id)}>
                      <small>{UI.next} →</small>
                      <strong>{nextPage.title}</strong>
                    </button>
                  ) : <div />}
                </div>
              </>
            )}
          </article>
        </main>

        <aside className="dtoc" aria-label={UI.toc}>
          <div className="dtoc-title">{UI.toc}</div>
          {headings.length === 0 ? (
            <div style={{ padding: '0 10px', fontSize: 12, color: '#7d838e' }}>-</div>
          ) : headings.map(h => (
            <a
              key={h.id}
              href={`#${h.id}`}
              className={`dtoc-link${activeAnchor === h.id ? ' active' : ''}`}
              onClick={e => {
                e.preventDefault();
                setActiveAnchor(h.id);
                document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {h.text}
            </a>
          ))}
        </aside>
      </div>
    </div>
  );
}

export default function DocsPage() {
  return (
    <I18nProvider>
      <DocsCore />
    </I18nProvider>
  );
}
