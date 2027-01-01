import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=fs.readFileSync('vocals-v73.js','utf8');
const catalogue=JSON.parse(fs.readFileSync('vocals.json','utf8'));
const entries=[catalogue[0],catalogue.find(x=>x.course!==catalogue[0].course),catalogue.at(-1)];
function boot(saved={},mirrors=null){
  const storage=new Map(Object.entries(saved)),nodes=new Map();
  const make=id=>({id,options:[],value:id==='vocalCourse'?'Toutes les matières':'',textContent:'',innerHTML:'',disabled:false,checked:false,currentTime:0,duration:100,paused:true,src:'',dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return true}},querySelectorAll(){return []},querySelector(){return null},setAttribute(){},removeAttribute(name){delete this[name]},load(){this.currentTime=0},pause(){this.paused=true},play(){this.paused=false;return Promise.resolve()},scrollIntoView(){},focus(){}});
  const listeners={};const context={console,Set,Map,JSON,Number,String,Array,Date,Promise,CustomEvent,fetch:async()=>({ok:true,json:async()=>entries}),localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},document:{getElementById:id=>{if(!nodes.has(id))nodes.set(id,make(id));return nodes.get(id)},querySelector:()=>null},window:{IFSI_AUDIO_MIRRORS:mirrors,dispatchEvent(){},addEventListener:(name,fn)=>{(listeners[name]??=[]).push(fn)},matchMedia:()=>({matches:false})},setInterval:()=>0,clearInterval(){}};
  const instrumented=source.replace('addStyles();injectUI();loadVocals();','').replace('window.IFSI_V73={',`V=${JSON.stringify(entries)};window.test={studentVocals,useDriveFallback,toggleArray,loadVocals,clearCatalogue:()=>V=[],handleVocalEnded,setAutoplay:value=>playlist.autoplay=value,addPlaylist,editPlaylist,playPlaylist,stepPlaylist,playVocal,clearFinishedPosition,restorePosition,rememberPosition,closePlayer,validState,renderPlaylist,getActive:()=>playlistActive};window.IFSI_V73={`);
  vm.runInNewContext(instrumented,context);
  return {retry:context.window.IFSI_RETRY_AUDIO,api:context.window.IFSI_V73,test:context.window.test,nodes,storage,listeners};
}
const b=boot(),{test,api,nodes}=b,ids=entries.map(x=>x.id);
for(const id of ids)test.addPlaylist(id);test.addPlaylist(ids[0]);
assert.deepEqual(Array.from(api.getPlaylist().ids),ids,'Mixed topics added once');
test.editPlaylist(ids[2],'up');assert.deepEqual(Array.from(api.getPlaylist().ids),[ids[0],ids[2],ids[1]]);
test.editPlaylist(ids[0],'up');assert.equal(api.getPlaylist().ids[0],ids[0]);
const restored=boot(Object.fromEntries(b.storage));assert.deepEqual(Array.from(restored.api.getPlaylist().ids),[ids[0],ids[2],ids[1]],'Order survives reload');
test.playPlaylist(ids[0]);assert.equal(api.getCurrentId(),ids[0]);assert.equal(test.getActive(),true);
test.restorePosition();const audio=nodes.get('vocalAudio');audio.currentTime=35;audio.paused=true;test.rememberPosition();
test.handleVocalEnded();assert.equal(api.getState().positions[ids[0]],0,'Finished position is reset');assert.equal(api.getCurrentId(),ids[2]);assert.equal(api.getState().positions[ids[0]],0,'Finished position is not overwritten by a source change');
test.rememberPosition();assert.equal(api.getState().positions[ids[2]],undefined,'No stale pause event overwrites next saved position');
test.restorePosition();audio.currentTime=35;audio.paused=true;test.rememberPosition();test.stepPlaylist(-1);test.stepPlaylist(1);test.restorePosition();assert.equal(audio.currentTime,35,'Resume previous item');test.stepPlaylist(-1);
test.stepPlaylist(1);test.stepPlaylist(1);test.stepPlaylist(1,true);assert.equal(api.getCurrentId(),ids[1]);assert.equal(nodes.get('vocalPlaylistMessage').textContent,'Playlist terminée.');
test.playVocal(ids[0]);test.stepPlaylist(1,true);assert.equal(api.getCurrentId(),ids[0],'Individual listening does not advance the playlist');
test.playPlaylist(ids[0]);test.editPlaylist(ids[0],'remove');assert.equal(test.getActive(),false);test.stepPlaylist(1,true);assert.equal(api.getCurrentId(),ids[0],'Removing current item never jumps to an unrelated track');
test.playPlaylist(ids[2]);test.closePlayer();assert.equal(test.getActive(),false);assert.equal(api.getCurrentId(),null);
test.playPlaylist(ids[2]);test.setAutoplay(false);test.handleVocalEnded();assert.equal(api.getCurrentId(),ids[2],'Automatic advancement can be disabled');
const bad=boot({ifsiabc_audio_playlist_v1:'{"ids":["gone",null,3,"gone"],"autoplay":false}'});bad.test.validState();assert.equal(bad.api.getPlaylist().ids.length,0);assert.equal(bad.api.getPlaylist().autoplay,false);
assert.equal(boot({ifsiabc_audio_playlist_v1:'broken'}).api.getPlaylist().ids.length,0);
const mediaBase='https://quentinlemaire92220-alt.github.io/ifsi-abc-audio/audio/';
let copiesAvailable=true;
const mirrored=boot({}, {sourceFor:v=>copiesAvailable&&ids.slice(0,2).includes(v.id)?mediaBase+v.id+'.m4a':null,durationFor:()=>480.64});
mirrored.test.addPlaylist(ids[0]);mirrored.test.addPlaylist(ids[1]);mirrored.test.playPlaylist(ids[0]);assert.equal(mirrored.nodes.get('vocalAudio').src,mediaBase+ids[0]+'.m4a');
mirrored.test.handleVocalEnded();assert.equal(mirrored.api.getCurrentId(),ids[1]);assert.equal(mirrored.nodes.get('vocalAudio').src,mediaBase+ids[1]+'.m4a','Fin réelle : sélectionner la copie du thème suivant');
copiesAvailable=false;mirrored.test.playVocal(ids[0]);assert.ok(mirrored.nodes.get('vocalAudio').src.includes('drive.usercontent.google.com'),'Secours natif conservé sans copie');copiesAvailable=true;
mirrored.api.getVocals()[0].localAudio='./assets/audio/retained.mp3';mirrored.test.playVocal(ids[0]);assert.equal(mirrored.nodes.get('vocalAudio').src,'./assets/audio/retained.mp3','Une ressource locale existante reste prioritaire');
let resolveReady;const delayedReady=new Promise(resolve=>{resolveReady=resolve});const delayed=boot({}, {ready:delayedReady,sourceFor:()=>null,durationFor:()=>null});delayed.test.clearCatalogue();const loading=delayed.test.loadVocals();await Promise.resolve();await Promise.resolve();assert.equal(delayed.api.getVocals().length,0,'Ne pas exposer les vocaux avant la préparation des copies');resolveReady(true);await loading;assert.equal(delayed.api.getVocals().length,entries.length);
console.log('PASS playlist : matières mixtes, dédoublonnage, ordre, suppression, persistance, reprise, navigation, fin de liste, lecture individuelle et stockage invalide.');

