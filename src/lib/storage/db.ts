// Tiny IndexedDB helper (no external deps). Safe to import in client components only.

const DB_NAME = 'floraco-db';
const DB_VERSION = 1;

export type StoreName = 'sightings' | 'cache';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB no disponible'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('sightings')) {
        const store = db.createObjectStore('sightings', { keyPath: 'id' });
        store.createIndex('by_observedAt', 'observedAt', { unique: false });
        store.createIndex('by_plantSlug', 'plantSlug', { unique: false });
      }
      if (!db.objectStoreNames.contains('cache')) {
        const store = db.createObjectStore('cache', { keyPath: 'key' });
        store.createIndex('by_ts', 'ts', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Error abriendo IndexedDB'));
  });
}

async function withStore<T>(storeName: StoreName, mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T> | void): Promise<T> {
  const db = await openDb();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let request: IDBRequest<T> | void;
    try {
      request = fn(store);
    } catch (e) {
      reject(e);
      return;
    }
    tx.oncomplete = () => {
      db.close();
      resolve((request as IDBRequest<T> | undefined)?.result as T);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Error en transacción IndexedDB'));
    };
  });
}

export async function dbGetAll<T>(storeName: StoreName): Promise<T[]> {
  return withStore<T[]>(storeName, 'readonly', (store) => store.getAll());
}

export async function dbGet<T>(storeName: StoreName, key: string): Promise<T | undefined> {
  return withStore<T | undefined>(storeName, 'readonly', (store) => store.get(key));
}

export async function dbPut<T>(storeName: StoreName, value: T): Promise<void> {
  await withStore(storeName, 'readwrite', (store) => store.put(value as any));
}

export async function dbDelete(storeName: StoreName, key: string): Promise<void> {
  await withStore(storeName, 'readwrite', (store) => store.delete(key));
}

export async function dbClear(storeName: StoreName): Promise<void> {
  await withStore(storeName, 'readwrite', (store) => store.clear());
}
