import { useEffect, useRef, useState } from 'react';
import { useT } from '../lib/i18n';

export interface ConfirmOptions {
  title?: string;
  danger?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
}

interface ConfirmRequest extends ConfirmOptions {
  id: number;
  message: string;
  resolve: (ok: boolean) => void;
}

let _reqId = 0;
let _activeListener: ((req: ConfirmRequest | null) => void) | null = null;
const _queue: ConfirmRequest[] = [];

function flushNext() {
  if (!_activeListener) return;
  _activeListener(_queue[0] ?? null);
}

export function confirmDialog(message: string, opts: ConfirmOptions = {}): Promise<boolean> {
  return new Promise<boolean>(resolve => {
    if (!_activeListener && typeof window !== 'undefined') {
      resolve(window.confirm(message));
      return;
    }
    _queue.push({ id: ++_reqId, message, resolve, ...opts });
    if (_queue.length === 1) flushNext();
  });
}

export default function ConfirmHost() {
  const { lang } = useT();
  const [req, setReq] = useState<ConfirmRequest | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    _activeListener = setReq;
    flushNext();
    return () => {
      _activeListener = null;
    };
  }, []);

  const answer = (ok: boolean) => {
    const current = _queue.shift();
    current?.resolve(ok);
    flushNext();
  };

  useEffect(() => {
    if (!req) return;
    confirmBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        answer(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [req]);

  if (!req) return null;

  const defaults =
    lang === 'es'
      ? { title: 'Confirmar acción', cancel: 'Cancelar', confirm: req.danger ? 'Eliminar' : 'Confirmar' }
      : lang === 'pt'
        ? { title: 'Confirmar ação', cancel: 'Cancelar', confirm: req.danger ? 'Excluir' : 'Confirmar' }
        : { title: 'Confirm action', cancel: 'Cancel', confirm: req.danger ? 'Delete' : 'Confirm' };

  return (
    <div
      className="modal-overlay"
      style={{ zIndex: 10050 }}
      onClick={e => { if (e.target === e.currentTarget) answer(false); }}
    >
      <div
        className="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        style={{ width: 400, maxWidth: 'calc(100vw - 24px)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header" style={{ paddingBottom: 10 }}>
          <div className="modal-header-text">
            <h2 id="confirm-dialog-title" style={{ fontSize: 16 }}>{req.title ?? defaults.title}</h2>
          </div>
          <button type="button" className="modal-close" aria-label={defaults.cancel} onClick={() => answer(false)}>
            ✕
          </button>
        </div>
        <div className="modal-body" style={{ padding: '14px 20px 18px', fontSize: 13.5, lineHeight: 1.5, color: '#dbdee1' }}>
          {req.message}
        </div>
        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ fontSize: 12.5, padding: '7px 14px' }}
            onClick={() => answer(false)}
          >
            {req.cancelLabel ?? defaults.cancel}
          </button>
          <button
            ref={confirmBtnRef}
            type="button"
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              padding: '7px 16px',
              borderRadius: 8,
              border: 'none',
              cursor: 'pointer',
              color: '#fff',
              background: req.danger ? '#c0392b' : '#2d7d46',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), inset 0 -2px 0 rgba(0,0,0,0.22)',
            }}
            onClick={() => answer(true)}
          >
            {req.confirmLabel ?? defaults.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
