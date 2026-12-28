import React, { useEffect, useRef, useState } from 'react';
import { Fi } from './Icons';
import { useT } from '../lib/i18n';

interface Props { onClose: () => void }

type FeatureItem = { icon: string; title: string; desc: string };
type Entry = { version: string; date: string; changes: [string, string][] };

const LATEST_COPY: Record<string, {
  title: string;
  date: string;
  subtitle: string;
  eyebrow: string;
  historyBtn: string;
  backBtn: string;
  closeBtn: string;
  historyTitle: string;
  historySub: string;
  features: FeatureItem[];
}> = {
  en: {
    title: 'Discoder v2.1.1',
    date: '2026-12-27',
    subtitle: 'Maintenance & polish release: security hardening, smart docs search, custom dialogs, and mobile fixes.',
    eyebrow: 'What changed',
    historyBtn: 'Full changelog',
    backBtn: 'Back',
    closeBtn: 'Got it',
    historyTitle: 'Complete changelog',
    historySub: 'Every update from v1.0.0 through Discoder v2.1.1.',
    features: [
      {
        icon: 'shield',
        title: 'API hardening & Petto emoji fix',
        desc: 'Strict webhook URL and Snowflake validation across all routes, optional allowed_mentions for embeds, and preserved custom emoji IDs when exporting to Petto.',
      },
      {
        icon: 'search',
        title: 'Smart /docs search',
        desc: 'Weighted, accent-insensitive search across all content with section jumps, highlighted snippets, typo tolerance, and zero card overflow.',
      },
      {
        icon: 'check-circle',
        title: 'Non-invasive toasts & custom confirms',
        desc: 'Compact deduplicated toasts pinned to the top on mobile, plus a styled global confirmation modal replacing native browser dialogs.',
      },
      {
        icon: 'layers',
        title: 'Mobile & tree polish',
        desc: 'Balanced 2x2 mobile footer with aligned 20px margins, continuous rounded Component Tree connectors with anchor pips, and 703 KB trimmed assets.',
      },
    ],
  },
  es: {
    title: 'Discoder v2.1.1',
    date: '2026-12-27',
    subtitle: 'Actualización de pulido y seguridad: APIs blindadas, búsqueda inteligente en /docs, modales propios y mejoras móviles.',
    eyebrow: 'Novedades',
    historyBtn: 'Changelog completo',
    backBtn: 'Volver',
    closeBtn: 'Entendido',
    historyTitle: 'Changelog completo',
    historySub: 'Todas las actualizaciones desde v1.0.0 hasta Discoder v2.1.1.',
    features: [
      {
        icon: 'shield',
        title: 'APIs blindadas y fix de emojis Petto',
        desc: 'Validación estricta de webhooks y Snowflakes en todas las rutas, allowed_mentions opcional en embeds y conservación de emoji.id al exportar a Petto.',
      },
      {
        icon: 'search',
        title: 'Búsqueda inteligente en /docs',
        desc: 'Búsqueda ponderada sin tildes en todo el contenido con extractos resaltados, salto a sección, tolerancia a typos y cero desbordes.',
      },
      {
        icon: 'check-circle',
        title: 'Toasts compactos y confirmaciones propias',
        desc: 'Toasts deduplicados arriba en móvil sin tapar controles, más modal de confirmación global en lugar de popups nativos del navegador.',
      },
      {
        icon: 'layers',
        title: 'Pulido móvil y del árbol',
        desc: 'Footer 2x2 equilibrado con márgenes de 20px, líneas continuas redondeadas con puntos conectores en el árbol y 703 KB menos en assets.',
      },
    ],
  },
  pt: {
    title: 'Discoder v2.1.1',
    date: '2026-12-27',
    subtitle: 'Atualização de segurança e polimento: APIs reforçadas, busca inteligente na /docs, modais próprios e melhorias mobile.',
    eyebrow: 'Novidades',
    historyBtn: 'Changelog completo',
    backBtn: 'Voltar',
    closeBtn: 'Entendi',
    historyTitle: 'Changelog completo',
    historySub: 'Todas as atualizações da v1.0.0 até a Discoder v2.1.1.',
    features: [
      {
        icon: 'shield',
        title: 'APIs reforçadas e fix de emojis Petto',
        desc: 'Validação estrita de webhooks e Snowflakes, allowed_mentions opcional em embeds e preservação de emoji.id ao exportar para o Petto.',
      },
      {
        icon: 'search',
        title: 'Busca inteligente em /docs',
        desc: 'Busca ponderada sem acentos em todo o conteúdo com trechos destacados, salto para seção e zero overflow.',
      },
      {
        icon: 'check-circle',
        title: 'Toasts compactos e confirmações próprias',
        desc: 'Toasts deduplicados no topo no celular e modal de confirmação global no lugar dos diálogos nativos do navegador.',
      },
      {
        icon: 'layers',
        title: 'Polimento mobile e da árvore',
        desc: 'Rodapé 2x2 equilibrado com margens de 20px, conectores contínuos arredondados na árvore e 703 KB a menos em assets.',
      },
    ],
  },
};

