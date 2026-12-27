# Contributing to Discoder

Thanks for helping improve Discoder! Every contribution counts, whether you fix a bug, refine a translation, improve documentation, or build a new feature.

By participating in this project, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Requirements

- **Node.js** `>= 22.19.0`
- **npm** (or **pnpm** 10+)
- **Git**

## Local Setup

```bash
git clone https://github.com/PettoBot/discoder.git
cd discoder
npm install
npm run dev
```

For production verification:

```bash
npm run build
```

If you add or update dependencies, keep `package.json` and `pnpm-lock.yaml` in sync so Cloudflare Workers Builds succeeds.

## Branch and Pull Request Workflow

1. Fork the repository or create a descriptive branch from the latest `master`:
   - `fix/<short-name>` or `fix-security-and-more` for bug fixes and security hardening.
   - `feat/<short-name>` or `new-features-and-more` for new features and enhancements.
   - `docs/<short-name>` for documentation and translation updates.
2. Keep pull requests focused and easy to review.
3. Use clear conventional commit prefixes (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`).
4. Never push directly to `master` or bypass required CI checks (`build` and Cloudflare preview deploy).
5. Pull requests are integrated with **merge commits** so every contributor's commit history is preserved and credited on GitHub and on `/contributors`.

## Coding and UI Guidelines

- Reuse shared components before creating new ones:
  - Toggle switches: `src/components/UiSwitch.tsx`
  - Select dropdowns: `src/components/UiSelect.tsx`
  - Icons: `src/components/Icons.tsx` (`<Fi name="..." size={16} />`)
  - Auto-sizing textareas: `src/components/AutoTextarea.tsx`
- Keep design aligned with Discoder's flat dark Discord palette (`#1e1f22` / `#2b2d31`, amber accent `#fab438` for brand and focus, green `#2d7d46` for primary confirm actions, red for destructive actions).
- Avoid hardcoding native OS `<select>` elements; use `UiSelect` so dropdowns stay consistent across desktop and mobile.
- Ensure sticky layouts remain intact (`overflow-x: clip`, avoid locking `body` overflow on scrollable landing/legal pages).

## Localization (EN / ES / PT)

- Keep user-facing copy aligned across English (`en`), Spanish (`es`), and Portuguese (`pt-BR`).
- Do not translate Discord command syntax, placeholders (`{user}`, `{ts}`), or custom emoji IDs (`<:name:id>`).

## Privacy and Security Rules

- Never commit `.env` files, Discord Bot Tokens, Webhook URLs, or personal credentials.
- All user drafts, tokens, and webhooks must stay strictly in browser `localStorage` unless the user explicitly sends a request via the stateless API routes under `src/pages/api/`.
- Report security vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## Before Submitting Your PR

- [ ] `npm run build` exits with code `0` locally.
- [ ] No secrets, tokens, or webhook URLs are included in code, screenshots, or PR text.
- [ ] Affected routes were checked in dark mode (`/`, `/app/editor#components`, `#embed`, `#tools`, `/docs`, `/report`, `/contributors`, `/404`).
- [ ] Strings are updated in `en`, `es`, and `pt` where applicable.
- [ ] Related docs or sitemap entries are updated for new routes.
