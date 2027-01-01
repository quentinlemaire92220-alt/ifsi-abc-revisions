(()=>{'use strict';
const V=window.IFSI_APP_VERSION||'8.30.4',$=id=>document.getElementById(id);
const K={dark:'ifsiabc_v72_dark',timer:'ifsiabc_v72_timer',analytics:'ifsiabc_analytics_optout_v1'};
function css(){if($('v87css'))return;const s=document.createElement('style');s.id='v87css';s.textContent=`
#v87Nav{position:fixed;left:50%;transform:translateX(-50%);bottom:8px;z-index:90;width:min(760px,calc(100% - 20px));display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;padding:8px;border:1px solid var(--line);border-radius:22px;background:color-mix(in srgb,var(--card) 94%,transparent);box-shadow:0 10px 30px rgba(36,26,65,.12);backdrop-filter:blur(12px)}
#v87Nav button{border:0;background:transparent;color:var(--muted);padding:7px 2px;border-radius:14px;font-size:10px;line-height:1.15;cursor:pointer;min-width:0;overflow-wrap:anywhere}
#v87Nav button span{display:block;font-size:18px;margin-bottom:3px}
#v87Nav button.on{background:#f1ebff;color:#6941c6;font-weight:850}
body.v72-dark #v87Nav button.on{background:#3a3150;color:#ddd0ff}
body.v87-ready nav:not(#v87Nav){display:none!important}
#settings87{padding-bottom:145px}
.v87-head{border:1px solid #d9cfee;background:linear-gradient(135deg,#f7f3ff,#eefaf8);border-radius:22px;padding:16px;margin-bottom:12px}
.v87-head h2{margin:0 0 4px}.v87-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.v87-card{border:1px solid var(--line);background:var(--card);border-radius:18px;padding:14px}
.v87-card h3{margin:0 0 4px;font-size:17px}.v87-card>p{margin:0 0 10px;color:var(--muted);font-size:12px;line-height:1.4}
.v87-setting{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.v87-setting:first-of-type{border-top:0}.v87-setting b{display:block;font-size:14px}.v87-setting small{display:block;color:var(--muted);margin-top:2px;font-size:11px}
.v87-switch{width:46px;height:27px;border-radius:999px;background:#d9d4e1;position:relative;flex:0 0 auto;cursor:pointer;border:0}
.v87-switch:after{content:'';position:absolute;width:21px;height:21px;left:3px;top:3px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.18);transition:.18s}
.v87-switch.on{background:#7046d9}.v87-switch.on:after{left:22px}
.v87-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}.v87-actions .btn{width:100%}
.v87-about{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;border-top:1px solid var(--line);padding-top:12px;margin-top:10px}
.v87-ver{font-size:24px;font-weight:900;color:#6941c6}.v87-versiongrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px}.v87-versionbox{border:1px solid var(--line);border-radius:12px;padding:9px;background:var(--card)}.v87-versionbox b{display:block;font-size:15px;margin-top:2px}.v87-log{margin-top:10px}.v87-log details[hidden]{display:none!important}.v87-log details{border-top:1px solid var(--line);padding:9px 0}.v87-log details:first-child{border-top:0}.v87-log summary{cursor:pointer;font-weight:800}.v87-log .small{line-height:1.55;margin-top:6px}

#settings87{padding-bottom:calc(170px + env(safe-area-inset-bottom,0px))}
#settings87 .v87-head{background:var(--card);border-color:var(--line);color:var(--ink);padding:13px 15px;border-radius:16px}
#settings87 .v87-head h2,#settings87 .v87-head .small{color:var(--ink)}
#settings87 .v87-head .small{opacity:.75}
#settings87 .v87-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}
#settings87 .v87-card{min-width:0;padding:13px;border-radius:16px}
#settings87 .v87-card h3{font-size:16px;margin-bottom:8px}
#settings87 .v87-card>p{margin-bottom:8px}
#settings87 .v87-preferences{grid-column:1/-1}
#settings87 .v87-preferences .v87-setting{padding:8px 0}
#settings87 .v87-preferences .v87-setting:first-of-type{border:0}
#settings87 .v87-footnote{font-size:11px;color:var(--muted);margin:7px 0 0;line-height:1.45}
#settings87 .v87-versionline{font-size:12px;color:var(--muted);display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:7px 0}
#settings87 .v87-versionline b{color:var(--ink)}
#settings87 .v87-actions .btn{font-size:12px;padding:9px 8px;min-height:40px}
#settings87 .v87-inline-actions{display:flex;gap:7px;flex-wrap:wrap}
#settings87 .v87-inline-actions .btn{flex:1 1 150px}
#settings87 .v87-expand{margin-top:9px}
#settings87 .v87-expand summary,#v821AuditCard>summary{cursor:pointer;font-weight:800;padding:2px 0;line-height:1.5;color:var(--ink)}
#settings87 .v87-expand[open]>summary,#v821AuditCard[open]>summary{margin-bottom:11px}
#settings87 .v87-expand .v87-actions{margin-top:8px}
#settings87 .v87-card .v87-mini-status{font-size:11px;line-height:1.45;margin:7px 0;color:var(--muted)}
#v821AuditCard{margin-top:9px;scroll-margin-top:16px}
#v821AuditCard .v821-counts{grid-template-columns:repeat(4,minmax(0,1fr))}
@media(max-width:680px){
 #settings87 .v87-grid{grid-template-columns:1fr}
 #settings87 .v87-card{padding:12px}
 #settings87 .v87-actions{grid-template-columns:repeat(2,minmax(0,1fr))}
 #settings87 .v87-actions .btn{overflow-wrap:anywhere}
 #v821AuditCard .v821-counts{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:680px){.v87-grid{grid-template-columns:1fr}.v87-card{padding:13px}#v87Nav{width:calc(100% - 16px);bottom:7px}.v87-actions{grid-template-columns:1fr}#v87Nav button{font-size:9px;padding:7px 1px}}
`;document.head.appendChild(s)}
function oldNav(){return document.querySelector('.app>nav:not(#v87Nav)')}
function addSection(){if($('settings87'))return;const app=document.querySelector('.app');if(!app)return;const sec=document.createElement('section');sec.id='settings87';sec.className='hidden';sec.innerHTML=`
<div class="v87-head"><h2>⚙️ Paramètres</h2><div class="small">Préférences, données et administration.</div></div>
<div class="v87-grid">
 <div class="v87-card v87-preferences"><h3>🎨 Préférences</h3>
  <div class="v87-setting"><span><b>Mode sombre</b><small>Réduire la luminosité de l’interface</small></span><button id="v87Dark" class="v87-switch" aria-label="Mode sombre"></button></div>
  <div class="v87-setting"><span><b>Chronomètre QCM</b><small>Afficher le temps pendant les séries</small></span><button id="v87Timer" class="v87-switch" aria-label="Chronomètre QCM"></button></div>
  <div class="v87-setting"><span><b>Statistiques anonymes</b><small id="v87AnalyticsText"></small></span><button id="v87Analytics" class="v87-switch" aria-label="Statistiques anonymes"></button></div>
  <p class="v87-footnote">Réglages locaux. Les statistiques anonymes ne contiennent ni nom, ni email, ni score individuel.</p>
 </div>
 <div class="v87-card"><h3>📱 Application</h3>
  <div class="v87-versionline"><span>Installée : <b id="v87Installed">V${V}</b></span><span>Serveur : <b id="v87Server">…</b></span><span>Build : <b id="v87Build">…</b></span></div>
  <button id="v87Update" class="btn primary full" type="button">↻ Vérifier les mises à jour</button>
  <div id="v87UpdateStatus" class="v87-mini-status" role="status">Vérification de version à l’ouverture.</div>
  <details class="v87-expand"><summary>Maintenance et autres actions</summary>
    <div class="v87-actions"><button id="v87ForceUpdate" class="btn outline" type="button">Relancer la vérification</button><button id="v87Reload" class="btn outline" type="button">⟳ Recharger l’application</button><button id="v87Improve" class="btn outline" type="button">💡 Proposer une amélioration</button></div>
  </details>
 </div>
 <div class="v87-card"><h3>🗂️ Gestion pédagogique</h3>
  <div class="v87-inline-actions"><button id="v87Followup" class="btn outline" type="button">Suivi des cours →</button><button id="v87AuditOpen" class="btn outline" type="button">Contrôle qualité →</button></div>
  <p class="v87-footnote">Le diagnostic complet se lance uniquement à ta demande, sans scan Drive en direct.</p>
 </div>
 <div class="v87-card"><h3>📣 Nouveautés</h3>
  <button id="v87Whatsapp" class="btn outline full" type="button">💬 Préparer l’annonce WhatsApp</button>
 </div>
</div>
<details id="v87DataPanel" class="v87-card v87-expand"><summary>💾 Données et sauvegardes</summary>
 <p>Exporter tes résultats ou sauvegarder les données locales de l’application.</p>
 <div class="v87-actions"><button id="v87ExportResults" class="btn outline" type="button">Exporter mes résultats</button><button id="v87ExportBackup" class="btn outline" type="button">Sauvegarde complète</button></div>
 <p id="copyStatus" role="status"></p>
 <button id="recoverCopy" class="btn outline" type="button" hidden>Restaurer la copie locale</button>
 <p>Cette copie reste sur cet appareil. Exporte un fichier avant de changer de téléphone ou d’effacer les données du navigateur.</p>
 <b>Zoom HD · Organes des sens</b>
 <p>Les planches standard sont incluses. Chaque zoom HD est conservé à son ouverture.</p>
 <p id="zoomPackStatus" role="status"></p>
 <button id="zoomPackDownload" class="btn outline" type="button" disabled>Télécharger les zooms HD restants</button>
 <b>PDF hors ligne</b>
 <p id="packStatus" role="status">Les gros PDF et les PDF de QCM et de flashcards sont conservés à la première ouverture.</p>
 <button id="packDownload" class="btn outline" type="button" disabled>Télécharger les PDF restants</button>
</details>
<details id="v87LogDisclosure" class="v87-card v87-expand"><summary>🧾 Journal des évolutions</summary>
 <p>Retrouve toutes les mises à jour de l’application et des ressources.</p><div id="v87Log" class="v87-log"></div>
</details>`;
app.insertBefore(sec,oldNav()||null)}
function addNav(){if($('v87Nav'))return;const app=document.querySelector('.app');if(!app)return;const n=document.createElement('nav');n.id='v87Nav';n.innerHTML=`
<button id="v87Home"><span>⌂</span>Accueil</button>
<button id="v87Courses"><span>📚</span>Cours</button>
<button id="v87Anat"><span>🫀</span>Anatomie</button>
<button id="v87Center"><span>🚀</span>Révision</button>
${window.IFSI_APP_FEATURES?.pathologies===true?'<button id="v87Pathologies" aria-label="Ouvrir les pathologies"><span>🩺</span>Pathologies</button>':''}
<button id="v87Settings"><span>⚙️</span>Paramètres</button>`;app.appendChild(n);
$('v87Home').onclick=()=>window.show?.('home');
$('v87Courses').onclick=()=>window.showCourses74?.();
$('v87Anat').onclick=()=>window.IFSI_V82?.showAnatomy?.();
$('v87Center').onclick=()=>window.IFSI_V81?.showHub?.();
if($('v87Pathologies'))$('v87Pathologies').onclick=()=>window.IFSI_PATHOLOGIES?.open?.();
n.style.gridTemplateColumns='repeat('+(window.IFSI_APP_FEATURES?.pathologies===true?6:5)+',minmax(0,1fr))';
$('v87Settings').onclick=showSettings}
function hideSettings(){const s=$('settings87');if(s&&!s.classList.contains('hidden'))s.classList.add('hidden')}
function patchNavigation(){if(window.__v87navpatch)return;window.__v87navpatch=1;
 // Les planches s’ouvrent aussi directement depuis une ressource ou un favori.
 const root=document.querySelector('.app');
 if(root&&typeof MutationObserver!=='undefined'){
  const observer=new MutationObserver(changes=>{
   if(changes.some(({target})=>target.parentElement===root&&target.tagName==='SECTION'&&
     target.id.endsWith('Atlas')&&!target.classList.contains('hidden')))active();
  });
  observer.observe(root,{attributes:true,attributeFilter:['class'],subtree:true});
 }
 if(typeof window.show==='function'){const f=window.show;window.show=function(){hideSettings();const r=f.apply(this,arguments);setTimeout(active,0);return r}}
 if(typeof window.showCourses74==='function'){const f=window.showCourses74;window.showCourses74=function(){hideSettings();const r=f.apply(this,arguments);setTimeout(active,0);return r}}
 if(window.IFSI_V82?.showAnatomy){const f=window.IFSI_V82.showAnatomy;window.IFSI_V82.showAnatomy=function(){hideSettings();const r=f.apply(this,arguments);setTimeout(active,0);return r}}
 if(window.IFSI_V81?.showHub){const f=window.IFSI_V81.showHub;window.IFSI_V81.showHub=function(){hideSettings();const r=f.apply(this,arguments);setTimeout(active,0);return r}}
}
function showSettings(){window.show?.('home');$('home')?.classList.add('hidden');['courses74','course74','vocals','v81Hub','anatomy82','anatomy83','v814RespAtlas','v815UrinaryAtlas','v816EndocrineAtlas','v817ImmuneAtlas','v822NervousAtlas','v823CardiovascularAtlas','v824DigestiveAtlas','v8318MicroAtlas','vsensRespAtlas','v829LocomotorAtlas','courseFollowup'].forEach(id=>$(id)?.classList.add('hidden'));$('settings87')?.classList.remove('hidden');render();active();window.scrollTo({top:0,behavior:'smooth'})}
function switchState(id,on){$(id)?.classList.toggle('on',!!on);$(id)?.setAttribute('aria-pressed',on?'true':'false')}
function download(name,obj){const a=document.createElement('a'),b=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
const busyPacks=new Set();
function requestPack(download,zoom=false){
 const id=zoom?'zoomPack':'pack';
 if(busyPacks.has(id))return;
 const label=$(id+'Status'),button=$(id+'Download'),worker=navigator.serviceWorker?.controller;
 button.disabled=true;
 if(!worker){label.textContent='Attends la fin de l’installation puis rouvre cette rubrique.';return}
 busyPacks.add(id);
 const channel=new MessageChannel();
 let timer;
 function finish(message,retry){
  clearTimeout(timer);channel.port1.close();busyPacks.delete(id);
  button.disabled=!retry;label.textContent=message;
 }
 function watch(){
  clearTimeout(timer);
  timer=setTimeout(()=>finish('Téléchargement interrompu. Tu peux reprendre les fichiers restants.',true),60000);
 }
 channel.port1.onmessage=({data})=>{
  if(data.quota){
   const remaining=data.bytes?' Il reste '+(data.bytes/1e6).toFixed(1)+' Mo à télécharger.':'';
   finish('Stockage insuffisant.'+remaining+' Libère de l’espace sur ton appareil sans effacer les données du site, puis reprends le téléchargement.',true);
   return;
  }
  if(data.error){finish('Vérifie la connexion et l’espace disponible avant de reprendre.',true);return}
  const message=zoom
   ?(data.missing?data.missing+' sur 7 à télécharger ('+(data.bytes/1e6).toFixed(1)+' Mo).':'Les 7 zooms HD sont disponibles hors ligne.')
   :data.missing?data.missing+' PDF à télécharger ('+(data.bytes/1e6).toFixed(1)+' Mo).':'Tous les PDF du lot sont disponibles hors ligne.';
  if(data.done)finish(message,!!data.missing);
  else{label.textContent=message;watch()}
 };
 label.textContent=download?'Téléchargement en cours…':zoom?'Vérification des zooms…':'Vérification des PDF…';
 watch();
 worker.postMessage({type:zoom?'IFSI_ZOOM_PACK':'IFSI_PDF_PACK',download},[channel.port2]);
}
function backup(){window.IFSI_BACKUP.download()}
function esc87(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function versionLog() {
 const box=$('v87Log');
 if (!box || box.dataset.loaded) return;
 try {
   const entries=await window.IFSI_CHANGELOG.loadHistory();
   if (box.dataset.loaded) return;
   const visibleCount=5;
   function draw(expanded) {
     const visible=expanded ? entries : entries.slice(0,visibleCount);
     box.innerHTML=visible.map((note,index)=>{
       const date=note.date ? `<time class="v8312-log-date" datetime="${esc87(note.date)}">${esc87(note.date.split('-').reverse().join('/'))}</time>` : '';
       return `<details class="v87-history-entry" ${index===0?'open':''}><summary>${esc87(note.title)}${date}</summary>${note.copy?`<div class="small">${esc87(note.copy)}</div>`:''}</details>`;
     }).join('');
     if (entries.length<=visibleCount) return;
     const more=document.createElement('button');
     more.type='button'; more.id='v87HistoryMore'; more.className='btn outline full';
     more.textContent=expanded?'Réduire l’historique':`Voir tout l’historique (${entries.length})`;
     more.setAttribute('aria-expanded',String(expanded));
     more.onclick=()=>{draw(!expanded);$('v87HistoryMore')?.focus()};
     box.appendChild(more);
   }
   draw(false);
   box.dataset.loaded='1';
 } catch {
   box.innerHTML='<p class="small">Le journal est indisponible.</p><button type="button" class="btn outline">Réessayer</button>';
   box.querySelector('button').onclick=versionLog;
 }
}
function refreshVersionState(){window.IFSI_VERSION_UI?.restore()}
function forceUpdate(){return window.IFSI_VERSION_UI.apply()}
function latestResourceAnnouncement(){
 const x=window.IFSI_CHANGELOG?.latestResource;if(!x)return '';
 const label=String(x.title||'Nouvelle ressource').replace(/^V\d+\.\d+(?:\.\d+)?\s*[—-]\s*/,'').trim();
 const lines=['📚 *Nouvelle ressource IFSI ABC Révisions*','',`*${label}*`];
 if(x.copy)lines.push(x.copy);if(x.date)lines.push('📅 '+x.date.split('-').reverse().join('/'));
 const appUrl=/^https?:$/.test(location.protocol)?location.origin+location.pathname:'';
 lines.push('',appUrl?'À retrouver dans l’application : '+appUrl:'À retrouver dans l’application.');
 return lines.join('\n');
}
function shareLatestResourceWhatsapp(){
 const message=latestResourceAnnouncement();if(!message)return alert('Aucune ressource récente à partager.');
 const a=document.createElement('a');a.href='https://wa.me/?text='+encodeURIComponent(message);a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove();
}
function render(){
 const retry=$('retryLocalSave');
 if(retry)retry.hidden=!window.IFSI_VERSION_UI?.unsaved?.();
 switchState('v87Dark',(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K.dark)==='1');switchState('v87Timer',(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K.timer)==='1');const on=window.IFSI_V77?.enabled?.()??(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K.analytics)!=='1';switchState('v87Analytics',on);if($('v87AnalyticsText'))$('v87AnalyticsText').textContent=window.IFSI_V77?.temporaryOptOut?.()?'Désactivées dans cet onglet. Préférence non enregistrée sur l’appareil.':on?'Activées sur cet appareil':'Désactivées sur cet appareil';if(!$('v87Server')?.dataset.checked){$('v87Server').dataset.checked='1';refreshVersionState()}}
function bind(){
 $('v87Dark').onclick=()=>{const on=(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K.dark)!=='1';(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K.dark,on?'1':'0');document.body.classList.toggle('v72-dark',on);render()};
 $('v87Timer').onclick=()=>{const on=(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K.timer)!=='1';(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K.timer,on?'1':'0');render()};
 $('v87Analytics').onclick=()=>{const on=!(window.IFSI_V77?.enabled?.()??(window.IFSI_PROGRESS_STORAGE||localStorage).getItem(K.analytics)!=='1');window.IFSI_V77?.setEnabled?.(on);if(!window.IFSI_V77?.setEnabled)(window.IFSI_PROGRESS_STORAGE||localStorage).setItem(K.analytics,on?'0':'1');render()};
 $('v87ExportResults').onclick=()=>{if(typeof window.exportStats==='function')window.exportStats();else{const x=typeof window.st==='function'?window.st():{};download('IFSI_ABC_resultats.json',x)}};
 $('v87ExportBackup').onclick=backup;
 $('v87DataPanel').addEventListener('toggle',()=>{
  if(!$('v87DataPanel').open)return;
  window.IFSI_BACKUP?.copyPanel?.($('recoverCopy'),$('copyStatus'));
  requestPack(false);requestPack(false,true);
 });
 $('zoomPackDownload').onclick=()=>requestPack(true,true);
 $('packDownload').onclick=()=>requestPack(true);
 $('v87Whatsapp').onclick=shareLatestResourceWhatsapp;
 $('v87Followup').onclick=()=>window.IFSI_COURSE_FOLLOWUP?.show?.();
 $('v87AuditOpen').onclick=()=>{const panel=$('v821AuditCard');if(!panel)return alert('Le contrôle qualité est indisponible.');panel.open=true;panel.scrollIntoView({block:'start',behavior:'smooth'})};
 $('v87LogDisclosure').addEventListener('toggle',e=>{if(e.target.open)versionLog()});
 $('v87Update').onclick=()=>window.IFSI_VERSION_UI.checkUpdate({manual:true});
 $('v87ForceUpdate').onclick=forceUpdate;
 const retry=document.createElement('button');
 retry.type='button';retry.className='btn outline';retry.id='retryLocalSave';
 retry.textContent='Réessayer l’enregistrement';
 $('v87UpdateStatus').after(retry);
 retry.onclick=()=>{
  window.IFSI_PROGRESS_STORAGE?.retry?.();
  window.IFSI_RETRY_AUDIO?.();
  render();
  if(window.IFSI_VERSION_UI?.unsaved?.())alert('Enregistrement impossible. Vérifie l’espace libre et les autres onglets. Garde cette page ouverte.');
  else alert('Modifications enregistrées sur cet appareil.');
 };
 $('v87Reload').onclick=()=>{
  if(window.IFSI_VERSION_UI?.unsaved?.())return alert('Des modifications ne sont pas enregistrées. Réessaie l’enregistrement avant de recharger.');
  location.reload();
 };
 $('v87Improve').onclick=()=>{const b=$('v72SuggestBtn')||[...document.querySelectorAll('button')].find(x=>x.id!=='v87Improve'&&x.id!=='v86Improve'&&/Proposer une amélioration/i.test(x.textContent));if(b)b.click();else alert('Le formulaire d’amélioration est indisponible pour le moment.')};
}
function active(){const ids=['v87Home','v87Courses','v87Anat','v87Center','v87Pathologies','v87Settings'];ids.forEach(id=>$(id)?.classList.remove('on'));if(['settings87','courseFollowup'].some(id=>$(id)&&!$(id).classList.contains('hidden')))return $('v87Settings')?.classList.add('on');const anatomyIds=['anatomy82','anatomy83','v814RespAtlas','v815UrinaryAtlas','v816EndocrineAtlas','v817ImmuneAtlas','v822NervousAtlas','v823CardiovascularAtlas','v824DigestiveAtlas','v829LocomotorAtlas','v8318MicroAtlas','vsensRespAtlas'];if(anatomyIds.some(id=>$(id)&&!$(id).classList.contains('hidden')))return $('v87Anat')?.classList.add('on');if($('ifsiPathologies')&&!$('ifsiPathologies').classList.contains('hidden'))return $('v87Pathologies')?.classList.add('on');if(!$('v81Hub')?.classList.contains('hidden'))return $('v87Center')?.classList.add('on');if(!$('courses74')?.classList.contains('hidden')||!$('course74')?.classList.contains('hidden'))return $('v87Courses')?.classList.add('on');$('v87Home')?.classList.add('on')}
function init(){css();addSection();addNav();patchNavigation();if(!$('v87Dark')?.dataset.bound){bind();$('v87Dark').dataset.bound='1'}document.body.classList.add('v87-ready');render();active();return !!window.IFSI_V82&&!!window.IFSI_V81&&!!window.IFSI_V77}
let tries=0;const t=setInterval(()=>{tries++;if(init()||tries>240)clearInterval(t)},100);
window.addEventListener('storage',()=>requestAnimationFrame(render));
window.IFSI_V87={version:V,showSettings,render};
})();