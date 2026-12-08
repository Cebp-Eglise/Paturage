// ============================================================
// m-layout.js — Menu et pied de page, écrits une seule fois
// Pour ajouter une page au menu : ajouter une ligne dans "pages".
// ============================================================
(function(){
  var pages=[
    ["index.html","Accueil"],
    ["apropos.html","À propos"],
    ["equipe.html","Équipe pastorale"],
    ["cultes.html","Cultes et activités"],
    ["galerie.html","Galerie"],
    ["contact.html","Contact"],
    ["visiteurs.html","Visiteurs"]
  ];
  var ici=location.pathname.split("/").pop()||"index.html";
  var liens=pages.map(function(p){
    return '<a href="'+p[0]+'"'+(p[0]===ici?' class="actif"':'')+'>'+p[1]+'</a>';
  }).join("");
  var e=document.getElementById("entete");
  if(e){
    e.className="entete";
    e.innerHTML='<div class="conteneur"><a href="index.html" class="marque"><img src="images/logo.png" alt="Logo de l\'église"><span>Cité Évangélique<br>Le Bon Pâturage</span></a><button class="burger" id="burger" aria-label="Ouvrir le menu">☰</button><nav class="menu" id="menu">'+liens+'</nav></div>';
    document.getElementById("burger").onclick=function(){document.getElementById("menu").classList.toggle("ouvert");};
  }
  var p=document.getElementById("pied");
  if(p){
    p.className="pied";
    p.innerHTML='<b>CITÉ ÉVANGÉLIQUE LE BON PÂTURAGE – AGRÉABLE ASILE</b><br>Compassion · Amour · Enseignement<br>Bloc Kasavubu 1, avenue Kafaya · +243 974 105 575<br>© '+new Date().getFullYear()+' · Site réalisé par Singandu Academia';
  }
})();
