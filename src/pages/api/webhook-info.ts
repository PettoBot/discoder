import type { APIRoute } from 'astro';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { webhookUrl } = await request.json() as { webhookUrl?: string };

    if (
      !webhookUrl ||
      typeof webhookUrl !== 'string' ||
      !webhookUrl.match(/^https:\/\/(discord\.com|discordapp\.com)\/api\/(v\d+\/)?webhooks\/\d+\/.+/)
    ) {
      return new Response(JSON.stringify({ error: 'Invalid webhook URL.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const res = await fetch(webhookUrl.trim(), { method: 'GET' });
    const data = await res.json() as Record<string, any>;

    if (!res.ok) {
      return new Response(JSON.stringify({ error: String(data.message ?? 'Discord error'), code: data.code }), {
        status: res.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const avatar = data.avatar
      ? `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.png?size=128`
      : null;

    return new Response(JSON.stringify({
      username: data.name ?? '',
      name: data.name ?? '',
      avatar,
      id: data.id ?? null,
      type: data.type ?? 1,
      channel_id: data.channel_id ?? null,
      guild_id: data.guild_id ?? null,
      application_id: data.application_id ?? null,
      source_guild: data.source_guild ? { id: data.source_guild.id, name: data.source_guild.name } : null,
      source_channel: data.source_channel ? { id: data.source_channel.id, name: data.source_channel.name } : null,
    }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
