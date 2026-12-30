import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {runtimeDeck} from './flashcards-runtime-fixture.mjs';
const {questions}=await runtimeDeck({practice:true}),window={};
vm.runInNewContext(fs.readFileSync('v8378-qcm-feedback.js','utf8'),{window});
const {html,reasons,summary}=window.IFSI_QCM_FEEDBACK;
const byId=id=>questions.find(q=>q.id===id);
let detailed=0,annales=0;
for(const q of questions){
 const r=reasons(q);
 if(q.choiceFeedback){annales++;assert.equal(r.length,5,q.id)}
 if(r){
  detailed++;
  assert.equal(r.length,5);
  assert.ok(r.every(s=>s.trim()),q.id);
  for(const picks of [q.answers,[]]){
   const text=html(q,picks);
   assert.equal(text.match(/<li /g).length,5);
   assert.equal(text.match(/<p>/g).length,5);
  }
 }else assert.equal(summary(q),q.explanation);
 assert.ok(!/E fausse :|Les trois premiers/.test(q.explanation),q.id);
}
assert.equal(annales,32);
assert.match(reasons(byId('douleur_global_20261108_074'))[0],/diagnostic/);
assert.match(reasons(byId('v820_trauma_012'))[4],/coude/);
assert.match(byId('v820_digest1_024').choices[0],/canal anal/);
const q=byId('biomolecules_005');
const escaped=html({...q,reviewSource:'page "A"',choices:q.choices.map(()=> "L'exemple")},[]);
assert.match(escaped,/L&#39;exemple/);
assert.match(escaped,/page &quot;A&quot;/);
assert.doesNotMatch(escaped,/undefined/);
assert.doesNotMatch(html({...q,rationales:Array(5).fill('<img onerror=alert()>')},[]),/<img/);
assert.doesNotMatch(html({...q,rationales:['<svg>',...q.rationales.slice(1)]},[]),/<svg>/);
console.log({annales,detailed});
