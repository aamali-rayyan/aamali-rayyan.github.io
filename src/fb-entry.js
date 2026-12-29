import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, memoryLocalCache, doc, collection, getDocFromServer, getDocsFromServer, setDoc, deleteDoc, onSnapshot, enableNetwork, disableNetwork } from 'firebase/firestore';
window.FB = cfg => {
  const app = initializeApp(cfg), auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  if (cfg.authEmu) connectAuthEmulator(auth, cfg.authEmu, { disableWarnings: true });
  const fs = initializeFirestore(app, { localCache: memoryLocalCache(), experimentalAutoDetectLongPolling: true });
  return {
    onUser: f => onAuthStateChanged(auth, f), signIn: (e, p) => signInWithEmailAndPassword(auth, e, p), signUp: (e, p) => createUserWithEmailAndPassword(auth, e, p), reset: e => { auth.languageCode = 'ar'; return sendPasswordResetEmail(auth, e) }, signOut: () => signOut(auth),
    get: async p => { const s = await getDocFromServer(doc(fs, p)); return s.exists() ? s.data() : null }, set: (p, d) => setDoc(doc(fs, p), d), del: p => deleteDoc(doc(fs, p)), list: async c => (await getDocsFromServer(collection(fs, c))).docs.map(d => [d.id, d.data()]),
    watch: (c, n, e) => onSnapshot(collection(fs, c), { includeMetadataChanges: true }, s => n(s.docs.map(d => [d.id, d.data()]), s.metadata.fromCache), e), kick: async () => { await disableNetwork(fs); await enableNetwork(fs) }
  };
};
