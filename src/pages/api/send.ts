import type { APIRoute } from 'astro';
import { DISCORD_USER_AGENT, isSnowflake } from '../../lib/discordApi';

export const POST: APIRoute = async ({ request }) => {
  const ct = (s: unknown) => new Response(JSON.stringify(s), { headers: { 'Content-Type': 'application/json' } });

  try {
    const contentType = request.headers.get('content-type') || '';
    let body: {
      components: unknown[];
      channelId: string;
      token: string;
      allowedMentions: boolean;
      replyId?: string;
      attachments?: Array<{ id: number; filename: string }>;
    };
    let incomingForm: FormData | null = null;

    if (contentType.includes('multipart/form-data')) {
      incomingForm = await request.formData();
      const raw = incomingForm.get('payload');
      if (typeof raw !== 'string') {
        return new Response(JSON.stringify({ error: 'Missing payload in multipart/form-data.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
      }
      body = JSON.parse(raw);
    } else {
      body = await request.json();
    }

    const { components, channelId, token, allowedMentions, replyId, attachments } = body;
    if (!token?.trim() || !channelId?.trim() || !components?.length) {
      return new Response(JSON.stringify({ error: 'Missing required fields: token, channelId, or components.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    if (!isSnowflake(channelId)) {
      return new Response(JSON.stringify({ error: 'Invalid Discord channel ID.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    if (replyId?.trim() && !isSnowflake(replyId)) {
      return new Response(JSON.stringify({ error: 'Invalid reply message ID.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    const payload: Record<string, unknown> = {
      flags: 1 << 15,
      components,
      allowed_mentions: allowedMentions
        ? { parse: ['everyone', 'roles', 'users'] }
        : { parse: [] },
    };
    if (replyId?.trim()) payload.message_reference = { message_id: replyId.trim(), fail_if_not_exists: false };

    let res: Response;
    if (incomingForm && Array.isArray(attachments) && attachments.length > 0) {
      payload.attachments = attachments;
      const outForm = new FormData();
      outForm.append('payload_json', JSON.stringify(payload));
      attachments.forEach((_, idx) => {
        const file = incomingForm!.get(`files[${idx}]`);
        if (file instanceof File) {
          outForm.append(`files[${idx}]`, file, file.name);
        }
      });
      res = await fetch(`https://discord.com/api/v10/channels/${channelId.trim()}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bot ${token.trim()}`,
          'User-Agent': DISCORD_USER_AGENT,
        },
        body: outForm,
      });
    } else {
      res = await fetch(`https://discord.com/api/v10/channels/${channelId.trim()}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bot ${token.trim()}`,
          'Content-Type': 'application/json',
          'User-Agent': DISCORD_USER_AGENT,
        },
        body: JSON.stringify(payload),
      });
    }

    const data = await res.json() as Record<string, unknown>;
    if (!res.ok) {
      return new Response(JSON.stringify({ error: String(data.message || 'Discord error'), code: data.code, errors: data.errors, details: data.errors }), { status: res.status, headers: { 'Content-Type': 'application/json' } });
    }

    return ct({ ok: true, id: data.id });
  } catch (e) {
    return new Response(JSON.stringify({ error: `Internal error: ${e}` }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
};
