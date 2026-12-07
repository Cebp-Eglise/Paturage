// ============================================================
// config.js — Connexion à Firebase (base de données du site)
// Les autres modules importent "db" depuis ce fichier.
// À FAIRE UNE SEULE FOIS : remplacer les valeurs ci-dessous par
// celles de la console Firebase (Paramètres du projet > Vos applications).
// ============================================================
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_PROJET.firebaseapp.com",
  projectId: "VOTRE_PROJET",
  storageBucket: "VOTRE_PROJET.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
};

// Vrai seulement quand les valeurs ci-dessus ont été remplacées
export const configOK = !firebaseConfig.apiKey.startsWith("VOTRE_");

export const app = configOK ? initializeApp(firebaseConfig) : null;
export const db  = configOK ? getFirestore(app) : null;

// Petit utilitaire partagé : protège le texte avant de l'afficher dans la page
export function esc(t){
  return String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
export function dateFr(ts){
  try{ return (ts && ts.toDate ? ts.toDate() : new Date(ts)).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}); }
  catch(e){ return ""; }
}
