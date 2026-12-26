import React, { useState, useEffect } from 'react';
import { useT } from '../lib/i18n';

interface Props { onClose: () => void }

export const VERSION = '1.6.0';
export const SEEN_KEY = 'dcb_seen_version';
const PETTO_URL = 'https://petto.sbs';

type Item = [title: string, desc: string];
type Focus = 'left' | 'center' | 'right' | 'send';
type StepDef = { desc: string; items: Item[]; tip?: string; mobile: string };
type LangContent = {
  map: { left: string; center: string; right: string; send: string; here: string };
  pages: { title: string; subtitle: string }[];
  welcome: { desc: string; author: string; version: string; news: string; newsItems: string[] };
  step1: StepDef; step2: StepDef; step3: StepDef; step4: StepDef;
  phone: { desc: string; tabs: Item[]; tip: string };
  petto: { desc: string; tagline: string; items: Item[]; cta: string; legal: string; terms: [label: string, url: string]; privacy: [label: string, url: string] };
  tip: string; warn: string; of: string;
  prev: string; next: string; start: string; done: string; skip: string;
};

const CONTENT: Record<string, LangContent> = {
  es: {
    map: { left: 'Estructura', center: 'Vista previa', right: 'Propiedades', send: 'Enviar', here: 'Estás aquí' },
    pages: [
      { title: 'Bienvenido', subtitle: 'Discord Component Builder' },
      { title: 'Arma tu mensaje', subtitle: 'Panel izquierdo' },
      { title: 'Ajusta cada detalle', subtitle: 'Panel derecho' },
      { title: 'Míralo en vivo', subtitle: 'Panel central' },
      { title: 'Envíalo', subtitle: 'Bot Token o Webhook' },
      { title: 'En el celular', subtitle: 'Pestañas táctiles' },
      { title: 'Parte de Petto', subtitle: 'Embed Builder ahora es un producto de Petto' },
    ],
    welcome: {
      desc: 'Crea mensajes con componentes V2 de Discord de forma visual: contenedores, botones, galerías y más, sin escribir código. Cuatro pasos y listo.',
      author: 'Autor', version: 'Versión',
      news: 'Novedades', newsItems: ['Componentes V2 hacia el dashboard de Petto', 'Editar un mensaje V2 limpia el anterior', 'Avisos más claros al enviar y editar'],
    },
    step1: {
      desc: 'Aquí construyes la estructura. Toca un bloque para agregarlo.',
      items: [
        ['Container', 'El bloque principal. Puede tener un color de acento al costado.'],
        ['Action Row', 'Una fila de botones o un select. Máx. 5 botones o 1 select.'],
        ['Texto', 'Texto con markdown de Discord (# título, **negrita**, emojis).'],
        ['Section', 'Texto con una miniatura o botón a la derecha.'],
        ['Gallery', 'Una cuadrícula de hasta 10 imágenes.'],
        ['Divider', 'Un separador con espaciado configurable.'],
      ],
      tip: 'Usa el "+" junto a un Container para meter elementos dentro de él.',
      mobile: 'Pestaña Estructura',
    },
    step2: {
      desc: 'Toca cualquier elemento y edítalo aquí. En el celular saltas a esta pestaña automáticamente.',
      items: [
        ['Markdown', '# Título, **negrita**, *cursiva*, __subrayado__, ~~tachado~~, `código`, ||spoiler||.'],
        ['Emojis', ':fuego: :corazon: :campana: - más de 100 atajos incluidos.'],
        ['Emojis custom', '<:nombre:id> o <a:nombre:id> para los animados.'],
        ['Menciones', '@usuario, @rol, @everyone - se ven como chips.'],
        ['Botones', 'Necesitan un Custom ID (excepto los de tipo Link).'],
        ['Select menus', 'De texto, usuarios, roles, menciones o canales.'],
      ],
      mobile: 'Pestaña Propiedades',
    },
    step3: {
      desc: 'Así se verá tu mensaje en Discord, en tiempo real.',
      items: [
        ['Toca para elegir', 'Toca cualquier parte del preview para seleccionarla.'],
        ['Marco del bot', 'El avatar y nombre del bot se cargan solos con el token.'],
        ['Markdown en vivo', 'Títulos, negrita y emojis se ven al instante.'],
        ['Borde azul', 'Marca el componente que tienes seleccionado.'],
      ],
      tip: 'Todo se guarda en la URL: copia el link para compartir tu diseño.',
      mobile: 'Pestaña Vista previa',
    },
    step4: {
      desc: 'Elige cómo enviarlo y presiona el botón verde.',
      items: [
        ['Bot Token', 'Token del bot + Channel ID. El bot publica en el canal.'],
        ['Webhook', 'Solo la URL del webhook. No necesitas un bot.'],
        ['Pings ON/OFF', 'Controla si las menciones generan notificaciones.'],
        ['Exportar JSON', 'Descarga el JSON para usarlo con la API de Discord.'],
        ['Enviar', 'Valida los componentes antes de mandarlos.'],
      ],
      tip: 'Los Action Rows no pueden mezclar botones y selects. Te avisamos antes de enviar.',
      mobile: 'Botón verde Enviar, arriba a la derecha',
    },
    phone: {
      desc: 'En pantallas pequeñas los paneles se convierten en pestañas abajo, una cosa a la vez.',
      tabs: [
        ['Estructura', 'Agrega y ordena componentes.'],
        ['Vista previa', 'Mira cómo queda.'],
        ['Propiedades', 'Se abre sola al tocar un componente.'],
      ],
      tip: 'En el Embed normal las pestañas son Ajustes, Mensajes y Vista previa. Un punto rojo avisa si faltan credenciales.',
    },
    petto: {
      desc: 'Embed Builder ahora es un producto de Petto, el bot de Discord que junta lo que tu servidor necesita en un solo lugar.',
      tagline: 'Un bot, no ocho pestañas de administración abiertas.',
      items: [
        ['Moderación', 'Casos con búsqueda y expiración automática.'],
        ['Tickets y sorteos', 'Tickets con transcripts y sorteos con multiplicadores por rol.'],
        ['Niveles y comandos', 'Niveles configurables, roles por reacción y comandos personalizados.'],
      ],
      cta: 'Visitar petto.sbs',
      legal: 'Embed Builder sigue los Términos de servicio y la Política de privacidad de Petto, que publica el Equipo Petto. Tu token, tus webhooks y tus plantillas se guardan solo en tu navegador.',
      terms: ['Términos de servicio', 'https://petto.sbs/es/terms'],
      privacy: ['Política de privacidad', 'https://petto.sbs/es/privacy'],
    },
    tip: 'Tip', warn: 'Ojo', of: 'de',
    prev: 'Atrás', next: 'Siguiente', start: 'Empezar', done: 'Listo', skip: 'Saltar',
  },
  en: {
    map: { left: 'Structure', center: 'Preview', right: 'Properties', send: 'Send', here: 'You are here' },
    pages: [
      { title: 'Welcome', subtitle: 'Discord Component Builder' },
      { title: 'Build your message', subtitle: 'Left panel' },
      { title: 'Fine-tune everything', subtitle: 'Right panel' },
      { title: 'Watch it live', subtitle: 'Center panel' },
      { title: 'Send it', subtitle: 'Bot Token or Webhook' },
      { title: 'On your phone', subtitle: 'Touch-friendly tabs' },
      { title: 'Part of Petto', subtitle: 'Embed Builder is now a Petto product' },
    ],
    welcome: {
      desc: 'Build Discord Components V2 messages visually: containers, buttons, galleries and more, with no code. Four steps and you are done.',
      author: 'Author', version: 'Version',
      news: "What's new", newsItems: ['Components V2 to the Petto dashboard', 'Editing a V2 message clears the old one', 'Clearer notices when sending and editing'],
    },
    step1: {
      desc: 'Build the structure here. Tap a block to add it.',
      items: [
        ['Container', 'The main block. Can have an accent color on the side.'],
        ['Action Row', 'A row of buttons or a select. Max 5 buttons or 1 select.'],
        ['Text', 'Text with Discord markdown (# heading, **bold**, emojis).'],
        ['Section', 'Text with a thumbnail or button on the right.'],
        ['Gallery', 'A grid of up to 10 images.'],
        ['Divider', 'A separator with configurable spacing.'],
      ],
      tip: 'Use the "+" next to a Container to put elements inside it.',
      mobile: 'Structure tab',
    },
    step2: {
      desc: 'Tap any element and edit it here. On phones you jump to this tab automatically.',
      items: [
        ['Markdown', '# Heading, **bold**, *italic*, __underline__, ~~strike~~, `code`, ||spoiler||.'],
        ['Emojis', ':fire: :heart: :bell: - over 100 shortcodes included.'],
        ['Custom emojis', '<:name:id> or <a:name:id> for animated ones.'],
        ['Mentions', '@user, @role, @everyone - shown as chips.'],
        ['Buttons', 'They need a Custom ID (except Link buttons).'],
        ['Select menus', 'Text, users, roles, mentions or channels.'],
      ],
      mobile: 'Properties tab',
    },
    step3: {
      desc: 'This is how your message will look in Discord, in real time.',
      items: [
        ['Tap to select', 'Tap anything in the preview to select it.'],
        ['Bot frame', 'The bot avatar and name load automatically with the token.'],
        ['Live markdown', 'Headings, bold and emojis render instantly.'],
        ['Blue outline', 'Marks the component you have selected.'],
      ],
      tip: 'Everything is saved in the URL: copy the link to share your design.',
      mobile: 'Preview tab',
    },
    step4: {
      desc: 'Pick how to send it and press the green button.',
      items: [
        ['Bot Token', 'Bot token + Channel ID. The bot posts in the channel.'],
        ['Webhook', 'Just the webhook URL. No bot needed.'],
        ['Pings ON/OFF', 'Controls whether mentions send notifications.'],
        ['Export JSON', 'Download the JSON to use with the Discord API.'],
        ['Send', 'Components are validated before sending.'],
      ],
      tip: 'Action Rows cannot mix buttons and selects. We warn you before sending.',
      mobile: 'Green Send button, top right',
    },
    phone: {
      desc: 'On small screens the panels become tabs at the bottom, one thing at a time.',
      tabs: [
        ['Structure', 'Add and arrange components.'],
        ['Preview', 'See how it looks.'],
        ['Properties', 'Opens by itself when you tap a component.'],
      ],
      tip: 'In the regular Embed builder the tabs are Setup, Messages and Preview. A red dot warns you when credentials are missing.',
    },
    petto: {
      desc: 'Embed Builder is now a Petto product. Petto is the Discord bot that brings everything your server needs into one place.',
      tagline: 'One bot, not eight admin tabs open.',
      items: [
        ['Moderation', 'Searchable case logs with automatic expiry.'],
        ['Tickets and giveaways', 'Tickets with transcripts, giveaways with role-based multipliers.'],
        ['Levels and commands', 'Customizable leveling, reaction roles and custom commands.'],
      ],
      cta: 'Visit petto.sbs',
      legal: 'Embed Builder follows the Terms of Service and the Privacy Policy of Petto, published by Petto Team. Your token, webhooks, and templates are saved only in your browser.',
      terms: ['Terms of Service', 'https://petto.sbs/terms'],
      privacy: ['Privacy Policy', 'https://petto.sbs/privacy'],
    },
    tip: 'Tip', warn: 'Heads up', of: 'of',
    prev: 'Back', next: 'Next', start: 'Get started', done: 'Done', skip: 'Skip',
  },
  pt: {
    map: { left: 'Estrutura', center: 'Pré-visualização', right: 'Propriedades', send: 'Enviar', here: 'Você está aqui' },
    pages: [
      { title: 'Bem-vindo', subtitle: 'Discord Component Builder' },
      { title: 'Monte sua mensagem', subtitle: 'Painel esquerdo' },
      { title: 'Ajuste cada detalhe', subtitle: 'Painel direito' },
      { title: 'Veja ao vivo', subtitle: 'Painel central' },
      { title: 'Envie', subtitle: 'Bot Token ou Webhook' },
      { title: 'No celular', subtitle: 'Abas para toque' },
      { title: 'Parte do Petto', subtitle: 'O Embed Builder agora é um produto do Petto' },
    ],
    welcome: {
      desc: 'Crie mensagens com componentes V2 do Discord de forma visual: containers, botões, galerias e mais, sem código. Quatro passos e pronto.',
      author: 'Autor', version: 'Versão',
      news: 'Novidades', newsItems: ['Components V2 para o dashboard do Petto', 'Editar uma mensagem V2 limpa a anterior', 'Avisos mais claros ao enviar e editar'],
    },
    step1: {
      desc: 'Aqui você monta a estrutura. Toque num bloco para adicioná-lo.',
      items: [
        ['Container', 'O bloco principal. Pode ter uma cor de destaque ao lado.'],
        ['Action Row', 'Uma linha de botões ou um select. Máx. 5 botões ou 1 select.'],
        ['Texto', 'Texto com markdown do Discord (# título, **negrito**, emojis).'],
        ['Section', 'Texto com uma miniatura ou botão à direita.'],
        ['Gallery', 'Uma grade de até 10 imagens.'],
        ['Divider', 'Um separador com espaçamento configurável.'],
      ],
      tip: 'Use o "+" ao lado de um Container para colocar elementos dentro dele.',
      mobile: 'Aba Estrutura',
    },
    step2: {
      desc: 'Toque em qualquer elemento e edite aqui. No celular você vai para esta aba automaticamente.',
      items: [
        ['Markdown', '# Título, **negrito**, *itálico*, __sublinhado__, ~~tachado~~, `código`, ||spoiler||.'],
        ['Emojis', ':fogo: :coração: :sino: - mais de 100 atalhos incluídos.'],
        ['Emojis personalizados', '<:nome:id> ou <a:nome:id> para os animados.'],
        ['Menções', '@usuário, @cargo, @everyone - aparecem como chips.'],
        ['Botões', 'Precisam de um Custom ID (exceto os do tipo Link).'],
        ['Select menus', 'De texto, usuários, cargos, menções ou canais.'],
      ],
      mobile: 'Aba Propriedades',
    },
    step3: {
      desc: 'Assim sua mensagem vai aparecer no Discord, em tempo real.',
      items: [
        ['Toque para escolher', 'Toque em qualquer parte do preview para selecioná-la.'],
        ['Moldura do bot', 'O avatar e o nome do bot carregam sozinhos com o token.'],
        ['Markdown ao vivo', 'Títulos, negrito e emojis aparecem na hora.'],
        ['Contorno azul', 'Marca o componente selecionado.'],
      ],
      tip: 'Tudo é salvo na URL: copie o link para compartilhar seu design.',
      mobile: 'Aba Pré-visualização',
    },
    step4: {
      desc: 'Escolha como enviar e aperte o botão verde.',
      items: [
        ['Bot Token', 'Token do bot + Channel ID. O bot publica no canal.'],
        ['Webhook', 'Só a URL do webhook. Não precisa de bot.'],
        ['Pings ON/OFF', 'Controla se as menções geram notificações.'],
        ['Exportar JSON', 'Baixe o JSON para usar com a API do Discord.'],
        ['Enviar', 'Os componentes são validados antes de enviar.'],
      ],
      tip: 'Action Rows não podem misturar botões e selects. Avisamos antes de enviar.',
      mobile: 'Botão verde Enviar, no topo à direita',
    },
    phone: {
      desc: 'Em telas pequenas os painéis viram abas embaixo, uma coisa de cada vez.',
      tabs: [
        ['Estrutura', 'Adicione e organize componentes.'],
        ['Pré-visualização', 'Veja como fica.'],
        ['Propriedades', 'Abre sozinha ao tocar num componente.'],
      ],
      tip: 'No Embed normal as abas são Ajustes, Mensagens e Pré-visualização. Um ponto vermelho avisa quando faltam credenciais.',
    },
    petto: {
      desc: 'O Embed Builder agora é um produto do Petto, o bot de Discord que reúne tudo o que seu servidor precisa em um só lugar.',
      tagline: 'Um bot, não oito abas de administração abertas.',
      items: [
        ['Moderação', 'Casos pesquisáveis com expiração automática.'],
        ['Tickets e sorteios', 'Tickets com transcrições e sorteios com multiplicadores por cargo.'],
        ['Níveis e comandos', 'Níveis configuráveis, cargos por reação e comandos personalizados.'],
      ],
      cta: 'Visitar petto.sbs',
      legal: 'O Embed Builder segue os Termos de serviço e a Política de privacidade do Petto, publicados pela Equipe Petto. Seu token, seus webhooks e seus modelos ficam salvos só no seu navegador.',
      terms: ['Termos de serviço', 'https://petto.sbs/pt-br/terms'],
      privacy: ['Política de privacidade', 'https://petto.sbs/pt-br/privacy'],
    },
    tip: 'Dica', warn: 'Atenção', of: 'de',
    prev: 'Voltar', next: 'Próximo', start: 'Começar', done: 'Concluir', skip: 'Pular',
  },
};

