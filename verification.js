import { db, configOK } from "./firebase.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const z = document.getElementById("resultat");
const m = new URLSearchParams(location.search).get("m") || "";
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const fd = v => v ? new Date(v + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—";
(async () => {
  if (!configOK || !m) { z.innerHTML = '<div class="etat ko">Carte non reconnue</div>'; return; }
  try {
    const s = await getDoc(doc(db, "verifications", m));
    if (!s.exists()) { z.innerHTML = '<div class="etat ko">Carte non reconnue</div><p>Ce matricule n\'existe pas dans le registre de l\'église.</p>'; return; }
    const d = s.data(), ok = !d.statut || d.statut === "Actif" || d.statut === "Nouveau";
    z.innerHTML = '<div class="etat ' + (ok ? "ok" : "ko") + '">' + (ok ? "✔ Carte authentique et valide" : "⚠ Carte non valide (statut : " + esc(d.statut) + ")") + '</div>'
      + '<dl><dt>Église</dt><dd>Cité Évangélique Le Bon Pâturage</dd><dt>Nom</dt><dd>' + esc(d.nom) + '</dd><dt>Prénom</dt><dd>' + esc(d.prenom) + '</dd><dt>Matricule</dt><dd>' + esc(d.matricule) + '</dd><dt>Département</dt><dd>' + esc(d.departement || "—") + (d.fonction ? " · " + esc(d.fonction) : "") + '</dd><dt>Intégration</dt><dd>' + fd(d.integration) + '</dd><dt>Statut</dt><dd>' + esc(d.statut || "Actif") + '</dd></dl>'
      + '<p class="date" style="margin-top:12px">Registre mis à jour le ' + fd(d.maj) + '. Comparez ces informations avec la carte présentée.</p>';
  } catch (e) { z.innerHTML = '<div class="etat ko">Vérification impossible pour le moment</div>'; }
})();
