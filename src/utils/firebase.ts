import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth'
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

export const configured = Object.values(config).every(Boolean)
const app = configured ? initializeApp(config) : null
export const auth = app ? getAuth(app) : null
export const db = app
  ? initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    })
  : null
export function requireDb() {
  if (!db) throw new Error('O Firebase não está configurado.')
  return db
}

export function signIn() {
  if (!auth) throw new Error('O Firebase não está configurado.')
  return signInWithPopup(auth, new GoogleAuthProvider())
}
