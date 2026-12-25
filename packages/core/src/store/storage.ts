import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/**
 * Storage is injected by each app: AsyncStorage on mobile, localStorage on web.
 * Stores are created with skipHydration, so call configureStorage() and then
 * hydrateStores() once at startup.
 */
export interface KeyValueStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): unknown;
  removeItem(key: string): unknown;
}

const memory = new Map<string, string>();
let adapter: KeyValueStorage = {
  getItem: (k) => memory.get(k) ?? null,
  setItem: (k, v) => void memory.set(k, v),
  removeItem: (k) => void memory.delete(k),
};

export function configureStorage(storage: KeyValueStorage) {
  adapter = storage;
}

const bridge: StateStorage = {
  getItem: (k) => adapter.getItem(k),
  setItem: (k, v) => {
    adapter.setItem(k, v);
  },
  removeItem: (k) => {
    adapter.removeItem(k);
  },
};

export const jsonStorage = <T,>() => createJSONStorage<T>(() => bridge);

interface Rehydratable {
  persist: { rehydrate: () => Promise<void> | void };
}

const registry: Rehydratable[] = [];
export function registerStore<T extends Rehydratable>(store: T): T {
  registry.push(store);
  return store;
}

/** Loads every persisted store from the configured storage. */
export async function hydrateStores(): Promise<void> {
  await Promise.all(registry.map((s) => s.persist.rehydrate()));
}

/** Browser localStorage adapter that is safe to import during server rendering. */
export const webStorage: KeyValueStorage = {
  getItem: (k) => (typeof window === 'undefined' ? null : window.localStorage.getItem(k)),
  setItem: (k, v) => {
    if (typeof window !== 'undefined') window.localStorage.setItem(k, v);
  },
  removeItem: (k) => {
    if (typeof window !== 'undefined') window.localStorage.removeItem(k);
  },
};
