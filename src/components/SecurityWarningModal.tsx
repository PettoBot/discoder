import React from 'react';
import { Fi, IcAlertTriangle } from './Icons';
import { useT } from '../lib/i18n';

interface Props {
  kind: 'token' | 'webhook';
  onCancel: () => void;
  onConfirm: () => void;
}

export default function SecurityWarningModal({ kind, onCancel, onConfirm }: Props) {
  const { t } = useT();

  return (
    <div className="modal-overlay">
      <div className="sec-modal" role="alertdialog" aria-modal="true" aria-labelledby="sec-title">
        <div className="sec-accent" aria-hidden="true" />
        <div className="sec-body">
          <div className="sec-head">
            <div className="sec-ic">
              <IcAlertTriangle size={20} />
            </div>
            <div>
              <h2 id="sec-title" className="sec-title">{t('security_title')}</h2>
              <p className="sec-sub">
                {kind === 'token' ? t('security_label_token') : t('security_label_webhook')}
              </p>
            </div>
          </div>

          <p className="sec-desc">
            {kind === 'token' ? t('security_desc_token') : t('security_desc_webhook')}
          </p>

          <div className="sec-note">
            <span className="sec-note-ic">
              <Fi name="lock" style={{ fontSize: 14 }} />
            </span>
            <span>{t('security_local')}</span>
          </div>
        </div>

        <div className="sec-footer">
          <button type="button" className="sec-btn-sec" onClick={onCancel}>
            {t('cancel')}
          </button>
          <button type="button" className="sec-btn-pri" onClick={onConfirm}>
            {t('security_confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
