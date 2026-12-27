# Security Policy

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, report vulnerabilities privately through one of these channels:
- **GitHub Security Advisories:** https://github.com/PettoBot/discoder/security/advisories/new
- **Email:** juliancamilparratrujillo@gmail.com

Include:
1. A clear description of the issue and potential impact.
2. Steps or proof of concept to reproduce.
3. Suggested fix if you have one.

We will review and respond as soon as possible.

## Credential Handling

- Discoder stores bot tokens, webhook URLs, templates, and drafts solely in browser `localStorage`.
- API routes under `src/pages/api/` forward requests directly to Discord and do not persist credentials or messages.
- Never commit `.env` files, bot tokens, or webhook URLs to pull requests.
