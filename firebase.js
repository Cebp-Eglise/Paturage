// firebase.js — connexion à Firebase (à remplir UNE fois)
// Console Firebase > Paramètres du projet > Vos applications > application Web > "Configuration"
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_PROJET.firebaseapp.com",
  projectId: "VOTRE_PROJET",
  storageBucket: "VOTRE_PROJET.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
};
export const configOK = !firebaseConfig.apiKey.startsWith("VOTRE_");
export const app = configOK ? initializeApp(firebaseConfig) : null;
export const auth = configOK ? getAuth(app) : null;
export const db = configOK ? getFirestore(app) : null;
