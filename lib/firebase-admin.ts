import { getApps, initializeApp, cert, getApp, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import appletConfig from '../firebase-applet-config.json';

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || appletConfig.projectId;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');

let app: App | null = null;

if (!getApps().length) {
  try {
    if (clientEmail && privateKey) {
      app = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        databaseURL: `https://${projectId}.firebaseio.com`,
      });
    } else {
      app = initializeApp({
        projectId,
      });
    }
  } catch (error) {
    console.warn('Firebase Admin initialization warning:', error);
  }
} else {
  app = getApp();
}

export const adminAuth: Auth | null = app ? getAuth(app) : null;
export const adminDb: Firestore | null = app ? getFirestore(app) : null;

export async function verifyIdToken(token: string) {
  if (!adminAuth) return null;
  try {
    return await adminAuth.verifyIdToken(token);
  } catch (err) {
    console.error('Failed to verify token', err);
    return null;
  }
}