const CL: Record<string, Entry[]> = {
  es: [
    {
      version: '2.1.1', date: '2026-12-27',
      changes: [
        ['Seguridad y APIs', 'Validación estricta de URLs de webhook (sin doble ? con thread_id) y Snowflakes en todas las rutas, soporte opcional de allowed_mentions en Embed Builder y User-Agent actualizado a Discoder.'],
        ['Fix de emojis en Petto', 'stripIds() en petto.ts conserva emoji.id y default_values[].id al exportar mensajes con emojis personalizados.'],
        ['Búsqueda inteligente en /docs', 'Puntaje ponderado sin tildes en todo el contenido, extractos resaltados, salto a sección, filtro de ruido de dominio y ajuste limpio sin desbordes.'],
        ['Toasts y confirmaciones propias', 'Toasts deduplicados y compactos arriba en móvil, y reemplazo de todos los window.confirm() nativos por un modal global con soporte de teclado.'],
        ['Pulido móvil y árbol', 'Scroll del árbol en móvil, sin destello azul táctil, conectores continuos con esquinas redondeadas y puntos de anclaje, footer 2x2 equilibrado con márgenes de 20px y 703 KB menos en assets.'],
        ['TypeScript limpio', 'Cero errores en tsc --noEmit (AutoTextarea, DocsPage y declaraciones de gifenc).'],
      ],
    },
    {
      version: '2.1.0', date: '2026-12-27',
      changes: [
        ['Página de inicio (/)', 'Nueva landing page estilo message.style con sandbox interactivo en vivo, galería de capturas reales, grid de las 11 herramientas, FAQ, sección open-source y footer legal completo (EN/ES/PT).'],
        ['Documentación completa (/docs)', 'Portal de documentación de 21 páginas en 3 columnas (estilo Docusaurus) traducidas al 100% en EN/ES/PT con capturas reales con zoom, buscador Ctrl+K, guías paso a paso, tablas, FAQ, Prev/Next e índice lateral.'],
        ['Rebrand a Discoder', 'Nuevo nombre Discoder en toda la app, gato ámbar 3D como icono principal, gato 2D blanco para el sidebar colapsado y nuevo og.png.'],
        ['Dominio discoder.petto.sbs', 'SEO compartido con canonical, Open Graph, Twitter Card, JSON-LD WebApplication, robots.txt y sitemap.xml.'],
        ['URL unificada /app/editor', 'Navegación instantánea sin recarga entre #components, #embed, #tools y #tools/<herramienta>. Las rutas viejas /embed, /tools y #welcome-card redirigen solas.'],
        ['Interruptores dona 3D suaves', 'Nuevo diseño global de switch tipo dona respetando el color de cada editor, aplicado en builders, sidebar, Embed Links y todas las utilidades.'],
        ['Diseño 3D nuboso', 'Profundidad suave en logo, botones, tarjetas, pestañas, campos de texto, nodos del árbol y perillas de sliders.'],
        ['Hash #studio', 'Discoder Photo Studio ahora usa #tools/studio en lugar de #welcome-card.'],
      ],
    },
    {
      version: '2.0.0', date: '2026-12-27',
      changes: [
        ['Discoder Photo Studio', 'Editor multicapa tipo Photoshop (#tools/studio) con capas, arrastrar/redimensionar/rotar, Undo/Redo real, modos de fusión, filtros, sombras, máscaras, cuadrícula, proyectos JSON y export PNG/JPEG/WebP 1×/2×.'],
        ['553 iconos curados a color', 'Biblioteca propia con vectores Phosphor, 81 logos oficiales de marcas a color y 140 Twemoji de Discord con búsqueda y categorías.'],
        ['Icon Maker & Role Set', '15 formas, recorte cutout, contorno, fondo con imagen y sets de 7 roles en una fila con preview real en lista de miembros y export ZIP.'],
        ['Animated Badge Maker', '16 presets, 12 formas, animaciones suaves (Flow, Shine, Typing, Disco, Scroll, Snow) y export en piezas GIF/PNG animadas en ZIP.'],
        ['Animated Profile Kit', '16 presets con mini-banners en vivo, 8 partículas, anillos sin saltos (Dashes, Bars, Comet, Spin, Shine) y export GIF/PNG en ZIP.'],
        ['Server Kit & Emoji Splitter', 'Icono animado de servidor + banner de invitación 960×540 totalmente personalizables, y cortador de imágenes en cuadrículas con preview en chat.'],
        ['Utilidades extra', 'Editor ANSI con texto coloreado en vivo y copia robusta, Timestamp Generator (10 formatos), Snowflake Decoder, Webhook Info y Embed Links.'],
        ['Sidebar, Components V2 y tutorial', 'Sidebar colapsable, bloques File, Collapsible y Overflow Menu, árbol en ramificación real, drag & drop local, emojis <:name:id>, errores claros y tour guiado por pasos.'],
      ],
    },
    {
      version: '1.6.0', date: '2026-10-29',
      changes: [
        ['Componentes V2 al dashboard', 'El botón Petto también envía mensajes de Componentes V2 y los mensajes V2 del dashboard se abren con #import=código.'],
        ['Editar un mensaje V2', 'Al convertir un mensaje a Componentes V2 se borran su texto y embeds anteriores, que Discord no deja combinar.'],
        ['Avisos más claros', 'El builder clásico avisa cuando el mensaje a editar usa Componentes V2 y el aviso de webhook solo sale para controles que necesitan Bot Token.'],
      ],
    },
    {
      version: '1.5.0', date: '2026-09-30',
      changes: [
        ['Botón Petto', 'Envía el primer mensaje al dashboard de Petto con un código en el fragmento de la URL.'],
        ['Importar códigos de Petto', 'Importar acepta un código copiado del dashboard junto con el JSON normal.'],
      ],
    },
    {
      version: '1.4.0', date: '2026-09-30',
      changes: [
        ['Diseño móvil', 'Ambos builders se adaptan al celular con pestañas inferiores y modales como hoja desde abajo.'],
        ['Tutorial renovado', 'Nuevo tutorial con mapa de paneles resaltados, barra de progreso y atajos de teclado.'],
        ['Parte de Petto', 'Discoder ahora forma parte del ecosistema Petto (petto.sbs).'],
      ],
    },
    {
      version: '1.3.1', date: '2026-06-17',
      changes: [
        ['Responder mensaje', 'Campo REPLY TO en ambos builders para enviar respuestas de Discord.'],
        ['Export PNG real', 'Descarga directa de .png (2x) usando html2canvas.'],
        ['Preview del bot', 'En modo Bot Token carga el avatar y nombre del bot automáticamente.'],
      ],
    },
    {
      version: '1.3.0', date: '2026-06-15',
      changes: [
        ['Embed Builder', 'Builder dedicado para mensajes con embeds, botones de enlace y modo webhook/bot.'],
        ['Picker de menciones/tiempo/emojis', 'Inserta menciones, timestamps en 7 estilos y emojis con búsqueda.'],
        ['Historial, plantillas y diff', 'Guarda los últimos envíos, plantillas locales e importa JSON de Discord.'],
      ],
    },
    {
      version: '1.2.0', date: '2026-06-15',
      changes: [
        ['Multi-mensaje', 'Envía varios mensajes independientes en secuencia y expórtalos como array JSON.'],
        ['Límite de 4000 caracteres', 'Contador en vivo por nodo y por mensaje para evitar errores de Discord.'],
        ['Validaciones 50035', 'Comprueba URLs vacías en miniaturas/galerías y nodos vacíos antes de enviar.'],
      ],
    },
    {
      version: '1.1.1', date: '2026-06-15',
      changes: [
        ['Controles interactivos', 'Botones con hover y menús desplegables funcionales dentro del preview.'],
        ['Iconos vectoriales', 'Reemplazo de emojis decorativos de UI por iconos SVG/uicons limpios.'],
      ],
    },
    {
      version: '1.1.0', date: '2026-06-15',
      changes: [
        ['Webhook mejorado', 'Soporte completo de Components V2 con with_components=true en API v10.'],
        ['Hilos y edición', 'Envía a Thread ID, edita mensajes existentes y restaura sus componentes.'],
      ],
    },
    {
      version: '1.0.0', date: '2026-05-15',
      changes: [
        ['Lanzamiento inicial', 'Components V2, Bot Token, live preview, Export JSON y estado en URL.'],
      ],
    },
  ],
  en: [
    {
      version: '2.1.1', date: '2026-12-27',
      changes: [
        ['Security & API hardening', 'Strict webhook URL and Snowflake validation across all routes (no broken double ? with thread_id), optional allowed_mentions for classic embeds, and updated Discoder User-Agent.'],
        ['Petto emoji ID fix', 'stripIds() in petto.ts now preserves emoji.id and default_values[].id when exporting custom emojis to Petto.'],
        ['Smart /docs search', 'Weighted accent-insensitive search with highlighted snippets, section jumps, domain-noise filtering, typo tolerance, and zero overflow.'],
        ['Toasts & custom confirm modal', 'Compact deduplicated toasts positioned at the top on mobile, plus a global accessible modal replacing native window.confirm() dialogs.'],
        ['Mobile & tree polish', 'Scrollable mobile Component Tree, no blue tap highlight, continuous rounded tree connectors with anchor pips, balanced 2x2 mobile footer with 20px padding, and 703 KB unused SVGs removed.'],
        ['Clean TypeScript', 'Zero tsc --noEmit errors across AutoTextarea, DocsPage, and gifenc type declarations.'],
      ],
    },
    {
      version: '2.1.0', date: '2026-12-27',
      changes: [
        ['Landing homepage (/)', 'New landing page at / featuring a live interactive embed sandbox, real screenshot showcase, 11-tool grid, FAQ, open-source privacy banner, and complete legal footer (EN/ES/PT).'],
        ['Complete docs (/docs)', '3-column documentation portal with 21 structured pages fully translated into EN/ES/PT with zoomable app screenshots, Ctrl+K search, step-by-step guides, tables, troubleshooting FAQ, Prev/Next navigation, and sticky TOC.'],
        ['Rebrand to Discoder', 'Updated app name to Discoder everywhere with the new soft 3D amber cat mascot, crisp 2D white outline icon for the collapsed sidebar, and refreshed og.png.'],
        ['discoder.petto.sbs domain', 'Shared SEO head with canonical links, Open Graph, Twitter Cards, WebApplication JSON-LD, robots.txt, and sitemap.xml.'],
        ['Unified /app/editor routing', 'Zero-reload switching between #components, #embed, #tools, and #tools/<tool>. Legacy /embed, /tools, and #welcome-card URLs redirect cleanly.'],
        ['Soft 3D donut switches', 'Global ring-style toggle switches preserving each editor accent color across builders, sidebar, Embed Links, and every utility tool.'],
        ['Cloudy 3D UI polish', 'Soft pillowy depth on the logo badge, buttons, cards, tabs, inputs, tree items, and matching ring slider thumbs.'],
        ['#studio hash rename', 'Discoder Photo Studio now lives at #tools/studio instead of #welcome-card.'],
      ],
    },
    {
      version: '2.0.0', date: '2026-12-27',
      changes: [
        ['Discoder Photo Studio', 'Photoshop-style multi-layer editor (#tools/studio) with drag/resize/rotate, real Undo/Redo, blend modes, filters, shadows, masks, rule-of-thirds grid, JSON projects, and 1x/2x PNG/JPEG/WebP export.'],
        ['553 curated multi-color icons', 'Custom icon library combining Phosphor vectors, 81 full-color official brand logos, and 140 Discord Twemoji with search and category filters.'],
        ['Icon Maker & Role Set', '15 shapes, cutout mode, outlines, image backgrounds, and 7-role horizontal sets with live member-list preview and ZIP export.'],
        ['Animated Badge Maker', '16 presets, 12 shapes, seamless Flow, Shine, Typing, Disco, Scroll, and Snow animations with real GIF/PNG ZIP slicing.'],
        ['Animated Profile Kit', '16 live mini-banner presets, 8 particles, seamless avatar rings (Dashes, Bars, Comet, Spin, Shine), and GIF/PNG ZIP export.'],
        ['Server Kit & Emoji Splitter', 'Customizable animated server icon + 960x540 invite splash banner, plus image grid splitter with live chat preview.'],
        ['Extra utility tools', 'Live-colored ANSI text editor with robust ESC copy, Timestamp Generator (10 formats), Snowflake Decoder, Webhook Info, and Embed Links.'],
        ['Sidebar, V2 blocks & tour', 'Collapsible sidebar, File, Collapsible, and Overflow Menu blocks, branching component tree, local drag-and-drop uploads, custom emoji hints, and spotlight tour.'],
      ],
    },
    {
      version: '1.6.0', date: '2026-10-29',
      changes: [
        ['Components V2 to the dashboard', 'The Petto button sends Components V2 messages and dashboard V2 messages open with #import=code.'],
        ['Editing a V2 message', 'Editing a message into Components V2 clears its old text and embeds, which Discord does not allow together.'],
        ['Clearer notices', 'Classic builder detects V2 messages on edit and webhook warnings appear only for interactive controls.'],
      ],
    },
    {
      version: '1.5.0', date: '2026-09-30',
      changes: [
        ['Petto button', 'Send the first message to the Petto dashboard using a share code in the URL fragment.'],
        ['Import Petto codes', 'Import accepts a dashboard code alongside standard Discord JSON.'],
      ],
    },
    {
      version: '1.4.0', date: '2026-09-30',
      changes: [
        ['Mobile layout', 'Bottom tabs, sheet modals, and larger touch targets across both builders.'],
        ['Refreshed tutorial', 'Highlighted panel map, progress bar, and keyboard shortcuts.'],
        ['Part of Petto', 'Discoder is part of the Petto ecosystem (petto.sbs).'],
      ],
    },
    {
      version: '1.3.1', date: '2026-06-17',
      changes: [
        ['Reply to message', 'REPLY TO field in both builders to send Discord replies.'],
        ['Real PNG export', 'Direct 2x .png download using html2canvas.'],
        ['Bot preview', 'Auto-loads the bot avatar and username in Bot Token mode.'],
      ],
    },
    {
      version: '1.3.0', date: '2026-06-15',
      changes: [
        ['Embed Builder', 'Dedicated builder for classic embeds, link buttons, and webhook/bot modes.'],
        ['Mention/Time/Emoji picker', 'Insert mentions, 7 timestamp styles, and searchable emojis.'],
        ['History, templates & diff', 'Save recent sends, local templates, and import Discord JSON.'],
      ],
    },
    {
      version: '1.2.0', date: '2026-06-15',
      changes: [
        ['Multi-message', 'Send multiple independent messages in sequence and export as a JSON array.'],
        ['4000-character limit', 'Live character counter per node and per message to prevent Discord errors.'],
        ['50035 validations', 'Checks empty thumbnail/gallery URLs and empty text nodes before sending.'],
      ],
    },
    {
      version: '1.1.1', date: '2026-06-15',
      changes: [
        ['Interactive controls', 'Hover effects on buttons and functional dropdown previews for select menus.'],
        ['Vector icons', 'Replaced decorative UI emojis with clean SVG/uicon icons.'],
      ],
    },
    {
      version: '1.1.0', date: '2026-06-15',
      changes: [
        ['Improved webhooks', 'Full Components V2 support using with_components=true on Discord API v10.'],
        ['Threads & editing', 'Send to Thread ID, edit existing messages, and restore components.'],
      ],
    },
    {
      version: '1.0.0', date: '2026-05-15',
      changes: [
        ['Initial release', 'Components V2, Bot Token, live preview, Export JSON, and URL state.'],
      ],
    },
  ],
  pt: [
    {
      version: '2.1.1', date: '2026-12-27',
      changes: [
        ['Segurança e APIs', 'Validação estrita de URLs de webhook (sem duplo ? com thread_id) e Snowflakes em todas as rotas, allowed_mentions opcional em embeds e User-Agent atualizado para Discoder.'],
        ['Fix de emojis no Petto', 'stripIds() em petto.ts agora preserva emoji.id e default_values[].id ao exportar emojis customizados.'],
        ['Busca inteligente em /docs', 'Busca ponderada sem acentos com trechos destacados, salto para seção, filtro de ruído de domínio e zero overflow.'],
        ['Toasts e confirmações próprias', 'Toasts compactos deduplicados no topo no celular e modal global no lugar de todos os window.confirm() nativos.'],
        ['Polimento mobile e da árvore', 'Árvore rolável no celular, sem flash azul ao tocar, conectores contínuos arredondados com pontos de ancoragem, rodapé 2x2 com margens de 20px e 703 KB a menos em assets.'],
        ['TypeScript limpo', 'Zero erros no tsc --noEmit (AutoTextarea, DocsPage e declarações do gifenc).'],
      ],
    },
    {
      version: '2.1.0', date: '2026-12-27',
      changes: [
        ['Página inicial (/)', 'Nova landing page em / com sandbox interativo ao vivo, galeria com capturas reais, grade das 11 ferramentas, FAQ, banner open-source e rodapé legal completo (EN/ES/PT).'],
        ['Documentação completa (/docs)', 'Portal em 3 colunas com 21 páginas estruturadas totalmente traduzidas em EN/ES/PT com capturas reais com zoom, busca Ctrl+K, guias passo a passo, tabelas, FAQ, Anterior/Próximo e índice lateral.'],
        ['Rebrand para Discoder', 'Nome atualizado para Discoder, novo gato âmbar 3D como ícone principal, ícone 2D branco na barra recolhida e novo og.png.'],
        ['Domínio discoder.petto.sbs', 'SEO compartilhado com canonical, Open Graph, Twitter Cards, JSON-LD WebApplication, robots.txt e sitemap.xml.'],
        ['URL unificada /app/editor', 'Troca instantânea entre #components, #embed, #tools e #tools/<ferramenta> sem recarregar a página.'],
        ['Switches 3D estilo rosquinha', 'Novo design global de switch preservando a cor de destaque de cada editor.'],
        ['Visual 3D suave', 'Profundidade macia no logo, botões, cards, abas, inputs, árvore e sliders.'],
        ['Hash #studio', 'Discoder Photo Studio agora usa #tools/studio em vez de #welcome-card.'],
      ],
    },
    {
      version: '2.0.0', date: '2026-12-27',
      changes: [
        ['Discoder Photo Studio', 'Editor multicamadas estilo Photoshop (#tools/studio) com arrastar/redimensionar/rotacionar, Undo/Redo real, filtros, sombras, máscaras, JSON e exportação PNG/JPEG/WebP 1x/2x.'],
        ['553 ícones curados', 'Biblioteca com vetores Phosphor, 81 marcas oficiais coloridas e 140 Twemoji do Discord com busca.'],
        ['Icon Maker & Role Set', '15 formas, modo cutout, contornos, fundo com imagem e sets de 7 cargos com preview real e ZIP.'],
        ['Animated Badge Maker', '16 presets, 12 formas, animações suaves e exportação em peças GIF/PNG animadas em ZIP.'],
        ['Animated Profile Kit', '16 presets com mini-banners ao vivo, 8 partículas, anéis suaves e exportação GIF/PNG em ZIP.'],
        ['Server Kit & Emoji Splitter', 'Ícone animado do servidor + banner 960x540 personalizáveis e cortador de imagens em grades.'],
        ['Utilitários extras', 'Editor ANSI colorido ao vivo, Timestamp Generator (10 formatos), Snowflake Decoder, Webhook Info e Embed Links.'],
        ['Sidebar, blocos V2 e tour', 'Barra lateral recolhível, File, Collapsible e Overflow Menu, árvore ramificada, upload local e tour guiado.'],
      ],
    },
    {
      version: '1.6.0', date: '2026-10-29',
      changes: [
        ['Components V2 para o dashboard', 'O botão Petto envia mensagens Components V2 e mensagens V2 do dashboard abrem com #import=código.'],
        ['Editar uma mensagem V2', 'Ao converter uma mensagem para Components V2, texto e embeds antigos são limpos.'],
        ['Avisos mais claros', 'O builder clássico avisa ao editar mensagens V2 e o aviso de webhook aparece só para controles interativos.'],
      ],
    },
    {
      version: '1.5.0', date: '2026-09-30',
      changes: [
        ['Botão Petto', 'Envie a primeira mensagem ao dashboard do Petto usando um código no hash da URL.'],
        ['Importar códigos do Petto', 'Importar aceita um código do dashboard junto com JSON normal.'],
      ],
    },
    {
      version: '1.4.0', date: '2026-09-30',
      changes: [
        ['Layout mobile', 'Abas inferiores, modais em folha e alvos maiores nos dois builders.'],
        ['Tutorial renovado', 'Mapa de painéis destacados, barra de progresso e atalhos.'],
        ['Parte do Petto', 'Discoder faz parte do ecossistema Petto (petto.sbs).'],
      ],
    },
    {
      version: '1.3.1', date: '2026-06-17',
      changes: [
        ['Responder mensagem', 'Campo REPLY TO nos dois builders para enviar respostas do Discord.'],
        ['Export PNG real', 'Download direto de .png (2x) com html2canvas.'],
        ['Preview do bot', 'Carrega automaticamente avatar e nome do bot no modo Bot Token.'],
      ],
    },
    {
      version: '1.3.0', date: '2026-06-15',
      changes: [
        ['Embed Builder', 'Builder dedicado para embeds, botões de link e modo webhook/bot.'],
        ['Seletor de menções/tempo/emojis', 'Insira menções, 7 estilos de timestamp e emojis com busca.'],
        ['Histórico, templates e diff', 'Salve envios recentes, templates locais e importe JSON do Discord.'],
      ],
    },
    {
      version: '1.2.0', date: '2026-06-15',
      changes: [
        ['Multi-mensagem', 'Envie várias mensagens em sequência e exporte como array JSON.'],
        ['Limite de 4000 caracteres', 'Contador ao vivo por bloco e por mensagem.'],
        ['Validações 50035', 'Verifica URLs vazias e blocos de texto vazios antes do envio.'],
      ],
    },
    {
      version: '1.1.1', date: '2026-06-15',
      changes: [
        ['Controles interativos', 'Efeito hover em botões e dropdowns funcionais no preview.'],
        ['Ícones vetoriais', 'Substituição de emojis decorativos por ícones SVG/uicons.'],
      ],
    },
    {
      version: '1.1.0', date: '2026-06-15',
      changes: [
        ['Webhook melhorado', 'Suporte completo a Components V2 com with_components=true na API v10.'],
        ['Threads e edição', 'Envie para Thread ID, edite mensagens e restaure componentes.'],
      ],
    },
    {
      version: '1.0.0', date: '2026-05-15',
      changes: [
        ['Lançamento inicial', 'Components V2, Bot Token, live preview, Export JSON e estado na URL.'],
      ],
    },
  ],
};

