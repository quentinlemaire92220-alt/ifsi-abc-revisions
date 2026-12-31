import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {runtimeDeck} from './flashcards-runtime-fixture.mjs';
const {questions:bank}=await runtimeDeck({practice:true});
const page=fs.readFileSync('index.html','utf8');
const held=new Set(JSON.parse(page.split('const qcmOnHold=new Set(')[1].split(');')[0]));
const questions=bank.filter(q=>!held.has(q.id));
assert.equal(held.size,45);
assert.equal(bank.length-questions.length,held.size);
assert.equal(questions.length,4485);
assert.ok(page.includes('Q=[...byId.values()].filter(q=>!qcmOnHold.has(q.id))'));
assert.ok(page.includes('function begin(a){a=a.filter(q=>!qcmOnHold.has(q.id))'));
const window={};
vm.runInNewContext(fs.readFileSync('v8378-qcm-feedback.js','utf8'),{window});
const {glossary,showTerms,reasons}=window.IFSI_QCM_FEEDBACK;
for(const q of questions){
 for(const s of [q.question,...q.choices,q.explanation]){
  assert.doesNotMatch(s,/INFECTIONS CUTANÉES - QCM|Introduction à l’éthique infirmière \(1\/2\) - QCM|UE S1 B1 - Pathologies microcristallines|Rhumatismes inflammatoires Page \d+|POINT DE VIGILANCE SOURCE|CONTRÔLE DE COHÉRENCE|MÉMO FINAL|SOURCE DU QCM/,q.id);
 }
 if(q.question.includes('DHDNN'))assert.match(q.question,/dermo-hypodermite non nécrosante \(DHDNN\)/i);
}
// Les trois questions réintégrées doivent rester accessibles et documentées.
for(const [id,key] of [['c11_s1_q020',[2,3]],['v820_ias_073',[2,3]],['v820_ias_074',[0,1]]]){
 const restored=questions.find(q=>q.id===id);
 assert.ok(restored && !held.has(id),id);
 assert.deepEqual([...restored.answers].sort(),key,id);
 assert.equal(new Set(reasons(restored)).size,5,id);
 assert.ok(restored.reviewSource.includes('p.'),id);
}
const item=questions.find(q=>q.id==='v820_cut_020');
assert.deepEqual([...item.answers],[3,4]);
assert.equal(reasons(item).length,5);
assert.match(item.choices[4],/repos\.$/);
assert.match(item.choices[2],/anti-inflammatoire non stéroïdien/);
function meaning(courseId,word){return new Map(glossary({courseId,question:'Concernant '+word,choices:[]})).get(word)}
assert.equal(meaning('chirurgie_orthopedique','PTH'),'prothèse totale de hanche');
assert.equal(meaning('systeme_endocrinien','PTH'),'parathormone');
assert.equal(meaning('introduction_droit','UE'),'Union européenne');
assert.equal(meaning('responsabilite_exercice_professionnel','RCP'),'responsabilité civile professionnelle');
assert.equal(meaning('responsabilite_exercice_professionnel','AES'),'accompagnant éducatif et social');
const quiz={question:'Que signifie AES ?',courseId:'prevention_ias_asepsie',choices:['a','b']};
assert.equal(glossary(quiz).length,0);
assert.equal(glossary(quiz,true)[0][1],'accident d’exposition au sang');
const host={};
showTerms(host,{...quiz,question:'Après un AES'},false);assert.equal(host.hidden,false);
showTerms(host,{...quiz,question:'Après un AES'},true);assert.equal(host.innerHTML,'');assert.equal(host.hidden,true);
console.log('OK',questions.length);
