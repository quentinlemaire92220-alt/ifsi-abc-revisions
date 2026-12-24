import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {validateScopedRevisions,revisionDigest,scopedHistoricalJson} from '../tools/scoped-course-revision-contract.mjs';
import {runtimeDeck} from './flashcards-runtime-fixture.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const manifest=read('docs/course-deliveries.json');
validateScopedRevisions(manifest);
const runtime=await runtimeDeck();
for(const r of (manifest.scopedCourseRevisions||[]).filter(r=>!manifest.consolidatedCourseRevisions?.some(x=>x.priorRevisionId===r.id))){
 const course=runtime.registry.courses.find(c=>c.id===r.courseId),resource=runtime.window.IFSI_V741.resourcesForCourse(r.courseId);
 const baseline=read(r.baselinePath),bank=read(r.bankPath);
 const additive=r.profile==='additive_qcm_pdf_v1';
 const expected=additive?[...baseline.rows['questions-5.json'],...bank]:bank;
 assert.deepEqual(Array.from(resource.questions,q=>q.id),expected.map(q=>q.id),'Active bank differs from approved bank');
 const cards=runtime.deck.filter(c=>c.courseId===r.courseId&&!String(c.id).startsWith('voc:'));
 assert.equal(cards.length,expected.flatMap(q=>q.flashcards).length,'Active cards lost or duplicated');
 assert.ok(cards.every(c=>expected.some(q=>q.id===c.qid)),'Historical reserved question leaked into active cards');
 assert.equal(runtime.window.IFSI_VOCAB.countForCourse(r.courseId),additive?baseline.vocabulary.length:r.vocabularyEntryIds.length);
 if(additive&&r.verbatimCardQuestionIds){
  for(const id of r.verbatimCardQuestionIds){
   const q=bank.find(x=>x.id===id),matches=cards.filter(x=>x.qid===id);
   assert.equal(matches.length,1);
   assert.equal(matches[0].front,q.question);
   assert.deepEqual(Array.from(matches[0].answers),[q.choices[q.answers[0]]]);
   assert.equal(matches[0].explanation,q.explanation);
  }
 }
 if(additive){
  for(const [i,q] of expected.entries())for(const key of ['question','choices','answers','explanation','announcedCorrectCount'])
   assert.deepEqual(JSON.parse(JSON.stringify(resource.questions[i][key])),q[key]);
 }
 if(r.id==='offre_soins_20261106'){
  const card=cards.find(c=>c.qid==='offre_soins_20261106_q041');
  assert.deepEqual(Array.from(card.answers),['DREES : études et statistiques','DGCS : cohésion sociale','IGAS : inspection des affaires sociales.']);
  assert.equal(card.explanation,'Partir de la fonction permet d’éviter la confusion entre organismes aux sigles proches.');
  assert.equal(read(r.bankPath)[40].flashcards[0].answers[0],card.answers.join(' ; ')+' '+card.explanation,'Display must preserve every authored word');
 }
 if(process.env.IFSI_BASE_SHA){
  const prior=p=>JSON.parse(execFileSync('git',['show',process.env.IFSI_BASE_SHA+':'+p],{encoding:'utf8',maxBuffer:32*1024*1024}));
  const previous=prior('docs/course-deliveries.json');
  if(!(previous.scopedCourseRevisions||[]).some(x=>x.id===r.id)){
   assert.deepEqual(baseline.course,prior('course-registry-v741.json').courses.find(c=>c.id===r.courseId));
   assert.deepEqual(baseline.delivery,previous.courses.find(d=>d.courseId===r.courseId));
   for(const file of Object.keys(baseline.rows))assert.deepEqual(baseline.rows[file],prior(file).filter(x=>x.courseId===r.courseId));
   assert.deepEqual(baseline.vocabulary,prior('vocabulaire-v1.json').entries.filter(v=>v.courseIds?.includes(r.courseId)));
  }
 }
 const reconstructed=scopedHistoricalJson(read,'course-registry-v741.json').courses.find(c=>c.id===r.courseId);
 assert.deepEqual(reconstructed,baseline.course);
 assert.notDeepEqual(course,reconstructed,'Student app accidentally uses historical data');
 const mutations=[x=>x.publicArtifacts[0].sha256='0'.repeat(64),x=>x.questionIds.pop(),x=>x.publicationApproval.bundleSha256='0'.repeat(64)];
 if(additive)mutations.push(x=>x.documentLabel+=' altéré',x=>x.templateConformance.artifacts.qcm.pagesChecked.pop());
 else mutations.push(x=>x.sourceReview.independentClinicalSignoff=true,x=>x.ownerAcceptance.status='pending');
 for(const mutate of mutations){
  const bad=structuredClone(manifest);mutate(bad.scopedCourseRevisions.find(x=>x.id===r.id));assert.throws(()=>validateScopedRevisions(bad),'Tampered revision accepted');
 }
}
console.log('PASS scoped course revision: exact artifacts, authorized scope, historical preservation, active runtime bank/cards/vocabulary, and five tampering cases.');
