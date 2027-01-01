import fs from 'node:fs';
import assert from 'node:assert/strict';
import {validateScopedRevisions} from '../tools/scoped-course-revision-contract.mjs';

const read=p=>fs.readFileSync(new URL('../'+p, import.meta.url),'utf8');
const meta=JSON.parse(read('build-meta.json'));

assert.match(meta.version,/^\d+\.\d+(?:\.\d+)?$/,'Version build-meta invalide');
assert.match(String(meta.build),/^\d+$/,'Build build-meta invalide');

const appVersion=read('app-version-v742.js');
assert.ok(appVersion.includes(`const VERSION='${meta.version}'`),'app-version désynchronisée de build-meta');

const index=read('index.html');
assert.ok(index.includes(`sw.js?v=${meta.build}`),'Service worker non cache-busté avec le build courant');
const scriptRefs=[...index.matchAll(/<script src="\.\/([^"?]+\.js)\?v=(\d+)"><\/script>/g)];
assert.ok(scriptRefs.length>=40,`Trop peu de modules JS versionnés dans index.html: ${scriptRefs.length}`);
for(const [,name,build] of scriptRefs)assert.equal(build,String(meta.build),`Cache-busting désynchronisé pour ${name}`);

const sw=read('sw.js');
assert.ok(sw.includes(`V${meta.version} build ${meta.build}`),'Entête service worker désynchronisé');
assert.ok(sw.includes(`ifsi-abc-v${meta.version.replaceAll('.','-')}-local-`),'Nom de cache PWA désynchronisé');

const moduleMatch=sw.match(/const MODULES=\[(.*?)\];for/s);
assert.ok(moduleMatch,'Liste MODULES absente du service worker');
const swModules=[...moduleMatch[1].matchAll(/"([^"]+\.js)"/g)].map(m=>m[1]);
const indexModules=scriptRefs.map(m=>m[1]);
const runtime=indexModules.indexOf('qcm-runtime.js');
assert.deepEqual(indexModules.slice(runtime-1,runtime+2),['app-version-v742.js','qcm-runtime.js','audio-mirrors-v1.js']);
const qcmRuntime=read('qcm-runtime.js');
let end=0;
for(const file of ['qcm-subthemes-v1.js','features-v9.js','schema-v10.js','choice-toggle-v13.js','v7-local.js','v71-local.js','v72-pack.js','progressive-v72.js']){
  assert.ok(!indexModules.includes(file),'Double chargement de '+file);
  const source=read(file).trim();
  const offset=qcmRuntime.indexOf(source,end);
  assert.ok(offset>=0,'Module absent ou déplacé dans le script QCM '+file);
  end=offset+source.length;
}
const releaseChangelog=`v${meta.build}-changelog.js`;
assert.ok(indexModules.includes(releaseChangelog),`Changelog de release absent de l’index: ${releaseChangelog}`);
assert.deepEqual(swModules,indexModules,'index.html et service worker ne chargent pas les mêmes modules dans le même ordre');

const baseMatch=sw.match(/const BASE_ASSETS=\[(.*?)\];/s);
assert.ok(baseMatch,'Liste BASE_ASSETS absente du service worker');
const baseAssets=[...baseMatch[1].matchAll(/'([^']+)'/g)].map(m=>m[1].replace(/^\.\//,'').replace(/\?.*$/,''));
for(const name of swModules)assert.ok(baseAssets.includes(name),`Module absent du pré-cache PWA: ${name}`);

const features=read('features-v9.js');
assert.match(features,/function ensureSingleFavoriteButton\(\)/,'Garde-fou favori QCM unique absent');
assert.match(features,/cleanMetaText\(theme\)===cleanMetaText\(course\)/,'Déduplication Cours/Thème absente');

const themes=read('v79-themes.js');
assert.match(themes,/function clearCourseCustomizer\(\)/,'Nettoyage du personnalisateur historique absent');
assert.match(themes,/querySelector\('#v79Builder'\)\?\.remove\(\)/,'Ancien builder Cours non supprimé');
assert.match(themes,/querySelector\('#v79ThemesCard'\)\?\.remove\(\)/,'Ancienne carte Thèmes non supprimée');

