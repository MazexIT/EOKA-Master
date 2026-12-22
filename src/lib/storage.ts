import type { z } from 'zod';

const PREFIX = 'eoka.';

/** Some browsers and file viewers block localStorage. Settings then live until the tab closes. */
const memory = new Map<string, string>();

function read(key: string): string | null {
  const kept = memory.get(key);
  if (kept !== undefined) return kept;
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(PREFIX + key, value);
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}

export function storageAvailable(): boolean {
  try {
    localStorage.setItem(PREFIX + 'test', '1');
    localStorage.removeItem(PREFIX + 'test');
    return true;
  } catch {
    return false;
  }
}

export interface Store<T> {
  get(): T;
  set(next: T | ((current: T) => T)): void;
  subscribe(listener: () => void): () => void;
}

const reloaders = new Set<() => void>();

/**
 * A saved piece of state. Whatever is on disk is checked by the schema first: old, incomplete or damaged
 * data falls back to defaults instead of breaking a page. Give new fields a `.default()` so that data
 * saved by an earlier version stays valid.
 */
export function createStore<S extends z.ZodType>(
  key: string,
  schema: S,
  fallback: z.output<S>,
): Store<z.output<S>> {
  type T = z.output<S>;
  const listeners = new Set<() => void>();

  const load = (): T => {
    const raw = read(key);
    if (raw === null) return fallback;
    try {
      const parsed = schema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : fallback;
    } catch {
      return fallback;
    }
  };

  let current = load();
  const notify = () => {
    listeners.forEach((listener) => {
      listener();
    });
  };

  reloaders.add(() => {
    current = load();
    notify();
  });

  return {
    get: () => current,
    set: (next) => {
      current = typeof next === 'function' ? (next as (value: T) => T)(current) : next;
      write(key, JSON.stringify(current));
      notify();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Deletes everything this app has saved and nothing else. */
export function resetAllData(): void {
  memory.clear();
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => {
        localStorage.removeItem(key);
      });
  } catch {
    // storage is blocked, so there is nothing on disk to delete
  }
  reloaders.forEach((reload) => {
    reload();
  });
}
