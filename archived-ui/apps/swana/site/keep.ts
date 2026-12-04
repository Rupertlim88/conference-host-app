// What a visitor picks is kept in their own browser.
import { useSyncExternalStore } from "react";

const PREFIX = "swana-demo:";
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function read(key: string) {
  try {
    return localStorage.getItem(PREFIX + key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

/** A value kept in this browser under a key, and a way to change it; the server always sees the fallback. */
export function useKept(key: string, fallback: string) {
  const value = useSyncExternalStore(subscribe, () => read(key) ?? fallback, () => fallback);
  const keep = (next: string) => {
    memory.set(key, next);
    try {
      localStorage.setItem(PREFIX + key, next);
    } catch {
      // Storage is blocked: the choice lasts until the page is reloaded.
    }
    listeners.forEach((listener) => listener());
  };
  return [value, keep] as const;
}
