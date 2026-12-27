import React, { useEffect, useRef, useState } from 'react';
import { I18nProvider, LangFlag, useT, type Lang } from '../lib/i18n';
import { Fi } from './Icons';
import { LEGAL_DOCS, type LegalKind, type LegalLang } from '../lib/legalContent';

const LANG_OPTS: Array<{ id: Lang; label: string; short: string }> = [
  { id: 'es', label: 'Español', short: 'ES' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'pt', label: 'Português', short: 'PT' },
];

function LegalLangDrop() {
  const { lang, setLang } = useT();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', down);
    window.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', down); window.removeEventListener('keydown', key); };
  }, []);
  const cur = LANG_OPTS.find(o => o.id === lang) ?? LANG_OPTS[0];
  return (
    <div className="lp-nav-lang" ref={ref}>
      <button type="button" className={`lp-lang-btn${open ? ' open' : ''}`} onClick={() => setOpen(v => !v)}>
        <LangFlag lang={cur.id} />
        <span>{cur.short}</span>
        <span className="lp-lang-chev"><Fi name="angle-small-down" style={{ fontSize: 14 }} /></span>
      </button>
      {open && (
        <div className="lp-lang-menu">
          {LANG_OPTS.map(o => (
            <button key={o.id} type="button" className={`lp-lang-opt${lang === o.id ? ' active' : ''}`} onClick={() => { setLang(o.id); setOpen(false); }}>
              <LangFlag lang={o.id} />
              <span>{o.label}</span>
              {lang === o.id && <span className="lp-lang-check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LegalCore({ kind }: { kind: LegalKind }) {
  const { lang } = useT();
  const L: LegalLang = lang === 'es' ? 'es' : lang === 'pt' ? 'pt' : 'en';
  const doc = LEGAL_DOCS[kind][L];
  const openLbl = L === 'es' ? 'Abrir Editor' : L === 'pt' ? 'Abrir Editor' : 'Open App';
  const tocLbl = L === 'es' ? 'Secciones' : L === 'pt' ? 'Seções' : 'Contents';
  const [activeId, setActiveId] = useState(doc.sections[0]?.id ?? '');

  useEffect(() => {
    setActiveId(doc.sections[0]?.id ?? '');
    let observer: IntersectionObserver | null = null;
    const setup = () => {
      observer?.disconnect();
      const topOffset = 90;
      const bottomOffset = Math.max(120, Math.round(window.innerHeight * 0.65));
      observer = new IntersectionObserver(
        entries => {
          const visible = entries
            .filter(en => en.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]?.target.id) {
            setActiveId(visible[0].target.id);
          }
        },
        { rootMargin: `-${topOffset}px 0px -${bottomOffset}px 0px`, threshold: 0.05 },
      );
      doc.sections.forEach(s => {
        const el = document.getElementById(s.id);
        if (el) observer?.observe(el);
      });
    };
    setup();
    window.addEventListener('resize', setup);
    return () => {
      window.removeEventListener('resize', setup);
      observer?.disconnect();
    };
  }, [kind, L, doc.sections]);

  return (
    <div className="lp-root">
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <a href="/" className="lp-brand">
            <span className="lp-brand-logo"><img src="/discoder-icon.png" alt="Discoder" /></span>
            <strong>Discoder</strong>
          </a>
          <nav className="lp-nav-links">
            <a href="/terms" className="lp-nav-link" style={kind === 'terms' ? { color: '#ffd06b' } : undefined}>Terms</a>
            <a href="/privacy" className="lp-nav-link" style={kind === 'privacy' ? { color: '#ffd06b' } : undefined}>Privacy</a>
            <a href="/security" className="lp-nav-link" style={kind === 'security' ? { color: '#ffd06b' } : undefined}>Security</a>
            <a href="/docs" className="lp-nav-link">Docs</a>
          </nav>
          <div className="lp-spacer" />
          <LegalLangDrop />
          <a href="/app/editor#components" className="lp-btn-pri sm">
            {openLbl} <Fi name="angle-small-right" style={{ fontSize: 15 }} />
          </a>
        </div>
      </header>

      <div className="lp-container lp-page-main" style={{ paddingTop: 44, paddingBottom: 76 }}>
        <div style={{ marginBottom: 28, paddingBottom: 20, borderBottom: '1px solid #2e3037' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, fontSize: 12, fontWeight: 700, color: '#fab438', marginBottom: 10 }}>
            <span>{doc.version}</span>
            <span style={{ color: '#6d7380' }}>•</span>
            <span>{doc.effective}</span>
            <span style={{ color: '#6d7380' }}>•</span>
            <span style={{ color: '#9ea5ae' }}>{doc.updated}</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 'clamp(30px, 4vw, 42px)', fontWeight: 800, color: '#f5f6f8', letterSpacing: '-0.025em' }}>
            {doc.title}
          </h1>
          <p style={{ margin: '10px 0 0', fontSize: 15.5, color: '#aeb4be', lineHeight: 1.55, maxWidth: 780 }}>{doc.subtitle}</p>
        </div>

        <div className="lp-legal-grid">
          <aside className="lp-legal-toc" aria-label={tocLbl}>
            <div style={{ fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#7d838e', padding: '0 10px 8px' }}>
              {tocLbl}
            </div>
            {doc.sections.map(sec => (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={() => setActiveId(sec.id)}
                className={`lp-legal-toc-link${activeId === sec.id ? ' active' : ''}`}
              >
                {sec.h}
              </a>
            ))}
          </aside>

          <main style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
            {doc.sections.map(sec => (
              <section
                key={sec.id}
                id={sec.id}
                style={{
                  scrollMarginTop: 84,
                  padding: '22px 24px',
                  borderRadius: 16,
                  background: '#2b2d31',
                  border: '1px solid #3f4147',
                }}
              >
                <h2 style={{ margin: '0 0 12px', fontSize: 17.5, fontWeight: 800, color: '#f5f6f8' }}>{sec.h}</h2>
                {sec.p?.map((para, i) => (
                  <p key={i} style={{ margin: '0 0 9px', fontSize: 14, lineHeight: 1.65, color: '#c8ccd2' }}>{para}</p>
                ))}
                {sec.list && (
                  <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.8, lineHeight: 1.6, color: '#c8ccd2' }}>
                    {sec.list.map((it, i) => <li key={i}>{it}</li>)}
                  </ul>
                )}
                {sec.table && (
                  <div style={{ marginTop: 12, overflowX: 'auto', borderRadius: 12, border: '1px solid #3f4147', background: '#1e1f22' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.8, textAlign: 'left' }}>
                      <thead>
                        <tr>
                          {sec.table.headers.map(h => (
                            <th key={h} style={{ padding: '10px 13px', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#9ea5ae', background: '#25272d', borderBottom: '1px solid #35373e' }}>
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((cell, ci) => (
                              <td key={ci} style={{ padding: '10px 13px', color: ci === 0 ? '#f2f3f5' : '#c8ccd2', fontWeight: ci === 0 ? 600 : 400, borderBottom: ri === sec.table!.rows.length - 1 ? 'none' : '1px solid #2b2d31', verticalAlign: 'top', lineHeight: 1.48 }}>
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </main>
        </div>
      </div>

      <footer className="lp-footer lp-footer-compact">
        <div className="lp-container">
          <div className="lp-foot-bottom" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
            <span>© 2026 Discoder &amp; Contributors · MIT License · Not affiliated with Discord Inc.</span>
            <div className="lp-foot-legal">
              <a href="/">Home</a>
              <a href="/docs">Docs</a>
              <a href="/contributors">Contributors</a>
              <a href="/report">Report Bug</a>
              <a href="/terms">Terms</a>
              <a href="/privacy">Privacy</a>
              <a href="/security">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function LegalPage({ kind }: { kind: LegalKind }) {
  return (
    <I18nProvider>
      <LegalCore kind={kind} />
    </I18nProvider>
  );
}
