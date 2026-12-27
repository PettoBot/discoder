import { useState } from 'react';
import { useT } from '../lib/i18n';
import MentionTimePicker from './MentionTimePicker';
import { Twemoji } from '../lib/twemoji';
import { Fi } from './Icons';

interface Props {
  targetRef: React.RefObject<HTMLTextAreaElement | null>;
  onChange: (value: string) => void;
}

interface FmtAction {
  label: string;
  titleKey?: string;
  title?: string;
  wrap: [string, string];
  placeholder?: string;
}

const ANSI_ESC = '\u001b';

const ACTIONS: FmtAction[] = [
  { label: 'B',    titleKey: 'fmt_bold',      wrap: ['**', '**'] },
  { label: 'I',    titleKey: 'fmt_italic',    wrap: ['*', '*'] },
  { label: 'U',    titleKey: 'fmt_underline', wrap: ['__', '__'] },
  { label: 'S',    titleKey: 'fmt_strike',    wrap: ['~~', '~~'] },
  { label: '`',    titleKey: 'fmt_code',      wrap: ['`', '`'] },
  { label: '```',  titleKey: 'fmt_codeblock', wrap: ['```\n', '\n```'] },
  { label: 'ANSI', title: 'ANSI color block', wrap: ['```ansi\n' + ANSI_ESC + '[1;32m', ANSI_ESC + '[0m\n```'], placeholder: 'Texto en color' },
  { label: '||',   titleKey: 'fmt_spoiler',   wrap: ['||', '||'] },
  { label: '>',    titleKey: 'fmt_quote',     wrap: ['> ', ''] },
  { label: '>>>',  title: 'Multiline quote',  wrap: ['>>> ', ''] },
  { label: 'H1',   title: 'Heading 1 (# )',   wrap: ['# ', ''] },
  { label: 'H2',   title: 'Heading 2 (## )',  wrap: ['## ', ''] },
  { label: 'H3',   title: 'Heading 3 (### )', wrap: ['### ', ''] },
  { label: '-#',   title: 'Subtext (-# )',    wrap: ['-# ', ''] },
  { label: '•',    title: 'List (- )',        wrap: ['- ', ''] },
  { label: '1.',   title: 'Numbered list',    wrap: ['1. ', ''] },
  { label: 'link', title: 'Masked link',      wrap: ['[', '](https://example.com)'], placeholder: 'texto' },
];

const BTN: React.CSSProperties = {
  background: 'none', border: 'none', cursor: 'pointer', borderRadius: 4,
  padding: '3px 6px', fontSize: 11, fontWeight: 700, lineHeight: 1.35,
  color: '#b5bac1', fontFamily: 'Consolas, monospace',
};

const QUICK_EMOJIS = ['😀', '🔥', '✨', '🎉', '❤️', '👍', '✅', '❌', '⚠️', '📌', '📢', '🔔', '⭐', '💎', '👑', '🛡️', '🎟️', '🎁', '📊', '💬', '🔗', '⚡', '🚀', '🦆'];

export default function FormatToolbar({ targetRef, onChange }: Props) {
  const { t } = useT();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);

  const apply = (action: FmtAction) => {
    const el = targetRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end   = el.selectionEnd ?? 0;
    const val   = el.value;
    const sel   = val.slice(start, end) || (action.placeholder ?? '');
    const [pre, post] = action.wrap;
    const newVal = val.slice(0, start) + pre + sel + post + val.slice(end);
    const newStart = start + pre.length;
    const newEnd   = newStart + sel.length;

    onChange(newVal);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(newStart, newEnd);
    });
  };

  const insertText = (text: string) => {
    const el = targetRef.current;
    if (!el) return;
    const start = el.selectionStart ?? el.value.length;
    const end   = el.selectionEnd ?? start;
    const val   = el.value;
    const newVal = val.slice(0, start) + text + val.slice(end);
    const newCursor = start + text.length;
    onChange(newVal);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(newCursor, newCursor);
    });
  };

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, marginBottom: 6, background: '#1e1f22', borderRadius: 6, padding: '3px 5px', border: '1px solid #3f4147' }}>
        {ACTIONS.map(a => (
          <button
            key={a.label}
            type="button"
            title={a.titleKey ? t(a.titleKey as any) : a.title}
            style={{ ...BTN, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
            onMouseEnter={e => { e.currentTarget.style.background = '#3b3d44'; e.currentTarget.style.color = '#ffffff'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#b5bac1'; }}
            onClick={() => apply(a)}
          >
            {a.label === 'link' ? <Fi name="link" style={{ fontSize: 12 }} /> : a.label}
          </button>
        ))}
        <div style={{ width: 1, background: '#3f4147', margin: '2px 4px', alignSelf: 'stretch' }} />
        <button
          type="button"
          title={t('picker_mentions')}
          style={{ ...BTN, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 3 }}
          onMouseEnter={e => { e.currentTarget.style.background = '#3b3d44'; e.currentTarget.style.color = '#c9cdfb'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#b5bac1'; }}
          onClick={() => { setEmojiOpen(false); setPickerOpen(true); }}
        >
          <Fi name="hashtag" style={{ fontSize: 12 }} />
          <Fi name="clock" style={{ fontSize: 12 }} />
        </button>
        <button
          type="button"
          title="Emoji"
          style={{ ...BTN, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#3b3d44'; e.currentTarget.style.color = '#ffffff'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#b5bac1'; }}
          onClick={() => { setPickerOpen(false); setEmojiOpen(v => !v); }}
        >
          <Fi name="smile" style={{ fontSize: 13 }} />
        </button>
      </div>
      {emojiOpen && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, marginBottom: 6, background: '#1e1f22', border: '1px solid #3f4147', borderRadius: 6, padding: 6 }}>
          {QUICK_EMOJIS.map(em => (
            <button
              key={em}
              type="button"
              title={em}
              onClick={() => { insertText(em); setEmojiOpen(false); }}
              style={{ background: 'none', border: 'none', borderRadius: 4, cursor: 'pointer', lineHeight: 1, padding: '5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
              onMouseEnter={e => { e.currentTarget.style.background = '#3b3d44'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'none'; }}
            >
              <Twemoji emoji={em} size={18} />
            </button>
          ))}
        </div>
      )}
      {pickerOpen && (
        <MentionTimePicker
          onInsert={insertText}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </>
  );
}
