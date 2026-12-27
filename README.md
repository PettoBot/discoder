<p align="center">
  <img src="public/discoder-icon.png" width="112" alt="Discoder" />
</p>

<h1 align="center">Discoder</h1>

<p align="center">
  Visual studio for Discord <strong>Components V2</strong>, <strong>Embeds</strong>, and creative <strong>Utility Tools</strong>.
  <br />
  <a href="https://discoder.petto.sbs/app/editor#components"><strong>discoder.petto.sbs</strong></a>
</p>

<p align="center">
  <img src="public/og.png" alt="Discoder preview" width="840" />
</p>

---

## Routes

Everything runs inside one fast workspace at **`/app/editor`**:

| Route | Section |
|---|---|
| `/` | Landing homepage with live embed sandbox, feature showcase, 11-tool grid, FAQ, and legal footer |
| `/app/editor#components` | **Components V2** message builder |
| `/app/editor#embed` | Classic **Embed Builder** |
| `/app/editor#tools` | **Utility Tools** overview |
| `/app/editor#tools/icon-maker` | Role Icon & Emoji Maker (553 icons, brands, Twemoji, Role Sets) |
| `/app/editor#tools/badges` | Animated Badge Maker (16 presets, 12 shapes, GIF/PNG ZIP) |
| `/app/editor#tools/profile-kit` | Animated Profile Kit (16 live presets, 8 particles, GIF/PNG ZIP) |
| `/app/editor#tools/studio` | **Discoder Photo Studio** (multi-layer editor, Undo/Redo, filters, JSON) |
| `/app/editor#tools/server-kit` | Server Icon & 960x540 Invite Banner Kit |
| `/app/editor#tools/emoji-splitter` | Emoji Grid Splitter (2x2, 3x3, strips, custom grids) |
| `/app/editor#tools/colored-text` | Live-colored ANSI Text Generator |
| `/app/editor#tools/embed-links` | Shareable OpenGraph Embed Links |
| `/app/editor#tools/webhook-info` | Discord Webhook Inspector |
| `/app/editor#tools/timestamps` | Dynamic Timestamp Generator (10 formats) |
| `/app/editor#tools/snowflake` | Snowflake ID Decoder & Encoder |
| `/docs` | Complete searchable documentation portal (EN / ES / PT) |

Legacy URLs (`/`, `/embed`, `/tools`, `/tools#welcome-card`, `#import=...`, `#state`) automatically route to the matching view.

---

## Part of Petto

