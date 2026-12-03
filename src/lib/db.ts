import type { Session } from './session'

// Abgeschlossene Trainings liegen nur auf dem Gerät, in IndexedDB.
const DB_NAME = 'work-out-app'
const STORE = 'sessions'

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' })
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return open().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const req = fn(db.transaction(STORE, mode).objectStore(STORE))
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      }),
  )
}

// Neueste zuerst
export async function loadSessions(): Promise<Session[]> {
  const all = await run<Session[]>('readonly', (s) => s.getAll())
  return all.sort((a, b) => b.startedAt - a.startedAt)
}

export function saveSession(session: Session) {
  return run('readwrite', (s) => s.put(session))
}

// Bittet den Browser, die Daten nicht automatisch zu löschen.
export function requestPersistentStorage() {
  void navigator.storage?.persist?.()
}
