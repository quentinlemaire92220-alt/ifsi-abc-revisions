import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=fs.readFileSync('v74-pack.js','utf8');
const documentRegistry=JSON.parse(fs.readFileSync('course-registry-v741.json','utf8'));
const registry=documentRegistry.courses;
const untouched=JSON.stringify(registry);
const grouping=src.slice(src.indexOf('function courseMeta74('),src.indexOf('function ueOrder74('));
const render=src.slice(src.indexOf('function renderCourses74('),src.indexOf('function showCourses74('));
const ueResources=src.slice(src.indexOf('function ueResources74('),src.indexOf('function renderCourses74('));
const grid={innerHTML:'',querySelectorAll:()=>[]};
let term='';
const items=[...registry];
const context={Map,window:{IFSI_V741:{getRegistry:()=>documentRegistry}},$74:id=>id==='v74CourseGrid'?grid:{get value(){return term;}},
 allCourses74:()=>items.map(c=>c.label),
 registryCourse74:label=>items.find(c=>c.label===label),
 courseData74:()=>({qs:[{}],sheets:[],infos:[],vs:[],rate:null,err:0}),
 domainName74:x=>x,ueOrder74:x=>['B1','B2','B3'].indexOf(x),norm74:x=>x.toLowerCase(),esc74:x=>String(x)};
const presentation=src.slice(src.indexOf('const receivedSourceUpdates74='),src.indexOf('function addStyles74()'));
vm.createContext(context);
vm.runInContext(fs.readFileSync('course-classification.js','utf8'),context);
vm.runInContext(presentation+grouping+ueResources+render,context);
for(const [input,expected] of [['B1.3','B1'],['B2.1.1','B2'],['B3.2.1.7','B3'],
 [' b1.7 ','B1'],['C1.1','C1'],['D1.1.2','D1'],['B10.1','B10'],['B1x3','B1X3'],['','Autres']])
 assert.equal(context.catalogUe74(input),expected,input);
for(const c of registry.filter(c=>c.domain==='B'))
 assert.ok(['B1','B2','B3'].includes(context.catalogUe74(c.ue)),
  'Un nouveau cours B doit rejoindre B1, B2 ou B3 : '+c.id+' / '+c.ue);
