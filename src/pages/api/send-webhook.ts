import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { webhookUrl, components, allowedMentions } = await request.json() as any;

    if (
      !webhookUrl ||
      typeof webhookUrl !== 'string' ||
      !webhookUrl.match(/^https:\/\/(discord\.com|discordapp\.com)\/api\/webhooks\/\d+\/.+/)
    ) {
      return new Response(JSON.stringify({ error: 'Invalid webhook URL.' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    if (!components || !Array.isArray(components) || components.length === 0) {
      return new Response(JSON.stringify({ error: 'No components to send.' }), {
        status: 400, headers: { 'Content-Type': 'application/json' },
      });
    }

    const body: any = {
      flags: 1 << 15,
      components,
      allowed_mentions: allowedMentions
        ? { parse: ['everyone', 'roles', 'users'] }
        : { parse: [] },
    };

    const res = await fetch(`${webhookUrl}?wait=true&with_components=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
