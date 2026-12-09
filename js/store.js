// Accès aux comptes (Firebase Auth) et aux données (Firestore).
// Les écritures ne sont pas attendues côté serveur : Firestore les garde sur le téléphone et les envoie dès que le réseau revient.
import {
  initializeApp, initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, sendEmailVerification,
  EmailAuthProvider, reauthenticateWithCredential, updatePassword, deleteUser, connectAuthEmulator,
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator,
  doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, query, where, orderBy, increment, writeBatch
} from "./vendor/firebase.js";
import { firebaseConfig } from "./config.js";

const params = new URLSearchParams(location.search);
export const EMU = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && params.has("emu");
const cfg = EMU ? { apiKey: "demo-key", authDomain: "demo-tilift.firebaseapp.com", projectId: "demo-tilift", appId: "demo-app" } : firebaseConfig;
export const READY = !!(cfg && cfg.apiKey && cfg.projectId && !/REMPLIR/.test(cfg.apiKey));

let app = null, auth = null, db = null;
if (READY) {
  app = initializeApp(cfg);
  auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  auth.languageCode = "fr";
  let cache;
  try { cache = persistentLocalCache({ tabManager: persistentMultipleTabManager() }); } catch (e) { cache = undefined; }
  db = initializeFirestore(app, cache ? { localCache: cache } : {});
  if (EMU) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
}

const uid = () => (auth && auth.currentUser ? auth.currentUser.uid : null);
const nowIso = () => new Date().toISOString();
const data = snap => (snap.exists() ? Object.assign({ id: snap.id }, snap.data()) : null);
const list = snap => snap.docs.map(d => Object.assign({ id: d.id }, d.data()));
// Firestore refuse les valeurs undefined : on les enlève avant d'écrire.
export const clean = v => JSON.parse(JSON.stringify(v, (k, x) => (x === undefined ? null : x)));

// Écriture sans attendre le serveur : erreurs remontées à onError.
let onError = () => {};
export function setErrorHandler(fn) { onError = fn; }
function bg(p) { p.catch(e => onError(e)); return p; }

export function errText(e) {
  const c = (e && e.code) || "";
  const M = {
    "auth/email-already-in-use": "Un compte existe déjà avec cet email. Connecte-toi plutôt.",
    "auth/invalid-email": "Cette adresse email n'est pas valide.",
    "auth/weak-password": "Mot de passe trop faible : 8 caractères minimum.",
    "auth/missing-password": "Entre ton mot de passe.",
    "auth/invalid-credential": "Email ou mot de passe incorrect.",
    "auth/invalid-login-credentials": "Email ou mot de passe incorrect.",
    "auth/wrong-password": "Mot de passe incorrect.",
    "auth/user-not-found": "Aucun compte avec cet email.",
    "auth/user-disabled": "Ce compte est désactivé.",
    "auth/too-many-requests": "Trop d'essais d'affilée. Réessaie dans quelques minutes.",
    "auth/network-request-failed": "Pas de connexion internet. Réessaie quand le réseau revient.",
    "auth/requires-recent-login": "Pour ta sécurité, entre de nouveau ton mot de passe.",
    "permission-denied": "Action refusée.",
    "unavailable": "Pas de connexion internet. Réessaie quand le réseau revient."
  };
  return M[c] || "Une erreur est survenue. Réessaie dans un instant.";
}

/* ---------- Comptes ---------- */
export const Auth = {
  ready: READY,
  current: () => (auth ? auth.currentUser : null),
  onChange(cb) { if (!auth) { cb(null); return () => {}; } return onAuthStateChanged(auth, cb); },
  async signUp(email, pw) {
    const r = await createUserWithEmailAndPassword(auth, email, pw);
    try { await sendEmailVerification(r.user); } catch (e) { /* l'email de confirmation peut être renvoyé depuis le compte */ }
    return r.user;
  },
  signIn: (email, pw) => signInWithEmailAndPassword(auth, email, pw).then(r => r.user),
  signOut: () => signOut(auth),
  reset: email => sendPasswordResetEmail(auth, email),
  resendVerification: () => sendEmailVerification(auth.currentUser),
  reload: () => auth.currentUser.reload(),
  async reauth(pw) { const u = auth.currentUser; await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, pw)); },
  async changePassword(oldPw, newPw) { await Auth.reauth(oldPw); await updatePassword(auth.currentUser, newPw); },
  async deleteAccount(pw) {
    if (pw) await Auth.reauth(pw);
    await Data.wipe();
    await deleteUser(auth.currentUser);
  }
};

/* ---------- Données du membre ---------- */
const U = (...p) => doc(db, "users", uid(), ...p);
const UC = name => collection(db, "users", uid(), name);

