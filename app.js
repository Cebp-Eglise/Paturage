// Comptes : Firebase Authentication + profil Firestore. Contenus (annonces, prédications…) : encore dans ce navigateur (étape suivante).
import { auth, db, configOK } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, query, where, orderBy, limit, getDocs, deleteDoc, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
(async function(){
var $=function(i){return document.getElementById(i)};
var esc=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";"})};
var cache={};
function lire(k,d){return cache[k]?JSON.parse(JSON.stringify(cache[k])):d}
var oups=function(x){console.error(x);alert("Enregistrement refusé : vérifiez vos droits et les règles Firestore.")};
async function charger(noms){await Promise.all(noms.map(async function(n){try{var sn=await getDocs(n==="presences"?query(collection(db,n),orderBy("date","desc"),limit(24)):n==="journal"?query(collection(db,n),orderBy("date","desc"),limit(300)):n==="rapports"&&moi.role!=="admin"?query(collection(db,n),moi.role==="pasteur"?where("type","in",["activite","finance"]):where("type","==","finance")):collection(db,n));cache[n]=sn.docs.map(function(d){var o=d.data();o.id=d.id;return o})}catch(e){cache[n]=[];console.error(n,e)}}))}
function trace(a,d){try{if(!u)return;setDoc(doc(db,"journal",Date.now()+"-"+Math.random().toString(36).slice(2,6)),{date:new Date().toISOString(),uid:u.uid,nom:moi?moi.nom:"",role:(moi&&moi.role)||"membre",action:a,detail:String(d).slice(0,200)}).catch(function(){})}catch(e){}}
function garder(k,l){var av=cache[k]||[],ids={};
 l.forEach(function(o){ids[o.id]=1;var a=av.filter(function(x){return x.id===o.id})[0];if(!a||JSON.stringify(a)!==JSON.stringify(o)){var c=Object.assign({},o);delete c.id;setDoc(doc(db,k,String(o.id)),c).catch(oups);trace(a?"Modification":"Ajout",k+" · "+(o.titre||o.nom||o.matricule||o.id))}});
 av.forEach(function(o){if(!ids[o.id]){deleteDoc(doc(db,k,String(o.id))).catch(oups);trace("Suppression",k+" · "+(o.titre||o.nom||o.id))}});
 cache[k]=l;return true}
