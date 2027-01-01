import fs from 'node:fs';
const a=(v,m)=>{if(!v)throw new Error(m)};
const sw=fs.readFileSync('sw.js','utf8');
const m=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
a(m.id&&m.start_url&&m.scope,'manifest incomplet');
const meta=JSON.parse(fs.readFileSync('build-meta.json','utf8'));
const index=fs.readFileSync('index.html','utf8');
a(sw.includes("const CACHE='ifsi-abc-v"+meta.version.replaceAll('.','-')+"-local-revisions'"),'Cache de la version courante absent');
a(sw.includes('./atlas-systems.js'),'atlas V8.22 absent du cache');
a(index.includes('src="./atlas-systems.js?v='+meta.build+'"'),'Version de l’atlas nerveux désynchronisée');
const hashes=JSON.parse(sw.match(/const SHELL_HASHES = (.*?);/)[1]);
a(hashes['./atlas-systems.js'],'Empreinte de l’atlas absente');
console.log('OK PWA V8.22');
const bundle=fs.readFileSync('atlas-systems.js','utf8');
const ordered=['v814-respiratory','v815-urinary','v816-endocrine','v817-immune','v822-nervous','v823-cardiovascular','v824-digestive','v829-locomotor'];
let previous=-1;
for(const module of ordered){
 const file=module+'-atlas.js',src=fs.readFileSync(file,'utf8');
 const pos=bundle.indexOf(src);
 a(pos>previous&&pos===bundle.lastIndexOf(src),'Atlas en double, absent ou déplacé '+file);
 a(!index.includes(file)&&!hashes['./'+file],'Double chargement '+file);
 a(!src.includes('setInterval(')&&!src.includes('new MutationObserver('),'Surveillance répétée '+file);
 previous=pos;
}
a((index.match(/<script src=/g)||[]).length<=60,'Budget de scripts dépassé');