// Le stockage peut être saturé ou interdit par le navigateur.
const blocked=boot(),store=blocked.storage;
store.set=()=>{throw Error('quota')};
blocked.test.addPlaylist(ids[0]);blocked.api.toggleFavorite(ids[1]);
assert.equal(blocked.retry(),false);
delete store.set;
assert.equal(blocked.retry(),true);
assert.deepEqual(JSON.parse(store.get('ifsiabc_audio_playlist_v1')).ids,[ids[0]]);
assert.ok(JSON.parse(store.get('ifsiabc_vocals_v1')).favorites.includes(ids[1]));
assert.equal(blocked.nodes.get('vocalStorageWarning').textContent,'');
const full=boot();
full.storage.set=()=>{throw Error('QuotaExceededError')};
full.test.addPlaylist(ids[0]);full.test.addPlaylist(ids[1]);
full.test.playPlaylist(ids[0]);full.api.toggleFavorite(ids[0]);
assert.ok(full.api.getState().favorites.includes(ids[0]));
assert.match(full.nodes.get('vocalStorageWarning').textContent,/session/);
full.test.restorePosition();
full.nodes.get('vocalAudio').currentTime=37;
full.listeners.pagehide[0]();
assert.equal(full.api.getState().positions[ids[0]],37);
full.test.handleVocalEnded();
assert.equal(full.api.getCurrentId(),ids[1]);
const protectedState=boot({ifsiabc_vocals_v1:JSON.stringify({favorites:[ids[0]],positions:[]}),ifsiabc_audio_playlist_v1:JSON.stringify({ids})});
protectedState.test.clearCatalogue();
protectedState.test.validState();
assert.deepEqual(Array.from(protectedState.api.getPlaylist().ids),ids);
assert.ok(protectedState.api.getState().favorites.includes(ids[0]));
assert.ok(!Array.isArray(protectedState.api.getState().positions));