var iso=function(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)};
var fr=function(s){return s?new Date(s+"T12:00").toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"}):""};
var ici=location.pathname.split("/").pop()||"index.html";
var mail="",moi=null;
var pr=function(f,t,c){return new Promise(function(ok){reduire(f,t,c,ok)})};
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

/* ----- Connexion / inscription (Firebase Authentication) ----- */
var ERR={"auth/email-already-in-use":"Un compte existe déjà avec cet e-mail.","auth/invalid-credential":"E-mail ou mot de passe incorrect.","auth/invalid-email":"Adresse e-mail invalide.","auth/weak-password":"Mot de passe trop court (6 caractères minimum).","auth/too-many-requests":"Trop d'essais. Réessayez dans quelques minutes.","auth/network-request-failed":"Pas de connexion internet.","auth/operation-not-allowed":"La connexion par e-mail n'est pas activée dans Firebase."};
var msg=function(e){return ERR[e.code]||"Erreur : "+(e.code||e.message)};
if(!configOK&&ici!=="connexion.html"){location.replace("connexion.html");return}
if(configOK)await auth.authStateReady();
if(ici==="connexion.html"){
 var f=$("f"),creation=false;
 if(!configOK){dire(f,"Firebase n'est pas encore configuré : remplissez le fichier firebase.js.");return}
 if(auth.currentUser){location.replace("index.html");return}
 $("bascule").onclick=function(){creation=!creation;$("bloc-nom").hidden=!creation;$("nom").required=creation;
  $("ok").textContent=creation?"Créer mon compte":"Se connecter";this.textContent=creation?"J'ai déjà un compte":"Créer un compte"};
 $("oubli").onclick=async function(){var m=$("email").value.trim();if(!m)return dire(f,"Saisissez d'abord votre e-mail.");
  try{await sendPasswordResetEmail(auth,m);dire(f,"Si ce compte existe, un e-mail vient d'être envoyé.",1)}catch(e){dire(f,msg(e))}};
 f.onsubmit=async function(e){e.preventDefault();var m=$("email").value.trim(),b=$("ok");b.disabled=true;
  try{
   if(creation){var nom=$("nom").value.trim(),p=$("photo").files[0],ph=p?await pr(p,128,true):"";
    var c=await createUserWithEmailAndPassword(auth,m,$("mdp").value);
    await updateProfile(c.user,{displayName:nom});
    try{await setDoc(doc(db,"utilisateurs",c.user.uid),{nom:nom,photo:ph,email:m,creeLe:serverTimestamp(),statut:"En attente"})}catch(x){console.error("Profil non enregistré (règles Firestore ?)",x)}
   }else await signInWithEmailAndPassword(auth,m,$("mdp").value);
   try{var cu=auth.currentUser;await setDoc(doc(db,"journal",Date.now()+"-"+cu.uid.slice(0,4)),{date:new Date().toISOString(),uid:cu.uid,nom:cu.displayName||m,role:"",action:creation?"Création de compte":"Connexion",detail:m})}catch(x){}
   location.replace("index.html");
  }catch(err){dire(f,msg(err));b.disabled=false}};
 return;
}
var u=auth.currentUser;
var PUB=["index.html","apropos.html","equipe.html","cultes.html","predications.html","departements.html","contact.html","visiteurs.html"];
if(!u&&PUB.indexOf(ici)<0){location.replace("connexion.html");return}
var prof={},adm=false;
try{if(u){var sn=await getDoc(doc(db,"utilisateurs",u.uid));if(sn.exists())prof=sn.data()}}catch(e){console.error(e)}
var role="";try{var ds=await getDoc(doc(db,"admins",u.uid));if(ds.exists())role=ds.data().role||""}catch(e){}
if(u&&!prof.email)setDoc(doc(db,"utilisateurs",u.uid),Object.assign({nom:prof.nom||u.displayName||u.email,photo:prof.photo||"",email:u.email,creeLe:prof.creeLe||serverTimestamp()},sn&&sn.exists()?{}:{statut:"En attente"}),{merge:true}).catch(function(){});
mail=u?u.email:"";moi={nom:prof.nom||(u?u.displayName||u.email:""),photo:prof.photo||"",role:role};
if(u&&prof.statut&&prof.statut!=="Actif"){document.body.innerHTML='<div class="conteneur" style="padding:70px 18px;text-align:center"><img src="logo.png" alt="" style="width:90px;margin:0 auto 14px"><h2>'+(prof.statut==="Suspendu"?"Compte suspendu":"Compte en attente de validation")+'</h2><p style="margin:14px 0">'+(prof.statut==="Suspendu"?"Votre accès a été suspendu. Contactez l\'administration de l\'église.":"Merci pour votre inscription. Un responsable doit valider votre compte avant que vous puissiez accéder au site.")+'</p><button class="btn" id="sortir2">Se déconnecter</button></div>';$("sortir2").onclick=function(){signOut(auth).then(function(){location.href="connexion.html"})};return}
await charger({"index.html":["annonces","evenements","predications"],"cultes.html":["evenements"],"predications.html":["predications"],"departements.html":["departements"]}[ici]||[]);

/* ----- En-tête avec profil ----- */
var pages=[["index.html","Accueil"],["apropos.html","À propos"],["cultes.html","Cultes"],["predications.html","Prédications"],["departements.html","Départements"],["contact.html","Contact"]];
var avatar=moi.photo?'<img src="'+esc(moi.photo)+'" alt="">':'<i>'+esc(moi.nom.split(/\s+/).map(function(x){return x[0]||""}).join("").slice(0,2).toUpperCase())+'</i>';
var h=$("entete");h.className="entete";
h.innerHTML='<div class="conteneur"><a href="index.html" class="marque"><img src="logo.png" alt=""><span>Cité Évangélique<br>Le Bon Pâturage</span></a><nav class="menu" id="menu">'+pages.map(function(p){return '<a href="'+p[0]+'"'+(p[0]===ici?' class="actif"':'')+'>'+p[1]+'</a>'}).join("")+
 '</nav><details class="profil"><summary>'+avatar+'<span>'+esc(moi.nom)+'</span></summary><div><b>'+esc(moi.nom)+'</b><small>'+esc(mail)+'</small><label>Changer ma photo<input type="file" id="maphoto" accept="image/*" hidden></label>'+(moi.role?'<a href="admin.html">Espace de gestion</a>':'')+'<button id="sortir">Déconnexion</button></div></details><button class="burger" id="burger" aria-label="Menu">☰</button></div>';
if(!u){h.querySelector(".profil").outerHTML='<a class="btn" href="connexion.html" style="padding:8px 18px;margin-left:auto;font-size:14px">Connexion</a>'}
$("burger").onclick=function(){$("menu").classList.toggle("ouvert")};
if(u)$("sortir").onclick=function(){signOut(auth).then(function(){location.href="connexion.html"})};
if(u)$("maphoto").onchange=function(){reduire(this.files[0],128,true,function(p){setDoc(doc(db,"utilisateurs",u.uid),{nom:moi.nom,photo:p,email:mail,creeLe:serverTimestamp()},{merge:true}).then(function(){location.reload()},function(){alert("Photo non enregistrée (vérifiez les règles Firestore).")})})};
var pied=$("pied");pied.className="pied";
pied.innerHTML='<b>CITÉ ÉVANGÉLIQUE LE BON PÂTURAGE – AGRÉABLE ASILE</b><br>Compassion · Amour · Enseignement<br>Mardi et jeudi 16h · Vendredi 22h · Dimanche 08h<br>Bloc Kasavubu 1, avenue Kafaya · +243 974 105 575 · +243 993 308 371<br>© '+new Date().getFullYear()+' · Site réalisé par Singandu Academia';

if(ici==="index.html"&&$("pied")){var sq=document.createElement("section");sq.className="bloc";sq.innerHTML='<div class="conteneur"><h2>Scannez pour nous rejoindre</h2><div class="trait"></div><div class="grille" id="zone-qr"></div></div>';$("pied").parentNode.insertBefore(sq,$("pied"));
 var bq=location.origin+location.pathname.replace(/[^/]*$/,""),LQ=[["Je suis nouveau","Laissez vos coordonnées pour être accueilli","visiteurs.html"],["Créer mon compte","Accès aux espaces membres","connexion.html"],["Demande de prière","Écrivez-nous en toute confidentialité","contact.html"],["Cultes et horaires","Calendrier et événements","cultes.html"],["Prédications","Vidéos et audios","predications.html"]];
 new Promise(function(ok,ko){var e=document.createElement("script");e.src="https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js";e.onload=ok;e.onerror=ko;document.head.appendChild(e)}).then(function(){
  $("zone-qr").innerHTML=LQ.map(function(x){var im=new window.QRious({value:bq+x[2],size:260,foreground:"#102654",level:"M"}).toDataURL();return '<a class="carte qr" href="'+x[2]+'"><img src="'+im+'" alt="QR code : '+esc(x[0])+'"><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p></a>'}).join("")}).catch(function(){sq.remove()})}
/* ----- Annonces, événements, galerie ----- */
function cartes(z,l,une){z.innerHTML=l.length?l.map(function(a,i){var neuf=une&&a.date>=iso(-7);
 return '<article class="carte'+(une?' annonce'+(i?'':' une'):'')+(a.photo?' avec-photo':'')+'" style="--rang:'+i+'"><div class="txt">'+(neuf?'<span class="nouveau">Nouveau</span>':'')+'<div class="date">'+(a.categorie&&a.categorie!=="Annonce"?'<b>'+esc(a.categorie)+'</b> · ':'')+esc(fr(a.date))+'</div><h3>'+esc(a.titre)+'</h3><p>'+esc(a.texte)+'</p></div>'+(a.photo?'<img src="'+esc(a.photo)+'" alt="" loading="lazy">':'')+'</article>'}).join(""):'<p class="vide">Rien pour le moment.</p>'}
var recents=lire("annonces",[]).sort(function(a,b){return b.date.localeCompare(a.date)}).slice(0,6);
var za=$("zone-annonces");
if(za){cartes(za,recents,true);za.classList.add("entree");
 var fl=$("flash"),n=0;if(recents.length){fl.hidden=false;var tourne=function(){var s=$("flash-texte");s.textContent=recents[n++%recents.length].titre;s.classList.remove("entre");void s.offsetWidth;s.classList.add("entre")};tourne();setInterval(tourne,4500)}}
var ze=$("zone-evenements");
if(ze)cartes(ze,lire("evenements",[]).filter(function(a){return a.date>=iso(0)}).sort(function(a,b){return a.date.localeCompare(b.date)}).slice(0,Number(ze.dataset.limite)||50));

/* ----- Formulaires contact et visiteur ----- */
[["f-contact","messages"],["f-visiteur","visiteurs"]].forEach(function(c){var f=$(c[0]);if(!f)return;
 f.onsubmit=function(e){e.preventDefault();var d={id:String(Date.now())};new FormData(f).forEach(function(v,k){if(k!=="piege")d[k]=v});
  if(c[1]==="visiteurs"&&!d.consentement)return dire(f,"Veuillez accepter d'être contacté(e).");
  if(garder(c[1],lire(c[1],[]).concat(d))){f.reset();dire(f,"Merci, votre message a bien été envoyé.",true)}}});

/* ----- Prédications : vidéo, audio, archives ----- */
var YT=/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/i,AUD=/\.(mp3|m4a|ogg|wav|aac)(\?|#|$)/i;
var web=function(u){return /^https?:\/\//i.test(u||"")};
function genre(u){return AUD.test(u)?"Audio":(YT.test(u)||/facebook\.com|fb\.watch/i.test(u))?"Vidéo":"Lien"}
function plat(u){try{return /wa\.me|whatsapp/i.test(u)?"WhatsApp":/tiktok/i.test(u)?"TikTok":new URL(u).hostname.replace(/^www\./,"")}catch(e){return "le lien"}}
function affiche(src,titre,img){return '<button type="button" class="affiche" data-src="'+esc(src)+'" aria-label="Lire : '+esc(titre)+'"'+(img?' style="background-image:url('+img+')"':'')+'><span class="play">▶</span></button>'}
function lecteur(p){var u=p.lien,m;if(!web(u))return "";
 if(m=u.match(YT))return affiche("https://www.youtube-nocookie.com/embed/"+m[1]+"?autoplay=1&rel=0",p.titre,"https://i.ytimg.com/vi/"+m[1]+"/hqdefault.jpg");
 if(/facebook\.com|fb\.watch/i.test(u))return affiche("https://www.facebook.com/plugins/video.php?autoplay=true&show_text=false&href="+encodeURIComponent(u),p.titre);
 if(AUD.test(u)){var b="";for(var i=0;i<30;i++)b+='<i style="--h:'+(25+Math.round(Math.abs(Math.sin(i*1.7))*70))+';--d:-'+(i*.13).toFixed(2)+'s"></i>';
  return '<div class="audio"><div class="onde">'+b+'</div><audio controls preload="none" src="'+esc(u)+'"></audio></div>'}
 return '<a class="affiche" href="'+esc(u)+'" target="_blank" rel="noopener"><span class="play">▶</span><em>Regarder sur '+esc(plat(u))+'</em></a>'}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("button.affiche");if(!b)return;
 var d=document.createElement("div");d.className="video";d.innerHTML='<iframe src="'+b.dataset.src+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="Prédication"></iframe>';b.replaceWith(d)});
["play","pause","ended"].forEach(function(ev){document.addEventListener(ev,function(e){var o=e.target.parentNode.querySelector&&e.target.parentNode.querySelector(".onde");if(o)o.classList.toggle("joue",ev==="play")},true)});
function carteP(p,g){return '<article class="carte pred'+(g?' large':'')+'">'+lecteur(p)+'<div class="corps"><div class="date">'+esc(fr(p.date))+(p.predicateur?' · '+esc(p.predicateur):'')+' · '+genre(p.lien)+'</div><h3>'+esc(p.titre)+'</h3>'+(p.texte?'<p>'+esc(p.texte)+'</p>':'')+'</div></article>'}
var tri=function(){return lire("predications",[]).sort(function(a,b){return b.date.localeCompare(a.date)})};
var zd=$("zone-derniere");if(zd){var t0=tri()[0];zd.innerHTML=t0?carteP(t0,1):'<p class="vide">Aucune prédication publiée.</p>'}
var zp=$("zone-pred");
if(zp){var dessiner=function(){var q=$("q").value.toLowerCase(),g=$("genre").value,
  l=tri().filter(function(p){return(!g||genre(p.lien)===g)&&(p.titre+" "+(p.predicateur||"")+" "+(p.texte||"")).toLowerCase().indexOf(q)>-1});
  if(!l.length){zp.innerHTML='<p class="vide">Aucune prédication trouvée.</p>';return}
  var h="",mois="";
  if(!q&&!g)h='<h2>À la une</h2><div class="trait"></div><div class="grille">'+carteP(l.shift(),1)+'</div>';
  if(l.length&&!q&&!g)h+='<h2 style="margin-top:34px">Archives</h2><div class="trait"></div>';
  l.forEach(function(p){var m=new Date(p.date+"T12:00").toLocaleDateString("fr-FR",{month:"long",year:"numeric"});
   if(m!==mois){if(mois)h+='</div>';h+='<h3 class="mois">'+m+'</h3><div class="grille">';mois=m}h+=carteP(p)});
  zp.innerHTML=h+(mois?'</div>':'')};
 $("q").oninput=$("genre").onchange=dessiner;dessiner()}

var zdep=$("zone-dep");
if(zdep){var D=lire("departements",[]);if(!D.length)D=["Jeunes","Mamans","Papas","Intercession"].map(function(n){return{nom:n}});
 zdep.innerHTML=D.map(function(d){var n=(d.membres||"").split("\n").filter(function(x){return x.trim()}).length;return '<div class="carte"><h3>'+esc(d.nom)+'</h3>'+(d.responsable&&d.responsable!=='—'?'<p><b>Responsable :</b> '+esc(String(d.responsable).replace(/\s*\(BP-\d+\)\s*$/,''))+'</p>':'')+(d.description?'<p>'+esc(d.description)+'</p>':'')+(n?'<p class="date">'+n+' membre'+(n>1?'s':'')+'</p>':'')+'</div>'}).join("")}

/* ----- Espace de gestion : tableau de bord par rôle ----- */
if($("zone")){
 var ROLES={admin:"Administrateur",pasteur:"Pasteur",tresorier:"Trésorier",secretaire:"Secrétaire"};
 if(!ROLES[moi.role]){location.replace("index.html");return}
 // [nom, libellé, type, options (liste), 1 = facultatif]
 var S={
  annonces:["Annonces et présentations",[["categorie","Type","select",["Annonce","Visiteurs","Présentation d'enfant","Mariage","Autre"]],["titre","Titre","text"],["date","Date","date"],["texte","Texte","area"],["fichier","Photo (facultative)","file",0,1]]],
  evenements:["Événements",[["titre","Titre","text"],["date","Date","date"],["texte","Description","area"]]],
  predications:["Prédications",[["titre","Titre","text"],["predicateur","Prédicateur","text",0,1],["date","Date","date"],["lien","Lien YouTube, Facebook, WhatsApp ou fichier audio .mp3","url"],["texte","Résumé","area",0,1]]],
  departements:["Départements",[["nom","Nom du département","text"],["responsable","Responsable (choisir parmi les membres)","select",function(){return ["—"].concat(lire("personnes",[]).map(function(p){return [p.prenom,p.nom].join(" ")+" ("+p.matricule+")"}))}],["description","Description","area",0,1]]],
  personnes:["Membres de l'église (fiches)",[["nom","Nom","text"],["postnom","Postnom","text",0,1],["prenom","Prénom","text"],["sexe","Sexe","select",["Masculin","Féminin"]],["situation","Situation matrimoniale","select",["—","Célibataire","Marié(e)","Veuf / Veuve","Divorcé(e)"]],["naissance","Naissance (date)","date",0,1],["telephone","Téléphone","text",0,1],["famille","Famille","select",function(){return ["—"].concat(lire("familles",[]).filter(famOK).map(function(f){return f.numero+" · "+f.nom}))}],["departement","Département","select",function(){return ["—"].concat(lire("departements",[]).map(function(d){return d.nom}))}],["fonction","Fonction ou service","text",0,1],["statut","Statut","select",["Actif","Nouveau","Transféré","Archivé"]],["dateIntegration","Intégration (date)","date",0,1],["fichier","Photo","file",0,1]]],
  documents:["Documents",[["titre","Titre","text"],["categorie","Catégorie","select",["Procès-verbal","Rapport","Programme","Autre"]],["date","Date","date"],["lien","Lien du document (Drive, PDF…)","url"]]],
  materiel:["Matériel et instruments",[["titre","Nom du bien","text"],["categorie","Catégorie","select",["Instrument de musique","Sonorisation","Mobilier","Autre"]],["quantite","Quantité","number"],["etat","État","select",["Bon","À réparer","Hors service"]],["date","Date d'acquisition","date",0,1],["texte","Remarques","area",0,1]]],
  finances:["Caisse et offrandes",[["type","Type","select",["Offrande ordinaire","Opération","Contribution","Dîme","Don","Entraide","Loyer","Dépense"]],["membre","Membre, donateur ou bénéficiaire","text",0,1],["montant","Montant","number"],["devise","Devise","select",["FC","USD"]],["date","Date","date"],["rattache","Rattaché à (culte, événement, département…)","text",0,1],["justificatif","Lien du justificatif (photo ou document)","url",0,1],["texte","Note","area",0,1]]],
  familles:["Familles et membres",[["numero","N° de famille (automatique si vide)","text",0,1],["nom","Nom de la famille","text"],["chef","Chef de famille (nom et prénoms)","text"],["epouse","Épouse","text",0,1],["quartier","Quartier ou commune","text"],["adresse","Adresse","text",0,1],["telephone","Téléphone","text",0,1],["hommes","Hommes","number",0,1],["femmes","Femmes","number",0,1],["garcons","Garçons","number",0,1],["filles","Filles","number",0,1],["dateEntree","Date d'entrée dans l'église","date",0,1],["statut","Statut","select",["Actif","Nouveau","Transféré","Décédé","Archivé"]],["texte","Observations","area",0,1]]],
  cultes:["Culte : animation et offrandes",[["date","Date","date"],["activite","Culte ou activité","select",function(){return ACTS}],["moderateur","Modérateur","text",0,1],["predicateur","Prédicateur","text",0,1],["theme","Thème","text",0,1],["textes","Textes bibliques","text",0,1],["hommes","Hommes (effectif)","number",0,1],["femmes","Femmes (effectif)","number",0,1],["jeunes","Jeunes (effectif)","number",0,1],["enfants","Enfants (effectif)","number",0,1],["m_ordinaire","Offrandes ordinaires","number",0,1],["m_operation","Opération","number",0,1],["m_contribution","Contributions","number",0,1],["m_dime","Dîmes","number",0,1],["m_don","Dons","number",0,1],["m_entraide","Entraide","number",0,1],["m_loyer","Loyer","number",0,1],["m_depense","Dépenses","number",0,1],["justification","Justification des dépenses","area",0,1],["devise","Devise des montants","select",["FC","USD"]]]],
  presences:["Liste de présence"],suivi:["Suivi des membres (zones)"],
  visiteurs:["Visiteurs à accueillir"],messages:["Messages et prières"],membres:["Comptes et rôles"],sauvegarde:["Sauvegarde complète"],journal:["Journal d'activités"],
  rapport:["Rapport et synthèse"],
  lettre:["Lettre officielle (PDF)",[["destinataire","Destinataire","text"],["objet","Objet","text"],["texte","Texte de la lettre","area"],["signataire","Signataire (nom et fonction)","text"]]]
 };
 var IC={annonces:"📣",evenements:"📅",predications:"🎙️",departements:"👥",documents:"📄",materiel:"🎸",finances:"💰",visiteurs:"🙋",messages:"✉️",membres:"🔑",lettre:"📝",rapport:"📊",familles:"👨‍👩‍👧",personnes:"🪪",journal:"🧾",cultes:"🙏",presences:"✅",suivi:"🚦",sauvegarde:"💾"};
 var PERM={pasteur:["annonces","evenements","predications","departements","documents","visiteurs","messages","familles","personnes","cultes","presences","suivi","finances","rapport","lettre"],tresorier:["finances","cultes","rapport","lettre"],secretaire:["familles","personnes","cultes","presences","suivi","lettre"]};
 var OK=Object.keys(S).filter(function(c){return moi.role==="admin"?true:PERM[moi.role].indexOf(c)>-1});
 var lst=OK.filter(function(c){return c!=="lettre"&&c!=="membres"&&c!=="rapport"&&c!=="suivi"&&c!=="sauvegarde"}).concat(["rapports"],moi.role==="admin"?["utilisateurs","admins"]:[],OK.indexOf("finances")>-1?["delegations","clotures"]:[],OK.indexOf("personnes")>-1?["familles","departements"]:[]);
 await charger(lst.filter(function(x,i){return lst.indexOf(x)===i}));
 $("etat").hidden=true;$("zone").hidden=false;
 var k="",edit=null,f=$("f"),HS={fillColor:[20,13,8],textColor:[232,197,71]};
 var dateDe=function(o){return o.date||o.dateVisite||(/^\d{10,}$/.test(o.id)?new Date(+o.id).toISOString().slice(0,10):"")},delegue=function(){var d=lire("delegations",[]).filter(function(x){return x.id==="caisse"})[0];return !!(d&&d.actif)},lectureSeule=function(){return k==="finances"&&moi.role==="pasteur"&&!delegue()},def=function(){var d=S[k][1];return k==="cultes"&&!peutCaisse()?d.filter(function(c){return c[0].indexOf("m_")!==0&&c[0]!=="justification"&&c[0]!=="devise"}):d},nb=function(x){return Number(x||0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g," ")};
 var tri=function(l){return l.sort(function(a,b){return String(b.date||"").localeCompare(String(a.date||""))})};
 var filtre=function(l,p){var m=p==="m"?iso(0).slice(0,7):p==="a"?iso(0).slice(0,4):p;return m?l.filter(function(o){return String(dateDe(o)).indexOf(m)===0}):l};
 function totaux(l){var t={},s={};l.filter(function(o){return o.statut!=="Annulée"&&o.statut!=="À valider"}).forEach(function(o){var d=o.devise,q=o.type==="Dépense"?-1:1,m=Number(o.montant)||0;t[o.type+" · "+d]=(t[o.type+" · "+d]||0)+m;s[d]=(s[d]||0)+q*m});return{t:t,s:s}}
 function bilan(l,lib){var x=totaux(l);return '<div class="carte bilan"><h3>Bilan de la caisse · '+esc(lib)+'</h3>'+(Object.keys(x.t).map(function(c){return '<p>'+esc(c)+' : <b>'+nb(x.t[c])+'</b></p>'}).join("")||'<p class="vide">Aucune opération.</p>')+Object.keys(x.s).map(function(d){return '<p class="solde">Solde '+esc(d)+' : <b>'+nb(x.s[d])+'</b></p>'}).join("")+'</div>'}
 /* --- PDF avec en-tête de l'église --- */
 var script=function(src){return new Promise(function(ok,ko){var e=document.createElement("script");e.src=src;e.onload=ok;e.onerror=ko;document.head.appendChild(e)})};
 async function nouveauPdf(titre){
  if(!window.jspdf){try{await script("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");await script("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js")}catch(e){alert("Impossible de charger l'outil PDF (connexion internet ?).");throw e}}
  var d=new window.jspdf.jsPDF({unit:"mm",format:"a4"});
  var lg=await new Promise(function(ok){var i=new Image();i.onload=function(){var c=document.createElement("canvas");c.width=i.width;c.height=i.height;c.getContext("2d").drawImage(i,0,0);ok(c.toDataURL("image/png"))};i.onerror=function(){ok(null)};i.src="logo.png"});
  d.setFillColor(20,13,8);d.rect(0,0,210,36,"F");d.setFillColor(232,197,71);d.rect(0,36,210,1.6,"F");
  if(lg)d.addImage(lg,"PNG",12,5,26,26);
  d.setTextColor(232,197,71);d.setFont("helvetica","bold");d.setFontSize(15);d.text("CITÉ ÉVANGÉLIQUE LE BON PÂTURAGE",44,14);
  d.setFont("helvetica","normal");d.setFontSize(10);d.text("Agréable Asile · Compassion · Amour · Enseignement",44,20);
  d.setFontSize(8.5);d.text("Bloc Kasavubu 1, avenue Kafaya · Tél. +243 974 105 575 / +243 993 308 371",44,26);d.text("Citeevangeliquelebonpaturage@gmail.com",44,31);
  d.setTextColor(20,13,8);
  if(titre){d.setFont("helvetica","bold");d.setFontSize(14);d.text(titre,105,50,{align:"center"});d.setFont("helvetica","normal");d.setFontSize(9);d.text("Édité le "+new Date().toLocaleDateString("fr-FR")+" par "+moi.nom,200,57,{align:"right"})}
  return d}
 function pied(d){var n=d.getNumberOfPages();for(var i=1;i<=n;i++){d.setPage(i);d.setFontSize(8);d.setTextColor(120);d.text("Cité Évangélique Le Bon Pâturage · Page "+i+" / "+n,105,290,{align:"center"})}}
 async function rapport(){var l=tri(filtre(lire("finances",[]),$("periode").value)),lib=$("periode").selectedOptions[0].text,x=totaux(l);
  var d=await nouveauPdf("RAPPORT FINANCIER · "+lib.toUpperCase());
  d.autoTable({startY:62,head:[["Date","Type","Nom","Montant","Devise","Note"]],body:l.map(function(o){return[o.date||"",o.type,o.membre||"",nb(o.montant),o.devise,o.texte||""]}),headStyles:HS,styles:{fontSize:9},margin:{bottom:20}});
  d.autoTable({startY:d.lastAutoTable.finalY+10,head:[["Récapitulatif","Total"]],body:Object.keys(x.t).map(function(c){return[c,nb(x.t[c])]}).concat(Object.keys(x.s).map(function(v){return["SOLDE "+v,nb(x.s[v])]})),headStyles:HS,styles:{fontSize:10},tableWidth:110,margin:{bottom:20}});
  var y=d.lastAutoTable.finalY+22;if(y>250){d.addPage();y=40}
  d.setFontSize(10);d.text("Le Trésorier",35,y);d.text("Le Pasteur",150,y);d.line(25,y+22,75,y+22);d.line(140,y+22,190,y+22);
  pied(d);d.save("rapport-financier.pdf")}
 async function pdfListe(){if(k==="finances")return rapport();if(k==="familles")return pdfFamilles();
  var l=tri(lire(k,[])),cols=S[k][1]?def().filter(function(c){return c[2]!=="file"}).map(function(c){return[c[0],c[1].split(" ")[0]]}):Object.keys(l[0]||{}).filter(function(c){return c!=="id"&&c!=="photo"}).map(function(c){return[c,c]});
  var d=await nouveauPdf(S[k][0].toUpperCase());
  d.autoTable({startY:62,head:[cols.map(function(c){return c[1]})],body:l.map(function(o){return cols.map(function(c){return o[c[0]]==null?"":String(o[c[0]])})}),headStyles:HS,styles:{fontSize:9},margin:{bottom:20}});
  pied(d);d.save(k+".pdf")}
 async function lettre(){var v={};["destinataire","objet","texte","signataire"].forEach(function(c){v[c]=f.elements[c].value.trim()});
  var d=await nouveauPdf(""),y=62;d.setFontSize(11);d.text("Le "+new Date().toLocaleDateString("fr-FR"),200,50,{align:"right"});
  d.setFont("helvetica","bold");d.text("À : "+v.destinataire,15,y);d.text("Objet : "+v.objet,15,y+10);d.setFont("helvetica","normal");y+=26;
  d.splitTextToSize(v.texte,180).forEach(function(t){if(y>270){d.addPage();y=20}d.text(t,15,y);y+=5.8});
  y+=14;if(y>255){d.addPage();y=30}d.text("Fait pour servir et valoir ce que de droit.",15,y);d.text(v.signataire,130,y+14);d.line(130,y+32,190,y+32);
  pied(d);d.save("lettre.pdf")}
 function membresDe(nom){var m=lire("personnes",[]).filter(function(p){return p.departement===nom});return m.length?'<p><b>Membres :</b> '+m.map(function(p){return esc(p.prenom+" "+p.nom)}).join(", ")+'</p>':'<p class="vide">Aucun membre affecté.</p>'}
 var imgData=function(src){return new Promise(function(ok){var i=new Image();i.onload=function(){ok(i)};i.onerror=function(){ok(null)};i.src=src})};
 async function rond(src){var i=await imgData(src);if(!i)return null;var c=document.createElement("canvas"),T=300,m=Math.min(i.width,i.height);c.width=c.height=T;var x=c.getContext("2d");x.beginPath();x.arc(T/2,T/2,T/2,0,7);x.clip();x.drawImage(i,(i.width-m)/2,(i.height-m)/2,m,m,0,0,T,T);return c.toDataURL("image/png")}
 var PASTEUR="Pasteur Eva Glaude TSHIMBOMBO";
 function badge(){var c=document.createElement("canvas"),S=420,m=S/2,x=c.getContext("2d");c.width=c.height=S;
  var g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,"#fff3b8");g.addColorStop(.3,"#e8c547");g.addColorStop(.55,"#a87d17");g.addColorStop(.8,"#f3d56a");g.addColorStop(1,"#9a7412");
  x.strokeStyle=g;x.lineWidth=4;for(var i=0;i<90;i++){var a=i/90*Math.PI*2,r2=m*(i%2?.93:.99);x.beginPath();x.moveTo(m+m*.74*Math.cos(a),m+m*.74*Math.sin(a));x.lineTo(m+r2*Math.cos(a),m+r2*Math.sin(a));x.stroke()}
  x.shadowColor="rgba(0,0,0,.35)";x.shadowBlur=12;x.fillStyle=g;x.beginPath();x.arc(m,m,m*.72,0,7);x.fill();x.shadowBlur=0;
  x.lineWidth=6;x.strokeStyle="rgba(255,255,255,.6)";x.beginPath();x.arc(m,m,m*.6,0,7);x.stroke();x.strokeStyle="rgba(120,85,10,.5)";x.beginPath();x.arc(m,m,m*.56,0,7);x.stroke();
  var g2=x.createRadialGradient(m*.8,m*.75,10,m,m,m*.55);g2.addColorStop(0,"#fff6c8");g2.addColorStop(.55,"#e2bb3b");g2.addColorStop(1,"#b08a1c");x.fillStyle=g2;x.beginPath();x.arc(m,m,m*.55,0,7);x.fill();
  x.save();x.beginPath();x.arc(m,m,m*.72,0,7);x.clip();var g3=x.createLinearGradient(0,0,S,S);g3.addColorStop(0,"rgba(255,255,255,0)");g3.addColorStop(.36,"rgba(255,255,255,.55)");g3.addColorStop(.46,"rgba(255,255,255,0)");x.fillStyle=g3;x.fillRect(0,0,S,S);x.restore();
  return c.toDataURL("image/png")}
 async function filigrane(){var i=await imgData("logo.png");if(!i)return null;var c=document.createElement("canvas");c.width=c.height=400;var x=c.getContext("2d");x.drawImage(i,0,0,400,400);
  var im=x.getImageData(0,0,400,400),p=im.data;for(var k=0;k<p.length;k+=4){var l=(p[k]+p[k+1]+p[k+2])/3,a=l<70?0:Math.min(1,(l-70)/110);p[k]=200;p[k+1]=160;p[k+2]=40;p[k+3]=Math.round(a*60)}
  x.putImageData(im,0,0);return c.toDataURL("image/png")}
 async function carte(id){var o=lire("personnes",[]).filter(function(x){return x.id===id})[0];if(!o)return;majVerif(o);
  try{if(!window.jspdf){await script("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");await script("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js")}if(!window.QRious)await script("https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js")}catch(e){return alert("Impossible de charger l'outil PDF (connexion internet ?).")}
  var d=new window.jspdf.jsPDF({unit:"mm",format:[85.6,54],orientation:"landscape"}),NV=[16,38,84],OG=[200,155,50],SL=[62,84,120],fd=function(v){return v?new Date(v+"T12:00").toLocaleDateString("fr-FR"):""};
  function fit(t,w,z){d.setFontSize(z);while(d.getTextWidth(t)>w&&z>4.5){z-=.3;d.setFontSize(z)}}
  function fond(h){d.setFillColor(240,247,255);d.rect(0,0,85.6,54,"F");
   for(var i=0;i<43;i++){var t=i/42;d.setFillColor(Math.round(16-2*t),Math.round(38+52*t),Math.round(84+71*t));d.rect(i*2,0,2.2,h,"F")}
   d.setFillColor(OG[0],OG[1],OG[2]);d.rect(0,h,85.6,.7,"F");d.rect(0,52.6,85.6,.5,"F");d.setFillColor(14,86,150);d.rect(0,53.1,85.6,.9,"F");
   d.setDrawColor(190,214,240);d.setLineWidth(.12);for(var r=12;r<=31;r+=1.6)d.circle(92,60,r,"S")}
  function entete(){if(lg)d.addImage(lg,"PNG",5,1.6,11,11);d.setTextColor(255,255,255);d.setFont("helvetica","bold");d.setFontSize(6.8);d.text("CITÉ ÉVANGÉLIQUE LE BON PÂTURAGE",18,6.4);d.setFont("helvetica","normal");d.setFontSize(4.6);d.setTextColor(255,222,130);d.text("Agréable Asile · Compassion · Amour · Enseignement",18,10)}
  var fl=await filigrane(),lg=await imgData("logo.png");
  /* Recto */
  fond(14.5);if(fl)d.addImage(fl,"PNG",44,12,32,32);entete();
  d.setFont("helvetica","bold");d.setFontSize(5.6);d.setTextColor(OG[0]-10,OG[1]-10,OG[2]-10);d.text("CARTE DE MEMBRE",36,20);d.setDrawColor(OG[0],OG[1],OG[2]);d.setLineWidth(.5);d.line(36,21.3,46,21.3);
  var ph=o.photo?await rond(o.photo):null;
  if(ph)d.addImage(ph,"PNG",8,22,23,23);else{d.setFillColor(222,232,246);d.circle(19.5,33.5,11.5,"F");d.setTextColor(SL[0],SL[1],SL[2]);d.setFontSize(15);d.text(((o.prenom||"")[0]||"")+((o.nom||"")[0]||""),19.5,36,{align:"center"})}
  d.setDrawColor(OG[0],OG[1],OG[2]);d.setLineWidth(.9);d.circle(19.5,33.5,11.9,"S");
  d.setFont("helvetica","bold");d.setFontSize(7);d.setTextColor(NV[0],NV[1],NV[2]);d.text(o.matricule,19.5,49.6,{align:"center"});
  var cp=function(lab,val,x,y,z,gras,w){d.setFont("helvetica","normal");d.setFontSize(4.4);d.setTextColor(SL[0],SL[1],SL[2]);d.text(lab,x,y);d.setFont("helvetica",gras?"bold":"normal");d.setTextColor(NV[0],NV[1],NV[2]);fit(val,w,z);d.text(val,x,y+3.6)};
  cp("NOM",[o.nom,o.postnom].filter(Boolean).join(" ")||"—",36,25,8.2,1,42);
  cp("PRÉNOM",o.prenom||"—",36,32,7.4,1,42);
  cp("DÉPARTEMENT",(o.departement&&o.departement!=="—"?o.departement:"—")+(o.fonction?" · "+o.fonction:""),36,39,7.4,1,30);
  cp("INTÉGRATION",fd(o.dateIntegration)||"—",36,46.2,6.6,0,18);cp("ÉMISE LE",new Date().toLocaleDateString("fr-FR"),57,46.2,6.6,0,18);
  d.addImage(badge(),"PNG",68,34,11,11);
  /* Verso */
  d.addPage([85.6,54],"landscape");fond(14.5);if(fl)d.addImage(fl,"PNG",44,12,32,32);entete();
  var qr=new window.QRious({value:location.origin+location.pathname.replace(/[^/]*$/,"")+"verification.html?m="+encodeURIComponent(o.matricule),size:330,level:"L"}).toDataURL();
  d.setFillColor(255,255,255);d.rect(7,19,26,26,"F");d.addImage(qr,"PNG",8.2,20.2,23.6,23.6);
  d.setFont("helvetica","bold");d.setFontSize(7.6);d.setTextColor(NV[0],NV[1],NV[2]);d.text(o.matricule,20,49.6,{align:"center"});
  d.setFontSize(7);d.text("CARTE DE MEMBRE",38,22.6);d.setDrawColor(OG[0],OG[1],OG[2]);d.setLineWidth(.4);d.line(38,24,79,24);
  d.setFont("helvetica","normal");d.setFontSize(5.1);d.text(d.splitTextToSize("Carte personnelle et incessible, valable tant que le titulaire est membre de l'église.",41),38,28);
  d.text(d.splitTextToSize("En cas de perte ou de découverte, merci de la rapporter à l'église.",41),38,34.2);
  d.setFont("helvetica","bold");d.text("Tél. +243 974 105 575",38,40.4);
  d.setDrawColor(NV[0],NV[1],NV[2]);d.setLineWidth(.2);d.line(50,46.2,79,46.2);d.setFontSize(4.8);d.text(PASTEUR,64.5,48.6,{align:"center"});d.setFont("helvetica","normal");d.setFontSize(4.2);d.setTextColor(SL[0],SL[1],SL[2]);d.text("Signature du pasteur",64.5,50.9,{align:"center"});
  d.save("carte-"+o.matricule+".pdf");trace("Carte imprimée",o.matricule)}
 function somme(l,c){return l.reduce(function(a,o){return a+(Number(o[c])||0)},0)}
 function denombrement(l){l=l.filter(famOK);var q={};l.forEach(function(o){var z=o.quartier||"Non précisé";q[z]=(q[z]||0)+1});
  return '<div class="carte bilan"><h3>Dénombrement général</h3><p><b>'+l.length+'</b> famille(s) · <b>'+somme(l,"total")+'</b> personne(s)</p><p>Hommes : <b>'+somme(l,"hommes")+'</b> · Femmes : <b>'+somme(l,"femmes")+'</b> · Garçons : <b>'+somme(l,"garcons")+'</b> · Filles : <b>'+somme(l,"filles")+'</b></p><p class="date">Par quartier : '+Object.keys(q).map(function(z){return esc(z)+" ("+q[z]+")"}).join(", ")+'</p><p class="date">Membres enregistrés individuellement et rattachés à une famille : '+lire("personnes",[]).filter(function(p){return p.statut!=="Archivé"&&p.famille&&p.famille!=="—"}).length+'</p><button type="button" class="lien" data-rc="1">Recalculer les effectifs depuis les fiches des membres</button></div>'}
 async function pdfFamilles(){var l=lire("familles",[]).filter(famOK).sort(function(a,b){return String(a.numero).localeCompare(String(b.numero))}),d=await nouveauPdf("FICHE DE FAMILLE · DÉNOMBREMENT");
  d.autoTable({startY:62,head:[["N°","Famille / chef","Adresse","Tél.","H","F","G","Fi","Tot.","Observations"]],body:l.map(function(o){return[o.numero||"",(o.nom||"")+" – "+(o.chef||"")+(o.epouse?" et "+o.epouse:""),(o.quartier||"")+(o.adresse?" · "+o.adresse:""),o.telephone||"",o.hommes||0,o.femmes||0,o.garcons||0,o.filles||0,o.total||0,o.texte||""]}),headStyles:HS,styles:{fontSize:8},margin:{bottom:20,left:10,right:10}});
  d.autoTable({startY:d.lastAutoTable.finalY+10,head:[["Récapitulatif général","Total"]],body:[["Nombre de familles",l.length],["Hommes",somme(l,"hommes")],["Femmes",somme(l,"femmes")],["Garçons",somme(l,"garcons")],["Filles",somme(l,"filles")],["Total des personnes",somme(l,"total")]],headStyles:HS,styles:{fontSize:10},tableWidth:100,margin:{bottom:20,left:10}});
  var y=d.lastAutoTable.finalY+16;if(y>250){d.addPage();y=40}
  d.setFontSize(10);d.text("Responsable : "+moi.nom,15,y);d.text("Mise à jour : "+new Date().toLocaleDateString("fr-FR"),15,y+7);d.text("Le Pasteur",150,y);d.line(140,y+22,190,y+22);
  pied(d);d.save("fiche-familles.pdf")}
 /* --- Présences et suivi --- */
 var corr=null,ENF=13,JEU=35,seance=null,ACTS=["Culte d'enseignement","Veillée des héros","Culte d'action de grâce","Réunion de département","Autre activité"],LIB={enfant:"Enfant",jeune:"Jeune",homme:"Papa (homme)",femme:"Maman (femme)",nc:"Non classé"};
 var actifs=function(){return lire("personnes",[]).filter(function(p){return p.statut!=="Archivé"&&p.statut!=="Transféré"}).sort(function(a,b){return String(a.nom).localeCompare(String(b.nom))})};
 function cat(p){var a=p.naissance?Math.floor((Date.now()-new Date(p.naissance+"T12:00"))/31557600000):-1,g=p.sexe==="Féminin"?"F":p.sexe==="Masculin"?"M":"",mar=/mari|veuf|veuve|divorc/i.test(p.situation||"");
  if(a>=0&&a<ENF)return "enfant";if(!g)return "nc";if(mar||a>JEU)return g==="M"?"homme":"femme";if(a>=0)return "jeune";return "nc"}
 function statsP(et){var r={enfant:0,jeune:0,homme:0,femme:0,nc:0,P:0,E:0};actifs().forEach(function(p){var e=et[p.matricule];if(e==="P"){r.P++;r[cat(p)]++}else if(e==="E")r.E++});return r}
 function majPresence(){var q=($("pr-q")?$("pr-q").value:"").toLowerCase(),r=statsP(seance.etat),tot=actifs().length;
  $("pr-stats").innerHTML='<h3>'+esc(seance.activite)+' · '+esc(fr(seance.date))+'</h3>'+(seance.existe?'<p class="date">Liste déjà enregistrée : vous la modifiez, aucun doublon n\'est créé.</p>':'')+'<p><b>'+r.P+'</b> présent(s) · '+r.E+' excusé(s) · '+(tot-r.P-r.E)+' absent(s) sur '+tot+' membres</p><p>Enfants : <b>'+r.enfant+'</b> · Jeunes : <b>'+r.jeune+'</b> · Papas (hommes) : <b>'+r.homme+'</b> · Mamans (femmes) : <b>'+r.femme+'</b>'+(r.nc?' · Non classés : '+r.nc:'')+'</p><p class="date">Enfant : moins de 13 ans · Jeune : 13 à 35 ans, non marié(e) · Papa / Maman : marié(e) ou plus de 35 ans · Non classé : sexe ou date de naissance manquant.</p>';
  var l=actifs().filter(function(p){return !q||(p.nom+" "+(p.postnom||"")+" "+(p.prenom||"")+" "+p.matricule).toLowerCase().indexOf(q)>-1});
  $("pr-liste").innerHTML=l.slice(0,150).map(function(p){var e=seance.etat[p.matricule];return '<div class="ligne-pr"><span><b>'+esc(p.matricule)+'</b> '+esc([p.nom,p.postnom,p.prenom].filter(Boolean).join(" "))+' <small>'+LIB[cat(p)]+'</small></span><button type="button" class="pill '+(e||"A")+'" data-pr="'+esc(p.matricule)+'">'+(e==="P"?"Présent":e==="E"?"Excusé":"Absent")+'</button></div>'}).join("")+(l.length>150?'<p class="vide">'+(l.length-150)+' autres membres : affinez la recherche ou pointez le matricule.</p>':"")||'<p class="vide">Aucun membre. Créez d\'abord les fiches.</p>'}
 function vuePresence(){var h='<div class="carte" style="grid-column:1/-1"><div class="outils"><input type="date" id="pr-date" value="'+(seance?seance.date:iso(0))+'"><select id="pr-act">'+ACTS.map(function(a){return '<option'+(seance&&seance.activite===a?' selected':'')+'>'+a+'</option>'}).join("")+'</select><button type="button" class="btn" data-x="open">Ouvrir la liste</button><a class="lien" href="#suivi">Voir le suivi des membres</a></div></div>';
  if(seance)h+='<div class="carte" style="grid-column:1/-1"><div id="pr-stats"></div><div class="outils"><input id="pr-pt" placeholder="Pointer un matricule puis Entrée"><input id="pr-q" type="search" placeholder="Rechercher un nom"><label>Visiteurs <input id="pr-vis" type="number" min="0" value="'+seance.visiteurs+'" style="width:80px"></label></div><div class="outils"><button type="button" class="btn" data-x="save">Enregistrer la liste</button><button type="button" class="lien" data-x="pdf">PDF de la liste</button><button type="button" class="lien" data-x="all">Tout marquer présent</button></div><div id="pr-liste"></div></div>';
  $("liste").innerHTML=h+historique();if(seance)majPresence()}
 async function ouvrirSeance(){var dt=$("pr-date").value,ac=$("pr-act").value,id=dt+"_"+ac.replace(/[^a-z0-9]+/gi,"-").toLowerCase(),sn=null;
  try{sn=await getDoc(doc(db,"presences",id))}catch(e){}
  var d0=sn&&sn.exists()?sn.data():{},et={};(d0.presents||[]).forEach(function(m){et[m]="P"});(d0.excuses||[]).forEach(function(m){et[m]="E"});
  seance={id:id,date:dt,activite:ac,etat:et,visiteurs:d0.visiteurs||0,existe:!!(d0.presents||d0.excuses)};vuePresence()}
 async function enregistrerSeance(){var r=statsP(seance.etat),pr=[],ex=[];Object.keys(seance.etat).forEach(function(m){(seance.etat[m]==="P"?pr:ex).push(m)});
  var dt={date:seance.date,activite:seance.activite,presents:pr,excuses:ex,visiteurs:seance.visiteurs,enfants:r.enfant,jeunes:r.jeune,hommes:r.homme,femmes:r.femme,nonClasses:r.nc,total:pr.length+seance.visiteurs,auteur:moi.nom};
  try{await setDoc(doc(db,"presences",seance.id),dt);dt.id=seance.id;cache.presences=lire("presences",[]).filter(function(x){return x.id!==seance.id}).concat([dt]);seance.existe=true;trace("Liste de présence",seance.id);alert("Liste enregistrée.");majPresence()}catch(x){oups(x)}}
 async function pdfPresence(){var L=actifs(),d=await nouveauPdf("LISTE DE PRÉSENCE"),r=statsP(seance.etat);
  d.setFontSize(10);d.text(seance.activite+" · "+fr(seance.date),15,63);
  d.autoTable({startY:67,head:[["N°","Matricule","Nom et postnom","Prénom","Catégorie","Statut","Observation"]],body:L.map(function(p,i){var e=seance.etat[p.matricule];return[i+1,p.matricule,[p.nom,p.postnom].filter(Boolean).join(" "),p.prenom||"",LIB[cat(p)],e==="P"?"Présent":e==="E"?"Excusé":"Absent",""]}),headStyles:HS,styles:{fontSize:8},margin:{bottom:20}});
  d.autoTable({startY:d.lastAutoTable.finalY+10,head:[["Récapitulatif","Total"]],body:[["Présents",r.P],["Excusés",r.E],["Absents",L.length-r.P-r.E],["Visiteurs",seance.visiteurs],["Total des personnes présentes",r.P+seance.visiteurs],["Enfants présents",r.enfant],["Jeunes présents",r.jeune],["Hommes présents",r.homme],["Femmes présentes",r.femme]],headStyles:HS,styles:{fontSize:10},tableWidth:100,margin:{bottom:20}});
  pied(d);d.save("presence-"+seance.id+".pdf")}
 function actionPresence(t){var x=t.dataset.x,m=t.dataset.pr;
  if(m&&seance){var c=seance.etat[m];if(!c)seance.etat[m]="P";else if(c==="P")seance.etat[m]="E";else delete seance.etat[m];majPresence();return true}
  if(x==="open"){ouvrirSeance();return true}
  if(x==="os"){var od=t.dataset.od,oa=t.dataset.oa;location.hash="#presences";setTimeout(function(){if($("pr-date")){$("pr-date").value=od;$("pr-act").value=oa;ouvrirSeance()}},80);return true}
  if(x==="save"){enregistrerSeance();return true}
  if(x==="pdf"){pdfPresence();return true}
  if(x==="all"){actifs().forEach(function(p){seance.etat[p.matricule]="P"});majPresence();return true}
  return false}
 $("liste").oninput=function(e){if(e.target.id==="pr-q")majPresence();if(e.target.id==="pr-vis")seance.visiteurs=Math.max(0,parseInt(e.target.value)||0)};
 $("liste").onkeydown=function(e){if(e.key!=="Enter"||e.target.id!=="pr-pt")return;e.preventDefault();var m=e.target.value.trim().toUpperCase();if(/^\d+$/.test(m))m="BP-"+("0000"+m).slice(-4);
  var p=actifs().filter(function(x){return x.matricule===m})[0];if(!p)return alert("Matricule inconnu : "+m);seance.etat[m]="P";e.target.value="";majPresence();$("pr-pt").focus()};
 function zones(){var ss=lire("presences",[]).sort(function(a,b){return b.date.localeCompare(a.date)}).slice(0,4);if(ss.length<2)return null;
  var n=ss.length,rouge=[],vert=[];actifs().forEach(function(p){var pr=0,ex=0;ss.forEach(function(x){if((x.presents||[]).indexOf(p.matricule)>-1)pr++;else if((x.excuses||[]).indexOf(p.matricule)>-1)ex++});
   if(!pr&&!ex)rouge.push(p);else if(pr>=Math.ceil(n*.75))vert.push(p)});return{n:n,rouge:rouge,vert:vert}}
 function historique(){var ss=lire("presences",[]).sort(function(a,b){return b.date.localeCompare(a.date)});
  return '<div class="carte" style="grid-column:1/-1"><h3>Listes de présence enregistrées</h3>'+(ss.map(function(x){return '<div class="ligne-pr"><span><b>'+esc(fr(x.date))+'</b> · '+esc(x.activite)+' <small>'+(x.presents||[]).length+' présent(s) · '+(x.enfants||0)+' enfant(s) · '+(x.jeunes||0)+' jeune(s) · '+(x.hommes||0)+' homme(s) · '+(x.femmes||0)+' femme(s)'+(x.visiteurs?' · '+x.visiteurs+' visiteur(s)':'')+'</small></span><button type="button" class="lien" data-x="os" data-od="'+esc(x.date)+'" data-oa="'+esc(x.activite)+'">Ouvrir</button></div>'}).join("")||'<p class="vide">Aucune liste enregistrée pour le moment.</p>')+'</div>'}
 function vueSuivi(){var z=zones();if(!z){$("liste").innerHTML='<div class="outils" style="grid-column:1/-1"><a class="btn" href="#presences">Faire l\'appel : ouvrir la liste de présence</a></div>'+'<p class="vide" style="grid-column:1/-1">Enregistrez au moins deux listes de présence pour voir les zones rouge et verte.</p>'+historique();return}
  var nm=function(p){return esc([p.prenom,p.nom].filter(Boolean).join(" "))+" ("+esc(p.matricule)+")"};
  $("liste").innerHTML='<div class="outils" style="grid-column:1/-1"><a class="btn" href="#presences">Faire l\'appel : ouvrir la liste de présence</a></div>'+'<div class="carte" style="grid-column:1/-1;border-left:5px solid #b3261e"><h3>Zone rouge : à visiter ('+z.rouge.length+')</h3><p class="date">Absents sans excuse aux '+z.n+' dernières séances.</p>'+(z.rouge.map(function(p){return '<p>'+nm(p)+(p.telephone?' · '+esc(p.telephone):'')+(p.departement&&p.departement!=="—"?' · '+esc(p.departement):'')+'</p>'}).join("")||'<p class="vide">Personne.</p>')+'</div><div class="carte" style="grid-column:1/-1;border-left:5px solid #2e7d32"><h3>Zone verte : fidèles ('+z.vert.length+')</h3><p class="date">Présents à au moins 3 séances sur 4.</p><p>'+(z.vert.map(nm).join(", ")||"Personne.")+'</p></div>'+historique()}
 function kpis(){var c=[],F=lire("finances",[]),fam=lire("familles",[]).filter(famOK),bil=function(x){return Object.keys(x).map(function(d){return nb(x[d])+" "+d}).join(" · ")||"0"};
  if(OK.indexOf("finances")>-1)c.push(["En caisse",bil(totaux(F).s),"solde total"],["Ce mois-ci",bil(totaux(filtre(F,"m")).s),"entrées moins dépenses"],["Cette année",bil(totaux(filtre(F,"a")).s),"bilan annuel"]);
  if(OK.indexOf("familles")>-1)c.push(["Familles",String(fam.length),"enregistrées"],["Personnes",String(somme(fam,"total")),"recensées"]);
  if(moi.role==="admin"){var np=lire("utilisateurs",[]).filter(function(x){return x.statut==="En attente"}).length;if(np)c.push(["Comptes à valider",String(np),"voir Comptes et rôles"])}
  if(OK.indexOf("presences")>-1){var zn=zones();if(zn)c.push(["Zone rouge",String(zn.rouge.length),"membres à visiter"],["Zone verte",String(zn.vert.length),"membres fidèles"])}
  if(OK.indexOf("personnes")>-1)c.push(["Membres inscrits",String(lire("personnes",[]).length),"fiches individuelles"]);
  if(OK.indexOf("materiel")>-1){var mt=lire("materiel",[]);c.push(["Matériel à réparer",String(mt.filter(function(o){return o.etat&&o.etat!=="Bon"}).length),"sur "+mt.length+" ligne(s)"])}
  if(OK.indexOf("annonces")>-1)c.push(["Annonces récentes",String(filtre(lire("annonces",[]),"m").length),"ce mois-ci"]);
  return '<div class="kpis">'+c.map(function(x){return '<div class="kpi"><small>'+x[0]+'</small><b>'+esc(x[1])+'</b><span>'+x[2]+'</span></div>'}).join("")+'</div>'}
 /* --- Rapport : calculs, phrases lisibles, enregistrement, export --- */
 function synthese(){var p=$("periode").value,lib=$("periode").selectedOptions[0].text.toLowerCase(),ph=[],tb=[],fin=OK.indexOf("finances")>-1,act=OK.indexOf("predications")>-1;
  var n=function(c){return filtre(lire(c,[]),p).length};
  if(fin){var l=filtre(lire("finances",[]),p),x=totaux(l);
   if(!l.length)ph.push("Aucune opération financière n'est enregistrée pour "+lib+".");
   Object.keys(x.s).forEach(function(d){var e=0,dp=0,pt={};
    l.filter(function(o){return o.devise===d}).forEach(function(o){var m=Number(o.montant)||0;if(o.type==="Dépense")dp+=m;else{e+=m;pt[o.type]=(pt[o.type]||0)+m}});
    var top=Object.keys(pt).sort(function(a,b){return pt[b]-pt[a]})[0];
    ph.push("En "+d+", pour "+lib+" : l'église a reçu "+nb(e)+" "+d+" et dépensé "+nb(dp)+" "+d+". "+(x.s[d]>=0?"Il reste donc "+nb(x.s[d])+" "+d+" en caisse.":"Les dépenses dépassent les recettes de "+nb(-x.s[d])+" "+d+".")+(top&&e?" La principale source est « "+top+" » ("+Math.round(pt[top]/e*100)+" % des recettes).":""));
    Object.keys(pt).forEach(function(t){tb.push(["Recettes · "+t+" ("+d+")",nb(pt[t])+" "+d])});tb.push(["Total des recettes "+d,nb(e)+" "+d],["Total des dépenses "+d,nb(dp)+" "+d],["Solde "+d,nb(x.s[d])+" "+d])});
   if(l.length)ph.push(l.length+" opération(s) enregistrée(s) sur cette période.")}
  if(act){var pr=filtre(lire("predications",[]),p),vi=n("visiteurs"),me=n("messages");
   ph.push("Pour "+lib+" : "+pr.length+" prédication(s) publiée(s) ("+pr.filter(function(o){return genre(o.lien)==="Audio"}).length+" en audio, "+pr.filter(function(o){return genre(o.lien)==="Vidéo"}).length+" en vidéo), "+n("annonces")+" annonce(s) et "+n("evenements")+" événement(s) au calendrier.");
   ph.push(vi+" visiteur(s) à accueillir et "+me+" message(s) ou demande(s) de prière reçu(s).");
   tb.push(["Prédications",String(pr.length)],["Annonces",String(n("annonces"))],["Événements",String(n("evenements"))],["Visiteurs",String(vi)],["Messages et prières",String(me)],["Départements (total)",String(lire("departements",[]).length)])}
  if(act&&OK.indexOf("presences")>-1){var sp=filtre(lire("presences",[]),p).sort(function(a,b){return b.date.localeCompare(a.date)});
   if(sp.length){var moy=Math.round(sp.reduce(function(a,x){return a+(x.total||0)},0)/sp.length),dz=sp[0];
    ph.push("Présences : "+sp.length+" liste(s) enregistrée(s) pour "+lib+", avec une moyenne de "+moy+" personne(s) par séance. Dernière séance ("+dz.activite+", "+fr(dz.date)+") : "+(dz.presents||[]).length+" membre(s) présent(s) dont "+(dz.enfants||0)+" enfant(s), "+(dz.jeunes||0)+" jeune(s), "+(dz.hommes||0)+" homme(s) et "+(dz.femmes||0)+" femme(s), plus "+(dz.visiteurs||0)+" visiteur(s).");
    tb.push(["Séances enregistrées",String(sp.length)],["Moyenne de présence",String(moy)])}}
  if(OK.indexOf("familles")>-1){var fa=lire("familles",[]).filter(famOK);ph.push("L'église compte "+fa.length+" famille(s), soit "+somme(fa,"total")+" personne(s) : "+somme(fa,"hommes")+" homme(s), "+somme(fa,"femmes")+" femme(s), "+somme(fa,"garcons")+" garçon(s) et "+somme(fa,"filles")+" fille(s).");tb.push(["Familles",String(fa.length)],["Personnes recensées",String(somme(fa,"total"))])}
  if(moi.role==="admin"){var mt=lire("materiel",[]),q=mt.reduce(function(a,o){return a+(Number(o.quantite)||0)},0),mal=mt.filter(function(o){return o.etat&&o.etat!=="Bon"}).length;
   ph.push("L'inventaire compte "+q+" bien(s) en "+mt.length+" ligne(s), dont "+mal+" à réparer ou hors service. "+lire("utilisateurs",[]).length+" membre(s) sont inscrits sur le site.");
   tb.push(["Matériel (quantité totale)",String(q)],["Matériel à réparer ou hors service",String(mal)],["Membres inscrits",String(lire("utilisateurs",[]).length)])}
  return{type:moi.role==="pasteur"?"activite":moi.role==="tresorier"?"finance":"global",titre:(moi.role==="pasteur"?"Rapport d'activités":moi.role==="tresorier"?"Rapport financier":"Rapport global")+" · "+lib,ph:ph,tb:tb}}
 async function pdfRapport(r){var d=await nouveauPdf(r.titre.toUpperCase()),y=66;d.setFontSize(11);
  r.ph.forEach(function(t){d.splitTextToSize(t,180).forEach(function(x){if(y>270){d.addPage();y=20}d.text(x,15,y);y+=5.8});y+=3});
  if(r.tb.length){d.autoTable({startY:y+4,head:[["Indicateur","Valeur"]],body:r.tb,headStyles:HS,styles:{fontSize:10},tableWidth:120,margin:{bottom:20}});y=d.lastAutoTable.finalY}
  y+=22;if(y>250){d.addPage();y=40}d.text("Établi par "+moi.nom+" ("+ROLES[moi.role]+")",15,y);d.text("Visa du Pasteur",150,y);d.line(140,y+22,190,y+22);
  pied(d);d.save("rapport.pdf")}
 function vueRapport(){var r=synthese(),sv=lire("rapports",[]).sort(function(a,b){return String(b.id).localeCompare(String(a.id))});
  $("liste").innerHTML='<div class="carte synthese" style="grid-column:1/-1"><h3>'+esc(r.titre)+'</h3>'+r.ph.map(function(t){return '<p>'+esc(t)+'</p>'}).join("")+'</div>'
  +(r.tb.length?'<div class="carte" style="grid-column:1/-1"><table class="chiffres">'+r.tb.map(function(x){return '<tr><td>'+esc(x[0])+'</td><td>'+esc(x[1])+'</td></tr>'}).join("")+'</table></div>':'')
  +'<div class="outils" style="grid-column:1/-1"><button class="btn" data-a="pdf">Exporter en PDF</button><button class="btn" data-a="sauve">Enregistrer ce rapport</button><button class="lien" data-a="csv">Exporter les chiffres (CSV)</button></div>'
  +'<h3 style="grid-column:1/-1;margin-top:10px">Rapports enregistrés</h3>'
  +(sv.map(function(x){return '<div class="carte"><h3>'+esc(x.titre)+'</h3><p class="date">Enregistré le '+esc(x.date)+' par '+esc(x.auteur)+'</p><button class="lien" data-rp="'+esc(x.id)+'">PDF</button><button class="lien" data-rs="'+esc(x.id)+'">Supprimer</button></div>'}).join("")||'<p class="vide" style="grid-column:1/-1">Aucun rapport enregistré.</p>')}
 function actionRapport(t){var a=t.dataset.a,rp=t.dataset.rp,rs=t.dataset.rs,sv=lire("rapports",[]);
  if(a==="pdf")pdfRapport(synthese());
  if(a==="csv"){var r=synthese(),c=["Indicateur;Valeur"].concat(r.tb.map(function(x){return x[0]+";"+x[1]})),b=document.createElement("a");b.href=URL.createObjectURL(new Blob(["\ufeff"+c.join("\n")],{type:"text/csv"}));b.download="rapport.csv";b.click()}
  if(a==="sauve"){var q=synthese();sv.push({id:String(Date.now()),type:q.type,titre:q.titre,date:iso(0),auteur:moi.nom,texte:q.ph.join("\n"),chiffres:q.tb.map(function(x){return x[0]+"|"+x[1]})});garder("rapports",sv);alert("Rapport enregistré.");lister()}
  if(rp){var o=sv.filter(function(x){return x.id===rp})[0];pdfRapport({titre:o.titre,ph:o.texte.split("\n"),tb:(o.chiffres||[]).map(function(x){return x.split("|")})})}
  if(rs&&confirm("Supprimer ce rapport enregistré ?")){garder("rapports",sv.filter(function(x){return x.id!==rs}));lister()}}
 /* --- Navigation --- */
 function tuile(c){var n=S[c][1]&&c!=="lettre"||c==="visiteurs"||c==="messages"?lire(c,[]).length+" enregistré(s)":c==="membres"?"Gérer les accès":c==="rapport"?"Synthèse et export":c==="presences"?"Faire l'appel":c==="suivi"?"Zones rouge et verte":c==="sauvegarde"?"Télécharger les données":"Rédiger";
  return '<a class="tuile" href="#'+c+'"><span>'+IC[c]+'</span><b>'+S[c][0]+'</b><small>'+n+'</small></a>'}
 function accueil(){k="";$("travail").hidden=true;$("accueil").hidden=false;
  var fin=OK.indexOf("finances")>-1;
  $("accueil").innerHTML='<div class="salut"><h2>Bonjour '+esc(moi.nom.split(" ")[0])+'</h2><span class="badge-role">'+ROLES[moi.role]+'</span></div>'+kpis()+'<div class="tuiles">'+OK.map(tuile).join("")+'</div>'}
 function champ(c){var r=c[4]?"":" required",n=c[0],t=c[2],h;
  h=t==="area"?'<textarea name="'+n+'"'+r+'></textarea>':t==="select"?'<select name="'+n+'">'+(typeof c[3]==="function"?c[3]():c[3]).map(function(o){return '<option>'+esc(o)+'</option>'}).join("")+'</select>':t==="file"?'<input name="fichier" type="file" accept="image/*">':'<input name="'+n+'" type="'+t+'"'+(t==="number"?' step="any" min="0"':'')+r+'>';
  return '<label>'+c[1]+h+'</label>'}
 function membres(){var us=lire("utilisateurs",[]).sort(function(a,b){return (b.statut==="En attente")-(a.statut==="En attente")}),ad=lire("admins",[]);
  $("liste").innerHTML=us.map(function(x){var r=(ad.filter(function(a){return a.id===x.id})[0]||{}).role||"";
   return '<div class="carte" style="overflow-wrap:anywhere"><h3>'+esc(x.nom)+'</h3><p>'+esc(x.email||"e-mail inconnu")+'</p><select data-r="'+esc(x.id)+'" data-n="'+esc(x.nom)+'">'+[["","Membre simple"],["pasteur","Pasteur"],["tresorier","Trésorier"],["secretaire","Secrétaire"],["admin","Administrateur"]].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===r?' selected':'')+'>'+o[1]+'</option>'}).join("")+'</select> <p class="date">Statut : <b>'+esc(x.statut||"Actif")+'</b></p>'+(x.statut==="En attente"?'<button class="btn" data-st="Actif|'+esc(x.id)+'">Valider le compte</button> ':x.statut==="Suspendu"?'<button class="lien" data-st="Actif|'+esc(x.id)+'">Réactiver</button> ':'<button class="lien" data-st="Suspendu|'+esc(x.id)+'">Suspendre</button> ')+'<button class="lien" data-p="'+esc(x.email||"")+'">Lien de mot de passe</button></div>'}).join("")||'<p class="vide">Aucun membre.</p>'}
 function famOK(o){return ["Archivé","Transféré","Décédé"].indexOf(o.statut)<0}
 function majVerif(o){if(!o||!o.matricule)return;setDoc(doc(db,"verifications",o.matricule),{matricule:o.matricule,nom:[o.nom,o.postnom].filter(Boolean).join(" "),prenom:o.prenom||"",departement:o.departement&&o.departement!=="—"?o.departement:"",fonction:o.fonction||"",integration:o.dateIntegration||"",statut:o.statut||"Actif",maj:iso(0)}).catch(function(){})}
 function recalcFamilles(){var P=lire("personnes",[]).filter(function(p){return p.statut!=="Archivé"&&p.statut!=="Transféré"}),F=lire("familles",[]),n=0;
  F.filter(famOK).forEach(function(f){var m=P.filter(function(p){return String(p.famille||"").indexOf(f.numero+" ")===0});if(!m.length)return;
   var r={hommes:0,femmes:0,garcons:0,filles:0};m.forEach(function(p){var a=p.naissance?Math.floor((Date.now()-new Date(p.naissance+"T12:00"))/31557600000):99,fe=p.sexe==="Féminin";if(a<18)r[fe?"filles":"garcons"]++;else r[fe?"femmes":"hommes"]++});
   Object.assign(f,r);f.total=r.hommes+r.femmes+r.garcons+r.filles;n++});
  if(n)garder("familles",F);return n}
 function peutCaisse(){return moi.role==="admin"||moi.role==="tresorier"||(moi.role==="pasteur"&&delegue())}
 var TYP=["Offrande ordinaire","Opération","Contribution","Dîme","Don","Entraide","Loyer"];
 function bilanCulte(o){var ops=lire("finances",[]).filter(function(x){return x.rattache===o.numero&&x.statut!=="Annulée"}),rec=0,dep=0,att=0,ln=[],js=[];
  TYP.forEach(function(t){var v=ops.filter(function(x){return x.type===t}).reduce(function(a,x){return a+(Number(x.montant)||0)},0);rec+=v;ln.push([t,v])});
  ops.filter(function(x){return x.type==="Dépense"}).forEach(function(x){if(x.statut==="À valider")att+=Number(x.montant)||0;else dep+=Number(x.montant)||0;if(x.texte)js.push(x.texte)});
  return{ln:ln,rec:rec,dep:dep,att:att,js:js.join(" ; "),solde:rec-dep,devise:(ops[0]||{}).devise||o.devise||""}}
 function releveCulte(o){var h='<p><b>Total présents :</b> '+(o.total||0)+'</p>';if(OK.indexOf("finances")<0)return h;var b=bilanCulte(o),d=b.devise;
  return h+'<table class="chiffres">'+b.ln.map(function(x){return '<tr><td>'+x[0]+'</td><td>'+nb(x[1])+' '+d+'</td></tr>'}).join("")+'<tr><td><b>Total général</b></td><td>'+nb(b.rec)+' '+d+'</td></tr><tr><td>Dépenses</td><td>'+nb(b.dep)+' '+d+(b.att?' (+ '+nb(b.att)+' à valider)':'')+'</td></tr><tr><td>Justification</td><td style="text-align:left;font-weight:normal">'+esc(b.js||"—")+'</td></tr><tr><td><b>Solde</b></td><td><b>'+nb(b.solde)+' '+d+'</b></td></tr></table>'}
 async function pdfCulte(id){var o=lire("cultes",[]).filter(function(x){return x.id===id})[0];if(!o)return;var d=await nouveauPdf("RAPPORT DE CULTE · "+o.numero),fin=OK.indexOf("finances")>-1;
  d.autoTable({startY:62,body:[["N°",o.numero],["Date",fr(o.date)],["Culte / activité",o.activite||""],["Modérateur",o.moderateur||"—"],["Prédicateur",o.predicateur||"—"],["Thème",o.theme||"—"],["Textes bibliques",o.textes||"—"],["Effectifs","Hommes "+(o.hommes||0)+" · Femmes "+(o.femmes||0)+" · Jeunes "+(o.jeunes||0)+" · Enfants "+(o.enfants||0)+" · Total "+(o.total||0)]],theme:"grid",styles:{fontSize:10},columnStyles:{0:{fontStyle:"bold",cellWidth:45,fillColor:[240,247,255]}},margin:{bottom:20}});
  if(fin){var b=bilanCulte(o);d.autoTable({startY:d.lastAutoTable.finalY+8,head:[["Offrandes et dépenses","Montant ("+b.devise+")"]],body:b.ln.map(function(x){return[x[0],nb(x[1])]}).concat([["TOTAL GÉNÉRAL",nb(b.rec)],["Dépenses",nb(b.dep)],["Justification des dépenses",b.js||"—"],["SOLDE",nb(b.solde)]]),headStyles:HS,styles:{fontSize:10},margin:{bottom:20}})}
  var y=d.lastAutoTable.finalY+22;if(y>250){d.addPage();y=40}d.setFontSize(10);d.text("Le Trésorier",35,y);d.text(PASTEUR,130,y);d.line(25,y+22,75,y+22);d.line(125,y+22,190,y+22);pied(d);d.save("rapport-culte-"+o.numero+".pdf")}
 var cloture=function(d){return lire("clotures",[]).some(function(x){return x.id===String(d||"").slice(0,7)})};
 var moisSel=function(){var v=$("periode").value;return v==="m"?iso(0).slice(0,7):/^\d{4}-\d{2}$/.test(v)?v:""};
 function finLigne(o){return '<p><b>N° :</b> '+esc(o.numero||"—")+' · <b>'+esc(o.statut||"Enregistrée")+'</b>'+(o.motif?' ('+esc(o.motif)+')':'')+(o.remplace?' · remplace '+esc(o.remplace):'')+'</p>'}
 function valider(o){return k==="finances"&&o.statut==="À valider"&&(moi.role==="admin"||moi.role==="pasteur")&&o.auteur!==moi.nom?'<button class="lien" data-v="'+o.id+'">Valider la dépense</button>':""}
 function actions(o){if(k==="cultes")return '<button class="lien" data-pc="'+o.id+'">PDF du rapport</button><button class="lien" data-m="'+o.id+'">Modifier</button>';if(k==="finances")return o.statut==="Annulée"?"":'<button class="lien" data-k="'+o.id+'">Corriger</button><button class="lien" data-n="'+o.id+'">Annuler</button>';
  if(k==="personnes"||k==="familles")return(k==="personnes"?'<button class="lien" data-c="'+o.id+'">Carte PDF</button>':"")+'<button class="lien" data-m="'+o.id+'">Modifier</button>'+(o.statut==="Archivé"?"":'<button class="lien" data-ar="'+o.id+'">Archiver</button>');
  return(S[k][1]?'<button class="lien" data-m="'+o.id+'">Modifier</button>':"")+'<button class="lien" data-s="'+o.id+'">Supprimer</button>'}
 function vueSauvegarde(){$("liste").innerHTML='<div class="carte" style="grid-column:1/-1"><h3>Sauvegarde complète</h3><p>Télécharge un fichier avec toutes les données de l\'église : membres, familles, caisse, présences, prédications, journal… À faire chaque semaine et à conserver hors du site (Google Drive, clé USB).</p><button class="btn" data-bk="1">Télécharger la sauvegarde</button></div>'}
 async function sauvegarder(){var noms=["annonces","evenements","predications","departements","documents","materiel","familles","personnes","finances","clotures","presences","rapports","delegations","messages","visiteurs","utilisateurs","admins","journal"],tout={};
  for(var i=0;i<noms.length;i++){try{var sn=await getDocs(collection(db,noms[i]));tout[noms[i]]=sn.docs.map(function(d){var o=d.data();o.id=d.id;return o})}catch(e){tout[noms[i]]="inaccessible"}}
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({date:new Date().toISOString(),par:moi.nom,donnees:tout},null,1)],{type:"application/json"}));a.download="sauvegarde-bon-paturage-"+iso(0)+".json";a.click();trace("Sauvegarde complète","")}
 function lister(){if(k==="sauvegarde")return vueSauvegarde();if(k==="presences")return vuePresence();if(k==="suivi")return vueSuivi();if(k==="membres")return membres();if(k==="rapport")return vueRapport();if(k==="lettre"){$("liste").innerHTML="";return}
  var tous=lire(k,[]),l=tri(k==="finances"?filtre(tous,$("periode").value):tous);
  $("liste").innerHTML=(k==="finances"&&l.length?bilan(l,$("periode").selectedOptions[0].text):"")+(k==="finances"&&(moi.role==="admin"||moi.role==="tresorier")?'<div class="carte" style="grid-column:1/-1"><b>Délégation de la caisse :</b> '+(delegue()?"le pasteur peut saisir et modifier les opérations.":"le pasteur consulte seulement (lecture seule).")+' <button class="lien" data-d="1">'+(delegue()?"Retirer la délégation":"Déléguer au pasteur")+'</button><br><small>L\'administrateur a toujours accès à la caisse.</small><br><b>Clôture mensuelle :</b> '+(moisSel()?(cloture(moisSel())?"le mois "+moisSel()+" est clôturé.":'<button class="lien" data-cl="'+moisSel()+'">Clôturer '+moisSel()+'</button>'):"choisissez un mois précis dans la période pour le clôturer.")+'</div>':"")+(k==="familles"&&l.length?denombrement(l):"")+(l.map(function(o){
   var lignes=S[k][1]?def().map(function(c){return c[2]==="file"||o[c[0]]==null||o[c[0]]===""?"":'<p><b>'+esc(c[1].split(" ")[0])+' :</b> '+esc(o[c[0]])+'</p>'}).join(""):Object.keys(o).filter(function(c){return c!=="id"}).map(function(c){return '<p><b>'+esc(c)+' :</b> '+esc(o[c])+'</p>'}).join("");
   return '<div class="carte" style="overflow-wrap:anywhere">'+(o.photo?'<img src="'+esc(o.photo)+'" alt="">':'')+lignes+(k==="cultes"?releveCulte(o):"")+(k==="personnes"?'<p><b>Matricule :</b> '+esc(o.matricule)+'</p>':"")+(k==="departements"?membresDe(o.nom):"")+(k==="familles"?'<p><b>Total :</b> '+(o.total||0)+' personne(s)</p>':"")+(k==="finances"?finLigne(o):"")+valider(o)+(lectureSeule()?'':actions(o))+'</div>'}).join("")||'<p class="vide">Rien pour le moment.</p>'+(k==="departements"?'<button class="btn" id="base">Créer Jeunes, Mamans, Papas, Intercession</button>':''))}
 function ouvrir(c){k=c;edit=null;seance=null;corr=null;$("accueil").hidden=true;$("travail").hidden=false;$("titre-rub").textContent=IC[c]+" "+S[c][0]+(lectureSeule()?" (lecture seule)":"");
  f.hidden=!S[c][1]||lectureSeule();f.innerHTML=S[c][1]?def().map(champ).join("")+'<button class="btn">'+(c==="lettre"?"Générer la lettre en PDF":"Enregistrer")+'</button>':"";
  $("pdf").hidden=$("csv").hidden=(c==="lettre"||c==="membres"||c==="rapport"||c==="presences"||c==="suivi"||c==="sauvegarde");
  var p=$("periode");p.hidden=!(c==="finances"||c==="rapport");
  if((c==="finances"||c==="rapport")&&!p.options.length){p.add(new Option("Toute la période",""));p.add(new Option("Ce mois-ci","m"));p.add(new Option("Cette année","a"));
   for(var i=1;i<=12;i++){var d=new Date(new Date().getFullYear(),new Date().getMonth()-i,1);p.add(new Option(d.toLocaleDateString("fr-FR",{month:"long",year:"numeric"}),iso(0).slice(0,0)+d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)))}}
  lister()}
 function route(){var h=location.hash.slice(1);if(OK.indexOf(h)>-1)ouvrir(h);else accueil()}
 $("periode").onchange=lister;$("pdf").onclick=pdfListe;$("retour").onclick=function(){location.hash=""};window.onhashchange=route;
 $("csv").onclick=function(){var l=lire(k,[]);if(!l.length)return;var c=Object.keys(l[0]).filter(function(x){return x!=="photo"});
  var t=[c.join(";")].concat(l.map(function(o){return c.map(function(x){return '"'+String(o[x]==null?"":o[x]).replace(/"/g,'""')+'"'}).join(";")}));
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+t.join("\n")],{type:"text/csv"}));a.download=k+".csv";a.click()};
 f.onsubmit=function(e){e.preventDefault();if(k==="lettre")return lettre();if(lectureSeule())return;
  var l=lire(k,[]),o=l.filter(function(x){return x.id===edit})[0]||{id:String(Date.now())},p=null;
  def().forEach(function(c){if(c[2]==="file"){p=f.elements.fichier.files[0];return}var v=f.elements[c[0]].value.trim();o[c[0]]=c[2]==="number"?Number(v):v});
  if(k==="cultes"){var ops=[];Object.keys(o).forEach(function(q){if(q.indexOf("m_")===0){var v=o[q];delete o[q];if(v>0)ops.push([q.slice(2),v])}});
   o.total=(o.hommes||0)+(o.femmes||0)+(o.jeunes||0)+(o.enfants||0);
   if(!o.total){var pz=lire("presences",[]).filter(function(x){return x.date===o.date&&x.activite===o.activite})[0];if(pz){o.hommes=pz.hommes||0;o.femmes=pz.femmes||0;o.jeunes=pz.jeunes||0;o.enfants=pz.enfants||0;o.total=o.hommes+o.femmes+o.jeunes+o.enfants}}
   if(!o.numero){var mc=0,yc=String(o.date).slice(0,4);l.forEach(function(x){var q=String(x.numero||"").split("-");if(q[1]===yc)mc=Math.max(mc,parseInt(q[2])||0)});o.numero="C-"+yc+"-"+("000"+(mc+1)).slice(-3)}
   if(ops.length&&edit)alert("Montants ignorés : pour corriger une opération, utilisez la tuile Caisse.");
   else if(ops.length&&peutCaisse()){if(cloture(o.date))return alert("Ce mois est clôturé : les montants ne peuvent plus être enregistrés.");
    var FF=lire("finances",[]),an2=new Date().getFullYear(),mx=0,TY={ordinaire:"Offrande ordinaire",operation:"Opération",contribution:"Contribution",dime:"Dîme",don:"Don",entraide:"Entraide",loyer:"Loyer",depense:"Dépense"};
    FF.forEach(function(x){var q=String(x.numero||"").split("-");if(q[1]==String(an2))mx=Math.max(mx,parseInt(q[2])||0)});
    ops.forEach(function(p,i){var dp=p[0]==="depense";FF.push({id:String(Date.now()+i+1),numero:"T-"+an2+"-"+("0000"+(++mx)).slice(-4),type:TY[p[0]],montant:p[1],devise:o.devise||"FC",date:o.date,membre:"Culte "+o.numero,rattache:o.numero,texte:dp?(o.justification||""):"",statut:dp?"À valider":"Enregistrée",auteur:moi.nom})});
    garder("finances",FF)}}
  if(k==="finances"){if(cloture(o.date))return alert("Ce mois est clôturé : aucune opération ne peut y être enregistrée.");
   var mn=0,an=new Date().getFullYear();l.forEach(function(x){var q=String(x.numero||"").split("-");if(q[1]==String(an))mn=Math.max(mn,parseInt(q[2])||0)});
   o.numero="T-"+an+"-"+("0000"+(mn+1)).slice(-4);o.statut=o.type==="Dépense"?"À valider":"Enregistrée";o.auteur=moi.nom;
   if(corr){var ov=l.filter(function(x){return x.id===corr})[0];if(ov){ov.statut="Annulée";ov.motif="Corrigée par "+o.numero;ov.annuleePar=moi.nom;ov.annuleeLe=iso(0);o.remplace=ov.numero}corr=null}}
  if(k==="personnes"&&!o.matricule){var mq=0;l.forEach(function(x){mq=Math.max(mq,parseInt(String(x.matricule||"").replace(/\D/g,""))||0)});o.matricule="BP-"+("0000"+(mq+1)).slice(-4);o.assemblee="Centrale"}
  if(k==="familles"){o.total=(o.hommes||0)+(o.femmes||0)+(o.garcons||0)+(o.filles||0);o.assemblee=o.assemblee||"Centrale";
   if(!o.numero){var mx=0;l.forEach(function(x){mx=Math.max(mx,parseInt(String(x.numero||"").replace(/\D/g,""))||0)});o.numero="F-"+("00"+(mx+1)).slice(-3)}}
  if(o.lien&&!web(o.lien))return alert("Le lien doit commencer par https://");
  function fin(){if(l.indexOf(o)<0)l.push(o);garder(k,l);if(k==="personnes")majVerif(o);edit=null;f.reset();lister()}
  if(p)reduire(p,600,false,function(u){o.photo=u;fin()});else fin()};
 $("liste").onchange=async function(e){var id=e.target.dataset.r;if(!id)return;
  if(id===u.uid){alert("Vous ne pouvez pas modifier votre propre rôle.");return membres()}
  try{if(e.target.value)await setDoc(doc(db,"admins",id),{role:e.target.value,nom:e.target.dataset.n});else await deleteDoc(doc(db,"admins",id));alert("Rôle enregistré.")}catch(x){oups(x)}
  await charger(["admins"]);membres()};
 $("liste").onclick=function(e){var pm=e.target.dataset.p;
  if((k==="presences"||k==="suivi")&&actionPresence(e.target))return;
  if(e.target.dataset.a||e.target.dataset.rp||e.target.dataset.rs)return actionRapport(e.target);
  if(e.target.dataset.c)return carte(e.target.dataset.c);
  if(e.target.dataset.d){var nv=!delegue(),dl=[{id:"caisse",actif:nv,par:moi.nom,date:iso(0)}];setDoc(doc(db,"delegations","caisse"),{actif:nv,par:moi.nom,date:iso(0)}).then(function(){cache.delegations=dl;trace("Délégation de la caisse",nv?"activée":"retirée");lister()},oups);return}
  if(pm!==undefined){if(!pm)return alert("E-mail inconnu : ce membre doit d'abord se reconnecter.");sendPasswordResetEmail(auth,pm).then(function(){alert("Lien envoyé à "+pm)},function(x){alert(msg(x))});return}
  if(e.target.id==="base"){garder("departements",["Jeunes","Mamans","Papas","Intercession"].map(function(n,i){return{id:"d"+(i+1),nom:n,description:"",responsable:"",membres:""}}));lister();return}
  var s=e.target.dataset.s,m=e.target.dataset.m,l=lire(k,[]),dv=e.target.dataset,fx=function(i){return l.filter(function(x){return x.id===i})[0]};
  if(dv.bk){sauvegarder();return}
  if(dv.pc){pdfCulte(dv.pc);return}
  if(dv.rc){var nr=recalcFamilles();alert(nr?nr+" famille(s) mise(s) à jour d'après les fiches des membres.":"Aucune famille n'a encore de membre rattaché dans les fiches.");lister();return}
  if(dv.st){var pa=dv.st.split("|");if(pa[1]===u.uid)return alert("Vous ne pouvez pas modifier votre propre compte.");setDoc(doc(db,"utilisateurs",pa[1]),{statut:pa[0]},{merge:true}).then(function(){(cache.utilisateurs||[]).forEach(function(x){if(x.id===pa[1])x.statut=pa[0]});trace("Compte "+pa[0],pa[1]);membres()},oups);return}
  if(dv.cl){var mc=dv.cl,tx=totaux(filtre(lire("finances",[]),mc));if(!confirm("Clôturer "+mc+" ? Plus aucune opération ne pourra y être ajoutée ni modifiée."))return;setDoc(doc(db,"clotures",mc),{mois:mc,par:moi.nom,date:iso(0),soldes:JSON.stringify(tx.s)}).then(function(){cache.clotures=lire("clotures",[]).concat([{id:mc,mois:mc}]);trace("Clôture du mois",mc);lister()},oups);return}
  if(dv.v){var ov=fx(dv.v);ov.statut="Validée";ov.validePar=moi.nom;ov.valideLe=iso(0);garder(k,l);lister();return}
  if(dv.n){var on=fx(dv.n);if(cloture(on.date))return alert("Ce mois est clôturé.");var mt=prompt("Motif de l'annulation (obligatoire) :");if(!mt)return;on.statut="Annulée";on.motif=mt;on.annuleePar=moi.nom;on.annuleeLe=iso(0);garder(k,l);lister();return}
  if(dv.k){var oc=fx(dv.k);if(cloture(oc.date))return alert("Ce mois est clôturé.");corr=oc.id;def().forEach(function(c){if(f.elements[c[0]])f.elements[c[0]].value=oc[c[0]]==null?"":oc[c[0]]});f.scrollIntoView();return}
  if(dv.ar){if(!confirm("Archiver cette fiche ? Elle n'est pas supprimée."))return;fx(dv.ar).statut="Archivé";garder(k,l);if(k==="personnes")majVerif(fx(dv.ar));lister();return}
  if(s&&confirm("Supprimer ?")){garder(k,l.filter(function(x){return x.id!==s}));lister()}
  if(m){var o=l.filter(function(x){return x.id===m})[0];edit=m;def().forEach(function(c){if(f.elements[c[0]])f.elements[c[0]].value=o[c[0]]==null?"":o[c[0]]});f.scrollIntoView()}};
 route();
}
})();
