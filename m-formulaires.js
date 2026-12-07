// ============================================================
// m-formulaires.js — Formulaires publics
//  • contact.html   (formulaire id="f-contact")   -> collection "messages"
//  • visiteurs.html (formulaire id="f-visiteur")  -> collection "visiteurs"
// Les données privées ne sont JAMAIS affichées sur le site public :
// les règles Firestore autorisent d'ENVOYER, pas de LIRE.
// ============================================================
import { db, configOK } from "./config.js";
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const net = v => String(v || "").trim();

function brancher(idForm, nomCollection, construire, msgOK){
  const f = document.getElementById(idForm);
  if(!f) return;
  const m = f.querySelector(".message");
  const b = f.querySelector("button[type=submit]");
  f.addEventListener("submit", async e => {
    e.preventDefault();
    m.className = "message";
    if(net(f.piege && f.piege.value)) return;           // anti-spam : champ caché rempli = robot
    if(!configOK){ m.className = "message err"; m.textContent = "Le site n'est pas encore connecté à sa base de données."; return; }
    const data = construire(f);
    if(data.erreur){ m.className = "message err"; m.textContent = data.erreur; return; }
    b.disabled = true;
    try{
      await addDoc(collection(db, nomCollection), { ...data, creeLe: serverTimestamp(), traite: false });
      f.reset(); m.className = "message ok"; m.textContent = msgOK;
    }catch(err){
      console.error(err); m.className = "message err"; m.textContent = "Envoi impossible pour le moment. Réessayez plus tard.";
    }
    b.disabled = false;
  });
}

brancher("f-contact", "messages", f => {
  const d = { type: f.type.value, nom: net(f.nom.value), contact: net(f.contact.value), message: net(f.message.value) };
  if(d.nom.length < 2) return { erreur: "Veuillez indiquer votre nom." };
  if(d.message.length < 5) return { erreur: "Votre message est trop court." };
  if(d.message.length > 2000) return { erreur: "Votre message est trop long (2000 caractères maximum)." };
  return d;
}, "Merci, votre message a bien été envoyé. Nous vous répondrons dès que possible.");

brancher("f-visiteur", "visiteurs", f => {
  const d = { nom: net(f.nom.value), telephone: net(f.telephone.value), dateVisite: net(f.dateVisite.value),
              culte: net(f.culte.value), moyenContact: f.moyenContact.value, consentement: f.consentement.checked };
  if(d.nom.length < 2) return { erreur: "Veuillez indiquer votre nom." };
  if(!d.consentement) return { erreur: "Veuillez accepter d'être contacté(e) pour continuer." };
  return d;
}, "Merci pour votre visite ! Un responsable vous contactera selon votre préférence.");
