import type { DocPageDef } from './docsTypes';

export const DOC_PAGES_EN: DocPageDef[] = [
  {
    id: 'getting-started',
    group: 'start',
    icon: 'bolt',
    title: 'Getting Started',
    summary: 'Send your first Discord message in five steps and learn how Discoder is organized.',
    blocks: [
      { type: 'p', text: 'Discoder is a free, open-source visual studio by Petto (petto.sbs) for designing Discord Components V2 messages, classic Embeds, role icons, animated badges, profile kits, and multi-layer graphics. Everything runs right in your browser with zero sign-in and zero database.' },
      { type: 'image', src: '/assets/docs/components-v2.png', alt: 'Discoder Components V2 editor workspace', caption: 'The Discoder workspace at /app/editor#components with collapsible sidebar, component tree, live Discord preview, and properties panel.' },
      { type: 'h2', id: 'first-message', text: 'Your first message in five steps' },
      {
        type: 'steps',
        items: [
          'Open /app/editor#components for modern Components V2 layouts, or /app/editor#embed for classic embeds.',
          'Choose Webhook (fastest, no bot needed) or Bot Token at the top of the left editor panel.',
          'Paste a Discord Webhook URL, or enter your Bot Token and target Channel ID.',
          'Edit blocks in the tree or message cards, drag local images/files directly in, and inspect the live Discord preview.',
          'Press Send (or Ctrl + Enter) to publish directly to your Discord channel.',
        ],
      },
      { type: 'cta', label: 'Open Components V2 Editor', href: '/app/editor#components', note: 'Starts with an example showcasing almost every block.' },
      { type: 'h2', id: 'routes', text: 'All Discoder URLs' },
      {
        type: 'table',
        headers: ['Route', 'What it opens'],
        rows: [
          ['/app/editor#components', 'Components V2 visual message builder'],
          ['/app/editor#embed', 'Classic Embed Builder with link buttons'],
          ['/app/editor#tools', 'Overview of all 11 Utility & Creative Tools'],
          ['/app/editor#tools/icon-maker', 'Role Icon & Emoji Maker (553 icons)'],
          ['/app/editor#tools/badges', 'Animated Badge Maker (GIF/PNG ZIP)'],
          ['/app/editor#tools/profile-kit', 'Animated Profile Kit (ring + banner)'],
          ['/app/editor#tools/studio', 'Discoder Photo Studio (multi-layer editor)'],
          ['/app/editor#tools/server-kit', 'Server Icon & 960x540 Invite Banner'],
          ['/app/editor#tools/emoji-splitter', 'Emoji Grid Splitter'],
          ['/app/editor#tools/colored-text', 'ANSI Colored Text Generator'],
          ['/app/editor#tools/embed-links', 'Shareable OpenGraph Embed Links'],
          ['/app/editor#tools/webhook-info', 'Webhook URL Inspector'],
          ['/app/editor#tools/timestamps', 'Dynamic Timestamp Generator'],
          ['/app/editor#tools/snowflake', 'Snowflake ID Decoder & Encoder'],
          ['/docs', 'This documentation portal'],
        ],
      },
      { type: 'h2', id: 'shortcuts', text: 'Keyboard shortcuts' },
      {
        type: 'table',
        headers: ['Shortcut', 'Action', 'Where'],
        rows: [
          ['Ctrl + Enter', 'Send message to Discord', 'Components V2 & Embed Builder'],
          ['Ctrl + S', 'Export current JSON payload', 'Components V2 & Embed Builder'],
          ['Ctrl + Z / Ctrl + Y', 'Undo / Redo layer change', 'Discoder Photo Studio'],
          ['Ctrl + D', 'Duplicate selected layer', 'Discoder Photo Studio'],
          ['Arrow keys', 'Nudge selected layer', 'Discoder Photo Studio'],
          ['Delete', 'Delete selected layer', 'Discoder Photo Studio'],
          ['Ctrl + K', 'Focus documentation search', '/docs'],
        ],
      },
      { type: 'callout', tone: 'green', title: 'Local-first privacy', body: 'Bot tokens, webhook URLs, drafts, templates, and send history stay exclusively in your browser localStorage. The stateless /api/ routes only forward your request to Discord.' },
    ],
  },
  {
    id: 'send-modes',
    group: 'guides',
    icon: 'compass',
    title: 'Webhook or Bot Token?',
    summary: 'Compare capabilities side by side to choose the right sending mode.',
    blocks: [
      { type: 'h2', id: 'comparison', text: 'What each mode can do' },
      {
        type: 'table',
        headers: ['Capability', 'Webhook', 'Bot Token'],
        rows: [
          ['Classic Embeds (up to 10)', 'Yes', 'Yes'],
          ['Components V2 (Container, Section, Gallery, File)', 'Yes (with_components=true)', 'Yes'],
          ['Link Buttons (style 5)', 'Yes', 'Yes'],
          ['Interactive Buttons (styles 1-4)', 'No (Discord restriction)', 'Yes'],
          ['Select Menus (String, User, Role, Channel)', 'No (Discord restriction)', 'Yes'],
          ['Custom Name & Avatar per message', 'Yes', 'No (uses bot profile)'],
          ['Send to Threads', 'Yes (Thread ID)', 'Yes (Thread ID)'],
          ['Reply to existing message', 'No', 'Yes (Reply To ID)'],
          ['Edit existing message', 'Yes (same webhook only)', 'Yes (own bot messages)'],
          ['Needs bot invited to server', 'No', 'Yes'],
        ],
      },
      { type: 'h2', id: 'which-one', text: 'Which one should you use?' },
      {
        type: 'list',
        items: [
          'Use Webhook for announcements, rules, welcome cards, patch notes, embeds, galleries, and link buttons. It is safer because it only grants access to one channel.',
          'Use Bot Token (or Petto at petto.sbs) when you need native replies, interactive buttons, select menus, role buttons, or automated ticket/command flows.',
        ],
      },
      { type: 'callout', tone: 'amber', title: 'Need interactive buttons without hosting a bot?', body: 'Click Petto in the sidebar to transfer your message directly to petto.sbs/dash/import, where Petto handles roles, responses, and automation.' },
    ],
  },
  {
    id: 'webhooks',
    group: 'guides',
    icon: 'link',
    title: 'Sending Messages with Webhooks',
    summary: 'Create a Discord webhook, customize its appearance, save favorites, and avoid common limits.',
    blocks: [
      { type: 'h2', id: 'create-webhook', text: 'Create a webhook in Discord' },
      {
        type: 'steps',
        items: [
          'Open Server Settings or right-click the target channel and choose Edit Channel.',
          'Go to Integrations -> Webhooks -> New Webhook.',
          'Pick the channel, optionally set a name and avatar, then click Copy Webhook URL.',
          'Paste that URL into the Webhook field in Discoder.',
        ],
      },
      { type: 'h2', id: 'branding', text: 'Custom name and avatar override' },
      { type: 'p', text: 'Discoder lets you override the webhook display username and avatar URL per message using the appearance button. When no custom avatar URL is provided, Discoder falls back to authentic default Discord bot icons in preview.' },
      { type: 'h2', id: 'saved-webhooks', text: 'Saved favorite webhooks' },
      { type: 'p', text: 'Save frequently used webhook URLs locally with a friendly label so you can switch channels in one click. URLs never leave your browser except when forwarded to Discord on send.' },
      { type: 'h2', id: 'inspect-webhook', text: 'Inspect a webhook URL' },
      { type: 'p', text: 'Use /app/editor#tools/webhook-info to fetch a webhook name, avatar, type, channel ID, and server ID safely via POST /api/webhook-info.' },
      { type: 'cta', label: 'Open Webhook Info Tool', href: '/app/editor#tools/webhook-info' },
      { type: 'h2', id: 'limits', text: 'What webhooks can and cannot do' },
      {
        type: 'list',
        items: [
          'A webhook can only edit messages that the exact same webhook originally posted.',
          'Webhooks cannot send interactive buttons (styles 1-4), select menus, or respond to button clicks.',
          'Treat webhook URLs as secrets: anyone with the URL can post to that channel. Delete and recreate it in Discord if exposed.',
        ],
      },
    ],
  },
  {
    id: 'bot-token',
    group: 'guides',
    icon: 'shield',
    title: 'Sending with a Bot Token',
    summary: 'Safely use a Discord Bot Token for replies, full interactive blocks, and automatic avatar preview.',
    blocks: [
      { type: 'h2', id: 'setup-bot', text: 'Setup steps' },
      {
        type: 'steps',
        items: [
          'Open the Discord Developer Portal and select your application (or create one).',
          'Under Bot, copy your Bot Token. Never commit it to Git or share it publicly.',
          'Enable Developer Mode in Discord (User Settings -> Advanced -> Developer Mode).',
          'Right-click your target channel -> Copy Channel ID.',
          'Switch Discoder to Bot Token mode and paste both values. Discoder auto-loads the bot username and avatar into the preview via GET /api/bot-info.',
        ],
      },
      { type: 'h2', id: 'permissions', text: 'Required bot permissions' },
      {
        type: 'list',
        items: [
          'View Channel (required to reach the channel)',
          'Send Messages (or Send Messages in Threads for Thread IDs)',
          'Embed Links (required for classic embeds)',
          'Attach Files (required for local drag-and-drop uploads)',
          'Read Message History (needed when editing or using Reply To)',
        ],
      },
      { type: 'callout', tone: 'red', title: 'Security warning', body: 'A Bot Token grants full control over your bot. Discoder stores it only in your browser localStorage and never logs it on any server. If you believe it leaked, click Reset Token in the Discord Developer Portal immediately.' },
    ],
  },
  {
    id: 'editing',
    group: 'guides',
    icon: 'pencil',
    title: 'Threads, Replies & Editing',
    summary: 'Post inside threads, reply to specific messages, restore existing posts, and inspect diffs.',
    blocks: [
      { type: 'h2', id: 'threads', text: 'Sending to threads' },
      { type: 'p', text: 'Paste the Thread ID (right-click thread -> Copy Channel ID) into the optional Thread ID field. Works with both Webhooks and Bot Tokens.' },
      { type: 'h2', id: 'replies', text: 'Replying to a message' },
      { type: 'p', text: 'In Bot Token mode, paste any Message ID into Reply To. Discord renders your message as a native reply pointing directly to that post.' },
      { type: 'h2', id: 'edit-restore', text: 'Edit & restore existing messages' },
      {
        type: 'steps',
        items: [
          'Paste a Message ID (or full Discord message URL) into the Message ID field.',
          'Click Restore to pull the live message from Discord right into the editor.',
          'Make your changes. Discoder captures a snapshot so you can compare old vs new using the Diff modal.',
          'Click Send to update the live message in place via POST /api/edit.',
        ],
      },
      { type: 'callout', tone: 'amber', title: 'Converting a classic message to Components V2', body: 'Discord does not allow mixing legacy content/embeds with Components V2 on the same message. When you edit a classic message into V2, Discoder clears its old content and embeds automatically.' },
    ],
  },
  {
    id: 'interactive-components',
    group: 'guides',
    icon: 'grid',
    title: 'Interactive Components',
    summary: 'Buttons, all five select menu types, Overflow Menu, Collapsible, and how to handle interactions.',
    blocks: [
      { type: 'h2', id: 'buttons', text: 'Button styles' },
      {
        type: 'table',
        headers: ['Style ID', 'Name', 'Color', 'Requires'],
        rows: [
          ['1', 'Primary', 'Blurple', 'custom_id + Bot'],
          ['2', 'Secondary', 'Gray', 'custom_id + Bot'],
          ['3', 'Success', 'Green', 'custom_id + Bot'],
          ['4', 'Danger', 'Red', 'custom_id + Bot'],
          ['5', 'Link', 'Gray + arrow', 'url (works with Webhooks)'],
        ],
      },
      { type: 'h2', id: 'selects', text: 'Select menu types' },
      {
        type: 'table',
        headers: ['Type ID', 'Menu', 'Use case'],
        rows: [
          ['3', 'String Select', 'Custom option list with labels, values, descriptions, and emojis'],
          ['5', 'User Select', 'Let members pick one or more users'],
          ['6', 'Role Select', 'Let members pick roles'],
          ['7', 'Mentionable Select', 'Users or roles combined'],
          ['8', 'Channel Select', 'Pick text, voice, or category channels'],
        ],
      },
      { type: 'h2', id: 'button-emojis', text: 'Emoji formats in buttons' },
      {
        type: 'list',
        items: [
          'Standard Unicode emoji: paste directly (rendered with Discord Twemoji in preview).',
          'Static custom emoji: <:name:123456789012345678>',
          'Animated custom emoji: <a:name:123456789012345678>',
          'Shorthand accepted by Discoder: name:123456789012345678',
        ],
      },
      { type: 'callout', tone: 'blue', title: 'Good to know', body: 'Webhooks cannot send interactive controls that emit interaction events. When you pick a non-Link button or a Select Menu, Discoder displays a clear notice pointing out that a bot (or Petto) is required.' },
    ],
  },
  {
    id: 'markdown',
    group: 'guides',
    icon: 'comment-alt',
    title: 'Markdown, Emojis & ANSI',
    summary: 'Complete Discord formatting reference: headings, spoilers, mentions, server links, timestamps, and ANSI colors.',
    blocks: [
      { type: 'h2', id: 'syntax', text: 'Core Markdown syntax' },
      {
        type: 'code',
        title: 'Discord Markdown cheat sheet',
        code: `# Heading 1   ## Heading 2   ### Heading 3
-# Small subtext line
**bold**  *italic*  __underline__  ~~strikethrough~~  ||spoiler||
\`inline code\`  > quote  >>> multiline quote
[Link text](https://discoder.petto.sbs)
<@userId>  <#channelId>  <@&roleId>  @everyone  @here
<id:browse>  <id:customize>  <id:guide>  <id:linked-roles>
<:name:id>  <a:name:id>`,
      },
      { type: 'h2', id: 'timestamps', text: 'Dynamic timestamp formats' },
      {
        type: 'table',
        headers: ['Syntax', 'Style', 'Example output'],
        rows: [
          ['<t:1766784000:t>', 'Short Time', '16:20'],
          ['<t:1766784000:T>', 'Long Time', '16:20:30'],
          ['<t:1766784000:d>', 'Short Date', '26/12/2025'],
          ['<t:1766784000:D>', 'Long Date', '26 December 2025'],
          ['<t:1766784000:f>', 'Short Date/Time', '26 December 2025 16:20'],
          ['<t:1766784000:F>', 'Long Date/Time', 'Friday, 26 December 2025 16:20'],
          ['<t:1766784000:R>', 'Relative', 'in 2 hours / 3 days ago'],
        ],
      },
      { type: 'h2', id: 'ansi', text: 'ANSI color codes' },
      {
        type: 'table',
        headers: ['FG / BG', 'Color', 'Modifiers'],
        rows: [
          ['30 / 40', 'Gray', '0 = Reset'],
          ['31 / 41', 'Red', '1 = Bold'],
          ['32 / 42', 'Green', '2 = Dim'],
          ['33 / 43', 'Yellow', '4 = Underline'],
          ['34 / 44', 'Blue', ''],
          ['35 / 45', 'Magenta / Pink', ''],
          ['36 / 46', 'Cyan', ''],
          ['37 / 47', 'White', ''],
        ],
      },
      {
        type: 'code',
        title: 'ANSI code block example',
        code: `\`\`\`ansi
\\x1b[1;32mONLINE\\x1b[0m   \\x1b[2;37mDiscoder v2.1\\x1b[0m
\\x1b[1;45m\\x1b[1;37m UPDATE \\x1b[0m  \\x1b[4;36mNew docs portal live\\x1b[0m
\`\`\``,
      },
      { type: 'cta', label: 'Open Live ANSI Color Editor', href: '/app/editor#tools/colored-text' },
    ],
  },
  {
    id: 'message-links',
    group: 'guides',
    icon: 'globe',
    title: 'Share Links & Petto Integration',
    summary: 'Generate editor links programmatically, exchange p1./p2. codes with Petto, and import Discord JSON.',
    blocks: [
      { type: 'h2', id: 'clean-urls', text: 'Clean URLs & share links' },
      { type: 'p', text: 'Discoder keeps your address bar clean at /app/editor#components or /app/editor#embed while automatically saving drafts to localStorage. Clicking Copy link in the sidebar creates a full shareable URL containing the encoded payload right after a slash.' },
      {
        type: 'code',
        title: 'Generate a shareable Discoder link (JavaScript)',
        code: `function makeDiscoderLink(mode, state) {
  // mode: "components" or "embed"
  const encoded = btoa(encodeURIComponent(JSON.stringify(state)))
    .replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=/g, '');
  return \`https://discoder.petto.sbs/app/editor#\${mode}/\${encoded}\`;
}`,
      },
      { type: 'h2', id: 'petto-codes', text: 'Petto dashboard integration' },
      {
        type: 'list',
        items: [
          'Clicking Petto in the sidebar sends the first message to https://petto.sbs/dash/import#import=<code>.',
          'p1. codes carry classic Embed messages; p2. codes carry Components V2 messages.',
          'Because the payload travels in the URL fragment (#), browsers never send it to intermediate servers.',
          'Pasting a p1. or p2. code inside Discoder Import modal loads it directly back into the matching editor.',
        ],
      },
      { type: 'h2', id: 'import-json', text: 'Importing raw Discord JSON' },
      { type: 'p', text: 'Open Import from the sidebar to paste raw Discord message JSON (for example from Discohook, another bot, or Discord API responses). Discoder validates and maps fields cleanly into editable blocks.' },
    ],
  },
  {
    id: 'troubleshooting',
    group: 'guides',
    icon: 'info',
    title: 'Permissions & Troubleshooting',
    summary: 'Decode Discord API error codes, fix channel permission mismatches, and answer common FAQ.',
    blocks: [
      { type: 'h2', id: 'errors', text: 'Common Discord error codes' },
      {
        type: 'table',
        headers: ['Code', 'Meaning', 'How to fix'],
        rows: [
          ['50035', 'Invalid Form Body', 'Read the exact field hint in the toast (empty URL, >4000 chars, missing label, or mixed V2/legacy fields).'],
          ['50001', 'Missing Access', 'Invite the bot to the server and grant View Channel permission.'],
          ['50013', 'Missing Permissions', 'Enable Send Messages, Embed Links, and Attach Files in the channel overrides.'],
          ['10003', 'Unknown Channel', 'Copy the Channel ID again with Developer Mode enabled.'],
          ['401', 'Unauthorized', 'Invalid Bot Token. Paste it without quotes/spaces or reset it in the Developer Portal.'],
          ['404', 'Not Found', 'Deleted Webhook URL or wrong Message ID.'],
          ['429', 'Rate Limited', 'Wait a few seconds and retry sending.'],
        ],
      },
      { type: 'h2', id: 'faq', text: 'Frequently asked questions' },
      { type: 'h3', text: 'Why does a permission fail even though the bot role has it?' },
      { type: 'p', text: 'Channel-level overrides take precedence over server roles. Open Channel Settings -> Permissions and check both the bot role and @everyone overrides for Deny (red X) flags on View Channel, Send Messages, Embed Links, or Attach Files.' },
      { type: 'h3', text: 'Why did my old #welcome-card link change to #tools/studio?' },
      { type: 'p', text: 'The welcome card editor grew into Discoder Photo Studio (a full multi-layer canvas editor), so its route was updated to /app/editor#tools/studio. Old bookmarks redirect automatically.' },
      { type: 'h3', text: 'Why does ANSI paste without colors from HTTP?' },
      { type: 'p', text: 'Some browsers strip the raw ESC (0x1b) byte when using plain clipboard fallbacks on non-HTTPS origins. Discoder uses a 3-stage raw copy event handler; on HTTPS (discoder.petto.sbs) and modern desktop browsers the ESC byte copies cleanly.' },
      { type: 'h3', text: 'Where are my tokens and drafts stored?' },
      { type: 'p', text: 'Strictly in your browser localStorage. Clearing site data removes them permanently.' },
    ],
  },
  {
    id: 'components-v2',
    group: 'features',
    icon: 'box',
    title: 'Components V2 Editor',
    summary: 'Complete block catalog with API type IDs, branching tree, multi-message sequences, and JSON payload.',
    blocks: [
      { type: 'p', text: 'Components V2 uses Discord message flag 32768 (1 << 15) to arrange structured layouts instead of plain embeds. Discoder features a branching visual tree, live Discord-accurate preview, collapsible sections, and multi-message sequences.' },
      { type: 'image', src: '/assets/docs/components-v2.png', alt: 'Components V2 visual builder', caption: 'Live Components V2 workspace with Bot Token / Webhook switch, Add to root toolbar, branching tree, and property inspector.' },
      { type: 'h2', id: 'catalog', text: 'Component catalog' },
      {
        type: 'table',
        headers: ['Block', 'API Type', 'Options & limits'],
        rows: [
          ['Container', '17', 'accent_color, spoiler toggle, nested child blocks'],
          ['Text Display', '10', 'Full Markdown + ANSI; shares 4000-char total limit per message'],
          ['Section', '9', '1-3 text blocks paired with a right-side Thumbnail or Button accessory'],
          ['Thumbnail', '11', 'URL or local drag-and-drop image, alt description, spoiler toggle'],
          ['Media Gallery', '12', 'Up to 10 images with descriptions and per-item spoiler toggles'],
          ['Separator / Divider', '14', 'Spacing (1 normal, 2 large) and visible horizontal line toggle'],
          ['File', '13', 'Local attachment (attachment://file.ext) or URL, spoiler toggle'],
          ['Collapsible', '24', 'Preview API accordion with up to 10 live expandable items'],
          ['Overflow Menu', 'Group', 'Compact menu container for secondary action groups'],
          ['Action Row', '1', 'Up to 5 buttons OR 1 select menu per row'],
          ['Button', '2', 'Styles 1-5, label, custom_id/url, emoji, disabled toggle'],
          ['Select Menus', '3 / 5 / 6 / 7 / 8', 'String, User, Role, Mentionable, and Channel menus'],
        ],
      },
      { type: 'h2', id: 'json-example', text: 'Sample payload (JSON)' },
      {
        type: 'code',
        title: 'Components V2 JSON',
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
            { "type": 10, "content": "### Welcome to Discoder\\nModern Components V2 made easy." }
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
            { "type": 2, "style": 5, "label": "Read Docs", "url": "https://discoder.petto.sbs/docs" }
          ]
        }
      ]
    }
  ]
}`,
      },
      { type: 'cta', label: 'Open Components V2', href: '/app/editor#components' },
    ],
  },
  {
    id: 'embed-builder',
    group: 'features',
    icon: 'grid',
    title: 'Classic Embed Builder',
    summary: 'Up to 10 embeds, 25 fields each, local image dropzones, link buttons, compact mode, and official limits.',
    blocks: [
      { type: 'h2', id: 'limits-table', text: 'Official Discord embed limits' },
      {
        type: 'table',
        headers: ['Field', 'Max', 'Notes'],
        rows: [
          ['Embeds per message', '10', 'Combined text across all embeds max 6000 characters'],
          ['Content (above embeds)', '2000', 'Plain message body text'],
          ['Title', '256', 'Optional clickable URL'],
          ['Description', '4096', 'Full Markdown, emojis, timestamps, and ANSI'],
          ['Fields', '25', 'Name: 256, Value: 1024, Inline donut switch'],
          ['Author name', '256', 'Optional URL and icon_url'],
          ['Footer text', '2048', 'Optional icon_url and ISO timestamp toggle'],
          ['Local file upload', '10 MB', 'Converted automatically to attachment://filename'],
        ],
      },
      { type: 'h2', id: 'features-list', text: 'Builder conveniences' },
      {
        type: 'list',
        items: [
          'Compact mode toggle in the sidebar collapses all messages at once for fast overview.',
          'Soft-3D donut toggles for Inline fields and Footer Timestamp.',
          'Drag-and-drop image upload straight into Image and Thumbnail fields.',
          'Built-in Format Toolbar with bold, italic, underline, code, spoiler, quote, mentions, timestamps, and emoji picker.',
        ],
      },
      { type: 'cta', label: 'Open Embed Builder', href: '/app/editor#embed' },
    ],
  },
  {
    id: 'workflows',
    group: 'features',
    icon: 'upload',
    title: 'Uploads, Templates & Exports',
    summary: 'Local attachments, saved templates, send history, 2x PNG capture, and multi-message JSON arrays.',
    blocks: [
      { type: 'h2', id: 'uploads', text: 'Local file & image uploads' },
      { type: 'p', text: 'Drop any image (PNG, JPG, GIF, WebP) or file up to 10 MB directly onto Discoder dropzones. Discoder previews the local object URL immediately and sends it as a real multipart attachment mapped to attachment://filename.ext.' },
      { type: 'h2', id: 'templates', text: 'Templates & send history' },
      {
        type: 'list',
        items: [
          'Templates: save full message layouts under custom names in localStorage and reload them anytime.',
          'Send history: automatically records your last 10 sent message IDs for quick copying or reloading to edit.',
          'Draft auto-save: switching between Components V2, Embeds, and Tools keeps your drafts safely stored.',
        ],
      },
      { type: 'h2', id: 'exports', text: 'JSON & PNG export' },
      {
        type: 'list',
        items: [
          'Export JSON downloads a ready-to-send Discord payload (or an array when using multi-message tabs in Components V2).',
          'Export PNG renders a sharp 2x preview image directly using html2canvas.',
        ],
      },
    ],
  },
  {
    id: 'tool-icon-maker',
    group: 'tools',
    icon: 'picture',
    title: 'Role Icon & Emoji Maker',
    summary: '553 curated icons, official full-color brands, Twemoji, 15 shapes, cutout mode, and 7-role sets.',
    blocks: [
      { type: 'h2', id: 'icon-library', text: 'Built-in 553-icon library' },
      {
        type: 'list',
        items: [
          '332 curated Phosphor solid vectors across Staff, Gaming, Music, Tech, Nature, Design, Food, Sport, and Symbols.',
          '81 official full-color Brand logos preserving original brand palettes.',
          '140 full-color Discord Twemoji vectors with live search and category chips.',
        ],
      },
      { type: 'h2', id: 'role-sets', text: 'Role sets & ZIP export' },
      { type: 'p', text: 'Design a shared shape/outline once and switch to the Role Set tab to customize 7 roles side by side with 3x2 gradient palettes, per-role Icon/Text/Same overrides, a live Discord member-list preview, and one-click ZIP export at 64, 128, 256, or 512px.' },
      { type: 'cta', label: 'Open Role Icon & Emoji Maker', href: '/app/editor#tools/icon-maker' },
    ],
  },
  {
    id: 'tool-badges',
    group: 'tools',
    icon: 'star',
    title: 'Animated Badge Maker',
    summary: '16 presets, 12 badge shapes, smooth looping animations, and sliced GIF/PNG emoji ZIP export.',
    blocks: [
      {
        type: 'list',
        items: [
          '16 handcrafted presets with clipped geometric shapes and custom fonts.',
          '12 badge shapes including scalloped Stamp, Notch, and Tag.',
          'Seamless animations: mirrored Flow gradient, cosine-faded Shine, Typing with blinking cursor, Lissajous Disco, dual-copy Scroll, and Snow.',
          'Exports real animated GIF emoji slices (.zip), static PNG slices (.zip), or uncut full banners with live profile preview.',
        ],
      },
      { type: 'cta', label: 'Open Animated Badge Maker', href: '/app/editor#tools/badges' },
    ],
  },
  {
    id: 'tool-profile-kit',
    group: 'tools',
    icon: 'user',
    title: 'Animated Profile Kit',
    summary: '16 live mini-banner presets, 8 particle effects, seamless avatar rings, and GIF/PNG ZIP export.',
    blocks: [
      { type: 'image', src: '/assets/docs/profile-kit.png', alt: 'Animated Profile Kit editor', caption: 'Live mini-banner presets, real Discord profile preview, theme color pickers, and one-click animated GIF/PNG ZIP export.' },
      {
        type: 'list',
        items: [
          '16 live animated canvas preset cards (Aurora, Sakura, Glitch, Ember, Deep sea, Tape, Blizzard, Hologram, Party, Hyperspace, Gold, Lovestruck, and more).',
          '8 particle effects including bubbles, disco, warp, and hearts.',
          'Exact-circumference seamless avatar rings (Dashes, Bars, Comet, Spin, Shine) with zero loop jumps.',
          'Exports both animated avatar and banner together in one GIF or PNG ZIP.',
        ],
      },
      { type: 'cta', label: 'Open Animated Profile Kit', href: '/app/editor#tools/profile-kit' },
    ],
  },
  {
    id: 'tool-studio',
    group: 'tools',
    icon: 'layers',
    title: 'Discoder Photo Studio',
    summary: 'Photoshop-style multi-layer editor for welcome cards, avatars, banners, and thumbnails.',
    blocks: [
      { type: 'image', src: '/assets/docs/studio-layers.png', alt: 'Discoder Photo Studio layer stack', caption: 'Layer stack with visibility, lock, reorder, duplicate, delete, and direct drag/resize/rotate canvas handles.' },
      { type: 'image', src: '/assets/docs/studio-canvas.png', alt: 'Discoder Photo Studio canvas and donut toggles', caption: 'Canvas tab showing starter templates, size presets, and the soft-3D ring/donut toggles matching Studio accent color.' },
      { type: 'h2', id: 'studio-features', text: 'Core studio tools' },
      {
        type: 'list',
        items: [
          'Layer stack: add Text, Shape, Avatar, Icon/Brand, or Image layers with visibility, lock, reorder, duplicate, and delete controls.',
          'Direct canvas manipulation: drag, resize corners, rotate handle, and magnetic center snapping.',
          'Working Undo/Redo history (Ctrl+Z / Ctrl+Y) capturing pre-drag and debounced edits cleanly.',
          'Adjustments & FX: 10 blend modes, 8 filter looks, full shadow controls, masks, transparent background, and rule-of-thirds Grid.',
          'Project workflow: Save/Open .json project files and export PNG, JPEG, or WebP at 1x or 2x HD (plus Copy PNG).',
        ],
      },
      { type: 'cta', label: 'Open Discoder Photo Studio', href: '/app/editor#tools/studio' },
    ],
  },
  {
    id: 'tool-server-splitter',
    group: 'tools',
    icon: 'globe',
    title: 'Server Kit & Emoji Splitter',
    summary: 'Matching animated server icons + 960x540 invite banners, plus customizable emoji grid slicing.',
    blocks: [
      { type: 'h2', id: 'server-kit', text: 'Server Kit (#tools/server-kit)' },
      { type: 'image', src: '/assets/docs/server-kit.png', alt: 'Server Kit animated icon and splash banner', caption: 'Animated 512px server icon and matching 960x540 invite splash banner ready to export as GIF or PNG ZIP.' },
      { type: 'p', text: 'Design matching animated 512px server icons and 960x540 invite splash banners with custom ring colors, draggable banner text, 8 ring styles, 4 background animations, 5 overlays, and 8 particle systems. Export as real GIF/PNG ZIP.' },
      { type: 'cta', label: 'Open Server Kit', href: '/app/editor#tools/server-kit' },
      { type: 'h2', id: 'emoji-splitter', text: 'Emoji Grid Splitter (#tools/emoji-splitter)' },
      { type: 'image', src: '/assets/docs/emoji-splitter.png', alt: 'Emoji Grid Splitter editor', caption: 'Live filters, tile rounding, border controls, chat preview, and ZIP export for custom emoji grids.' },
      { type: 'p', text: 'Pan with drag, zoom with scroll wheel, flip/rotate, tweak brightness/contrast/saturation, round/trim/border tiles, add text overlays, preview in Discord chat, copy emoji codes, and export tiles at 64, 128, 256, 320, or 512px.' },
      { type: 'cta', label: 'Open Emoji Grid Splitter', href: '/app/editor#tools/emoji-splitter' },
    ],
  },
  {
    id: 'tool-utilities',
    group: 'tools',
    icon: 'hammer',
    title: 'Everyday Utility Tools',
    summary: 'ANSI Colored Text, Embed Links, Webhook Info, Timestamp Generator, and Snowflake Decoder.',
    blocks: [
      {
        type: 'table',
        headers: ['Tool', 'Route', 'What it does'],
        rows: [
          ['ANSI Colored Text', '/app/editor#tools/colored-text', 'Live-colored editor with fg/bg colors, bold, dim, underline, presets, and 3-stage ESC copy.'],
          ['Embed Links', '/app/editor#tools/embed-links', 'Stateless OpenGraph preview URLs (/e/[data]) plus raw HTML meta tags.'],
          ['Webhook Info', '/app/editor#tools/webhook-info', 'Inspect webhook avatar, name, type, channel ID, and server ID.'],
          ['Timestamp Generator', '/app/editor#tools/timestamps', 'Generate all dynamic <t:...> styles with timezone search and Unix sync.'],
          ['Snowflake Decoder', '/app/editor#tools/snowflake', 'Decode Discord IDs to timestamp, worker, process, increment, and 64-bit binary.'],
        ],
      },
      { type: 'cta', label: 'Browse All 11 Tools', href: '/app/editor#tools' },
    ],
  },
  {
    id: 'api-self-host',
    group: 'developers',
    icon: 'settings',
    title: 'API Routes & Self-Hosting',
    summary: 'All 7 stateless Astro endpoints, local setup, production build, and Cloudflare Pages deploy.',
    blocks: [
      { type: 'h2', id: 'endpoints', text: 'Server API endpoints' },
      {
        type: 'table',
        headers: ['Method', 'Path', 'Description'],
        rows: [
          ['GET', '/api/bot-info', 'Returns bot username and avatar for preview using Bot Token header.'],
          ['POST', '/api/send', 'Sends Components V2 messages via Bot Token (supports multipart local files).'],
          ['POST', '/api/send-webhook', 'Sends Components V2 messages via Webhook with with_components=true.'],
          ['POST', '/api/embed-send', 'Sends classic Embed messages via Bot Token or Webhook.'],
          ['POST', '/api/edit', 'Edits an existing message sent by the bot or webhook.'],
          ['POST', '/api/restore', 'Fetches an existing Discord message JSON back into the editor.'],
          ['POST', '/api/webhook-info', 'Fetches public metadata for a Discord webhook URL.'],
        ],
      },
      { type: 'h2', id: 'local-dev', text: 'Run locally' },
      {
        type: 'code',
        title: 'Clone, install, and build',
        code: `git clone https://github.com/PettoBot/discoder.git