const course=read('v74-pack.js');
assert.ok(course.includes('Réviser ce cours'),'Action Réviser ce cours absente');
assert.ok(course.includes('Tous les QCM du cours'),'Action Tous les QCM du cours absente');
assert.ok(!course.includes('QCM favoris de ce cours'),'Ancienne action Favoris du cours réintroduite');

const revision=read('v81-suite.js');
for(const token of ['id="vcrCourse"','id="vcrTheme"','data-cdiff','data-ccount','data-cmode','id="vcrLaunch"'])assert.ok(revision.includes(token),`Constructeur Révision incomplet: ${token}`);
assert.ok(revision.includes('Correction après chaque question.'),'Texte mode Entraînement absent');
assert.ok(revision.includes('Correction et résultat uniquement à la fin.'),'Texte mode Examen absent');
assert.ok(!revision.includes('Intermédiaire'),'Libellé Intermédiaire réintroduit : utiliser Moyen');
assert.ok(revision.includes('Moyen'),'Libellé Moyen absent des filtres de difficulté');

const redesign=read('v8309-revision-redesign.js');
for(const token of ['v8309WeakBtn','Plus de filtres','v8309-quick','v8309-exam','v8309-goal'])assert.ok(redesign.includes(token),`Révision allégée incomplète: ${token}`);

const homeResources=read('v8312-home-revision.js');
for(const token of ["h.querySelector('.v76-today')?.remove()","IFSI_CHANGELOG.week()","v8312NewsList","Aucune mise à jour ces sept derniers jours.","v8312MyRevision","dash=document.createElement('div')","grid-template-columns:minmax(0,1.8fr) repeat(3,minmax(0,.55fr))"])assert.ok(homeResources.includes(token),`Accueil/Révision V8.30.17 incomplet: ${token}`);
assert.ok(!homeResources.includes('data-newsfilter="app"'),'Les évolutions techniques ne doivent plus être affichées dans les filtres de l’accueil');
assert.ok(!homeResources.includes("if(!dash)return false"),'Ma révision ne doit plus dépendre de la présence de l’ancien dashboard');
assert.equal(JSON.parse(read('data/release-news.json'))[0].date,meta.releasedAt);

// V8.30.96 : garde-fou sur l'annonce effectivement visible, les MP3 et la PWA.
if(meta.build==='8396'){
 const latest=read(releaseChangelog),startup=read('v8303-home-startup.js'),home=read('v8312-home-revision.js');
 assert.ok(latest.includes("v8396Change")&&latest.includes("25 nouveaux vocaux de révision"),'Annonce des 25 vocaux absente');
 for(const name of ['système endocrinien','système digestif','système immunitaire','anatomie locomotrice','homéostasie','niveaux d’organisation'])assert.ok(latest.includes(name),'Cours manquant dans le changelog : '+name);
 assert.ok(home.includes("v8396Change:{type:'resource'"),'Annonce non classée comme ressource');
 assert.ok(startup.includes("'IFSI_V8395_CHANGELOG','IFSI_V8396_CHANGELOG'"),'Nouveau changelog non rejoué au démarrage');
 assert.equal(indexModules.filter(n=>n==='v8396-changelog.js').length,1,'Changelog chargé en double');
 assert.ok(baseAssets.includes('v8396-changelog.js'),'Changelog absent du pré-cache');
 assert.ok(appVersion.includes('25 nouveaux vocaux de révision disponibles pour six cours'),'Version d’accueil non mise à jour');
 const vocals=JSON.parse(read('vocals.json'));
 assert.equal(vocals.length,105,'105 MP3 attendus (80 historiques + 25 nouveaux)');
 assert.equal(new Set(vocals.map(v=>v.driveId)).size,105,'Identifiants Drive dupliqués');
 for(const [id,n] of [['systeme_endocrinien',5],['systeme_digestif',5],['systeme_immunitaire',5],['appareil_locomoteur',5],['homeostasie',3],['niveaux_organisation',2]]){
  const additions=vocals.filter(v=>v.courseId===id&&/_2026_\d{2}$/.test(v.id));
  assert.equal(additions.length,n,id+': nombre de nouveaux vocaux incorrect');
  assert.ok(additions.every(v=>v.mime==='audio/mpeg'&&v.durationSeconds>0&&v.durationSeconds<600),id+': MP3 invalide ou trop long');
 }
}

