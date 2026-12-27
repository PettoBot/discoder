import React, { useEffect, useRef, useState } from 'react';
import { I18nProvider, LangFlag, useT, type Lang } from '../lib/i18n';
import { Fi } from './Icons';
import UiSwitch from './UiSwitch';
import UiSelect from './UiSelect';

type ReportMode = 'bug' | 'feature' | 'docs';

const LANG_OPTS: Array<{ id: Lang; label: string; short: string }> = [
  { id: 'es', label: 'Español', short: 'ES' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'pt', label: 'Português', short: 'PT' },
];

const BUG_ROUTES = [
  '/ (Landing page)',
  '/app/editor#components (Components V2)',
  '/app/editor#embed (Embed Builder)',
  '/app/editor#tools (Utility Tools / Photo Studio)',
  '/docs (Documentation)',
  '/terms, /privacy, /security, /contributors',
  'Other',
];

const FEATURE_AREAS = [
  'Components V2 Editor',
  'Classic Embed Builder',
  'Utility Tools / Photo Studio',
  'Documentation / Translations',
  'UI / Accessibility',
  'Other',
];

const DOC_LANGS = [
  'English (en)',
  'Spanish (es)',
  'Portuguese (pt-BR)',
  'All languages',
];

const GH_NEW = 'https://github.com/PettoBot/discoder/issues/new';
const GH_SEC = 'https://github.com/PettoBot/discoder/security/advisories/new';
const DISCORD_SUPPORT = 'https://discord.gg/GXRfVf3wpf';

function detectBrowserSummary(): string {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') return '';
  const ua = navigator.userAgent;
  let browser = 'Browser';
  const edge = ua.match(/Edg\/(\d+)/);
  const chrome = ua.match(/Chrome\/(\d+)/);
  const firefox = ua.match(/Firefox\/(\d+)/);
  const safari = ua.match(/Version\/(\d+).*Safari/);
  if (edge) browser = `Edge ${edge[1]}`;
  else if (chrome) browser = `Chrome ${chrome[1]}`;
  else if (firefox) browser = `Firefox ${firefox[1]}`;
  else if (safari) browser = `Safari ${safari[1]}`;

  let os = 'Unknown OS';
  if (/Windows NT 10\.0/.test(ua)) os = 'Windows 10/11';
  else if (/iPhone|iPad|iPod/.test(ua)) os = 'iOS';
  else if (/Mac OS X/.test(ua)) os = 'macOS';
  else if (/Android/.test(ua)) os = 'Android';
  else if (/Linux/.test(ua)) os = 'Linux';

  return `${browser} on ${os} (${window.innerWidth}x${window.innerHeight})`;
}

