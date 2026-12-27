## Summary

Describe what changed and why.

## Type of Change

- [ ] Bug fix (`fix`)
- [ ] New feature or enhancement (`feat`)
- [ ] Documentation or translation (`docs`)
- [ ] Security or repository hardening (`chore` / `security`)
- [ ] Refactor or visual polish (`refactor` / `style`)

## Affected Routes / Areas

- [ ] `/` (Landing page)
- [ ] `/app/editor#components` (Components V2)
- [ ] `/app/editor#embed` (Embed Builder)
- [ ] `/app/editor#tools` (Utility Tools / Photo Studio)
- [ ] `/docs` (Documentation)
- [ ] `/contributors`, `/report`, `/404`, `/terms`, `/privacy`, `/security`
- [ ] `src/pages/api/*` (Stateless API proxy)

## Verification Checklist

- [ ] `npm run build` passes locally with exit code `0`
- [ ] No secrets, `.env` files, bot tokens, or webhook URLs included
- [ ] User-facing copy aligned across `en`, `es`, and `pt` (when applicable)
- [ ] Reused shared components (`UiSwitch`, `UiSelect`, `Fi`, `AutoTextarea`) instead of duplicating controls
- [ ] Tested affected routes in dark mode (and mobile viewport if layout changed)
- [ ] If dependencies changed, `pnpm-lock.yaml` is synced with `package.json`

## Screenshots / Notes

Attach dark-mode screenshots or links if this PR changes visible UI.
