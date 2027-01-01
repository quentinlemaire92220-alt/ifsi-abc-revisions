(()=>{
'use strict';
const VERSION='8.30.266';
const BUILD='8566';
const $=id=>document.getElementById(id);
const workers=navigator.serviceWorker;
const watched=new WeakSet();
let registration,checking,remote,armed,requested=false,lastInput=Date.now(),lastCheck=0,retry;
let message='Vérification de la version…',timer,activating=false;

function restore(){
 const put=(id,value)=>{const node=$(id);if(node&&node.textContent!==value)node.textContent=value};
 put('v87Installed','V'+VERSION);
 put('v87Server',remote?'V'+remote.version:'—');
 put('v87Build',remote?.build||'—');
 put('v87UpdateStatus',message);
 put('update',message);
 put('v87ForceUpdate',registration?.waiting?'Appliquer la mise à jour':'Relancer la vérification');
 const banner=$('ifsiUpdateNotice');
 if(banner){
  banner.hidden=!(registration?.waiting||activating||Number(remote?.build)>Number(BUILD));
  if(!banner.hidden)put('ifsiUpdateNotice',message);
 }
}
function status(text){message=text;restore()}
function unsaved(){
 return Boolean(window.IFSI_PROGRESS_STORAGE?.pendingEntries?.().length||window.IFSI_AUDIO_PENDING?.());
}
function safe(){
 if(unsaved())return false;
 if(document.visibilityState!=='visible'||document.querySelector('dialog[open],[aria-modal="true"]:not([hidden])'))return false;
 if(document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return false;
 if([...document.querySelectorAll('audio,video')].some(m=>!m.paused&&!m.ended))return false;
 const visible=id=>!!$(id)?.getClientRects().length;
 if(visible('quiz'))return false;
 return requested?visible('settings87')||visible('home'):visible('home')&&Date.now()-lastInput>=6000;
}
function later(ms=2500){clearTimeout(timer);timer=setTimeout(applyWhenReady,ms)}
function applyWhenReady(){
 const worker=registration?.waiting;
 if(!worker||activating||armed||!workers.controller)return;
 if(!safe()){
  requested=false;
  if(unsaved())status('Mise à jour en pause. Libère de l’espace et réessaie l’enregistrement dans les paramètres.');
  else status('Mise à jour prête. Elle s’appliquera au repos sur l’accueil, après la fermeture des autres onglets IFSI ABC.');
  later();return;
 }
 // Only a fully installed worker may decide whether this is the last client.
 armed=worker;
 const channel=new MessageChannel();
 const timeout=setTimeout(()=>{if(armed===worker){armed=null;status('Ferme tous les onglets IFSI ABC puis rouvre l’application.')}channel.port1.close()},8000);
 channel.port1.onmessage=({data})=>{
  channel.port1.close();
  if(armed!==worker)return;
  if(data==='activating')return;
  clearTimeout(timeout);armed=null;requested=false;
  if(data==='busy'){
   status('Mise à jour prête. Ferme les autres onglets ou fenêtres IFSI ABC pour terminer.');
   later(5000);
  }else status('Version en attente. Ferme puis rouvre IFSI ABC.');
 };
 try{worker.postMessage({type:'IFSI_APPLY_IDLE',from:BUILD},[channel.port2])}
 catch{clearTimeout(timeout);channel.port1.close();armed=null;later()}
}
workers?.addEventListener('controllerchange',()=>{
 if(!armed||workers.controller!==armed)return;
 activating=true;armed=null;
 // Recheck after the asynchronous switch in case a session just started.
 function finish(){
  if(safe()){location.reload();return}
  requested=false;status(unsaved()?'Redémarrage en pause. Réessaie l’enregistrement dans les paramètres.':'Mise à jour installée. Retourne à l’accueil pour terminer.');
  setTimeout(finish,2000);
 }
 finish();
});
function observe(){
 if(registration.waiting){applyWhenReady();return}
 const worker=registration.installing;
 if(!worker||watched.has(worker))return;
 watched.add(worker);
 if(registration.active)status('Téléchargement de la mise à jour…');
 worker.addEventListener('statechange',()=>{
  if(worker.state==='installed'&&registration.active)later(100);
  if(worker.state==='activated'&&!activating&&!armed)resume();
  if(worker.state==='redundant'&&!registration.waiting){
   requested=false;retryLater();status('Installation interrompue. La version actuelle reste disponible. Réessaie en ligne.');
  }
 });
}
function watch(reg){
 if(!reg||watched.has(reg))return;
 registration=reg;
 watched.add(reg);
 reg.addEventListener('updatefound',observe);
 observe();
}
function retryLater(){
 clearTimeout(retry);
 retry=setTimeout(resume,90000);
}
async function check({manual=false}={}){
 if(checking)return checking;
 clearTimeout(retry);
 lastCheck=Date.now();
 checking=(async()=>{
  if(manual)status('Vérification…');
  try{
   watch(await workers?.getRegistration());
   if(registration?.waiting){applyWhenReady();return}
   if(navigator.onLine===false)throw Error('offline');
   const response=await fetch('./build-meta.json?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error('version');
   const meta=await response.json();
   if(!/^\d+$/.test(meta.build)||!/^\d+\.\d+\.\d+$/.test(meta.version))throw Error('version');
   remote=meta;
   if(registration&&!registration.installing)await registration.update();
   if(registration?.waiting||registration?.installing){observe();restore();return}
   requested=false;
   if(String(meta.build)===BUILD&&meta.version===VERSION)status('Application à jour.');
   else if(Number(meta.build)>Number(BUILD)){retryLater();status('Nouvelle version disponible. Nouvelle tentative automatique dans 90 secondes.')}
   else status('Version du serveur à confirmer. La version installée est conservée.');
  }catch{
   requested=false;
   if(registration?.waiting){applyWhenReady();return}
   remote=null;retryLater();status('Vérification impossible. La version installée reste disponible. Réessaie en ligne.');
  }
 })().finally(()=>{checking=null});
 return checking;
}
function resume(){
 if(document.hidden)return;
 if(registration?.waiting)applyWhenReady();
 else if(Date.now()-lastCheck>30000)check();
}
function start(){
 const notice=document.createElement('div');
 notice.id='ifsiUpdateNotice';notice.hidden=true;notice.setAttribute('role','status');
 notice.style.cssText='background:#49318b;color:white;padding:10px 16px;text-align:center;font-size:14px;line-height:1.4';
 document.body.prepend(notice);
 workers?.ready?.then(watch).catch(()=>{});
 restore();setTimeout(check,1200);
}
for(const type of ['pointerdown','keydown','input','wheel','touchstart']){
 window.addEventListener(type,()=>{lastInput=Date.now();requested=false},{passive:true,capture:true});
}
window.addEventListener('online',()=>check());
window.addEventListener('focus',resume);
document.addEventListener('visibilitychange',resume);
setInterval(resume,15*60*1000);
window.IFSI_APP_VERSION=VERSION;
window.checkUpdate=()=>check({manual:true});
window.IFSI_VERSION_UI={version:VERSION,unsaved,restore,checkUpdate:check,apply:()=>{
 requested=true;return check({manual:true});
}};
if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
})();
