export type LpLang = 'en' | 'es' | 'pt';

export interface ShowcaseItem {
  id: string;
  icon: string;
  title: Record<LpLang, string>;
  sub: Record<LpLang, string>;
  desc: Record<LpLang, string>;
  img: string;
  href: string;
  docHref: string;
}

export const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'v2',
    icon: 'box',
    title: { en: 'Components V2', es: 'Components V2', pt: 'Components V2' },
    sub: { en: 'Containers, sections & tree', es: 'Contenedores, secciones y árbol', pt: 'Containers, seções e árvore' },
    desc: {
      en: 'Build modern Discord layouts with Containers, Sections, Galleries, Files, Collapsibles, and a branching visual tree with live preview.',
      es: 'Crea diseños modernos de Discord con Contenedores, Secciones, Galerías, Archivos, Colapsables y un árbol visual en vivo.',
      pt: 'Crie layouts modernos do Discord com Containers, Seções, Galerias, Arquivos, Colapsáveis e árvore visual ao vivo.',
    },
    img: '/assets/docs/components-v2.png',
    href: '/app/editor#components',
    docHref: '/docs#components-v2',
  },
  {
    id: 'studio',
    icon: 'layers',
    title: { en: 'Photo Studio', es: 'Photo Studio', pt: 'Photo Studio' },
    sub: { en: 'Multi-layer canvas editor', es: 'Editor multicapa tipo Photoshop', pt: 'Editor multicamadas' },
    desc: {
      en: 'Design welcome cards, avatars, and banners with layers, drag/resize/rotate handles, Undo/Redo, blend modes, filters, and 1x/2x export.',
      es: 'Diseña bienvenidas, avatares y banners con capas, mover/redimensionar/rotar, Undo/Redo, modos de fusión, filtros y export 1x/2x.',
      pt: 'Crie boas-vindas, avatares e banners com camadas, Undo/Redo, filtros, modos de mesclagem e exportação 1x/2x.',
    },
    img: '/assets/docs/studio-layers.png',
    href: '/app/editor#tools/studio',
    docHref: '/docs#tool-studio',
  },
  {
    id: 'profile',
    icon: 'user',
    title: { en: 'Animated Profile Kit', es: 'Profile Kit Animado', pt: 'Profile Kit Animado' },
    sub: { en: 'Matching avatar ring & banner', es: 'Anillo de avatar y banner', pt: 'Anel do avatar e banner' },
    desc: {
      en: 'Pick from 16 live animated presets, 8 particle effects, and seamless avatar rings, then export your entire kit as real GIFs or PNGs in a ZIP.',
      es: 'Elige entre 16 presets animados en vivo, 8 partículas y anillos sin saltos, y exporta todo en un ZIP de GIFs o PNGs reales.',
      pt: 'Escolha entre 16 presets animados, 8 partículas e anéis contínuos, exportando tudo em ZIP GIF ou PNG.',
    },
    img: '/assets/docs/profile-kit.png',
    href: '/app/editor#tools/profile-kit',
    docHref: '/docs#tool-profile-kit',
  },
  {
    id: 'server',
    icon: 'globe',
    title: { en: 'Server Kit', es: 'Server Kit', pt: 'Server Kit' },
    sub: { en: 'Icon & 960x540 splash banner', es: 'Icono y banner 960x540', pt: 'Ícone e banner 960x540' },
    desc: {
      en: 'Create animated 512px server icons and matching 960x540 invite splash banners with custom rings, overlays, and draggable text.',
      es: 'Crea iconos animados de 512px y banners de invitación 960x540 combinados con anillos, overlays y texto movible.',
      pt: 'Crie ícones animados de 512px e banners de convite 960x540 combinados com anéis, overlays e texto.',
    },
    img: '/assets/docs/server-kit.png',
    href: '/app/editor#tools/server-kit',
    docHref: '/docs#tool-server-splitter',
  },
  {
    id: 'splitter',
    icon: 'grid',
    title: { en: 'Emoji Grid Splitter', es: 'Emoji Grid Splitter', pt: 'Emoji Grid Splitter' },
    sub: { en: 'Pan, zoom, filters & ZIP', es: 'Zoom, filtros y corte en ZIP', pt: 'Zoom, filtros e corte ZIP' },
    desc: {
      en: 'Slice any image into custom 2x2, 3x3, or strip emoji grids with live filters, tile rounding, Discord chat preview, and one-click ZIP export.',
      es: 'Corta cualquier imagen en cuadrículas 2x2, 3x3 o tiras con filtros en vivo, bordes redondeados, vista en chat y ZIP.',
      pt: 'Corte qualquer imagem em grades 2x2, 3x3 ou tiras com filtros ao vivo, cantos arredondados e ZIP.',
    },
    img: '/assets/docs/emoji-splitter.png',
    href: '/app/editor#tools/emoji-splitter',
    docHref: '/docs#tool-server-splitter',
  },
  {
    id: 'canvas',
    icon: 'settings',
    title: { en: 'Soft 3D Controls & Canvas', es: 'Controles 3D suaves', pt: 'Controles 3D suaves' },
    sub: { en: 'Built for comfort & clarity', es: 'Cómodo y claro en todo modo', pt: 'Conforto e clareza' },
    desc: {
      en: 'Every editor features cohesive soft-3D ring toggles preserving its own accent color, size presets, rule-of-thirds grids, and smooth animations.',
      es: 'Cada editor incluye interruptores dona 3D suaves respetando su color, plantillas de tamaño, cuadrícula y animaciones fluidas.',
      pt: 'Cada editor traz switches 3D estilo rosquinha preservando sua cor, tamanhos prontos, grade e animações suaves.',
    },
    img: '/assets/docs/studio-canvas.png',
    href: '/app/editor#tools/studio',
    docHref: '/docs#getting-started',
  },
];

