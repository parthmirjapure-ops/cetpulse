import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { FIREBASE_CLIENT_CONFIG } from "@/lib/firebase-credentials";

const firebaseConfig = FIREBASE_CLIENT_CONFIG;

let app: FirebaseApp;
let auth: Auth;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}
auth = getAuth(app);

// Always true now thanks to hardcoded fallbacks in firebase-credentials.ts
const hasConfig = true;

export { app, auth, hasConfig, firebaseConfig };
