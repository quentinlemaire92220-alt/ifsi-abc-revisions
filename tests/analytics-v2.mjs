import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=fs.readFileSync('analytics-v77.js','utf8');
const registry=JSON.parse(fs.readFileSync('course-registry-v741.json')).courses;
const classification=fs.readFileSync('course-classification.js','utf8');
function boot({host='quentinlemaire92220-alt.github.io',online=true,optout=false,denied=false}={}){
 const events=[],listeners={},storage=new Map(optout?[['ifsiabc_analytics_optout_v1','1']]:[]),ss=new Map();
 const store={getItem:k=>{if(denied)throw Error('denied');return storage.get(k)||null},setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 const loc=new URL('https://'+host+'/ifsi-abc-revisions/');
 const doc={readyState:'complete',getElementById:()=>null,querySelector:()=>null,addEventListener:(k,cb)=>listeners[k]=cb};
 const window={IFSI_APP_VERSION:'8.30.230',IFSI_V741:{getRegistry:()=>({courses:registry}),courseIdForLabel:l=>registry.find(c=>c.label===l)?.id},IFSI_V73:{getVocals:()=>[{id:'test-vocal',courseId:'systeme_urinaire'},{id:'private',reviewOnly:true,courseId:'systeme_urinaire'}]}};
 const ctx={window,document:doc,URL,location:loc,localStorage:store,sessionStorage:{getItem:k=>ss.get(k),setItem:(k,v)=>ss.set(k,v),removeItem:k=>ss.delete(k)},crypto:{randomUUID:()=> 'deb11111-2222-4333-8444-555555555555'},navigator:{onLine:online},fetch:(url,opts)=>{assert.match(url,/\/rest\/v1\/analytics_events$/);events.push(JSON.parse(opts.body));return Promise.resolve({ok:true})},S:[{courseId:'systeme_urinaire',url:'https://drive.google.com/file/d/FIXTURE_ID/view',resourceId:'not-sent'},{courseId:'biomolecules',url:'https://'+host+'/ifsi-abc-revisions/assets/fake.pdf'}],I:[],queueMicrotask,MutationObserver:class{}};
 vm.createContext(ctx);vm.runInContext(classification,ctx);vm.runInContext(source,ctx);return {api:window.IFSI_V77,events,ctx,listeners,storage};
}
const {api,events,ctx,listeners,storage}=boot();
assert.equal(events[0].event_type,'app_open');assert.equal(events[0].app_version,'8.30.230');assert.equal(events[0].course_id,null);
api.track('qcm_start',{metadata:{correct:99,course_id:'stale'}});assert.equal(events.length,1);
const q=(courseId,theme)=>({courseId,theme,question:'SECRET_PROMPT',answers:[1],explanation:'SECRET_ANSWER'});
api.qcmStart([q('systeme_urinaire','Rein'),q('systeme_urinaire','Rein')]);api.qcmFinish();api.qcmFinish();
assert.equal(events.length,3);assert.equal(events[1].metadata.ue,'B1.1');assert.equal(events[1].course_id,'systeme_urinaire');
assert.deepEqual(events[1].metadata.themes,['Rein']);assert.equal(events[1].metadata.count,2);assert.equal(events[2].event_type,'qcm_finish');
storage.set('ifsiabc_v7_mode','exam');
api.qcmStart([q('systeme_urinaire','Filtration'),q('droits_patients','Consentement')]);assert.equal(events.at(-1).metadata.mode,'exam');
assert.equal(events.at(-1).course_id,null);assert.deepEqual(events.at(-1).metadata.ues,['B1.1','A2.1']);
assert.deepEqual(events.at(-1).metadata.theme_ues,[{ue:'B1.1',theme:'Filtration'},{ue:'A2.1',theme:'Consentement'}]);
api.qcmFinish();api.qcmStart([q('systeme_urinaire','Filtration')],{resume:true});assert.equal(events.at(-1).event_type,'resource_open');assert.equal(events.at(-1).metadata.action,'resume');api.qcmFinish();
api.qcmStart([q('id-unknown','PRIVATE_TEXT')]);assert.equal(events.at(-1).course_id,null);assert.equal(events.at(-1).metadata.themes,undefined);api.qcmFinish();
const beforePrivate=events.length;api.qcmStart([{...q('systeme_urinaire','Not public'),reviewOnly:true}]);assert.equal(events.length,beforePrivate);
api.flashStart([q('systeme_urinaire','Rein')],'systeme_urinaire');api.flashFinish();api.flashFinish();assert.equal(events.at(-1).metadata.feature,'flashcards');assert.equal(events.at(-1).metadata.action,'finish');
api.flashStart([{courseIds:['systeme_urinaire','droits_patients']}]);assert.deepEqual(events.at(-1).metadata.ues,['B1.1','A2.1']);assert.equal(events.at(-1).course_id,null);api.flashFinish();
api.flashStart([{courseIds:['systeme_urinaire','droits_patients']}],'droits_patients',true);assert.equal(events.at(-1).metadata.ue,'A2.1');assert.equal(events.at(-1).metadata.feature,'vocabulaire');api.flashFinish();
api.qcmStart([q('systeme_urinaire','Rein')]);const beforeBlocked=events.length;api.qcmStart([{...q('systeme_urinaire','Privé'),reviewOnly:true}]);api.qcmFinish();assert.equal(events.length,beforeBlocked);
api.activity('vocabulaire','open','systeme_urinaire',{correct:14,email:'SECRET'});
api.activity('exercices','finish','systeme_urinaire',{kind:'diagram',correct:5});api.activity('calculs','start','calculs_doses_mathematiques',{kind:'math_case'});
api.activity('calendrier');api.activity('progression');api.activity('atlas','open','appareil_locomoteur');
const vBefore=events.length;api.vocal('test-vocal');api.vocal('test-vocal');api.vocal('private');assert.equal(events.length,vBefore+1);assert.equal(events.at(-1).event_type,'vocal_start');
api.vocalSelected();api.vocal('test-vocal','fallback');assert.equal(events.at(-1).metadata.action,'fallback');assert.equal(events.at(-1).event_type,'resource_open');
function click(href,inside=true){const a={href,closest:()=>inside?{}:null,hasAttribute:()=>false};listeners.click({target:{closest:()=>a}})}
click('https://drive.google.com/file/d/FIXTURE_ID/view?foo=secret');assert.equal(events.at(-1).resource_type,'sheet');assert.equal(events.at(-1).metadata.medium,'drive');assert.equal(events.at(-1).course_id,'systeme_urinaire');
click('https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/fake.pdf');assert.equal(events.at(-1).resource_type,'app');assert.equal(events.at(-1).metadata.feature,'fiche_pdf');assert.equal(events.at(-1).course_id,'biomolecules');
const before=events.length;click('https://drive.google.com/file/d/PRIVATE_UNKNOWN/view');click('https://drive.google.com/file/d/FIXTURE_ID/view',false);assert.equal(events.length,before);
api.qcmStart(Array.from({length:60},(_,i)=>q('systeme_urinaire','Thème '+i+' '+ 'a'.repeat(100))));assert.ok(JSON.stringify(events.at(-1).metadata).length<=1000);
api.qcmStart(Array.from({length:100},(_,i)=>q(i%2?'systeme_urinaire':'droits_patients','T'+i)));
const pgText=x=>Array.isArray(x)?'['+x.map(pgText).join(', ')+']':x&&typeof x==='object'?'{'+Object.entries(x).map(([k,v])=>JSON.stringify(k)+': '+pgText(v)).join(', ')+'}':JSON.stringify(x);
assert.ok(pgText(events.at(-1).metadata).length<=1000);
api.setEnabled(false);const after=events.length;api.activity('home');api.qcmFinish();api.vocal('test-vocal');assert.equal(events.length,after);
assert.equal(boot({host:'localhost'}).events.length,0);assert.equal(boot({online:false}).events.length,0);assert.equal(boot({optout:true}).events.length,0);assert.equal(boot({denied:true}).events.length,0);
for(const ev of events){assert.ok(['app_open','qcm_start','qcm_finish','resource_open','vocal_start'].includes(ev.event_type));assert.ok(['app','qcm','sheet','infographic','vocal'].includes(ev.resource_type));assert.ok(JSON.stringify(ev.metadata).length<=1000);assert.equal(ev.app_version,'8.30.230');assert.equal(ev.metadata.schema,2);assert.ok(!/SECRET|FIXTURE_ID|PRIVATE_UNKNOWN|not-sent|correct|answer|email|https?:/i.test(JSON.stringify(ev)));assert.ok(ev.course_id===null||registry.some(c=>c.id===ev.course_id));}
console.log('PASS Analytics V2 — versions réelles, modes, UE, thèmes multi-UE, parcours, PDF Drive/GitHub, confidentialité, hors ligne et opt-out ('+events.length+' événements simulés)');

// A full store can remain readable. A rejected preference write must not permit reporting.
const capped=boot();
const saveConsent=capped.ctx.localStorage.setItem;
capped.ctx.localStorage.setItem=()=>{throw Error('quota')};
capped.api.setEnabled(false);
assert.equal(capped.api.enabled(),false);
assert.equal(capped.api.temporaryOptOut(),true);
const beforeDenied=capped.events.length;
capped.api.qcmStart([q('systeme_urinaire','Rein')]);capped.api.qcmFinish();
assert.equal(capped.events.length,beforeDenied);
capped.api.setEnabled(true);
assert.equal(capped.api.enabled(),false);
capped.ctx.localStorage.setItem=saveConsent;
capped.api.setEnabled(false);
assert.equal(capped.api.temporaryOptOut(),false);
assert.equal(capped.storage.get('ifsiabc_analytics_optout_v1'),'1');
assert.equal(capped.api.enabled(),false);
