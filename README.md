# Carteirinha — v2

React app with Google sign-in, Firestore student records and an administrator screen. The `v2` branch is a separate development version and is not deployed automatically.

## Firebase setup

1. Create a Firebase project and register a web app. Copy its web app configuration (these values identify the project; they are not admin credentials).
2. In Authentication → Sign-in method, enable Google. Under Authentication → Settings → Authorized domains, add `estudante.live` and any development domains you use, such as `localhost`.
3. Create a Cloud Firestore database. Start in production mode and publish the contents of `firestore.rules` in the Firestore Rules tab **before adding real data**. These rules allow only administrators to create records, each signed-in student to read their own record, and the public to read the limited card validation record. Administrator records cannot be created through the application.
4. Copy `.env.example` to `.env.local` and fill in the Firebase web config fields. Never put service account keys or other privileged credentials in Vite environment variables. Run `npm install` and `npm run dev`.
5. Sign in with the Google account that will be administrator. In Firebase Authentication → Users, copy its UID. In the Firestore console, create a document in collection `admins` with that UID as its document ID. The document may contain a field such as `role: "admin"`. Only a trusted Firebase project administrator should create these documents.
6. Open `/admin` and sign in with that Google account. Add a student using the same Google email they will use to sign in. Each email can currently have one card. Use the pencil button to edit a student's details or replace their photo; their login email and QR link remain unchanged. The delete button removes the student, CPF index and public validation record after confirmation. Changing a login email is not supported in the app.
7. The student signs in at `/`. Their QR code opens `/validation/<uuid>`, a public lookup showing only the card's name, institution, year and usage code. Existing cards continue using their original code in the URL. This is a public card lookup, not a login mechanism or independent verification of enrollment or official student status.

Admins can optionally select a JPEG, PNG or WebP photo of up to 8 MB. The browser resizes and compresses it to a JPEG data URL of at most 180,000 characters in the student's private Firestore record. Firestore security rules restrict the full record, including the photo, to that student and administrators. Existing records using a photo URL still display it; those URLs retain their own access rules. Publish the latest Firestore rules before creating cards with photos.

Firestore uses a persistent browser cache. Records read on a device, including student details and photos viewed by an administrator, may remain there after sign-out. Use trusted devices and clear browser site data when appropriate. Cached data may be stale while offline; the QR lookup does not prove current enrollment. Caching Firestore data alone does not make the site itself available offline: the app must already be loaded or its assets available in the browser cache.

### Existing records and duplicate protection

Publish the current `firestore.rules` before using this version. The application stores student documents by normalized email and maintains a `cpfIndex` document keyed by the 11 CPF digits. Student and CPF index documents are created in one transaction. Once existing students are indexed, new records with the same email or CPF are rejected even when multiple administrators submit concurrently. Only administrators can read the CPF index.

Editing a CPF atomically replaces the index entry, and editing the public fields updates the associated QR validation record in the same transaction. The form rejects a stale edit if another administrator already changed the record.

If students were added before CPF indexing, open `/admin` and select **Sincronizar CPFs** before adding new students. The migration checks the existing list for invalid or repeated CPFs before creating indexes. Resolve any reported duplicates or malformed CPFs in the Firebase console first. Do not create new students with older clients while migrating. The UI only checks that a CPF has 11 digits; it does not validate its check digits.

For GitHub Pages, `public/404.html` redirects direct requests such as `/admin` to the app, which restores the requested route. Deployments must include this file. Until Firebase is configured and the authorization rules are tested against the real project or emulator, do not replace the existing production site.

## Development

```
npm install
npm run dev
npm run lint
npm test
npm run build
```

The existing v1 repository history and prior deployment contain student information. Making the new database private does not remove previously published data or images from Git history or caches.
