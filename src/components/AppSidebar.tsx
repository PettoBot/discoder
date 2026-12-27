import { useState, useEffect } from 'react';
import { LangSwitch, useT } from '../lib/i18n';
import {
  Fi, IcBox, IcEmbed, IcSend, IcDownload, IcTrash,
  IcBell, IcBellOff, IcHelpCircle, IcMenu, IcX,
  IcChevronLeft, IcChevronRight, DiscordAvatar,
} from './Icons';

interface BotPillInfo {
  username: string;
  avatar?: string | null;
}

export interface AppSidebarProps {
  activeMode: 'v2' | 'embed';
  botInfo?: BotPillInfo | null;
  sending: boolean;
  sendLabel: string;
  onSend: () => void;
  onCopyLink: () => void;
  onSendToPetto: () => void;
  onOpenImport: () => void;
  onOpenTemplates: () => void;
  onOpenHistory: () => void;
  onOpenChangelog: () => void;
  onExportPng: () => void;
  onExportJson: () => void;
  exportLabel: string;
  // Optional V2-only controls
  onOpenHelp?: () => void;
  pingsOn?: boolean;
  onTogglePings?: () => void;
  onClear?: () => void;
  charCount?: number;
  charLimit?: number;
  charPrefix?: string;
  charTitle?: string;
  // Optional Embed-only controls
  compactAll?: boolean;
  onToggleCompact?: () => void;
}

const COLLAPSE_KEY = 'dcb_sidebar_collapsed';

