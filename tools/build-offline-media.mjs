import {createHash} from 'node:crypto';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const workerPath='sw.js';
const source=fs.readFileSync(workerPath,'utf8');
const assets=source.match(/const BASE_ASSETS=(\[.*?\]);/s);
assert.ok(assets,'Liste de précache introuvable');
const digests={};
// Les grandes planches sont mises en cache à la consultation, hors précache.
const onDemand=['./assets/anatomy/micro/','./assets/anatomy/atlas/'].flatMap(folder=>
  fs.readdirSync(folder).filter(name=>name.endsWith('.webp')).sort().map(name=>folder+name));
for(const name of [...onDemand,...vm.runInNewContext(assets[1],Object.create(null))]){
  if(/\.(pdf|png|jpe?g|webp|svg|gif|avif)$/i.test(name)){
    digests[name]=createHash('sha256').update(fs.readFileSync(name)).digest('base64');
  }
}
const table=/const MEDIA_DIGESTS = \{[\s\S]*?\n\};/;
assert.ok(table.test(source)&&Object.keys(digests).length,'Table des médias introuvable');
let updated=source.replace(table,'const MEDIA_DIGESTS = '+JSON.stringify(digests,null,2)+';');
// Include all supplemental banks, even those outside the historical BASE_ASSETS list.
const names=vm.runInNewContext(source.slice(0,source.indexOf('const ALL_EXTRA_NAMES='))+
 '[...new Set([...BASE_ASSETS,...LEGACY_EXTRA_NAMES,...OVERRIDE_EXTRA_NAMES])]',Object.create(null));
const shell={},deferred={},zooms={};
let total=0,core=0,banks=0;
for(const name of names){
 assert.ok(/^\.\/[a-zA-Z0-9_./-]*$/.test(name)&&!name.includes('..')&&(name==='./pathologies-cloud-private-v1.js'||name==='./pathologies-private-review-v1.js'||name==='./v8399-reproductive-private-review.js'||!/private|transcript|\.env/i.test(name)),name);
 const bytes=fs.readFileSync(name==='./'?'index.html':name);
 total+=bytes.length;
 if(name.endsWith('.pdf')&&bytes.length>500000)deferred[name]=bytes.length;
 if(/^\.\/assets\/sens-refonte-20261103\/planche-\d+\.svg$/.test(name))zooms[name]=bytes.length;
 if(Object.hasOwn(digests,name))continue;
 if(/qextra-|questions-|course-banks/.test(name))banks+=bytes.length;else core+=bytes.length;
 shell[name]=createHash('sha256').update(bytes).digest('base64');
}
assert.equal(Object.keys(zooms).length,7,'Zoom HD manquant');
const zoomPattern=/const DEFERRED_ZOOMS = .*?;/;
assert.ok(zoomPattern.test(updated));
updated=updated.replace(zoomPattern,'const DEFERRED_ZOOMS = '+JSON.stringify(zooms)+';');
const optional=Object.values({...deferred,...zooms}).reduce((a,b)=>a+b,0);
console.log({core,banks,media:total-core-banks,total,optional,initial:total-optional});
assert.ok(total-optional<=60000000,'Budget initial dépassé');
const pdfPattern=/const DEFERRED_PDFS = .*?;/;
assert.ok(pdfPattern.test(updated));
updated=updated.replace(pdfPattern,'const DEFERRED_PDFS = '+JSON.stringify(deferred)+';');
assert.ok(total<=160000000&&core<=12000000&&banks<=35000000,'Budget du précache dépassé');
const pattern=/const SHELL_HASHES = .*?;/;
assert.ok(pattern.test(updated));
updated=updated.replace(pattern,'const SHELL_HASHES = '+JSON.stringify(shell)+';');
if(process.argv.includes('--check')){
  assert.ok(source===updated,'Empreintes de médias périmées. Exécuter node tools/build-offline-media.mjs');
}else{
  fs.writeFileSync(workerPath,updated);
}
