import React, { useRef, useState } from 'react';
import { Fi } from './Icons';
import { formatBytes, getAttachment, registerAttachment, removeAttachment } from '../lib/attachments';

interface Props {
  value: string;
  onChange: (attachmentUrl: string) => void;
  accept?: string;
  label?: string;
  hint?: string;
  onError?: (msg: string) => void;
}

const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB Discord default upload cap

export default function FileDropzone({
  value,
  onChange,
  accept,
  label = 'Arrastra un archivo aquí o haz clic',
  hint = 'Máx. 10 MB',
  onError,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const attached = getAttachment(value);
  const isImage = attached ? attached.type.startsWith('image/') : false;

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_SIZE_BYTES) {
      onError?.(`El archivo supera 10 MB (${formatBytes(file.size)})`);
      return;
    }
    if (accept && accept.startsWith('image/') && !file.type.startsWith('image/')) {
      onError?.('Selecciona un archivo de imagen válido.');
      return;
    }
    const entry = registerAttachment(file);
    onChange(entry.url);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    removeAttachment(value);
    onChange('');
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={e => handleFile(e.target.files?.[0])}
      />
      {attached ? (
        <div className="dropzone-file">
          {isImage ? (
            <img src={attached.objectUrl} alt={attached.name} className="dropzone-thumb" />
          ) : (
            <span className="dropzone-ic">
              <Fi name="document" style={{ fontSize: 16 }} />
            </span>
          )}
          <div className="dropzone-meta">
            <strong>{attached.name}</strong>
            <span>{formatBytes(attached.size)}</span>
          </div>
          <button
            type="button"
            className="dropzone-clear"
            onClick={handleRemove}
            title="Quitar archivo"
            aria-label="Quitar archivo"
          >
            <Fi name="trash" style={{ fontSize: 13 }} />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          className={`dropzone${dragging ? ' is-dragging' : ''}`}
          onClick={() => inputRef.current?.click()}
          onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click(); } }}
          onDragEnter={e => { e.preventDefault(); e.stopPropagation(); setDragging(true); }}
          onDragOver={e => { e.preventDefault(); e.stopPropagation(); setDragging(true); }}
          onDragLeave={e => { e.preventDefault(); e.stopPropagation(); setDragging(false); }}
          onDrop={onDrop}
        >
          <span className="dropzone-upload-ic">
            <Fi name="upload" style={{ fontSize: 16 }} />
          </span>
          <div className="dropzone-text">
            <strong>{label}</strong>
            <span>{hint}</span>
          </div>
        </div>
      )}
    </div>
  );
}