function ReportLangDrop() {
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

function ReportCore() {
  const { lang } = useT();
  const L = lang === 'es' ? 'es' : lang === 'pt' ? 'pt' : 'en';

  const [mode, setMode] = useState<ReportMode>('bug');
  const [title, setTitle] = useState('');
  const [route, setRoute] = useState(BUG_ROUTES[1]);
  const [description, setDescription] = useState('');
  const [steps, setSteps] = useState('');
  const [screenshots, setScreenshots] = useState('');
  const [includeEnv, setIncludeEnv] = useState(true);
  const [browserInfo, setBrowserInfo] = useState('');

  // Feature request fields
  const [featArea, setFeatArea] = useState(FEATURE_AREAS[0]);
  const [featProblem, setFeatProblem] = useState('');
  const [featDetails, setFeatDetails] = useState('');

  // Docs issue fields
  const [docLang, setDocLang] = useState(DOC_LANGS[1]);
  const docLangTouched = useRef(false);
  const [docPage, setDocPage] = useState('/docs');

  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [copyFallback, setCopyFallback] = useState('');

  useEffect(() => {
    setBrowserInfo(detectBrowserSummary());
    const params = new URLSearchParams(window.location.search);
    const t = params.get('type');
    if (t === 'feature' || t === 'docs' || t === 'bug') setMode(t);
    const areaParam = params.get('area');
    const pathParam = params.get('path');
    if (areaParam === 'other') setRoute('Other');
    if (pathParam) {
      const cleanPath = pathParam.split('?')[0].split('#')[0];
      setTitle(`Broken link / 404: ${cleanPath}`);
      setDescription(`I reached a 404 page while visiting ${cleanPath}.`);
      setSteps(`1. Open ${cleanPath}\n2. See the 404 page instead of expected content.`);
    }
  }, []);

  useEffect(() => {
    if (docLangTouched.current) return;
    if (L === 'es') setDocLang('Spanish (es)');
    else if (L === 'pt') setDocLang('Portuguese (pt-BR)');
    else setDocLang('English (en)');
  }, [L]);

  const T = L === 'es'
    ? {
        title: 'Reportar un problema',
        sub: 'Ayúdanos a mejorar Discoder enviando un reporte estructurado. Se abrirá prellenado en GitHub Issues o puedes copiarlo.',
        openApp: 'Abrir Editor',
        catBug: 'Reporte de bug',
        catBugSub: 'Algo se rompió, falla visual o error en consola.',
        catFeat: 'Sugerir mejora',
        catFeatSub: 'Propón una herramienta, función o cambio de UI.',
        catDocs: 'Docs y traducción',
        catDocsSub: 'Erratas, guías incompletas o textos ES/EN/PT.',
        catSec: 'Seguridad privada',
        catSecSub: 'No publiques vulnerabilidades aquí. Usa el aviso privado.',
        warn: 'Por seguridad, nunca pegues tu Bot Token de Discord ni la URL completa de un Webhook en un reporte público.',
        fTitle: 'Título corto',
        fTitlePhBug: 'Ej. El botón de exportar PNG no descarga en Safari',
        fTitlePhFeat: 'Ej. Añadir exportación WebP en Photo Studio',
        fTitlePhDocs: 'Ej. Error en la guía de Components V2',
        fRoute: 'Sección afectada',
        fDesc: '¿Qué ocurrió?',
        fDescPh: 'Describe el problema claramente y qué esperabas que pasara.',
        fSteps: 'Pasos para reproducir',
        fStepsPh: '1. Ir a...\n2. Hacer clic en...\n3. Ver el error',
        fShots: 'Capturas o errores de consola (opcional)',
        fShotsPh: 'Pega mensajes de error sin tokens ni webhooks.',
        fEnv: 'Incluir navegador y resolución detectados',
        fEnvPh: 'Ej. Chrome 131 en Windows 11 (1440x900)',
        fFeatArea: 'Área',
        fFeatProb: '¿Por qué sería útil?',
        fFeatProbPh: 'Explica el problema o caso de uso.',
        fFeatDet: 'Detalles o referencias (opcional)',
        fFeatDetPh: 'Enlaces a la API de Discord o ejemplos.',
        fDocLang: 'Idioma',
        fDocPage: 'Página o ruta',
        fDocPagePh: '/docs#components-v2, /terms, /app/editor#tools/studio',
        fDocDet: '¿Qué debería corregirse o mejorarse?',
        fDocDetPh: 'Explica el error de traducción o contenido faltante.',
        submitGh: 'Abrir en GitHub Issues',
        copyBtn: 'Copiar reporte',
        copiedBtn: 'Copiado',
        copyErr: 'No se pudo copiar automáticamente. Selecciona y copia el reporte debajo:',
        reqErr: 'Completa los campos obligatorios marcados con * antes de abrir el issue.',
        helpPre: '¿No tienes cuenta de GitHub o prefieres soporte rápido? Escríbenos en el ',
        helpLink: 'servidor de Discord de Petto',
        helpMid: ' o abre directamente el ',
        helpRaw: 'selector de plantillas en GitHub',
      }
    : L === 'pt'
      ? {
          title: 'Reportar um problema',
          sub: 'Ajude a melhorar o Discoder enviando um relato estruturado. Ele será aberto preenchido no GitHub Issues ou pode ser copiado.',
          openApp: 'Abrir Editor',
          catBug: 'Relato de bug',
          catBugSub: 'Algo quebrou, falha visual ou erro no console.',
          catFeat: 'Sugerir recurso',
          catFeatSub: 'Proponha uma ferramenta, função ou melhoria de UI.',
          catDocs: 'Docs e tradução',
          catDocsSub: 'Erros de digitação, guias ou textos ES/EN/PT.',
          catSec: 'Segurança privada',
          catSecSub: 'Não publique vulnerabilidades aqui. Use aviso privado.',
          warn: 'Por segurança, nunca cole seu Bot Token do Discord nem a URL completa de um Webhook em um relato público.',
          fTitle: 'Título curto',
          fTitlePhBug: 'Ex. Exportar PNG não baixa no Safari',
          fTitlePhFeat: 'Ex. Adicionar exportação WebP no Photo Studio',
          fTitlePhDocs: 'Ex. Erro no guia de Components V2',
          fRoute: 'Seção afetada',
          fDesc: 'O que aconteceu?',
          fDescPh: 'Descreva o problema e o que você esperava que ocorresse.',
          fSteps: 'Passos para reproduzir',
          fStepsPh: '1. Ir para...\n2. Clicar em...\n3. Ver o erro',
          fShots: 'Capturas ou erros de console (opcional)',
          fShotsPh: 'Cole mensagens de erro sem tokens ou webhooks.',
          fEnv: 'Incluir navegador e resolução detectados',
          fEnvPh: 'Ex. Chrome 131 no Windows 11 (1440x900)',
          fFeatArea: 'Área',
          fFeatProb: 'Por que isso é útil?',
          fFeatProbPh: 'Explique o caso de uso ou problema.',
          fFeatDet: 'Detalhes ou referências (opcional)',
          fFeatDetPh: 'Links da API do Discord ou exemplos.',
          fDocLang: 'Idioma',
          fDocPage: 'Página ou rota',
          fDocPagePh: '/docs#components-v2, /terms, /app/editor#tools/studio',
          fDocDet: 'O que deve ser corrigido ou melhorado?',
          fDocDetPh: 'Explique o erro de tradução ou conteúdo ausente.',
          submitGh: 'Abrir no GitHub Issues',
          copyBtn: 'Copiar relato',
          copiedBtn: 'Copiado',
          copyErr: 'Não foi possível copiar automaticamente. Selecione e copie o relato abaixo:',
          reqErr: 'Preencha os campos obrigatórios marcados com * antes de continuar.',
          helpPre: 'Sem conta no GitHub ou prefere ajuda rápida? Entre no ',
          helpLink: 'servidor Discord do Petto',
          helpMid: ' ou abra o ',
          helpRaw: 'seletor de modelos no GitHub',
        }
      : {
          title: 'Report a problem',
          sub: 'Help improve Discoder with a structured report. It opens prefilled in GitHub Issues or can be copied to share anywhere.',
          openApp: 'Open App',
          catBug: 'Bug report',
          catBugSub: 'Broken feature, visual glitch, or console error.',
          catFeat: 'Feature request',
          catFeatSub: 'Suggest a new tool, capability, or UI improvement.',
          catDocs: 'Docs & translation',
          catDocsSub: 'Typos, missing guides, or ES/EN/PT copy fixes.',
          catSec: 'Private security',
          catSecSub: 'Do not post vulnerabilities publicly. Use a private advisory.',
          warn: 'For your safety, never paste a Discord Bot Token or full Webhook URL into a public issue report.',
          fTitle: 'Short title',
          fTitlePhBug: 'e.g. Export PNG does not download in Safari',
          fTitlePhFeat: 'e.g. Add WebP export option in Photo Studio',
          fTitlePhDocs: 'e.g. Typo in Components V2 guide',
          fRoute: 'Affected area',
          fDesc: 'What happened?',
          fDescPh: 'Describe the bug clearly and what you expected instead.',
          fSteps: 'Steps to reproduce',
          fStepsPh: '1. Go to...\n2. Click...\n3. See error',
          fShots: 'Screenshots or console errors (optional)',
          fShotsPh: 'Paste error messages with tokens and webhooks removed.',
          fEnv: 'Include detected browser and viewport',
          fEnvPh: 'e.g. Chrome 131 on Windows 11 (1440x900)',
          fFeatArea: 'Area',
          fFeatProb: 'Why is this useful?',
          fFeatProbPh: 'Explain the use case or problem it solves.',
          fFeatDet: 'Proposed behavior or references (optional)',
          fFeatDetPh: 'Discord API links or examples.',
          fDocLang: 'Language',
          fDocPage: 'Page or route',
          fDocPagePh: '/docs#components-v2, /terms, /app/editor#tools/studio',
          fDocDet: 'What should be improved or corrected?',
          fDocDetPh: 'Explain the typo, translation issue, or missing detail.',
          submitGh: 'Open on GitHub Issues',
          copyBtn: 'Copy report',
          copiedBtn: 'Copied',
          copyErr: 'Could not copy automatically. Select and copy the report below:',
          reqErr: 'Please fill in all required fields marked with * before continuing.',
          helpPre: 'No GitHub account or need quick help? Reach out in the ',
          helpLink: 'Petto Discord server',
          helpMid: ' or open the ',
          helpRaw: 'GitHub issue template chooser',
        };

  function validate(): boolean {
    if (!title.trim()) return false;
    if (mode === 'bug') return Boolean(description.trim() && steps.trim());
    if (mode === 'feature') return Boolean(description.trim() && featProblem.trim());
    return Boolean(docPage.trim() && description.trim());
  }

  function buildGitHubUrl(): string {
    const p = new URLSearchParams();
    if (mode === 'bug') {
      p.set('template', 'bug_report.yml');
      p.set('title', `[Bug]: ${title.trim()}`);
      p.set('route', route);
      p.set('description', description.trim());
      p.set('steps', steps.trim());
      if (includeEnv && browserInfo.trim()) p.set('browser', browserInfo.trim());
      if (screenshots.trim()) p.set('screenshots', screenshots.trim());
    } else if (mode === 'feature') {
      p.set('template', 'feature_request.yml');
      p.set('title', `[Feature]: ${title.trim()}`);
      p.set('area', featArea);
      p.set('summary', description.trim());
      p.set('problem', featProblem.trim());
      if (featDetails.trim()) p.set('details', featDetails.trim());
    } else {
      p.set('template', 'docs_issue.yml');
      p.set('title', `[Docs]: ${title.trim()}`);
      p.set('language', docLang);
      p.set('page', docPage.trim());
      p.set('details', description.trim());
    }
    return `${GH_NEW}?${p.toString()}`;
  }

  function buildMarkdown(): string {
    if (mode === 'bug') {
      const parts = [
        `### [Bug]: ${title.trim() || '(no title)'}`,
        `**Area:** ${route}`,
        `**What happened?**\n${description.trim()}`,
        `**Steps to reproduce:**\n${steps.trim()}`,
      ];
      if (includeEnv && browserInfo.trim()) parts.push(`**Browser / OS:** ${browserInfo.trim()}`);
      if (screenshots.trim()) parts.push(`**Screenshots / console errors:**\n${screenshots.trim()}`);
      return parts.join('\n\n');
    }
    if (mode === 'feature') {
      const parts = [
        `### [Feature]: ${title.trim() || '(no title)'}`,
        `**Area:** ${featArea}`,
        `**Summary:**\n${description.trim()}`,
        `**Why is this useful?**\n${featProblem.trim()}`,
      ];
      if (featDetails.trim()) parts.push(`**Details / references:**\n${featDetails.trim()}`);
      return parts.join('\n\n');
    }
    return [
      `### [Docs]: ${title.trim() || '(no title)'}`,
      `**Language:** ${docLang}`,
      `**Page:** ${docPage.trim()}`,
      `**Details:**\n${description.trim()}`,
    ].join('\n\n');
  }

  function handleOpenGithub(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) {
      setErrorMsg(T.reqErr);
      return;
    }
    setErrorMsg('');
    window.open(buildGitHubUrl(), '_blank', 'noopener,noreferrer');
  }

  async function handleCopy() {
    if (!validate()) {
      setErrorMsg(T.reqErr);
      setCopied(false);
      return;
    }
    setErrorMsg('');
    const md = buildMarkdown();
    try {
      await navigator.clipboard.writeText(md);
      setCopyFallback('');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setCopyFallback(md);
      setErrorMsg(T.copyErr);
    }
  }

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
            <a href="/report" className="lp-nav-link" style={{ color: '#ffd06b' }}>Report Bug</a>
          </nav>
          <div className="lp-spacer" />
          <ReportLangDrop />
          <a href="/app/editor#components" className="lp-btn-pri sm">
            {T.openApp} <Fi name="angle-small-right" style={{ fontSize: 15 }} />
          </a>
        </div>
      </header>

      <main className="lp-container lp-page-main" style={{ paddingTop: 48, paddingBottom: 72 }}>
        <div style={{ maxWidth: 700, marginBottom: 30 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(30px, 4vw, 42px)', fontWeight: 800, color: '#f5f6f8', letterSpacing: '-0.025em' }}>
            {T.title}
          </h1>
          <p style={{ margin: '10px 0 0', fontSize: 15.5, color: '#aeb4be', lineHeight: 1.55 }}>{T.sub}</p>
        </div>

        <div className="lp-rep-grid">
          <aside className="lp-rep-side">
            <button
              type="button"
              className={`lp-rep-cat${mode === 'bug' ? ' active' : ''}`}
              onClick={() => { setMode('bug'); setErrorMsg(''); }}
            >
              <span className="lp-rep-cat-ic"><Fi name="bug" size={17} /></span>
              <span>
                <strong>{T.catBug}</strong>
                <small>{T.catBugSub}</small>
              </span>
            </button>

            <button
              type="button"
              className={`lp-rep-cat${mode === 'feature' ? ' active' : ''}`}
              onClick={() => { setMode('feature'); setErrorMsg(''); }}
            >
              <span className="lp-rep-cat-ic"><Fi name="rocket-lunch" size={17} /></span>
              <span>
                <strong>{T.catFeat}</strong>
                <small>{T.catFeatSub}</small>
              </span>
            </button>

            <button
              type="button"
              className={`lp-rep-cat${mode === 'docs' ? ' active' : ''}`}
              onClick={() => { setMode('docs'); setErrorMsg(''); }}
            >
              <span className="lp-rep-cat-ic"><Fi name="book-alt" size={17} /></span>
              <span>
                <strong>{T.catDocs}</strong>
                <small>{T.catDocsSub}</small>
              </span>
            </button>

            <a href={GH_SEC} target="_blank" rel="noreferrer" className="lp-rep-cat sec">
              <span className="lp-rep-cat-ic"><Fi name="shield" size={17} /></span>
              <span>
                <strong>{T.catSec} ↗</strong>
                <small>{T.catSecSub}</small>
              </span>
            </a>
          </aside>

          <form className="lp-rep-form-card" onSubmit={handleOpenGithub} noValidate>
            <div className="lp-rep-warn">
              <span className="ic"><Fi name="triangle-warning" size={17} /></span>
              <span>{T.warn}</span>
            </div>

            <div className="lp-rep-fields">
              <div className="lp-rep-field">
                <label htmlFor="rep-title">{T.fTitle}<span className="req">*</span></label>
                <input
                  id="rep-title"
                  className="lp-rep-input"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder={mode === 'bug' ? T.fTitlePhBug : mode === 'feature' ? T.fTitlePhFeat : T.fTitlePhDocs}
                />
              </div>

              {mode === 'bug' && (
                <>
                  <div className="lp-rep-field">
                    <label htmlFor="rep-route">{T.fRoute}<span className="req">*</span></label>
                    <UiSelect
                      id="rep-route"
                      value={route}
                      options={BUG_ROUTES.map(r => ({ value: r, label: r }))}
                      onChange={setRoute}
                      ariaLabel={T.fRoute}
                    />
                  </div>

                  <div className="lp-rep-field">
                    <label htmlFor="rep-desc">{T.fDesc}<span className="req">*</span></label>
                    <textarea
                      id="rep-desc"
                      className="lp-rep-textarea"
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder={T.fDescPh}
                    />
                  </div>

                  <div className="lp-rep-field">
                    <label htmlFor="rep-steps">{T.fSteps}<span className="req">*</span></label>
                    <textarea
                      id="rep-steps"
                      className="lp-rep-textarea"
                      value={steps}
                      onChange={e => setSteps(e.target.value)}
                      placeholder={T.fStepsPh}
                    />
                  </div>

                  <div className="lp-rep-field">
                    <label htmlFor="rep-shots">{T.fShots}</label>
                    <textarea
                      id="rep-shots"
                      className="lp-rep-textarea"
                      style={{ minHeight: 74 }}
                      value={screenshots}
                      onChange={e => setScreenshots(e.target.value)}
                      placeholder={T.fShotsPh}
                    />
                  </div>

                  <div className="lp-rep-env-box">
                    <div className="lp-rep-env-head">
                      <span>{T.fEnv}</span>
                      <UiSwitch size="sm" title={T.fEnv} checked={includeEnv} onChange={setIncludeEnv} />
                    </div>
                    {includeEnv && (
                      <input
                        className="lp-rep-input"
                        value={browserInfo}
                        onChange={e => setBrowserInfo(e.target.value)}
                        placeholder={T.fEnvPh}
                        aria-label={T.fEnv}
                      />
                    )}
                  </div>
                </>
              )}

              {mode === 'feature' && (
                <>
                  <div className="lp-rep-field">
                    <label htmlFor="rep-farea">{T.fFeatArea}<span className="req">*</span></label>
                    <UiSelect
                      id="rep-farea"
                      value={featArea}
                      options={FEATURE_AREAS.map(a => ({ value: a, label: a }))}
                      onChange={setFeatArea}
                      ariaLabel={T.fFeatArea}
                    />
                  </div>

                  <div className="lp-rep-field">
                    <label htmlFor="rep-fdesc">{T.fDesc}<span className="req">*</span></label>
                    <textarea
                      id="rep-fdesc"
                      className="lp-rep-textarea"
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder={T.fTitlePhFeat}
                    />
                  </div>

                  <div className="lp-rep-field">
                    <label htmlFor="rep-fprob">{T.fFeatProb}<span className="req">*</span></label>
                    <textarea
                      id="rep-fprob"
                      className="lp-rep-textarea"
                      value={featProblem}
                      onChange={e => setFeatProblem(e.target.value)}
                      placeholder={T.fFeatProbPh}
                    />
                  </div>

                  <div className="lp-rep-field">
                    <label htmlFor="rep-fdet">{T.fFeatDet}</label>
                    <textarea
                      id="rep-fdet"
                      className="lp-rep-textarea"
                      style={{ minHeight: 74 }}
                      value={featDetails}
                      onChange={e => setFeatDetails(e.target.value)}
                      placeholder={T.fFeatDetPh}
                    />
                  </div>
                </>
              )}

              {mode === 'docs' && (
                <>
                  <div className="lp-rep-row2">
                    <div className="lp-rep-field">
                      <label htmlFor="rep-dlang">{T.fDocLang}<span className="req">*</span></label>
                      <UiSelect
                        id="rep-dlang"
                        value={docLang}
                        options={DOC_LANGS.map(dl => ({ value: dl, label: dl }))}
                        onChange={v => { docLangTouched.current = true; setDocLang(v); }}
                        ariaLabel={T.fDocLang}
                      />
                    </div>
                    <div className="lp-rep-field">
                      <label htmlFor="rep-dpage">{T.fDocPage}<span className="req">*</span></label>
                      <input
                        id="rep-dpage"
                        className="lp-rep-input"
                        value={docPage}
                        onChange={e => setDocPage(e.target.value)}
                        placeholder={T.fDocPagePh}
                      />
                    </div>
                  </div>

                  <div className="lp-rep-field">
                    <label htmlFor="rep-ddet">{T.fDocDet}<span className="req">*</span></label>
                    <textarea
                      id="rep-ddet"
                      className="lp-rep-textarea"
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder={T.fDocDetPh}
                    />
                  </div>
                </>
              )}
            </div>

            {errorMsg && <div className="lp-rep-err" role="alert">{errorMsg}</div>}
            {copyFallback && (
              <textarea
                readOnly
                className="lp-rep-textarea"
                style={{ marginTop: 8, fontFamily: 'ui-monospace, monospace', fontSize: 12 }}
                value={copyFallback}
                onFocus={e => e.currentTarget.select()}
                aria-label={T.copyBtn}
              />
            )}
            <div className="lp-rep-ok" role="status" aria-live="polite" style={{ minHeight: copied ? undefined : 0, marginTop: copied ? 10 : 0 }}>
              {copied ? `✓ ${T.copiedBtn}` : ''}
            </div>

            <div className="lp-rep-actions">
              <button type="submit" className="lp-btn-pri">
                {T.submitGh} ↗
              </button>
              <button type="button" className="lp-btn-sec" onClick={handleCopy}>
                <Fi name={copied ? 'check' : 'copy'} size={15} />
                {copied ? T.copiedBtn : T.copyBtn}
              </button>
            </div>

            <div className="lp-rep-help">
              {T.helpPre}
              <a href={DISCORD_SUPPORT} target="_blank" rel="noreferrer">{T.helpLink}</a>
              {T.helpMid}
              <a href={`${GH_NEW}/choose`} target="_blank" rel="noreferrer">{T.helpRaw}</a>.
            </div>
          </form>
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

export default function ReportBugPage() {
  return (
    <I18nProvider>
      <ReportCore />
    </I18nProvider>
  );
}
