export { auth, db, signIn } from './state'
import { db } from './state'
export const configured = true
export function requireDb() {
  return db
}
