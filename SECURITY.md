# Security Policy

Discoder takes user privacy and credential safety seriously. Thank you for helping keep the community safe.

## Supported Versions

| Version | Supported |
|---|---|
| `2.1.x` (latest `master`) | Yes |
| `2.0.x` | Security fixes only (upgrade to `2.1.x`) |
| `< 2.0.0` | No |

## Reporting a Vulnerability

Please **do not** open a public GitHub issue, pull request, or Discord message for security vulnerabilities.

Report vulnerabilities privately through one of these channels:

- **GitHub Security Advisories (preferred):** https://github.com/PettoBot/discoder/security/advisories/new
- **Email:** juliancamilparratrujillo@gmail.com

Please include:

1. A clear summary of the vulnerability and its potential impact.
2. Affected route, endpoint, or component.
3. Step-by-step reproduction instructions or a minimal proof of concept.
4. Any suggested remediation (optional).

### Response Targets

- **Acknowledgement:** within 72 hours.
- **Initial triage and severity assessment:** within 7 days.
- **Fix or mitigation:** prioritized based on severity once reproduced.

## Scope

In scope:
- XSS, CSRF, injection, or SSRF in `src/` or `src/pages/api/`.
- Exposure, logging, or unintended persistence of Discord Bot Tokens or Webhook URLs.
- Supply-chain or dependency vulnerabilities affecting builds or runtime.
- Open redirects or broken URL validation.

Out of scope:
- Vulnerabilities inside Discord's own API or third-party hosting providers.
- Abuse performed with a user's own legitimately entered credentials.
- Automated scanner reports without reproducible impact.

## Credential Handling & Architecture

- Discoder stores bot tokens, webhook URLs, templates, drafts, and UI preferences solely in browser `localStorage`.
- API routes under `src/pages/api/` act as stateless proxies to Discord and never persist tokens, webhook URLs, or message payloads.
- Always prefer Webhooks over Bot Tokens whenever possible. Rotate any token immediately in the Discord Developer Portal if you suspect exposure.
- Never commit `.env` files, tokens, or webhook URLs to issues or pull requests.