const publicCatalogue=context.window.IFSI_COURSE_CLASSIFICATION.studentRegistry(documentRegistry);
const courseById=new Map(publicCatalogue.courses.map(c=>[c.id,c]));
assert.ok(!courseById.has('pssm'));
assert.ok(!publicCatalogue.courses.some(c=>/\bTD\s*\d*\b|provisoire|oral à confirmer/i.test(c.label)));
for(const [id,label] of [
 ['theorie_gestion_symptomes_td','Théorie de gestion des symptômes'],
 ['d1_communication_td1','Communication'],
 ['d1_posture_professionnelle_td2','Posture professionnelle et contexte de soin']
]){
 const c=courseById.get(id);
 assert.equal(c.label,label);
 assert.ok(c.aliases.includes(registry.find(item=>item.id===id).label));
}
assert.equal(context.window.IFSI_COURSE_CLASSIFICATION.courseCode(courseById.get('calculs_doses_mathematiques')),'B3');
context.renderCourses74();
function domainB(){return grid.innerHTML.match(/<section class="v74-domain-group">[\s\S]*?DOMAINE B<\/span>([\s\S]*?)<\/section>/)?.[1];}
assert.deepEqual([...domainB().matchAll(/class="v74-ue-code">UE ([^<]+)/g)].map(x=>x[1]),['B1','B2','B3']);
assert.equal((grid.innerHTML.match(/data-course74=/g)||[]).length,registry.length,'Chaque cours une fois');
const bCount=registry.filter(c=>context.courseMeta74(c.label).domain==='B').length;
assert.match(domainB(),/data-course-ue="B3"[^>]*data-course74="Calculs de doses/);
assert.doesNotMatch(domainB(),/v74-subgroup|data-course-ue="B[123]\./);
term='infectieuses';context.renderCourses74();
assert.match(domainB(),/data-course-ue="B3"[^>]*data-course74="Infections cutanées"/);
assert.doesNotMatch(domainB(),/data-course74="Stomathérapie"/);
term='';context.renderCourses74();
assert.match(domainB(),new RegExp(bCount+' cours • '+bCount+' QCM'));
for(const [i,ue] of ['B1.8.9','B2.7.6','B3.4.2'].entries())items.push({id:'future'+i,label:'Futur cours '+i,domain:'B',ue});
context.renderCourses74();
assert.deepEqual([...domainB().matchAll(/class="v74-ue-code">UE ([^<]+)/g)].map(x=>x[1]),['B1','B2','B3']);
assert.equal((domainB().match(/data-course74=/g)||[]).length,bCount+3);
term='b2.1.1';context.renderCourses74();
assert.match(grid.innerHTML,/Psychologie sociale/,'Recherche par code détaillé conservée');
assert.match(grid.innerHTML,/UE B2<\/span>/);
assert.doesNotMatch(grid.innerHTML,/UE B2\.1\.1<\/span>/);
assert.equal(JSON.stringify(registry),untouched,'Aucune normalisation destructive du registre');
if(documentRegistry.ueResources?.length){
 term='recueil';context.renderCourses74();assert.match(grid.innerHTML,/data-ue-resource="b2_concepts_definitions_td"/,'Le recueil doit être trouvable');
 assert.equal((grid.innerHTML.match(/data-ue-resource=/g)||[]).length,1,'Un seul accès commun UE B2');
 const resource=documentRegistry.ueResources[0],status=resource.publicationApproval.status;resource.publicationApproval.status='pending';
 context.renderCourses74();assert.doesNotMatch(grid.innerHTML,/data-ue-resource=/,'Un recueil non autorisé ne doit pas être rendu');resource.publicationApproval.status=status;
}
console.log('PASS : rendu réel B1/B2/B3, futurs codes imbriqués, recherche détaillée, cours et comptages conservés.');

// Les huit URL privées du 21/12 ne doivent pas ouvrir une demande d’accès.
const sheets=[1,2,3].flatMap(n=>JSON.parse(fs.readFileSync('sheets-'+n+'.json')));
const studentSheets=sheets.map(context.window.IFSI_COURSE_CLASSIFICATION.studentSheet);
const hepatitis=courseById.get('hepatites_virales');
const copy=studentSheets.find(s=>s.courseId===hepatitis.id);
const artifacts=JSON.parse(fs.readFileSync('docs/course-deliveries.json')).courses.find(c=>c.courseId===hepatitis.id).publicArtifacts;
for(const [role,url] of Object.entries({sheet:copy.url,qcm:hepatitis.qcmPdfUrl,flashcards:hepatitis.flashcardsPdfUrl})){
 assert.equal(url,'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/'+artifacts[role].path);
 assert.ok(fs.existsSync(artifacts[role].path));
}
assert.equal(hepatitis.additionalDocuments.find(x=>x.type==='flashcards').url,hepatitis.flashcardsPdfUrl);
assert.equal(hepatitis.officialSupportUrl,null);
assert.equal(copy.favoriteUrl,sheets.find(s=>s.courseId===hepatitis.id).url);
assert.deepEqual(studentSheets.filter(x=>x.accessRestricted).map(x=>x.courseId).sort(),
 ['prevention_ias_asepsie']);
for(const id of ['competences_psychosociales','methodes_travail_reussite','vaccination_prs','responsabilite_exercice_professionnel']){
  const sheet=studentSheets.find(s=>s.courseId===id);
  assert.equal(sheet.favoriteUrl,sheets.find(s=>s.courseId===id).url);
  assert.equal(sheet.provisional,false);
  assert.ok(sheet.url.includes('/assets/revisions-8512/')&&fs.existsSync('assets/'+sheet.url.split('/assets/')[1]));
  const c=courseById.get(id);
  assert.equal(c.reviewedDocuments8512,id==='responsabilite_exercice_professionnel'?'sheet_qcm':'sheet');
  if(c.reviewedDocuments8512==='sheet_qcm')assert.ok(c.qcmPdfUrl.endsWith('A2_Responsabilite_46_QCM.pdf')&&c.qcmPdfQuestionCount===46);
}
assert.equal(JSON.stringify(registry),untouched);
