export const DISCORD_USER_AGENT = 'Discoder (https://discoder.petto.sbs, 2.1.1)';

const SNOWFLAKE_RE = /^\d{17,22}$/;
const WEBHOOK_PATH_RE = /^\/api\/(?:v\d+\/)?webhooks\/\d+\/[A-Za-z0-9_-]+$/;
const WEBHOOK_HOSTS = new Set(['discord.com', 'discordapp.com']);

export function isSnowflake(value: unknown): value is string {
  return typeof value === 'string' && SNOWFLAKE_RE.test(value.trim());
}

/**
 * Validates and parses a Discord webhook URL using WHATWG URL parsing.
 * Preserves valid query params (such as thread_id) and rejects non-Discord
 * hosts, extra path segments, or malformed URLs.
 */
export function parseDiscordWebhookUrl(raw: unknown): URL | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;
  if (!WEBHOOK_HOSTS.has(parsed.hostname.toLowerCase())) return null;
  if (parsed.username || parsed.password || parsed.port) return null;
  // Strip trailing slash only when validating the webhook path
  const normalizedPath = parsed.pathname.replace(/\/+$/, '');
  if (!WEBHOOK_PATH_RE.test(normalizedPath)) return null;
  parsed.pathname = normalizedPath;
  parsed.hash = '';
  return parsed;
}
