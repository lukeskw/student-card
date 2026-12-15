import { getStore, setStore } from './state'
import type { MockDocument, MockStore } from './state'

type Ref = { path: string }
function snapshot(store: MockStore, ref: Ref) {
  const value = store[ref.path]
  return { id: ref.path.split('/').at(-1) ?? '', exists: () => value !== undefined, data: () => value }
}
export function doc(_db: unknown, collection: string, id: string): Ref { return { path: `${collection}/${id}` } }
export function collection(_db: unknown, name: string): Ref { return { path: name } }
export async function getDoc(ref: Ref) { return snapshot(getStore(), ref) }
export const getDocFromServer = getDoc
export async function getDocs(ref: Ref) {
  const store = getStore()
  const prefix = `${ref.path}/`
  return { docs: Object.keys(store).filter((path) => path.startsWith(prefix) && !path.slice(prefix.length).includes('/')).map((path) => snapshot(store, { path })) }
}
export async function runTransaction<T>(_db: unknown, callback: (transaction: {
  get: (ref: Ref) => Promise<ReturnType<typeof snapshot>>
  set: (ref: Ref, value: MockDocument) => void
  update: (ref: Ref, value: MockDocument) => void
  delete: (ref: Ref) => void
}) => Promise<T>): Promise<T> {
  const store = getStore()
  const transaction = {
    get: async (ref: Ref) => snapshot(store, ref),
    set: (ref: Ref, value: MockDocument) => { store[ref.path] = value },
    update: (ref: Ref, value: MockDocument) => { store[ref.path] = { ...store[ref.path], ...value } },
    delete: (ref: Ref) => { delete store[ref.path] },
  }
  const result = await callback(transaction)
  setStore(store)
  return result
}
