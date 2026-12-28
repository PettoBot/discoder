import type { APIRoute } from 'astro';
import { DISCORD_USER_AGENT, isSnowflake } from '../../lib/discordApi';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { token, channelId, messageId } = await request.json() as any;
    if (!token || !channelId || !messageId) {
      return new Response(JSON.stringify({ error: 'Missing required parameters.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    if (!isSnowflake(channelId) || !isSnowflake(messageId)) {
      return new Response(JSON.stringify({ error: 'Invalid Discord channel or message ID.' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }
    const res = await fetch(`https://discord.com/api/v10/channels/${channelId.trim()}/messages/${messageId.trim()}`, {
      headers: { 'Authorization': `Bot ${String(token).trim()}`, 'User-Agent': DISCORD_USER_AGENT },
    });
    const data = await res.json() as any;
    if (!res.ok) {
      return new Response(JSON.stringify({ error: data.message ?? `Error ${res.status}` }), { status: res.status, headers: { 'Content-Type': 'application/json' } });
    }
    return new Response(JSON.stringify({ components: data.components ?? [], flags: data.flags }), { headers: { 'Content-Type': 'application/json' } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
};
