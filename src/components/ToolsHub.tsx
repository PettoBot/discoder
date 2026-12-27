import React, { useEffect, useRef, useState } from 'react';
import { I18nProvider, useT } from '../lib/i18n';
import AppSidebar from './AppSidebar';
import ToastContainer from './ToastSystem';
import ChangelogModal from './ChangelogModal';
import { Fi } from './Icons';
import AnsiTool from './tools/AnsiTool';
import TimestampTool from './tools/TimestampTool';
import SnowflakeTool from './tools/SnowflakeTool';
import WebhookInfoTool from './tools/WebhookInfoTool';
import EmbedLinkTool from './tools/EmbedLinkTool';
import IconMakerTool from './tools/IconMakerTool';
import BadgeMakerTool from './tools/BadgeMakerTool';
import ProfileKitTool from './tools/ProfileKitTool';
import WelcomeCardTool from './tools/WelcomeCardTool';
import ServerKitTool from './tools/ServerKitTool';
import EmojiSplitterTool from './tools/EmojiSplitterTool';

type ToolId = 'overview' | 'colored-text' | 'icon-maker' | 'badges' | 'profile-kit' | 'studio' | 'server-kit' | 'emoji-splitter' | 'embed-links' | 'webhook-info' | 'timestamps' | 'snowflake';

interface ToolCardDef {
  id: Exclude<ToolId, 'overview'>;
  icon: string;
  tab: Record<string, string>;
  title: Record<string, string>;
  desc: Record<string, string>;
}

