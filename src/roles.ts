// Keep these values aligned with the Firestore security rules.
export const ROLES = Object.freeze({
  ADMIN: 'admin',
  STUDENT: 'student',
})

export function hasAdminRole(data: unknown): boolean {
  return typeof data === 'object' && data !== null && 'role' in data && data.role === ROLES.ADMIN
}
