import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth, Auth } from "firebase-admin/auth";
import { getFirestore, Firestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

// Vercel build safety: Don't crash if keys are missing during the build phase
const hasAdminConfig = !!(projectId && clientEmail && privateKey);

let adminAuth: Auth | any = null;
let adminDb: Firestore | any = null;

if (hasAdminConfig) {
  try {
    if (!getApps().length) {
      const adminApp = initializeApp({
        credential: cert({
          projectId: projectId!,
          clientEmail: clientEmail!,
          privateKey: privateKey!,
        }),
      });
      adminAuth = getAuth(adminApp);
      adminDb = getFirestore(adminApp);
    } else {
      adminAuth = getAuth();
      adminDb = getFirestore();
    }
  } catch (e) {
    console.error("Firebase Admin Init Error:", e);
  }
}

export { adminAuth, adminDb, hasAdminConfig };

export async function verifyFirebaseToken(token: string, isSessionCookie = false) {
  if (!adminAuth) throw new Error("Firebase Admin not configured");
  if (isSessionCookie) {
    try {
      return await adminAuth.verifySessionCookie(token, true);
    } catch (e) {
      return await adminAuth.verifyIdToken(token);
    }
  }
  return await adminAuth.verifyIdToken(token);
}