export const Data = {
  async profil() { return data(await getDoc(U())); },
  setProfil(part) { return bg(setDoc(U(), clean(part), { merge: true })); },

  async programmes() { return list(await getDocs(UC("programmes"))); },
  async programme(id) { return id ? data(await getDoc(U("programmes", id))) : null; },
  saveProgramme(prog) {
    const id = prog.id || "p" + Date.now().toString(36);
    const body = clean(Object.assign({}, prog, { maj: nowIso() })); delete body.id;
    bg(setDoc(U("programmes", id), body));
    return id;
  },
  removeProgramme: id => bg(deleteDoc(U("programmes", id))),

  async seances() { return list(await getDocs(query(UC("seances"), orderBy("date", "desc")))); },
  addSeance(s) {
    const id = s.date + "_" + (s.key || "x") + "_" + Date.now().toString(36);
    bg(setDoc(U("seances", id), clean(s)));
    return id;
  },
  setSeance: (id, s) => bg(setDoc(U("seances", id), clean(s))),
  removeSeance: id => bg(deleteDoc(U("seances", id))),

  async mesures() { return list(await getDocs(query(UC("mesures"), orderBy("date", "desc")))); },
  setMesure: (date, m) => bg(setDoc(U("mesures", date), clean(Object.assign({}, m, { date })))),
  removeMesure: date => bg(deleteDoc(U("mesures", date))),

  // Écriture groupée (import) : attendue, pour pouvoir dire quand c'est fini.
  // Lots de 20 : chaque écriture vérifie la fiche compte, et les règles limitent ces vérifications à 20 par lot.
  async importBatch(seances, mesures, onProgress) {
    const ops = [];
    for (const s of seances) ops.push([U("seances", s.id), s.body]);
    for (const m of mesures) ops.push([U("mesures", m.date), m]);
    for (let i = 0; i < ops.length; i += 20) {
      const b = writeBatch(db);
      for (const [ref, body] of ops.slice(i, i + 20)) b.set(ref, clean(body));
      await b.commit();
      if (onProgress) onProgress(Math.min(ops.length, i + 20), ops.length);
    }
    return ops.length;
  },

  // Suppression de toutes les données du membre (avant la suppression du compte).
  async wipe() {
    const me = uid();
    const refs = [];
    for (const name of ["programmes", "seances", "mesures"]) {
      const snap = await getDocs(UC(name));
      snap.forEach(d => refs.push(d.ref));
    }
    try {
      const ideas = await getDocs(query(collection(db, "idees"), where("uid", "==", me)));
      for (const d of ideas.docs) await deleteDoc(d.ref);
    } catch (e) { /* pas d'idée envoyée */ }
    refs.push(U());
    refs.push(doc(db, "comptes", me));
    for (let i = 0; i < refs.length; i += 400) {
      const b = writeBatch(db);
      for (const r of refs.slice(i, i + 400)) b.delete(r);
      await b.commit();
    }
  },

  async exportAll() {
    const [profil, programmes, seances, mesures] = await Promise.all([Data.profil(), Data.programmes(), Data.seances(), Data.mesures()]);
    return { app: "tilift", v: 1, date: nowIso(), email: auth.currentUser.email, profil, programmes, seances, mesures };
  }
};

/* ---------- Fiche compte (visible par le coach : pseudo, email, dates, objectif) ---------- */
export const Compte = {
  async get(id) { return data(await getDoc(doc(db, "comptes", id || uid()))); },
  create(c) {
    const u = auth.currentUser;
    return setDoc(doc(db, "comptes", u.uid), clean({ pseudo: (c.pseudo || "").slice(0, 40), email: u.email, date: nowIso(), actif: nowIso(), objectif: c.objectif || "", niveau: c.niveau || "", sport: c.sport || "" }));
  },
  update(part) { return bg(updateDoc(doc(db, "comptes", uid()), clean(part))); },
  touch() { return bg(updateDoc(doc(db, "comptes", uid()), { actif: nowIso() })); }
};

/* ---------- Public : annonce, modèles, exercices modifiés ---------- */
export const Public = {
  async annonce() { try { return data(await getDoc(doc(db, "annonces", "accueil"))); } catch (e) { return null; } },
  async modeles() { try { return list(await getDocs(collection(db, "modeles"))); } catch (e) { return []; } },
  async exos() { try { return list(await getDocs(collection(db, "exos"))); } catch (e) { return []; } },
  async porte(id) { return data(await getDoc(doc(db, "portes", id))); }
};

export function stat(name) {
  if (!db || !uid()) return;
  bg(setDoc(doc(db, "stats", name), { n: increment(1) }, { merge: true }));
}

export function sendIdee(type, texte, pseudo, page) {
  return setDoc(doc(collection(db, "idees")), clean({ uid: uid(), pseudo: (pseudo || "").slice(0, 40), type, texte: String(texte).slice(0, 2000), page: (page || "").slice(0, 200), date: nowIso() }));
}

/* ---------- Coach ---------- */
export const Admin = {
  async adminUid() { try { const d = await getDoc(doc(db, "config", "admin")); return d.exists() ? d.data().uid : null; } catch (e) { return undefined; } },
  claim: () => setDoc(doc(db, "config", "admin"), { uid: uid(), date: nowIso() }),
  async comptes() { return list(await getDocs(collection(db, "comptes"))); },
  setCompte: (id, part) => updateDoc(doc(db, "comptes", id), part),
  // Email exclu : impossible de recréer un compte avec (après une suppression par l'administrateur).
  ban: email => setDoc(doc(db, "bannis", String(email).toLowerCase()), { date: nowIso() }),
  async stats() { return list(await getDocs(collection(db, "stats"))); },
  setAnnonce: a => setDoc(doc(db, "annonces", "accueil"), clean(Object.assign({}, a, { date: nowIso() }))),
  saveModele: (id, m) => setDoc(doc(db, "modeles", id), clean(m)),
  removeModele: id => deleteDoc(doc(db, "modeles", id)),
  saveExo: (id, e) => setDoc(doc(db, "exos", id), clean(e)),
  removeExo: id => deleteDoc(doc(db, "exos", id)),
  async idees() { return list(await getDocs(query(collection(db, "idees"), orderBy("date", "desc")))); },
  removeIdee: id => deleteDoc(doc(db, "idees", id)),
  async portes() { return list(await getDocs(collection(db, "portes"))); },
  setPorte: (id, email) => setDoc(doc(db, "portes", id), { e: email, date: nowIso() }),
  removePorte: id => deleteDoc(doc(db, "portes", id))
};

// Identifiant de la porte coach : PBKDF2 du code (200 000 tours). Le code lui-même n'est jamais enregistré.
export async function porteId(code) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode("tilift-porte-coach-v1"), iterations: 200000, hash: "SHA-256" }, key, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, "0")).join("");
}
