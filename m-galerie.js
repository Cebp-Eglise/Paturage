// ============================================================
// m-galerie.js — Galerie photos
// Collection Firestore : "galerie" (champs : url, legende, date, publie)
// Les images sont enregistrées par leur lien (pas en base64).
// ============================================================
import { db, configOK, esc } from "./config.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const zone = document.getElementById("zone-galerie");
(async function(){
  if(!zone) return;
  try{
    if(!configOK){ zone.innerHTML = '<p class="vide">Les photos apparaîtront ici.</p>'; return; }
    const s = await getDocs(query(collection(db, "galerie"), where("publie", "==", true)));
    const l = s.docs.map(d => d.data()).sort((a,b) => ((b.date&&b.date.toMillis?b.date.toMillis():0) - (a.date&&a.date.toMillis?a.date.toMillis():0)));
    zone.innerHTML = l.length ? l.map(p =>
      `<figure><img src="${esc(p.url)}" alt="${esc(p.legende)}" loading="lazy"><figcaption>${esc(p.legende)}</figcaption></figure>`
    ).join("") : '<p class="vide">Aucune photo pour le moment.</p>';
  }catch(e){ zone.innerHTML = '<p class="vide">Galerie momentanément indisponible.</p>'; console.error(e); }
})();
