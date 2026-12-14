# Carteirinha — v2

React app with Google sign-in, Firestore student records and an administrator screen. The `v2` branch is a separate development version and is not deployed automatically.

## Firebase setup

1. Create a Firebase project and register a web app. Copy its web app configuration (these values identify the project; they are not admin credentials).
2. In Authentication → Sign-in method, enable Google. Under Authentication → Settings → Authorized domains, add `estudante.live` and any development domains you use, such as `localhost`.
3. Create a Cloud Firestore database. Start in production mode and publish the contents of `firestore.rules` in the Firestore Rules tab **before adding real data**. These rules allow only administrators to create records, each signed-in student to read their own record, and the public to read the limited card validation record. Administrator records cannot be created through the application.
4. Copy `.env.example` to `.env.local` and fill in the Firebase web config fields. Never put service account keys or other privileged credentials in Vite environment variables. Run `npm install` and `npm run dev`.
5. Sign in with the Google account that will be administrator. In Firebase Authentication → Users, copy its UID. In the Firestore console, create a document in collection `admins` with that UID as its document ID. The document may contain a field such as `role: "admin"`. Only a trusted Firebase project administrator should create these documents.
6. Open `/admin` and sign in with that Google account. Add a student using the same Google email they will use to sign in. Each email can currently have one card; records cannot currently be edited or removed through the app.
7. The student signs in at `/`. Their QR code opens `/validation/<code>`, a public lookup showing only the card's name, institution, year and usage code. This is a lookup in this application, not independent verification of enrollment or official student status.

The optional photo field is a URL: anyone who can access that URL may be able to view the photo. Use an appropriately access-controlled image service for sensitive images; this version does not upload images.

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
