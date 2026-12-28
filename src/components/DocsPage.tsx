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

interface SearchSection {
  text: string;
  anchorId?: string;
  anchorLabel?: string;
  weight: number;
  kind: 'title' | 'summary' | 'heading' | 'body' | 'code';
}

interface SearchHit {
  page: DocPageDef;
  groupLabel: string;
  score: number;
  snippet: string;
  anchorId?: string;
  anchorLabel?: string;
  matchKind: SearchSection['kind'];
}

function normText(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function cleanDomainNoise(s: string, keepDomain: boolean): string {
  if (keepDomain) return s;
  return s
    .replace(/https?:\/\/discoder\.petto\.sbs/gi, 'discoder')
    .replace(/\bdiscoder\.petto\.sbs\b/gi, 'discoder')
    .replace(/github\.com\/pettobot\/discoder/gi, 'github.com/discoder');
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  let j = 0;
  let diffs = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      diffs++;
      if (diffs > 1) return false;
      if (la > lb) i++;
      else if (lb > la) j++;
      else {
        i++;
        j++;
      }
    }
  }
  if (i < la || j < lb) diffs++;
  return diffs <= 1;
}

function tokenMatchScore(haystack: string, token: string): { matched: boolean; exactWord: boolean; fuzzy: boolean; pos: number } {
  const pos = haystack.indexOf(token);
  if (pos >= 0) {
    const before = pos === 0 ? ' ' : haystack[pos - 1];
    const after = pos + token.length >= haystack.length ? ' ' : haystack[pos + token.length];
    const exactWord = !/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after);
    return { matched: true, exactWord, fuzzy: false, pos };
  }
  if (token.length >= 5) {
    const words = haystack.split(/[^a-z0-9]+/);
    for (let wi = 0; wi < words.length; wi++) {
      const w = words[wi];
      if (w.length >= 4 && Math.abs(w.length - token.length) <= 1 && editDistanceAtMostOne(w, token)) {
        const wpos = haystack.indexOf(w);
        return { matched: true, exactWord: false, fuzzy: true, pos: wpos >= 0 ? wpos : -1 };
      }
    }
  }
  return { matched: false, exactWord: false, fuzzy: false, pos: -1 };
}

function buildSnippet(raw: string, tokens: string[]): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= 155) return clean;
  const nClean = normText(clean);
  let bestPos = -1;
  for (const tok of tokens) {
    const p = nClean.indexOf(tok);
    if (p >= 0 && (bestPos === -1 || p < bestPos)) bestPos = p;
  }
  if (bestPos < 0) return `${clean.slice(0, 152)}...`;
  const start = Math.max(0, bestPos - 48);
  const end = Math.min(clean.length, start + 152);
  let s = clean.slice(start, end).trim();
  if (start > 0) s = `...${s}`;
  if (end < clean.length) s = `${s}...`;
  return s;
}

function highlightText(text: string, tokens: string[]): React.ReactNode {
  if (!text || tokens.length === 0) return text;
  const norm = normText(text);
  const ranges: Array<[number, number]> = [];
  for (const tok of tokens) {
    if (!tok) continue;
    let from = 0;
    while (from < norm.length) {
      const idx = norm.indexOf(tok, from);
      if (idx < 0) break;
      ranges.push([idx, idx + tok.length]);
      from = idx + tok.length;
    }
  }
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: Array<[number, number]> = [];
  for (const [s, e] of ranges) {
    const last = merged[merged.length - 1];
    if (last && s <= last[1]) last[1] = Math.max(last[1], e);
    else merged.push([s, e]);
  }
  // Map normalized indices back to original safely (works accurately for latin/diacritic chars)
  const nodes: React.ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([s, e], i) => {
    if (s > cursor) nodes.push(text.slice(cursor, s));
    nodes.push(<mark key={i}>{text.slice(s, e)}</mark>);
    cursor = e;
  });
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

function pageSections(p: DocPageDef): SearchSection[] {
  const sections: SearchSection[] = [
    { text: p.title, weight: 28, kind: 'title' },
    { text: p.summary, weight: 16, kind: 'summary' },
    { text: p.id.replace(/-/g, ' '), weight: 10, kind: 'heading' },
  ];
  let curAnchorId: string | undefined;
  let curAnchorLabel: string | undefined;
  p.blocks.forEach(b => {
    if (b.type === 'h2') {
      curAnchorId = b.id;
      curAnchorLabel = b.text;
      sections.push({ text: b.text, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 18, kind: 'heading' });
    } else if (b.type === 'h3') {
      sections.push({ text: b.text, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 12, kind: 'heading' });
    } else if (b.type === 'p') {
      sections.push({ text: b.text, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 6, kind: 'body' });
    } else if (b.type === 'list' || b.type === 'steps') {
      b.items.forEach(it => sections.push({ text: it, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 5, kind: 'body' }));
    } else if (b.type === 'callout') {
      sections.push({ text: `${b.title}: ${b.body}`, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 9, kind: 'body' });
    } else if (b.type === 'table') {
      b.rows.forEach(r => sections.push({ text: r.join(' · '), anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 5, kind: 'body' }));
    } else if (b.type === 'code') {
      sections.push({ text: b.title, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 8, kind: 'heading' });
      sections.push({ text: b.code, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 3, kind: 'code' });
    } else if (b.type === 'image') {
      if (b.alt) sections.push({ text: b.alt, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 4, kind: 'body' });
      if (b.caption) sections.push({ text: b.caption, anchorId: curAnchorId, anchorLabel: curAnchorLabel, weight: 4, kind: 'body' });
    }
  });
  return sections;
}

