import * as admin from 'firebase-admin';
import appletConfig from '../firebase-applet-config.json';

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID || appletConfig.projectId;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n');

if (!admin.apps.length) {
  try {
    if (clientEmail && privateKey) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey,
        }),
        databaseURL: `https://${projectId}.firebaseio.com`,
      });
    } else {
      admin.initializeApp({
        projectId,
      });
    }
  } catch (error) {
    console.warn('Firebase Admin initialization warning:', error);
  }
}

export const adminAuth = admin.apps.length ? admin.auth() : null;
export const adminDb = admin.apps.length ? admin.firestore() : null;

export async function verifyIdToken(token: string) {
  if (!adminAuth) return null;
  try {
    return await adminAuth.verifyIdToken(token);
  } catch (err) {
    console.error('Failed to verify token', err);
    return null;
  }
}
