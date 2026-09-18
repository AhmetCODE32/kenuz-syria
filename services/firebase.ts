import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, setDoc, getDoc, collection } from 'firebase/firestore';
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || ""
};

const app = initializeApp(firebaseConfig);

// Initialize Firebase App Check with reCAPTCHA v3 only in production (not on localhost)
if (typeof window !== 'undefined' && import.meta.env.VITE_FIREBASE_API_KEY && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider('6LeYuY0tAAAAAAy03DJPiERZYvSB3wntwjUmUgML'),
      isTokenAutoRefreshEnabled: true
    });
  } catch (err) {
    console.warn("App Check initialization skipped or failed:", err);
  }
}

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
});

export const seedPlacesToFirebase = async (data: any[]) => {
  console.log("Seeding started...");
  for (const item of data) {
    try {
      const docRef = doc(db, 'places_details', item.id);
      await setDoc(docRef, {
        ...item,
        updatedAt: new Date().toISOString()
      });
      console.log(`Seeded: ${item.id}`);
    } catch (error) {
      console.error(`Error seeding ${item.id}:`, error);
    }
  }
  console.log("Seeding finished!");
};

export const seedFoodToFirebase = async (data: any[]) => {
  console.log("Food seeding started...");
  for (const item of data) {
    try {
      const docRef = doc(db, 'gastronomy', item.id);
      await setDoc(docRef, {
        ...item,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      console.log(`Seeded food: ${item.id}`);
    } catch (error) {
      console.error(`Error seeding food ${item.id}:`, error);
    }
  }
  console.log("Food seeding finished!");
};
