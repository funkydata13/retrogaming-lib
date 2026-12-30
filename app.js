let N=[],J=[],M=[],C=[],I={machines:{},jeux:{}};
const $=s=>document.querySelector(s);
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const enc=encodeURIComponent;
function csv(t){
  const R=[];let r=[],c='',q=false;t=t.replace(/^\uFEFF/,'');
  for(let i=0;i<t.length;i++){const x=t[i];
    if(q){if(x=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=x}
    else if(x=='"')q=true;else if(x==','){r.push(c);c=''}
    else if(x=='\n'){r.push(c);R.push(r);r=[];c=''}else if(x!='\r')c+=x}
  if(c||r.length){r.push(c);R.push(r)}
  const h=R.shift();return R.map(l=>Object.fromEntries(h.map((k,i)=>[k,l[i]||''])));
}
const img=(src,alt)=>src?`<img class="pic" loading="lazy" src="${esc(src)}" alt="${esc(alt)}">`:`<span class="pic">${esc(alt)}</span>`;
const lien=(u,t)=>/^https?:\/\//.test(u)?`<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`:'';
function nav(m){
  $('nav').innerHTML=`<a href="#">Accueil</a>`+(m?`<a href="#/m/${enc(m)}">${esc(m)}</a>`:'')+
  `<select aria-label="Changer de machine"><option value="">Changer de machine</option>${M.map(x=>`<option>${esc(x.machine)}</option>`).join('')}</select>`;
  $('nav select').onchange=e=>location.hash='/m/'+enc(e.target.value);
}
function accueil(){
  nav();
  const carte=m=>`<a class="card console" href="#/m/${enc(m.machine)}">${img(I.machines[m.machine],m.machine)}<div>${esc(m.machine)}</div><span>${J.filter(j=>j.machine==m.machine).length} jeux</span></a>`;
  const id=x=>String(x||'').trim();
  const G=C.map(c=>[c.nom,M.filter(m=>id(m.categorie)==id(c.categorie))]);
  G.push([C.length?'Autres':'',M.filter(m=>!C.some(c=>id(c.categorie)==id(m.categorie)))]);
  $('main').innerHTML='<h1>Lib-Rétro de funkydata</h1>'+(N.length?`<details class="intro"><summary>Mises à jour</summary><ul>${N.map(l=>`<li>${esc(l)}</li>`).join('')}</ul></details>`:'')+G.filter(([,l])=>l.length).map(([t,l])=>(t?`<h2>${esc(t)}</h2>`:'')+`<div class="grid">${l.map(carte).join('')}</div>`).join('');
}
// Met en forme la fiche technique : une information par ligne de la cellule
function technique(texte){
  const L=String(texte||'').split('\n').map(l=>l.trim()).filter(Boolean);
  const morceaux=t=>t.split(/\s+(?:-|\|\||\|)\s+/).filter(Boolean);
  let dates='',rangs='';
  L.forEach((l,i)=>{
    if(/^sortie/i.test(l)){
      dates=morceaux(l.replace(/^sortie(\s+(le|en))?\s*:?\s*/i,'')).map(x=>`<span class="${/\d/.test(x)?'date':'mention'}">${esc(x)}</span>`).join('');
      return;
    }
    const m=l.match(/^(CPU|GPU|SPU|PSU|Co-CPU|Co-Proc)\b\s*:?\s*/i);
    const nom=m?m[1]:(i==L.length-1?'Support':'');
    const reste=m?l.slice(m[0].length):l.replace(/^supports?\s*:?\s*/i,'');
    rangs+=`<div class="rang"><b>${esc(nom)}</b><ul>${morceaux(reste).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`;
  });
  return (dates?`<div class="sortie"><b>Sortie</b>${dates}</div>`:'')+rangs;
}
// Ordre d'affichage des classements : Top, Excellent, Mentions, puis le reste
const ordre=r=>{const i=['TOP','EXC','MEN'].indexOf(r.trim().slice(0,3).toUpperCase());return i<0?9:i};
// Filtres sur la colonne joueurs : "1 joueur", "2 joueurs [C]", "6 joueurs [V]"
const MODES={
  solo:['1 joueur seulement',t=>/^\s*1\s*joueur\s*$/i.test(t)],
  multi:['Tous les multijoueurs',t=>/\[[CV]\]|[2-9]|\d\d|X/i.test(t)],
  coop:['Coopération',t=>/\[[^\]]*C[^\]]*\]/i.test(t)],
  versus:['Versus',t=>/\[[^\]]*V[^\]]*\]/i.test(t)]
};
// Une note suivie de * est une note communautaire
function score(n){
  const c=n.includes('*'),v=esc(n.replace('*','').trim());
  return c?`<span class="score commu" title="Note communautaire">👥 ${v}/10</span>`:`<span class="score" title="Ma note">★ ${v}/10</span>`;
}
function machine(nom){
  const m=M.find(x=>x.machine==nom);if(!m)return accueil();
  const L=J.filter(j=>j.machine==nom),G=[...new Set(L.flatMap(j=>j.genre.split(/ - |;/).map(s=>s.trim())).filter(Boolean))].sort();
  nav(nom);
  const photo=I.machines[nom];
  $('main').innerHTML=`<h1>${esc(nom)}</h1>`+
  (m.presentation||photo?`<div class="intro haut">${m.presentation?`<p class="text">${esc(m.presentation)}</p>`:''}${photo?`<img src="${esc(photo)}" alt="${esc(nom)}">`:''}</div>`:'')+
  (m.materiel?`<details class="intro"><summary>Matériel</summary>${technique(m.materiel)}</details>`:'')+`
  <p class="filtres"><input type="search" placeholder="Chercher un jeu" aria-label="Chercher un jeu"> <select id="g" aria-label="Genre"><option value="">Tous les genres</option>${G.map(g=>`<option>${esc(g)}</option>`).join('')}</select> <select id="n" aria-label="Nombre de joueurs"><option value="">Tous les modes</option>${Object.entries(MODES).map(([k,[t]])=>`<option value="${k}">${t}</option>`).join('')}</select></p><p class="legende"><span class="score">★ Ma note</span> <span class="score commu">👥 Note communautaire</span></p><div id="l"></div>`;
  const draw=()=>{
    const q=$('main input').value.toLowerCase(),g=$('#g').value,n=$('#n').value;
    const V=L.filter(j=>j.titre.toLowerCase().includes(q)&&(!g||j.genre.split(/ - |;/).map(s=>s.trim()).includes(g))&&(!n||MODES[n][1](j.joueurs)));
    $('#l').innerHTML=[...new Set(V.map(j=>j.rang))].sort((a,b)=>ordre(a)-ordre(b)).map(r=>`<h2 class="${r.startsWith('TOP')?'top':r.startsWith('EXC')?'exc':'men'}">${esc(r)}</h2><div class="grid">${V.filter(j=>j.rang==r).sort((a,b)=>a.titre.localeCompare(b.titre,'fr',{numeric:true,sensitivity:'base'})).map(j=>`<a class="card" href="#/j/${J.indexOf(j)}">${img(I.jeux[nom+'|'+j.titre]?.v,j.titre)}<div>${esc(j.titre)}</div><span class="pied"><span>${esc(j.annee)}</span>${j.note?score(j.note):''}${j.avis?'<b class="badge">Avis</b>':''}</span></a>`).join('')}</div>`).join('')||'<p>Aucun jeu trouvé.</p>';
  };
  $('main input').oninput=$('#g').onchange=$('#n').onchange=draw;draw();
}
function fiche(n){
  const j=J[n];if(!j)return accueil();
  const im=I.jeux[j.machine+'|'+j.titre]||{},s=[].concat(im.s||[]);
  const bloc=(t,c)=>c?`<section><h2>${t}</h2>${c}</section>`:'';
  const infos=[['Classement','rang'],['Année','annee'],['Région','region'],['Genre','genre'],['Joueurs','joueurs'],['Studio / éditeur','studio_editeur'],['Note','note']].filter(([,k])=>j[k]).map(([t,k])=>`<dt>${t}</dt><dd>${k=='note'?score(j.note):esc(j[k])}</dd>`).join('');
  const liens=lien(j.doc_lien,j.doc_libelle||'Documentation')+lien(j.codes_lien,'Codes')+j.autres_liens.split(' | ').map(u=>lien(u,'Autre lien')).join('');
  const id=(j.video.match(/(?:v=|youtu\.be\/)([\w-]{11})/)||[])[1];
  const video=id?`<iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/${id}" allowfullscreen title="Vidéo"></iframe><p><a href="${esc(j.video)}" target="_blank" rel="noopener">Ouvrir sur YouTube</a></p>`:(j.video?`<ul>${lien(j.video,'Voir la vidéo')}</ul>`:'');
  nav(j.machine);
  $('main').innerHTML=`<h1>${esc(j.titre)}</h1><div class="fiche"><aside>${im.v?`<img class="jaquette" src="${esc(im.v)}" alt="Jaquette">`:''}${bloc('Informations',`<dl>${infos}</dl>`)}</aside><div>`+
   bloc('Description',j.description?`<p class="text">${esc(j.description)}</p>`:'')+
   bloc('Avis',j.avis||j.autres_commentaires?`<p class="text">${esc([j.avis,j.autres_commentaires].filter(Boolean).join('\n\n'))}</p>`:'')+
   bloc('Version supérieure',j.superior_version?`<p class="text">${esc(j.superior_version)}</p>`:'')+
   bloc('Screenshots',s.length?`<div class="shots">${s.map((u,i)=>`<a href="${esc(u)}" target="_blank"><img loading="lazy" src="${esc(u)}" alt="Capture ${i+1}"></a>`).join('')}</div>`:'')+
   bloc('Liens',liens?`<ul>${liens}</ul>`:'')+bloc('Vidéos',video)+'</div></div>';
}
function route(){
  const [,t,v]=location.hash.split('/');
  t=='m'?machine(decodeURIComponent(v)):t=='j'?fiche(+v):accueil();scrollTo(0,0);
}
const lire=u=>fetch(u,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(u);return r.text()});
(async()=>{
  try{
    [J,M]=(await Promise.all([lire(SOURCES.jeux),lire(SOURCES.machines)])).map(csv);
  }catch(e){$('main').textContent='Impossible de lire les données : '+e.message;return}
  try{I=JSON.parse((await lire('images.json')).replace(/^\uFEFF/,''))}catch(e){}
  try{C=csv(await lire(SOURCES.categories||'categories.csv'))}catch(e){}
  try{N=(await lire('maj.txt')).split('\n').map(l=>l.replace(/^\uFEFF/,'').trim().replace(/^[-*•]\s+/,'')).filter(Boolean)}catch(e){}
  onhashchange=route;route();
})();
