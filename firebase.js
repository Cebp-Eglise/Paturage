// firebase.js — initialisation commune (Authentication + Firestore)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
export * from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const configOk = !String(firebaseConfig.apiKey).startsWith("COLLER");
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Session : { u: utilisateur Firebase ou null, profil: {nom, photo, email}, roles: ["super","contenu","caisse","biens"] }
const invite = { u: null, profil: null, roles: [] };
export const session = Promise.race([
  new Promise(function (ok) {
    onAuthStateChanged(auth, async function (u) {
      var profil = null, roles = [];
      if (u) {
        try {
          var r = await Promise.all([getDoc(doc(db, "users", u.uid)), getDoc(doc(db, "staff", u.uid))]);
          profil = r[0].exists() ? r[0].data() : { nom: u.email, photo: "", email: u.email };
          roles = r[1].exists() ? (r[1].data().roles || []) : [];
        } catch (e) { profil = { nom: u.email, photo: "", email: u.email }; }
      }
      ok({ u: u, profil: profil, roles: roles });
    }, function () { ok(invite); });
  }),
  new Promise(function (ok) { setTimeout(function () { ok(invite); }, 6000); })
]);
