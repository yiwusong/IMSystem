const STORAGE_KEYS = {
  COMMANDS: 'imsystem_commands',
  CATEGORIES: 'imsystem_categories',
  META: 'imsystem_meta',
} as const;

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, data: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    console.error(`[Storage] Failed to save key "${key}"`);
    return false;
  }
}

export { STORAGE_KEYS };