const initial={
 ifsiabc_vocals_v1:JSON.stringify({favorites:['absent'],listened:['absent'],lastId:'absent',positions:{absent:55}}),
 ifsiabc_audio_playlist_v1:JSON.stringify({ids:[ids[0],'absent']})
};
const partial=boot(initial);
partial.test.validState();
assert.deepEqual(Object.fromEntries(partial.storage),initial);
assert.deepEqual(Array.from(partial.api.getPlaylist().ids),[ids[0]]);
partial.test.addPlaylist(ids[1]);
partial.test.toggleArray('favorites',ids[1]);
const saved=JSON.parse(partial.storage.get('ifsiabc_vocals_v1'));
assert.deepEqual(saved.favorites,['absent',ids[1]]);
assert.deepEqual(saved.listened,['absent']);
assert.equal(saved.lastId,'absent');
assert.equal(saved.positions.absent,55);
assert.deepEqual(JSON.parse(partial.storage.get('ifsiabc_audio_playlist_v1')).ids,[ids[0],'absent',ids[1]]);

// Les originaux privés ne doivent jamais devenir des liens de secours étudiants.
const restrictedAudio=catalogue.filter(v=>/^(?:calculs_doses_mathematiques_p01_vocal_0[1-8]|hepatites_virales_0[12]|d1_communication_td1_p01_vocal_0[12]|d1_bientraitance_p01_vocal_01|d1_relation_soignant_soigne_ecoute_active_p01_vocal_01)$/.test(v.id));
assert.equal(restrictedAudio.length,14);
const clean=boot(), live=clean.test.studentVocals(restrictedAudio);
clean.api.getVocals().push(...live);
for(const v of live){
 assert.equal(v.driveId,null);
 clean.test.playVocal(v.id);
 const player=clean.nodes.get('vocalAudio');
 assert.match(player.src,/^(?:\.\/assets\/audio\/|https:\/\/quentinlemaire92220-alt\.github\.io\/ifsi-abc-audio(?:-2)?\/).*\.mp3$/);
 assert.equal(clean.nodes.get('vocalDrive').href,player.src);
 clean.test.restorePosition();
 player.currentTime=32;
 clean.test.useDriveFallback(v.id);
 assert.equal(clean.nodes.get('vocalFrame').src,'about:blank');
 assert.match(clean.nodes.get('vocalFallbackBtn').textContent,/Réessayer/);
 clean.test.playVocal(v.id);
 clean.test.restorePosition();
 assert.equal(player.currentTime,32);
}
const shared=catalogue.find(v=>v.driveId&&!restrictedAudio.includes(v));
assert.equal(clean.test.studentVocals([shared])[0].driveId,shared.driveId);
console.log('PASS 14 MP3 publics, reprise et secours sans lien privé même sans manifeste.');

// Les téléphones peuvent ne signaler aucune seconde multiple de cinq.
const mobile=boot();
mobile.test.playVocal(ids[0]);mobile.test.restorePosition();
const track=mobile.nodes.get('vocalAudio');
track.currentTime=6.7;mobile.test.rememberPosition();
assert.equal(mobile.api.getState().positions[ids[0]],6);
track.currentTime=8;mobile.test.rememberPosition();
assert.equal(mobile.api.getState().positions[ids[0]],6);
track.currentTime=13.1;mobile.test.rememberPosition();
assert.equal(mobile.api.getState().positions[ids[0]],13);
track.currentTime=14;mobile.listeners.pagehide[0]();
const reopened=boot(Object.fromEntries(mobile.storage));
reopened.test.playVocal(ids[0]);reopened.test.restorePosition();
assert.equal(reopened.nodes.get('vocalAudio').currentTime,14);
console.log('PASS reprise mobile après événements espacés et fermeture de page.');
