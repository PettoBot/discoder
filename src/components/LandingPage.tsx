import React, { useEffect, useRef, useState } from 'react';
import { I18nProvider, LangFlag, useT, type Lang } from '../lib/i18n';
import ChangelogModal from './ChangelogModal';
import UiSwitch from './UiSwitch';
import { Fi } from './Icons';
import { LANDING_FAQ, LANDING_TOOLS, SHOWCASE_ITEMS, type LpLang } from '../lib/landingContent';

const SWATCHES = ['#fab438', '#5865f2', '#57f287', '#eb459e', '#00a8fc', '#ed4245'];

const LANG_OPTIONS: Array<{ id: Lang; label: string; short: string }> = [
  { id: 'es', label: 'Español', short: 'ES' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'pt', label: 'Português', short: 'PT' },
];

function LangDropdown() {
  const { lang, setLang } = useT();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const current = LANG_OPTIONS.find(o => o.id === lang) ?? LANG_OPTIONS[0];

  return (
    <div className="lp-nav-lang" ref={wrapRef}>
      <button
        type="button"
        className={`lp-lang-btn${open ? ' open' : ''}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(v => !v)}
      >
        <LangFlag lang={current.id} />
        <span>{current.short}</span>
        <span className="lp-lang-chev">
          <Fi name="angle-small-down" style={{ fontSize: 14 }} />
        </span>
      </button>
      {open && (
        <div className="lp-lang-menu" role="listbox" aria-label="Language">
          {LANG_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              role="option"
              aria-selected={lang === opt.id}
              className={`lp-lang-opt${lang === opt.id ? ' active' : ''}`}
              onClick={() => { setLang(opt.id); setOpen(false); }}
            >
              <LangFlag lang={opt.id} />
              <span>{opt.label}</span>
              {lang === opt.id && <span className="lp-lang-check">✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LandingCore() {
  const { lang } = useT();
  const L: LpLang = lang === 'es' ? 'es' : lang === 'pt' ? 'pt' : 'en';
  const [changelogOpen, setChangelogOpen] = useState(false);

  // Interactive Hero Embed Sandbox
  const [accent, setAccent] = useState(SWATCHES[0]);
  const defaultTitle = L === 'es' ? '¡Bienvenido a Discoder!' : L === 'pt' ? 'Bem-vindo ao Discoder!' : 'Welcome to Discoder!';
  const defaultDesc = L === 'es'
    ? 'Haz clic aquí para editar el título o el texto en vivo antes de abrir el editor completo.'
    : L === 'pt'
      ? 'Clique aqui para editar o título ou o texto ao vivo antes de abrir o editor completo.'
      : 'Click right here to edit the title or text live before jumping into the full editor.';
  const [sbEdited, setSbEdited] = useState(false);
  const [sbTitle, setSbTitle] = useState(defaultTitle);
  const [sbDesc, setSbDesc] = useState(defaultDesc);
  const [showFields, setShowFields] = useState(true);
  const [showBtns, setShowBtns] = useState(true);
  const [showTs, setShowTs] = useState(true);
  const [reacts, setReacts] = useState([
    { emoji: '🔥', count: 24, on: true },
    { emoji: '🎉', count: 12, on: false },
    { emoji: '👀', count: 7, on: false },
  ]);

  useEffect(() => {
    if (!sbEdited) {
      setSbTitle(defaultTitle);
      setSbDesc(defaultDesc);
    }
  }, [L, sbEdited, defaultTitle, defaultDesc]);

  useEffect(() => {
    const els = document.querySelectorAll('.lp-reveal');
    if (!els.length) return;
    const io = new IntersectionObserver(
      entries => {
        entries.forEach(en => {
          if (en.isIntersecting) {
            en.target.classList.add('is-visible');
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Showcase active tab
  const [activeShow, setActiveShow] = useState(0);
  const curShow = SHOWCASE_ITEMS[activeShow];

  const T = L === 'es'
    ? {
        navFeatures: 'Funciones', navTools: 'Tools', navDocs: 'Docs', navCl: 'Changelog', openApp: 'Abrir Editor',
        eyebrow: 'Discoder v2.1 · Open Source',
        h1a: 'Mensajes y gráficos de ', h1b: 'Discord', h1c: ', sin complicaciones.',
        sub: 'Diseña Components V2, embeds, iconos de rol, badges animados y banners multicapa en un solo estudio visual. Envía con Webhook o Bot Token sin registrarte.',
        ctaDocs: 'Leer la docu', ctaTools: 'Ver 11 Tools',
        trust: ['Gratis y open source (MIT)', 'Sin cuenta ni base de datos', 'Privacidad localStorage'],
        sbFields: 'Campos', sbBtns: 'Botones', sbTs: 'Hora', sbHint: 'Edita arriba en vivo o abre el editor completo:',
        sbOpen: 'Abrir en el editor →',
        showTitle: 'Todo lo que puedes crear.', showSub: 'Explora capturas reales de cada herramienta y ábrelas directo en el navegador.',
        readDocs: 'Leer docs', tryIt: 'Probar',
        howTitle: 'Cómo funciona.', howSub: 'De la idea a tu canal de Discord en tres pasos.',
        steps: [
          { t: 'Diseña en el editor', d: 'Arma Components V2, embeds clásicos o gráficos en Photo Studio con vista previa fiel a Discord.' },
          { t: 'Envía con Webhook o Bot', d: 'Pega tu URL de webhook para publicar al instante, o usa Bot Token para respuestas y bloques interactivos.' },
          { t: 'Guarda, exporta y reutiliza', d: 'Guarda plantillas locales, descarga JSON / PNG 2x / ZIP GIF o envíalo directo a Petto con #import=.' },
        ],
        toolsTitle: '11 herramientas creativas y utilidades.', toolsSub: 'Incluidas gratis dentro de /app/editor#tools, listas para usar en el navegador.',
        ossTitle: 'Gratis, privado y open source.',
        ossSub: 'Discoder es un proyecto open source bajo licencia MIT construido junto a sus contributors. Tus tokens, webhooks y borradores nunca se guardan en ningún servidor.',
        ossGit: 'Ver en GitHub', ossSec: 'Política de seguridad',
        ossItems: [
          'Cero base de datos y cero registro obligatorio',
          'Credenciales guardadas solo en tu navegador (localStorage)',
          'Rutas /api/ sin estado directo hacia Discord API v10',
          'Disponible completo en inglés, español y portugués',
          'Exportación real GIF animada, PNG 2x y JSON listo para API',
          'Compatible con el dashboard de Petto (petto.sbs)',
        ],
        faqTitle: 'Preguntas frecuentes.',
        finalTitle: '¿Listo para mejorar tu servidor?',
        finalSub: 'Abre Discoder ahora y publica tu primer mensaje de Components V2 o crea tus propios iconos y banners.',
        footDesc: 'Estudio visual para Discord Components V2, embeds y utilidades creativas. Gratis y open source.',
        footProd: 'Producto', footTools: 'Herramientas', footRes: 'Recursos', footLeg: 'Comunidad y Legal',
        copy: '© 2026 Discoder & Contributors. No afiliado ni respaldado por Discord Inc.',
      }
    : L === 'pt'
      ? {
          navFeatures: 'Recursos', navTools: 'Tools', navDocs: 'Docs', navCl: 'Changelog', openApp: 'Abrir Editor',
          eyebrow: 'Discoder v2.1 · Open Source',
          h1a: 'Mensagens e gráficos do ', h1b: 'Discord', h1c: ', sem complicação.',
          sub: 'Crie Components V2, embeds, ícones de cargo, badges animados e banners multicamadas em um só estúdio visual. Envie via Webhook ou Bot Token sem login.',
          ctaDocs: 'Ler a doc', ctaTools: 'Ver 11 Tools',
          trust: ['Grátis e open source (MIT)', 'Sem conta nem banco de dados', 'Privacidade localStorage'],
          sbFields: 'Campos', sbBtns: 'Botões', sbTs: 'Hora', sbHint: 'Edite acima ao vivo ou abra o editor completo:',
          sbOpen: 'Abrir no editor →',
          showTitle: 'Tudo o que você pode criar.', showSub: 'Veja capturas reais de cada ferramenta e abra direto no navegador.',
          readDocs: 'Ler docs', tryIt: 'Testar',
          howTitle: 'Como funciona.', howSub: 'Da ideia ao seu canal do Discord em três passos.',
          steps: [
            { t: 'Crie no editor', d: 'Monte Components V2, embeds clássicos ou gráficos no Photo Studio com preview fiel.' },
            { t: 'Envie com Webhook ou Bot', d: 'Cole a URL do webhook para publicar rápido, ou Bot Token para respostas e interações.' },
            { t: 'Salve, exporte e reutilize', d: 'Salve templates locais, baixe JSON / PNG 2x / ZIP GIF ou envie ao Petto.' },
          ],
          toolsTitle: '11 ferramentas criativas e utilitários.', toolsSub: 'Inclusas grátis em /app/editor#tools, prontas para usar no navegador.',
          ossTitle: 'Grátis, privado e open source.',
          ossSub: 'Discoder é um projeto open source sob licença MIT construído junto com seus contributors. Seus tokens e rascunhos nunca são salvos em servidores.',
          ossGit: 'Ver no GitHub', ossSec: 'Política de segurança',
          ossItems: [
            'Sem banco de dados e sem cadastro obrigatório',
            'Credenciais salvas apenas no navegador (localStorage)',
            'Rotas /api/ sem estado direto para a Discord API v10',
            'Completo em inglês, espanhol e português',
            'Exportação real GIF animado, PNG 2x e JSON pronto',
            'Integrado ao dashboard do Petto (petto.sbs)',
          ],
          faqTitle: 'Perguntas frequentes.',
          finalTitle: 'Pronto para deixar seu servidor incrível?',
          finalSub: 'Abra o Discoder agora e publique seu primeiro layout ou crie seus próprios ícones e banners.',
          footDesc: 'Estúdio visual para Discord Components V2, embeds e utilitários criativos. Grátis e open source.',
          footProd: 'Produto', footTools: 'Ferramentas', footRes: 'Recursos', footLeg: 'Comunidade e Legal',
          copy: '© 2026 Discoder & Contributors. Não afiliado à Discord Inc.',
        }
      : {
          navFeatures: 'Features', navTools: 'Tools', navDocs: 'Docs', navCl: 'Changelog', openApp: 'Open App',
          eyebrow: 'Discoder v2.1 · Open Source',
          h1a: 'Good-looking ', h1b: 'Discord messages', h1c: ', without the hassle.',
          sub: 'Design Components V2, embeds, role icons, animated badges, and multi-layer banners in one visual studio. Send via Webhook or Bot Token with no sign-up required.',
          ctaDocs: 'Read the docs', ctaTools: 'Explore 11 Tools',
          trust: ['Free & open source (MIT)', 'No account or database', 'Local-first privacy'],
          sbFields: 'Fields', sbBtns: 'Buttons', sbTs: 'Time', sbHint: 'Edit live above or launch the full editor:',
          sbOpen: 'Open in editor →',
          showTitle: 'What you can build.', showSub: 'Explore real screenshots of every tool and launch them straight in your browser.',
          readDocs: 'Read docs', tryIt: 'Try it',
          howTitle: 'How it works.', howSub: 'From idea to your Discord channel in three simple steps.',
          steps: [
            { t: 'Design in the editor', d: 'Build Components V2, classic embeds, or multi-layer graphics in Photo Studio with live preview.' },
            { t: 'Send with Webhook or Bot', d: 'Paste a webhook URL to post instantly, or use a Bot Token for replies and interactive menus.' },
            { t: 'Save, export & reuse', d: 'Keep local templates, export JSON / 2x PNG / GIF ZIPs, or send straight to Petto via #import=.' },
          ],
          toolsTitle: '11 creative tools & utilities.', toolsSub: 'Included free inside /app/editor#tools, running right in your browser.',
          ossTitle: 'Free, private & open source.',
          ossSub: 'Discoder is a free, open-source project under the MIT License built together with its contributors. Your tokens, webhooks, and drafts never touch a database.',
          ossGit: 'View on GitHub', ossSec: 'Security Policy',
          ossItems: [
            'Zero database and zero mandatory sign-in',
            'Credentials stored solely in browser localStorage',
            'Stateless /api/ routes straight to Discord API v10',
            'Fully localized in English, Spanish, and Portuguese',
            'Real animated GIF, 2x PNG, and API-ready JSON exports',
            'Seamless Petto dashboard integration (petto.sbs)',
          ],
          faqTitle: 'Questions.',
          finalTitle: 'Ready to upgrade your server?',
          finalSub: 'Launch Discoder now to publish your first Components V2 message or craft custom icons and banners.',
          footDesc: 'Visual studio for Discord Components V2, embeds, and creative utilities. Free and open source.',
          footProd: 'Product', footTools: 'Tools', footRes: 'Resources', footLeg: 'Community & Legal',
          copy: '© 2026 Discoder & Contributors. Not affiliated with or endorsed by Discord Inc.',
        };

  const toggleReact = (idx: number) => {
    setReacts(prev => prev.map((r, i) => i === idx ? { ...r, on: !r.on, count: r.on ? r.count - 1 : r.count + 1 } : r));
  };

  return (
    <div className="lp-root">
      {changelogOpen && <ChangelogModal onClose={() => setChangelogOpen(false)} />}

      {/* Sticky Top Navbar */}
      <header className="lp-nav">
        <div className="lp-container lp-nav-inner">
          <a href="/" className="lp-brand">
            <span className="lp-brand-logo">
              <img src="/discoder-icon.png" alt="Discoder" />
            </span>
            <strong>Discoder</strong>
          </a>

          <nav className="lp-nav-links">
            <a href="#features" className="lp-nav-link">{T.navFeatures}</a>
            <a href="#tools" className="lp-nav-link">{T.navTools}</a>
            <a href="/docs" className="lp-nav-link">{T.navDocs}</a>
            <button type="button" className="lp-nav-link" onClick={() => setChangelogOpen(true)}>{T.navCl}</button>
            <a href="https://github.com/PettoBot/discoder" target="_blank" rel="noreferrer" className="lp-nav-link">GitHub ↗</a>
          </nav>

          <div className="lp-spacer" />

          <LangDropdown />

          <a href="/app/editor#components" className="lp-btn-pri sm">
            {T.openApp} <Fi name="angle-small-right" style={{ fontSize: 15 }} />
          </a>
        </div>
      </header>

      {/* Hero + Interactive Sandbox */}
      <section className="lp-hero">
        <div className="lp-container lp-hero-grid">
          <div className="lp-anim-hero-l">
            <h1>
              {T.h1a}<span className="accent">{T.h1b}</span>{T.h1c}
            </h1>
            <p className="lp-hero-sub">{T.sub}</p>
            <div className="lp-hero-ctas">
              <a href="/app/editor#components" className="lp-btn-pri">
                {T.openApp} <Fi name="angle-small-right" style={{ fontSize: 16 }} />
              </a>
              <a href="/docs" className="lp-btn-sec">{T.ctaDocs}</a>
              <a href="/app/editor#tools" className="lp-btn-sec">{T.ctaTools}</a>
            </div>
          </div>

          <div className="lp-sandbox lp-anim-hero-r">
            <div className="lp-sb-top">
              <div className="lp-swatches" role="group" aria-label="Embed color">
                {SWATCHES.map(c => (
                  <button
                    key={c}
                    type="button"
                    aria-label={c}
                    className={`lp-swatch${accent === c ? ' active' : ''}`}
                    style={{ background: c }}
                    onClick={() => setAccent(c)}
                  />
                ))}
              </div>
              <div className="lp-sb-toggles">
                <label className="lp-sb-tog">
                  <span>{T.sbFields}</span>
                  <UiSwitch size="sm" checked={showFields} onChange={setShowFields} />
                </label>
                <label className="lp-sb-tog">
                  <span>{T.sbBtns}</span>
                  <UiSwitch size="sm" checked={showBtns} onChange={setShowBtns} />
                </label>
                <label className="lp-sb-tog">
                  <span>{T.sbTs}</span>
                  <UiSwitch size="sm" checked={showTs} onChange={setShowTs} />
                </label>
              </div>
            </div>

            <div className="lp-dc-msg">
              <img src="/discoder-icon.png" alt="Discoder" className="lp-dc-av" />
              <div className="lp-dc-body">
                <div className="lp-dc-head">
                  <span className="lp-dc-name">Discoder</span>
                  <span className="lp-dc-app">APP</span>
                  <span className="lp-dc-time">15:20</span>
                </div>
                <div className="lp-dc-embed">
                  <div className="lp-dc-bar" style={{ background: accent }} />
                  <div className="lp-dc-embed-in">
                    <input
                      className="lp-dc-inp-title"
                      value={sbTitle}
                      onChange={e => { setSbEdited(true); setSbTitle(e.target.value); }}
                      aria-label="Embed title"
                    />
                    <textarea
                      className="lp-dc-inp-desc"
                      value={sbDesc}
                      onChange={e => { setSbEdited(true); setSbDesc(e.target.value); }}
                      rows={2}
                      aria-label="Embed description"
                    />
                    {showFields && (
                      <div className="lp-dc-fields">
                        <div className="lp-dc-field">
                          <strong>Components V2</strong>
                          <span>Containers, Sections &amp; Galleries</span>
                        </div>
                        <div className="lp-dc-field">
                          <strong>Creative Tools</strong>
                          <span>11 tools · 553 icons</span>
                        </div>
                      </div>
                    )}
                    <div className="lp-dc-footer">
                      <span>Discoder · Petto</span>
                      {showTs && <span>• {L === 'es' ? 'Hoy a las 15:20' : L === 'pt' ? 'Hoje às 15:20' : 'Today at 15:20'}</span>}
                    </div>
                  </div>
                </div>
                {showBtns && (
                  <div className="lp-dc-btns">
                    <a href="/app/editor#components" className="lp-dc-btn primary">{T.openApp}</a>
                    <a href="/docs" className="lp-dc-btn">Docs</a>
                    <a href="https://petto.sbs" target="_blank" rel="noreferrer" className="lp-dc-btn">Petto</a>
                  </div>
                )}
                <div className="lp-dc-reacts">
                  {reacts.map((r, i) => (
                    <button
                      key={r.emoji}
                      type="button"
                      className={`lp-dc-react${r.on ? ' on' : ''}`}
                      onClick={() => toggleReact(i)}
                    >
                      <span>{r.emoji}</span>
                      <span>{r.count}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lp-sb-foot">
              <span>{T.sbHint}</span>
              <a href="/app/editor#embed">{T.sbOpen}</a>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Showcase */}
      <section id="features" className="lp-section alt lp-reveal">
        <div className="lp-container">
          <div className="lp-sec-head">
            <h2>{T.showTitle}</h2>
            <p>{T.showSub}</p>
          </div>
          <div className="lp-showcase">
            <div className="lp-show-tabs">
              {SHOWCASE_ITEMS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  className={`lp-show-tab${activeShow === idx ? ' active' : ''}`}
                  onClick={() => setActiveShow(idx)}
                >
                  <span className="lp-show-ic"><Fi name={item.icon} style={{ fontSize: 16 }} /></span>
                  <span>
                    <strong>{item.title[L]}</strong>
                    <small>{item.sub[L]}</small>
                  </span>
                </button>
              ))}
            </div>

            <div className="lp-show-stage">
              <div className="lp-show-img-wrap">
                {SHOWCASE_ITEMS.map((item, idx) => (
                  <img
                    key={item.id}
                    src={item.img}
                    alt={item.title[L]}
                    className={activeShow === idx ? 'active' : ''}
                    loading="eager"
                    decoding="async"
                  />
                ))}
              </div>
              <div className="lp-show-meta">
                <p>{curShow.desc[L]}</p>
                <div className="lp-show-actions">
                  <a href={curShow.docHref} className="lp-btn-sec sm">{T.readDocs}</a>
                  <a href={curShow.href} className="lp-btn-pri sm">{T.tryIt} →</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Steps */}
      <section className="lp-section lp-reveal">
        <div className="lp-container">
          <div className="lp-sec-head">
            <h2>{T.howTitle}</h2>
            <p>{T.howSub}</p>
          </div>
          <div className="lp-steps-grid">
            {T.steps.map((s, i) => (
              <div key={s.t} className="lp-step-card">
                <span className="lp-step-num">{i + 1}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Grid */}
      <section id="tools" className="lp-section alt lp-reveal">
        <div className="lp-container">
          <div className="lp-sec-head">
            <h2>{T.toolsTitle}</h2>
            <p>{T.toolsSub}</p>
          </div>
          <div className="lp-tools-grid">
            {LANDING_TOOLS.map(tool => (
              <a key={tool.id} href={`/app/editor#tools/${tool.id}`} className="lp-tool-card">
                <span className="lp-tool-ic"><Fi name={tool.icon} style={{ fontSize: 16 }} /></span>
                <strong>{tool.title}</strong>
                <span>{tool.desc[L]}</span>
              </a>
            ))}
            <a href="/app/editor#tools" className="lp-tool-card lp-tool-more">
              <span className="lp-tool-ic"><Fi name="hammer" style={{ fontSize: 16 }} /></span>
              <strong>{L === 'es' ? 'Abrir todas las tools →' : L === 'pt' ? 'Abrir todas as tools →' : 'Open all tools →'}</strong>
              <span>{L === 'es' ? 'Explora la suite completa dentro de /app/editor#tools.' : L === 'pt' ? 'Explore a suíte completa em /app/editor#tools.' : 'Explore the full creative suite inside /app/editor#tools.'}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Open Source / Privacy */}
      <section className="lp-section lp-reveal">
        <div className="lp-container">
          <div className="lp-oss-card">
            <div>
              <h2>{T.ossTitle}</h2>
              <p>{T.ossSub}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                <a href="https://github.com/PettoBot/discoder" target="_blank" rel="noreferrer" className="lp-btn-pri">{T.ossGit} ↗</a>
                <a href="/security" className="lp-btn-sec">{T.ossSec}</a>
              </div>
            </div>
            <ul className="lp-oss-list">
              {T.ossItems.map(it => (
                <li key={it}><span className="lp-check">✓</span><span>{it}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="lp-section alt lp-reveal">
        <div className="lp-container">
          <div className="lp-sec-head">
            <h2>{T.faqTitle}</h2>
          </div>
          <div className="lp-faq-grid">
            {LANDING_FAQ[L].map(item => (
              <div key={item.q} className="lp-faq-item">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="lp-section lp-reveal" style={{ paddingTop: 44 }}>
        <div className="lp-container">
          <div className="lp-final-cta">
            <img src="/discoder-icon.png" alt="Discoder" className="lp-final-mascot" />
            <h2>{T.finalTitle}</h2>
            <p>{T.finalSub}</p>
            <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12 }}>
              <a href="/app/editor#components" className="lp-btn-pri">{T.openApp} →</a>
              <a href="/docs" className="lp-btn-sec">{T.ctaDocs}</a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-grid">
            <div className="lp-foot-brand">
              <a href="/" className="lp-brand">
                <span className="lp-brand-logo">
                  <img src="/discoder-icon.png" alt="Discoder" />
                </span>
                <strong>Discoder</strong>
              </a>
              <p>{T.footDesc}</p>
            </div>

            <div className="lp-foot-col">
              <h4>{T.footProd}</h4>
              <a href="/app/editor#components">Components V2</a>
              <a href="/app/editor#embed">Embed Builder</a>
              <a href="/app/editor#tools">{L === 'es' ? 'Utilidades' : L === 'pt' ? 'Utilitários' : 'Utility Tools'}</a>
              <a href="/docs">{L === 'es' ? 'Documentación' : L === 'pt' ? 'Documentação' : 'Documentation'}</a>
              <button type="button" onClick={() => setChangelogOpen(true)}>Changelog</button>
            </div>

            <div className="lp-foot-col">
              <h4>{T.footTools}</h4>
              <a href="/app/editor#tools/studio">Photo Studio</a>
              <a href="/app/editor#tools/icon-maker">Icon &amp; Emoji Maker</a>
              <a href="/app/editor#tools/badges">Animated Badges</a>
              <a href="/app/editor#tools/profile-kit">Profile Kit</a>
              <a href="/app/editor#tools/server-kit">Server Kit</a>
              <a href="/app/editor#tools/emoji-splitter">Emoji Splitter</a>
            </div>

            <div className="lp-foot-col">
              <h4>{T.footRes}</h4>
              <a href="/docs#getting-started">{L === 'es' ? 'Primeros pasos' : L === 'pt' ? 'Primeiros passos' : 'Getting Started'}</a>
              <a href="/docs#markdown">Markdown &amp; ANSI</a>
              <a href="/docs#troubleshooting">{L === 'es' ? 'Solución de problemas' : L === 'pt' ? 'Solução de problemas' : 'Troubleshooting'}</a>
              <a href="/docs#api-self-host">{L === 'es' ? 'API y autohospedaje' : L === 'pt' ? 'API e auto-hospedagem' : 'API & Self-Hosting'}</a>
              <a href="/security">{L === 'es' ? 'Política de seguridad' : L === 'pt' ? 'Política de segurança' : 'Security Policy'}</a>
            </div>

            <div className="lp-foot-col">
              <h4>{T.footLeg}</h4>
              <a href="/contributors">Contributors</a>
              <a href="/report">{L === 'es' ? 'Reportar un bug' : L === 'pt' ? 'Reportar bug' : 'Report Bug'}</a>
              <a href="https://petto.sbs" target="_blank" rel="noreferrer">Petto</a>
              <a href="https://discord.gg/GXRfVf3wpf" target="_blank" rel="noreferrer">{L === 'es' ? 'Servidor de soporte' : L === 'pt' ? 'Servidor de suporte' : 'Support Server'}</a>
              <a href="https://github.com/PettoBot/discoder" target="_blank" rel="noreferrer">GitHub</a>
              <a href="/terms">{L === 'es' ? 'Términos de servicio' : L === 'pt' ? 'Termos de serviço' : 'Terms of Service'}</a>
              <a href="/privacy">{L === 'es' ? 'Política de privacidad' : L === 'pt' ? 'Política de privacidade' : 'Privacy Policy'}</a>
              <a href="/security">{L === 'es' ? 'Política de seguridad' : L === 'pt' ? 'Política de segurança' : 'Security Policy'}</a>
              <a href="https://github.com/PettoBot/discoder/blob/master/LICENSE" target="_blank" rel="noreferrer">{L === 'es' ? 'Licencia MIT' : L === 'pt' ? 'Licença MIT' : 'MIT License'}</a>
            </div>
          </div>

          <div className="lp-foot-bottom">
            <span>{T.copy}</span>
            <div className="lp-foot-legal">
              <a href="/contributors">Contributors</a>
              <a href="/report">{L === 'es' ? 'Reportar bug' : L === 'pt' ? 'Reportar bug' : 'Report Bug'}</a>
              <a href="/terms">{L === 'es' ? 'Términos' : L === 'pt' ? 'Termos' : 'Terms'}</a>
              <a href="/privacy">{L === 'es' ? 'Privacidad' : L === 'pt' ? 'Privacidade' : 'Privacy'}</a>
              <a href="/security">{L === 'es' ? 'Seguridad' : L === 'pt' ? 'Segurança' : 'Security'}</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function LandingPage() {
  return (
    <I18nProvider>
      <LandingCore />
    </I18nProvider>
  );
}