export default function AppSidebar({
  activeMode,
  botInfo,
  sending,
  sendLabel,
  onSend,
  onCopyLink,
  onSendToPetto,
  onOpenImport,
  onOpenTemplates,
  onOpenHistory,
  onOpenChangelog,
  onExportPng,
  onExportJson,
  exportLabel,
  onOpenHelp,
  pingsOn,
  onTogglePings,
  onClear,
  charCount,
  charLimit,
  charPrefix,
  charTitle,
  compactAll,
  onToggleCompact,
}: AppSidebarProps) {
  const { t, lang } = useT();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === '1');
    } catch { /* ignore */ }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed(prev => {
      const next = !prev;
      try { localStorage.setItem(COLLAPSE_KEY, next ? '1' : '0'); } catch { /* ignore */ }
      return next;
    });
  };

  const labels = lang === 'en'
    ? { mode: 'Mode', tools: 'Tools', actions: 'Actions', v2: 'Components V2', embed: 'Embeds', help: 'Help', png: 'Export PNG', collapse: 'Collapse sidebar', expand: 'Expand sidebar', menu: 'Open menu', chars: 'Characters' }
    : lang === 'pt'
      ? { mode: 'Modo', tools: 'Ferramentas', actions: 'Ações', v2: 'Components V2', embed: 'Embeds', help: 'Ajuda', png: 'Exportar PNG', collapse: 'Recolher barra', expand: 'Expandir barra', menu: 'Abrir menu', chars: 'Caracteres' }
      : { mode: 'Modo', tools: 'Herramientas', actions: 'Acciones', v2: 'Components V2', embed: 'Embeds', help: 'Ayuda', png: 'Exportar PNG', collapse: 'Colapsar barra', expand: 'Expandir barra', menu: 'Abrir menú', chars: 'Caracteres' };

  const runAction = (fn: () => void) => {
    fn();
    setDrawerOpen(false);
  };

  const showText = !collapsed || drawerOpen;
  const pct = charCount != null && charLimit ? Math.min(100, Math.round((charCount / charLimit) * 100)) : 0;
  const isOver = charCount != null && charLimit != null && charCount > charLimit;
  const isWarn = !isOver && charCount != null && charLimit != null && charCount > charLimit * 0.85;

  return (
    <>
      {/* Slim mobile header (hidden on desktop) */}
      <header className="mobile-topbar">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={() => setDrawerOpen(true)}
          aria-label={labels.menu}
        >
          <IcMenu size={18} />
        </button>
        <a href={activeMode === 'v2' ? '/' : '/embed'} className="mobile-brand">
          <span className="sb-logo-mark sm">
            <img src="/favicon.png" alt="Discord Builder" className="sb-logo-img" />
          </span>
          <span>{activeMode === 'v2' ? 'Components V2' : 'Embeds'}</span>
        </a>
        <div className="spacer" />
        <button
          type="button"
          className="btn-success mobile-send-btn"
          onClick={onSend}
          disabled={sending}
        >
          {sending ? <Fi name="spinner" /> : <IcSend size={13} />}
          <span>{sendLabel}</span>
        </button>
      </header>

      {/* Mobile backdrop */}
      {drawerOpen && (
        <div className="sb-backdrop" onClick={() => setDrawerOpen(false)} />
      )}

      {/* Main sidebar (persistent on desktop, slide-in drawer on mobile) */}
      <aside
        className={`sb${collapsed && !drawerOpen ? ' sb-collapsed' : ''}${drawerOpen ? ' sb-open' : ''}`}
        aria-label="Navigation sidebar"
      >
        {/* Brand row */}
        <div className="sb-top">
          <a href={activeMode === 'v2' ? '/' : '/embed'} className="sb-brand" title="Discord Builder">
            <span className="sb-logo-mark">
              <img src="/favicon.png" alt="Discord Builder" className="sb-logo-img" />
            </span>
            {showText && (
              <div className="sb-brand-text">
                <strong>Discord Builder</strong>
              </div>
            )}
          </a>

          <button
            type="button"
            className="sb-collapse-btn"
            onClick={toggleCollapsed}
            title={collapsed ? labels.expand : labels.collapse}
            aria-label={collapsed ? labels.expand : labels.collapse}
          >
            {collapsed ? <IcChevronRight size={15} /> : <IcChevronLeft size={15} />}
          </button>

          <button
            type="button"
            className="sb-close-mobile"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close menu"
          >
            <IcX size={18} />
          </button>
        </div>

        {/* Connected bot card */}
        {botInfo && (
          <div className="sb-bot" title={`${botInfo.username} (BOT)`}>
            <DiscordAvatar src={botInfo.avatar} size={28} alt={botInfo.username} className="sb-bot-avatar" />
            {showText && (
              <div className="sb-bot-info">
                <span className="sb-bot-name">{botInfo.username}</span>
                <span className="sb-bot-tag">BOT</span>
              </div>
            )}
          </div>
        )}

        {/* Scrollable nav groups */}
        <div className="sb-scroll">
          {/* Mode */}
          <div className="sb-group">
            {showText && <div className="sb-label">{labels.mode}</div>}
            <a
              href="/"
              className={`sb-item${activeMode === 'v2' ? ' active' : ''}`}
              title={labels.v2}
              data-tip={labels.v2}
            >
              <span className="sb-ic"><IcBox size={16} /></span>
              {showText && <span className="sb-text">{labels.v2}</span>}
            </a>
            <a
              href="/embed"
              className={`sb-item${activeMode === 'embed' ? ' active' : ''}`}
              title={labels.embed}
              data-tip={labels.embed}
            >
              <span className="sb-ic"><IcEmbed size={16} /></span>
              {showText && <span className="sb-text">{labels.embed}</span>}
            </a>
          </div>

          <div className="sb-sep" />

          {/* Tools */}
          <div className="sb-group">
            {showText && <div className="sb-label">{labels.tools}</div>}
            <button type="button" className="sb-item" onClick={() => runAction(onOpenTemplates)} title={t('tmpl_title')} data-tip={t('tmpl_title')}>
              <span className="sb-ic"><Fi name="bookmark" /></span>
              {showText && <span className="sb-text">{t('tmpl_title')}</span>}
            </button>
            <button type="button" className="sb-item" onClick={() => runAction(onOpenImport)} title={t('import_title')} data-tip={t('import_title')}>
              <span className="sb-ic"><Fi name="upload" /></span>
              {showText && <span className="sb-text">{t('import_title')}</span>}
            </button>
            <button type="button" className="sb-item" onClick={() => runAction(onOpenHistory)} title={t('hist_title')} data-tip={t('hist_title')}>
              <span className="sb-ic"><Fi name="clock" /></span>
              {showText && <span className="sb-text">{t('hist_title')}</span>}
            </button>
            <button type="button" className="sb-item" onClick={() => runAction(onCopyLink)} title={t('copy_link')} data-tip={t('copy_link')}>
              <span className="sb-ic"><Fi name="link" /></span>
              {showText && <span className="sb-text">{t('copy_link')}</span>}
            </button>
            {onToggleCompact && (
              <button
                type="button"
                className="sb-item"
                onClick={() => runAction(onToggleCompact)}
                title={compactAll ? t('expand_all') : t('compact_all')}
                data-tip={compactAll ? t('expand_all') : t('compact_all')}
              >
                <span className="sb-ic"><Fi name={compactAll ? 'expand' : 'compress'} /></span>
                {showText && <span className="sb-text">{compactAll ? t('expand_all') : t('compact_all')}</span>}
              </button>
            )}
            <button type="button" className="sb-item" onClick={() => runAction(onOpenChangelog)} title="Changelog" data-tip="Changelog">
              <span className="sb-ic"><Fi name="list" /></span>
              {showText && <span className="sb-text">Changelog</span>}
            </button>
            {onOpenHelp && (
              <button type="button" className="sb-item" onClick={() => runAction(onOpenHelp)} title={labels.help} data-tip={labels.help}>
                <span className="sb-ic"><IcHelpCircle size={16} /></span>
                {showText && <span className="sb-text">{labels.help}</span>}
              </button>
            )}
          </div>

          <div className="sb-sep" />

          {/* Actions */}
          <div className="sb-group">
            {showText && <div className="sb-label">{labels.actions}</div>}
            <button type="button" className="sb-item" onClick={() => runAction(onSendToPetto)} title={t('petto_send_title')} data-tip="Petto">
              <span className="sb-ic"><Fi name="paper-plane" /></span>
              {showText && <span className="sb-text">Petto</span>}
            </button>
            {onTogglePings && (
              <button
                type="button"
                className={`sb-item sb-toggle${pingsOn ? ' is-on' : ' is-off'}`}
                onClick={onTogglePings}
                title={pingsOn ? t('pings_on') : t('pings_off')}
                data-tip={pingsOn ? t('pings_on') : t('pings_off')}
              >
                <span className="sb-ic">{pingsOn ? <IcBell size={16} /> : <IcBellOff size={16} />}</span>
                {showText && (
                  <>
                    <span className="sb-text">{pingsOn ? t('pings_on') : t('pings_off')}</span>
                    <span className={`sb-dot${pingsOn ? ' on' : ''}`} />
                  </>
                )}
              </button>
            )}
            <button type="button" className="sb-item" onClick={() => runAction(onExportPng)} title={t('export_png')} data-tip={labels.png}>
              <span className="sb-ic"><Fi name="picture" /></span>
              {showText && <span className="sb-text">{labels.png}</span>}
            </button>
            <button type="button" className="sb-item" onClick={() => runAction(onExportJson)} title={exportLabel} data-tip={exportLabel}>
              <span className="sb-ic"><IcDownload size={16} /></span>
              {showText && <span className="sb-text">{exportLabel} JSON</span>}
            </button>
            {onClear && (
              <button type="button" className="sb-item sb-danger" onClick={() => runAction(onClear)} title={t('clear_btn')} data-tip={t('clear_btn')}>
                <span className="sb-ic"><IcTrash size={16} /></span>
                {showText && <span className="sb-text">{t('clear_btn')}</span>}
              </button>
            )}
          </div>
        </div>

        {/* Footer: language + char meter + primary send */}
        <div className="sb-foot">
          <LangSwitch compact={!showText} />

          {charCount != null && charLimit != null && (
            !showText ? (
              <div
                className={`sb-char-compact${isOver ? ' over' : isWarn ? ' warn' : ''}`}
                title={charTitle}
              >
                {charCount}
              </div>
            ) : (
              <div className="sb-char" title={charTitle}>
                <div className="sb-char-row">
                  <span>{charPrefix ? `${charPrefix} ` : ''}{labels.chars}</span>
                  <span className={isOver ? 'over' : isWarn ? 'warn' : ''}>
                    {charCount} / {charLimit}
                  </span>
                </div>
                <div className="sb-char-track">
                  <div
                    className={`sb-char-fill${isOver ? ' over' : isWarn ? ' warn' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )
          )}

          <button
            type="button"
            className="btn-success sb-send"
            onClick={() => runAction(onSend)}
            disabled={sending}
            title={sendLabel}
          >
            {sending ? <Fi name="spinner" /> : <IcSend size={15} />}
            {showText && <span>{sendLabel}</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
