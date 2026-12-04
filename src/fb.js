// يُجمَّع هذا الملف تلقائياً إلى www/vendor/fb.js أثناء البناء (npm run build)
import { initializeApp } from 'firebase/app';
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence,
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, sendEmailVerification, GoogleAuthProvider, signInWithPopup,
  browserPopupRedirectResolver
} from 'firebase/auth';
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, deleteDoc, getDocs, collection, query, where, onSnapshot, orderBy, limit, documentId
} from 'firebase/firestore';
import { getMessaging, getToken, isSupported } from 'firebase/messaging';

window.FB = {
  init(cfg) {
    const app = initializeApp(cfg);
    const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver });
    const db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
    });
    return { app, auth, db };
  },
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, sendEmailVerification, signInWithPopup,
  googleProvider: () => new GoogleAuthProvider(),
  doc, setDoc, deleteDoc, getDocs, collection, query, where, onSnapshot, orderBy, limit, documentId,
  getMessaging, getToken, isSupported
};