function searchDocPages(pages: DocPageDef[], rawQuery: string, lang: DocLang): SearchHit[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];
  const keepDomain = trimmed.includes('.') || trimmed.toLowerCase().includes('http');
  const normQuery = normText(trimmed);
  const tokens = Array.from(new Set(normQuery.split(/\s+/).filter(t => t.length > 0)));
  if (tokens.length === 0) return [];

  const hits: SearchHit[] = [];

  for (const page of pages) {
    const groupLabel = DOC_GROUPS.find(g => g.id === page.group)?.label[lang] ?? '';
    const sections = pageSections(page);
    const matchedTokens = new Set<string>();
    let totalScore = 0;
    let bestSnippetSec: SearchSection | null = null;
    let bestSnippetScore = -1;

    const normTitle = normText(page.title);
    if (normTitle === normQuery) totalScore += 120;
    else if (normTitle.includes(normQuery)) totalScore += 52;

    const normGroup = normText(groupLabel);
    if (tokens.some(t => normGroup.includes(t))) totalScore += 6;

    for (const sec of sections) {
      const cleaned = cleanDomainNoise(sec.text, keepDomain);
      const hay = normText(cleaned);
      let secScore = 0;
      let secHits = 0;
      for (const tok of tokens) {
        const res = tokenMatchScore(hay, tok);
        if (!res.matched) continue;
        matchedTokens.add(tok);
        secHits++;
        const mult = res.exactWord ? 1.45 : res.fuzzy ? 0.55 : 1;
        secScore += sec.weight * mult;
      }
      if (secHits > 0) {
        if (tokens.length > 1 && secHits === tokens.length) secScore *= 1.35;
        totalScore += secScore;
        const snippetPref = sec.kind === 'body' ? 1.15 : sec.kind === 'heading' ? 1.05 : sec.kind === 'summary' ? 1.0 : sec.kind === 'code' ? 0.65 : 0.7;
        const rank = secScore * snippetPref;
        if (rank > bestSnippetScore) {
          bestSnippetScore = rank;
          bestSnippetSec = { ...sec, text: cleaned };
        }
      }
    }

    if (matchedTokens.size === 0) continue;
    // Require all tokens to match for multi-word queries (unless it's 3+ words and most matched)
    if (tokens.length === 2 && matchedTokens.size < 2) continue;
    if (tokens.length >= 3 && matchedTokens.size < Math.ceil(tokens.length * 0.66)) continue;

    // Bonus for hitting every query term
    if (matchedTokens.size === tokens.length) totalScore *= 1.25;

    const useSummary = !bestSnippetSec || bestSnippetSec.kind === 'title' || bestSnippetSec.kind === 'summary';
    const rawSnippet = useSummary ? page.summary : bestSnippetSec.text;
    const snippet = buildSnippet(rawSnippet, tokens);

    hits.push({
      page,
      groupLabel,
      score: totalScore,
      snippet,
      anchorId: bestSnippetSec?.anchorId,
      anchorLabel: bestSnippetSec?.anchorLabel,
      matchKind: bestSnippetSec?.kind ?? 'summary',
    });
  }

  hits.sort((a, b) => b.score - a.score);
  return hits;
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

  const selectPage = (id: string, anchorId?: string) => {
    setPageId(id);
    setQuery('');
    setDrawerOpen(false);
    window.history.replaceState(null, '', `/docs#${id}`);
    if (anchorId) {
      window.setTimeout(() => {
        setActiveAnchor(anchorId);
        document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    }
  };

  const searchTokens = useMemo(
    () => Array.from(new Set(normText(query.trim()).split(/\s+/).filter(Boolean))),
    [query],
  );

  const searchHits = useMemo(() => {
    if (!query.trim()) return null;
    return searchDocPages(pages, query, L);
  }, [query, pages, L]);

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

        <a href="/" className="dnav-brand" title="Discoder">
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
                        key={hit.page.id}
                        type="button"
                        className="dsearch-hit"
                        onClick={() => selectPage(hit.page.id, hit.anchorId)}
                      >
                        <span className="dsearch-hit-meta">
                          <span className="dsearch-badge">{hit.groupLabel}</span>
                          {hit.anchorLabel && (
                            <span className="dsearch-section"># {hit.anchorLabel}</span>
                          )}
                        </span>
                        <strong>{highlightText(hit.page.title, searchTokens)}</strong>
                        <p className="dsearch-snippet">{highlightText(hit.snippet, searchTokens)}</p>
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
