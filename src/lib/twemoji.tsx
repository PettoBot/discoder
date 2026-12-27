import React from 'react';

const EMOJI_RE = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;

function toCodepoints(emoji: string): string {
  const hasZwj = emoji.includes('\u200D');
  const cps: string[] = [];
  for (const ch of Array.from(emoji)) {
    const cp = ch.codePointAt(0);
    if (cp == null) continue;
    // Twemoji omits FE0F unless the sequence contains a ZWJ joiner
    if (cp === 0xfe0f && !hasZwj) continue;
    cps.push(cp.toString(16));
  }
  return cps.join('-');
}

export function twemojiUrl(emoji: string): string {
  return `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${toCodepoints(emoji)}.svg`;
}

export function Twemoji({ emoji, size = '1.25em', style }: { emoji: string; size?: string | number; style?: React.CSSProperties }) {
  const [failed, setFailed] = React.useState(false);
  if (failed) return <>{emoji}</>;
  return (
    <img
      src={twemojiUrl(emoji)}
      alt={emoji}
      draggable={false}
      onError={() => setFailed(true)}
      style={{
        width: size,
        height: size,
        verticalAlign: '-0.2em',
        display: 'inline-block',
        objectFit: 'contain',
        ...style,
      }}
    />
  );
}

/** Replaces raw Unicode emojis inside a plain text string with Discord-style Twemoji SVGs. */
export function renderTwemoji(text: string): React.ReactNode {
  if (!text || !/\p{Extended_Pictographic}/u.test(text)) return text;
  const parts = text.split(EMOJI_RE);
  if (parts.length <= 1) return text;
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <Twemoji key={i} emoji={part} /> : part
      )}
    </>
  );
}