const TOOL_CARDS: ToolCardDef[] = [
  {
    id: 'colored-text',
    icon: 'palette',
    tab: { en: 'ANSI', es: 'ANSI', pt: 'ANSI' },
    title: { en: 'Colored Text Generator', es: 'Texto de Color (ANSI)', pt: 'Texto Colorido (ANSI)' },
    desc: {
      en: 'Pick foreground, background, bold, dim, and underline colors for Discord ANSI code blocks.',
      es: 'Elige colores de texto, fondo, negrita, tenue y subrayado para bloques ANSI de Discord.',
      pt: 'Escolha cores de texto, fundo, negrito, esmaecido e sublinhado para blocos ANSI do Discord.',
    },
  },
  {
    id: 'icon-maker',
    icon: 'picture',
    tab: { en: 'Icons', es: 'Iconos', pt: 'Ícones' },
    title: { en: 'Role Icon & Emoji Maker', es: 'Iconos de Rol y Emojis', pt: 'Ícones de Cargo e Emojis' },
    desc: {
      en: 'Build 64px role icons and 128px emojis with 553 curated icons, full-color brands, Twemoji, and role sets.',
      es: 'Crea iconos de rol y emojis con 553 iconos curados, logos a color, Twemoji y sets por rol.',
      pt: 'Crie ícones de cargo e emojis com 553 ícones, marcas coloridas, Twemoji e sets de cargos.',
    },
  },
  {
    id: 'badges',
    icon: 'shield',
    tab: { en: 'Badges', es: 'Badges', pt: 'Badges' },
    title: { en: 'Animated Badge Maker', es: 'Badges Animados (Emojis)', pt: 'Badges Animados (Emojis)' },
    desc: {
      en: 'Design banner badges with 16 presets and 12 shapes, then slice into animated GIF or PNG emoji pieces.',
      es: 'Diseña badges con 16 estilos y 12 formas, y córtalos en emojis GIF o PNG animados.',
      pt: 'Crie badges com 16 estilos e 12 formas e corte em emojis GIF ou PNG animados.',
    },
  },
  {
    id: 'profile-kit',
    icon: 'user',
    tab: { en: 'Profile Kit', es: 'Profile Kit', pt: 'Profile Kit' },
    title: { en: 'Animated Profile Kit', es: 'Profile Kit Animado', pt: 'Profile Kit Animado' },
    desc: {
      en: 'Match your animated avatar ring, banner, 16 style presets, and theme colors with real GIF/PNG ZIP export.',
      es: 'Combina anillo de avatar, banner animado, 16 estilos y colores de tema con export GIF/PNG en ZIP.',
      pt: 'Combine anel do avatar, banner animado, 16 estilos e cores do tema com exportação GIF/PNG em ZIP.',
    },
  },
  {
    id: 'studio',
    icon: 'comment-alt',
    tab: { en: 'Studio', es: 'Studio', pt: 'Studio' },
    title: { en: 'Discoder Photo Studio', es: 'Photo Studio (Capas)', pt: 'Photo Studio (Camadas)' },
    desc: {
      en: 'Photoshop-style multi-layer editor for welcome cards, avatars, banners, blend modes, filters, and JSON projects.',
      es: 'Editor por capas tipo Photoshop para bienvenidas, avatares, banners, filtros, máscaras y proyectos JSON.',
      pt: 'Editor em camadas estilo Photoshop para boas-vindas, avatares, banners, filtros, máscaras e JSON.',
    },
  },
  {
    id: 'server-kit',
    icon: 'globe',
    tab: { en: 'Server Kit', es: 'Server Kit', pt: 'Server Kit' },
    title: { en: 'Server Icon & Invite Banner', es: 'Icono de Servidor y Banner', pt: 'Ícone do Servidor e Banner' },
    desc: {
      en: 'Design matching animated server icons (GIF/PNG) and 960×540 invite splash banners in one ZIP.',
      es: 'Diseña iconos animados de servidor y banners de invitación 960×540 en un mismo ZIP.',
      pt: 'Crie ícones animados do servidor e banners de convite 960×540 em um único ZIP.',
    },
  },
  {
    id: 'emoji-splitter',
    icon: 'box',
    tab: { en: 'Splitter', es: 'Splitter', pt: 'Splitter' },
    title: { en: 'Emoji Grid Splitter', es: 'Cortador de Emojis', pt: 'Cortador de Emojis' },
    desc: {
      en: 'Slice any image into 2×2, 3×3, strips, or custom emoji grids with ZIP export and chat preview.',
      es: 'Recorta cualquier imagen en cuadrículas 2×2, 3×3, tiras o custom con ZIP y vista en chat.',
      pt: 'Corte qualquer imagem em grades 2×2, 3×3, tiras ou custom com ZIP e preview no chat.',
    },
  },
  {
    id: 'embed-links',
    icon: 'link',
    tab: { en: 'Links', es: 'Links', pt: 'Links' },
    title: { en: 'Embed Links', es: 'Embed Links', pt: 'Embed Links' },
    desc: {
      en: 'Generate shareable OpenGraph preview links or copy raw HTML meta tags with no database needed.',
      es: 'Genera enlaces con vista previa OpenGraph o copia las meta etiquetas HTML sin base de datos.',
      pt: 'Gere links com preview OpenGraph ou copie as meta tags HTML sem precisar de banco de dados.',
    },
  },
  {
    id: 'webhook-info',
    icon: 'search',
    tab: { en: 'Webhooks', es: 'Webhooks', pt: 'Webhooks' },
    title: { en: 'Webhook Info', es: 'Información de Webhook', pt: 'Informações de Webhook' },
    desc: {
      en: 'Inspect any Discord webhook URL to view its avatar, name, type, channel ID, and server ID.',
      es: 'Inspecciona cualquier URL de webhook para ver avatar, nombre, tipo, ID de canal y servidor.',
      pt: 'Inspecione qualquer URL de webhook para ver avatar, nome, tipo, ID do canal e servidor.',
    },
  },
  {
    id: 'timestamps',
    icon: 'clock',
    tab: { en: 'Time', es: 'Tiempo', pt: 'Tempo' },
    title: { en: 'Timestamp Generator', es: 'Generador de Timestamps', pt: 'Gerador de Timestamps' },
    desc: {
      en: 'Build dynamic Discord timestamps across all 10 formats with timezone search and Unix sync.',
      es: 'Genera timestamps dinámicos en los 10 formatos con buscador de zona horaria y Unix sincronizado.',
      pt: 'Gere timestamps dinâmicos nos 10 formatos com busca de fuso horário e Unix sincronizado.',
    },
  },
  {
    id: 'snowflake',
    icon: 'hashtag',
    tab: { en: 'Snowflake', es: 'Snowflake', pt: 'Snowflake' },
    title: { en: 'Snowflake Decoder', es: 'Decodificador Snowflake', pt: 'Decodificador Snowflake' },
    desc: {
      en: 'Decode Discord IDs into creation date, worker, process, increment, and 64-bit binary or reverse it.',
      es: 'Decodifica IDs de Discord en fecha, worker, process, incremento y binario de 64 bits o al revés.',
      pt: 'Decodifique IDs do Discord em data, worker, process, incremento e binário de 64 bits ou ao contrário.',
    },
  },
];

const VALID_TOOLS = new Set<string>(['colored-text', 'icon-maker', 'badges', 'profile-kit', 'studio', 'server-kit', 'emoji-splitter', 'embed-links', 'webhook-info', 'timestamps', 'snowflake']);