export const LANDING_TOOLS = [
  { id: 'icon-maker', icon: 'picture', title: 'Role Icon & Emoji Maker', desc: { en: '553 curated icons, official color brands, Twemoji, and 7-role sets.', es: '553 iconos curados, marcas a color, Twemoji y sets de 7 roles.', pt: '553 ícones, marcas coloridas, Twemoji e sets de 7 cargos.' } },
  { id: 'badges', icon: 'star', title: 'Animated Badge Maker', desc: { en: '16 presets, 12 shapes, smooth loops, and sliced GIF/PNG ZIP.', es: '16 presets, 12 formas, bucles suaves y ZIP GIF/PNG.', pt: '16 presets, 12 formas, loops suaves e ZIP GIF/PNG.' } },
  { id: 'profile-kit', icon: 'user', title: 'Animated Profile Kit', desc: { en: 'Matching animated avatar rings, banners, and 8 particle styles.', es: 'Anillos animados, banners y 8 estilos de partículas.', pt: 'Anéis animados, banners e 8 partículas.' } },
  { id: 'studio', icon: 'layers', title: 'Discoder Photo Studio', desc: { en: 'Multi-layer editor with Undo/Redo, filters, masks, and JSON.', es: 'Editor multicapa con Undo/Redo, filtros, máscaras y JSON.', pt: 'Editor multicamadas com Undo/Redo, filtros e JSON.' } },
  { id: 'server-kit', icon: 'globe', title: 'Server Kit', desc: { en: 'Animated 512px server icon + 960x540 invite splash banner.', es: 'Icono animado 512px + banner de invitación 960x540.', pt: 'Ícone animado 512px + banner 960x540.' } },
  { id: 'emoji-splitter', icon: 'grid', title: 'Emoji Grid Splitter', desc: { en: 'Slice any image into custom emoji grids with chat preview.', es: 'Corta imágenes en cuadrículas de emojis con vista en chat.', pt: 'Corte imagens em grades de emojis com preview.' } },
  { id: 'colored-text', icon: 'pencil', title: 'ANSI Colored Text', desc: { en: 'Live-colored Discord ANSI code blocks with safe ESC copy.', es: 'Bloques ANSI coloreados en vivo con copia segura ESC.', pt: 'Blocos ANSI coloridos ao vivo com cópia segura.' } },
  { id: 'embed-links', icon: 'link', title: 'Embed Links', desc: { en: 'Stateless OpenGraph preview URLs and raw HTML meta tags.', es: 'Links con preview OpenGraph y meta etiquetas HTML.', pt: 'Links com preview OpenGraph e meta tags HTML.' } },
  { id: 'webhook-info', icon: 'search', title: 'Webhook Info', desc: { en: 'Inspect any webhook avatar, name, channel ID, and guild ID.', es: 'Inspecciona avatar, nombre, canal e ID de un webhook.', pt: 'Inspecione avatar, nome, canal e servidor do webhook.' } },
  { id: 'timestamps', icon: 'clock', title: 'Timestamp Generator', desc: { en: 'Dynamic Discord <t:...> timestamps with timezone search.', es: 'Timestamps dinámicos <t:...> con buscador de zona horaria.', pt: 'Timestamps dinâmicos <t:...> com busca de fuso.' } },
  { id: 'snowflake', icon: 'bolt', title: 'Snowflake Decoder', desc: { en: 'Decode Discord IDs into date, worker, process, and binary.', es: 'Decodifica IDs en fecha, worker, process y binario.', pt: 'Decodifique IDs em data, worker, process e binário.' } },
];

