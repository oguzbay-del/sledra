import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, initializeAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: 'gen-lang-client-0366132571',
  appId: '1:227292945559:web:f915421b66119f525dddd2',
  apiKey: 'AIzaSyAaf8PjftcpIzt99v2IldMqKP0h0G3zDmI',
  authDomain: 'gen-lang-client-0366132571.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-mobil-364ba2ba-f549-4379-a357-f6f00837e07b',
  storageBucket: 'gen-lang-client-0366132571.firebasestorage.app',
  messagingSenderId: '227292945559',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let authInstance;
try {
  // React Native persistence via AsyncStorage when available
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const authModule = require('firebase/auth');
  if (typeof authModule.getReactNativePersistence === 'function') {
    authInstance = initializeAuth(app, {
      persistence: authModule.getReactNativePersistence(AsyncStorage),
    });
  } else {
    authInstance = getAuth(app);
  }
} catch {
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = initializeFirestore(app, {}, firebaseConfig.firestoreDatabaseId);
