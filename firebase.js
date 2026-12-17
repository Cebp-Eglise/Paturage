import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "À REMPLIR",
  authDomain: "paturage-cite.firebaseapp.com",
  projectId: "paturage-cite",
  storageBucket: "paturage-cite.firebasestorage.app",
  messagingSenderId: "À REMPLIR",
  appId: "À REMPLIR"
};
export const configOK = !firebaseConfig.apiKey.startsWith("VOTRE_") && !firebaseConfig.apiKey.startsWith("À REMPLIR");
export const app = configOK ? initializeApp(firebaseConfig) : null;
export const auth = configOK ? getAuth(app) : null;
export const db = configOK ? getFirestore(app) : null;
