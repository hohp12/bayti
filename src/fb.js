// يُجمَّع هذا الملف تلقائياً إلى www/vendor/fb.js أثناء البناء (npm run build)
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence,
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, collection, query, where, onSnapshot, orderBy, limit, documentId
} from 'firebase/firestore';
import { getMessaging, getToken, isSupported } from 'firebase/messaging';

window.FB = {
  init(cfg) {
    const app = initializeApp(cfg);
    const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
    const db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    });
    return { app, auth, db };
  },
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut,
  doc, setDoc, collection, query, where, onSnapshot, orderBy, limit, documentId,
  getMessaging, getToken, isSupported
};
