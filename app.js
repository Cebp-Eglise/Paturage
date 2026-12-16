// Comptes : Firebase Authentication + profil Firestore. Contenus (annonces, prédications…) : encore dans ce navigateur (étape suivante).
import { auth, db, configOK } from "./firebase.js";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendPasswordResetEmail, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, getDocs, deleteDoc, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
(async function(){
var $=function(i){return document.getElementById(i)};
var esc=function(t){return String(t==null?"":t).replace(/[&<>"']/g,function(c){return "&#"+c.charCodeAt(0)+";"})};
var cache={};
function lire(k,d){return cache[k]?JSON.parse(JSON.stringify(cache[k])):d}
var oups=function(x){console.error(x);alert("Enregistrement refusé : vérifiez vos droits et les règles Firestore.")};
async function charger(noms){await Promise.all(noms.map(async function(n){try{var sn=await getDocs(collection(db,n));cache[n]=sn.docs.map(function(d){var o=d.data();o.id=d.id;return o})}catch(e){cache[n]=[];console.error(n,e)}}))}
function garder(k,l){var av=cache[k]||[],ids={};
 l.forEach(function(o){ids[o.id]=1;var a=av.filter(function(x){return x.id===o.id})[0];if(!a||JSON.stringify(a)!==JSON.stringify(o)){var c=Object.assign({},o);delete c.id;setDoc(doc(db,k,String(o.id)),c).catch(oups)}});
 av.forEach(function(o){if(!ids[o.id])deleteDoc(doc(db,k,String(o.id))).catch(oups)});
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
 '</nav><details class="profil"><summary>'+avatar+'<span>'+esc(moi.nom)+'</span></summary><div><b>'+esc(moi.nom)+'</b><small>'+esc(mail)+'</small><label>Changer ma photo<input type="file" id="maphoto" accept="image/*" hidden></label>'+(moi.role?'<a href="admin.html">Administration</a>':'')+'<button id="sortir">Déconnexion</button></div></details><button class="burger" id="burger" aria-label="Menu">☰</button></div>';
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
if(zg){var g=lire("galerie",[]);zg.innerHTML=g.length?g.map(function(p){return '<figure><img src="'+esc(p.photo)+'" alt="'+esc(p.titre)+'"><figcaption>'+esc(p.titre)+'</figcaption></figure>'}).join(""):'<p class="vide">Aucune photo. Ajoutez-en dans Administration, rubrique Galerie.</p>'}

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

/* ----- Administration ----- */
if($("choix")){
 if(!moi.role){location.replace("index.html");return}
 $("etat").hidden=true;$("zone").hidden=false;
 // [nom, libellé, type, options (liste déroulante), 1 = facultatif]
 var S={
  annonces:["Annonces et présentations",[["categorie","Type","select",["Annonce","Visiteurs","Présentation d'enfant","Mariage","Autre"]],["titre","Titre","text"],["date","Date","date"],["texte","Texte","area"],["fichier","Photo (facultative)","file",0,1]]],
  departements:["Départements",[["nom","Nom du département","text"],["responsable","Responsable","text",0,1],["description","Description","area",0,1],["membres","Membres (un nom par ligne)","area",0,1]]],
  evenements:["Événements",[["titre","Titre","text"],["date","Date","date"],["texte","Description","area"]]],
  predications:["Prédications",[["titre","Titre","text"],["predicateur","Prédicateur","text",0,1],["date","Date","date"],["lien","Lien YouTube, Facebook, WhatsApp ou fichier audio .mp3","url"],["texte","Résumé","area",0,1]]],
  documents:["Documents",[["titre","Titre","text"],["categorie","Catégorie","select",["Procès-verbal","Rapport","Programme","Autre"]],["date","Date","date"],["lien","Lien du document (Drive, PDF…)","url"]]],
  materiel:["Matériel et instruments",[["titre","Nom du bien","text"],["categorie","Catégorie","select",["Instrument de musique","Sonorisation","Mobilier","Autre"]],["quantite","Quantité","number"],["etat","État","select",["Bon","À réparer","Hors service"]],["date","Date d'acquisition","date",0,1],["texte","Remarques","area",0,1]]],
  finances:["Caisse : cotisations, dons, dépenses",[["type","Type","select",["Cotisation","Contribution","Don","Dépense"]],["membre","Membre, donateur ou bénéficiaire","text"],["montant","Montant","number"],["devise","Devise","select",["FC","USD"]],["date","Date","date"],["texte","Note","area",0,1]]],
  messages:["Messages et prières"],visiteurs:["Visiteurs"],membres:["Membres et accès"]
 },k="",edit=null,f=$("f");
 var def=function(){return S[k][1]};
 function champ(c){var r=c[4]?"":" required",n=c[0],t=c[2],h;
  h=t==="area"?'<textarea name="'+n+'"'+r+'></textarea>':t==="select"?'<select name="'+n+'">'+c[3].map(function(o){return '<option>'+o+'</option>'}).join("")+'</select>':t==="file"?'<input name="fichier" type="file" accept="image/*">':'<input name="'+n+'" type="'+t+'"'+(t==="number"?' step="any" min="0"':'')+r+'>';
  return '<label>'+c[1]+h+'</label>'}
 function bilan(l){var t={},s={};l.forEach(function(o){var d=o.devise,q=o.type==="Dépense"?-1:1;t[o.type+" · "+d]=(t[o.type+" · "+d]||0)+o.montant;s[d]=(s[d]||0)+q*o.montant});
  var n=function(x){return x.toLocaleString("fr-FR")};
  return '<div class="carte bilan"><h3>Bilan de la caisse</h3>'+Object.keys(t).map(function(c){return '<p>'+esc(c)+' : <b>'+n(t[c])+'</b></p>'}).join("")+Object.keys(s).map(function(d){return '<p class="solde">Solde '+esc(d)+' : <b>'+n(s[d])+'</b></p>'}).join("")+'</div>'}
 function membres(){var us=lire("utilisateurs",[]),ad=lire("admins",[]);
  $("liste").innerHTML=us.map(function(x){var r=(ad.filter(function(a){return a.id===x.id})[0]||{}).role||"";
   return '<div class="carte" style="overflow-wrap:anywhere"><h3>'+esc(x.nom)+'</h3><p>'+esc(x.email||"e-mail inconnu")+'</p><select data-r="'+esc(x.id)+'" data-n="'+esc(x.nom)+'">'+[["","Membre simple"],["communication","Communication"],["caissier","Caissier"],["admin","Administrateur"]].map(function(o){return '<option value="'+o[0]+'"'+(o[0]===r?' selected':'')+'>'+o[1]+'</option>'}).join("")+'</select> <button class="lien" data-p="'+esc(x.email||"")+'">Lien de mot de passe</button></div>'}).join("")||'<p class="vide">Aucun membre.</p>'}
 function lister(){if(k==="membres")return membres();var l=lire(k,[]).sort(function(a,b){return String(b.date||"").localeCompare(String(a.date||""))});
  $("liste").innerHTML=(k==="finances"&&l.length?bilan(l):"")+(l.map(function(o){
   var lignes=S[k][1]?def().map(function(c){return c[2]==="file"||o[c[0]]==null||o[c[0]]===""?"":'<p><b>'+esc(c[1].split(" ")[0])+' :</b> '+esc(o[c[0]])+'</p>'}).join(""):Object.keys(o).filter(function(c){return c!=="id"}).map(function(c){return '<p><b>'+esc(c)+' :</b> '+esc(o[c])+'</p>'}).join("");
   return '<div class="carte" style="overflow-wrap:anywhere">'+(o.photo?'<img src="'+esc(o.photo)+'" alt="">':'')+lignes+(S[k][1]?'<button class="lien" data-m="'+o.id+'">Modifier</button>':'')+'<button class="lien" data-s="'+o.id+'">Supprimer</button></div>'}).join("")||'<p class="vide">Rien pour le moment.</p>'+(k==="departements"?'<button class="btn" id="base">Créer Jeunes, Mamans, Papas, Intercession</button>':''))}
 function changer(){k=$("choix").value;edit=null;f.hidden=!S[k][1];f.innerHTML=S[k][1]?def().map(champ).join("")+'<button class="btn">Enregistrer</button>':"";lister()}
 var PERM={communication:["annonces","evenements","predications","departements","documents","messages"],caissier:["finances"]};
 var OK=Object.keys(S).filter(function(c){return PERM[moi.role]?PERM[moi.role].indexOf(c)>-1:true}).filter(function(c){return c!=="membres"||moi.role==="admin"});
 await charger(OK.concat(moi.role==="admin"?["utilisateurs","admins"]:[]));
 OK.forEach(function(c){$("choix").add(new Option(S[c][0],c))});$("choix").onchange=changer;changer();
 $("csv").onclick=function(){var l=lire(k,[]);if(!l.length)return;var c=Object.keys(l[0]).filter(function(x){return x!=="photo"});
  var t=[c.join(";")].concat(l.map(function(o){return c.map(function(x){return '"'+String(o[x]==null?"":o[x]).replace(/"/g,'""')+'"'}).join(";")}));
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+t.join("\n")],{type:"text/csv"}));a.download=k+".csv";a.click()};
 f.onsubmit=function(e){e.preventDefault();var l=lire(k,[]),o=l.filter(function(x){return x.id===edit})[0]||{id:String(Date.now())},p=null;
  def().forEach(function(c){if(c[2]==="file"){p=f.elements.fichier.files[0];return}var v=f.elements[c[0]].value.trim();o[c[0]]=c[2]==="number"?Number(v):v});
  if(o.lien&&!web(o.lien))return alert("Le lien doit commencer par https://");
  function fin(){if(l.indexOf(o)<0)l.push(o);if(garder(k,l))changer()}
  if(p)reduire(p,600,false,function(u){o.photo=u;fin()});else if(k==="galerie"&&!o.photo)alert("Choisissez une photo.");else fin()};
 $("liste").onchange=async function(e){var id=e.target.dataset.r;if(!id)return;
  if(id===u.uid){alert("Vous ne pouvez pas modifier votre propre rôle.");return membres()}
  try{if(e.target.value)await setDoc(doc(db,"admins",id),{role:e.target.value,nom:e.target.dataset.n});else await deleteDoc(doc(db,"admins",id));alert("Rôle enregistré.")}catch(x){oups(x)}
  await charger(["admins"]);membres()};
 $("liste").onclick=function(e){var pm=e.target.dataset.p;
  if(pm!==undefined){if(!pm)return alert("E-mail inconnu : ce membre doit d'abord se reconnecter.");sendPasswordResetEmail(auth,pm).then(function(){alert("Lien envoyé à "+pm)},function(x){alert(msg(x))});return}
  if(e.target.id==="base"){garder("departements",["Jeunes","Mamans","Papas","Intercession"].map(function(n,i){return{id:"d"+(i+1),nom:n,description:"",responsable:"",membres:""}}));lister();return}
  var s=e.target.dataset.s,m=e.target.dataset.m,l=lire(k,[]);
  if(s&&confirm("Supprimer ?")){garder(k,l.filter(function(x){return x.id!==s}));lister()}
  if(m){var o=l.filter(function(x){return x.id===m})[0];edit=m;def().forEach(function(c){if(f.elements[c[0]])f.elements[c[0]].value=o[c[0]]==null?"":o[c[0]]});f.scrollIntoView()}};
}
})();