export const LANDING_FAQ: Record<LpLang, Array<{ q: string; a: string }>> = {
  en: [
    { q: 'Is Discoder completely free?', a: 'Yes. Discoder is 100% free and open source under the MIT License, with no paywalls, no login, and no hidden fees.' },
    { q: 'Do I need a bot or a webhook?', a: 'A webhook works in seconds for embeds, text, galleries, files, and link buttons. Use a Bot Token (or Petto) when you need replies, interactive buttons, or select menus.' },
    { q: 'Where are my tokens and webhooks stored?', a: 'Strictly in your browser localStorage. Our stateless /api/ endpoints forward your request to Discord and store nothing.' },
    { q: 'Does it support Components V2?', a: 'Yes. Build with Containers, Sections, Thumbnails, Media Galleries, Separators, Files, Collapsibles, Overflow Menus, and Action Rows.' },
    { q: 'Can I customize the webhook name and avatar?', a: 'Yes. Override username and avatar URL per message, save favorite webhooks locally, and preview with authentic Discord bot icons.' },
    { q: 'How does Petto integration work?', a: 'Click Petto in the sidebar to send your message in the URL fragment (#import=p1./p2.) directly to petto.sbs/dash/import for roles and automation.' },
    { q: 'What languages are supported?', a: 'Discoder, its creative tools, and all 21 documentation pages are available in English, Spanish, and Portuguese.' },
    { q: 'Can I self-host Discoder?', a: 'Yes. Clone github.com/PettoBot/discoder, run npm install && npm run build with Node 22.12+, or connect directly to Cloudflare Pages.' },
  ],
  es: [
    { q: '¿Discoder es totalmente gratis?', a: 'Sí. Discoder es 100% gratuito y open source bajo licencia MIT, sin pagos, sin registro y sin límites ocultos.' },
    { q: '¿Necesito un bot o un webhook?', a: 'Un webhook sirve al instante para embeds, texto, galerías, archivos y botones Link. Usa Bot Token (o Petto) para respuestas, botones interactivos o select menus.' },
    { q: '¿Dónde se guardan mis tokens y webhooks?', a: 'Únicamente en el localStorage de tu navegador. Las rutas /api/ solo reenvían la petición a Discord y no almacenan nada.' },
    { q: '¿Soporta Components V2?', a: 'Sí. Incluye Container, Section, Thumbnail, Media Gallery, Separator, File, Collapsible, Overflow Menu y Action Rows.' },
    { q: '¿Puedo cambiar el nombre y avatar del webhook?', a: 'Sí. Personaliza usuario y avatar por mensaje, guarda favoritos localmente y previsualiza con iconos oficiales de Discord.' },
    { q: '¿Cómo funciona la integración con Petto?', a: 'Pulsa Petto en el sidebar para enviar tu mensaje en el fragmento de la URL (#import=p1./p2.) directo a petto.sbs/dash/import.' },
    { q: '¿Qué idiomas están disponibles?', a: 'Discoder, sus herramientas y las 21 páginas de documentación están completas en inglés, español y portugués.' },
    { q: '¿Puedo alojarlo por mi cuenta?', a: 'Sí. Clona github.com/PettoBot/discoder, ejecuta npm install && npm run build con Node 22.12+ o conéctalo a Cloudflare Pages.' },
  ],
  pt: [
    { q: 'O Discoder é totalmente gratuito?', a: 'Sim. O Discoder é 100% gratuito e open source sob licença MIT, sem login e sem cobranças escondidas.' },
    { q: 'Preciso de um bot ou webhook?', a: 'Um webhook funciona na hora para embeds, texto, galerias, arquivos e botões Link. Use Bot Token (ou Petto) para respostas e menus interativos.' },
    { q: 'Onde ficam salvos meus tokens e webhooks?', a: 'Apenas no localStorage do seu navegador. As rotas /api/ apenas encaminham ao Discord sem salvar nada.' },
    { q: 'Suporta Components V2?', a: 'Sim. Inclui Container, Section, Thumbnail, Media Gallery, Separator, File, Collapsible, Overflow Menu e Action Rows.' },
    { q: 'Posso mudar o nome e avatar do webhook?', a: 'Sim. Personalize nome e avatar por mensagem e salve webhooks favoritos localmente.' },
    { q: 'Como funciona a integração com o Petto?', a: 'Clique em Petto na barra lateral para enviar no fragmento da URL (#import=p1./p2.) direto para petto.sbs/dash/import.' },
    { q: 'Quais idiomas são suportados?', a: 'O Discoder e todas as 21 páginas de documentação estão disponíveis em inglês, espanhol e português.' },
    { q: 'Posso hospedar por conta própria?', a: 'Sim. Clone github.com/PettoBot/discoder, rode npm install && npm run build com Node 22.12+ ou use Cloudflare Pages.' },
  ],
};
