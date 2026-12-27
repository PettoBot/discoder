import React, { useEffect, useRef, useState } from 'react';
import { I18nProvider, LangFlag, useT, type Lang } from '../lib/i18n';
import { Fi } from './Icons';

const LANG_OPTS: Array<{ id: Lang; label: string; short: string }> = [
  { id: 'es', label: 'Español', short: 'ES' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'pt', label: 'Português', short: 'PT' },
];

function NotFoundLangDrop() {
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

function NotFoundCore() {
  const { lang } = useT();
  const L = lang === 'es' ? 'es' : lang === 'pt' ? 'pt' : 'en';
  const [missingPath, setMissingPath] = useState('');

  useEffect(() => {
    setMissingPath(window.location.pathname + window.location.search);
  }, []);

  const T = L === 'es'
    ? {
        title: 'Página no encontrada',
        sub: 'La ruta que buscas no existe, se movió o tiene un error al escribirse. Puedes volver al inicio o abrir el editor.',
        home: 'Volver al inicio',
        editor: 'Abrir Editor',
        docs: 'Documentación',
        report: 'Reportar enlace roto',
        openApp: 'Abrir Editor',
        pathLabel: 'Ruta:',
      }
    : L === 'pt'
      ? {
          title: 'Página não encontrada',
          sub: 'A rota que você procura não existe, foi movida ou foi digitada incorretamente. Volte para o início ou abra o editor.',
          home: 'Voltar ao início',
          editor: 'Abrir Editor',
          docs: 'Documentação',
          report: 'Reportar link quebrado',
          openApp: 'Abrir Editor',
          pathLabel: 'Rota:',
        }
      : {
          title: 'Page not found',
          sub: 'The page you requested does not exist, was moved, or has a typo in the URL. Head back home or jump into the editor.',
          home: 'Back Home',
          editor: 'Open Editor',
          docs: 'Documentation',
          report: 'Report broken link',
          openApp: 'Open App',
          pathLabel: 'Path:',
        };

  return (
    <div className="lp-root">
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <a href="/" className="lp-brand">
            <span className="lp-brand-logo"><img src="/discoder-icon.png" alt="Discoder" /></span>
            <strong>Discoder</strong>
          </a>
          <nav className="lp-nav-links">
            <a href="/" className="lp-nav-link">Home</a>
            <a href="/docs" className="lp-nav-link">Docs</a>
            <a href="/contributors" className="lp-nav-link">Contributors</a>
            <a href="/report" className="lp-nav-link">Report Bug</a>
          </nav>
          <div className="lp-spacer" />
          <NotFoundLangDrop />
          <a href="/app/editor#components" className="lp-btn-pri sm">
            {T.openApp} <Fi name="angle-small-right" style={{ fontSize: 15 }} />
          </a>
        </div>
      </header>

      <main className="lp-nf-wrap">
        <div className="lp-nf-card">
          <div className="lp-nf-top">
            <img src="/discoder-icon.png" alt="Discoder" className="lp-nf-mascot" />
            <span className="lp-nf-code">404</span>
          </div>
          <h1>{T.title}</h1>
          <p className="lp-nf-sub">{T.sub}</p>
          {missingPath && (
            <div className="lp-nf-path">
              <span style={{ color: '#8f96a0', fontFamily: 'inherit', fontWeight: 700 }}>{T.pathLabel}</span>
              <span>{missingPath}</span>
            </div>
          )}
          <div className="lp-nf-actions">
            <a href="/" className="lp-btn-pri">
              {T.home} <Fi name="angle-small-right" style={{ fontSize: 16 }} />
            </a>
            <a href="/app/editor#components" className="lp-btn-sec">{T.editor}</a>
          </div>
          <div className="lp-nf-links">
            <a href="/app/editor#tools" className="lp-nf-mini">
              <span className="ic"><Fi name="hammer" size={16} /></span>
              <span>Tools Suite</span>
            </a>
            <a href="/docs" className="lp-nf-mini">
              <span className="ic"><Fi name="book-alt" size={16} /></span>
              <span>{T.docs}</span>
            </a>
            <a
              href={`/report${missingPath ? `?area=other&path=${encodeURIComponent(missingPath)}` : ''}`}
              className="lp-nf-mini"
            >
              <span className="ic"><Fi name="bug" size={16} /></span>
              <span>{T.report}</span>
            </a>
          </div>
        </div>
      </main>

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

export default function NotFoundPage() {
  return (
    <I18nProvider>
      <NotFoundCore />
    </I18nProvider>
  );
}
