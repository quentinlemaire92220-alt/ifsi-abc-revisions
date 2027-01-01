import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const code=fs.readFileSync('progress-backup.js','utf8');
const favorites='ifsiabc_favorites_v1',stats='ifsiabc_stats';
const old={ifsiabc_stats:JSON.stringify({answered:6,correct:4,themes:{},errors:['a']}),
 ifsiabc_favorites_v1:'["a"]',ifsiabc_flashcards_v1:'{"cards":{"a":{"status":"again"}}}',
 ifsiabc_audio_playlist_v1:'{"ids":["track"]}',ifsiabc_vocals_v1:'{"listened":[],"favorites":["track"],"positions":{"track":32}}',
 ifsiabc_resume_v1:'{"ids":["a"],"index":0}',ifsiabc_analytics_optout_v1:'1',ifsiabc_followup_private_sources_v1:'private',foreign:'safe'};
const data=new Map(Object.entries(old));
let fail=null,reloads=0;
const ctx={window:{},confirm:()=>true,location:{reload(){reloads++}},localStorage:{
 get length(){return data.size},key(i){return [...data.keys()][i]},getItem:k=>data.get(k)??null,
 setItem(k,v){if(fail===k){fail=null;throw Error('quota')}data.set(k,v)},removeItem:k=>data.delete(k)
}};
function boot(){vm.runInNewContext(code,ctx);return ctx.window.IFSI_BACKUP}
const api=boot(),p=api.snapshot();
assert.equal(Object.keys(api.parse(p)).length,6);
assert.ok(!JSON.stringify(p).includes('private'));
for(const values of [[],null,{}, {foreign:'bad'},{[favorites]:12},{[favorites]:'null'},{[favorites]:'[]',[stats]:'{}'},{[stats]:'bad'}]){
 assert.throws(()=>api.parse({...p,values}));
}
assert.throws(()=>api.parse({...p,version:2}));
const incoming=api.parse({version:'8.30.220',exportedAt:'2026-12-23',localStorage:{
 [favorites]:'["b"]',[stats]:old[stats],ifsiabc_analytics_optout_v1:'0'}});
for(const key of ['ifsi-abc:restore:pending',stats,'ifsi-abc:restore:previous']){
 fail=key;
 assert.throws(()=>api.replace(incoming));
 assert.deepEqual(Object.fromEntries(data),old);
}
api.replace(incoming);
assert.equal(data.get(favorites),'["b"]');
assert.equal(data.get('ifsiabc_analytics_optout_v1'),'1');
assert.equal(data.get('ifsiabc_vocals_v1'),old.ifsiabc_vocals_v1);
api.undo();assert.equal(reloads,1);assert.equal(data.get(favorites),old[favorites]);
data.set('ifsi-abc:restore:pending',JSON.stringify({[favorites]:old[favorites]}));
data.set(favorites,'[]');boot();assert.equal(data.get(favorites),old[favorites]);
ctx.window.IFSI_PROGRESS_STORAGE={pendingEntries:()=>[[favorites,'["pending"]']]};
assert.equal(api.snapshot().values[favorites],'["pending"]');
assert.throws(()=>api.replace(incoming));
console.log('PASS sauvegardes, compatibilité, quota, interruption, annulation et isolation');

ctx.window.IFSI_AUDIO_PENDING=()=>true;
assert.throws(()=>api.snapshot());
const episode='ifsiabc_vocals_v1';
ctx.window.IFSI_AUDIO_EXPORT=()=>[[episode,JSON.stringify({favorites:[],listened:[],positions:{track:85}})]];
assert.equal(JSON.parse(api.parse(api.snapshot())[episode]).positions.track,85);
assert.equal(data.get(episode),old[episode]);
ctx.window.IFSI_AUDIO_EXPORT=()=>[['ifsiabc_analytics_optout_v1','1']];
assert.throws(()=>api.snapshot());
