// firebase.js — connexion à Firebase (à remplir UNE fois)
// Console Firebase > Paramètres du projet > Vos applications > application Web > "Configuration"
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyDiUJKLveDmUtdxC98r-hkUVngREO3WVHg",
  authDomain: "paturage-cite.firebaseapp.com",
  projectId: "paturage-cite",
  storageBucket: "paturage-cite.firebasestorage.app",
  messagingSenderId: "275197325804",
  appId: "1:275197325804:web:53aa77c385eda43850d0c9",
};
export const configOK = !firebaseConfig.apiKey.startsWith("VOTRE_");
export const app = configOK ? initializeApp(firebaseConfig) : null;
export const auth = configOK ? getAuth(app) : null;
export const db = configOK ? getFirestore(app) : null;
