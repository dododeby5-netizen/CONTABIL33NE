import type { SavedClosingRecord } from '../types/accounting';

const DB_NAME = 'clareza_contabil_db';
const DB_VERSION = 1;
const STORE_NAME = 'closings';
const FALLBACK_KEY = 'clareza_contabil_closings_v1';
const LAST_ACTIVE_KEY = 'clareza_contabil_last_closing_id_v1';

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readFallbackList(): SavedClosingRecord[] {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    return raw ? (JSON.parse(raw) as SavedClosingRecord[]) : [];
  } catch {
    return [];
  }
}

function writeFallbackList(items: SavedClosingRecord[]): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(items.slice(0, 15)));
  } catch {
    // Ignore quota errors cleanly
  }
}

export async function listSavedClosings(): Promise<SavedClosingRecord[]> {
  const db = await openDb();
  if (!db) {
    return readFallbackList().sort((a, b) => b.savedAt.localeCompare(a.savedAt));
  }

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const list = ((req.result as SavedClosingRecord[]) || []).sort((a, b) =>
          b.savedAt.localeCompare(a.savedAt)
        );
        resolve(list);
      };
      req.onerror = () => resolve(readFallbackList());
    } catch {
      resolve(readFallbackList());
    }
  });
}

export async function saveClosingRecord(record: SavedClosingRecord): Promise<void> {
  setLastActiveClosingId(record.id);
  const db = await openDb();
  if (!db) {
    const existing = readFallbackList().filter((r) => r.id !== record.id);
    writeFallbackList([record, ...existing]);
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => {
        const existing = readFallbackList().filter((r) => r.id !== record.id);
        writeFallbackList([record, ...existing]);
        resolve();
      };
    } catch {
      resolve();
    }
  });
}

export async function deleteClosingRecord(id: string): Promise<void> {
  if (getLastActiveClosingId() === id) {
    setLastActiveClosingId(null);
  }
  const db = await openDb();
  if (!db) {
    writeFallbackList(readFallbackList().filter((r) => r.id !== id));
    return;
  }

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function getLastActiveClosingId(): string | null {
  try {
    return localStorage.getItem(LAST_ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function setLastActiveClosingId(id: string | null): void {
  try {
    if (id) {
      localStorage.setItem(LAST_ACTIVE_KEY, id);
    } else {
      localStorage.removeItem(LAST_ACTIVE_KEY);
    }
  } catch {
    // Ignore storage unavailability
  }
}
