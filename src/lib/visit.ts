// Small things kept for this visit only (sessionStorage), so a reload or another page doesn't lose them. Browsers that
// refuse to keep anything simply start fresh.
export function recall<T>(key: string): Partial<T> | null {
  try {
    return JSON.parse(sessionStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

export function remember(key: string, value: object | null) {
  try {
    if (value) sessionStorage.setItem(key, JSON.stringify(value));
    else sessionStorage.removeItem(key);
  } catch {}
}
