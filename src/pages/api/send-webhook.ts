import type { APIRoute } from 'astro';
import { DISCORD_USER_AGENT, parseDiscordWebhookUrl } from '../../lib/discordApi';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { webhookUrl, components, allowedMentions } = await request.json() as any;
    const parsedUrl = parseDiscordWebhookUrl(webhookUrl);

    if (!parsedUrl) {
      return new Response(JSON.stringify({ error: 'Invalid webhook URL.' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!components || !Array.isArray(components) || components.length === 0) {
      return new Response(JSON.stringify({ error: 'No components to send.' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    parsedUrl.searchParams.set('wait', 'true');
    parsedUrl.searchParams.set('with_components', 'true');

    const body: any = {
      flags: 1 << 15,
      components,
      allowed_mentions: allowedMentions
        ? { parse: ['everyone', 'roles', 'users'] }
        : { parse: [] },
    };

    const res = await fetch(parsedUrl.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': DISCORD_USER_AGENT },
      body: JSON.stringify(body),
    });

    if (res.status === 204) {
      return new Response(JSON.stringify({ id: 'webhook' }), { headers: { 'Content-Type': 'application/json' } });
    }

    const raw = await res.text();
    let data: any = {};
    try { data = JSON.parse(raw); } catch { /* non-json */ }

    if (!res.ok) {
      const errMsg = data.message
        ? String(data.message)
        : `Error ${res.status}: ${raw.slice(0, 200)}`;
      return new Response(JSON.stringify({ error: errMsg, code: data.code, errors: data.errors }), {
        status: res.status, headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500, headers: { 'Content-Type': 'application/json' },
    });
  }
};
