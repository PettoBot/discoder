export interface LocalAttachment {
  name: string;
  url: string;
  objectUrl: string;
  size: number;
  type: string;
  file: File;
}

const store = new Map<string, LocalAttachment>();
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach(fn => {
    try { fn(); } catch { /* ignore */ }
  });
}

export function subscribeAttachments(fn: () => void): () => void {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

// ── IndexedDB persistence so uploaded local images/files survive reloads ─────

const DB_NAME = 'discoder_attachments';
const STORE_NAME = 'files';
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise(resolve => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'name' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

function saveToDb(name: string, file: File): void {
  openDb().then(db => {
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({
        name,
        blob: file,
        type: file.type || 'application/octet-stream',
        size: file.size,
      });
    } catch { /* ignore quota / private mode */ }
  });
}

function deleteFromDb(name: string): void {
  openDb().then(db => {
    if (!db) return;
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(name);
    } catch { /* ignore */ }
  });
}

let hydratedOnce = false;

export async function hydrateAttachments(): Promise<number> {
  if (hydratedOnce) return store.size;
  const db = await openDb();
  if (!db) return 0;
  return new Promise(resolve => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? req.result : [];
        let loaded = 0;
        for (const row of rows) {
          if (!row?.name || !row?.blob || store.has(row.name)) continue;
          const file = row.blob instanceof File
            ? row.blob
            : new File([row.blob], row.name, { type: row.type || 'application/octet-stream' });
          const objectUrl = URL.createObjectURL(file);
          store.set(row.name, {
            name: row.name,
            url: `attachment://${row.name}`,
            objectUrl,
            size: file.size,
            type: file.type || 'application/octet-stream',
            file,
          });
          loaded++;
        }
        hydratedOnce = true;
        if (loaded > 0) notifyListeners();
        resolve(loaded);
      };
      req.onerror = () => resolve(0);
    } catch {
      resolve(0);
    }
  });
}

function sanitizeFilename(name: string): string {
  const clean = name.trim().replace(/[^a-zA-Z0-9._-]/g, '_').replace(/_+/g, '_');
  return clean || 'archivo.bin';
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function registerAttachment(file: File): LocalAttachment {
  const name = sanitizeFilename(file.name);
  const existing = store.get(name);
  if (existing) {
    try { URL.revokeObjectURL(existing.objectUrl); } catch { /* ignore */ }
  }
  const objectUrl = URL.createObjectURL(file);
  const entry: LocalAttachment = {
    name,
    url: `attachment://${name}`,
    objectUrl,
    size: file.size,
    type: file.type || 'application/octet-stream',
    file,
  };
  store.set(name, entry);
  saveToDb(name, file);
  notifyListeners();
  return entry;
}

export function getAttachment(urlOrName?: string | null): LocalAttachment | undefined {
  if (!urlOrName) return undefined;
  const key = urlOrName.replace(/^attachment:\/\//i, '').trim();
  return store.get(key);
}

export function removeAttachment(urlOrName?: string | null): void {
  if (!urlOrName) return;
  const key = urlOrName.replace(/^attachment:\/\//i, '').trim();
  const existing = store.get(key);
  if (existing) {
    try { URL.revokeObjectURL(existing.objectUrl); } catch { /* ignore */ }
    store.delete(key);
  }
  deleteFromDb(key);
  notifyListeners();
}

export function collectAttachments(nodes: any[]): LocalAttachment[] {
  const seen = new Set<string>();
  const out: LocalAttachment[] = [];
  const checkUrl = (url?: string) => {
    if (!url || !/^attachment:\/\//i.test(url)) return;
    const att = getAttachment(url);
    if (att && !seen.has(att.name)) {
      seen.add(att.name);
      out.push(att);
    }
  };
  const walk = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 13) checkUrl(node.file?.url);
    if (node.type === 11) checkUrl(node.media?.url);
    if (node.type === 12 && Array.isArray(node.items)) {
      node.items.forEach((it: any) => checkUrl(it?.media?.url));
    }
    if (node.type === 24 && Array.isArray(node.items)) {
      node.items.forEach((it: any) => {
        if (Array.isArray(it?.components)) it.components.forEach(walk);
      });
    }
    if (Array.isArray(node.components)) node.components.forEach(walk);
    if (node.accessory) walk(node.accessory);
  };
  nodes.forEach(walk);
  return out;
}

export function collectEmbedAttachments(
  embeds: Array<{ image?: string; thumbnail?: string; author_icon?: string; footer_icon?: string }>
): LocalAttachment[] {
  const seen = new Set<string>();
  const out: LocalAttachment[] = [];
  const checkUrl = (url?: string) => {
    if (!url || !/^attachment:\/\//i.test(url)) return;
    const att = getAttachment(url);
    if (att && !seen.has(att.name)) {
      seen.add(att.name);
      out.push(att);
    }
  };
  for (const e of embeds) {
    checkUrl(e.image);
    checkUrl(e.thumbnail);
    checkUrl(e.author_icon);
    checkUrl(e.footer_icon);
  }
  return out;
}
