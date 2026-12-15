// Keep these values aligned with the Firestore security rules.
export const ROLES = Object.freeze({
  ADMIN: 'admin',
  STUDENT: 'student',
})

export function hasAdminRole(data) {
  return data?.role === ROLES.ADMIN
}
