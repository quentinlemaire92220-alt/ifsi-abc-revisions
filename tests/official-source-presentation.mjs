import {readHistoricalAudioJson} from './historical-audio-fixture.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=p=>readFileSync(p,'utf8');
const registry=readHistoricalAudioJson('course-registry-v741.json');
const sheets=[1,2,3].flatMap(n=>JSON.parse(read('sheets-'+n+'.json')));
const source=read('v74-pack.js'),nav=read('course-navigation-ui-v2.js');
const helpers=source.slice(source.indexOf('const receivedSourceUpdates74='),source.indexOf('function addStyles74()'));
const api=runInNewContext(helpers+'\n({state:sourceState74,replaced:replacedDocument74,label:studentDocumentLabel74})');
const course=id=>registry.courses.find(c=>c.id===id);
for(const id of ['vih_b13_20261027','responsabilite_exercice_professionnel','psychologie_sante','sante_mondiale_sante_france','theorie_gestion_symptomes_td','entretien_infirmier']){
 const state=api.state(course(id));assert.equal(state.received,true,id+': réception officielle absente');
 if(id!=='psychologie_sante')assert.equal(state.reviewPending,true,id+': réserve de relecture effacée');
 assert.doesNotMatch(state.note,/support (?:officiel intégral attendu|natif non disponible)/i,id+': ancien message de manque');
}
assert.equal(api.state(course('fievre_retour_voyage_paludisme')).received,false,'Ne pas inventer le PDF du paludisme');
assert.equal(api.state(course('pharmacologie')).received,false,'Ne pas inventer le support de pharmacologie');
assert.equal(api.state(null).received,false);
assert.equal(api.state(course('d1_bientraitance')).note,course('d1_bientraitance').sourceNote,'Les sources exactes restent consultables sans support officiel');
const elements=[];
const document={createElement(){const attrs={};const el={setAttribute(k,v){attrs[k]=v},addEventListener(){},attrs};elements.push(el);return el}};
const context={window:{IFSI_V74:{sourceState:api.state}},document};
runInNewContext(nav.slice(nav.indexOf('  function sourceState(course)'),nav.indexOf('  // Pictogrammes'))+'\nthis.tag=makeTag;this.why=statusWhy;',context);
assert.equal(context.tag(course('vih_b13_20261027')).textContent,'Ressources de révision en relecture');
assert.equal(context.tag(course('theorie_gestion_symptomes_td')).textContent,'Ressources de révision en relecture');
assert.equal(context.tag(course('fievre_retour_voyage_paludisme')).textContent,'Provisoire');
assert.doesNotMatch(context.why(course('vih_b13_20261027')),/non reçu|attendu/i);
const unavailableCode=source.match(/const unavailableSheet74=doc=>([^;]+);/)[1];
const unavailable=runInNewContext('(doc)=>('+unavailableCode+')',{S:sheets});
const psychology=sheets.filter(s=>s.courseId==='psychologie_sante');
assert.deepEqual(psychology.filter(s=>!unavailable(s)).map(s=>s.resourceId),['psychologie_sante_fiche_20261102_52p']);
const relation=course('d1_relation_soignant_soigne_ecoute_active').additionalDocuments;
const old=relation.filter(d=>api.replaced(d));assert.equal(old.length,2);
assert.ok(relation.some(d=>/21 pages/.test(d.label)&&!api.replaced(d)));
const world=course('sante_mondiale_sante_france').additionalDocuments;
assert.equal(world.filter(d=>api.replaced(d)).length,2);
assert.ok(world.some(d=>/V7.3/.test(d.label)&&!api.replaced(d)));
assert.equal(api.replaced({url:'https://example.org/other.pdf'}),false);
assert.equal(api.label('Fiche — PROVISOIRE',course('vih_b13_20261027')),'Fiche — Relecture en cours');
assert.equal(api.label('Fiche — PROVISOIRE',course('pharmacologie')),'Fiche — PROVISOIRE');
for(const text of ['!unavailableSheet74(x)&&!replacedDocument74(x)','&&!replacedDocument74(x))','receivedOfficial.received?','v74-source-review-note'])assert.ok(source.includes(text),'Filtre/état non branché: '+text);
assert.ok(nav.includes("sourceState(course).note || EXPLANATION"),'Explication doit utiliser le statut documentaire actuel');
console.log('PASS : réception officielle et relecture distinctes ; 4 liens remplacés et 3 fiches archivées masqués ; dernier PDF et cours sans support préservés.');

