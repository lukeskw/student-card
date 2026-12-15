import { getStore, setStore } from './state'
import type { MockDocument, MockStore } from './state'

type Ref = { path: string; field?: string; value?: unknown; max?: number }
function snapshot(store: MockStore, ref: Ref) {
  const value = store[ref.path]
  return {
    id: ref.path.split('/').at(-1) ?? '',
    exists: () => value !== undefined,
    data: () => value,
  }
}
export function doc(_db: unknown, collection: string, id: string): Ref {
  return { path: `${collection}/${id}` }
}
export function collection(_db: unknown, name: string): Ref {
  return { path: name }
}
export function where(field: string, _operator: '==', value: unknown) {
  return { field, value }
}
export function limit(max: number) {
  return { max }
}
export function query(ref: Ref, ...constraints: Partial<Ref>[]): Ref {
  return Object.assign({}, ref, ...constraints)
}
export async function getDoc(ref: Ref) {
  if (localStorage.getItem('e2e-fail-read') === ref.path) throw new Error('Mock read failure')
  return snapshot(getStore(), ref)
}
export const getDocFromServer = getDoc
export async function getDocs(ref: Ref) {
  const store = getStore()
  const prefix = `${ref.path}/`
  if (ref.path === 'students' && ref.field) {
    localStorage.setItem(
      'e2e-preview-queries',
      String(Number(localStorage.getItem('e2e-preview-queries') || 0) + 1),
    )
  }
  const docs = Object.keys(store)
    .filter((path) => path.startsWith(prefix) && !path.slice(prefix.length).includes('/'))
    .filter((path) => !ref.field || store[path][ref.field] === ref.value)
    .slice(0, ref.max)
    .map((path) => snapshot(store, { path }))
  return { docs, size: docs.length, empty: docs.length === 0 }
}
export async function runTransaction<T>(
  _db: unknown,
  callback: (transaction: {
    get: (ref: Ref) => Promise<ReturnType<typeof snapshot>>
    set: (ref: Ref, value: MockDocument) => void
    update: (ref: Ref, value: MockDocument) => void
    delete: (ref: Ref) => void
  }) => Promise<T>,
): Promise<T> {
  const store = getStore()
  const transaction = {
    get: async (ref: Ref) => snapshot(store, ref),
    set: (ref: Ref, value: MockDocument) => {
      store[ref.path] = value
    },
    update: (ref: Ref, value: MockDocument) => {
      store[ref.path] = { ...store[ref.path], ...value }
    },
    delete: (ref: Ref) => {
      delete store[ref.path]
    },
  }
  const result = await callback(transaction)
  setStore(store)
  return result
}
