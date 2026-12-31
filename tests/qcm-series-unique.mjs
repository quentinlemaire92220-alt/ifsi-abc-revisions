import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {runtimeDeck} from './flashcards-runtime-fixture.mjs';

const read=file=>fs.readFileSync(file,'utf8');
const {questions:Q,deck}=await runtimeDeck();
const world=Q.filter(q=>q.courseId==='sante_mondiale_sante_france');
const bank=JSON.stringify(Q),cards=JSON.stringify(deck);
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const window={IFSI_PROGRESS_STORAGE:storage,IFSI_QCM_LOAD:{status:'ready'}};
vm.runInNewContext(read('course-classification.js'),{window});
const {distinct,count}=window.IFSI_QCM_SERIES;
const signature=q=>JSON.stringify([q.question,q.choices,q.answers]);
const groups=new Map();
for(const q of world){
 const key=signature(q);
 if(!groups.has(key))groups.set(key,[]);
 groups.get(key).push(q);
}
// La banque documentaire reste intacte. Tester aussi le jeu réellement présenté.
const practice=new Map((await runtimeDeck({practice:true})).questions.map(q=>[q.id,q]));
const pairs=[...groups.values()].filter(g=>g.length===2);
assert.equal(pairs.length,42);
assert.equal(count(world),world.length-42);
assert.equal(count(Q),Q.length-42);
assert.equal(distinct(Q).filter(q=>q.courseId!==world[0].courseId).length,Q.length-world.length);
for(const pair of pairs){
 const full=pair.find(x=>x.id.startsWith('smf_')),short=pair.find(x=>x.id.startsWith('c11_'));
 assert.ok(full.explanation.includes(short.explanation));
 const shownFull=practice.get(full.id),shownShort=practice.get(short.id);
 assert.equal(signature(shownFull),signature(shownShort),short.id);
 assert.equal(shownFull.difficulty,shownShort.difficulty,short.id);
 assert.equal(distinct([shownFull,shownShort]).length,1);
 for(const list of [pair,[...pair].reverse()]){
  assert.equal(distinct(list).length,1);assert.equal(distinct(list)[0],full);
 }
 assert.equal(distinct([short])[0],short);
 for(const change of [{answers:[99]},{question:short.question+' ?'},{choices:[...short.choices].reverse()},{courseId:'other'},{id:'other'}])
  assert.equal(count([full,{...short,...change}]),2);
}
const [a,b]=pairs[0];
data.set('ifsiabc_favorites_v1',JSON.stringify([b.id]));
assert.equal(distinct([a,b])[0],b);
data.set('ifsiabc_stats',JSON.stringify({errors:[a.id]}));
assert.equal(distinct([b,a])[0],a);
data.clear();
data.set('ifsiabc_stats',JSON.stringify({v7QuestionStats:{[a.id]:{answered:1}}}));
assert.equal(distinct([a,b])[0],b);
data.clear();
const nodes={},document={getElementById:id=>nodes[id]??={}};
let session;
const ctx={window,document,Q,localStorage:storage,shuffle:items=>[...items].reverse(),begin:items=>{session=items}};
const access=read('v8357-qcm-access.js');
vm.runInNewContext(access.slice(0,access.indexOf('function css(){'))+'window.test={state,pool,start,populate};})();',ctx);
const hub=window.test;
Object.assign(hub.state,{course:world[0].courseId,mode:'exam',count:'all'});
hub.populate();hub.start();
assert.equal(hub.pool().length,world.length);
assert.equal(session.length,world.length-42);
assert.equal(new Set(session.map(signature)).size,session.length);
assert.ok(nodes.v8357Available.textContent.includes(session.length+' sans répétition'));
assert.equal(data.get('ifsiabc_v7_mode'),'exam');
for(const n of [10,20,30,50]){
 hub.state.count=String(n);hub.start();assert.equal(session.length,n);
 assert.equal(new Set(session.map(signature)).size,n);
}
const different=pairs.find(([a,b])=>a.theme!==b.theme);
hub.state.theme=different[1].theme;hub.state.count='all';hub.start();
assert.ok(session.includes(different[1]));assert.ok(session.every(q=>q.theme===hub.state.theme));
const themes=read('v79-themes.js');
vm.runInNewContext(themes.slice(0,themes.indexOf('function clearCourseCustomizer'))+'window.launch=startCustom;})();',ctx);
window.launch(world[0].course,{count:999,mode:'train'});
assert.equal(session.length,world.length-42);
window.launch(world[0].course,{count:999,themes:[different[1].theme]});
assert.ok(session.includes(different[1]));
assert.ok(session.every(q=>q.theme===different[1].theme));
const resume=read('v7-local.js');
const old={ids:[a.id,b.id],index:1,mode:'exam',examAnswers:{[a.id]:[2]}};
const saved={Q,window:{},resume:()=>old,setMode(){},show(){},draw(){},saveExamResume(){}};
vm.runInNewContext(resume.slice(resume.indexOf('function resumeV7(){'),resume.indexOf('window.resumeSession=resumeV7;'))+'resumeV7()',saved);
assert.deepEqual(saved.session.map(q=>q.id),old.ids);
assert.equal(saved.i,1);assert.deepEqual(saved.examAnswers,old.examAnswers);
assert.equal(JSON.stringify(Q),bank);assert.equal(JSON.stringify(deck),cards);
console.log('PASS : '+world.length+' entrées, '+count(world)+' questions distinctes, 42 paires, filtres, favoris, erreurs, tailles et reprise exacte.');
const smart=read('v75-smart.js');
const daily={...ctx,Q:world};
vm.runInNewContext(smart.slice(0,smart.indexOf('function startToday(){'))+'window.daily=buildTodaySession;})();',daily);
for(let i=0;i<20;i++){
 const list=window.daily().questions;
 assert.equal(list.length,15);assert.equal(new Set(list.map(signature)).size,15);
}
const revision=read('v81-suite.js');
vm.runInNewContext(revision.slice(0,revision.indexOf('function result(){'))+'window.mock=mock;})();',{...ctx,Q:world});
window.mock(50);
assert.equal(session.length,50);assert.equal(new Set(session.map(signature)).size,50);
const prog=read('progressive-v72.js');
const staged={...ctx,Q:world,n:999,session:[],res:[],i:0,done:false,show(){},draw(){},setInterval(){}};
vm.runInNewContext(prog,staged);
window.startProgressive();
assert.equal(staged.session.length,world.length-42);
assert.equal(new Set(staged.session.map(signature)).size,staged.session.length);
assert.deepEqual(JSON.parse(data.get('ifsiabc_resume_v1')).ids,Array.from(staged.session,q=>q.id));
console.log('PASS : 20 séries quotidiennes, examen blanc et révision progressive.');
