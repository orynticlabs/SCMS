"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { uid } from "@/lib/utils";

/**
 * Frontend-only persistence. Every collection / value lives in localStorage
 * under a versioned prefix; there is no backend, API or database.
 * Server render + hydration always use the seed so markup never mismatches.
 */
const PREFIX = "scms:v1:";

const cache = new Map<string, unknown>();
const loaded = new Set<string>();
const listeners = new Map<string, Set<() => void>>();

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
  listeners.get("*")?.forEach((l) => l());
}

function subscribe(key: string, cb: () => void) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(cb);
  return () => listeners.get(key)?.delete(cb);
}

function read<T>(key: string, seed: T): T {
  if (typeof window === "undefined") return seed;
  if (!loaded.has(key)) {
    loaded.add(key);
    try {
      const raw = window.localStorage.getItem(PREFIX + key);
      cache.set(key, raw ? (JSON.parse(raw) as T) : seed);
    } catch {
      cache.set(key, seed);
    }
  }
  return (cache.get(key) as T) ?? seed;
}

function write<T>(key: string, value: T) {
  cache.set(key, value);
  loaded.add(key);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
      /* quota exceeded: keep in-memory only */
    }
  }
  emit(key);
}

// Cross-tab / cross-frame sync (the site preview iframe listens to the admin tab).
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key || !e.key.startsWith(PREFIX)) return;
    const key = e.key.slice(PREFIX.length);
    try {
      if (e.newValue === null) {
        cache.delete(key);
        loaded.delete(key);
      } else {
        cache.set(key, JSON.parse(e.newValue));
        loaded.add(key);
      }
    } catch {
      /* ignore */
    }
    emit(key);
  });
}

export function resetAllData() {
  if (typeof window === "undefined") return;
  Object.keys(window.localStorage)
    .filter((k) => k.startsWith(PREFIX) && !k.endsWith("ui:role"))
    .forEach((k) => window.localStorage.removeItem(k));
  cache.clear();
  loaded.clear();
  listeners.get("*")?.forEach((l) => l());
  listeners.forEach((set) => set.forEach((l) => l()));
}

const noopSubscribe = () => () => {};
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

/* ------------------------------------------------------------------ */
/* Single stored value                                                  */
/* ------------------------------------------------------------------ */

export function useStoredValue<T>(key: string, seed: T) {
  const value = useSyncExternalStore(
    (cb) => subscribe(key, cb),
    () => read(key, seed),
    () => seed,
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = read(key, seed);
      write(key, typeof next === "function" ? (next as (p: T) => T)(prev) : next);
    },
    [key, seed],
  );
  const reset = useCallback(() => write(key, seed), [key, seed]);
  return [value, set, reset] as const;
}

export function getStoredValue<T>(key: string, seed: T): T {
  return read(key, seed);
}
export function setStoredValue<T>(key: string, value: T) {
  write(key, value);
}

/* ------------------------------------------------------------------ */
/* Collections                                                          */
/* ------------------------------------------------------------------ */

export interface DataSource<T extends { id: string }> {
  key: string;
  useRows(): { rows: T[]; hydrated: boolean };
  create(row: Partial<T>): T;
  update(id: string, patch: Partial<T>): void;
  remove(id: string): void;
  removeMany(ids: string[]): void;
  getAll(): T[];
}

export interface Collection<T extends { id: string }> extends DataSource<T> {
  seed: T[];
  reset(): void;
  replaceAll(rows: T[]): void;
}

export function defineCollection<T extends { id: string }>(
  key: string,
  seed: T[],
  idPrefix = key.replace(/[^a-z]/gi, "").slice(0, 4) || "row",
): Collection<T> {
  const getAll = () => read(key, seed);
  const api: Collection<T> = {
    key,
    seed,
    getAll,
    useRows() {
      const rows = useSyncExternalStore(
        (cb) => subscribe(key, cb),
        () => read(key, seed),
        () => seed,
      );
      const hydrated = useHydrated();
      return { rows, hydrated };
    },
    create(row) {
      const full = { ...row, id: (row.id as string) || uid(idPrefix) } as T;
      write(key, [full, ...read(key, seed)]);
      return full;
    },
    update(id, patch) {
      write(
        key,
        read(key, seed).map((r) => (r.id === id ? { ...r, ...patch } : r)),
      );
    },
    remove(id) {
      write(
        key,
        read(key, seed).filter((r) => r.id !== id),
      );
    },
    removeMany(ids) {
      const set = new Set(ids);
      write(
        key,
        read(key, seed).filter((r) => !set.has(r.id)),
      );
    },
    reset() {
      write(key, seed);
    },
    replaceAll(rows) {
      write(key, rows);
    },
  };
  return api;
}

/** Convenience hook returning rows plus stable mutators. */
export function useCollection<T extends { id: string }>(c: DataSource<T>) {
  const { rows, hydrated } = c.useRows();
  return useMemo(
    () => ({
      rows,
      hydrated,
      create: c.create,
      update: c.update,
      remove: c.remove,
      removeMany: c.removeMany,
    }),
    [rows, hydrated, c],
  );
}

/** A read/write view over a collection restricted to rows matching `pred`. */
export function viewSource<T extends { id: string }>(source: DataSource<T>, pred: (r: T) => boolean, create?: (row: Partial<T>) => Partial<T>): DataSource<T> {
  const cache = new WeakMap<object, T[]>();
  return {
    ...source,
    key: `${source.key}:view`,
    useRows() {
      const { rows, hydrated } = source.useRows();
      let filtered = cache.get(rows);
      if (!filtered) { filtered = rows.filter(pred); cache.set(rows, filtered); }
      return { rows: filtered, hydrated };
    },
    create: (row) => source.create(create ? create(row) : row),
    getAll: () => source.getAll().filter(pred),
  };
}
