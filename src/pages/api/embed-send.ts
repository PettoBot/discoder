import type { APIRoute } from 'astro';
import { DISCORD_USER_AGENT, isSnowflake } from '../../lib/discordApi';

export const POST: APIRoute = async ({ request }) => {
  const json = (s: unknown, status = 200) =>
    new Response(JSON.stringify(s), { status, headers: { 'Content-Type': 'application/json' } });

  try {
    const contentType = request.headers.get('content-type') || '';
    let body: {
      content?: string; embeds: unknown[]; components?: unknown[];
      channelId: string; token: string;
      messageId?: string; threadId?: string; replyId?: string;
      username?: string; avatar_url?: string;
      allowedMentions?: boolean;
      attachments?: Array<{ id: number; filename: string }>;
    };
    let incomingForm: FormData | null = null;

    if (contentType.includes('multipart/form-data')) {
      incomingForm = await request.formData();
      const raw = incomingForm.get('payload');
      if (typeof raw !== 'string') {
        return json({ error: 'Missing payload in multipart/form-data.' }, 400);
      }
      body = JSON.parse(raw);
    } else {
      body = await request.json();
    }
    const { content, embeds, components, channelId, token, messageId, threadId, replyId, username, avatar_url, allowedMentions, attachments } = body;

    if (!token?.trim() || !channelId?.trim()) {
      return json({ error: 'Missing required fields: token or channelId.' }, 400);
    }
    if (!isSnowflake(channelId)) {
      return json({ error: 'Invalid Discord channel ID.' }, 400);
    }
    if (messageId?.trim() && !isSnowflake(messageId)) {
      return json({ error: 'Invalid Discord message ID.' }, 400);
    }
    if (threadId?.trim() && !isSnowflake(threadId)) {
      return json({ error: 'Invalid Discord thread ID.' }, 400);
    }
    if (replyId?.trim() && !isSnowflake(replyId)) {
      return json({ error: 'Invalid Discord reply message ID.' }, 400);
    }

    const payload: Record<string, unknown> = { embeds };
    if (content?.trim()) payload.content = content;
    if (Array.isArray(components) && components.length > 0) payload.components = components;
    if (username?.trim()) payload.username = username;
    if (avatar_url?.trim()) payload.avatar_url = avatar_url;
    if (typeof allowedMentions === 'boolean') {
      payload.allowed_mentions = allowedMentions
        ? { parse: ['everyone', 'roles', 'users'] }
        : { parse: [] };
    }
    if (replyId?.trim() && !messageId) payload.message_reference = { message_id: replyId.trim(), fail_if_not_exists: false };

    let url = messageId?.trim()
      ? `https://discord.com/api/v10/channels/${channelId.trim()}/messages/${messageId.trim()}`
      : `https://discord.com/api/v10/channels/${channelId.trim()}/messages`;
    if (threadId?.trim() && !messageId) url += `?thread_id=${threadId.trim()}`;

    // A message that uses components V2 cannot be changed into a normal one, so it is said before Discord answers with a bare 400.
    if (messageId?.trim()) {
      const current = await fetch(url, { headers: { Authorization: `Bot ${token.trim()}`, 'User-Agent': DISCORD_USER_AGENT } }).then((r) => (r.ok ? r.json() : null)).catch(() => null) as { flags?: number } | null;
      if (current && typeof current.flags === 'number' && (current.flags & (1 << 15))) {
        return json({ error: 'This message uses components V2.', code: 'v2_message' }, 400);
      }
    }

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
      res = await fetch(url, {
        method: messageId ? 'PATCH' : 'POST',
        headers: {
          Authorization: `Bot ${token.trim()}`,
          'User-Agent': DISCORD_USER_AGENT,
        },
        body: outForm,
      });
    } else {
      res = await fetch(url, {
        method: messageId ? 'PATCH' : 'POST',
        headers: {
          Authorization: `Bot ${token.trim()}`,
          'Content-Type': 'application/json',
          'User-Agent': DISCORD_USER_AGENT,
        },
        body: JSON.stringify(payload),
      });
    }

    const data = await res.json() as Record<string, unknown>;
    if (!res.ok) {
      return json({ error: String(data.message ?? 'Discord error'), code: data.code, errors: data.errors }, res.status);
    }
    return json({ ok: true, id: data.id });
  } catch (e) {
    return json({ error: `Internal error: ${e}` }, 500);
  }
};
