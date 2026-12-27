import React, { useCallback, useEffect, useState } from 'react';
import Builder from './Builder';
import EmbedBuilder from './EmbedBuilder';
import ToolsHub from './ToolsHub';
import { EditorNavContext, modeHash, type EditorMode } from '../lib/editorNav';

function resolveModeFromHash(rawHash: string): { mode: EditorMode; toolId?: string } {
  const h = rawHash.replace(/^#/, '').trim();
  if (!h || h === 'components' || h.startsWith('components/')) {
    return { mode: 'v2' };
  }
  if (h === 'embed' || h.startsWith('embed/')) {
    return { mode: 'embed' };
  }
  if (h === 'tools') {
    return { mode: 'tools', toolId: 'overview' };
  }
  if (h.startsWith('tools/')) {
    const tool = h.slice(6).trim();
    return { mode: 'tools', toolId: tool === 'welcome-card' ? 'studio' : tool || 'overview' };
  }
  if (h.startsWith('import=')) {
    try {
      const code = decodeURIComponent(h.slice(7));
      if (code.startsWith('p1.')) return { mode: 'embed' };
    } catch { /* ignore */ }
    return { mode: 'v2' };
  }
  // Legacy bare tool hashes or legacy encoded V2 state
  const legacyTools = new Set([
    'colored-text', 'icon-maker', 'badges', 'profile-kit',
    'studio', 'welcome-card', 'server-kit', 'emoji-splitter',
    'embed-links', 'webhook-info', 'timestamps', 'snowflake',
  ]);
  if (legacyTools.has(h)) {
    return { mode: 'tools', toolId: h === 'welcome-card' ? 'studio' : h };
  }
  return { mode: 'v2' };
}

const MODE_TITLES: Record<EditorMode, string> = {
  v2: 'Discoder | Components V2 Editor',
  embed: 'Embed Builder | Discoder',
  tools: 'Utility Tools | Discoder',
};

export default function DiscoderApp() {
  const [mode, setMode] = useState<EditorMode>('v2');

  useEffect(() => {
    const sync = () => {
      const h = window.location.hash;
      const resolved = resolveModeFromHash(h);
      setMode(resolved.mode);
      document.title = MODE_TITLES[resolved.mode];

      if (!h || h === '#') {
        window.history.replaceState(null, '', '/app/editor#components');
      } else if (h === '#tools/welcome-card' || h === '#welcome-card') {
        window.history.replaceState(null, '', '/app/editor#tools/studio');
      } else if (resolved.mode === 'tools' && resolved.toolId && resolved.toolId !== 'overview' && !h.startsWith('#tools/')) {
        window.history.replaceState(null, '', `/app/editor#tools/${resolved.toolId}`);
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const navigateMode = useCallback((next: EditorMode, toolId?: string) => {
    const hash = modeHash(next, toolId);
    if (typeof window !== 'undefined' && window.location.hash !== hash) {
      window.history.pushState(null, '', `/app/editor${hash}`);
    }
    setMode(next);
    if (typeof document !== 'undefined') {
      document.title = MODE_TITLES[next];
    }
  }, []);

  return (
    <EditorNavContext.Provider value={{ navigateMode }}>
      <div className="discoder-mode-shell" key={mode}>
        {mode === 'v2' && <Builder />}
        {mode === 'embed' && <EmbedBuilder />}
        {mode === 'tools' && <ToolsHub />}
      </div>
    </EditorNavContext.Provider>
  );
}
