// ============================================================
// m-annonces.js — Annonces (accueil) et événements (accueil + cultes.html)
// Collections Firestore : "annonces" et "evenements"
// Seuls les éléments avec publie == true sont affichés.
// Pour limiter le nombre d'événements affichés : data-limite="3" sur la zone.
// ============================================================
import { db, configOK, esc, dateFr } from "./config.js";
import { collection, getDocs, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

async function lire(nom){
  const q = query(collection(db, nom), where("publie", "==", true));
  const s = await getDocs(q);
  return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
const t = x => (x && x.toMillis) ? x.toMillis() : 0;

async function annonces(zone){
  try{
    if(!configOK){ zone.innerHTML = '<p class="vide">Les annonces apparaîtront ici.</p>'; return; }
    const l = (await lire("annonces")).sort((a,b) => t(b.date) - t(a.date)).slice(0, 6);
    zone.innerHTML = l.length ? l.map(a =>
      `<div class="carte"><div class="date">${esc(dateFr(a.date))}</div><h3>${esc(a.titre)}</h3><p>${esc(a.texte)}</p></div>`
    ).join("") : '<p class="vide">Aucune annonce pour le moment.</p>';
  }catch(e){ zone.innerHTML = '<p class="vide">Annonces momentanément indisponibles.</p>'; console.error(e); }
}

async function evenements(zone){
  try{
    if(!configOK){ zone.innerHTML = '<p class="vide">Le calendrier apparaîtra ici.</p>'; return; }
    const limite = Number(zone.dataset.limite) || 1000;
    const hier = Date.now() - 24*3600*1000;
    let l = (await lire("evenements")).sort((a,b) => t(a.date) - t(b.date));
    // Sur l'accueil (limite), on ne montre que les événements à venir
    if(zone.dataset.limite) l = l.filter(a => t(a.date) >= hier);
    l = l.slice(0, limite);
    zone.innerHTML = l.length ? l.map(a =>
      `<div class="carte"><div class="date">${esc(dateFr(a.date))}${a.lieu ? " · " + esc(a.lieu) : ""}</div><h3>${esc(a.titre)}</h3><p>${esc(a.description)}</p></div>`
    ).join("") : '<p class="vide">Aucun événement programmé pour le moment.</p>';
  }catch(e){ zone.innerHTML = '<p class="vide">Calendrier momentanément indisponible.</p>'; console.error(e); }
}

const za = document.getElementById("zone-annonces");  if(za) annonces(za);
const ze = document.getElementById("zone-evenements"); if(ze) evenements(ze);
