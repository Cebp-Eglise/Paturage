@@ -5,12 +5,12 @@ import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-aut
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_PROJET.firebaseapp.com",
  projectId: "VOTRE_PROJET",
  storageBucket: "VOTRE_PROJET.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000"
  apiKey: "AIzaSyDiUJKLveDmUtdxC98r-hkUVngREO3WVHg",
  authDomain: "paturage-cite.firebaseapp.com",
  projectId: "paturage-cite",
  storageBucket: "paturage-cite.firebasestorage.app",
  messagingSenderId: "275197325804",
  appId: "1:275197325804:web:53aa77c385eda43850d0c9",
};
export const configOK = !firebaseConfig.apiKey.startsWith("VOTRE_");
export const app = configOK ? initializeApp(firebaseConfig) : null;
