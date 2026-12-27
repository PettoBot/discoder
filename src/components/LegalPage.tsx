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

      <main className="lp-container" style={{ maxWidth: 860, paddingTop: 48, paddingBottom: 72 }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#fab438', marginBottom: 8 }}>{doc.updated}</div>
          <h1 style={{ margin: 0, fontSize: 'clamp(30px, 4vw, 42px)', fontWeight: 800, color: '#f5f6f8', letterSpacing: '-0.025em' }}>
            {doc.title}
          </h1>
          <p style={{ margin: '10px 0 0', fontSize: 16, color: '#aeb4be', lineHeight: 1.55 }}>{doc.subtitle}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {doc.sections.map(sec => (
            <section
              key={sec.h}
              style={{
                padding: '22px 24px',
                borderRadius: 16,
                background: '#2b2d31',
                border: '1px solid #3f4147',
              }}
            >
              <h2 style={{ margin: '0 0 10px', fontSize: 17, fontWeight: 800, color: '#f5f6f8' }}>{sec.h}</h2>
              {sec.p?.map((para, i) => (
                <p key={i} style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.62, color: '#c8ccd2' }}>{para}</p>
              ))}
              {sec.list && (
                <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13.8, lineHeight: 1.58, color: '#c8ccd2' }}>
                  {sec.list.map((it, i) => <li key={i}>{it}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
      </main>

      <footer className="lp-footer" style={{ marginTop: 0 }}>
        <div className="lp-container">
          <div className="lp-foot-bottom" style={{ marginTop: 0, paddingTop: 0, borderTop: 'none' }}>
            <span>© 2026 Discoder · MIT License · Not affiliated with Discord Inc.</span>
            <div className="lp-foot-legal">
              <a href="/">Home</a>
              <a href="/terms">Terms</a>
              <a href="/privacy">Privacy</a>
              <a href="/security">Security</a>
              <a href="/docs">Docs</a>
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