cd discoder
npm install
npm run dev
npm run build`,
      },
      { type: 'h2', id: 'deploy', text: 'Deploy to Cloudflare Pages' },
      { type: 'p', text: 'Connect the repository in Cloudflare Pages with Framework preset Astro, Build command npm run build, and Output directory dist. No environment variables are required. If using pnpm, run pnpm install locally once so pnpm-lock.yaml includes gifenc.' },
    ],
  },
  {
    id: 'privacy',
    group: 'developers',
    icon: 'eye',
    title: 'Privacy & Security',
    summary: 'How Discoder handles tokens, webhooks, drafts, and open-source licensing.',
    blocks: [
      {
        type: 'list',
        items: [
          'Zero database: Discoder has no user accounts, no analytics tracking credentials, and no stored message database.',
          'Browser storage only: tokens, webhook URLs, drafts, templates, send history, and UI preferences are saved in localStorage.',
          'Direct pass-through: /api/ routes forward requests straight to Discord API v10 and discard request bodies immediately.',
          'Open source under the MIT License (Copyright 2026 Liam). Governed by Discoder own Terms (/terms), Privacy Policy (/privacy), and Security Policy (/security).',
        ],
      },
    ],
  },
  {
    id: 'changelog',
    group: 'developers',
    icon: 'list',
    title: 'Full Changelog',
    summary: 'Every Discoder release from v2.1.0 back to v1.0.0.',
    blocks: [
      { type: 'image', src: '/assets/docs/docs-overview.png', alt: 'Discoder /docs portal', caption: 'The 3-column Discoder v2.1 documentation portal with instant Ctrl+K search and localized content.' },
      {
        type: 'table',
        headers: ['Version', 'Date', 'Highlights'],
        rows: [
          ['v2.1.1', '2026-12-27', 'Security & API hardening (strict webhook URL & Snowflake validation, optional allowed_mentions for embeds, updated User-Agent), Petto emoji ID fix, smart weighted /docs search w/ zero overflow, compact deduplicated toasts, global custom confirm modal, continuous rounded Component Tree connectors, 2x2 mobile footer w/ 20px margins, 703 KB unused SVGs removed, and zero tsc errors.'],
          ['v2.1.0', '2026-12-27', 'Rebrand to Discoder, new 3D amber cat & 2D outline icons, discoder.petto.sbs SEO + og.png, unified /app/editor#components|embed|tools router, soft 3D donut switches, cloudy 3D polish, #tools/studio rename, and this complete 21-page /docs portal translated into EN/ES/PT with screenshots.'],
          ['v2.0.0', '2026-12-27', 'Discoder Photo Studio w/ working Undo/Redo, 553-icon library (Phosphor + 81 color brands + 140 Twemoji), Role Icon & Emoji Maker, Animated Badge Maker, Profile Kit, Server Kit, Emoji Splitter, ANSI editor, Timestamp/Snowflake/Webhook/Embed Links tools, collapsible sidebar, File/Collapsible/Overflow blocks, and spotlight tour.'],
          ['v1.6.0', '2026-10-29', 'Components V2 support in Petto dashboard button & #import= links; V2 edit cleanup and clearer notices.'],
          ['v1.5.0', '2026-09-30', 'Petto button exporting messages in URL fragment codes (#import=p1./p2.).'],
          ['v1.4.0', '2026-09-30', 'Responsive mobile layout with bottom tabs, sheet modals, refreshed tutorial, and Petto integration.'],
          ['v1.3.1', '2026-06-17', 'Reply To support, 2x PNG export via html2canvas, and auto bot avatar fetch.'],
          ['v1.3.0', '2026-06-15', 'Classic Embed Builder, appearance modal, mention/time/emoji picker, history, templates, diff, format toolbar, compact mode.'],
          ['v1.2.0', '2026-06-15', 'Multi-message sequence tabs, 4000-char live counter, and 50035 pre-send validations.'],
          ['v1.1.1', '2026-06-15', 'Interactive buttons/selects preview and vector UI icons.'],
          ['v1.1.0', '2026-06-15', 'Webhook V2 support (with_components=true), threads, edit, and restore message.'],
          ['v1.0.0', '2026-05-15', 'Initial release: Components V2, Bot Token mode, live preview, Export JSON, and URL state.'],
        ],
      },
    ],
  },
];
