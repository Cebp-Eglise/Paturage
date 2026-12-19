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
async function charger(noms){await Promise.all(noms.map(async function(n){try{var sn=await getDocs(n==="journal"?query(collection(db,n),orderBy("date","desc"),limit(300)):n==="rapports"&&moi.role!=="admin"?query(collection(db,n),moi.role==="pasteur"?where("type","in",["activite","finance"]):where("type","==","finance")):collection(db,n));cache[n]=sn.docs.map(function(d){var o=d.data();o.id=d.id;return o})}catch(e){cache[n]=[];console.error(n,e)}}))}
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
    try{await setDoc(doc(db,"utilisateurs",c.user.uid),{nom:nom,photo:ph,email:m,creeLe:serverTimestamp()})}catch(x){console.error("Profil non enregistré (règles Firestore ?)",x)}
   }else await signInWithEmailAndPassword(auth,m,$("mdp").value);
   try{var cu=auth.currentUser;await setDoc(doc(db,"journal",Date.now()+"-"+cu.uid.slice(0,4)),{date:new Date().toISOString(),uid:cu.uid,nom:cu.displayName||m,role:"",action:creation?"Création de compte":"Connexion",detail:m})}catch(x){}
   location.replace("index.html");
  }catch(err){dire(f,msg(err));b.disabled=false}};
 return;
}
var u=auth.currentUser;
if(!u){location.replace("connexion.html");return}
var prof={},adm=false;
try{var sn=await getDoc(doc(db,"utilisateurs",u.uid));if(sn.exists())prof=sn.data()}catch(e){console.error(e)}
var role="";try{var ds=await getDoc(doc(db,"admins",u.uid));if(ds.exists())role=ds.data().role||""}catch(e){}
if(!prof.email)setDoc(doc(db,"utilisateurs",u.uid),{nom:prof.nom||u.displayName||u.email,photo:prof.photo||"",email:u.email,creeLe:prof.creeLe||serverTimestamp()},{merge:true}).catch(function(){});
mail=u.email;moi={nom:prof.nom||u.displayName||u.email,photo:prof.photo||"",role:role};
await charger({"index.html":["annonces","evenements","predications"],"cultes.html":["evenements"],"predications.html":["predications"],"departements.html":["departements"]}[ici]||[]);

/* ----- En-tête avec profil ----- */
var pages=[["index.html","Accueil"],["apropos.html","À propos"],["cultes.html","Cultes"],["predications.html","Prédications"],["departements.html","Départements"],["contact.html","Contact"]];
var avatar=moi.photo?'<img src="'+esc(moi.photo)+'" alt="">':'<i>'+esc(moi.nom.split(/\s+/).map(function(x){return x[0]||""}).join("").slice(0,2).toUpperCase())+'</i>';
var h=$("entete");h.className="entete";
h.innerHTML='<div class="conteneur"><a href="index.html" class="marque"><img src="logo.png" alt=""><span>Cité Évangélique<br>Le Bon Pâturage</span></a><nav class="menu" id="menu">'+pages.map(function(p){return '<a href="'+p[0]+'"'+(p[0]===ici?' class="actif"':'')+'>'+p[1]+'</a>'}).join("")+
 '</nav><details class="profil"><summary>'+avatar+'<span>'+esc(moi.nom)+'</span></summary><div><b>'+esc(moi.nom)+'</b><small>'+esc(mail)+'</small><label>Changer ma photo<input type="file" id="maphoto" accept="image/*" hidden></label>'+(moi.role?'<a href="admin.html">Espace de gestion</a>':'')+'<button id="sortir">Déconnexion</button></div></details><button class="burger" id="burger" aria-label="Menu">☰</button></div>';
