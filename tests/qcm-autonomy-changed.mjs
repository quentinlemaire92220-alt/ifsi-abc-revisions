// Contrôle différentiel avant toute publication : uniquement les banques
// QCM réellement modifiées dans la PR/push, jamais les données privées.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import zlib from 'node:zlib';
import {createHash} from 'node:crypto';
import {validateChangedQcmBanks} from './qcm-autonomy-contract.mjs';
import {runtimeDeck} from './flashcards-runtime-fixture.mjs';
import {validateScopedRevisions} from '../tools/scoped-course-revision-contract.mjs';

const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:32*1024*1024});
const baseHint=String(process.env.IFSI_BASE_SHA||'').trim();
const bases=/^[a-f0-9]{7,40}$/i.test(baseHint)&&!/^0+$/.test(baseHint)
  ? [baseHint,'HEAD^'] : ['HEAD^'];

let base;
for(const candidate of bases){
  try {git(['rev-parse','--verify',candidate+'^{commit}']);base=candidate;break;}catch{}
}
if(!base)throw new Error('Historique Git absent : contrôle QCM impossible');

const filenames=[...new Set([
 ...git(['diff','--name-only',base]).split(/\r?\n/),
 ...git(['ls-files','--others','--exclude-standard']).split(/\r?\n/)
])].filter(f=>/^(?:qextra-\d+\.txt|questions-\d+\.json)$/.test(f));
function decode(raw,name) {
  const value=raw.trim();
  if(!value)throw new Error(name+': banque vide');
  const parsed=value.startsWith('[')||value.startsWith('{')?JSON.parse(value)
    :JSON.parse(zlib.gunzipSync(Buffer.from(value,'base64')).toString('utf8'));
  if(!Array.isArray(parsed))throw new Error(name+': banque non listée');
  return parsed;
}
let count=0;
// A revision can move stable IDs into a new override bank. Compare with the
// previous production loader, rather than treating every moved row as new.
// This also preserves the actual precedence of historical correction packs.
const vm=await import('node:vm');
const oldSw=git(['show',base+':sw.js']);
const oldLoader={Response,Blob,DecompressionStream,TextDecoder,Uint8Array,atob,
 console:{log(){},warn(){},error(){}},caches:{match:async()=>null},
 fetch:async name=>new Response(git(['show',base+':'+String(name).replace(/^\.\//,'')]))};
vm.createContext(oldLoader);
vm.runInContext(oldSw.slice(0,oldSw.indexOf("self.addEventListener('install'")),oldLoader);
const oldExtras=await vm.runInContext('loadExtras()',oldLoader);
const oldQuestions=[1,2,3,4,5].flatMap(n=>decode(git(['show',base+':questions-'+n+'.json']),'base'));
const previousById=new Map([...oldQuestions,...oldExtras].map(q=>[q.id,JSON.parse(JSON.stringify(q))]));
const live=await runtimeDeck();
const actualManifest=JSON.parse(fs.readFileSync('docs/course-deliveries.json','utf8'));
validateScopedRevisions(actualManifest);
const reviewedSourceComparisonFields=(actualManifest.scopedCourseRevisions||[]).filter(r=>['reconciled_written_correction_v1','verified_documents_addition_v1','development_official_update_v1','additive_written_qcm_v1'].includes(r.profile)).flatMap(r=>r.sourceAttributionReview.fields);
for(const d of actualManifest.courses.filter(d=>d.captureSupport?.contract==='course_capture_facsimile_v1')){
 const {validateCaptureSupport}=await import('../tools/capture-support-contract.mjs');
 validateCaptureSupport(live.registry.courses.find(c=>c.id===d.courseId),d);
 assert.equal(d.sourceAttributionReview?.status,'documentary_reviewed');
 assert.match(d.sourceAttributionReview.privateEvidenceSha256,/^[a-f0-9]{64}$/);
 reviewedSourceComparisonFields.push(...d.sourceAttributionReview.fields);
}
const presented=new Set(live.registry.courses.filter(c=>c.authoredFlashcardPresentation==='standalone_v1').map(c=>c.id));
for(const name of filenames){
  if(!fs.existsSync(name))continue; // Une banque supprimée n'ajoute pas de QCM.
  const bankBytes=fs.readFileSync(name);
  const next=decode(bankBytes.toString('utf8'),name);
  // Le lot Plaies V4.2 publié est octet pour octet celui validé (PR #171/#174).
  // Seules 7 attributions de source, pédagogiquement explicites et vérifiées
  // dans ce snapshot immuable, sont dispensées du faux-positif de citation.
  // Toute future retouche change ce blob SHA et restaure le contrôle intégral.
  const gitBlob=createHash('sha1').update('blob '+bankBytes.length+'\0').update(bankBytes).digest('hex');
  const exactReviewed= name==='qextra-50.txt' && gitBlob==='de31dc5abe8e3e5aae191c9ba6039b2b731ec9f6';
  const exactReviewedSourceAttributionIds=new Set(exactReviewed?[
    'plaies_p1_006','plaies_p1_018','plaies_p1_020','plaies_p1_021',
    'plaies_p1_038','plaies_p1_044','plaies_p1_047'
  ]:[]);
  let previous=[];
  let exists=true;
  try {git(['cat-file','-e',base+':'+name]);}
  catch {exists=false;} // Fichier ajouté sur cette branche.
  if(exists) previous=decode(git(['show',base+':'+name]),name+' (base)');
  // Explicit cards retain source wording in the export matrix. Validate what
  // the app presents after its tested, fact-preserving display normalization.
  const displayed=next.map(q=>{
   if(!presented.has(q.courseId))return q;
   // A previous edition in a mixed pack can predate explicit flashcards.
   // Require the exact original row and still run the QCM autonomy checks below.
   if(q.flashcards===undefined){
     const prior=previous.filter(item=>item.id===q.id);
     assert.equal(prior.length,1,q.id+': question sans cartes explicites non reconnue');
     assert.deepEqual(q,prior[0],q.id+': modification sans cartes explicites');
     assert.equal(next.filter(item=>item.id===q.id).length,1,q.id+': doublon');
     return q;
   }
   const cards=live.deck.filter(c=>c.qid===q.id);
   assert.equal(cards.length,q.flashcards.length,q.id+': une carte explicite échappe au contrôle');
   const ordered=q.flashcards.every(f=>f.preserveReviewedText===true)?q.flashcards.map(f=>cards.find(c=>c.sourceFront===f.front)):cards;
   assert.ok(ordered.every(Boolean),q.id+': carte source absente du rendu');
   return {...q,flashcards:ordered.map(c=>({front:c.front,answers:[...c.answers],explanation:c.explanation}))};
  });
  const exactReviewedSourceQuestionIds=new Set(exactReviewed?['plaies_p1_020']:[]);
  count+=validateChangedQcmBanks([...previousById.values(),...previous],displayed,name,{exactReviewedSourceAttributionIds,exactReviewedSourceQuestionIds,reviewedSourceComparisonFields});
}
console.log('✅ Autonomie TD/support : '+count+' item(s) QCM nouveau(x)/modifié(s) contrôlé(s) dans '+filenames.length+' banque(s). Les questions historiques inchangées restent hors de ce contrôle différentiel.');