/** Small schematic of the app: the panel you should look at is highlighted. */
function PanelMap({ focus, c }: { focus: Focus; c: LangContent['map'] }) {
  const cls = (f: Focus) => `map-block${focus === f ? ' map-focus' : ''}`;
  return (
    <div className="panel-map" aria-hidden="true">
      <div className="map-header">
        <span className="map-dots"><i /><i /><i /></span>
        <span className="spacer" />
        <span className={`map-send${focus === 'send' ? ' map-focus' : ''}`}>{c.send}</span>
      </div>
      <div className="map-body">
        <div className={cls('left')}><small>{c.left}</small></div>
        <div className={cls('center')} style={{ flex: 1.4 }}><small>{c.center}</small></div>
        <div className={cls('right')}><small>{c.right}</small></div>
      </div>
      <div className="map-here">{c.here}: {focus === 'send' ? c.send : c[focus]}</div>
    </div>
  );
}

function ItemCards({ items }: { items: Item[] }) {
  return (
    <div className="tour-items">
      {items.map(([title, desc], i) => (
        <div key={title} className="tour-item" style={{ animationDelay: `${i * 55}ms` }}>
          <strong>{title}</strong>
          <em>{desc}</em>
        </div>
      ))}
    </div>
  );
}

export default function WelcomeModal({ onClose }: Props) {
  const { lang } = useT();
  const c = CONTENT[lang] ?? CONTENT.es;
  const [page, setPage] = useState(0);
  const total = c.pages.length;
  const isLast = page === total - 1;
  const isFirst = page === 0;
  const info = c.pages[page];

  const close = () => {
    try { localStorage.setItem(SEEN_KEY, VERSION); } catch { /* ignore */ }
    onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setPage(p => Math.min(p + 1, total - 1));
      else if (e.key === 'ArrowLeft') setPage(p => Math.max(p - 1, 0));
      else if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [total]);

  const step = (def: StepDef, focus: Focus, warn = false) => (
    <div className="tutorial-step tour-page" key={focus}>
      <PanelMap focus={focus} c={c.map} />
      <div className="tour-desc">{def.desc}</div>
      <div className="tour-mobile-hint">{def.mobile}</div>
      <ItemCards items={def.items} />
      {def.tip && <div className={`tour-tip${warn ? ' tour-tip-warn' : ''}`}><b>{warn ? c.warn : c.tip}</b> {def.tip}</div>}
    </div>
  );

  const body = [
    <div className="tutorial-step tour-page" key="welcome">
      <p className="tour-lead">{c.welcome.desc}</p>
      <div className="tour-meta">
        <span>{c.welcome.author} <b>Liam</b></span>
        <span>{c.welcome.version} <b>{VERSION}</b></span>
      </div>
      <div className="tour-news">
        <div className="tour-news-title">{c.welcome.news}</div>
        {c.welcome.newsItems.map((n, i) => <div key={n} className="tour-news-item" style={{ animationDelay: `${i * 80}ms` }}>{n}</div>)}
      </div>
    </div>,
    step(c.step1, 'left'),
    step(c.step2, 'right'),
    step(c.step3, 'center'),
    step(c.step4, 'send', true),
    <div className="tutorial-step tour-page" key="phone">
      <div className="tour-desc">{c.phone.desc}</div>
      <div className="tour-phone" aria-hidden="true">
        <div className="tour-phone-screen" />
        <div className="tour-phone-tabs">
          {c.phone.tabs.map(([n], i) => <span key={n} className={i === 0 ? 'on' : ''}>{n}</span>)}
        </div>
      </div>
      <ItemCards items={c.phone.tabs} />
      <div className="tour-tip"><b>{c.tip}</b> {c.phone.tip}</div>
    </div>,
    <div className="tutorial-step tour-page" key="petto">
      <p className="tour-lead">{c.petto.desc}</p>
      <div className="tour-quote">{c.petto.tagline}</div>
      <ItemCards items={c.petto.items} />
      <a className="btn-primary tour-link" href={PETTO_URL} target="_blank" rel="noopener noreferrer">{c.petto.cta}</a>
      <p className="tour-legal">{c.petto.legal}</p>
      <div className="tour-legal-links">
        <a href={c.petto.terms[1]} target="_blank" rel="noopener noreferrer">{c.petto.terms[0]}</a>
        <a href={c.petto.privacy[1]} target="_blank" rel="noopener noreferrer">{c.petto.privacy[0]}</a>
      </div>
    </div>,
  ];

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) close(); }}>
      <div className="modal tour-modal">
        <div className="modal-header tour-header">
          <div className="modal-header-text">
            <span className="tour-eyebrow">{page + 1} {c.of} {total}</span>
            <h2>{info.title}</h2>
            <p>{info.subtitle}</p>
          </div>
          <button className="modal-close" onClick={close} aria-label={c.skip}>✕</button>
        </div>
        <div className="tour-progress"><div style={{ width: `${((page + 1) / total) * 100}%` }} /></div>
        <div className="modal-body">{body[page]}</div>
        <div className="modal-footer">
          <div className="modal-page-dots">
            {c.pages.map((p, i) => (
              <button key={i} className={`modal-page-dot ${i === page ? 'active' : ''} ${i < page ? 'done' : ''}`}
                onClick={() => setPage(i)} title={p.title} aria-label={p.title} />
            ))}
          </div>
          {isFirst
            ? <button className="btn-secondary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={close}>{c.skip}</button>
            : <button className="btn-secondary" style={{ fontSize: 12, padding: '6px 14px' }} onClick={() => setPage(p => p - 1)}>{c.prev}</button>}
          {isLast
            ? <button className="btn-primary" style={{ fontSize: 12, padding: '6px 16px' }} onClick={close}>{c.done}</button>
            : <button className="btn-primary" style={{ fontSize: 12, padding: '6px 16px' }} onClick={() => setPage(p => p + 1)}>{isFirst ? c.start : c.next}</button>}
        </div>
      </div>
    </div>
  );
}
