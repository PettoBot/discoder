import React, { useLayoutEffect, useRef } from 'react';

interface Props {
  open: boolean;
  duration?: number;
  children: React.ReactNode;
}

/** Direct-DOM height accordion for guaranteed symmetrical 60fps open & close. */
export default function SmoothCollapse({ open, duration = 220, children }: Props) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const isFirst = useRef(true);
  const timerRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const timing = `height ${duration}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${Math.round(duration * 0.8)}ms cubic-bezier(0.22, 1, 0.36, 1)`;

    if (isFirst.current) {
      isFirst.current = false;
      outer.style.transition = 'none';
      outer.style.height = open ? 'auto' : '0px';
      outer.style.opacity = open ? '1' : '0';
      outer.style.overflow = open ? 'visible' : 'hidden';
      return;
    }

    if (open) {
      const target = inner.scrollHeight;
      outer.style.transition = 'none';
      outer.style.overflow = 'hidden';
      outer.style.height = '0px';
      outer.style.opacity = '0';
      // Synchronous reflow commits starting 0px state before animating
      void outer.offsetHeight;
      outer.style.transition = timing;
      outer.style.height = `${target}px`;
      outer.style.opacity = '1';

      timerRef.current = window.setTimeout(() => {
        outer.style.transition = 'none';
        outer.style.height = 'auto';
        outer.style.overflow = 'visible';
        timerRef.current = null;
      }, duration + 20);
    } else {
      const current = inner.scrollHeight;
      outer.style.transition = 'none';
      outer.style.overflow = 'hidden';
      outer.style.height = `${current}px`;
      outer.style.opacity = '1';
      // Synchronous reflow commits starting pixel height before collapsing
      void outer.offsetHeight;
      outer.style.transition = timing;
      outer.style.height = '0px';
      outer.style.opacity = '0';
    }

    return () => {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [open, duration]);

  return (
    <div ref={outerRef}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
