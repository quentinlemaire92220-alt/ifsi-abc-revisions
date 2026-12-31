import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source=fs.readFileSync('index.html','utf8');
const notice={},data=new Map();
let denied=false;
const context={window:{},document:{getElementById:()=>notice},localStorage:{
 getItem:key=>data.get(key)??null,
 setItem(k,v){if(denied)throw Error('quota');data.set(k,v)},
 removeItem(k){if(denied)throw Error('quota');data.delete(k)}
}};
vm.runInNewContext(source.slice(source.indexOf('window.IFSI_PROGRESS_STORAGE='),source.indexOf('window.IFSI_QCM_LOAD=')),context);
const db=context.window.IFSI_PROGRESS_STORAGE;
for(const invalid of ['null','{','{"errors":42,"themes":null}']){
 data.set('ifsiabc_stats',invalid);
 assert.equal(context.st().errors.length,0);
 assert.equal(context.st().answered,0);
 assert.equal(data.get('ifsiabc_stats'),invalid);
}
db.setItem('resume','before');
denied=true;
context.save({answered:12,correct:9,errors:['a']});
assert.equal(context.st().correct,9);
assert.match(notice.textContent,/onglet/);
db.removeItem('resume');assert.equal(db.getItem('resume'),null);
assert.equal(data.get('resume'),'before');
denied=false;
db.removeItem('resume');assert.ok(notice.textContent);
context.save(context.st());assert.equal(notice.textContent,'');
assert.equal(JSON.parse(data.get('ifsiabc_stats')).answered,12);
console.log('PASS progression locale, quota, récupération et données invalides');
denied=true;
db.setItem('test','new');db.removeItem('resume');
assert.equal(db.retry(),false);
denied=false;
assert.equal(db.retry(),true);
assert.equal(data.get('test'),'new');
denied=true;db.setItem('test','pending');denied=false;
data.set('test','other tab');
assert.equal(db.retry(),false);
assert.equal(data.get('test'),'other tab');
assert.equal(db.getItem('test'),'pending');
await import('./backup-recovery.mjs');
