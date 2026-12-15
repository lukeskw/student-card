export interface MockUser {
  uid: string
  email: string
}
export type MockDocument = Record<string, unknown>
export type MockStore = Record<string, MockDocument>

const storedUser = localStorage.getItem('e2e-current-user')
export const auth: { currentUser: MockUser | null } = {
  currentUser: storedUser ? (JSON.parse(storedUser) as MockUser) : null,
}
export const db = {}
const listeners = new Set<(user: MockUser | null) => void>()

export function onAuthStateChanged(_auth: unknown, callback: (user: MockUser | null) => void) {
  listeners.add(callback)
  queueMicrotask(() => callback(auth.currentUser))
  return () => {
    listeners.delete(callback)
  }
}

export async function signIn() {
  const next = localStorage.getItem('e2e-next-user')
  if (!next) throw new Error('No mock user configured')
  auth.currentUser = JSON.parse(next) as MockUser
  localStorage.setItem('e2e-current-user', JSON.stringify(auth.currentUser))
  for (const listener of listeners) listener(auth.currentUser)
}

export async function signOut() {
  auth.currentUser = null
  localStorage.removeItem('e2e-current-user')
  for (const listener of listeners) listener(null)
}

export function getStore(): MockStore {
  return JSON.parse(localStorage.getItem('e2e-store') || '{}') as MockStore
}

export function setStore(store: MockStore) {
  localStorage.setItem('e2e-store', JSON.stringify(store))
}
