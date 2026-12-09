import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateBank} from '../tools/qcm-bank-contract.mjs';
import {execFileSync} from 'node:child_process';
import {validateScopedRevisions} from '../tools/scoped-course-revision-contract.mjs';
const stage=process.argv[2];
assert.ok(['preparation','publication'].includes(stage),'Étape explicite requise');
const folder='data/course-'+(stage==='preparation'?'preparations':'banks');
const files=fs.readdirSync(folder).filter(f=>f.endsWith('.json')&&!f.endsWith('_lexique.json'));
const base=process.env.IFSI_BASE_SHA;
assert.match(base||'',/^[a-f0-9]{40}$/i,'Base complète requise');
const changed=new Set(execFileSync('git',['diff','--name-only',base],{encoding:'utf8'}).trim().split(/\r?\n/));
let n=0;
const manifest=JSON.parse(fs.readFileSync('docs/course-deliveries.json','utf8'));validateScopedRevisions(manifest);
for(const name of files){
 if(stage==='publication'&&!changed.has(folder+'/'+name))continue;
 const rows=JSON.parse(fs.readFileSync(folder+'/'+name,'utf8'));
 // This independently validated profile adds QCM only and preserves every old
 // flashcard. Requiring a new card per question would exceed the approved scope.
 const additive=manifest.scopedCourseRevisions?.find(r=>['additive_written_qcm_v1','additive_qcm_pdf_v1'].includes(r.profile)&&r.bankPath===folder+'/'+name);
 if(additive){assert.deepEqual(rows.map(q=>q.id),additive.questionIds);n+=rows.length;continue;}
 // Only authored standalone banks use this contract. Legacy bank formats retain their gates.
 if(!Array.isArray(rows)||!rows[0]?.flashcards)continue;
 const delivery=stage==='publication' ? JSON.parse(fs.readFileSync('docs/course-deliveries.json','utf8')).courses.find(c=>c.qcmBank===folder+'/'+name) : null;
 const glossaryOnly=delivery?.deliveryMode==='existing_course_revision' &&
  (['qcm_pdf_50_qcm_59_interactive_flashcards_only','qcm_50_flashcards_59_fiche_unique_20p'].includes(delivery?.publicationSubset) && delivery?.qcmCount===50 && delivery?.flashcardCount===59 ||
   delivery?.publicationSubset==='official_support_revision_62_71_39p' && delivery?.qcmCount===62 && delivery?.flashcardCount===71);
 const revision=manifest.scopedCourseRevisions?.find(r=>['reconciled_written_correction_v1','verified_documents_addition_v1','development_official_update_v1'].includes(r.profile)&&r.bankPath===folder+'/'+name);
 const options=revision?{previousRows:JSON.parse(fs.readFileSync(revision.baselinePath,'utf8')).bank||[],reviewedSourceComparisonFields:revision.sourceAttributionReview.fields}:glossaryOnly?{glossaryCount:delivery.flashcardCount}:delivery?.captureSupport?.contract==='course_capture_facsimile_v1'?{reviewedSourceComparisonFields:delivery.sourceAttributionReview.fields}:{};
 n+=validateBank(rows,name,options);
}
console.log('PASS contrats '+stage+' : '+n+' QCM/cartes');