// Le registre actuel complète la vue historique sans modifier les lots signés.
const current=JSON.parse(read('course-registry-v741.json')).courses;
const status=id=>api.state(current.find(c=>c.id===id));
assert.equal(status('vih_b13_20261027').reviewPending,false);
assert.equal(status('theorie_gestion_symptomes_td').reviewPending,true);
assert.match(status('entretien_infirmier').note,/approuvée/);
for(const id of ['diagnostic_bacteriologie','infections_neuro_meningees']){
  assert.ok(status(id).received&&status(id).reviewPending);
  assert.ok(!current.find(c=>c.id===id).officialSupportUrl);
}
const player=read('vocals-v73.js');
const episode=runInNewContext(player.slice(player.indexOf('const reviewedEpisodes73='),player.indexOf('let V=[];'))+'episodeReview73');
const deliveries=JSON.parse(read('docs/course-deliveries.json')).courses;
const tracks=JSON.parse(read('vocals.json'));
const mirrors=JSON.parse(read('audio-drive-mirrors-v1.json')).entries;
const reviewed=tracks.filter(episode);
assert.equal(reviewed.length,8);
for(const v of reviewed){
  const lot=deliveries.find(c=>c.courseId===v.courseId);
  assert.equal(lot.pedagogicalValidated,true);
  assert.equal(lot.publicationApproval.status,'approved');
  assert.equal(lot.interactiveAudioReview.listeningReview,'completed');
  assert.equal(lot.interactiveAudioReview.documentaryReview,'completed');
  const proof=lot.interactiveAudioReview.episodes.find(e=>e.vocalId===v.id);
  assert.equal(proof.audioSha256,mirrors.find(m=>m.id===v.id&&m.driveId===v.driveId).sourceSha256);
  assert.equal(episode({...v,courseId:'other'}),'');
  assert.equal(episode({...v,id:'other'}),'');
}
for(const c of current.filter(c=>api.state(c).audioOnly)){
  const lot=deliveries.find(l=>l.courseId===c.id);
  assert.equal(lot.publicationApproval.scope,'audio_only');
  assert.equal(api.state(c).received,lot.sourceBasis.nativeSupportAvailable);
  assert.equal(api.state(c).badge,'');
  assert.equal(tracks.filter(v=>v.courseId===c.id).length,2);
  assert.equal(reviewed.filter(v=>v.courseId===c.id).length,2);
}
assert.equal(current.filter(c=>api.state(c).audioOnly).length,2);
console.log('PASS : statuts actuels et 8 épisodes rapprochés des preuves de revue et des copies audio.');
const restricted=runInNewContext(helpers+'\nrestrictedPlanche74');
const plates=current.find(c=>c.id==='stomatotherapie').additionalDocuments.filter(d=>restricted(d.url));
assert.equal(plates.length,2);
assert.ok(plates.every(d=>/^Planche anatomique/.test(d.label)));
assert.ok(source.includes('=>restrictedPlanche74(url)'));
assert.equal(restricted('https://drive.google.com/file/d/autre/view'),false);

// Décision ultérieure du propriétaire, limitée aux onze fichiers du lot initial.
const approval=JSON.parse(read('docs/course-revisions/psychometrie_audio_20261222.json'));
const lotPsy=deliveries.find(c=>c.courseId===approval.courseId);
assert.equal(approval.status,'owner_approved');
assert.equal(approval.scope,'vocals');
assert.deepEqual(approval.artifactSha256s,lotPsy.audioOwnerReview.artifactSha256s);
const idsPsy=tracks.filter(x=>x.courseId==='psychometrie').map(x=>x.id);
assert.equal(idsPsy.length,11);
assert.deepEqual(idsPsy.sort(),Object.keys(approval.artifactSha256s).sort());
assert.equal(status('psychometrie').reviewPending,false);
assert.equal(status('psychometrie').badge,'');
const studentContext={window:{},URL};
runInNewContext(read('course-classification.js'),studentContext);
const studentPsy=studentContext.window.IFSI_COURSE_CLASSIFICATION.studentRegistry({courses:current}).courses.find(c=>c.id==='psychometrie');
assert.match(current.find(c=>c.id==='psychometrie').sourceNote,/à vérifier à l’écoute/);
assert.match(studentPsy.sourceNote,/Nathalie Khatir/);
assert.doesNotMatch(api.state(studentPsy).note,/à vérifier à l’écoute/);
for(const id of ['diagnostic_bacteriologie','pharmacologie','systeme_cardiovasculaire'])assert.ok(status(id).reviewPending);

