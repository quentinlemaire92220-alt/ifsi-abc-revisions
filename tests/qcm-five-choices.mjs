import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {runtimeDeck} from './flashcards-runtime-fixture.mjs';
const {questions}=await runtimeDeck({practice:true});
const window={};
vm.runInNewContext(fs.readFileSync('v8378-qcm-feedback.js','utf8'),{window});
const {choiceOrder}=window.IFSI_QCM_FEEDBACK;
const positions=[0,0,0,0,0];
for(const q of questions){
 assert.equal(q.choices.length,5,q.id);
 const labels=q.choices.map(s=>s.trim().toLowerCase().replace(/\.$/,''));
 assert.ok(labels.every(Boolean)&&new Set(labels).size===5,q.id);
 assert.ok(q.answers.length>=1&&q.answers.length<=3&&new Set(q.answers).size===q.answers.length,q.id);
 assert.ok(q.answers.every(i=>Number.isInteger(i)&&i>=0&&i<5),q.id);
 if(!q.fiveChoicesRevision)continue;
 const order=choiceOrder(q,questions)??[0,1,2,3,4];
 assert.deepEqual([...order].sort(),[0,1,2,3,4],q.id);
 order.forEach((v,i)=>{if(q.answers.includes(v))positions[i]++});
}
assert.ok(questions.filter(q=>q.fiveChoicesRevision).length>=903);
assert.ok(Math.max(...positions)-Math.min(...positions)<50,JSON.stringify(positions));
const fall=questions.find(q=>q.id==='douleur_global_20261108_074');
assert.equal(fall.difficulty,'medium');
assert.deepEqual([...fall.answers],[2,3,4]);
assert.ok(fall.choices.every(c=>!/uniquement/i.test(c)));
console.log(questions.length,positions);
