import type { SaveData } from './types';

const STORAGE_KEY = 'hexen_vokabel_save_v1';
const memoryFallback = new Map<string, unknown>();

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  coins: 0,
  currentLevel: 1,
  caughtMonsters: [],
  masteredWords: [],
  winterLearnedWords: [],
  ownedShopItems: [],
  royalReportsClaimed: [],
  totalCaught: 0,
  muted: false,
};

function sanitizeSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const r = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    coins: typeof r.coins === 'number' && Number.isFinite(r.coins) && r.coins >= 0 ? Math.floor(r.coins) : 0,
    currentLevel:
      typeof r.currentLevel === 'number' && Number.isFinite(r.currentLevel) && r.currentLevel >= 1
        ? Math.min(6, Math.floor(r.currentLevel))
        : 1,
    caughtMonsters: Array.isArray(r.caughtMonsters) ? r.caughtMonsters : [],
    masteredWords: Array.isArray(r.masteredWords) ? r.masteredWords : [],
    winterLearnedWords: Array.isArray(r.winterLearnedWords)
      ? r.winterLearnedWords.filter((x): x is string => typeof x === 'string')
      : [],
    ownedShopItems: Array.isArray(r.ownedShopItems) ? r.ownedShopItems : [],
    royalReportsClaimed: Array.isArray(r.royalReportsClaimed)
      ? r.royalReportsClaimed.filter((x): x is string => typeof x === 'string')
      : [],
    totalCaught:
      typeof r.totalCaught === 'number' && Number.isFinite(r.totalCaught) && r.totalCaught >= 0
        ? Math.floor(r.totalCaught)
        : 0,
    muted: Boolean(r.muted),
  };
}

export async function loadSave(): Promise<SaveData> {
  const pf = window.pillowfort?.storage;
  if (pf) {
    try {
      const raw = await Promise.race([
        pf.get(STORAGE_KEY, null),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      return sanitizeSave(raw);
    } catch {
      return structuredClone(DEFAULT_SAVE);
    }
  }
  try {
    const str = window.localStorage.getItem(STORAGE_KEY);
    if (str) return sanitizeSave(JSON.parse(str));
  } catch {
    const mem = memoryFallback.get(STORAGE_KEY);
    if (mem) return sanitizeSave(mem);
  }
  return structuredClone(DEFAULT_SAVE);
}

export function saveNow(data: SaveData): void {
  const pf = window.pillowfort?.storage;
  if (pf) {
    pf.set(STORAGE_KEY, data).catch(() => {});
    return;
  }
  memoryFallback.set(STORAGE_KEY, structuredClone(data));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Sandboxed iframe without pillowfort storage
  }
}

export function registerAutoSave(getSave: () => SaveData): () => void {
  const pf = window.pillowfort?.storage;
  if (pf?.onAutoSave) {
    return pf.onAutoSave(() => ({ [STORAGE_KEY]: getSave() }), { intervalMs: 12000 });
  }
  const onHide = () => saveNow(getSave());
  window.addEventListener('pagehide', onHide);
  return () => window.removeEventListener('pagehide', onHide);
}
