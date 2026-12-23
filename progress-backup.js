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
  if(window.IFSI_AUDIO_PENDING?.())throw Error('Audio');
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
 try{replace(values);location.reload()}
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
window.IFSI_BACKUP={download,load,snapshot,parse,replace,
 hasPrevious(){try{return !!localStorage.getItem(previous)}catch{return false}},
 undo(){restore(JSON.parse(localStorage.getItem(previous)))}
};
})();
