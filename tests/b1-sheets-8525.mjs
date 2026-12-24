import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {verifyReceipt} from '../tools/pedagogical-non-regression-v149.mjs';
const read=file=>fs.readFileSync(file,'utf8');
const ctx={window:{}};
vm.runInNewContext(read('course-classification.js'),ctx);
const present=ctx.window.IFSI_COURSE_CLASSIFICATION.withPublishedSheets;
const base=[1,2,3].flatMap(n=>JSON.parse(read('sheets-'+n+'.json')));
const before=structuredClone(base), all=present(base);
assert.deepEqual(before,base);
assert.deepEqual(present(all),all);
assert.ok(read('index.html').includes('withPublishedSheets?.(baseSheets)'));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ifsi-b1-'));
try{
 for(const [id,count] of [['diagnostic_bacteriologie',12],['infections_urinaires',14]]){
  const matches=all.filter(x=>x.courseId===id&&x.primaryRevision&&x.sourceStatus==='active');
  assert.equal(matches.length,1);
  const [sheet]=matches;
  const receipt=JSON.parse(read('docs/'+id+'-8525-conformance.json'));
  const r=receipt.artifacts.sheet;
  assert.equal(receipt.courseId,id);
  assert.equal(sheet.pageCount,count);
  assert.equal(sheet.url,'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/'+r.path);
  const pdf=fs.readFileSync(r.path);
  const sha=createHash('sha256').update(pdf).digest('hex');
  assert.equal(sha,receipt.publicationApproval.sheetSha256);
  assert.equal(r.artifactSha256,sha);
  assert.ok(read('sw.js').includes('"./'+r.path+'": "'+Buffer.from(sha,'hex').toString('base64')+'"'));
  verifyReceipt(receipt.pedagogicalNonRegression,receipt,sha,true);
  const review=path.join(tmp,id+'.json');
  fs.writeFileSync(review,JSON.stringify(r));
  const result=JSON.parse(execFileSync(process.env.IFSI_PYTHON||'python',['tools/pdf-template-v3.py',r.path,'--role','sheet','--review',review],{encoding:'utf8'}));
  assert.equal(result.status,'PASS');
  assert.equal(result.pageCount,count);
 }
}finally{fs.rmSync(tmp,{force:true,recursive:true});}
console.log('PASS B1 : catalogue, liens, empreintes, contrôles V3 et non-régression documentaire.');
