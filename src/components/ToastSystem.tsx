import React, { useState, useEffect, useRef } from 'react';
import { IcCheck, IcX, IcAlertTriangle, IcInfo } from './Icons';
import ConfirmHost from './ConfirmDialog';

export type ToastKind = 'ok' | 'err' | 'warn' | 'info';

interface ToastItem { id: number; msg: string; kind: ToastKind; ttl: number; key: string }

let _id = 0;
const _listeners: Array<(t: ToastItem) => void> = [];

function toastGroupKey(msg: string): string {
  const m = msg.trim().toLowerCase();
  // Replace rapid toggle messages in place instead of stacking them
  if (/^pings?\b/.test(m)) return '__toggle:pings__';
  return m;
}

export function addToast(msg: string, kind: ToastKind = 'info') {
  const ttl = kind === 'err' ? 4600 : kind === 'warn' ? 3600 : 2200;
  const t: ToastItem = { id: _id++, msg, kind, ttl, key: toastGroupKey(msg) };
  _listeners.forEach(fn => fn(t));
}

const ICON: Record<ToastKind, React.ReactNode> = {
  ok:   <IcCheck size={14} />,
  err:  <IcX size={14} />,
  warn: <IcAlertTriangle size={14} />,
  info: <IcInfo size={14} />,
};

export default function ToastContainer() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<number, number>>(new Map());

  const clearTimer = (id: number) => {
    const t = timersRef.current.get(id);
    if (t !== undefined) {
      window.clearTimeout(t);
      timersRef.current.delete(id);
    }
  };

  const dismiss = (id: number) => {
    clearTimer(id);
    setToasts(prev => prev.filter(x => x.id !== id));
  };

  useEffect(() => {
    const handler = (t: ToastItem) => {
      const maxVisible = typeof window !== 'undefined' && window.innerWidth <= 900 ? 1 : 2;
      setToasts(prev => {
        const filtered = prev.filter(x => {
          if (x.key === t.key) {
            clearTimer(x.id);
            return false;
          }
          return true;
        });
        const next = [...filtered, t];
        while (next.length > maxVisible) {
          const dropped = next.shift();
          if (dropped) clearTimer(dropped.id);
        }
        return next;
      });
      const timer = window.setTimeout(() => {
        timersRef.current.delete(t.id);
        setToasts(prev => prev.filter(x => x.id !== t.id));
      }, t.ttl);
      timersRef.current.set(t.id, timer);
    };
    _listeners.push(handler);
    return () => {
      const i = _listeners.indexOf(handler);
      if (i >= 0) _listeners.splice(i, 1);
      timersRef.current.forEach(timer => window.clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  return (
    <>
      {toasts.length > 0 && (
        <div className="toast-container" role="status" aria-live="polite">
          {toasts.map(t => (
            <div
              key={t.id}
              className={`toast toast-${t.kind}`}
              style={{ ['--toast-delay' as string]: `${Math.max(300, t.ttl - 240)}ms` }}
            >
              <span className="toast-icon">{ICON[t.kind]}</span>
              <span className="toast-text">{t.msg}</span>
              <button
                type="button"
                className="toast-close"
                onClick={() => dismiss(t.id)}
                aria-label="Close"
              >
                <IcX size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
      <ConfirmHost />
    </>
  );
}
