// DÉMONSTRATION : tout est gardé dans ce navigateur (localStorage). Aucune vraie sécurité.
(function(){
var $=function(i){return document.getElementById(i)};
var esc=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";"})};
function lire(k,d){try{return JSON.parse(localStorage.getItem("bp_"+k))||d}catch(e){return d}}
function garder(k,v){try{localStorage.setItem("bp_"+k,JSON.stringify(v));return true}catch(e){alert("Mémoire du navigateur pleine ou bloquée.");return false}}
var iso=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)};
var fr=function(s){return s?new Date(s+"T12:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}):""};
if(!lire("annonces")){
 garder("annonces",[{id:1,titre:"Exemple : veillée spéciale de fin d'année",texte:"Venez prier avec nous et invitez vos proches.",date:iso(0)},{id:2,titre:"Exemple : répétition de la chorale",texte:"Samedi après-midi, à l'église.",date:iso(-9)},{id:3,titre:"Exemple : journée d'entraide",texte:"Apportez ce que vous pouvez partager.",date:iso(-15)}]);
 garder("evenements",[{id:1,titre:"Exemple : culte de Noël",texte:"Louange, prédication et communion.",date:iso(11)},{id:2,titre:"Exemple : nuit du passage",texte:"Prière pour la nouvelle année.",date:iso(17)},{id:3,titre:"Exemple : retraite des jeunes",texte:"Une journée d'enseignement et de partage.",date:iso(33)}]);
}
var ici=location.pathname.split("/").pop()||"index.html";
var users=lire("users",{}),mail=lire("session",null),moi=mail&&users[mail];
function reduire(fichier,taille,carre,ok){
 var i=new Image(),u=URL.createObjectURL(fichier);
 i.onload=function(){var c=document.createElement("canvas"),m=Math.min(i.width,i.height),r=Math.min(1,taille/i.width);
  c.width=carre?taille:i.width*r;c.height=carre?taille:i.height*r;
  if(carre)c.getContext("2d").drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,taille,taille);
  else c.getContext("2d").drawImage(i,0,0,c.width,c.height);
  URL.revokeObjectURL(u);ok(c.toDataURL("image/jpeg",.8))};
 i.onerror=function(){alert("Cette image est illisible.")};i.src=u;
}
function dire(f,t,ok){var m=f.querySelector(".message");m.className="message "+(ok?"ok":"err");m.textContent=t}

/* ----- Connexion / inscription ----- */
if(ici==="connexion.html"){
 var creation=false,f=$("f");
 $("bascule").onclick=function(){creation=!creation;$("bloc-nom").hidden=!creation;$("nom").required=creation;
  $("ok").textContent=creation?"Créer mon compte":"Se connecter";this.textContent=creation?"J'ai déjà un compte":"Créer un compte"};
 f.onsubmit=function(e){e.preventDefault();
  var m=$("email").value.trim().toLowerCase();
  function entrer(){if(garder("session",m))location.href="index.html"}
  if(!creation){return users[m]?entrer():dire(f,"Aucun compte avec cet e-mail. Créez un compte.")}
  if(users[m])return dire(f,"Ce compte existe déjà.");
  function creer(photo){users[m]={nom:$("nom").value.trim(),photo:photo,admin:!Object.keys(users).length};if(garder("users",users))entrer()}
  var p=$("photo").files[0];p?reduire(p,128,true,creer):creer("");
 };
 return;
}
if(!moi){location.replace("connexion.html");return}

/* ----- En-tête avec profil ----- */
var pages=[["index.html","Accueil"],["apropos.html","À propos"],["equipe.html","Équipe"],["cultes.html","Cultes"],["predications.html","Prédications"],["reserver.html","Réserver"],["galerie.html","Galerie"],["contact.html","Contact"],["visiteurs.html","Visiteurs"]];
var avatar=moi.photo?'<img src="'+esc(moi.photo)+'" alt="">':'<i>'+esc(moi.nom.split(/\s+/).map(function(x){return x[0]||""}).join("").slice(0,2).toUpperCase())+'</i>';
var h=$("entete");h.className="entete";
h.innerHTML='<div class="conteneur"><a href="index.html" class="marque"><img src="logo.png" alt=""><span>Cité Évangélique<br>Le Bon Pâturage</span></a><nav class="menu" id="menu">'+pages.map(function(p){return '<a href="'+p[0]+'"'+(p[0]===ici?' class="actif"':'')+'>'+p[1]+'</a>'}).join("")+
 '</nav><details class="profil"><summary>'+avatar+'<span>'+esc(moi.nom)+'</span></summary><div><b>'+esc(moi.nom)+'</b><small>'+esc(mail)+'</small><label>Changer ma photo<input type="file" id="maphoto" accept="image/*" hidden></label><a href="reserver.html">Mes réservations</a>'+(moi.admin?'<a href="admin.html">Administration</a>':'')+'<button id="sortir">Déconnexion</button></div></details><button class="burger" id="burger" aria-label="Menu">☰</button></div>';
$("burger").onclick=function(){$("menu").classList.toggle("ouvert")};
$("sortir").onclick=function(){localStorage.removeItem("bp_session");location.href="connexion.html"};
$("maphoto").onchange=function(){reduire(this.files[0],128,true,function(p){moi.photo=p;if(garder("users",users))location.reload()})};
var pied=$("pied");pied.className="pied";
pied.innerHTML='<b>CITÉ ÉVANGÉLIQUE LE BON PÂTURAGE – AGRÉABLE ASILE</b><br>Compassion · Amour · Enseignement<br>Mardi et jeudi 16h · Vendredi 22h · Dimanche 08h<br>Bloc Kasavubu 1, avenue Kafaya · +243 974 105 575 · +243 993 308 371<br>© '+new Date().getFullYear()+' · Site réalisé par Singandu Academia';

/* ----- Annonces, événements, galerie ----- */
function cartes(z,l,une){z.innerHTML=l.length?l.map(function(a,i){var neuf=une&&a.date>=iso(-7);
 return '<article class="carte'+(une?' annonce'+(i?'':' une'):'')+'" style="--rang:'+i+'">'+(neuf?'<span class="nouveau">Nouveau</span>':'')+'<div class="date">'+esc(fr(a.date))+'</div><h3>'+esc(a.titre)+'</h3><p>'+esc(a.texte)+'</p></article>'}).join(""):'<p class="vide">Rien pour le moment.</p>'}
var recents=lire("annonces",[]).sort(function(a,b){return b.date.localeCompare(a.date)}).slice(0,6);
var za=$("zone-annonces");
if(za){cartes(za,recents,true);za.classList.add("entree");
 var fl=$("flash"),n=0;if(recents.length){fl.hidden=false;var tourne=function(){var s=$("flash-texte");s.textContent=recents[n++%recents.length].titre;s.classList.remove("entre");void s.offsetWidth;s.classList.add("entre")};tourne();setInterval(tourne,4500)}}
var ze=$("zone-evenements");
if(ze)cartes(ze,lire("evenements",[]).filter(function(a){return a.date>=iso(0)}).sort(function(a,b){return a.date.localeCompare(b.date)}).slice(0,Number(ze.dataset.limite)||50));
var zg=$("zone-galerie");
if(zg){var g=lire("galerie",[]);zg.innerHTML=g.length?g.map(function(p){return '<figure><img src="'+esc(p.photo)+'" alt="'+esc(p.titre)+'"><figcaption>'+esc(p.titre)+'</figcaption></figure>'}).join(""):'<p class="vide">Aucune photo. Ajoutez-en dans Administration, rubrique Galerie.</p>'}

/* ----- Formulaires contact et visiteur ----- */
[["f-contact","messages"],["f-visiteur","visiteurs"]].forEach(function(c){var f=$(c[0]);if(!f)return;
 f.onsubmit=function(e){e.preventDefault();var d={id:Date.now()};new FormData(f).forEach(function(v,k){if(k!=="piege")d[k]=v});
  if(c[1]==="visiteurs"&&!d.consentement)return dire(f,"Veuillez accepter d'être contacté(e).");
  if(garder(c[1],lire(c[1],[]).concat(d))){f.reset();dire(f,"Enregistré (démonstration : rien n'est envoyé à l'église).",true)}}});

/* ----- Réservation ----- */
if($("seance")){
 var C={0:"Culte d'action de grâce, 08h00",2:"Culte d'enseignement, 16h00",4:"Culte d'enseignement, 16h00",5:"Veillée des héros, 22h00"};
 for(var j=1;j<=28;j++){var d=iso(j),c=C[new Date(d+"T12:00").getDay()];if(c)$("seance").add(new Option(fr(d)+" : "+c,d+"|"+c))}
 var mes=function(){var l=lire("reservations",[]).filter(function(r){return r.mail===mail});
  $("mes").innerHTML=l.length?l.map(function(r){return '<div class="carte"><h3>'+esc(r.culte)+'</h3><p>'+esc(fr(r.date))+', '+esc(r.places)+' place(s)</p><button class="lien" data-id="'+r.id+'">Annuler</button></div>'}).join(""):'<p class="vide">Aucune réservation.</p>'};
 $("f").onsubmit=function(e){e.preventDefault();var v=$("seance").value.split("|"),l=lire("reservations",[]);
  if(l.some(function(r){return r.mail===mail&&r.date===v[0]}))return dire(this,"Vous avez déjà réservé cette date.");
  if(garder("reservations",l.concat({id:Date.now(),mail:mail,nom:moi.nom,date:v[0],culte:v[1],places:$("places").value}))){dire(this,"Votre place est réservée.",true);mes()}};
 $("mes").onclick=function(e){var id=+e.target.dataset.id;if(id&&confirm("Annuler ?")){garder("reservations",lire("reservations",[]).filter(function(r){return r.id!==id}));mes()}};
 mes();
}

/* ----- Prédications : vidéo, audio, archives ----- */
var YT=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/i,AUD=/\.(mp3|m4a|ogg|wav|aac)(\?|#|$)/i;
var web=function(u){return /^https?:\/\//i.test(u||"")};
function genre(u){return AUD.test(u)?"Audio":(YT.test(u)||/facebook\.com|fb\.watch/i.test(u))?"Vidéo":"Lien"}
function lecteur(p){var u=p.lien,m;if(!web(u))return "";
 if(m=u.match(YT))return '<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/'+m[1]+'" loading="lazy" allowfullscreen title="'+esc(p.titre)+'"></iframe></div>';
 if(/facebook\.com|fb\.watch/i.test(u))return '<div class="video"><iframe src="https://www.facebook.com/plugins/video.php?show_text=false&href='+encodeURIComponent(u)+'" loading="lazy" allowfullscreen title="'+esc(p.titre)+'"></iframe></div>';
 if(AUD.test(u)){var b="";for(var i=0;i<30;i++)b+='<i style="--h:'+(25+Math.round(Math.abs(Math.sin(i*1.7))*70))+';--d:-'+(i*.13).toFixed(2)+'s"></i>';
  return '<div class="audio"><div class="onde">'+b+'</div><audio controls preload="none" src="'+esc(u)+'"></audio></div>'}
 return '<a class="btn" href="'+esc(u)+'" target="_blank" rel="noopener">Ouvrir la prédication</a>'}
["play","pause","ended"].forEach(function(ev){document.addEventListener(ev,function(e){var o=e.target.parentNode.querySelector&&e.target.parentNode.querySelector(".onde");if(o)o.classList.toggle("joue",ev==="play")},true)});
function carteP(p){return '<article class="carte pred"><div class="date">'+esc(fr(p.date))+(p.predicateur?' · '+esc(p.predicateur):'')+' · '+genre(p.lien)+'</div><h3>'+esc(p.titre)+'</h3>'+lecteur(p)+(p.texte?'<p style="margin-top:8px">'+esc(p.texte)+'</p>':'')+'</article>'}
var tri=function(){return lire("predications",[]).sort(function(a,b){return b.date.localeCompare(a.date)})};
var zd=$("zone-derniere");if(zd){var t0=tri()[0];zd.innerHTML=t0?carteP(t0):'<p class="vide">Aucune prédication publiée.</p>'}
var zp=$("zone-pred");
if(zp){var dessiner=function(){var q=$("q").value.toLowerCase(),g=$("genre").value,
  l=tri().filter(function(p){return(!g||genre(p.lien)===g)&&(p.titre+" "+(p.predicateur||"")+" "+(p.texte||"")).toLowerCase().indexOf(q)>-1});
  if(!l.length){zp.innerHTML='<p class="vide">Aucune prédication trouvée.</p>';return}
  var h="",mois="";
  if(!q&&!g)h='<h2>À la une</h2><div class="trait"></div><div class="grille">'+carteP(l.shift())+'</div>';
  if(l.length&&!q&&!g)h+='<h2 style="margin-top:34px">Archives</h2><div class="trait"></div>';
  l.forEach(function(p){var m=new Date(p.date+"T12:00").toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
   if(m!==mois){if(mois)h+='</div>';h+='<h3 class="mois">'+m+'</h3><div class="grille">';mois=m}h+=carteP(p)});
  zp.innerHTML=h+(mois?'</div>':'')};
 $("q").oninput=$("genre").onchange=dessiner;dessiner()}

/* ----- Administration ----- */
if($("choix")){
 if(!moi.admin){$("etat").textContent="Réservé à l'administrateur (le premier compte créé sur ce navigateur).";return}
 $("etat").hidden=true;$("zone").hidden=false;
 // [nom, libellé, type, options (liste déroulante), 1 = facultatif]
 var S={
  annonces:["Annonces",[["titre","Titre","text"],["date","Date","date"],["texte","Texte","area"]]],
  evenements:["Événements",[["titre","Titre","text"],["date","Date","date"],["texte","Description","area"]]],
  predications:["Prédications",[["titre","Titre","text"],["predicateur","Prédicateur","text",0,1],["date","Date","date"],["lien","Lien YouTube, Facebook, WhatsApp ou fichier audio .mp3","url"],["texte","Résumé","area",0,1]]],
  documents:["Documents",[["titre","Titre","text"],["categorie","Catégorie","select",["Procès-verbal","Rapport","Programme","Autre"]],["date","Date","date"],["lien","Lien du document (Drive, PDF…)","url"]]],
  materiel:["Matériel et instruments",[["titre","Nom du bien","text"],["categorie","Catégorie","select",["Instrument de musique","Sonorisation","Mobilier","Autre"]],["quantite","Quantité","number"],["etat","État","select",["Bon","À réparer","Hors service"]],["date","Date d'acquisition","date",0,1],["texte","Remarques","area",0,1]]],
  finances:["Caisse : cotisations, dons, dépenses",[["type","Type","select",["Cotisation","Contribution","Don","Dépense"]],["membre","Membre, donateur ou bénéficiaire","text"],["montant","Montant","number"],["devise","Devise","select",["FC","USD"]],["date","Date","date"],["texte","Note","area",0,1]]],
  galerie:["Galerie",[["titre","Légende","text"],["date","Date","date"],["fichier","Photo","file"]]],
  reservations:["Réservations"],messages:["Messages et prières"],visiteurs:["Visiteurs"]
 },k="",edit=null,f=$("f");
 var def=function(){return S[k][1]};
 function champ(c){var r=c[4]?"":" required",n=c[0],t=c[2],h;
  h=t==="area"?'<textarea name="'+n+'"'+r+'></textarea>':t==="select"?'<select name="'+n+'">'+c[3].map(function(o){return '<option>'+o+'</option>'}).join("")+'</select>':t==="file"?'<input name="fichier" type="file" accept="image/*">':'<input name="'+n+'" type="'+t+'"'+(t==="number"?' step="any" min="0"':'')+r+'>';
  return '<label>'+c[1]+h+'</label>'}
 function bilan(l){var t={},s={};l.forEach(function(o){var d=o.devise,q=o.type==="Dépense"?-1:1;t[o.type+" · "+d]=(t[o.type+" · "+d]||0)+o.montant;s[d]=(s[d]||0)+q*o.montant});
  var n=function(x){return x.toLocaleString("fr-FR")};
  return '<div class="carte bilan"><h3>Bilan de la caisse</h3>'+Object.keys(t).map(function(c){return '<p>'+esc(c)+' : <b>'+n(t[c])+'</b></p>'}).join("")+Object.keys(s).map(function(d){return '<p class="solde">Solde '+esc(d)+' : <b>'+n(s[d])+'</b></p>'}).join("")+'</div>'}
 function lister(){var l=lire(k,[]).sort(function(a,b){return String(b.date||"").localeCompare(String(a.date||""))});
  $("liste").innerHTML=(k==="finances"&&l.length?bilan(l):"")+(l.map(function(o){
   var lignes=S[k][1]?def().map(function(c){return c[2]==="file"||o[c[0]]==null||o[c[0]]===""?"":'<p><b>'+esc(c[1].split(" ")[0])+' :</b> '+esc(o[c[0]])+'</p>'}).join(""):Object.keys(o).filter(function(c){return c!=="id"}).map(function(c){return '<p><b>'+esc(c)+' :</b> '+esc(o[c])+'</p>'}).join("");
   return '<div class="carte" style="overflow-wrap:anywhere">'+(o.photo?'<img src="'+esc(o.photo)+'" alt="">':'')+lignes+(S[k][1]?'<button class="lien" data-m="'+o.id+'">Modifier</button>':'')+'<button class="lien" data-s="'+o.id+'">Supprimer</button></div>'}).join("")||'<p class="vide">Rien pour le moment.</p>')}
 function changer(){k=$("choix").value;edit=null;f.hidden=!S[k][1];f.innerHTML=S[k][1]?def().map(champ).join("")+'<button class="btn">Enregistrer</button>':"";lister()}
 Object.keys(S).forEach(function(c){$("choix").add(new Option(S[c][0],c))});$("choix").onchange=changer;changer();
 $("csv").onclick=function(){var l=lire(k,[]);if(!l.length)return;var c=Object.keys(l[0]).filter(function(x){return x!=="photo"});
  var t=[c.join(";")].concat(l.map(function(o){return c.map(function(x){return '"'+String(o[x]==null?"":o[x]).replace(/"/g,'""')+'"'}).join(";")}));
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+t.join("\n")],{type:"text/csv"}));a.download=k+".csv";a.click()};
 f.onsubmit=function(e){e.preventDefault();var l=lire(k,[]),o=l.filter(function(x){return x.id===edit})[0]||{id:Date.now()},p=null;
  def().forEach(function(c){if(c[2]==="file"){p=f.elements.fichier.files[0];return}var v=f.elements[c[0]].value.trim();o[c[0]]=c[2]==="number"?Number(v):v});
  if(o.lien&&!web(o.lien))return alert("Le lien doit commencer par https://");
  function fin(){if(l.indexOf(o)<0)l.push(o);if(garder(k,l))changer()}
  if(p)reduire(p,800,false,function(u){o.photo=u;fin()});else if(k==="galerie"&&!o.photo)alert("Choisissez une photo.");else fin()};
 $("liste").onclick=function(e){var s=+e.target.dataset.s,m=+e.target.dataset.m,l=lire(k,[]);
  if(s&&confirm("Supprimer ?")){garder(k,l.filter(function(x){return x.id!==s}));lister()}
  if(m){var o=l.filter(function(x){return x.id===m})[0];edit=m;def().forEach(function(c){if(f.elements[c[0]])f.elements[c[0]].value=o[c[0]]==null?"":o[c[0]]});f.scrollIntoView()}};
}
})();
