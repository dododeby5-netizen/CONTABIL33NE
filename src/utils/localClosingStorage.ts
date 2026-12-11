export interface SavedClosing {
  id: string;
  companyName: string;
  periodLabel: string;
  savedAt: string;
  balances: Record<string, number>;
}

const STORAGE_KEY = 'clareza_contabil_closings_v1';

export function listSavedClosings(): SavedClosing[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveClosing(closing: SavedClosing): SavedClosing[] {
  const existing = listSavedClosings().filter((c) => c.id !== closing.id);
  const next = [closing, ...existing];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export function deleteClosing(id: string): SavedClosing[] {
  const next = listSavedClosings().filter((c) => c.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}