Discoder is a [Petto](https://petto.sbs) open-source project maintained by [Discoder & Contributors](https://discoder.petto.sbs/contributors). It is a web tool, not a bot: you do not invite it to a server and it has no slash commands.

- [Contributors](https://discoder.petto.sbs/contributors)
- [Report a Bug](https://discoder.petto.sbs/report)
- [Terms of Service](https://discoder.petto.sbs/terms)
- [Privacy Policy](https://discoder.petto.sbs/privacy)
- [Security Policy](https://discoder.petto.sbs/security)

### Privacy & credentials

- Bot tokens, channel IDs, webhook URLs, drafts, templates, and preferences stay strictly in your browser (`localStorage`).
- API routes under `src/pages/api/` forward requests directly to Discord with no database and no logging of tokens or webhook URLs.
- Prefer webhooks whenever possible. Treat bot tokens like passwords and rotate them in the Discord Developer Portal if exposed.
- Sending to Petto encodes the message in the URL fragment (`#import=<code>`), which browsers never transmit to servers.

---

## Features

### Message Builders

| Feature | Embed Builder | Components V2 |
|---|---|---|
| Classic embeds (author, title, fields, images, footer) | Yes | - |
| Components V2 (Container, Section, Gallery, File, Collapsible, Overflow Menu) | - | Yes |
| Action Rows (buttons, link buttons, select menus) | Link buttons | All types |
| Local drag-and-drop image & file uploads | Yes | Yes |
| Live Discord preview with Twemoji & ANSI | Yes | Yes |
| Webhook & Bot Token sending + thread/reply/edit | Yes | Yes |
| Auto-saved drafts, templates, history, import, diff | Yes | Yes |
| PNG (2x) and JSON export | Yes | Yes |
| Multi-message sequence & 4000-character counter | - | Yes |

### Creative & Utility Suite

- **Role Icon & Emoji Maker** - 553 curated icons (Phosphor vectors, 81 full-color brand logos, 140 Discord Twemoji), 15 shapes, cutout mode, outlines, custom backgrounds, and 7-role sets with live member-list preview and ZIP export.
- **Animated Badge Maker** - 16 style presets, 12 badge shapes, smooth looping animations (`Flow`, `Shine`, `Typing`, `Disco`, `Scroll`, `Snow`), and sliced animated GIF/PNG ZIP exports.
- **Animated Profile Kit** - 16 animated presets with live mini-banners, 8 particle systems, seamless avatar rings (`Dashes`, `Bars`, `Comet`, `Spin`, `Shine`), and GIF/PNG ZIP export.
- **Discoder Photo Studio** - Multi-layer canvas editor for welcome cards, avatars, banners, and thumbnails with drag/resize/rotate handles, magnetic snapping, Undo/Redo, blend modes, filter looks, shadows, masks, rule-of-thirds grid, JSON project save/load, and 1x/2x PNG/JPEG/WebP export.
- **Server Kit** - Fully customizable animated server icon (512px) and 960x540 invite splash banner exported together in one ZIP.
- **Emoji Splitter** - Crop, pan, zoom, flip, filter, and slice any image into emoji grids with chat preview and ZIP download.
- **ANSI Text, Embed Links, Webhook Info, Timestamps, Snowflake Decoder** - Fast everyday Discord utilities with zero external database needed.

### Editor Highlights

- **Languages:** English (`en`), Spanish (`es`), and Portuguese (`pt-BR`) with SVG flags.
- **Soft 3D UI:** Collapsible sidebar with the 2D white-outline cat icon, ring/donut 3D toggle switches keeping each editor's accent color, and soft pillowy depth across controls.
- **Markdown supported:** headings, bold, italic, underline, strikethrough, inline code, code blocks, `ansi` colored blocks, spoilers, quotes, small text (`-#`), custom emojis (`<:name:id>`, `<a:name:id>`), mentions, timestamps, and `<id:X>` server links.

---

## Tech Stack

- [Astro](https://astro.build) (SSR with Cloudflare adapter)
- [React](https://react.dev)
- TypeScript, CSS custom properties, `gifenc`, `sharp`, HTML5 Canvas
- Zero external database

---

## Local Development

Requires **Node.js 22.12+** and **npm** (or **pnpm**).

```bash
git clone https://github.com/PettoBot/discoder.git
cd discoder
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Output is generated in `dist/`.

---

## Deploy to Cloudflare Pages

1. Connect the repository in [Cloudflare Pages](https://pages.cloudflare.com).
2. Set Framework preset to **Astro**, Build command to `npm run build`, and Output directory to `dist`. If deploying with `pnpm`, run `pnpm install` once locally to update `pnpm-lock.yaml` with `gifenc`.
3. Point your custom domain (`discoder.petto.sbs`) to the Pages project. No environment variables are required.

---

## Changelog

### v2.1.0 - 2026-12-27

- **Landing Homepage (`/`)** - Added a dedicated, localized (`en`, `es`, `pt`) landing page with a live editable embed sandbox, real screenshot showcase, 11-tool grid, open-source privacy banner, FAQ, and full legal footer.
- **Complete Documentation (`/docs`)** - 3-column documentation portal with 21 structured pages fully translated into EN/ES/PT with zoomable screenshots, `Ctrl+K` search, step-by-step guides, code snippets, troubleshooting/FAQ, Prev/Next pagination, and sticky TOC covering Components V2, Embed Builder, Markdown/ANSI, Webhook vs Bot sending, all 11 creative tools, all 7 API routes, privacy, self-hosting, and full changelog.
- **Rebrand to Discoder** - Renamed the entire app to **Discoder**, introduced the soft 3D amber cat main icon, crisp 2D white-outline cat for the collapsed sidebar, and generated a new `public/og.png`.
- **Domain `discoder.petto.sbs`** - Added shared `SeoHead.astro` with canonical tags, Open Graph, Twitter Cards, `WebApplication` JSON-LD, `robots.txt`, and `sitemap.xml`.
- **Unified `/app/editor` URLs** - Zero-reload hash navigation across `#components`, `#embed`, `#tools`, and `#tools/<tool>`, with automatic redirects from `/`, `/embed`, `/tools`, and legacy `#welcome-card`.
- **Soft 3D donut switches** - Unified ring-style 3D pill switches across builders, sidebar, Embed Links, and every utility editor while preserving each tool's accent color.
- **Cloudy 3D UI polish** - Soft pillowy depth on logo badge, buttons, cards, tabs, inputs, tree nodes, and matching ring slider thumbs.
- **Renamed `#studio` hash** - Discoder Photo Studio now uses `#tools/studio`.

### v2.0.0 - 2026-12-27

- **Discoder Photo Studio** - Multi-layer editor with layers, drag/resize/rotate handles, fixed Undo/Redo history, blend modes, filter looks, shadows, masks, grid overlay, JSON save/open, and 1x/2x PNG/JPEG/WebP export.
- **553 Curated Icons** - Combined Phosphor vectors, 81 official full-color brand logos, and 140 Discord Twemoji with category chips and live search.
- **Role Icon & Emoji Maker** - 15 shapes, cutout mode, outlines, image backgrounds, 7-role horizontal sets, real member-list preview, and ZIP export.
- **Animated Badge Maker** - 16 presets, 12 shapes, seamless Flow, Shine, Typing, Disco, Scroll, and Snow animations, plus GIF/PNG ZIP slicing.
- **Animated Profile Kit** - 16 presets with live mini-banners, 8 particles, seamless rings (`Dashes`, `Bars`, `Comet`, `Spin`, `Shine`), and GIF/PNG ZIP export.
- **Server Kit & Emoji Splitter** - Customizable animated server icon + 960x540 invite splash banner and grid image splitter with chat preview.
- **Utility Tools** - Live-colored ANSI editor with robust ESC clipboard copy, 10-format Timestamp Generator, Snowflake Decoder, Webhook Info, and Embed Links.
- **Sidebar, Components V2 & Tour** - Collapsible sidebar, `File`, `Collapsible`, and `Overflow Menu` blocks, branching component tree, drag-and-drop uploads, custom emoji hints, plain-English webhook error messages, and spotlight onboarding tour.

### v1.6.0 - 2026-10-29

- Components V2 support in the Petto dashboard button and `#import=` links.
- Editing a message into Components V2 clears incompatible legacy text/embeds.
- Clearer webhook warnings and V2 detection when editing in Embed Builder.

### v1.5.0 - 2026-09-30

- Added Petto button to send messages via `#import=` URL fragment codes.
- Import modal accepts Petto dashboard share codes alongside raw Discord JSON.

### v1.4.0 - 2026-09-30

- Responsive mobile layout with bottom tabs and bottom-sheet modals.
- Refreshed interactive tutorial.
- Joined the Petto ecosystem (`petto.sbs`).

### v1.3.1 - 2026-06-17

- Added `REPLY TO` message ID support in both builders.
- Direct 2x PNG export via `html2canvas`.
- Automatic bot avatar and username fetch in Bot Token mode.

### v1.3.0 - 2026-06-15

- Dedicated classic Embed Builder with link buttons, webhook/bot modes, and appearance modal.
- Mention, timestamp, and searchable emoji picker.
- Send history, local templates, Discord JSON import, diff viewer, format toolbar, and compact mode.

### v1.2.0 - 2026-06-15

- Multi-message sequence tabs and JSON array export.
- Live 4000-character limit counter per node and per message.
- Pre-send validations for Discord error 50035.

### v1.1.1 - 2026-06-15

- Interactive button hover and functional select menu previews.
- Replaced decorative UI emojis with vector icons.

### v1.1.0 - 2026-06-15

- Full Components V2 webhook support (`with_components=true`, API v10).
- Thread ID, edit message, restore message, and webhook preview.

### v1.0.0 - 2026-05-15

- Initial release: Components V2, Bot Token mode, live preview, JSON export, and URL state.

---

## Community & Governance

- [Contributing Guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)
- [Support](SUPPORT.md)

---

## License

[MIT](LICENSE) © 2026 Discoder &amp; Contributors
