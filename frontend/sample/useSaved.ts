"use client";
import { useCallback, useSyncExternalStore } from "react";

/** Sample pages keep their changes in this browser only. Logging out clears them. */
const PREFIX = "sample:";
const mem = new Map<string, unknown>();
const subs = new Set<() => void>();
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

function read<T>(key: string, initial: T): T {
  if (!mem.has(key)) {
    let v: unknown = initial;
    try { const s = localStorage.getItem(PREFIX + key); if (s) v = JSON.parse(s); } catch { /* private mode: keep the sample */ }
    mem.set(key, v);
  }
  return mem.get(key) as T;
}

/** `initial` must be a constant defined outside the component. */
export function useSaved<T>(key: string, initial: T) {
  const value = useSyncExternalStore(subscribe, () => read(key, initial), () => initial);
  const set = useCallback((change: (old: T) => T) => {
    const next = change(read(key, initial));
    mem.set(key, next);
    try { localStorage.setItem(PREFIX + key, JSON.stringify(next)); } catch { /* still works until reload */ }
    subs.forEach((f) => f());
  }, [key, initial]);
  return [value, set] as const;
}
export function clearSaved() {
  mem.clear();
  try { Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k)); } catch { /* nothing stored */ }
}