// L’ancienne fiche reste signalée si la transformation du catalogue est absente.
const cardioId='systeme_cardiovasculaire';
const classifier=studentContext.window.IFSI_COURSE_CLASSIFICATION;
const cardio=classifier.studentRegistry({courses:current}).courses.find(c=>c.id===cardioId);
assert.equal(api.state(cardio).reviewPending,false);
assert.equal(api.state(cardio).badge,'');
assert.equal(cardio.qcmPdfQuestionCount,57);
assert.ok(cardio.qcmPdfUrl.endsWith('/revisions-8516/B1_Cardiovasculaire_57_QCM.pdf'));
const cardioOriginal=sheets.find(s=>s.courseId===cardioId);
const cardioSheet=classifier.studentSheet(cardioOriginal);
assert.equal(cardioSheet.favoriteUrl,cardioOriginal.url);
assert.equal(cardioSheet.pageCount,17);
assert.ok(cardioSheet.url.endsWith('/revisions-8516/B1_Cardiovasculaire.pdf'));
for(const url of [cardioSheet.url,cardio.qcmPdfUrl]){
 const path='assets/'+url.split('/assets/')[1];
 assert.equal(readFileSync(path).subarray(0,5).toString(),'%PDF-');
 assert.ok(read('sw.js').includes('./'+path));
}
// Une seconde copie du même support ne rend pas la révision déjà approuvée obsolète.
const rights=deliveries.find(c=>c.courseId==='droits_patients');
assert.equal(rights.status,'complete');
assert.equal(rights.validated,true);
assert.deepEqual(rights.blockers,[]);
assert.equal(rights.pedagogicalNonRegression.decision,'full_review_recorded');
assert.equal(rights.pedagogicalNonRegression.sourceCoverage,'complete');
assert.ok(current.find(c=>c.id===rights.courseId).officialSupportUrl.includes('/'+rights.supportDriveId+'/'));
assert.equal((await import('node:crypto')).createHash('sha256').update(readFileSync(rights.publicArtifacts.sheet.path)).digest('hex'),rights.pedagogicalNonRegression.sheetSha256);
assert.equal(status(rights.courseId).reviewPending,false);
assert.equal(status(rights.courseId).badge,'');
for(const id of ['arthrose','chirurgie_orthopedique','parametres_vitaux'])assert.ok(status(id).reviewPending);

const quizLabels=runInNewContext(source.slice(source.indexOf('function courseQuizLabel74('),source.indexOf('function renderCourses74('))+'courseQuizLabel74');
const nine=Array.from({length:9},(_,i)=>({vocabularyTermId:'v'+i}));
assert.equal(quizLabels(nine).badge,'9 QCM de vocabulaire');
assert.equal(quizLabels(nine).subtitle,'9 questions');
assert.equal(quizLabels([...nine,{},{}]).subtitle,'10 questions aléatoires parmi 11');
assert.equal(quizLabels([...nine,{}]).badge,'10 QCM');
assert.equal(quizLabels([{}]).subtitle,'1 question');

// Les ressources historiques restent accessibles. Chaque réserve désigne une limite précise.
for(const [id,pattern] of Object.entries({
  theorie_gestion_symptomes_td:/enregistrement original/,entretien_infirmier:/17 thèmes/,
  diagnostic_bacteriologie:/deux planches/,infections_neuro_meningees:/ponction lombaire/,
  ethique_infirmiere:/EHPAD/,parametres_vitaux:/température/,arthrose:/attribution/,
  chirurgie_orthopedique:/hanche/,pharmacologie:/diaporama original/,
  administration_medicamenteuse:/neuf questions/,fievre_retour_voyage_paludisme:/destination/
})){
 const state=status(id);
 assert.equal(state.reviewPending,true,id);
 assert.match(state.note,pattern,id);
 assert.doesNotMatch(state.badge,/vérifié(?:e|s|es)?$/i);
}
assert.ok(status('fievre_retour_voyage_paludisme').note.startsWith(course('fievre_retour_voyage_paludisme').sourceNote));