$("burger").onclick=function(){$("menu").classList.toggle("ouvert")};
$("sortir").onclick=function(){signOut(auth).then(function(){location.href="connexion.html"})};
$("maphoto").onchange=function(){reduire(this.files[0],128,true,function(p){setDoc(doc(db,"utilisateurs",u.uid),{nom:moi.nom,photo:p,email:mail,creeLe:serverTimestamp()},{merge:true}).then(function(){location.reload()},function(){alert("Photo non enregistrée (vérifiez les règles Firestore).")})})};
var pied=$("pied");pied.className="pied";
pied.innerHTML='<b>CITÉ ÉVANGÉLIQUE LE BON PÂTURAGE – AGRÉABLE ASILE</b><br>Compassion · Amour · Enseignement<br>Mardi et jeudi 16h · Vendredi 22h · Dimanche 08h<br>Bloc Kasavubu 1, avenue Kafaya · +243 974 105 575 · +243 993 308 371<br>© '+new Date().getFullYear()+' · Site réalisé par Singandu Academia';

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
 zdep.innerHTML=D.map(function(d){var n=(d.membres||"").split("\n").filter(function(x){return x.trim()}).length;return '<div class="carte"><h3>'+esc(d.nom)+'</h3>'+(d.responsable?'<p><b>Responsable :</b> '+esc(d.responsable)+'</p>':'')+(d.description?'<p>'+esc(d.description)+'</p>':'')+(n?'<p class="date">'+n+' membre'+(n>1?'s':'')+'</p>':'')+'</div>'}).join("")}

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
  personnes:["Membres de l'église (fiches)",[["nom","Nom","text"],["postnom","Postnom","text",0,1],["prenom","Prénom","text"],["sexe","Sexe","select",["Masculin","Féminin"]],["naissance","Naissance (date)","date",0,1],["telephone","Téléphone","text",0,1],["famille","Famille","select",function(){return ["—"].concat(lire("familles",[]).map(function(f){return f.numero+" · "+f.nom}))}],["departement","Département","select",function(){return ["—"].concat(lire("departements",[]).map(function(d){return d.nom}))}],["fonction","Fonction ou service","text",0,1],["statut","Statut","select",["Actif","Nouveau","Transféré","Archivé"]],["dateIntegration","Intégration (date)","date",0,1],["fichier","Photo","file",0,1]]],
  documents:["Documents",[["titre","Titre","text"],["categorie","Catégorie","select",["Procès-verbal","Rapport","Programme","Autre"]],["date","Date","date"],["lien","Lien du document (Drive, PDF…)","url"]]],
  materiel:["Matériel et instruments",[["titre","Nom du bien","text"],["categorie","Catégorie","select",["Instrument de musique","Sonorisation","Mobilier","Autre"]],["quantite","Quantité","number"],["etat","État","select",["Bon","À réparer","Hors service"]],["date","Date d'acquisition","date",0,1],["texte","Remarques","area",0,1]]],
  finances:["Caisse et offrandes",[["type","Type","select",["Offrande","Dîme","Cotisation","Contribution","Don","Dépense"]],["membre","Membre, donateur ou bénéficiaire","text",0,1],["montant","Montant","number"],["devise","Devise","select",["FC","USD"]],["date","Date","date"],["texte","Note","area",0,1]]],
  familles:["Familles et membres",[["numero","N° de famille (automatique si vide)","text",0,1],["nom","Nom de la famille","text"],["chef","Chef de famille (nom et prénoms)","text"],["epouse","Épouse","text",0,1],["quartier","Quartier ou commune","text"],["adresse","Adresse","text",0,1],["telephone","Téléphone","text",0,1],["hommes","Hommes","number",0,1],["femmes","Femmes","number",0,1],["garcons","Garçons","number",0,1],["filles","Filles","number",0,1],["dateEntree","Date d'entrée dans l'église","date",0,1],["statut","Statut","select",["Actif","Nouveau","Transféré","Décédé"]],["texte","Observations","area",0,1]]],
  visiteurs:["Visiteurs à accueillir"],messages:["Messages et prières"],membres:["Comptes et rôles"],journal:["Journal d'activités"],
  rapport:["Rapport et synthèse"],
  lettre:["Lettre officielle (PDF)",[["destinataire","Destinataire","text"],["objet","Objet","text"],["texte","Texte de la lettre","area"],["signataire","Signataire (nom et fonction)","text"]]]
 };
 var IC={annonces:"📣",evenements:"📅",predications:"🎙️",departements:"👥",documents:"📄",materiel:"🎸",finances:"💰",visiteurs:"🙋",messages:"✉️",membres:"🔑",lettre:"📝",rapport:"📊",familles:"👨‍👩‍👧",personnes:"🪪",journal:"🧾"};
 var PERM={pasteur:["annonces","evenements","predications","departements","documents","visiteurs","messages","familles","personnes","finances","rapport","lettre"],tresorier:["finances","rapport","lettre"],secretaire:["familles","personnes","lettre"]};
 var OK=Object.keys(S).filter(function(c){return moi.role==="admin"?true:PERM[moi.role].indexOf(c)>-1});
 var lst=OK.filter(function(c){return c!=="lettre"&&c!=="membres"&&c!=="rapport"}).concat(["rapports"],moi.role==="admin"?["utilisateurs","admins"]:[],OK.indexOf("finances")>-1?["delegations"]:[],OK.indexOf("personnes")>-1?["familles","departements"]:[]);
 await charger(lst.filter(function(x,i){return lst.indexOf(x)===i}));
 $("etat").hidden=true;$("zone").hidden=false;
 var k="",edit=null,f=$("f"),HS={fillColor:[20,13,8],textColor:[232,197,71]};
 var dateDe=function(o){return o.date||o.dateVisite||(/^\d{10,}$/.test(o.id)?new Date(+o.id).toISOString().slice(0,10):"")},delegue=function(){var d=lire("delegations",[]).filter(function(x){return x.id==="caisse"})[0];return !!(d&&d.actif)},lectureSeule=function(){return k==="finances"&&moi.role==="pasteur"&&!delegue()},def=function(){return S[k][1]},nb=function(x){return Number(x||0).toLocaleString("fr-FR").replace(/[\u202f\u00a0]/g," ")};
 var tri=function(l){return l.sort(function(a,b){return String(b.date||"").localeCompare(String(a.date||""))})};
 var filtre=function(l,p){var m=p==="m"?iso(0).slice(0,7):p==="a"?iso(0).slice(0,4):p;return m?l.filter(function(o){return String(dateDe(o)).indexOf(m)===0}):l};
 function totaux(l){var t={},s={};l.forEach(function(o){var d=o.devise,q=o.type==="Dépense"?-1:1,m=Number(o.montant)||0;t[o.type+" · "+d]=(t[o.type+" · "+d]||0)+m;s[d]=(s[d]||0)+q*m});return{t:t,s:s}}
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
 async function carte(id){var o=lire("personnes",[]).filter(function(x){return x.id===id})[0];if(!o)return;
  try{if(!window.jspdf){await script("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");await script("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js")}if(!window.QRious)await script("https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js")}catch(e){return alert("Impossible de charger l'outil PDF (connexion internet ?).")}
  var d=new window.jspdf.jsPDF({unit:"mm",format:[85.6,54],orientation:"landscape"});
  function fond(){d.setFillColor(20,13,8);d.rect(0,0,85.6,54,"F");
   try{d.setGState(new d.GState({opacity:.13}));d.setDrawColor(232,197,71);d.setLineWidth(.2);for(var i=-54;i<86;i+=3)d.line(i,54,i+54,0);d.setGState(new d.GState({opacity:1}))}catch(e){}
   d.setDrawColor(232,197,71);d.setLineWidth(.6);d.roundedRect(1.5,1.5,82.6,51,3,3,"S");d.setLineWidth(.2);d.roundedRect(2.6,2.6,80.4,48.8,2.2,2.2,"S")}
  fond();var lg=await imgData("logo.png");if(lg)d.addImage(lg,"PNG",6,5,11,11);
  d.setTextColor(232,197,71);d.setFont("helvetica","bold");d.setFontSize(7.2);d.text("CITÉ ÉVANGÉLIQUE LE BON PÂTURAGE",19,9.5);d.setFont("helvetica","normal");d.setFontSize(5.6);d.text("Agréable Asile · Compassion · Amour · Enseignement",19,13);
  d.setTextColor(255,255,255);d.setFont("helvetica","bold");d.setFontSize(10);d.text(d.splitTextToSize([o.prenom,o.nom,o.postnom].filter(Boolean).join(" "),44),8,27);
  d.setFont("helvetica","normal");d.setFontSize(7);d.setTextColor(232,197,71);d.text("Matricule : "+o.matricule,8,38);d.setTextColor(255,255,255);
  if(o.departement&&o.departement!=="—")d.text("Département : "+o.departement,8,42.5);if(o.fonction)d.text(o.fonction,8,46.5);
  var ph=o.photo?await rond(o.photo):null;
  if(ph)d.addImage(ph,"PNG",56,16,26,26);else{d.setFillColor(59,43,30);d.circle(69,29,13,"F");d.setTextColor(232,197,71);d.setFontSize(16);d.text(((o.prenom||"")[0]||"")+((o.nom||"")[0]||""),69,31,{align:"center"})}
  d.setDrawColor(232,197,71);d.setLineWidth(.9);d.circle(69,29,13.4,"S");
  d.addPage([85.6,54],"landscape");fond();
  var qr=new window.QRious({value:o.matricule,size:240,level:"M"}).toDataURL();
  d.setFillColor(255,255,255);d.roundedRect(29.8,6,26,26,2,2,"F");d.addImage(qr,"PNG",31,7.2,23.6,23.6);
  d.setTextColor(232,197,71);d.setFont("helvetica","bold");d.setFontSize(8);d.text(o.matricule,42.8,37,{align:"center"});
  d.setFont("helvetica","normal");d.setFontSize(5.4);d.setTextColor(255,255,255);d.text(["Carte personnelle de la Cité Évangélique Le Bon Pâturage.","En cas de perte, merci de la rapporter : Bloc Kasavubu 1, avenue Kafaya","Tél. +243 974 105 575 · Émise le "+new Date().toLocaleDateString("fr-FR")],42.8,42,{align:"center"});
  d.save("carte-"+o.matricule+".pdf");trace("Carte imprimée",o.matricule)}
 function somme(l,c){return l.reduce(function(a,o){return a+(Number(o[c])||0)},0)}
 function denombrement(l){var q={};l.forEach(function(o){var z=o.quartier||"Non précisé";q[z]=(q[z]||0)+1});
  return '<div class="carte bilan"><h3>Dénombrement général</h3><p><b>'+l.length+'</b> famille(s) · <b>'+somme(l,"total")+'</b> personne(s)</p><p>Hommes : <b>'+somme(l,"hommes")+'</b> · Femmes : <b>'+somme(l,"femmes")+'</b> · Garçons : <b>'+somme(l,"garcons")+'</b> · Filles : <b>'+somme(l,"filles")+'</b></p><p class="date">Par quartier : '+Object.keys(q).map(function(z){return esc(z)+" ("+q[z]+")"}).join(", ")+'</p></div>'}
 async function pdfFamilles(){var l=lire("familles",[]).sort(function(a,b){return String(a.numero).localeCompare(String(b.numero))}),d=await nouveauPdf("FICHE DE FAMILLE · DÉNOMBREMENT");
  d.autoTable({startY:62,head:[["N°","Famille / chef","Adresse","Tél.","H","F","G","Fi","Tot.","Observations"]],body:l.map(function(o){return[o.numero||"",(o.nom||"")+" – "+(o.chef||"")+(o.epouse?" et "+o.epouse:""),(o.quartier||"")+(o.adresse?" · "+o.adresse:""),o.telephone||"",o.hommes||0,o.femmes||0,o.garcons||0,o.filles||0,o.total||0,o.texte||""]}),headStyles:HS,styles:{fontSize:8},margin:{bottom:20,left:10,right:10}});
  d.autoTable({startY:d.lastAutoTable.finalY+10,head:[["Récapitulatif général","Total"]],body:[["Nombre de familles",l.length],["Hommes",somme(l,"hommes")],["Femmes",somme(l,"femmes")],["Garçons",somme(l,"garcons")],["Filles",somme(l,"filles")],["Total des personnes",somme(l,"total")]],headStyles:HS,styles:{fontSize:10},tableWidth:100,margin:{bottom:20,left:10}});
  var y=d.lastAutoTable.finalY+16;if(y>250){d.addPage();y=40}
  d.setFontSize(10);d.text("Responsable : "+moi.nom,15,y);d.text("Mise à jour : "+new Date().toLocaleDateString("fr-FR"),15,y+7);d.text("Le Pasteur",150,y);d.line(140,y+22,190,y+22);
  pied(d);d.save("fiche-familles.pdf")}
 function kpis(){var c=[],F=lire("finances",[]),fam=lire("familles",[]),bil=function(x){return Object.keys(x).map(function(d){return nb(x[d])+" "+d}).join(" · ")||"0"};
  if(OK.indexOf("finances")>-1)c.push(["En caisse",bil(totaux(F).s),"solde total"],["Ce mois-ci",bil(totaux(filtre(F,"m")).s),"entrées moins dépenses"],["Cette année",bil(totaux(filtre(F,"a")).s),"bilan annuel"]);
  if(OK.indexOf("familles")>-1)c.push(["Familles",String(fam.length),"enregistrées"],["Personnes",String(somme(fam,"total")),"recensées"]);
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
  if(OK.indexOf("familles")>-1){var fa=lire("familles",[]);ph.push("L'église compte "+fa.length+" famille(s), soit "+somme(fa,"total")+" personne(s) : "+somme(fa,"hommes")+" homme(s), "+somme(fa,"femmes")+" femme(s), "+somme(fa,"garcons")+" garçon(s) et "+somme(fa,"filles")+" fille(s).");tb.push(["Familles",String(fa.length)],["Personnes recensées",String(somme(fa,"total"))])}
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
 function tuile(c){var n=S[c][1]&&c!=="lettre"||c==="visiteurs"||c==="messages"?lire(c,[]).length+" enregistré(s)":c==="membres"?"Gérer les accès":c==="rapport"?"Synthèse et export":"Rédiger";
  return '<a class="tuile" href="#'+c+'"><span>'+IC[c]+'</span><b>'+S[c][0]+'</b><small>'+n+'</small></a>'}
 function accueil(){k="";$("travail").hidden=true;$("accueil").hidden=false;
  var fin=OK.indexOf("finances")>-1;
  $("accueil").innerHTML='<div class="salut"><h2>Bonjour '+esc(moi.nom.split(" ")[0])+'</h2><span class="badge-role">'+ROLES[moi.role]+'</span></div>'+kpis()+'<div class="tuiles">'+OK.map(tuile).join("")+'</div>'}
 function champ(c){var r=c[4]?"":" required",n=c[0],t=c[2],h;
  h=t==="area"?'<textarea name="'+n+'"'+r+'></textarea>':t==="select"?'<select name="'+n+'">'+(typeof c[3]==="function"?c[3]():c[3]).map(function(o){return '<option>'+esc(o)+'</option>'}).join("")+'</select>':t==="file"?'<input name="fichier" type="file" accept="image/*">':'<input name="'+n+'" type="'+t+'"'+(t==="number"?' step="any" min="0"':'')+r+'>';
  return '<label>'+c[1]+h+'</label>'}
 function membres(){var us=lire("utilisateurs",[]),ad=lire("admins",[]);
  $("liste").innerHTML=us.map(function(x){var r=(ad.filter(function(a){return a.id===x.id})[0]||{}).role||"";
   return '<div class="carte" style="overflow-wrap:anywhere"><h3>'+esc(x.nom)+'</h3><p>'+esc(x.email||"e-mail inconnu")+'</p><select data-r="'+esc(x.id)+'" data-n="'+esc(x.nom)+'">'+[["","Membre simple"],["pasteur","Pasteur"],["tresorier","Trésorier"],["secretaire","Secrétaire"],["admin","Administrateur"]].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===r?' selected':'')+'>'+o[1]+'</option>'}).join("")+'</select> <button class="lien" data-p="'+esc(x.email||"")+'">Lien de mot de passe</button></div>'}).join("")||'<p class="vide">Aucun membre.</p>'}
 function lister(){if(k==="membres")return membres();if(k==="rapport")return vueRapport();if(k==="lettre"){$("liste").innerHTML="";return}
  var tous=lire(k,[]),l=tri(k==="finances"?filtre(tous,$("periode").value):tous);
  $("liste").innerHTML=(k==="finances"&&l.length?bilan(l,$("periode").selectedOptions[0].text):"")+(k==="finances"&&(moi.role==="admin"||moi.role==="tresorier")?'<div class="carte" style="grid-column:1/-1"><b>Délégation de la caisse :</b> '+(delegue()?"le pasteur peut saisir et modifier les opérations.":"le pasteur consulte seulement (lecture seule).")+' <button class="lien" data-d="1">'+(delegue()?"Retirer la délégation":"Déléguer au pasteur")+'</button><br><small>L\'administrateur a toujours accès à la caisse.</small></div>':"")+(k==="familles"&&l.length?denombrement(l):"")+(l.map(function(o){
   var lignes=S[k][1]?def().map(function(c){return c[2]==="file"||o[c[0]]==null||o[c[0]]===""?"":'<p><b>'+esc(c[1].split(" ")[0])+' :</b> '+esc(o[c[0]])+'</p>'}).join(""):Object.keys(o).filter(function(c){return c!=="id"}).map(function(c){return '<p><b>'+esc(c)+' :</b> '+esc(o[c])+'</p>'}).join("");
   return '<div class="carte" style="overflow-wrap:anywhere">'+(o.photo?'<img src="'+esc(o.photo)+'" alt="">':'')+lignes+(k==="personnes"?'<p><b>Matricule :</b> '+esc(o.matricule)+'</p>':"")+(k==="departements"?membresDe(o.nom):"")+(k==="familles"?'<p><b>Total :</b> '+(o.total||0)+' personne(s)</p>':"")+(lectureSeule()?'':(k==="personnes"?'<button class="lien" data-c="'+o.id+'">Carte PDF</button>':'')+(S[k][1]?'<button class="lien" data-m="'+o.id+'">Modifier</button>':'')+'<button class="lien" data-s="'+o.id+'">Supprimer</button>')+'</div>'}).join("")||'<p class="vide">Rien pour le moment.</p>'+(k==="departements"?'<button class="btn" id="base">Créer Jeunes, Mamans, Papas, Intercession</button>':''))}
 function ouvrir(c){k=c;edit=null;$("accueil").hidden=true;$("travail").hidden=false;$("titre-rub").textContent=IC[c]+" "+S[c][0]+(lectureSeule()?" (lecture seule)":"");
  f.hidden=!S[c][1]||lectureSeule();f.innerHTML=S[c][1]?def().map(champ).join("")+'<button class="btn">'+(c==="lettre"?"Générer la lettre en PDF":"Enregistrer")+'</button>':"";
  $("pdf").hidden=$("csv").hidden=(c==="lettre"||c==="membres"||c==="rapport");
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
  if(k==="personnes"&&!o.matricule){var mq=0;l.forEach(function(x){mq=Math.max(mq,parseInt(String(x.matricule||"").replace(/\D/g,""))||0)});o.matricule="BP-"+("0000"+(mq+1)).slice(-4);o.assemblee="Centrale"}
  if(k==="familles"){o.total=(o.hommes||0)+(o.femmes||0)+(o.garcons||0)+(o.filles||0);o.assemblee=o.assemblee||"Centrale";
   if(!o.numero){var mx=0;l.forEach(function(x){mx=Math.max(mx,parseInt(String(x.numero||"").replace(/\D/g,""))||0)});o.numero="F-"+("00"+(mx+1)).slice(-3)}}
  if(o.lien&&!web(o.lien))return alert("Le lien doit commencer par https://");
  function fin(){if(l.indexOf(o)<0)l.push(o);garder(k,l);edit=null;f.reset();lister()}
  if(p)reduire(p,600,false,function(u){o.photo=u;fin()});else fin()};
 $("liste").onchange=async function(e){var id=e.target.dataset.r;if(!id)return;
  if(id===u.uid){alert("Vous ne pouvez pas modifier votre propre rôle.");return membres()}
  try{if(e.target.value)await setDoc(doc(db,"admins",id),{role:e.target.value,nom:e.target.dataset.n});else await deleteDoc(doc(db,"admins",id));alert("Rôle enregistré.")}catch(x){oups(x)}
  await charger(["admins"]);membres()};
 $("liste").onclick=function(e){var pm=e.target.dataset.p;
  if(e.target.dataset.a||e.target.dataset.rp||e.target.dataset.rs)return actionRapport(e.target);
  if(e.target.dataset.c)return carte(e.target.dataset.c);
  if(e.target.dataset.d){var nv=!delegue(),dl=[{id:"caisse",actif:nv,par:moi.nom,date:iso(0)}];setDoc(doc(db,"delegations","caisse"),{actif:nv,par:moi.nom,date:iso(0)}).then(function(){cache.delegations=dl;trace("Délégation de la caisse",nv?"activée":"retirée");lister()},oups);return}
  if(pm!==undefined){if(!pm)return alert("E-mail inconnu : ce membre doit d'abord se reconnecter.");sendPasswordResetEmail(auth,pm).then(function(){alert("Lien envoyé à "+pm)},function(x){alert(msg(x))});return}
  if(e.target.id==="base"){garder("departements",["Jeunes","Mamans","Papas","Intercession"].map(function(n,i){return{id:"d"+(i+1),nom:n,description:"",responsable:"",membres:""}}));lister();return}
  var s=e.target.dataset.s,m=e.target.dataset.m,l=lire(k,[]);
  if(s&&confirm("Supprimer ?")){garder(k,l.filter(function(x){return x.id!==s}));lister()}
  if(m){var o=l.filter(function(x){return x.id===m})[0];edit=m;def().forEach(function(c){if(f.elements[c[0]])f.elements[c[0]].value=o[c[0]]==null?"":o[c[0]]});f.scrollIntoView()}};
 route();
}
})();