function ReleaseBadgeIcon() {
  return (
    <svg width="54" height="54" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.6 3.5a1 1 0 0 1 1.4.9v13.2a1 1 0 0 1-1.4.9l-7.2-3.2H7.5v3.2a1.5 1.5 0 0 1-3 0v-3.2H4a2 2 0 0 1-2-2v-4.6a2 2 0 0 1 2-2h7.4l7.2-3.2z" />
      <path d="M21 9.2a1 1 0 0 1 .9 1.1c-.1 1-.1 2.4 0 3.4a1 1 0 0 1-1.9.3c-.2-1.3-.2-2.7 0-4a1 1 0 0 1 1-.8z" opacity="0.85" />
    </svg>
  );
}

export default function ChangelogModal({ onClose }: Props) {
  const { lang } = useT();
  const [showHistory, setShowHistory] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const copy = LATEST_COPY[lang] ?? LATEST_COPY.en;
  const changelog = CL[lang] ?? CL.en;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={dialogRef} className="cl-modal" role="dialog" aria-modal="true" aria-labelledby="cl-title">
        <div className="cl-hero">
          <div className="cl-hero-row">
            <div className="cl-hero-logo">
              <img src="/discoder-icon.png" alt="Discoder" />
            </div>
            <div className="cl-hero-dots" aria-hidden="true">
              <span /><span /><span /><span /><span />
            </div>
            <div className="cl-hero-badge">
              <ReleaseBadgeIcon />
            </div>
          </div>
        </div>

        <div className="cl-body">
          {!showHistory ? (
            <div key="latest" className="cl-view-pane">
              <div className="cl-title-row">
                <h2 id="cl-title" className="cl-title">{copy.title}</h2>
                <span className="cl-date">{copy.date}</span>
              </div>
              <p className="cl-subtitle">{copy.subtitle}</p>
              <div className="cl-eyebrow">{copy.eyebrow}</div>
              <div className="cl-features">
                {copy.features.map(item => (
                  <div key={item.title} className="cl-feature">
                    <div className="cl-feature-ic">
                      <Fi name={item.icon} style={{ fontSize: 16 }} />
                    </div>
                    <div className="cl-feature-text">
                      <strong>{item.title}</strong>
                      <span>{item.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div key="history" className="cl-view-pane">
              <div className="cl-title-row">
                <h2 id="cl-title" className="cl-title">{copy.historyTitle}</h2>
                <span className="cl-date">
                  {lang === 'es' ? `${changelog.length} versiones` : lang === 'pt' ? `${changelog.length} versões` : `${changelog.length} releases`}
                </span>
              </div>
              <p className="cl-subtitle" style={{ marginBottom: 16 }}>{copy.historySub}</p>
              {changelog.map(({ version, date, changes }) => (
                <div key={version} className="cl-history-group">
                  <div className="cl-history-head">
                    <span className="cl-ver-pill">v{version}</span>
                    <span className="cl-date">{date}</span>
                  </div>
                  <div className="cl-history-list">
                    {changes.map(([title, desc]) => (
                      <div key={title} className="cl-history-item">
                        <span className="cl-history-dot" />
                        <span><strong>{title}</strong> - {desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="cl-footer">
          <button
            type="button"
            className="cl-btn-sec"
            onClick={() => setShowHistory(v => !v)}
          >
            {showHistory ? copy.backBtn : copy.historyBtn}
          </button>
          <button ref={closeBtnRef} type="button" className="cl-btn-pri" onClick={onClose}>
            {copy.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
