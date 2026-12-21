import vm from 'node:vm';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const handlers={},scope='https://example.test/ifsi-abc-revisions/';
let attempts=0,mode='offline';
const env={
 self:{registration:{scope},addEventListener:(k,fn)=>handlers[k]=fn},
 location:new URL(scope),URL,Request,Response,console,
 caches:{match:async()=>undefined},
 fetch:async()=>{
  attempts++;
  if(mode==='offline')throw Error('offline');
  if(mode==='bad')return new Response('unavailable',{status:503});
  return Response.json({sheets:[],infographics:[]});
 }
};
vm.runInNewContext(fs.readFileSync('sw.js','utf8')+'\nself.load=loadCalculsResources;',env);
await assert.rejects(env.self.load());
mode='bad';await assert.rejects(env.self.load());
mode='ok';await Promise.all([env.self.load(),env.self.load()]);
assert.equal(attempts,3);
await env.self.load();assert.equal(attempts,3);
async function request(path){
 let response;
 handlers.fetch({request:new Request(new URL(path,scope)),respondWith:p=>response=p});
 return response;
}
mode='offline';
assert.equal((await request('unavailable.txt')).status,503);
let lookups=[];
env.caches.match=async (key,options)=>{lookups.push(options);return options?.cacheName?undefined:new Response('obsolete')};
assert.equal((await request('test.js?v=1')).status,503);
assert.ok(lookups.every(x=>x?.cacheName));
assert.equal(await request('/another-app/not-ours.js'),undefined);
console.log('OK — reprise des calculs et isolation du cache');
