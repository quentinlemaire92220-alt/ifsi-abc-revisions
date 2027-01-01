(()=>{
'use strict';
// Transport compatible avec analytics_events (schéma historique). Aucune migration DDL.
const VERSION='7.7'; // identifiant du module historique, jamais la version envoyée
const SCHEMA=2;
const ENDPOINT='https://ywicbdntavuitkcqvmqx.supabase.co/rest/v1/analytics_events';
const API_KEY='sb_publishable_eY2KDhhPj660ASV3gxbnnQ_VrCOak3P';
const OPTOUT='ifsiabc_analytics_optout_v1', SESSION='ifsiabc_analytics_session_v1';
const $=id=>document.getElementById(id);
const production=()=>location.hostname==='quentinlemaire92220-alt.github.io'&&location.pathname.startsWith('/ifsi-abc-revisions/');
let blockedHere=false;
const temporaryOptOut=()=>{try{return blockedHere||sessionStorage.getItem(OPTOUT)==='1'}catch{return blockedHere}};
const enabled=()=>{try{return !temporaryOptOut()&&localStorage.getItem(OPTOUT)!=='1'}catch{return false}};
const courses=()=>window.IFSI_V741?.getRegistry?.()?.courses||[];
const course=id=>typeof id==='string'?courses().find(c=>c.id===id&&(window.IFSI_COURSE_CLASSIFICATION?.isActive?.(c)??true)):null;
const code=c=>{const x=window.IFSI_COURSE_CLASSIFICATION?.courseCode?.(c)||c?.ue||'';return /^[A-E][1-9]\d*(?:\.\d+)*$/.test(x)?x:null};
const ref=id=>course(id)||null;
const fromLabel=label=>ref(window.IFSI_V741?.courseIdForLabel?.(label));
const uniq=a=>[...new Set(a)];
const validVersion=()=>{const v=window.IFSI_APP_VERSION;return /^\d+\.\d+\.\d+$/.test(v||'')?v:null};
const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let tabSession=null,activeQcm=null,activeFlash=null,lastScreen=null,vocalEvents=new Set();
function sessionId(){
  if(tabSession)return tabSession;
  try{
    let id=sessionStorage.getItem(SESSION);
    if(!idPattern.test(id||'')){id=crypto.randomUUID();sessionStorage.setItem(SESSION,id)}
    return tabSession=id;
  }catch{return null}
}
function setEnabled(v){
  // Stop collection immediately, even when the device refuses the preference.
  if(!v){
    blockedHere=true;
    tabSession=null;activeQcm=null;activeFlash=null;vocalEvents.clear();
    try{sessionStorage.removeItem(SESSION)}catch{}
  }
  try{localStorage.setItem(OPTOUT,v?'0':'1')}
  catch{
    if(!v)try{sessionStorage.setItem(OPTOUT,'1')}catch{}
    return;
  }
  blockedHere=false;
  try{sessionStorage.removeItem(OPTOUT)}catch{}
}
const FEATURES=new Set(['home','catalogue','cours','revision','qcm','fiche_pdf','qcm_pdf','flashcards_pdf','support_officiel','document','infographie','vocaux','flashcards','vocabulaire','exercices','calculs','atlas','calendrier','progression','favoris','parametres','suivi_cours']);
const ACTIONS=new Set(['open','start','finish','resume','play','fallback','download']);
// JSONB serializes separators with spaces; estimate the database's text length
// conservatively (UTF-16 length may overcount Unicode code points).
function jsonbLength(x){
  if(Array.isArray(x))return 2+Math.max(0,2*(x.length-1))+x.reduce((n,v)=>n+jsonbLength(v),0);
  if(x&&typeof x==='object'){const entries=Object.entries(x);return 2+Math.max(0,2*(entries.length-1))+entries.reduce((n,[k,v])=>n+JSON.stringify(k).length+2+jsonbLength(v),0)}
  return JSON.stringify(x).length;
}
function emit(event_type,resource_type,feature,action,c=null,extra={}){
  if(!production()||!enabled()||navigator.onLine===false||!FEATURES.has(feature)||!ACTIONS.has(action))return false;
  const version=validVersion(),sid=sessionId();if(!version||!sid)return false;
  const metadata={schema:SCHEMA,feature,action};
  const u=code(c);if(u){metadata.ue=u;metadata.domain=u[0]}
  // Only callers below can supply these restricted, derived fields. Never send text,
  // user input, scores, answers, URL, file identifiers, or a persistent user ID.
  if(extra.mode==='train'||extra.mode==='exam')metadata.mode=extra.mode;
  if(['drive','github','local','other'].includes(extra.medium))metadata.medium=extra.medium;
  if(['diagram','match','math_case'].includes(extra.kind))metadata.kind=extra.kind;
  if(Number.isSafeInteger(extra.count)&&extra.count>0)metadata.count=Math.min(extra.count,100000);
  if(extra.ues?.length){metadata.ues=extra.ues.slice(0,20);if(!u&&extra.ues.length===1){metadata.ue=extra.ues[0];metadata.domain=extra.ues[0][0]}}
  if(extra.mixed===true)metadata.mixed=true;
  if(extra.themes?.length)metadata.themes=[];
  if(extra.theme_ues?.length)metadata.theme_ues=[];
  for(const t of extra.themes||[]){
    metadata.themes.push(t);if(jsonbLength(metadata)>1000){metadata.themes.pop();break}
  }
  for(const t of extra.theme_ues||[]){
    metadata.theme_ues.push(t);if(jsonbLength(metadata)>1000){metadata.theme_ues.pop();break}
  }
  const body={event_type,resource_type,resource_id:feature,course_id:c?.id||null,session_id:sid,app_version:version,metadata};
  try{Promise.resolve(fetch(ENDPOINT,{method:'POST',headers:{apikey:API_KEY,'Content-Type':'application/json','Prefer':'return=minimal'},body:JSON.stringify(body),keepalive:true})).catch(()=>{});return true}catch{return false}
}
function activity(feature,action='open',courseId=null,extra={}){
  // Interface explicite : pas de transfert d'objet arbitraire fourni par une UI.
  const c=ref(courseId);
  return emit('resource_open','app',feature,action,c,{kind:extra.kind,medium:extra.medium});
}
function mode(){try{return (window.IFSI_PROGRESS_STORAGE||localStorage).getItem('ifsiabc_v7_mode')==='exam'?'exam':'train'}catch{return 'train'}}
function questionCourse(q){return ref(q?.courseId)||(!q?.courseId?fromLabel(q?.course):null)}
function selection(items){
  const list=Array.isArray(items)?items:[], resolved=list.map(questionCourse);
  const ids=uniq(resolved.filter(Boolean).map(c=>c.id)),ues=uniq(resolved.map(code).filter(Boolean));
  const allResolved=resolved.length>0&&resolved.every(Boolean), c=allResolved&&ids.length===1?ref(ids[0]):null;
  const pairs=new Map();
  list.forEach((q,i)=>{
    const cu=code(resolved[i]);if(!cu)return;
    let theme;try{theme=typeof qTheme==='function'?qTheme(q):q.theme}catch{theme=q.theme}
    if(typeof theme!=='string'||!theme.trim()||theme.length>120||/https?:|@|[\r\n]/i.test(theme))return;
    if(/^(all|général|general|tous les sous-thèmes)$/i.test(theme.trim()))return;
    const t={ue:cu,theme:theme.trim()};pairs.set(cu+'\u0000'+t.theme,t);
  });
  const themed=[...pairs.values()];
  return {c,extra:{count:list.length,ues:allResolved?ues:[],mixed:!allResolved||ids.length>1,
    // Preserve compatible historical theme arrays only for one verified course.
    themes:c?uniq(themed.map(x=>x.theme)):[],theme_ues:c?[]:themed}};
}
function qcmStart(items,{resume=false}={}){
  activeQcm=null;
  if(!Array.isArray(items)||!items.length)return;
  // Do not instrument an unpublished review or private-source workflow.
  if(items.some(q=>q?.reviewOnly===true||q?.private===true||q?.publicationPermitted===false))return;
  const a=selection(items);a.extra.mode=mode();activeQcm=a;
  if(resume)emit('resource_open','app','qcm','resume',a.c,a.extra);
  else emit('qcm_start','qcm','qcm','start',a.c,a.extra);
}
function qcmFinish(){
  const a=activeQcm;activeQcm=null;if(a)emit('qcm_finish','qcm','qcm','finish',a.c,a.extra);
}
function flashStart(cards,courseId=null,vocabulary=false){
  activeFlash=null;
  if(!cards?.length||cards.some(q=>q?.reviewOnly===true||q?.private===true||q?.publicationPermitted===false))return;
  const resolved=cards.map(q=>{const ids=uniq([q.courseId,...(Array.isArray(q.courseIds)?q.courseIds:[])].filter(Boolean));return ids.includes(courseId)&&ref(courseId)?[ref(courseId)]:ids.map(ref).filter(Boolean)});
  const allResolved=resolved.every(a=>a.length>0),all=resolved.flat(),ids=uniq(all.map(c=>c.id)),c=allResolved&&ids.length===1?ref(ids[0]):null;
  const ues=allResolved?uniq(all.map(code).filter(Boolean)):[];
  activeFlash={c,feature:vocabulary?'vocabulaire':'flashcards',extra:{count:cards.length,ues,mixed:!c}};
  emit('resource_open','app',activeFlash.feature,'start',c,activeFlash.extra);
}
function flashFinish(){const a=activeFlash;activeFlash=null;if(a)emit('resource_open','app',a.feature,'finish',a.c,a.extra)}
function vocalSelected(){vocalEvents.clear()}
function vocal(id,kind='play'){
  const v=window.IFSI_V73?.getVocals?.().find(x=>x.id===id);
  if(!v||!['play','fallback','open'].includes(kind)||v.reviewOnly===true||v.publicationPermitted===false)return;
  const c=ref(v.courseId)||fromLabel(v.course);
  const key=id+':'+kind;if(!c||vocalEvents.has(key))return;
  vocalEvents.add(key);
  emit(kind==='play'?'vocal_start':'resource_open',kind==='play'?'vocal':'app','vocaux',kind,c,{medium:kind==='play'?'local':v.driveId?'drive':'github'});
}
const screens={
  home:'home',courses74:'catalogue',sheets:'catalogue',infographics:'infographie',vocals:'vocaux',
  v81Hub:'revision',v8338Flashcards:'flashcards',ifsiExercises:['exercices','systeme_urinaire'],
  ifsiMathCases:'calculs',planningPromo:'calendrier',progress:'progression',favorites74:'favoris',
  settings87:'parametres',courseFollowup:'suivi_cours',anatomy82:'atlas',anatomy83:'atlas',
  v814RespAtlas:['atlas','systeme_respiratoire'],v815UrinaryAtlas:['atlas','systeme_urinaire'],
  v816EndocrineAtlas:['atlas','systeme_endocrinien'],v817ImmuneAtlas:['atlas','systeme_immunitaire'],
  v822NervousAtlas:['atlas','systeme_nerveux'],v823CardiovascularAtlas:['atlas','systeme_cardiovasculaire'],
  v824DigestiveAtlas:['atlas','systeme_digestif'],v829LocomotorAtlas:['atlas','appareil_locomoteur'],
  v8318MicroAtlas:['atlas','cellules_tissus'],vsensRespAtlas:['atlas','organes_des_sens_b11']
};
function observeScreens(){
  const host=document.querySelector('.app');if(!host||typeof MutationObserver!=='function')return;
  const observed=new WeakSet();let scheduled=false;
  const schedule=()=>{if(scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;scan()})};
  const changes=new MutationObserver(schedule);
  function scan(){
    const sections=[...host.children].filter(x=>x.tagName==='SECTION');
    for(const s of sections)if(!observed.has(s)){observed.add(s);changes.observe(s,{attributes:true,attributeFilter:['class','hidden']})}
    const visible=sections.filter(s=>!s.hidden&&!s.classList.contains('hidden')&&s.getClientRects().length);
    if(visible.length!==1)return;
    const id=visible[0].id;if(id===lastScreen)return;const previous=lastScreen;lastScreen=id;
    if(id==='result'){qcmFinish();return}
    if(id!=='quiz'&&previous==='quiz')activeQcm=null;
    if(id==='quiz'||id==='course74')return;
    const def=screens[id];if(!def)return;
    const [feature,cid]=Array.isArray(def)?def:[def,null];
    if(previous===null&&id==='home')return;
    activity(feature,'open',cid);
  }
  // Narrow observer: no monitoring of questions, answers, input, or inner DOM.
  changes.observe(host,{childList:true});scan();
}
function canonicalUrl(value){
  try{const u=new URL(value,location.href);
    if(u.hostname==='drive.google.com'){
      const m=u.pathname.match(/^\/file\/d\/([\w-]+)(?:\/|$)/);return m?'drive:'+m[1]:null;
    }
    if(u.origin===location.origin&&u.pathname.startsWith('/ifsi-abc-revisions/assets/')&&/\.(pdf|zip|html|webp|jpg|png)$/i.test(u.pathname))return u.pathname;
  }catch{}return null
}
function matchDocument(url){
  const key=canonicalUrl(url);if(!key)return null;
  const matches=[];
  const add=(value,feature,c)=>{if(canonicalUrl(value)===key)matches.push({feature,c})};
  try{for(const r of S||[])if(r.sourceStatus!=='archived'&&!r.accessRestricted&&!r.reviewOnly)add(r.url,'fiche_pdf',ref(r.courseId))}catch{}
  try{for(const r of I||[])if(r.sourceStatus!=='archived'&&!r.accessRestricted&&!r.reviewOnly){add(r.url,'infographie',ref(r.courseId));add(r.localImage?'./'+r.localImage:null,'infographie',ref(r.courseId))}}catch{}
  for(const c of courses()){
    add(c.officialSupportUrl,'support_officiel',c);add(c.qcmPdfUrl,'qcm_pdf',c);add(c.flashcardsPdfUrl,'flashcards_pdf',c);
    for(const d of c.additionalDocuments||[]){
      if(d.reviewOnly||d.publicationPermitted===false||/private|prive|confidentiel|interne|script|transcription|archive/i.test([d.type,d.label,d.status,d.visibility].join(' ')))continue;
      const feature=/qcm|quiz/i.test(d.type||'')?'qcm_pdf':/flashcard/i.test(d.type||'')?'flashcards_pdf':/support|official/i.test(d.type||'')?'support_officiel':/revision/i.test(d.type||'')?'fiche_pdf':'document';
      add(d.url,feature,c);
    }
  }
  if(!matches.length)return null;
  const ids=uniq(matches.map(x=>x.c?.id||null)),features=uniq(matches.map(x=>x.feature));
  // Ambiguous links are measured without attributing them to an arbitrary course.
  return {c:ids.length===1?ref(ids[0]):null,feature:features.length===1?features[0]:'document',medium:key.startsWith('drive:')?'drive':'github'};
}
function linkClick(e){
  const a=e.target.closest?.('a[href]');if(!a)return;
  if(!a.closest('#course74,#sheets,#infographics,#favorites74,#courses74,#vocals,#anatomy82,#anatomy83'))return;
  // Click on an approved catalogue link only. No raw URL or Drive ID is transmitted.
  const d=matchDocument(a.href);if(!d)return;
  const type=d.feature==='infographie'?'infographic':d.medium==='drive'?'sheet':'app';
  emit('resource_open',type,d.feature,a.hasAttribute('download')?'download':'open',d.c,{medium:d.medium});
}
function init(){
  $('v77Privacy')?.remove();
  if(!production())return;
  emit('app_open','app','home','open');
  document.addEventListener('click',linkClick,true);
  document.addEventListener('auxclick',e=>{if(e.button===1)linkClick(e)},true);
  observeScreens();
}
// Compatibility API: historical callers signalled QCM *before* begin() and
// sometimes supplied stale selection or scores. Only the engine hooks count.
function track(){return false}
window.IFSI_V77={version:VERSION,schema:SCHEMA,track,enabled,setEnabled,temporaryOptOut,activity,qcmStart,qcmFinish,flashStart,flashFinish,vocalSelected,vocal};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