function ToolsHubCore() {
  const { lang } = useT();
  const [active, setActive] = useState<ToolId>('overview');
  const [changelogOpen, setChangelogOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [active]);

  useEffect(() => {
    const syncFromHash = () => {
      const raw = window.location.hash.replace(/^#/, '').trim();
      const sub = raw.startsWith('tools/') ? raw.slice(6).trim() : (raw === 'tools' ? '' : raw);
      if (sub === 'welcome-card') {
        setActive('studio');
        window.history.replaceState(null, '', '/app/editor#tools/studio');
      } else if (VALID_TOOLS.has(sub)) {
        setActive(sub as ToolId);
        if (raw !== `tools/${sub}`) {
          window.history.replaceState(null, '', `/app/editor#tools/${sub}`);
        }
      } else if (!raw || raw === 'tools') {
        setActive('overview');
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const pickTool = (id: ToolId) => {
    setActive(id);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', id === 'overview' ? '/app/editor#tools' : `/app/editor#tools/${id}`);
    }
  };

  const L = lang === 'es'
    ? {
        heading: 'Herramientas de utilidad',
        sub: 'Utilidades rápidas para Discord: colores ANSI, timestamps, Snowflakes, webhooks y enlaces con embed.',
        all: 'Todas',
        open: 'Abrir',
      }
    : lang === 'pt'
      ? {
          heading: 'Ferramentas úteis',
          sub: 'Utilitários rápidos para Discord: cores ANSI, timestamps, Snowflakes, webhooks e links com embed.',
          all: 'Todas',
          open: 'Abrir',
        }
      : {
          heading: 'Utility Tools',
          sub: 'Fast Discord utilities: ANSI colored text, dynamic timestamps, Snowflake decoder, webhook inspector, and shareable embed links.',
          all: 'All tools',
          open: 'Open',
        };

  return (
    <div id="root">
      <ToastContainer />
      {changelogOpen && <ChangelogModal onClose={() => setChangelogOpen(false)} />}

      <AppSidebar
        activeMode="tools"
        onOpenChangelog={() => setChangelogOpen(true)}
      />

      <div className="workspace-main">
        <div className="tools-shell">
          <div className="tools-topbar">
            <div className="tools-tabs">
              <button
                type="button"
                className={`tools-tab${active === 'overview' ? ' active' : ''}`}
                onClick={() => pickTool('overview')}
              >
                <Fi name="list" style={{ fontSize: 13 }} /> {L.all}
              </button>
              {TOOL_CARDS.map(tc => (
                <button
                  key={tc.id}
                  type="button"
                  className={`tools-tab${active === tc.id ? ' active' : ''}`}
                  onClick={() => pickTool(tc.id)}
                >
                  <Fi name={tc.icon} style={{ fontSize: 13 }} /> {tc.tab[lang] ?? tc.tab.en}
                </button>
              ))}
            </div>
          </div>

          <div ref={scrollRef} className="tools-scroll">
            {active === 'overview' && (
              <div className="tool-panel">
                <div className="tool-head">
                  <h2>{L.heading}</h2>
                  <p>{L.sub}</p>
                </div>
                <div className="tools-grid">
                  {TOOL_CARDS.map(tc => (
                    <button
                      key={tc.id}
                      type="button"
                      className="tools-card"
                      onClick={() => pickTool(tc.id)}
                    >
                      <div className="tools-card-ic">
                        <Fi name={tc.icon} style={{ fontSize: 18 }} />
                      </div>
                      <div className="tools-card-body">
                        <strong>{tc.title[lang] ?? tc.title.en}</strong>
                        <span>{tc.desc[lang] ?? tc.desc.en}</span>
                      </div>
                      <div className="tools-card-go">
                        <span>{L.open}</span>
                        <Fi name="angle-small-right" style={{ fontSize: 16 }} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {active === 'colored-text' && <AnsiTool />}
            {active === 'icon-maker' && <IconMakerTool />}
            {active === 'badges' && <BadgeMakerTool />}
            {active === 'profile-kit' && <ProfileKitTool />}
            {active === 'studio' && <WelcomeCardTool />}
            {active === 'server-kit' && <ServerKitTool />}
            {active === 'emoji-splitter' && <EmojiSplitterTool />}
            {active === 'embed-links' && <EmbedLinkTool />}
            {active === 'webhook-info' && <WebhookInfoTool />}
            {active === 'timestamps' && <TimestampTool />}
            {active === 'snowflake' && <SnowflakeTool />}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ToolsHub() {
  return (
    <I18nProvider>
      <ToolsHubCore />
    </I18nProvider>
  );
}