const baseChangelog=read('changelog-v742.js');
assert.ok(baseChangelog.includes("if (document.getElementById('v742Changelog')) return"));
assert.ok(!baseChangelog.includes('alreadyCurrent'),'Le journal historique ne doit plus réinitialiser une version moderne');

const startup=read('v8303-home-startup.js');
for(const token of ["if(!$('v742Changelog'))window.IFSI_CHANGELOG?.refresh?.()","if(ready||++ticks>=20)clearInterval(timer)"])assert.ok(startup.includes(token),`Stabilisation démarrage incomplète: ${token}`);
assert.ok(!startup.includes('ticks>=80'),'La boucle de synchronisation accueil ne doit plus durer 8 secondes');

const settings=read('v87-settings.js');
for(const token of ['Journal des évolutions','toutes les mises à jour','window.IFSI_CHANGELOG.loadHistory()','id="v87Whatsapp"','function latestResourceAnnouncement()','https://wa.me/?text='])assert.ok(settings.includes(token),`Paramètres/journal/partage WhatsApp incomplet: ${token}`);

// TNR supports officiels : tout lien doit rester atteignable via une carte visible ou son parent.
const registry=JSON.parse(read('course-registry-v741.json'));
const registered=new Map(registry.courses.map(c=>[c.id,c]));
const drivePattern=/^https:\/\/drive\.google\.com\/(?:file\/d\/|drive\/folders\/)[A-Za-z0-9_-]+(?:\/view)?$/;
assert.equal(registry.version,meta.version,'Registre des supports désynchronisé de la release');
for(const c of registry.courses){
 if(c.officialSupportUrl){
  const d=JSON.parse(read('docs/course-deliveries.json')).courses.find(d=>d.courseId===c.id);
  if(d?.updateContract==='official_reviewed_scoped_bundle_v1'){
   assert.equal(c.officialSupportUrl,'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/'+d.officialSupportArtifact.path);
   assert.ok(fs.existsSync(d.officialSupportArtifact.path),'Support officiel local absent');
  }else assert.match(c.officialSupportUrl,drivePattern,'Lien Drive incorrect : '+c.label);
 }
 if(c.parentId){
   const parent=registered.get(c.parentId);
   assert.ok(parent,'Sous-cours sans parent : '+c.label);
   assert.notEqual(parent.showInCourses,false,'Parent de sous-cours masqué : '+c.label);
 }
 if(c.showInCourses===false&&c.officialSupportUrl)assert.ok(c.parentId,'Support officiel inaccessible : '+c.label);
 if(Array.isArray(c.officialSupportItems))for(const p of c.officialSupportItems){
   assert.ok(p.title?.trim(),'Titre de partie vide : '+c.label);
   assert.match(p.url||'',/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/view$/,'Document de cours invalide : '+c.label);
 }
}
const subcourses=registry.courses.filter(c=>c.parentId==='appareil_locomoteur');
assert.equal(subcourses.length,5,'Les cinq sous-cours locomoteur doivent être répertoriés');
assert.equal(subcourses.filter(c=>c.officialSupportUrl).length,5,'Les cinq supports de sous-cours locomoteur doivent être liés');
assert.ok(registered.get('chirurgie_orthopedique').officialSupportUrl?.includes('1iHpfzotgrvRQmuM0CUKTiMnyFGfXtoF8'),'Le support officiel de chirurgie orthopédique doit rester accessible');
for(const id of ['cellules_tissus','epistemologie_savoirs'])assert.equal(registered.get(id).officialSupportItems?.length,3,'Trois parties PDF distinctes requises : '+id);
for(const token of ['v74-tile-support','v74-official-shortcut','v74-official-parts','v74-child-supports','v74-child-link','Support officiel non disponible','children.map(child=>','parentId===courseMeta.id'])assert.ok(course.includes(token),'Navigation support officiel manquante : '+token);
assert.ok(course.includes('b.onclick=()=>openCourse74(b.dataset.course74)'),'Navigation de la carte cours régressée');
assert.ok(course.includes("link.target='_blank'"),'Ouverture externe du support manquante');
// Les sources du professeur doivent rester distinctes des fiches de révision.
const cardio=registered.get('systeme_cardiovasculaire');
const cardioSheet=[...JSON.parse(read('sheets-1.json')),...JSON.parse(read('sheets-2.json')),...JSON.parse(read('sheets-3.json'))].find(x=>x.courseId==='systeme_cardiovasculaire');
assert.ok(cardioSheet?.url,'La fiche cardiovasculaire doit rester accessible dans les fiches de révision');
assert.ok(cardio?.officialSupportUrl?.includes('153nGJAeW-Q_5fvLPK92KjYlcFz_7JDHS'),'Le PDF officiel cardiovasculaire nouvellement reçu doit être référencé');
assert.notEqual(cardio.officialSupportUrl,cardioSheet.url,'Une fiche de révision ne doit jamais être présentée comme support source du cours');
assert.ok(!cardio.captureSupportUrl,'Des captures ne doivent pas remplacer le PDF officiel reçu');
for(const c of registry.courses){
 for(const field of ['captureSupportUrl']){
   if(c[field])assert.match(c[field],drivePattern,'Lien captures provisoires invalide : '+c.label);
 }
 for(const p of c.captureSupportItems||[]){
   assert.ok(p.title?.trim(),'Capture de cours sans titre : '+c.label);
   assert.match(p.url||'',/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/view$/,'Capture de cours sans lien valide : '+c.label);
 }
}
for(const token of ['v74-original-support','Support du cours (documents sources)','📸 Captures du cours — provisoires','Support du cours non disponible','📄 Fiches de révision','courseSourceHtml','captureSupportUrl','captureSupportItems']){
 assert.ok(course.includes(token),'Séparation source de cours / fiche de révision absente : '+token);
}
// Les PDF de QCM restent classés avec les entraînements, jamais avec les supports sources.
const bientraitance=registered.get('d1_bientraitance');
const publications=JSON.parse(read('docs/course-deliveries.json'));
const bientraitanceRevision=publications.scopedCourseRevisions?.find(r=>r.courseId==='d1_bientraitance'&&r.profile==='additive_written_qcm_v1');
if(bientraitanceRevision){
 validateScopedRevisions(publications);
 assert.equal(bientraitance.qcmPdfQuestionCount,bientraitanceRevision.questionIds.length);
 assert.equal(bientraitance.qcmPdfUrl,'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/'+bientraitanceRevision.publicArtifacts.find(a=>a.role==='qcm').path);
 const original=JSON.parse(read(bientraitanceRevision.baselinePath)).course;
 assert.equal(original.qcmPdfQuestionCount,40);
 assert.match(original.qcmPdfUrl,/D1_Bientraitance_QCM_40_Corriges\.pdf$/);
}else{
 assert.equal(bientraitance?.qcmPdfQuestionCount,40,'La bientraitance doit conserver ses 40 questions PDF');
 assert.match(bientraitance?.qcmPdfUrl||'',/D1_Bientraitance_QCM_40_Corriges\.pdf$/,'Le PDF QCM de bientraitance doit rester lié');
}
for(const token of ['v74-qcm-section','🧠 QCM','const qcmDocuments=','const qcmPdfCards=','isQcmDocument74(x)','!isQcmDocument74(x)'])
 assert.ok(course.includes(token),'Le bloc dédié QCM est incomplet : '+token);
const qcmDisplay=course.indexOf('v74-qcm-section');
const sourceDisplay=course.indexOf('  ${courseSourceHtml}',qcmDisplay);
const docsDisplay=course.indexOf('  ${extraDocs?',sourceDisplay);
assert.ok(qcmDisplay>=0&&sourceDisplay>qcmDisplay&&docsDisplay>sourceDisplay,'Les QCM PDF doivent précéder les supports et les documents génériques');
assert.ok(!course.includes("const extraDocs=[['📝','QCM PDF"),'Le PDF QCM ne doit plus alimenter Documents du cours');
assert.ok(course.includes('d.qs.length||qcmPdfCards'),'Un cours avec PDF QCM mais sans banque interactive doit présenter sa section QCM');

console.log('✅ TNR provenance : supports officiels, captures provisoires et fiches de révision bien séparés');

console.log('✅ TNR des liens officiels, sous-cours masqués et PDF multiparties validés');

console.log(`✅ Régression UX et cohérence release contrôlées pour V${meta.version} build ${meta.build}`);
