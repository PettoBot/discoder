import React, { useLayoutEffect, useRef } from 'react';

export interface AutoTextareaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  minLines?: number;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export default function AutoTextarea({
  value,
  onChange,
  minLines = 4,
  inputRef,
  style,
  ...rest
}: AutoTextareaProps) {
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const ref = inputRef ?? internalRef;

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    const cs = window.getComputedStyle(el);
    const lineHeight = parseFloat(cs.lineHeight) || 20;
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const borderY = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
    const minHeight = Math.ceil(lineHeight * minLines + padY + borderY);

    el.style.height = 'auto';
    el.style.height = `${Math.max(minHeight, el.scrollHeight + borderY)}px`;
  };

  useLayoutEffect(() => {
    resize();
  }, [value, minLines]);

  useLayoutEffect(() => {
    const onWinResize = () => resize();
    window.addEventListener('resize', onWinResize);
    return () => window.removeEventListener('resize', onWinResize);
  }, []);

  return (
    <textarea
      {...rest}
      ref={ref}
      value={value}
      rows={minLines}
      onChange={e => onChange(e.target.value)}
      style={{
        resize: 'none',
        overflow: 'hidden',
        lineHeight: 1.5,
        minHeight: `calc(${minLines} * 1.5em + 18px)`,
        ...style,
      }}
    />
  );
}
