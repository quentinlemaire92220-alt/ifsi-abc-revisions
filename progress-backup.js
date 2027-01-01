(()=>{
'use strict';
// The journal is outside the export namespace. Only keys present in the
// incoming file are replaced. Device consent and private packs stay local.
const journal='ifsi-abc:restore:pending', previous='ifsi-abc:restore:previous';
const format='ifsiabc-local-backup';
const portable=k=>/^ifsiabc_[a-z0-9_]+$/.test(k)&&!/(?:private|analytics|review_url|tnr_probe|snapshot|changes_pending)/.test(k);
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const ids=x=>Array.isArray(x)&&x.every(v=>typeof v==='string'||Number.isSafeInteger(v));
function check(ok){if(!ok)throw Error('Sauvegarde invalide ou incompatible.')}
function validate(k,v){
 check(typeof v==='string');
 if(/^ifsiabc_(?:planning_\w+|followup_group_v1|v72_(?:dark|difficulty|timer|timer_start)|v7_mode|v830_locomotor_last_v1)$/.test(k))return;
 const x=JSON.parse(v,(key,value)=>{
  check(!['__proto__','prototype','constructor'].includes(key)&&!/[<>]/.test(key));
  if(typeof value==='string')check(!/<[!/a-z]/i.test(value));
  return value;
 });
 if(k.endsWith('_stats')){
  check(record(x)&&Number.isSafeInteger(x.answered)&&Number.isSafeInteger(x.correct)&&
   x.answered>=x.correct&&x.correct>=0&&ids(x.errors)&&record(x.themes));
 }else if(/_(?:favorites|favs)_v1$/.test(k))check(ids(x));
 else if(k==='ifsiabc_flashcards_v1')check(record(x)&&record(x.cards));
 else if(k==='ifsiabc_resume_v1'||k==='ifsiabc_audio_playlist_v1')check(record(x)&&ids(x.ids));
 else if(k==='ifsiabc_vocals_v1')check(record(x)&&ids(x.listened)&&ids(x.favorites));
 else if(k==='ifsiabc_v72_history')check(Array.isArray(x)&&x.every(record));
 else check(record(x));
}
function parse(p){
 check(record(p));
 const legacy=!Object.hasOwn(p,'format')&&/^8\.\d+(?:\.\d+)?$/.test(p.version)&&typeof p.exportedAt==='string';
 check(legacy||p.format===format&&p.version===1);
 const source=legacy?p.localStorage:p.values;
 check(record(source));
 const values={};
 for(const [key,value] of Object.entries(source)){
  check(/^ifsiabc_[a-z0-9_]+$/.test(key)&&typeof value==='string');
  if(!portable(key))continue;
  validate(key,value);
  values[key]=value;
 }
 check(Object.keys(values).length);
 return values;
}
function snapshot(){
 const values={};
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i);
  if(portable(k))values[k]=localStorage.getItem(k);
 }
 for(const [k,v] of window.IFSI_PROGRESS_STORAGE?.pendingEntries?.()||[]){
  if(portable(k)){if(v===null)delete values[k];else values[k]=v}
 }
 if(window.IFSI_AUDIO_PENDING?.()){
  const audio=window.IFSI_AUDIO_EXPORT?.();
  check(Array.isArray(audio)&&audio.length>0);
  for(const [k,v] of audio){
   check(k==='ifsiabc_vocals_v1'||k==='ifsiabc_audio_playlist_v1');
   validate(k,v);values[k]=v;
  }
 }
 return {app:'IFSI ABC Révisions',format,version:1,exportedAt:new Date().toISOString(),values};
}
function write(values){
 check(record(values));
 for(const [k,v] of Object.entries(values))check(portable(k)&&(v===null||typeof v==='string'));
 for(const [k,v] of Object.entries(values)){
  if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
  if(localStorage.getItem(k)!==v)throw Error('Écriture refusée');
 }
}
function recover(){
 const raw=localStorage.getItem(journal);
 if(raw===null)return;
 write(JSON.parse(raw));
 localStorage.removeItem(journal);
}
function replace(values){
 check(!window.IFSI_PROGRESS_STORAGE?.pendingEntries?.().length&&!window.IFSI_AUDIO_PENDING?.());
 check(localStorage.getItem(journal)===null);
 const before=Object.fromEntries(Object.keys(values).map(k=>[k,localStorage.getItem(k)]));
 const raw=JSON.stringify(before);
 localStorage.setItem(journal,raw);
 try{
  write(values);
  localStorage.setItem(previous,raw);
  localStorage.removeItem(journal);
 }catch(error){recover();throw error}
}
function download(){
 try{
  const p=snapshot();
  parse(p);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}));
  a.download='IFSI_ABC_progression_'+p.exportedAt.slice(0,10)+'.json';
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);
 }catch{alert('Export impossible. Vérifie le stockage et les données de progression.')}
}
function restore(values){
 if(window.IFSI_PROGRESS_STORAGE?.pendingEntries?.().length||window.IFSI_AUDIO_PENDING?.()){
  alert('Des modifications ne sont pas enregistrées. Libère de l’espace avant de restaurer.');return;
 }
 if(!confirm('Ferme les autres onglets IFSI ABC. Remplacer les données présentes dans la sauvegarde et conserver les autres ?'))return;
 try{
  replace(values);
  if(typeof indexedDB==='undefined')location.reload();
  else Promise.race([sync(Object.keys(values)),new Promise(resolve=>setTimeout(resolve,3000))])
   .finally(()=>location.reload());
 }
 catch{alert('Restauration interrompue. Vérifie l’espace disponible et recharge l’application avant de continuer.')}
}
async function load(e){
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 try{restore(parse(JSON.parse(await file.text())))}
 catch{alert('Sauvegarde invalide ou incompatible. Aucune donnée remplacée.')}
}
try{recover()}catch{
 try{if(localStorage.getItem(journal))alert('Récupération incomplète. Libère de l’espace puis recharge cette page.')}catch{}
}
// First migration step. Keep synchronous reads and all existing local keys.
// IndexedDB stores only revision data. Restoring it always needs confirmation.
const mirrored=/^ifsiabc_(?:stats|favorites_v1|resume_v1|flashcards_v1|vocals_v1|audio_playlist_v1|v74_resource_favorites_v1|v72_history|v75_review_v1|v81_activity_v1|exercise_progress_v1|math_cases_progress_v1|pathologies_progress_v1|\w+_favs_v1|\w+_mastery_v1)$/;
let connection;
function database(){
 if(connection)return connection;
 connection=new Promise((resolve,reject)=>{
  const req=indexedDB.open('ifsiabc-revisions-local',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('progress');
  req.onerror=()=>reject(req.error);
  req.onblocked=()=>reject(Error('Copie indisponible'));
  req.onsuccess=()=>{
   const db=req.result;
   db.onversionchange=()=>{db.close();connection=null};
   db.onclose=()=>{connection=null};
   resolve(db);
  };
 }).catch(error=>{connection=null;throw error});
 return connection;
}
async function transact(mode,run){
 const db=await database();
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('progress',mode);
  tx.onabort=()=>reject(tx.error||Error('Transaction interrompue'));
  const result=run(tx.objectStore('progress'));
  tx.oncomplete=()=>resolve(result?.result);
 });
}
// Preserve the last good copy for a damaged section without blocking the others.
// Keep a small, disposable buffer for a synchronous last write, even on a hard close.
// It is outside the export namespace. Never evict student data.
const reserve='ifsi-abc:progress:reserve';
// The normal mirror re-reads localStorage at startup. Keep rejected revisions
// separately so that the last durable value cannot overwrite them during boot.
async function rescue(key,value){
 if(typeof indexedDB==='undefined'||!mirrored.test(key)||!portable(key))return;
 try{
  validate(key,value);
  const base=localStorage.getItem(key);
  await transact('readwrite',store=>{
   if(localStorage.getItem(journal)===null&&localStorage.getItem(key)===base)
    store.put({pendingKey:key,base,value,at:Date.now()},'pending:'+key);
  });
 }catch{incomplete.add(key)}
}
function persist(key,value){
 try{writeWithReserve(key,value)}
 catch(error){void rescue(key,value);throw error}
}
function writeWithReserve(key,value){
 try{localStorage.setItem(key,value)}
 catch(error){
  if(error.name!=='QuotaExceededError'||!mirrored.test(key)||localStorage.getItem(reserve)===null)throw error;
  localStorage.removeItem(reserve);
  localStorage.setItem(key,value);
 }
}
function retryPending(){
 window.IFSI_PROGRESS_STORAGE?.retry?.();
 window.IFSI_RETRY_AUDIO?.();
}
window.addEventListener?.('pagehide',retryPending);
window.addEventListener?.('pageshow',retryPending);
globalThis.document?.addEventListener?.('freeze',retryPending);
if(typeof indexedDB!=='undefined'){
 try{
  if(localStorage.getItem(reserve)===null&&localStorage.getItem(journal)===null)
   localStorage.setItem(reserve,'0'.repeat(65536));
 }catch{}
}
const incomplete=new Set();
async function sync(keys,collecting=false){
 try{
  const selected=keys.filter(k=>mirrored.test(k)&&portable(k));
  if(!selected.length)return;
  const saved=[],invalid=[];
  await transact('readwrite',store=>{
   // Re-read after opening the database so a late callback cannot replay stale data.
   if(localStorage.getItem(journal)!==null)throw Error('Import en cours');
   const entries=selected.map(k=>[k,localStorage.getItem(k)]);
   for(const [k,v] of entries){
    if(v!==null){
     try{validate(k,v)}catch{invalid.push(k);continue}
    }
    if(!collecting)store.delete('pending:'+k);
    if(v===null)store.delete(k);
    else store.put({key:k,value:v},k);
    saved.push(k);
   }
   if(saved.length)store.put({at:Date.now()},'updated');
  });
  for(const k of saved)incomplete.delete(k);
  for(const k of invalid)incomplete.add(k);
 }catch{for(const k of keys)incomplete.add(k)}
}
async function readCopy(){
 const rows=await transact('readonly',store=>store.getAll());
 const values=Object.fromEntries(rows.filter(r=>mirrored.test(r.key)).map(r=>[r.key,r.value]));
 let recovered=0;
 for(const {pendingKey:k,base,value} of rows){
  if(!k||!portable(k)||!mirrored.test(k)||localStorage.getItem(k)!==base)continue;
  validate(k,value);
  values[k]=value;
  recovered++;
 }
 return {values,recovered,at:rows.find(r=>!r.pendingKey&&r.at)?.at};
}
async function copyPanel(button,label){
 try{
  const {values,at,recovered}=await readCopy();
  const exists=Object.keys(values).length>0;
  button.hidden=!exists;
  label.textContent=recovered?'Copie de secours disponible après un refus d’écriture. Libère de l’espace et vérifie ta sauvegarde avant de restaurer.':incomplete.size?'Copie locale incomplète. Certaines données peuvent être anciennes. Vérifie le stockage avant de restaurer.':
   exists?'Copie sur cet appareil du '+new Date(at).toLocaleString('fr-FR')+'.':'La première révision créera une copie sur cet appareil.';
  button.onclick=async()=>{
   try{
    const copy=await readCopy();
    restore(parse({format,version:1,values:copy.values}));
   }catch{alert('Copie indisponible. Utilise une sauvegarde exportée.')}
  };
 }catch{button.hidden=true;label.textContent='Copie locale indisponible. Tu peux toujours exporter un fichier.'}
}
if(typeof indexedDB!=='undefined'){
 try{
  // Legacy modules such as atlas favorites still write directly to localStorage.
  // Leave the copy recoverable when the primary data is missing.
  const collect=()=>{
   try{void sync(Object.keys(localStorage).filter(k=>mirrored.test(k)),true);incomplete.delete('storage')}
   catch{incomplete.add('storage')}
  };
  collect();
  document.addEventListener('visibilitychange',()=>{retryPending();if(document.hidden)collect()});
 }catch{incomplete.add('storage')}
}
window.IFSI_BACKUP={persist,download,load,snapshot,parse,replace,sync,copyPanel,
 hasPrevious(){try{return !!localStorage.getItem(previous)}catch{return false}},
 undo(){restore(JSON.parse(localStorage.getItem(previous)))}
};
})();
