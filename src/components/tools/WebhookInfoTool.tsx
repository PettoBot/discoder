import React, { useState } from 'react';
import { DiscordAvatar, Fi } from '../Icons';
import { addToast } from '../ToastSystem';
import { useT } from '../../lib/i18n';

interface WebhookMeta {
  id: string | null;
  name: string;
  avatar: string | null;
  type: number;
  channel_id: string | null;
  guild_id: string | null;
  application_id: string | null;
  source_guild: { id: string; name: string } | null;
  source_channel: { id: string; name: string } | null;
}

const WH_TYPES: Record<number, string> = {
  1: 'Incoming Webhook',
  2: 'Channel Follower',
  3: 'Application Webhook',
};

export default function WebhookInfoTool() {
  const { lang } = useT();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState<WebhookMeta | null>(null);

  const L = lang === 'es'
    ? {
        title: 'Información de Webhook',
        desc: 'Inspecciona cualquier URL de webhook de Discord para ver su nombre, avatar, canal, servidor y tipo.',
        label: 'URL del Webhook',
        btn: 'Obtener info',
        loading: 'Consultando...',
        copy: 'Copiado',
      }
    : lang === 'pt'
      ? {
          title: 'Informações de Webhook',
          desc: 'Inspecione qualquer URL de webhook do Discord para ver nome, avatar, canal, servidor e tipo.',
          label: 'URL do Webhook',
          btn: 'Obter info',
          loading: 'Consultando...',
          copy: 'Copiado',
        }
      : {
          title: 'Webhook Info',
          desc: 'Inspect any Discord webhook URL to view its name, avatar, channel, server, type, and application ID.',
          label: 'Webhook URL',
          btn: 'Get Info',
          loading: 'Fetching...',
          copy: 'Copied',
        };

  const fetchInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError('');
    setInfo(null);
    try {
      const res = await fetch('/api/webhook-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl: url.trim() }),
      });
      const data = await res.json() as any;
      if (!res.ok) {
        setError(String(data.error ?? `Error ${res.status}`));
      } else {
        setInfo(data as WebhookMeta);
      }
    } catch (err) {
      setError(`Network error: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  const copy = (v: string) => {
    navigator.clipboard.writeText(v);
    addToast(`${L.copy}: ${v}`, 'ok');
  };

  return (
    <div className="tool-panel">
      <div className="tool-head">
        <h2>{L.title}</h2>
        <p>{L.desc}</p>
      </div>

      <form className="tool-card" onSubmit={fetchInfo}>
        <div className="field">
          <label>{L.label}</label>
          <div className="tool-inline">
            <input
              type="password"
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://discord.com/api/webhooks/..."
            />
            <button type="submit" className="btn-primary" style={{ height: 36, flexShrink: 0 }} disabled={loading || !url.trim()}>
              {loading ? <Fi name="spinner" /> : <Fi name="search" style={{ fontSize: 13 }} />}
              {loading ? L.loading : L.btn}
            </button>
          </div>
          <span className="tool-hint" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <Fi name="lock" style={{ fontSize: 11 }} /> Only fetches public metadata from Discord. Your webhook URL is never stored.
          </span>
        </div>
        {error && <div className="tool-err">{error}</div>}
      </form>

      {info && (
        <div className="tool-card">
          <div className="wh-head">
            <DiscordAvatar src={info.avatar} size={56} alt={info.name || 'Webhook'} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <h3>{info.name || 'Webhook'}</h3>
              <span className="tool-pill">{WH_TYPES[info.type] ?? `Type ${info.type}`}</span>
            </div>
            {info.avatar && (
              <a href={info.avatar} target="_blank" rel="noreferrer" className="btn-secondary" style={{ textDecoration: 'none', height: 32, display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 10px', fontSize: 12 }}>
                <Fi name="share-square" style={{ fontSize: 12 }} /> Avatar
              </a>
            )}
          </div>

          <div className="sf-grid" style={{ marginTop: 14 }}>
            {info.id && (
              <div className="sf-stat">
                <span>Webhook ID</span>
                <button type="button" className="sf-copy" onClick={() => copy(info.id!)}>
                  <code>{info.id}</code> <Fi name="copy" style={{ fontSize: 12 }} />
                </button>
              </div>
            )}
            {info.channel_id && (
              <div className="sf-stat">
                <span>Channel ID</span>
                <button type="button" className="sf-copy" onClick={() => copy(info.channel_id!)}>
                  <code>{info.channel_id}</code> <Fi name="copy" style={{ fontSize: 12 }} />
                </button>
              </div>
            )}
            {info.guild_id && (
              <div className="sf-stat">
                <span>Server ID</span>
                <button type="button" className="sf-copy" onClick={() => copy(info.guild_id!)}>
                  <code>{info.guild_id}</code> <Fi name="copy" style={{ fontSize: 12 }} />
                </button>
              </div>
            )}
            {info.application_id && (
              <div className="sf-stat">
                <span>Application ID</span>
                <button type="button" className="sf-copy" onClick={() => copy(info.application_id!)}>
                  <code>{info.application_id}</code> <Fi name="copy" style={{ fontSize: 12 }} />
                </button>
              </div>
            )}
            {info.source_guild && (
              <div className="sf-stat">
                <span>Source Server</span>
                <strong>{info.source_guild.name}</strong>
              </div>
            )}
            {info.source_channel && (
              <div className="sf-stat">
                <span>Source Channel</span>
                <strong>#{info.source_channel.name}</strong>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