// Les documents révisés remplacent seulement les deux éditions B1 en vue étudiante.
for (const [id,count] of [['arthrose',40],['chirurgie_orthopedique',30]]) {
 const c=classifier.studentRegistry({courses:current}).courses.find(x=>x.id===id);
 const previous=sheets.find(x=>x.courseId===id);
 const sheet=classifier.studentSheet(previous);
 assert.equal(sheet.favoriteUrl,previous.url);
 assert.equal(sheet.pageCount,15);
 assert.equal(sheet.provisional,false);
 assert.equal(api.state(c).reviewPending,false);
 assert.equal(api.state(c).badge,'');
 assert.equal(c.qcmPdfQuestionCount,count);
 assert.equal(c.officialSupportUrl,current.find(x=>x.id===id).officialSupportUrl);
 for(const url of [sheet.url,c.qcmPdfUrl]){
  const path='assets/revisions-8519/'+url.split('/revisions-8519/')[1];
  const bytes=readFileSync(path);
  assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
  const hash=(await import('node:crypto')).createHash('sha256').update(bytes).digest('base64');
  assert.ok(read('sw.js').includes('"./'+path+'": "'+hash+'"'));
 }
}

// L'ancienne édition et ses avertissements sont conservés dans le registre d'origine.
for(const [id,pages,count] of [['parametres_vitaux',18,50],['ethique_infirmiere',20,60]]){
 const c=classifier.studentRegistry({courses:current}).courses.find(x=>x.id===id);
 const previous=sheets.find(x=>x.courseId===id&&(id!=='ethique_infirmiere'||x.partId==='p02'));
 const sheet=classifier.studentSheet(previous);
 assert.equal(sheet.favoriteUrl,previous.url);
 assert.equal(sheet.pageCount,pages);
 assert.equal(sheet.provisional,false);
 assert.equal(api.state(c).reviewPending,false);
 assert.equal(api.state(c).badge,'');
 assert.equal(c.qcmPdfQuestionCount,count);
 assert.equal(c.officialSupportUrl,current.find(x=>x.id===id).officialSupportUrl);
 for(const url of [sheet.url,c.qcmPdfUrl]){
  const path='assets/revisions-8520/'+url.split('/revisions-8520/')[1];
  const hash=(await import('node:crypto')).createHash('sha256').update(readFileSync(path)).digest('base64');
  assert.ok(read('sw.js').includes('"./'+path+'": "'+hash+'"'));
 }
}
const edits=JSON.parse(read('qextra-63.txt'));
assert.equal(new Set(edits.map(q=>q.id)).size,110);
assert.deepEqual(edits.filter(q=>q.caseId==='care_ehpad').map(q=>q.id),Array.from({length:12},(_,i)=>'care_p02_0'+(25+i)));

// Les anciens favoris conservent leurs clés. Aucun lien actif ne doit ouvrir une source privée.
{
 const view=classifier.studentRegistry({courses:current}).courses;
 assert.ok(!view.find(x=>x.id==='stomatotherapie').additionalDocuments.some(d=>restricted(d.url)));
 const replaced=sheets.filter(x=>['methodes_travail_reussite','competences_psychosociales','vaccination_prs','responsabilite_exercice_professionnel','hepatites_virales'].includes(x.courseId)&&classifier.studentSheet(x).favoriteUrl);
 assert.equal(replaced.length,5);
 const d1=sheets.filter(x=>x.courseId?.startsWith('d1_')&&x.driveId&&x.url.includes('github.io/'));
 assert.equal(d1.length,4);
 const urls=[];
 for(const raw of [...replaced,...d1]){
  const live=classifier.studentSheet(raw);
  assert.ok(!live.driveId);
  if(replaced.includes(raw))assert.equal(live.favoriteUrl,raw.url);
  urls.push(live.url);
 }
 const hep=view.find(c=>c.id==='hepatites_virales');
 assert.equal(hep.officialSupportUrl,null);
 urls.push(hep.qcmPdfUrl,hep.flashcardsPdfUrl,view.find(c=>c.id==='responsabilite_exercice_professionnel').qcmPdfUrl);
 for(const url of urls){
  const prefix='https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/';
  assert.ok(url.startsWith(prefix+'assets/'));
  assert.equal(readFileSync(url.slice(prefix.length)).subarray(0,5).toString(),'%PDF-');
 }
 const blocked=sheets.map(classifier.studentSheet).find(s=>s.courseId==='prevention_ias_asepsie'&&s.accessRestricted);
 assert.ok(blocked?.favoriteUrl&&!blocked.url&&!blocked.driveId);
 console.log('PASS 12 PDF publics, favoris préservés et 4 sources indisponibles écartées.');
}
