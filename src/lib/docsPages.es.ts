import type { DocPageDef } from './docsTypes';

export const DOC_PAGES_ES: DocPageDef[] = [
  {
    id: 'getting-started',
    group: 'start',
    icon: 'bolt',
    title: 'Primeros pasos',
    summary: 'Envía tu primer mensaje de Discord en cinco pasos y conoce toda la estructura de Discoder.',
    blocks: [
      { type: 'p', text: 'Discoder es un estudio visual gratuito y de código abierto de Petto (petto.sbs) para diseñar mensajes de Components V2, Embeds clásicos, iconos de rol, badges animados, profile kits y gráficos por capas. Todo funciona directo en tu navegador sin registro ni base de datos.' },
      { type: 'image', src: '/assets/docs/components-v2.png', alt: 'Espacio de trabajo de Components V2 en Discoder', caption: 'El editor de Discoder en /app/editor#components con sidebar colapsable, árbol de componentes, preview fiel a Discord y panel de propiedades.' },
      { type: 'h2', id: 'first-message', text: 'Tu primer mensaje en cinco pasos' },
      {
        type: 'steps',
        items: [
          'Abre /app/editor#components para diseños modernos de Components V2, o /app/editor#embed para embeds clásicos.',
          'Elige Webhook (más rápido, sin bot) o Bot Token en la parte superior del panel izquierdo.',
          'Pega la URL de tu Webhook de Discord, o ingresa tu Bot Token y el Channel ID de destino.',
          'Edita los bloques desde el árbol o las tarjetas, arrastra imágenes/archivos locales y revisa el preview en vivo.',
          'Pulsa Enviar (o Ctrl + Enter) para publicar directamente en tu canal de Discord.',
        ],
      },
      { type: 'cta', label: 'Abrir editor Components V2', href: '/app/editor#components', note: 'Incluye un mensaje de ejemplo con casi todos los bloques.' },
      { type: 'h2', id: 'routes', text: 'Todas las rutas de Discoder' },
      {
        type: 'table',
        headers: ['Ruta', 'Qué abre'],
        rows: [
          ['/app/editor#components', 'Constructor visual de Components V2'],
          ['/app/editor#embed', 'Embed Builder clásico con botones Link'],
          ['/app/editor#tools', 'Resumen de las 11 herramientas y utilidades'],
          ['/app/editor#tools/icon-maker', 'Iconos de Rol y Emojis (553 iconos)'],
          ['/app/editor#tools/badges', 'Badges Animados (ZIP GIF/PNG)'],
          ['/app/editor#tools/profile-kit', 'Profile Kit Animado (anillo + banner)'],
          ['/app/editor#tools/studio', 'Discoder Photo Studio (editor multicapa)'],
          ['/app/editor#tools/server-kit', 'Icono de Servidor y Banner 960x540'],
          ['/app/editor#tools/emoji-splitter', 'Cortador de Emojis en cuadrículas'],
          ['/app/editor#tools/colored-text', 'Generador de texto de color ANSI'],
          ['/app/editor#tools/embed-links', 'Embed Links con vista previa OpenGraph'],
          ['/app/editor#tools/webhook-info', 'Inspector de URL de Webhook'],
          ['/app/editor#tools/timestamps', 'Generador de Timestamps dinámicos'],
          ['/app/editor#tools/snowflake', 'Decodificador y codificador Snowflake'],
          ['/docs', 'Este portal de documentación'],
        ],
      },
      { type: 'h2', id: 'shortcuts', text: 'Atajos de teclado' },
      {
        type: 'table',
        headers: ['Atajo', 'Acción', 'Dónde'],
        rows: [
          ['Ctrl + Enter', 'Enviar mensaje a Discord', 'Components V2 y Embed Builder'],
          ['Ctrl + S', 'Exportar payload JSON actual', 'Components V2 y Embed Builder'],
          ['Ctrl + Z / Ctrl + Y', 'Deshacer / Rehacer cambios de capa', 'Discoder Photo Studio'],
          ['Ctrl + D', 'Duplicar la capa seleccionada', 'Discoder Photo Studio'],
          ['Flechas', 'Mover suavemente la capa seleccionada', 'Discoder Photo Studio'],
          ['Delete', 'Eliminar la capa seleccionada', 'Discoder Photo Studio'],
          ['Ctrl + K', 'Enfocar el buscador de documentación', '/docs'],
        ],
      },
      { type: 'callout', tone: 'green', title: 'Privacidad local', body: 'Los tokens de bot, URLs de webhooks, borradores, plantillas e historial de envíos se guardan únicamente en el localStorage de tu navegador. Las rutas /api/ solo reenvían tu petición a Discord.' },
    ],
  },
  {
    id: 'send-modes',
    group: 'guides',
    icon: 'compass',
    title: '¿Webhook o Bot Token?',
    summary: 'Compara ambas modalidades lado a lado para elegir la más adecuada.',
    blocks: [
      { type: 'h2', id: 'comparison', text: 'Qué puede hacer cada modo' },
      {
        type: 'table',
        headers: ['Función', 'Webhook', 'Bot Token'],
        rows: [
          ['Embeds clásicos (hasta 10)', 'Sí', 'Sí'],
          ['Components V2 (Container, Section, Gallery, File)', 'Sí (with_components=true)', 'Sí'],
          ['Botones Link (estilo 5)', 'Sí', 'Sí'],
          ['Botones interactivos (estilos 1-4)', 'No (límite de Discord)', 'Sí'],
          ['Select Menus (String, User, Role, Channel)', 'No (límite de Discord)', 'Sí'],
          ['Nombre y avatar custom por mensaje', 'Sí', 'No (usa el perfil del bot)'],
          ['Enviar a hilos (Threads)', 'Sí (Thread ID)', 'Sí (Thread ID)'],
          ['Responder a un mensaje existente', 'No', 'Sí (Reply To ID)'],
          ['Editar un mensaje existente', 'Sí (solo el mismo webhook)', 'Sí (mensajes del propio bot)'],
          ['Requiere invitar un bot al servidor', 'No', 'Sí'],
        ],
      },
      { type: 'h2', id: 'which-one', text: '¿Cuál debería usar?' },
      {
        type: 'list',
        items: [
          'Usa Webhook para anuncios, reglas, bienvenidas, notas de versión, embeds, galerías y botones de enlace. Es más seguro porque solo da acceso a un canal.',
          'Usa Bot Token (o Petto en petto.sbs) cuando necesites respuestas nativas, botones interactivos, select menus, roles o flujos automatizados.',
        ],
      },
      { type: 'callout', tone: 'amber', title: '¿Necesitas botones interactivos sin hostear un bot?', body: 'Pulsa Petto en el sidebar para enviar tu mensaje directo a petto.sbs/dash/import, donde Petto gestiona roles, respuestas y automatizaciones.' },
    ],
  },
  {
    id: 'webhooks',
    group: 'guides',
    icon: 'link',
    title: 'Enviar mensajes con Webhooks',
    summary: 'Crea un webhook en Discord, personaliza nombre/avatar, guarda favoritos y evita errores comunes.',
    blocks: [
      { type: 'h2', id: 'create-webhook', text: 'Crear un webhook en Discord' },
      {
        type: 'steps',
        items: [
          'Abre los ajustes del servidor o haz clic derecho en el canal y pulsa Editar canal.',
          'Ve a Integraciones -> Webhooks -> Nuevo Webhook.',
          'Elige el canal, define nombre y avatar si quieres, y pulsa Copiar URL de Webhook.',
          'Pega esa URL en el campo Webhook de Discoder.',
        ],
      },
      { type: 'h2', id: 'branding', text: 'Personalizar nombre y avatar' },
      { type: 'p', text: 'Discoder te deja cambiar el nombre y el avatar del webhook en cada envío desde el botón de apariencia. Si no defines una URL de avatar, el preview muestra un icono de bot oficial por defecto de Discord.' },
      { type: 'h2', id: 'saved-webhooks', text: 'Webhooks favoritos guardados' },
      { type: 'p', text: 'Guarda tus webhooks más usados de forma local con un alias para cambiar de canal con un clic. Las URLs nunca salen de tu navegador salvo cuando se reenvían a Discord al publicar.' },
      { type: 'h2', id: 'inspect-webhook', text: 'Inspeccionar una URL de webhook' },
      { type: 'p', text: 'Usa /app/editor#tools/webhook-info para consultar nombre, avatar, tipo, ID del canal e ID del servidor de forma segura vía POST /api/webhook-info.' },
      { type: 'cta', label: 'Abrir Webhook Info', href: '/app/editor#tools/webhook-info' },
      { type: 'h2', id: 'limits', text: 'Qué pueden y qué no pueden hacer' },
      {
        type: 'list',
        items: [
          'Un webhook solo puede editar mensajes que haya enviado ese mismo webhook.',
          'Los webhooks no pueden enviar botones interactivos (estilos 1-4), select menus ni responder clics.',
          'Trata la URL como una contraseña: quien la tenga puede publicar en ese canal. Bórrala y créala de nuevo si se filtra.',
        ],
      },
    ],
  },
  {
    id: 'bot-token',
    group: 'guides',
    icon: 'shield',
    title: 'Enviar con Bot Token',
    summary: 'Usa tu Bot Token de forma segura para respuestas, bloques interactivos y preview automático.',
    blocks: [
      { type: 'h2', id: 'setup-bot', text: 'Pasos de configuración' },
      {
        type: 'steps',
        items: [
          'Abre el Discord Developer Portal y selecciona tu aplicación (o crea una nueva).',
          'En la sección Bot, copia tu Bot Token. Nunca lo subas a Git ni lo compartas públicamente.',
          'Activa el Modo Desarrollador en Discord (Ajustes de usuario -> Avanzado -> Modo desarrollador).',
          'Haz clic derecho en el canal destino -> Copiar ID del canal.',
          'Cambia Discoder a modo Bot Token y pega ambos valores. Discoder cargará automáticamente el nombre y avatar del bot con GET /api/bot-info.',
        ],
      },
      { type: 'h2', id: 'permissions', text: 'Permisos necesarios del bot' },
      {
        type: 'list',
        items: [
          'Ver canal (necesario para acceder al canal)',
          'Enviar mensajes (o Enviar mensajes en hilos si usas Thread ID)',
          'Insertar enlaces (necesario para embeds clásicos)',
          'Adjuntar archivos (necesario para subidas locales)',
          'Leer historial de mensajes (necesario al editar o responder mensajes)',
        ],
      },
      { type: 'callout', tone: 'red', title: 'Aviso de seguridad', body: 'Un Bot Token da control total sobre tu bot. Discoder solo lo guarda en el localStorage de tu navegador y nunca lo registra en servidores. Si sospechas que se filtró, pulsa Reset Token en el Developer Portal de inmediato.' },
    ],
  },
  {
    id: 'editing',
    group: 'guides',
    icon: 'pencil',
    title: 'Hilos, Respuestas y Edición',
    summary: 'Publica dentro de hilos, responde mensajes, restaura publicaciones y compara cambios con Diff.',
    blocks: [
      { type: 'h2', id: 'threads', text: 'Enviar a hilos (Threads)' },
      { type: 'p', text: 'Pega el Thread ID (clic derecho en el hilo -> Copiar ID) en el campo opcional Thread ID. Funciona tanto con Webhook como con Bot Token.' },
      { type: 'h2', id: 'replies', text: 'Responder a un mensaje' },
      { type: 'p', text: 'En modo Bot Token, pega cualquier Message ID en Reply To. Discord mostrará tu mensaje como una respuesta nativa apuntando al mensaje original.' },
      { type: 'h2', id: 'edit-restore', text: 'Editar y restaurar mensajes existentes' },
      {
        type: 'steps',
        items: [
          'Pega un Message ID (o el enlace completo del mensaje) en el campo Message ID.',
          'Pulsa Restaurar para traer el mensaje real de Discord al editor.',
          'Haz tus cambios. Discoder guarda una copia inicial para comparar antes y después en el modal Diff.',
          'Pulsa Enviar para actualizar el mensaje en vivo mediante POST /api/edit.',
        ],
      },
      { type: 'callout', tone: 'amber', title: 'Convertir un mensaje clásico a Components V2', body: 'Discord no permite mezclar contenido o embeds clásicos con Components V2 en el mismo mensaje. Al editar un mensaje clásico hacia V2, Discoder limpia automáticamente el texto y embeds anteriores.' },
    ],
  },
  {
    id: 'interactive-components',
    group: 'guides',
    icon: 'grid',
    title: 'Componentes interactivos',
    summary: 'Botones, los cinco select menus, Overflow Menu, Collapsible y cómo gestionar interacciones.',
    blocks: [
      { type: 'h2', id: 'buttons', text: 'Estilos de botones' },
      {
        type: 'table',
        headers: ['ID de estilo', 'Nombre', 'Color', 'Requiere'],
        rows: [
          ['1', 'Primary', 'Blurple', 'custom_id + Bot'],
          ['2', 'Secondary', 'Gris', 'custom_id + Bot'],
          ['3', 'Success', 'Verde', 'custom_id + Bot'],
          ['4', 'Danger', 'Rojo', 'custom_id + Bot'],
          ['5', 'Link', 'Gris + flecha', 'url (funciona con Webhooks)'],
        ],
      },
      { type: 'h2', id: 'selects', text: 'Tipos de Select Menu' },
      {
        type: 'table',
        headers: ['Tipo', 'Menú', 'Uso'],
        rows: [
          ['3', 'String Select', 'Lista personalizada con etiquetas, valores, descripciones y emojis'],
          ['5', 'User Select', 'Permite elegir uno o varios usuarios'],
          ['6', 'Role Select', 'Permite elegir roles'],
          ['7', 'Mentionable Select', 'Usuarios o roles combinados'],
          ['8', 'Channel Select', 'Elegir canales de texto, voz o categorías'],
        ],
      },
      { type: 'h2', id: 'button-emojis', text: 'Formatos de emoji en botones' },
      {
        type: 'list',
        items: [
          'Emoji Unicode estándar: pégalo directo (se muestra con Twemoji de Discord en el preview).',
          'Emoji personalizado estático: <:name:123456789012345678>',
          'Emoji personalizado animado: <a:name:123456789012345678>',
          'Formato corto aceptado por Discoder: name:123456789012345678',
        ],
      },
      { type: 'callout', tone: 'blue', title: 'Ten en cuenta', body: 'Los webhooks no pueden enviar controles que disparen interacciones. Al elegir un botón que no sea Link o un Select Menu, Discoder te muestra un aviso claro indicando que necesitas un bot o Petto.' },
    ],
  },
  {
    id: 'markdown',
    group: 'guides',
    icon: 'comment-alt',
    title: 'Markdown, Emojis y ANSI',
    summary: 'Referencia completa de formato en Discord: títulos, spoilers, menciones, links de servidor, timestamps y ANSI.',
    blocks: [
      { type: 'h2', id: 'syntax', text: 'Sintaxis Markdown básica' },
      {
        type: 'code',
        title: 'Guía rápida de Markdown en Discord',
        code: `# Título 1   ## Título 2   ### Título 3
-# Texto pequeño inferior
**negrita**  *cursiva*  __subrayado__  ~~tachado~~  ||spoiler||
\`código en línea\`  > cita  >>> cita multilínea
[Texto del enlace](https://discoder.petto.sbs)
<@userId>  <#channelId>  <@&roleId>  @everyone  @here
<id:browse>  <id:customize>  <id:guide>  <id:linked-roles>
<:name:id>  <a:name:id>`,
      },
      { type: 'h2', id: 'timestamps', text: 'Formatos de timestamp dinámico' },
      {
        type: 'table',
        headers: ['Sintaxis', 'Estilo', 'Ejemplo'],
        rows: [
          ['<t:1766784000:t>', 'Hora corta', '16:20'],
          ['<t:1766784000:T>', 'Hora larga', '16:20:30'],
          ['<t:1766784000:d>', 'Fecha corta', '26/12/2025'],
          ['<t:1766784000:D>', 'Fecha larga', '26 diciembre 2025'],
          ['<t:1766784000:f>', 'Fecha y hora corta', '26 diciembre 2025 16:20'],
          ['<t:1766784000:F>', 'Fecha y hora larga', 'viernes, 26 diciembre 2025 16:20'],
          ['<t:1766784000:R>', 'Relativo', 'en 2 horas / hace 3 días'],
        ],
      },
      { type: 'h2', id: 'ansi', text: 'Códigos de color ANSI' },
      {
        type: 'table',
        headers: ['Texto / Fondo', 'Color', 'Modificadores'],
        rows: [
          ['30 / 40', 'Gris', '0 = Reset'],
          ['31 / 41', 'Rojo', '1 = Negrita'],
          ['32 / 42', 'Verde', '2 = Tenue'],
          ['33 / 43', 'Amarillo', '4 = Subrayado'],
          ['34 / 44', 'Azul', ''],
          ['35 / 45', 'Magenta / Rosa', ''],
          ['36 / 46', 'Cian', ''],
          ['37 / 47', 'Blanco', ''],
        ],
      },
      {
        type: 'code',
        title: 'Ejemplo de bloque ANSI',
        code: `\`\`\`ansi
\\x1b[1;32mONLINE\\x1b[0m   \\x1b[2;37mDiscoder v2.1\\x1b[0m
\\x1b[1;45m\\x1b[1;37m UPDATE \\x1b[0m  \\x1b[4;36mNuevo portal de docs\\x1b[0m
\`\`\``,
      },
      { type: 'cta', label: 'Abrir editor ANSI en vivo', href: '/app/editor#tools/colored-text' },
    ],
  },
  {
    id: 'message-links',
    group: 'guides',
    icon: 'globe',
    title: 'Links compartibles e integración Petto',
    summary: 'Genera enlaces por código, usa códigos p1./p2. con Petto e importa JSON de Discord.',
    blocks: [
      { type: 'h2', id: 'clean-urls', text: 'URLs limpias y enlaces compartibles' },
      { type: 'p', text: 'Discoder mantiene la barra de direcciones limpia en /app/editor#components o /app/editor#embed mientras guarda tu borrador en localStorage. Al pulsar Copiar link en el sidebar obtienes una URL completa lista para compartir.' },
      {
        type: 'code',
        title: 'Generar un enlace de Discoder (JavaScript)',
        code: `function makeDiscoderLink(mode, state) {
  // mode: "components" o "embed"
  const encoded = btoa(encodeURIComponent(JSON.stringify(state)))
    .replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=/g, '');
  return \`https://discoder.petto.sbs/app/editor#\${mode}/\${encoded}\`;
}`,
      },
      { type: 'h2', id: 'petto-codes', text: 'Integración con el dashboard de Petto' },
      {
        type: 'list',
        items: [
          'Al pulsar Petto en el sidebar se envía el primer mensaje a https://petto.sbs/dash/import#import=<code>.',
          'Los códigos p1. llevan Embeds clásicos; los códigos p2. llevan mensajes de Components V2.',
          'Como el mensaje viaja en el fragmento (#), ningún servidor intermedio lo recibe.',
          'Pegar un código p1. o p2. en el modal Importar de Discoder lo carga de vuelta al instante.',
        ],
      },
      { type: 'h2', id: 'import-json', text: 'Importar JSON de Discord' },
      { type: 'p', text: 'Abre Importar desde el sidebar para pegar JSON crudo de Discord (por ejemplo de Discohook, otro bot o la API de Discord). Discoder valida y convierte cada campo en bloques editables.' },
    ],
  },
  {
    id: 'troubleshooting',
    group: 'guides',
    icon: 'info',
    title: 'Permisos y solución de problemas',
    summary: 'Interpreta los códigos de error de Discord, revisa permisos de canal y resuelve dudas frecuentes.',
    blocks: [
      { type: 'h2', id: 'errors', text: 'Códigos de error comunes de Discord' },
      {
        type: 'table',
        headers: ['Código', 'Significado', 'Cómo solucionarlo'],
        rows: [
          ['50035', 'Invalid Form Body', 'Revisa el campo exacto que indica el aviso (URL vacía, más de 4000 caracteres, falta label o mezcla V2/clásico).'],
          ['50001', 'Missing Access', 'Invita el bot al servidor y dale permiso de Ver canal.'],
          ['50013', 'Missing Permissions', 'Activa Enviar mensajes, Insertar enlaces y Adjuntar archivos en los permisos del canal.'],
          ['10003', 'Unknown Channel', 'Vuelve a copiar el Channel ID con Modo desarrollador activo.'],
          ['401', 'Unauthorized', 'Bot Token inválido. Pégalo sin espacios ni comillas o regenéralo en el Developer Portal.'],
          ['404', 'Not Found', 'Webhook eliminado o Message ID incorrecto.'],
          ['429', 'Rate Limited', 'Espera unos segundos y vuelve a intentar.'],
        ],
      },
      { type: 'h2', id: 'faq', text: 'Preguntas frecuentes' },
      { type: 'h3', text: '¿Por qué falla un permiso si el rol del bot ya lo tiene?' },
      { type: 'p', text: 'Los overrides por canal tienen prioridad sobre los roles del servidor. Abre Ajustes del canal -> Permisos y revisa tanto el rol del bot como @everyone por si tienen una X roja en Ver canal, Enviar mensajes, Insertar enlaces o Adjuntar archivos.' },
      { type: 'h3', text: '¿Por qué mi enlace #welcome-card ahora abre #tools/studio?' },
      { type: 'p', text: 'El editor de bienvenidas evolucionó a Discoder Photo Studio (un editor multicapa completo), por eso su ruta ahora es /app/editor#tools/studio. Los enlaces antiguos redirigen automáticamente.' },
      { type: 'h3', text: '¿Por qué ANSI se pega sin color desde HTTP?' },
      { type: 'p', text: 'Algunos navegadores filtran el byte ESC (0x1b) en orígenes sin HTTPS. Discoder usa copia de evento en 3 etapas; en HTTPS (discoder.petto.sbs) y navegadores de escritorio modernos funciona limpio.' },
      { type: 'h3', text: '¿Dónde se guardan mis tokens y borradores?' },
      { type: 'p', text: 'Exclusivamente en el localStorage de tu navegador. Al borrar los datos del sitio se eliminan por completo.' },
    ],
  },
  {
    id: 'components-v2',
    group: 'features',
    icon: 'box',
    title: 'Editor Components V2',
    summary: 'Catálogo completo de bloques con IDs de tipo, árbol en ramificación, multi-mensaje y JSON.',
    blocks: [
      { type: 'p', text: 'Components V2 usa el flag 32768 (1 << 15) de Discord para armar diseños estructurados. Discoder ofrece un árbol en ramificación real, preview fiel a Discord, bloques colapsables y secuencias multi-mensaje.' },
      { type: 'image', src: '/assets/docs/components-v2.png', alt: 'Constructor visual de Components V2', caption: 'Espacio de Components V2 con selector Bot Token / Webhook, barra Agregar al root, árbol y panel de propiedades.' },
      { type: 'h2', id: 'catalog', text: 'Catálogo de componentes' },
      {
        type: 'table',
        headers: ['Bloque', 'Tipo API', 'Opciones y límites'],
        rows: [
          ['Container', '17', 'accent_color, switch de spoiler y bloques hijos anidados'],
          ['Text Display', '10', 'Markdown + ANSI; comparte límite de 4000 caracteres por mensaje'],
          ['Section', '9', '1 a 3 bloques de texto con accesorio Thumbnail o Botón a la derecha'],
          ['Thumbnail', '11', 'URL o subida local, texto alt y switch de spoiler'],
          ['Media Gallery', '12', 'Hasta 10 imágenes con descripción y spoiler individual'],
          ['Separator / Divider', '14', 'Espaciado (1 normal, 2 grande) y switch de línea visible'],
          ['File', '13', 'Archivo local (attachment://file.ext) o URL, switch de spoiler'],
          ['Collapsible', '24', 'Acordeón preview API con hasta 10 ítems expandibles en vivo'],
          ['Overflow Menu', 'Grupo', 'Menú compacto para acciones y opciones secundarias'],
          ['Action Row', '1', 'Hasta 5 botones O 1 select menu por fila'],
          ['Button', '2', 'Estilos 1-5, label, custom_id/url, emoji y switch disabled'],
          ['Select Menus', '3 / 5 / 6 / 7 / 8', 'Texto, Usuario, Rol, Mencionable y Canal'],
        ],
      },
      { type: 'h2', id: 'json-example', text: 'Ejemplo de payload (JSON)' },
      {
        type: 'code',
        title: 'JSON de Components V2',
        code: `{
  "flags": 32768,
  "components": [
    {
      "type": 17,
      "accent_color": 16430136,
      "components": [
        {
          "type": 9,
          "components": [
            { "type": 10, "content": "### Bienvenido a Discoder\\nDiseña Components V2 fácilmente." }
          ],
          "accessory": {
            "type": 11,
            "media": { "url": "https://discoder.petto.sbs/discoder-icon.png" },
            "description": "Discoder"
          }
        },
        { "type": 14, "divider": true, "spacing": 1 },
        {
          "type": 1,
          "components": [
            { "type": 2, "style": 5, "label": "Ver Docs", "url": "https://discoder.petto.sbs/docs" }
          ]
        }
      ]
    }
  ]
}`,
      },
      { type: 'cta', label: 'Abrir Components V2', href: '/app/editor#components' },
    ],
  },
  {
    id: 'embed-builder',
    group: 'features',
    icon: 'grid',
    title: 'Embed Builder clásico',
    summary: 'Hasta 10 embeds, 25 campos c/u, drag & drop de imágenes, botones Link, modo compacto y límites.',
    blocks: [
      { type: 'h2', id: 'limits-table', text: 'Límites oficiales de embeds en Discord' },
      {
        type: 'table',
        headers: ['Campo', 'Máximo', 'Notas'],
        rows: [
          ['Embeds por mensaje', '10', 'El texto combinado de todos los embeds no puede superar 6000 caracteres'],
          ['Contenido (fuera del embed)', '2000', 'Texto normal arriba de los embeds'],
          ['Título', '256', 'Admite URL clicable opcional'],
          ['Descripción', '4096', 'Markdown completo, emojis, timestamps y ANSI'],
          ['Campos (Fields)', '25', 'Nombre: 256, Valor: 1024, switch Inline tipo dona'],
          ['Nombre de autor', '256', 'Admite URL e icon_url'],
          ['Texto de footer', '2048', 'Admite icon_url y switch de timestamp ISO'],
          ['Subida de archivo local', '10 MB', 'Se convierte automáticamente a attachment://filename'],
        ],
      },
      { type: 'h2', id: 'features-list', text: 'Ventajas del editor' },
      {
        type: 'list',
        items: [
          'Modo compacto en el sidebar para contraer todos los mensajes de un golpe.',
          'Interruptores dona 3D suaves para campos Inline y Timestamp del footer.',
          'Arrastrar y soltar imágenes directo en Imagen y Thumbnail.',
          'Barra de formato con negrita, cursiva, subrayado, código, spoiler, cita, menciones, timestamps y emojis.',
        ],
      },
      { type: 'cta', label: 'Abrir Embed Builder', href: '/app/editor#embed' },
    ],
  },
  {
    id: 'workflows',
    group: 'features',
    icon: 'upload',
    title: 'Subidas, Plantillas y Exportación',
    summary: 'Archivos locales, plantillas guardadas, historial de envíos, PNG 2x y JSON multi-mensaje.',
    blocks: [
      { type: 'h2', id: 'uploads', text: 'Subida local de archivos e imágenes' },
      { type: 'p', text: 'Arrastra cualquier imagen (PNG, JPG, GIF, WebP) o archivo de hasta 10 MB a las zonas de carga. Discoder muestra la vista previa al instante y lo adjunta vía multipart como attachment://archivo.ext al enviar.' },
      { type: 'h2', id: 'templates', text: 'Plantillas e historial' },
      {
        type: 'list',
        items: [
          'Plantillas: guarda diseños completos con nombre propio en localStorage y recárgalos cuando quieras.',
          'Historial de envíos: guarda automáticamente tus últimos 10 IDs enviados para copiar o editar rápido.',
          'Autoguardado de borradores: cambiar entre Components V2, Embeds y Tools conserva tu trabajo.',
        ],
      },
      { type: 'h2', id: 'exports', text: 'Exportar JSON y PNG' },
      {
        type: 'list',
        items: [
          'Exportar JSON descarga el payload listo para Discord (o un array al usar varios mensajes en V2).',
          'Exportar PNG genera una captura nítida a escala 2x con html2canvas.',
        ],
      },
    ],
  },
  {
    id: 'tool-icon-maker',
    group: 'tools',
    icon: 'picture',
    title: 'Iconos de Rol y Emojis',
    summary: '553 iconos curados, marcas a color, Twemoji, 15 formas, modo cutout y sets de 7 roles.',
    blocks: [
      { type: 'h2', id: 'icon-library', text: 'Biblioteca integrada de 553 iconos' },
      {
        type: 'list',
        items: [
          '332 vectores sólidos de Phosphor curados (Staff, Gaming, Música, Tech, Naturaleza, Diseño, Comida, Deporte y Símbolos).',
          '81 logos oficiales de marcas a todo color conservando su paleta original.',
          '140 Twemoji de Discord a todo color con buscador y filtros por categoría.',
        ],
      },
      { type: 'h2', id: 'role-sets', text: 'Sets de roles y export ZIP' },
      { type: 'p', text: 'Diseña una forma y contorno base una sola vez, pasa a Role Set para personalizar 7 roles en fila con paletas degradadas 3x2, modo Icono/Texto/Igual por rol, vista real en lista de miembros y descarga en ZIP a 64, 128, 256 o 512px.' },
      { type: 'cta', label: 'Abrir Iconos de Rol y Emojis', href: '/app/editor#tools/icon-maker' },
    ],
  },
  {
    id: 'tool-badges',
    group: 'tools',
    icon: 'star',
    title: 'Animated Badge Maker',
    summary: '16 presets, 12 formas, animaciones suaves sin saltos y corte en emojis GIF/PNG en ZIP.',
    blocks: [
      {
        type: 'list',
        items: [
          '16 presets hechos a medida con formas geométricas y fuentes personalizadas.',
          '12 formas incluyendo Stamp, Notch y Tag.',
          'Animaciones fluidas: degradado Flow espejo, Shine con desvanecido suave, Typing con cursor, Disco, Scroll y Snow.',
          'Exporta piezas GIF animadas (.zip), piezas PNG estáticas (.zip) o el banner sin cortar.',
        ],
      },
      { type: 'cta', label: 'Abrir Animated Badge Maker', href: '/app/editor#tools/badges' },
    ],
  },
  {
    id: 'tool-profile-kit',
    group: 'tools',
    icon: 'user',
    title: 'Animated Profile Kit',
    summary: '16 presets animados en vivo, 8 partículas, anillos de avatar sin saltos y ZIP GIF/PNG.',
    blocks: [
      { type: 'image', src: '/assets/docs/profile-kit.png', alt: 'Editor Animated Profile Kit', caption: 'Presets animados en vivo, preview real del perfil de Discord, colores de tema y descarga en ZIP GIF/PNG.' },
      {
        type: 'list',
        items: [
          '16 presets con mini-banners animados en vivo (Aurora, Sakura, Glitch, Ember, Deep sea, Tape, Blizzard, Hologram, Party, Hyperspace, Gold, Lovestruck y más).',
          '8 sistemas de partículas incluyendo burbujas, disco, warp y corazones.',
          'Anillos de avatar sin saltos (Dashes, Bars, Comet, Spin, Shine) calculados a circunferencia exacta.',
          'Descarga avatar y banner juntos en un solo ZIP GIF o PNG.',
        ],
      },
      { type: 'cta', label: 'Abrir Animated Profile Kit', href: '/app/editor#tools/profile-kit' },
    ],
  },
  {
    id: 'tool-studio',
    group: 'tools',
    icon: 'layers',
    title: 'Discoder Photo Studio',
    summary: 'Editor multicapa tipo Photoshop para bienvenidas, avatares, banners y miniaturas.',
    blocks: [
      { type: 'image', src: '/assets/docs/studio-layers.png', alt: 'Lista de capas de Discoder Photo Studio', caption: 'Pila de capas con visibilidad, bloqueo, reorden, duplicar, borrar y controles directos de mover/redimensionar/rotar.' },
      { type: 'image', src: '/assets/docs/studio-canvas.png', alt: 'Lienzo y toggles dona en Discoder Photo Studio', caption: 'Pestaña Canvas con plantillas iniciales, tamaños y los interruptores dona 3D respetando el color de Studio.' },
      { type: 'h2', id: 'studio-features', text: 'Herramientas principales de Studio' },
      {
        type: 'list',
        items: [
          'Pila de capas: añade Texto, Forma, Avatar, Icono/Marca o Imagen con ojo, candado, orden, duplicado y borrado.',
          'Manipulación directa en el canvas: arrastrar, redimensionar esquinas, rotar y ajuste magnético al centro.',
          'Historial Undo/Redo funcional (Ctrl+Z / Ctrl+Y) capturando estados antes de arrastrar y cambios de texto.',
          'Ajustes y efectos: 10 modos de fusión, 8 filtros, sombras completas, máscaras, fondo transparente y cuadrícula de tercios.',
          'Flujo de proyecto: Guardar/Abrir proyectos .json y exportar PNG, JPEG o WebP a 1x o 2x HD (más Copiar PNG).',
        ],
      },
      { type: 'cta', label: 'Abrir Discoder Photo Studio', href: '/app/editor#tools/studio' },
    ],
  },
  {
    id: 'tool-server-splitter',
    group: 'tools',
    icon: 'globe',
    title: 'Server Kit y Emoji Splitter',
    summary: 'Iconos animados de servidor + banners 960x540 y cortador de imágenes en cuadrículas de emojis.',
    blocks: [
      { type: 'h2', id: 'server-kit', text: 'Server Kit (#tools/server-kit)' },
      { type: 'image', src: '/assets/docs/server-kit.png', alt: 'Icono animado y banner en Server Kit', caption: 'Icono animado de 512px y banner de invitación 960x540 combinados listos para exportar en ZIP GIF o PNG.' },
      { type: 'p', text: 'Crea iconos animados de 512px y banners de invitación de 960x540 con colores de anillo propios, texto movible, 8 anillos, 4 animaciones de fondo, 5 overlays y 8 sistemas de partículas. Descarga en ZIP GIF/PNG real.' },
      { type: 'cta', label: 'Abrir Server Kit', href: '/app/editor#tools/server-kit' },
      { type: 'h2', id: 'emoji-splitter', text: 'Emoji Grid Splitter (#tools/emoji-splitter)' },
      { type: 'image', src: '/assets/docs/emoji-splitter.png', alt: 'Editor Emoji Grid Splitter', caption: 'Filtros en vivo, bordes redondeados, vista en chat de Discord y exportación en ZIP.' },
      { type: 'p', text: 'Arrastra para encuadrar, usa la rueda para zoom, voltea/rota, ajusta brillo/contraste/saturación, redondea bordes, agrega texto, revisa la vista previa en chat y descarga piezas en 64, 128, 256, 320 o 512px.' },
      { type: 'cta', label: 'Abrir Emoji Grid Splitter', href: '/app/editor#tools/emoji-splitter' },
    ],
  },
  {
    id: 'tool-utilities',
    group: 'tools',
    icon: 'hammer',
    title: 'Utilidades rápidas',
    summary: 'Texto ANSI, Embed Links, Webhook Info, Timestamps y decodificador Snowflake.',
    blocks: [
      {
        type: 'table',
        headers: ['Herramienta', 'Ruta', 'Qué hace'],
        rows: [
          ['ANSI Colored Text', '/app/editor#tools/colored-text', 'Editor coloreado en vivo con colores de texto/fondo, negrita, tenue, subrayado, presets y copia robusta del byte ESC.'],
          ['Embed Links', '/app/editor#tools/embed-links', 'URLs con vista previa OpenGraph (/e/[data]) y meta etiquetas HTML sin base de datos.'],
          ['Webhook Info', '/app/editor#tools/webhook-info', 'Consulta avatar, nombre, tipo, ID de canal e ID de servidor de un webhook.'],
          ['Timestamp Generator', '/app/editor#tools/timestamps', 'Genera todos los estilos dinámicos <t:...> con buscador de zona horaria y Unix sincronizado.'],
          ['Snowflake Decoder', '/app/editor#tools/snowflake', 'Decodifica IDs de Discord en fecha exacta, worker, process, incremento y binario de 64 bits.'],
        ],
      },
      { type: 'cta', label: 'Ver las 11 herramientas', href: '/app/editor#tools' },
    ],
  },
  {
    id: 'api-self-host',
    group: 'developers',
    icon: 'settings',
    title: 'Rutas API y Self-Hosting',
    summary: 'Las 7 rutas stateless de Astro, instalación local, build y despliegue en Cloudflare Pages.',
    blocks: [
      { type: 'h2', id: 'endpoints', text: 'Endpoints del servidor' },
      {
        type: 'table',
        headers: ['Método', 'Ruta', 'Descripción'],
        rows: [
          ['GET', '/api/bot-info', 'Obtiene nombre y avatar del bot usando la cabecera Bot Token.'],
          ['POST', '/api/send', 'Envía mensajes de Components V2 con Bot Token (admite archivos multipart).'],
          ['POST', '/api/send-webhook', 'Envía mensajes de Components V2 por Webhook con with_components=true.'],
          ['POST', '/api/embed-send', 'Envía Embeds clásicos vía Bot Token o Webhook.'],
          ['POST', '/api/edit', 'Edita un mensaje existente del bot o webhook.'],
          ['POST', '/api/restore', 'Carga un mensaje existente de Discord de vuelta al editor.'],
          ['POST', '/api/webhook-info', 'Consulta metadatos públicos de una URL de webhook.'],
        ],
      },
      { type: 'h2', id: 'local-dev', text: 'Ejecutar en local' },
      {
        type: 'code',
        title: 'Clonar, instalar y compilar',
        code: `git clone https://github.com/PettoBot/discoder.git
cd discoder
npm install
npm run dev
npm run build`,
      },
      { type: 'h2', id: 'deploy', text: 'Desplegar en Cloudflare Pages' },
      { type: 'p', text: 'Conecta el repositorio en Cloudflare Pages con preset Astro, comando npm run build y salida dist. No requiere variables de entorno. Si despliegas con pnpm, ejecuta pnpm install una vez en local para incluir gifenc en pnpm-lock.yaml.' },
    ],
  },
  {
    id: 'privacy',
    group: 'developers',
    icon: 'eye',
    title: 'Privacidad y Seguridad',
    summary: 'Cómo maneja Discoder tus tokens, webhooks, borradores y licencia open-source.',
    blocks: [
      {
        type: 'list',
        items: [
          'Sin base de datos: no hay cuentas de usuario, ni analítica que recoja credenciales, ni almacenamiento de mensajes.',
          'Solo en tu navegador: tokens, webhooks, borradores, plantillas, historial y preferencias se guardan en localStorage.',
          'Paso directo: las rutas /api/ reenvían la petición a Discord API v10 y descartan el cuerpo al instante.',
          'Código abierto bajo licencia MIT (Copyright 2026 Liam). Regido por los Términos (/terms), Privacidad (/privacy) y Seguridad (/security) propios de Discoder.',
        ],
      },
    ],
  },
  {
    id: 'changelog',
    group: 'developers',
    icon: 'list',
    title: 'Changelog completo',
    summary: 'Todas las versiones de Discoder desde v2.1.0 hasta v1.0.0.',
    blocks: [
      { type: 'image', src: '/assets/docs/docs-overview.png', alt: 'Portal /docs de Discoder', caption: 'El nuevo portal de documentación de 3 columnas en Discoder v2.1 con buscador Ctrl+K y 3 idiomas completos.' },
      {
        type: 'table',
        headers: ['Versión', 'Fecha', 'Novedades'],
        rows: [
          ['v2.1.1', '2026-12-27', 'Seguridad y APIs blindadas (URLs de webhook y Snowflakes estrictos, allowed_mentions opcional en embeds, User-Agent actualizado), fix de emoji.id al exportar a Petto, búsqueda inteligente en /docs sin desbordes, toasts compactos deduplicados, modal propio de confirmación, conectores continuos redondeados en el árbol, footer 2x2 con márgenes de 20px, 703 KB menos en SVGs y cero errores en tsc.'],
          ['v2.1.0', '2026-12-27', 'Rebrand a Discoder, iconos 3D ámbar y 2D blanco, SEO en discoder.petto.sbs + og.png, router unificado /app/editor#components|embed|tools, interruptores dona 3D suaves, pulido 3D nuboso, #tools/studio y este portal /docs de 21 páginas en EN/ES/PT con capturas reales.'],
          ['v2.0.0', '2026-12-27', 'Discoder Photo Studio con Undo/Redo real, 553 iconos (Phosphor + 81 marcas a color + 140 Twemoji), Role Icon & Emoji Maker, Animated Badge Maker, Profile Kit, Server Kit, Emoji Splitter, editor ANSI, Timestamps/Snowflake/Webhook/Embed Links, sidebar colapsable, bloques File/Collapsible/Overflow y tour guiado.'],
          ['v1.6.0', '2026-10-29', 'Soporte de Components V2 en el botón Petto y links #import=; limpieza automática al editar a V2 y avisos más claros.'],
          ['v1.5.0', '2026-09-30', 'Botón Petto para compartir mensajes en el fragmento de la URL (#import=p1./p2.).'],
          ['v1.4.0', '2026-09-30', 'Diseño móvil con pestañas inferiores, modales tipo hoja, tutorial renovado e integración con Petto.'],
          ['v1.3.1', '2026-06-17', 'Soporte Reply To, export PNG 2x con html2canvas y carga automática de avatar del bot.'],
          ['v1.3.0', '2026-06-15', 'Embed Builder clásico, modal de apariencia, picker de menciones/tiempo/emojis, historial, plantillas, diff, barra de formato y modo compacto.'],
          ['v1.2.0', '2026-06-15', 'Multi-mensaje, contador de 4000 caracteres en vivo y validaciones previas para error 50035.'],
          ['v1.1.1', '2026-06-15', 'Botones/selects interactivos en preview e iconos vectoriales.'],
          ['v1.1.0', '2026-06-15', 'Soporte Webhook V2 (with_components=true), hilos, editar y restaurar mensajes.'],
          ['v1.0.0', '2026-05-15', 'Lanzamiento inicial: Components V2, Bot Token, live preview, Export JSON y estado en URL.'],
        ],
      },
    ],
  },
];
