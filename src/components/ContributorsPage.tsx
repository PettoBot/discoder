import React, { useEffect, useRef, useState } from 'react';
import { I18nProvider, LangFlag, useT, type Lang } from '../lib/i18n';
import { Fi } from './Icons';

interface GhContributor {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
  type: string;
}

const FALLBACK_CONTRIBUTORS: GhContributor[] = [
  {
    id: 197790728,
    login: 'liamt8d',
    avatar_url: 'https://avatars.githubusercontent.com/u/197790728?v=4',
    html_url: 'https://github.com/liamt8d',
    contributions: 113,
    type: 'User',
  },
];

const CACHE_KEY = 'dcb_contributors_cache';
const CACHE_TTL_MS = 15 * 60 * 1000;

const LANG_OPTS: Array<{ id: Lang; label: string; short: string }> = [
  { id: 'es', label: 'Español', short: 'ES' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'pt', label: 'Português', short: 'PT' },
];

function ContribLangDrop() {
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

function ContributorsCore() {
  const { lang } = useT();
  const L = lang === 'es' ? 'es' : lang === 'pt' ? 'pt' : 'en';
  const [items, setItems] = useState<GhContributor[]>(FALLBACK_CONTRIBUTORS);
  const [loading, setLoading] = useState(true);
  const [fromLive, setFromLive] = useState(false);

  useEffect(() => {
    let alive = true;
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number; users: GhContributor[] };
        if (Array.isArray(parsed.users) && parsed.users.length) {
          setItems(parsed.users);
          if (Date.now() - parsed.ts < CACHE_TTL_MS) {
            setFromLive(true);
            setLoading(false);
            return;
          }
        }
      }
    } catch { /* ignore cache errors */ }

    fetch('https://api.github.com/repos/PettoBot/discoder/contributors?per_page=100')
      .then(r => (r.ok ? r.json() : null))
      .then((data: GhContributor[] | null) => {
        if (!alive || !Array.isArray(data) || !data.length) return;
        const users = data.filter(c => c && c.login && c.type === 'User');
        if (users.length) {
          setItems(users);
          setFromLive(true);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), users }));
          } catch { /* ignore quota errors */ }
        }
      })
      .catch(() => { /* keep cached/fallback */ })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const T = L === 'es'
    ? {
        title: 'Contributors',
        sub: 'Todas las personas que han participado construyendo, corrigiendo, traduciendo y mejorando Discoder.',
        commits: (n: number) => `${n} ${n === 1 ? 'commit' : 'commits'}`,
        profile: 'Ver perfil en GitHub',
        joinTitle: '¿Quieres aparecer aquí?',
        joinSub: 'Discoder es open source bajo licencia MIT. Abre un issue, mejora una traducción o envía un Pull Request.',
        openIssue: 'Abrir un Issue',
        openRepo: 'Ver repositorio',
        openApp: 'Abrir Editor',
        live: 'Sincronizado en vivo con GitHub',
        cached: 'Mostrando caché local mientras GitHub responde',
      }
    : L === 'pt'
      ? {
          title: 'Contributors',
          sub: 'Todas as pessoas que participaram construindo, corrigindo, traduzindo e melhorando o Discoder.',
          commits: (n: number) => `${n} ${n === 1 ? 'commit' : 'commits'}`,
          profile: 'Ver perfil no GitHub',
          joinTitle: 'Quer aparecer aqui?',
          joinSub: 'O Discoder é open source sob licença MIT. Abra um issue, melhore uma tradução ou envie um Pull Request.',
          openIssue: 'Abrir Issue',
          openRepo: 'Ver repositório',
          openApp: 'Abrir Editor',
          live: 'Sincronizado ao vivo com o GitHub',
          cached: 'Mostrando cache local',
        }
      : {
          title: 'Contributors',
          sub: 'Everyone who has helped build, fix, translate, and improve Discoder.',
          commits: (n: number) => `${n} ${n === 1 ? 'commit' : 'commits'}`,
          profile: 'View GitHub profile',
          joinTitle: 'Want to be listed here?',
          joinSub: 'Discoder is open source under the MIT License. Open an issue, refine a translation, or submit a Pull Request.',
          openIssue: 'Open an Issue',
          openRepo: 'View Repository',
          openApp: 'Open App',
          live: 'Synced live from GitHub',
          cached: 'Showing fallback data while GitHub responds',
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
            <a href="/contributors" className="lp-nav-link" style={{ color: '#ffd06b' }}>Contributors</a>
            <a href="/report" className="lp-nav-link">Report Bug</a>
          </nav>
          <div className="lp-spacer" />
          <ContribLangDrop />
          <a href="/app/editor#components" className="lp-btn-pri sm">
            {T.openApp} <Fi name="angle-small-right" style={{ fontSize: 15 }} />
          </a>
        </div>
      </header>

      <main className="lp-container lp-page-main" style={{ paddingTop: 52, paddingBottom: 72 }}>
        <div style={{ textAlign: 'center', maxWidth: 660, margin: '0 auto 38px' }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(32px, 4.2vw, 46px)', fontWeight: 800, color: '#f5f6f8', letterSpacing: '-0.025em' }}>
            {T.title}
          </h1>
          <p style={{ margin: '12px 0 0', fontSize: 16, color: '#aeb4be', lineHeight: 1.55 }}>{T.sub}</p>
          <div style={{ marginTop: 12, fontSize: 12, color: '#8f96a0', fontWeight: 600 }}>
            {loading ? '...' : fromLive ? T.live : T.cached}
          </div>
        </div>

        <div className="lp-contrib-grid">
          {items.map(user => (
            <a
              key={user.id}
              href={user.html_url}
              target="_blank"
              rel="noreferrer"
              className="lp-contrib-card"
              title={T.profile}
            >
              <img src={user.avatar_url} alt={user.login} className="lp-contrib-av" />
              <div className="lp-contrib-info">
                <strong>@{user.login}</strong>
                <span>{T.commits(user.contributions)}</span>
              </div>
              <span className="lp-contrib-arrow">↗</span>
            </a>
          ))}
        </div>

        <div className="lp-final-cta" style={{ marginTop: 48 }}>
          <h2>{T.joinTitle}</h2>
          <p>{T.joinSub}</p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
            <a href="/report" className="lp-btn-pri">
              {T.openIssue}
            </a>
            <a href="https://github.com/PettoBot/discoder" target="_blank" rel="noreferrer" className="lp-btn-sec">
              {T.openRepo} ↗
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

export default function ContributorsPage() {
  return (
    <I18nProvider>
      <ContributorsCore />
    </I18nProvider>
  );
}
