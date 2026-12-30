import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {runtimeDeck} from './flashcards-runtime-fixture.mjs';

const read=f=>fs.readFileSync(f,'utf8');
const {questions,window:w}=await runtimeDeck();
const elements=new Map(),api=w.IFSI_V741;
const ctx=vm.createContext({window:{IFSI_V741:{...api,rebuildResourceIndex(){}},IFSI_QCM_LOAD:{status:'ready'}},console,
 document:{getElementById:id=>{if(!elements.has(id))elements.set(id,{});return elements.get(id)}},
 Q:[],announceQcmLoad(){},fill(){},localStorage:{setItem(){}},begin(rows){ctx.selection=rows}});
const run=src=>vm.runInContext(src,ctx);
run(read('course-classification.js'));
const page=read('index.html');
run(page.slice(page.indexOf('const qcmOnHold='),page.indexOf('async function loadQcmData')));
ctx.qcmPackData=new Map([[1,questions.map(q=>{
 const copy={...q};if(q.id==='resp_014')delete copy.courseId;return copy;
})]]);
run('hydrateQcm();hydrateQcm()');
assert.deepEqual(ctx.Q.map(q=>q.id).join(','),questions.filter(q=>!run('qcmOnHold').has(q.id)).map(q=>q.id).join(','));
assert.equal(ctx.Q.find(q=>q.id==='resp_014').courseId,'systeme_respiratoire');
const access=read('v8357-qcm-access.js');
run(access.slice(0,access.indexOf('function css(){')).replace("(()=>{'use strict';","'use strict';"));
for(const [ue,sub,expected] of [['B1','B1.2','appareil_locomoteur'],['B1','B1.3','infections_cutanees'],['B3','B3.2','pssm']]){
 ctx.filter={domain:'B',ue,sub,course:'all',theme:'all',count:'all'};
 run('Object.assign(state,filter);populate();start()');
 assert(ctx.selection.some(q=>q.courseId===expected));
 for(const q of ctx.selection)assert.equal(ctx.window.IFSI_COURSE_CLASSIFICATION.courseCode({id:q.courseId}),sub);
 run('state.theme=themeOf(pool()[0]);populate();start()');
 assert(ctx.selection.length&&run('selection.every(q=>themeOf(q)===state.theme)'));
}
assert.doesNotMatch(elements.get('v8357Domain').innerHTML,/value="E"/);
const sw=read('sw.js');
const review=vm.runInNewContext(sw.slice(sw.indexOf('const locomotorReview ='),sw.indexOf('function fixKnownContent'))+';reviewLocomotor');
const normalized=q=>q.answers.map(i=>q.choices[i]).sort().join('|');
for(const f of ['qextra-22.txt','qextra-41.txt']){
 const rows=JSON.parse(read(f)).filter(q=>q.id.startsWith('v820_loco_'));
 assert.equal(rows.length,50);
 for(const q of rows){
  const r=review(q);
  assert.equal(review(r),r);
  assert.equal(new Set(r.choices).size,5);
  assert.equal(r.answers.length,r.announcedCorrectCount);
  assert(r.answers.length>=1&&r.answers.length<=3);
  assert.equal(normalized(r),normalized(questions.find(x=>x.id===q.id)));
  assert(!r.choices.some(c=>/\. (Ostéologie|Membre|Articulations|Muscles|Rachis|Consolidation)/.test(c)));
 }
}
console.log('OK · filtres, hydratation et deux lots locomoteurs');
const {validateBank}=await import('../tools/qcm-bank-contract.mjs');
const rows=JSON.parse(read('qextra-64.txt'));
assert.equal(validateBank(rows),10);
run("Object.assign(state,{ue:'B1',sub:'all',theme:'all',source:'annales2023'});populate();start()");
assert.deepEqual(new Set(Array.from(ctx.selection,q=>q.id)),new Set(rows.map(q=>q.id)));
