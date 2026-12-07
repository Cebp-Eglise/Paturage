// ============================================================
// m-diaporama.js — Diaporama de l'accueil (index.html)
//
// COMMENT AJOUTER DES PHOTOS (aucun code à modifier) :
//   Déposer les photos dans le dossier  images/diaporama/
//   et les nommer :  photo1.jpg, photo2.jpg, photo3.jpg ...
//   (numéros qui se suivent, sans trou, minuscules, sans accent ni espace).
//   Extensions acceptées : jpg, jpeg, png, webp.
//   Le site s'arrête à la première photo manquante (maximum 15).
//   Sans aucune photo, l'accueil garde son fond brun et or.
// ============================================================
(function(){
  var zone = document.getElementById("diapo");
  if(!zone) return;

  var DOSSIER = "images/diaporama/";
  var PREFIXE = "photo";
  var EXTENSIONS = ["jpg", "jpeg", "png", "webp"];
  var MAX = 15;
  var DELAI = 6500;               // temps d'affichage d'une photo (ms)

  var conteneur = zone.querySelector(".slides");
  var pointsZone = zone.querySelector(".points");
  var courant = 0, minuteur = null, trouvees = [];

  // Teste si une image existe vraiment
  function existe(src){
    return new Promise(function(ok){
      var i = new Image();
      i.onload  = function(){ ok(true); };
      i.onerror = function(){ ok(false); };
      i.src = src;
    });
  }

  // Cherche photo<n> avec chaque extension possible
  async function chercher(n){
    for(var k = 0; k < EXTENSIONS.length; k++){
      var src = DOSSIER + PREFIXE + n + "." + EXTENSIONS[k];
      if(await existe(src)) return src;
    }
    return null;
  }

  function aller(n){
    var slides = conteneur.children, pts = pointsZone.children;
    if(!slides.length) return;
    courant = (n + slides.length) % slides.length;
    for(var i = 0; i < slides.length; i++){
      slides[i].classList.toggle("actif", i === courant);
      pts[i].classList.toggle("actif", i === courant);
      pts[i].setAttribute("aria-current", i === courant ? "true" : "false");
    }
  }
  function lancer(){
    arreter();
    if(trouvees.length < 2) return;
    if(window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    minuteur = setInterval(function(){ aller(courant + 1); }, DELAI);
  }
  function arreter(){ if(minuteur){ clearInterval(minuteur); minuteur = null; } }

  function construire(){
    trouvees.forEach(function(src, i){
      var s = document.createElement("div");
      s.className = "slide";
      var img = document.createElement("img");
      img.src = src;
      img.alt = "Photo de la vie de l'église (" + (i + 1) + ")";
      if(i > 0) img.loading = "lazy";
      s.appendChild(img);
      conteneur.appendChild(s);

      var p = document.createElement("button");
      p.className = "point";
      p.type = "button";
      p.setAttribute("aria-label", "Voir la photo " + (i + 1));
      p.onclick = function(){ aller(i); lancer(); };
      pointsZone.appendChild(p);
    });
    zone.classList.add("avec-photos");
    aller(0);
    lancer();

    // Flèches
    zone.querySelector(".prec").onclick = function(){ aller(courant - 1); lancer(); };
    zone.querySelector(".suiv").onclick = function(){ aller(courant + 1); lancer(); };
    // Pause quand la souris est dessus
    zone.addEventListener("mouseenter", arreter);
    zone.addEventListener("mouseleave", lancer);
    // Glisser du doigt sur téléphone
    var x0 = null;
    zone.addEventListener("touchstart", function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    zone.addEventListener("touchend", function(e){
      if(x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if(Math.abs(dx) > 40){ aller(courant + (dx < 0 ? 1 : -1)); lancer(); }
      x0 = null;
    });
    // Économie : pause quand l'onglet est caché
    document.addEventListener("visibilitychange", function(){ document.hidden ? arreter() : lancer(); });
  }

  (async function(){
    for(var n = 1; n <= MAX; n++){
      var src = await chercher(n);
      if(!src) break;
      trouvees.push(src);
      // Dès la première photo trouvée, on affiche sans attendre les autres
      if(n === 1){ construire(); }
      else { ajouter(src, n); }
    }
  })();

  // Ajoute une photo trouvée après le démarrage
  function ajouter(src, n){
    var i = trouvees.length - 1;
    var s = document.createElement("div");
    s.className = "slide";
    var img = document.createElement("img");
    img.src = src; img.loading = "lazy";
    img.alt = "Photo de la vie de l'église (" + n + ")";
    s.appendChild(img);
    conteneur.appendChild(s);
    var p = document.createElement("button");
    p.className = "point"; p.type = "button";
    p.setAttribute("aria-label", "Voir la photo " + n);
    p.onclick = function(){ aller(i); lancer(); };
    pointsZone.appendChild(p);
    lancer();
  }
})();
