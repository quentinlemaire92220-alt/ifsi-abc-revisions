(()=>{
'use strict';
const progressStorage=window.IFSI_PROGRESS_STORAGE||globalThis.localStorage;
const VERSION='8.11';
const DOC_FAV_KEY='ifsiabc_v74_resource_favorites_v1';
const Q_FAV_KEY='ifsiabc_favorites_v1';
const VOCAL_KEY='ifsiabc_vocals_v1';
let selectedCourse='',displayedCourseData=null,displayedCourseMeta=null,displayedQuestionCount='';
const $74=id=>document.getElementById(id);
const esc74=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm74=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const readJSON74=(k,d)=>{try{return JSON.parse(progressStorage.getItem(k)||JSON.stringify(d))}catch{return d}};
const writeJSON74=(k,v)=>progressStorage.setItem(k,JSON.stringify(v));
const qCourse=q=>q?.course||q?.theme||'';
const vocals74=()=>window.IFSI_V73?.getVocals?.()||[];
const vocalState74=()=>window.IFSI_V73?.getState?.()||readJSON74(VOCAL_KEY,{listened:[],favorites:[],lastId:null});
const favoriteSet74=items=>new Set(Array.isArray(items)?items.filter(id=>typeof id==='string'):[]);
const qFavs74=()=>favoriteSet74(readJSON74(Q_FAV_KEY,[]));
const docFavs74=()=>favoriteSet74(readJSON74(DOC_FAV_KEY,[]));
const docKey74=(type,url)=>`${type}|${url}`;

// Statuts de présentation limités aux ressources examinées. Aucun lien privé.
const receivedSourceUpdates74=Object.freeze({
  vih_b13_20261027:'Support officiel reçu. Le rapprochement des révisions reste à vérifier.',
  responsabilite_exercice_professionnel:'Le support officiel a été reçu. La comparaison des ressources du cours et du TD reste à terminer.',
  infections_neuro_meningees:'Support officiel reçu. Pour la ponction lombaire, le corrigé distingue la surveillance de la prévention des céphalées. La consigne de repos du diaporama reste à préciser avec l’équipe enseignante.',
  diagnostic_bacteriologie:'Les deux planches sont aussi réunies en un seul recueil. Leurs légendes restent à comparer au support du cours.',
  organisation_systeme_sante:'Support officiel reçu. Les deux vocaux ont été vérifiés à l’écoute.'
});
const resourceReviews74=Object.freeze({
  diagnostic_bacteriologie:['Révisions à vérifier',receivedSourceUpdates74.diagnostic_bacteriologie],
  roles_missions_ide:['','Les deux vocaux ont été vérifiés à l’écoute et à partir de la transcription. Le support officiel reste à confirmer.'],
  organisation_systeme_sante:['',receivedSourceUpdates74.organisation_systeme_sante],
  theorie_gestion_symptomes_td:['Ressources de révision en relecture','La fiche et les exercices reprennent le TD et sa transcription. L’enregistrement original n’a pas pu être comparé à la transcription.'],
  entretien_infirmier:['Ressources de révision en relecture','La présentation des documents a été approuvée. Les 17 thèmes de la fiche ont été rapprochés du support et des deux transcriptions. L’intégralité des échanges oraux reste à confirmer.'],
  fievre_retour_voyage_paludisme:['Provisoire','Pour la prévention, tenir compte de la destination et des conditions du séjour.'],
  parametres_vitaux:['Fiche provisoire','Les PDF sont issus de la transcription. Pour la température, le cycle cardiaque et l’hypertension, les QCM et flashcards de l’application précisent les anciens repères des PDF. Le support enseignant reste à retrouver.'],
  pharmacologie:['Fiches provisoires','Les fiches reposent sur les captures et les notes disponibles. Les 68 corrigés concordent avec le PDF, mais le diaporama original reste à comparer.'],
  ethique_infirmiere:['Partie 2 provisoire','Le support de la première partie ne couvre pas à lui seul les éthiques du care. Le cas en EHPAD de la deuxième partie reste à rapprocher de sa source.'],
  arthrose:['Fiche provisoire','La fiche repose sur les notes du cours médical. L’attribution du cours chirurgical dans les anciens documents reste à confirmer.'],
  chirurgie_orthopedique:['Fiche provisoire','La fiche repose sur la transcription. Les consignes pour la hanche et le genou sont distinctes. Le premier lever après prothèse de hanche est à adapter à la situation.'],
  systeme_cardiovasculaire:['Révisions à vérifier','Cette ancienne édition ne reprend pas la répartition de la volémie de la diapositive 73.'],
  administration_medicamenteuse:['Sources à vérifier','Les neuf questions portent sur le vocabulaire. Les documents de révision restent à rapprocher de l’ensemble des supports de séance.'],
});
function sourceState74(course){
  const id=course?.id;
  if(course?.reviewedDocuments8512){
    return {received:true,documentsReviewed:true,audioOnly:false,revised:false,reviewPending:false,
      badge:'',note:course.sourceNote};
  }
  // Les anciennes versions du VIH gardent leur réserve. La révision officielle la remplace.
  const revised=id==='vih_b13_20261027'&&course.primarySheetResourceId==='vih_correction_20261109_sheet'&&course.sourceStatus==='official';
  const receipt=!revised&&receivedSourceUpdates74[id];
  const received=!!course&&(course.officialSupport===true||course.nativeSupportAvailable===true||!!receipt||
    (!!course.officialSupportUrl&&course.officialSupportCoverage!=='partial'));
  const detail=resourceReviews74[id];
  const audioOnly=id==='roles_missions_ide'||id==='organisation_systeme_sante';
  const badge=audioOnly?'':detail?.[0]||(receipt?'Ressources de révision en relecture':'');
  return {received,audioOnly,badge,revised,reviewPending:!audioOnly&&(!!badge||course?.provisional===true),
    note:id==='fievre_retour_voyage_paludisme' ? [course?.sourceNote,detail?.[1]].filter(Boolean).join(' ') :
      detail?.[1]||receipt||String(course?.sourceNote||'')};
}
const restrictedPlanche74=url=>/\/(?:1lG-rVWfoUMl9xqP3P2qHCvR-I5fVjjiK|1Xqb-kXAX0flb7hTZnXeqoajHHFu9ZJBo)\/view(?:[?#]|$)/.test(url);
const replacedDocumentUrls74=new Set([
  'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/relation-soignant-ecoute/D1_Relation_Soignant_Soigne_Fiche_Revision.pdf',
  'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/relation-soignant-ecoute/D1_Relation_Soignant_Soigne_Flashcards_40.pdf',
  'https://drive.google.com/file/d/1dD5itQ7ikaQvz9oUpAZEr7vo8cDFOLKQ/view',
  'https://drive.google.com/file/d/10Gg_4oTzVn7qM6Cm2J9R69albTl-3ZPm/view'
]);
const replacedDocument74=doc=>replacedDocumentUrls74.has(String(doc?.url||'').split(/[?#]/)[0]);
const studentDocumentLabel74=(label,course)=>sourceState74(course).received?String(label||'').replace(/\bprovisoire\b/gi,'Relecture en cours'):String(label||'');

function addStyles74(){
  if($74('v74css'))return;
  const s=document.createElement('style');s.id='v74css';s.textContent=`
  .v74-ue-study{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:16px;border:1px solid #c6b3ea;border-radius:16px;background:#f6f1ff;color:inherit;text-decoration:none;min-width:0}body.v72-dark #v74CourseGrid .v74-ue-study{background:#302843;border-color:#68558d;color:#faf7ff}
  body.v72-dark #v74CourseGrid .v74-ue-study small{color:#e2dbee}
  body.v72-dark #v74CourseGrid .v74-ue-study .v74-study-open{background:#6941c6;color:white}
  .v74-ue-study:focus-visible{outline:3px solid #6941c6;outline-offset:3px}.v74-ue-study>div{flex:1 1 230px;min-width:0}.v74-ue-study strong,.v74-ue-study small{display:block;overflow-wrap:anywhere}.v74-ue-study small{margin-top:5px;line-height:1.45;color:var(--muted)}.v74-ue-study .v74-study-open{padding:10px 14px;border-radius:10px;background:#6941c6;color:white;font-weight:700;min-height:44px;box-sizing:border-box}
  .app{padding-bottom:130px!important}\n  #v71SearchCard{display:none!important}.v74-search{display:grid;gap:9px}.v74-search-results{display:grid;gap:7px;max-height:460px;overflow:auto}.v74-search-item{display:block;width:100%;border:1px solid var(--line);border-radius:13px;padding:10px 11px;background:var(--card);color:var(--ink);text-align:left;text-decoration:none;cursor:pointer}.v74-search-item .kind{display:inline-block;font-size:10px;font-weight:900;border-radius:999px;padding:3px 7px;margin-right:6px;background:#eee8fb;color:#6941c6}.v74-search-item .sub{font-size:12px;color:var(--muted);margin-top:4px}
  .v74-dashboard{border:1px solid #cfc2ee;background:linear-gradient(135deg,#fff,#f7f3ff)}.v74-dashboard-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:11px}.v74-action{border:1px solid var(--line);border-radius:14px;padding:11px;background:var(--card);color:var(--ink);text-align:left;cursor:pointer}.v74-action b{display:block;margin-bottom:3px}.v74-action .small{line-height:1.3}.v74-action:disabled{opacity:.55;cursor:not-allowed}.v74-priority{margin-top:10px;border-radius:14px;padding:11px;background:#eef9ff;border:1px solid #cae7f5}.v74-priority button{margin-top:8px}
  #v74CourseGrid .v74-course-card>.v74-course-subtitle{grid-column:2;grid-row:3;overflow-wrap:anywhere}
  #v74CourseGrid .v74-course-subtitle~.v74-master{grid-row:4}
  .v74-course-grid{display:grid;gap:16px}.v74-domain-group{border:1px solid var(--line);border-radius:20px;background:var(--card);overflow:hidden}.v74-domain-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;background:linear-gradient(135deg,#f7f3ff,#eefaf8);border-bottom:1px solid var(--line)}.v74-domain-title{display:flex;align-items:center;gap:10px}.v74-domain-badge{display:inline-flex;align-items:center;justify-content:center;padding:7px 11px;border-radius:999px;background:#6941c6;color:#fff;font-weight:900;font-size:12px}.v74-domain-name{font-weight:900;font-size:16px}.v74-domain-meta{font-size:11px;color:var(--muted);font-weight:800;margin-top:2px}.v74-domain-body{display:grid;gap:12px;padding:12px}.v74-ue-group{display:grid;gap:9px}.v74-ue-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 11px;border-radius:13px;background:#f8f6fc}.v74-ue-title{display:flex;align-items:center;gap:9px}.v74-ue-code{display:inline-flex;align-items:center;justify-content:center;min-width:52px;padding:6px 9px;border-radius:999px;background:#6941c6;color:white;font-weight:900;font-size:12px}.v74-ue-label{font-weight:900;font-size:15px}.v74-ue-count{font-size:11px;color:var(--muted);font-weight:800}.v74-ue-cards{display:grid;gap:9px}.v74-course-card{border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--card);cursor:pointer;text-align:left}.v74-course-card:hover{border-color:#bbaae8}.v74-course-card h3{margin:5px 0 8px;font-size:16px}.v74-course-meta{display:flex;gap:6px;flex-wrap:wrap}.v74-pill{font-size:11px;font-weight:800;border-radius:999px;padding:4px 8px;background:#f2eff8;color:#5c3ba7}.v74-pill.ok{background:#eaf8ef;color:#216e3b}.v74-master{height:7px;background:#ede9f3;border-radius:99px;overflow:hidden;margin-top:10px}.v74-master>span{display:block;height:100%;background:linear-gradient(90deg,var(--a),var(--p))}
  .v74-back{margin-bottom:8px}.v74-course-head h2{margin:4px 0}.v74-resource-block{margin-top:12px}.v74-resource-list{display:grid;gap:8px;margin-top:8px}.v74-resource{border:1px solid var(--line);border-radius:14px;padding:11px;background:var(--card)}.v74-resource .actions{display:grid;grid-template-columns:1fr auto;gap:7px;margin-top:8px}.v74-resource .actions .btn{min-width:0}.v74-star{border:1px solid var(--line);background:var(--card);border-radius:12px;padding:8px 11px;font-size:17px;cursor:pointer;color:#6941c6}.v74-star.on{background:#fff7d6;border-color:#f0c952;color:#7b5a00}.v74-course-actions{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}.v74-course-head{padding:22px}.v74-course-meta{margin-top:14px;gap:8px}.v74-master{margin-top:14px}.v74-course-actions .btn{padding:14px 16px}.v74-course-actions .btn b{display:block}.v74-course-actions .btn small{display:block;margin-top:4px;font-weight:650;opacity:.78}.v74-resource-block{margin-top:22px;padding:20px}.v74-resource-list{gap:12px;margin-top:12px}
  .v74-course-tile{min-width:0;display:flex;flex-direction:column;gap:7px}.v74-course-tile>.v74-course-card{flex:1;width:100%;color:var(--ink)}.v74-tile-support{display:flex;align-items:center;justify-content:center;font-size:12px;padding:10px 12px!important;min-height:38px}
.v74-official-parts{display:grid;gap:7px;margin-top:9px}.v74-official-part{display:block;text-align:left;font-size:12px}
  .v74-subcourse-actions{margin-top:8px}.v74-child-part{display:block;margin-top:7px;text-align:left;font-size:12px}.v74-child-link{display:inline-flex}
  .v74-original-support{border-left:3px solid var(--p)}.v74-original-docs{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.v74-source-status{margin-top:8px;font-weight:800}.v74-source-archive{margin-top:12px}.v74-original-docs .btn{max-width:100%}
  .v74-official-shortcut{margin-top:14px;display:flex;align-items:center}.v74-official-link{display:inline-flex;align-items:center;justify-content:center;min-height:42px}.v74-official-empty{display:inline-block;border:1px dashed var(--line);color:var(--muted);border-radius:12px;padding:10px 12px;font-size:13px;font-weight:750}
  .v74-fav-section{margin-top:14px}.v74-fav-list{display:grid;gap:8px}.v74-fav-empty{color:var(--muted);font-size:13px}.v74-docfav{margin-top:7px}.v74-count{font-size:12px;font-weight:850;color:var(--p)}
  body.v72-dark .v74-dashboard{background:#211e2a;border-color:#3b3548}body.v72-dark .v74-priority{background:#232d35;border-color:#354b58}body.v72-dark .v74-search-item,body.v72-dark .v74-action,body.v72-dark .v74-course-card,body.v72-dark .v74-resource,body.v72-dark .v74-star{background:#211e2a;color:#f4f0fb;border-color:#3b3548}body.v72-dark .v74-domain-group,body.v72-dark .v74-domain-head,body.v72-dark .v74-ue-head{background:#211e2a;color:#f4f0fb;border-color:#3b3548}body.v72-dark .v74-star.on{background:#3a3150;color:#f4d77d}
  @media(min-width:700px){.v74-ue-cards{grid-template-columns:repeat(2,1fr)}.v74-resource-list{grid-template-columns:repeat(2,1fr)}}
  @media(max-width:560px){.v74-dashboard-grid,.v74-course-actions{grid-template-columns:1fr}.v74-resource .actions{grid-template-columns:1fr auto}}
  `;document.head.appendChild(s);
}

function courseAliases74(course){
  const n=norm74(course);const out=[n];
  const rules=[
    [/biomol/,['biomolecules','biomolecule']],
    [/cellul/,['cellules','cellule']],
    [/homeost/,['homeostasie']],
    [/parasite|champignon/,['ecologie microbienne parasites champignons','parasites champignons']],
    [/diagnostic.*virolog/,['diagnostic virologie','diagnostic virologique']],
    [/physiopath.*infection/,['physiopathologie infections','physiopathologie infection']],
    [/immun/,['systeme immunitaire','immunitaire']],
    [/endocr/,['systeme endocrinien','endocrinien']],
    [/respir/,['systeme respiratoire','respiratoire']],
    [/urin/,['systeme urinaire','urinaire']],
    [/genet/,['information genetique','genetique']],
    [/niveaux.*organisation|organisation.*corps/,['niveaux organisation','niveaux organisation corps humain']],
    [/^virus$|ecologie.*virus/,['ecologie microbienne virus']],
    [/ias|aseps/,['ias asepsie hygiene','prevention des ias','asepsie hygiene ias']],
    [/neuro.*mening/,['infections neuro meningees','neuro meningees']],
    [/systeme nerveux|nerveux/,['systeme nerveux']]
  ];
  for(const [r,a] of rules)if(r.test(n))out.push(...a);
  return [...new Set(out.map(norm74).filter(Boolean))];
}
function resourceText74(x,type){return norm74(type==='sheet'?`${x.label||''} ${x.title||''} ${window.IFSI_COURSE_CLASSIFICATION?.sheetCode(x)||x.ue||''}`:`${x.title||''}`)}
function registryCourse74(course){
  const list=window.IFSI_V741?.getRegistry?.()?.courses||[];
  return list.find(c=>c.id===course)||list.find(c=>norm74(c.label)===norm74(course))||list.find(c=>c.aliases?.some(a=>norm74(a)===norm74(course)))||null;
}
function courseId74(course){return registryCourse74(course)?.id||window.IFSI_V741?.courseIdForLabel?.(course)||null}
function resourceMatchesCourse74(x,course,type){
  const id=courseId74(course);if(id&&x?.courseId)return x.courseId===id;
  const text=resourceText74(x,type),aliases=courseAliases74(course);if(aliases.some(a=>a.length>=4&&text.includes(a)))return true;
  const stop=new Set(['systeme','cours','partie','fondamentaux','fonctionnement','corps','humain','sciences','biomedicales']);
  const tokens=norm74(course).split(' ').filter(t=>t.length>=5&&!stop.has(t));if(!tokens.length)return false;return tokens.filter(t=>text.includes(t)).length>=Math.min(2,tokens.length);
}
function allCourses74(){
  const reg=window.IFSI_V741?.getRegistry?.()?.courses||[];
  if(reg.length){
    return reg.filter(c=>c.showInCourses!==false).map(c=>c.label).sort((a,b)=>a.localeCompare(b,'fr'));
  }
  const q=[...new Set((Array.isArray(Q)?Q:[]).map(qCourse).filter(Boolean))],v=vocals74().map(x=>x.course).filter(Boolean);
  return [...new Set([...q,...v])].sort((a,b)=>a.localeCompare(b,'fr'));
}
function courseData74(course){
  const id=courseId74(course),bundle=id?window.IFSI_V741?.resourcesForCourse?.(id):null;
  const qs=bundle?.questions||(Array.isArray(Q)?Q:[]).filter(q=>id?(q.courseId===id):qCourse(q)===course),vs=bundle?.vocals||vocals74().filter(v=>id?(v.courseId===id):norm74(v.course)===norm74(course));
  const sheets=(bundle?.sheets||(Array.isArray(S)?S:[]).filter(x=>resourceMatchesCourse74(x,course,'sheet'))).filter(x=>!unavailableSheet74(x)&&!replacedDocument74(x));
  const infos=bundle?.infographics||(Array.isArray(I)?I:[]).filter(x=>resourceMatchesCourse74(x,course,'info'));
  const stats=typeof st==='function'?st():{};const qstats=stats.v7QuestionStats||{};const seen=qs.filter(q=>(qstats[q.id]?.answered||0)>0);let ans=0,cor=0;for(const q of qs){ans+=qstats[q.id]?.answered||0;cor+=qstats[q.id]?.correct||0}
  const errors=new Set(stats.errors||[]);const err=qs.filter(q=>errors.has(q.id)).length;const rate=ans?Math.round(cor/ans*100):null;
  const vsState=vocalState74(),listened=new Set(vsState.listened||[]);const listenedCount=vs.filter(v=>listened.has(v.id)).length;
  return {course,qs,vs,sheets,infos,seen:seen.length,ans,cor,rate,err,listenedCount};
}
function weakestCourse74(){
  const labels=[...new Set((Array.isArray(Q)?Q:[]).map(q=>q.courseId||qCourse(q)).filter(Boolean))];
  const candidates=labels.map(x=>courseData74(registryCourse74(x)?.label||x)).filter(d=>d.qs.length&&d.ans>0);
  if(!candidates.length)return null;return candidates.sort((a,b)=>(a.rate??101)-(b.rate??101)||b.err-a.err)[0];
}

function injectSections74(){
  const app=document.querySelector('.app');if(!app)return;
  if(!$74('courses74')){const s=document.createElement('section');s.id='courses74';s.className='hidden';s.innerHTML='<div class="card"><button class="btn outline v74-back" data-v74home>← Accueil</button><div class="row"><div><h2 style="margin:0">📚 Mes cours</h2><div class="small">Ressources rangées par domaine puis par UE.</div></div><span class="badge">Par UE</span></div><input id="v74CourseSearch" type="text" placeholder="Rechercher un cours…" style="margin-top:12px"></div><div id="v74CourseGrid" class="v74-course-grid"></div>';const quiz=$74('quiz');if(quiz)quiz.insertAdjacentElement('beforebegin',s);else app.appendChild(s)}
  if(!$74('course74')){const s=document.createElement('section');s.id='course74';s.className='hidden';s.innerHTML='<div id="v74CourseDetail"></div>';const quiz=$74('quiz');if(quiz)quiz.insertAdjacentElement('beforebegin',s);else app.appendChild(s)}
  if(!$74('favorites74')){const s=document.createElement('section');s.id='favorites74';s.className='hidden';s.innerHTML='<div class="card"><button class="btn outline v74-back" data-v74home>← Accueil</button><div class="row"><div><h2 style="margin:0">⭐ Mes favoris</h2><div class="small">QCM, fiches, infographies et vocaux réunis.</div></div><span id="v74FavTotal" class="badge">0</span></div></div><div id="v74FavoritesBody"></div>';const quiz=$74('quiz');if(quiz)quiz.insertAdjacentElement('beforebegin',s);else app.appendChild(s)}
  document.querySelectorAll('[data-v74home]').forEach(b=>b.onclick=()=>window.show('home'));
  if($74('v74CourseSearch'))$74('v74CourseSearch').oninput=renderCourses74;
}

let showPatched74=false;
function patchShow74(){
  if(showPatched74||typeof window.show!=='function')return;const base=window.show;const custom=['courses74','course74','favorites74'];
  window.show=function(id){
    document.querySelectorAll('.app > section').forEach(x=>x.classList.add('hidden'));
    if(custom.includes(id)){
      ['home','sheets','infographics','vocals','quiz','result','progress'].forEach(x=>$74(x)?.classList.add('hidden'));$74(id)?.classList.remove('hidden');document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));return;
    }
    base(id);renderDashboard74();
  };showPatched74=true;
}

function injectSearch74(){
  const home=$74('home');if(!home||$74('v74SearchCard'))return;const card=document.createElement('div');card.id='v74SearchCard';card.className='card v74-search';card.innerHTML='<div><b>🔎 Recherche globale</b><div class="small">QCM, cours, fiches, infographies et vocaux.</div></div><input id="v74Search" type="text" autocomplete="off" placeholder="Ex. ADH, système respiratoire, PCR, méiose…"><div id="v74SearchResults" class="v74-search-results"></div>';
  const create=[...home.querySelectorAll('.section')].find(e=>e.textContent.includes('Créer une série'));if(create)home.insertBefore(card,create);else home.appendChild(card);$74('v74Search').oninput=renderSearch74;
}
function searchDocLabel74(x,type){return x.displayTitle||(type==='sheet'?(x.label||x.title||'Fiche'):(typeof infoLabel==='function'?infoLabel(x.title):x.title))}
function renderSearch74(){
  const input=$74('v74Search'),box=$74('v74SearchResults');if(!input||!box)return;const raw=input.value.trim(),term=norm74(raw);if(term.length<2){box.innerHTML=raw?'<div class="small">Tape au moins 2 caractères.</div>:'.replace('>:','>'):'';return}
  const results=[];
  for(const c of allCourses74())if(norm74([c,window.IFSI_COURSE_CLASSIFICATION?.label(courseMeta74(c).ue),...(registryCourse74(c)?.aliases||[])].join(' ')).includes(term))results.push({kind:'Cours',title:c,sub:'Toutes les ressources',course:c});
  for(const q of (Array.isArray(Q)?Q:[]))if(norm74(`${q.question} ${q.explanation||''} ${qCourse(q)} ${q.theme||''}`).includes(term))results.push({kind:'QCM',title:q.question,sub:`${qCourse(q)}${q.number?' • Q'+q.number:''}`,qid:q.id});
  for(const x of (Array.isArray(S)?S:[]))if(!x.accessRestricted&&!unavailableSheet74(x)&&!replacedDocument74(x)&&norm74(`${x.displayTitle||''} ${x.label||''} ${x.title||''} ${window.IFSI_COURSE_CLASSIFICATION?.sheetCode(x)||x.ue||''} ${window.IFSI_COURSE_CLASSIFICATION?.sourceSheetCode?.(x)||''}`).includes(term))results.push({kind:'Fiche',title:(x.officialSupport===false?'📝 ':'')+studentDocumentLabel74(searchDocLabel74(x,'sheet'),registryCourse74(x.courseId)),sub:window.IFSI_COURSE_CLASSIFICATION?.sheetCode(x)||x.ue||'',url:x.url});
  for(const x of (Array.isArray(I)?I:[]))if(norm74(`${x.displayTitle||''} ${x.title||''}`).includes(term))results.push({kind:'Infographie',title:searchDocLabel74(x,'info'),sub:'Visuel Drive',url:x.url});
  for(const x of vocals74())if(norm74(`${x.title} ${x.course}`).includes(term))results.push({kind:'Vocal',title:x.title,sub:`${x.course} • Vocal ${String(x.number).padStart(2,'0')}`,vid:x.id});
  const priority={Cours:0,QCM:1,Vocal:2,Fiche:3,Infographie:4};results.sort((a,b)=>priority[a.kind]-priority[b.kind]);const all=results.slice(0,30);if(!all.length){box.innerHTML='<div class="small">Aucun résultat.</div>';return}
  box.innerHTML=all.map((r,j)=>r.url?`<a class="v74-search-item" href="${esc74(r.url)}" target="_blank" rel="noopener"><span class="kind">${esc74(r.kind)}</span>${esc74(r.title)}<div class="sub">${esc74(r.sub)}</div></a>`:`<button class="v74-search-item" type="button" data-v74result="${j}"><span class="kind">${esc74(r.kind)}</span>${esc74(r.title)}<div class="sub">${esc74(r.sub)}</div></button>`).join('');
  box.querySelectorAll('[data-v74result]').forEach(b=>{const r=all[+b.dataset.v74result];b.onclick=()=>{if(r.course)openCourse74(r.course);else if(r.qid){const q=Q.find(x=>x.id===r.qid);if(q)begin([q])}else if(r.vid){window.showVocals?.();setTimeout(()=>window.IFSI_V73?.play?.(r.vid),80)}}});
}

function injectDashboard74(){
  const home=$74('home');if(!home||$74('v74Dashboard'))return;const card=document.createElement('div');card.id='v74Dashboard';card.className='card v74-dashboard';const grid=home.querySelector('.grid');if(grid)grid.insertAdjacentElement('afterend',card);else home.prepend(card);renderDashboard74();
}
function favoriteItems74(){
  const qf=qFavs74(),vf=favoriteSet74(vocalState74()?.favorites),df=docFavs74();
  const qs=(Array.isArray(Q)?Q:[]).filter(q=>qf.has(q.id)),vs=vocals74().filter(v=>vf.has(v.id)),sheets=(Array.isArray(S)?S:[]).filter(x=>!unavailableSheet74(x)&&df.has(docKey74('sheet',x.favoriteUrl||x.url))&&!x.accessRestricted&&!replacedDocument74(x)),infos=(Array.isArray(I)?I:[]).filter(x=>!x.accessRestricted&&df.has(docKey74('info',x.url)));
  const total=qs.length+vs.length+sheets.length+infos.length;
  return {qs,vs,sheets,infos,total};
}
function favoriteCounts74(){
 const {qs,vs,sheets,infos,total}=favoriteItems74();
 return {q:qs.length,v:vs.length,d:sheets.length+infos.length,total};
}
function renderDashboard74(){
  const box=$74('v74Dashboard');if(!box)return;const stats=typeof st==='function'?st():{},errors=(stats.errors||[]).length,resume=readJSON74('ifsiabc_resume_v1',null),vs=vocalState74(),last=vocals74().find(v=>v.id===vs.lastId),fav=favoriteCounts74(),weak=weakestCourse74();
  box.innerHTML=`<div class="row"><div><b style="font-size:18px">🧭 Mon parcours</b><div class="small">Continue là où tu en es ou révise par cours.</div></div><span class="badge">${fav.total} favori${fav.total>1?'s':''}</span></div><div class="v74-dashboard-grid"><button class="v74-action" id="v74ResumeSeries" ${resume?'':'disabled'}><b>▶ Série en cours</b><div class="small">${resume?`Question ${(resume.index||0)+1} / ${(resume.ids||[]).length}`:'Aucune série interrompue'}</div></button><button class="v74-action" id="v74ResumeVocal" ${last?'':'disabled'}><b>🎧 Dernier vocal</b><div class="small">${last?esc74(last.title):'Aucun vocal consulté'}</div></button><button class="v74-action" id="v74Errors" ${errors?'':'disabled'}><b>↻ Erreurs à revoir</b><div class="small">${errors?`${errors} question${errors>1?'s':''}`:'Aucune erreur en attente'}</div></button><button class="v74-action" id="v74Courses"><b>📚 Mes cours</b><div class="small">Fiches, infographies, vocaux et QCM</div></button><button class="v74-action" id="v74Favorites"><b>⭐ Mes favoris</b><div class="small">${fav.q} QCM • ${fav.v} vocaux • ${fav.d} ressources</div></button></div>${weak?`<div class="v74-priority"><b>🎯 À renforcer : ${esc74(weak.course)}</b><div class="small">${weak.rate}% de réussite sur les réponses enregistrées • ${weak.err} erreur${weak.err>1?'s':''} à revoir.</div><button class="btn outline" id="v74WeakOpen">Ouvrir ce cours</button></div>`:''}`;
  const r=$74('v74ResumeSeries');if(r&&!r.disabled)r.onclick=()=>window.resumeSession?.();const rv=$74('v74ResumeVocal');if(rv&&!rv.disabled)rv.onclick=()=>{window.showVocals?.();setTimeout(()=>window.IFSI_V73?.play?.(last.id),80)};const er=$74('v74Errors');if(er&&!er.disabled)er.onclick=()=>startErrors();$74('v74Courses').onclick=showCourses74;$74('v74Favorites').onclick=showFavorites74;if(weak&&$74('v74WeakOpen'))$74('v74WeakOpen').onclick=()=>openCourse74(weak.course);
}

function courseMeta74(label){
  const c=registryCourse74(label)||{};
  const classification=window.IFSI_COURSE_CLASSIFICATION;
  const ue=classification?.courseCode(c)||c.ue||'Autres';
  const sourceCode=classification?.sourceCourseCode(c)||c.ue||'';
  return {ue,sourceCode,domain:/^[A-E]\d/.test(ue)?ue[0]:c.domain||'',id:c.id||''}
}
// Clé d'affichage uniquement : conserver le code détaillé dans le registre et la recherche.
function catalogUe74(value){
  const code=String(value||'').trim().toUpperCase();
  const match=code.match(/^([A-E][1-9]\d*)(?:\.\d+)*$/);
  return match?match[1]:code||'Autres'
}
function ueOrder74(ue){const order=['A1','A2','B1','B2','B3','C1','C2','D1','D2','E1','E2','E3','T'];const i=order.indexOf(ue);return i<0?999:i}
function domainName74(domain){
  return ({A:'Sciences humaines, sociales et droit',B:'Sciences biologiques et médicales',C:'Sciences et techniques infirmières',D:'Communication et relation de soins',E:'Méthodes et outils pour la formation'})[domain]||'Autres enseignements'
}
function ueResources74(ue){
  return (window.IFSI_V741?.getRegistry?.()?.ueResources||[]).filter(r=>
    r.ue===ue&&r.publicationApproval?.status==='approved'&&
    r.publicationApproval?.scope==='ue_reference_pdf_only'&&
    r.publicationApproval?.artifactSha256===r.artifact?.sha256&&
    /^\.\/assets\/[A-Za-z0-9_/-]+\.pdf$/.test(r.url||'')&&
    !r.url.split('/').includes('..')&&r.url==='./'+r.artifact?.path);
}
function ueResourcesHtml74(ue){
  return ueResources74(ue).map(r=>`<a class="v74-ue-study" data-ue-resource="${esc74(r.id)}" href="${esc74(r.url)}" target="_blank" rel="noopener noreferrer"><div><strong>${esc74(r.title)}</strong><small>Fiche personnelle · ${esc74(r.pageCount)} pages</small><small>${esc74(r.description)}</small><small>${esc74(r.sourceLimitations)}</small></div><span class="v74-study-open">Ouvrir le recueil ↗</span></a>`).join('');
}
function courseQuizLabel74(questions){
  const count=questions.length;
  const vocabularyOnly=count>0&&questions.every(q=>!!q.vocabularyTermId);
  const draw=Math.min(10,count);
  const unit=draw===1?'question':'questions';
  return {badge:count+(vocabularyOnly?' QCM de vocabulaire':' QCM'),
    title:vocabularyOnly?'Réviser le vocabulaire':'Réviser ce cours',
    subtitle:count>draw?draw+' questions aléatoires parmi '+count:draw+' '+unit,
    all:vocabularyOnly?'Tous les QCM de vocabulaire':'Tous les QCM du cours'};
}
function renderCourses74(){
  const grid=$74('v74CourseGrid');if(!grid)return;
  const term=norm74($74('v74CourseSearch')?.value||'');
  const courses=allCourses74().filter(label=>{
    const m=courseMeta74(label);return !term||norm74(`${label} ${(registryCourse74(label)?.aliases||[]).join(' ')} ${m.domain} ${m.ue} ${m.sourceCode} ${window.IFSI_COURSE_CLASSIFICATION?.label(m.ue)||m.ue}`).includes(term)||ueResources74(catalogUe74(m.ue)).some(r=>norm74(`${r.title} ${r.ue}`).includes(term))
  });
  const domains=new Map(),outside=[];
  for(const label of courses){
    const meta=courseMeta74(label),domain=meta.domain||'Autres',ue=catalogUe74(meta.ue);
    if(domain==='E'){outside.push(label);continue}
    if(!domains.has(domain))domains.set(domain,new Map());
    const ues=domains.get(domain);if(!ues.has(ue))ues.set(ue,[]);
    ues.get(ue).push({label,meta,data:courseData74(label)})
  }
  // Le cours consolidé IAS relève aussi de B3.4. Un renvoi ne compte ni cours ni QCM en double.
  const ias=domains.get('B')?.get('B1')?.find(item=>item.meta.id==='prevention_ias_asepsie');
  const domainOrder=['A','B','C','D','T','Autres'];
  const sortedDomains=[...domains.entries()].sort((a,b)=>{
    const ia=domainOrder.indexOf(a[0]),ib=domainOrder.indexOf(b[0]);
    return (ia<0?999:ia)-(ib<0?999:ib)||a[0].localeCompare(b[0],'fr')
  });
  const catalog=sortedDomains.map(([domain,ues])=>{
    const ueEntries=[...ues.entries()].sort((a,b)=>ueOrder74(a[0])-ueOrder74(b[0])||a[0].localeCompare(b[0],'fr'));
    const all=ueEntries.flatMap(x=>x[1]),qcm=all.reduce((n,x)=>n+x.data.qs.length,0);
    return `<section class="v74-domain-group">
      <div class="v74-domain-head"><div class="v74-domain-title"><span class="v74-domain-badge">DOMAINE ${esc74(domain)}</span><div><div class="v74-domain-name">${esc74(domainName74(domain))}</div><div class="v74-domain-meta">${all.length} cours • ${qcm} QCM</div></div></div></div>
      <div class="v74-domain-body">${ueEntries.map(([ue,items])=>{
        const hasSubgroups=items.some(item=>item.meta.ue!==ue);
        return `<div class="v74-ue-group">
        <div class="v74-ue-head"><div class="v74-ue-title"><span class="v74-ue-code">UE ${esc74(ue)}</span><div class="v74-ue-count">${items.length} cours • ${items.reduce((n,x)=>n+x.data.qs.length,0)} QCM</div></div></div>
        <div class="v74-ue-cards">${ueResourcesHtml74(ue)}${items.sort((a,b)=>a.meta.ue.localeCompare(b.meta.ue,'fr',{numeric:true})).map(({label:c,meta,data:d},i,ordered)=>{
          const pct=d.rate??0;
          const showHeading=hasSubgroups&&meta.ue!==ue&&(!i||meta.ue!==ordered[i-1].meta.ue);
          const subtitle=window.IFSI_COURSE_CLASSIFICATION?.subtitle?.(meta.id);
          const heading=showHeading?`<h4 class="v74-subgroup" style="grid-column:1/-1;margin:8px 0 0">${esc74(window.IFSI_COURSE_CLASSIFICATION?.label(meta.ue)||meta.ue)}</h4>`:'';
          return `${heading}<button data-course-ue="${esc74(meta.ue)}" class="v74-course-card" type="button" data-course74="${esc74(c)}"><div class="row"><span class="badge">${!d.qs.length&&d.vs.length&&sourceState74(registryCourse74(c)).audioOnly?d.vs.length+' vocaux':courseQuizLabel74(d.qs).badge}</span><span class="v74-count">${d.rate===null?'Pas encore testé':d.rate+'%'}</span></div><h3>${esc74(c)}</h3>${subtitle?`<span class="small v74-course-subtitle">${esc74(subtitle)}</span>`:""}<div class="v74-course-meta"><span class="v74-pill">📄 ${d.sheets.length} fiche${d.sheets.length>1?'s':''}</span><span class="v74-pill ${registryCourse74(c)?.officialSupportUrl?'ok':''}">${registryCourse74(c)?.officialSupportUrl?(registryCourse74(c)?.officialSupportCoverage==='partial'?'📘 Support partiel':'📘 Support officiel'):sourceState74(registryCourse74(c)).received?'📘 Support officiel reçu':registryCourse74(c)?.captureSupportUrl?'📸 Captures provisoires':'📝 Support officiel à confirmer'}</span>${d.sheets.some(x=>x.officialSupport===false)?'<span class="v74-pill" style="background:#f3effb;color:#5f43a3;border-color:#d8cbf2">📝 Notes / captures</span>':''}<span class="v74-pill">◫ ${d.infos.length} info</span>${window.IFSI_VOCAB?.countForCourse?.(courseMeta74(c).id)?`<span class="v74-pill">📘 ${window.IFSI_VOCAB.countForCourse(courseMeta74(c).id)} mots</span>`:''}<span class="v74-pill">🎧 ${d.vs.length} ${d.vs.length>1?'vocaux':'vocal'}</span>${d.err?`<span class="v74-pill">↻ ${d.err} erreur${d.err>1?'s':''}</span>`:''}${d.listenedCount?`<span class="v74-pill ok">✓ ${d.listenedCount}/${d.vs.length} vocaux</span>`:''}</div><div class="v74-master"><span style="width:${pct}%"></span></div></button>`}).join('')}${ue==='B3'&&ias?`<button type="button" class="btn outline" style="grid-column:1/-1;white-space:normal" data-reference74="${esc74(ias.label)}">B3.4 · Prévention et contrôle des infections liées aux soins — voir le cours B1.3</button>`:''}</div>
      </div>`}).join('')}</div>
    </section>`
  }).join('');
  const extra=outside.length?`<details class="card v74-outside" ${term?'open':''}><summary>Ressources hors catalogue</summary>${outside.map(label=>`<button class="btn outline" type="button" data-outside74="${esc74(label)}">${esc74(label)}</button>`).join('')}</details>`:'';
  grid.innerHTML=(catalog+extra)||'<div class="card small">Aucun cours trouvé.</div>';
  grid.querySelectorAll('[data-reference74]').forEach(b=>b.onclick=()=>openCourse74(b.dataset.reference74));
  grid.querySelectorAll('[data-outside74]').forEach(b=>b.onclick=()=>openCourse74(b.dataset.outside74));
  grid.querySelectorAll('[data-course74]').forEach(b=>{
    b.onclick=()=>openCourse74(b.dataset.course74);
    const course=registryCourse74(b.dataset.course74);
    if(!course)return;
    const plan=supportPlan74(course);
    const official=plan.supportSource==='official';
    const parts=official?plan.officialParts:plan.captureParts;
    // Un support multipartite sans lien principal reste accessible via le détail.
    const url=(official?plan.officialUrl:plan.captureUrl)||(parts.length===1?parts[0].url:'');
    if(!url)return;
    const tile=document.createElement('div');tile.className='v74-course-tile';
    b.parentNode.insertBefore(tile,b);tile.appendChild(b);
    const link=document.createElement('a');link.className='btn outline v74-tile-support';link.href=url;
    link.target='_blank';link.rel='noopener noreferrer';
    link.textContent=!official?'📸 Captures provisoires ↗':course.officialSupportCoverage==='partial'?'📘 Voir le support partiel ↗':'📘 Support officiel ↗';
    link.setAttribute('aria-label','Ouvrir le support du cours '+course.label);
    tile.appendChild(link);
  });
  window.IFSI_V81?.refreshBadges?.();window.IFSI_VOCAB?.mountCatalog?.();
  // Finish visible cards before handing control back to the reader.
  if($74('courses74')?.classList?.contains('hidden')===false)window.IFSI_COURSE_NAV_UI?.prepareCatalog?.();
}
function showCourses74(){window.show('courses74');renderCourses74()}
window.showCourses74=showCourses74;

function sheetFormatLabel74(x,type){if(type!=='sheet')return 'Infographie';if(x.sheetFormat==='hybrid_infographic')return 'Fiche hybride infographiée'+(x.provisional?(sourceState74(registryCourse74(x.courseId)).received?' · Relecture en cours':' · Provisoire'):'');if(x.sheetFormat==='complete_infographic')return 'Fiche complète infographiée';if(x.sheetFormat==='classic')return 'Fiche de révision classique';return 'Fiche de révision'}
function resourceCard74(x,type){
  const label=studentDocumentLabel74(searchDocLabel74(x,type),registryCourse74(x.courseId)),key=docKey74(type,x.favoriteUrl||x.url),fav=docFavs74().has(key),course=registryCourse74(x.courseId),sourceIcon=type==='sheet'&&x.officialSupport===false&&!sourceState74(course).received?'<span class="badge" style="background:#f3effb;color:#5f43a3;border:1px solid #d8cbf2" title="Support officiel non disponible — fiche réalisée à partir de captures, notes ou transcription du cours." aria-label="Support officiel non disponible">📝 Notes / captures</span>':'';return `<div class="v74-resource"><div class="row"><div><b>${esc74(label)}</b></div>${sourceIcon}</div><div class="small">${esc74(course?.label||x.ue||'')} • ${sheetFormatLabel74(x,type)}</div><div class="actions">${x.accessRestricted?'<span class="small">Fiche indisponible pour le moment.</span>':`<a class="btn primary" href="${esc74(x.url)}" target="_blank" rel="noopener">Ouvrir ↗</a>`}<button class="v74-star ${fav?'on':''}" type="button" data-docfav="${esc74(key)}">${fav?'★':'☆'}</button></div></div>`;
}
// Barrière d'affichage pour documents internes ; ne sécurise PAS leurs droits Drive ni le JSON public.
const unavailableSheet74=doc=>doc?.sourceStatus==='archived'||/\/(?:1jmXbi76eucP42lg4pJLU6MpApjIf1M8e|1we0v8BkXplPY9H0fLfUPukRP1p_U4yMB)\/view(?:[?#]|$)/.test(String(doc?.url||'')) || (doc?.courseId==='psychologie_sante' && doc?.resourceId==='psychologie_sante_fiche_p01' && Array.isArray(S) && S.some(x=>x.courseId==='psychologie_sante' && x.resourceId==='psychologie_sante_fiche_unique_20261027' && x.primaryRevision===true));
const studentSourceUrl74=u=>typeof u==='string'&&(/^https:\/\/drive\.google\.com\/(?:file\/d\/|drive\/folders\/)[A-Za-z0-9_-]+(?:\/view)?(?:\?.*)?$/.test(u)||(/^https:\/\/quentinlemaire92220-alt\.github\.io\/ifsi-abc-revisions\/assets\/[A-Za-z0-9_./-]+\.(?:pdf|zip|html)$/.test(u)&&!u.split('/').includes('..')))?u:'';
function extraOfficial74(course){
  return (course.additionalDocuments||[]).filter(doc=>doc.type==='official_support'&&studentVisibleDocument74(doc)&&studentSourceUrl74(doc.url));
}
const studentVisibleDocument74=doc=>{
  const type=String([doc?.label,doc?.title,doc?.category,doc?.visibility,doc?.status].join(' '))
    .normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  return !/(?:^|\b)(?:scripts?\s+voc(?:al|aux)|transcription|confidentiel|confidential|interne|internal|prive|private|owner.only)(?:\b|$)/.test(type);
};

// Un QCM (PDF officiel ou entraînement) appartient aux ressources QCM, jamais aux supports sources.
const isQcmDocument74=doc=>/^(?:qcm|quiz)(?: |$)/.test(norm74([doc?.category,doc?.type].filter(Boolean).join(' ')))||/^(?:qcm|quiz)\b/i.test(String(doc?.label||'').trim());

function courseQuestionCount74(count){
  const status=window.IFSI_QCM_LOAD?.status;
  if(!count && status==='loading')return 'Chargement des QCM…';
  if(!count && (status==='error'||status==='partial'))return 'QCM indisponibles';
  return count+' question'+(count>1?'s':'');
}
function supportPlan74(courseMeta={}){
  // Documents et archives déjà référencés sur Drive ou sur le site de l'application.
  const driveUrl=studentSourceUrl74;
  // Dédupliquer seulement la présentation : les supports et leur registre approuvé restent intacts.
  const uniqueSupportParts74=(primaryUrl,parts)=>{
    const driveIdentity=u=>{
      const path=String(u||'').split('?')[0].split('#')[0];
      const drive=path.split('/file/d/')[1]||path.split('/folders/')[1];
      return drive?drive.split('/')[0]:path;
    };
    const seen=new Set(primaryUrl?[driveIdentity(primaryUrl)]:[]);
    return parts.filter(part=>{
      const id=driveIdentity(part.url);
      if(seen.has(id))return false;
      seen.add(id);
      return true;
    });
  };
  const officialUrl=driveUrl(courseMeta.officialSupportUrl);
  const receivedOfficial=sourceState74(courseMeta);
  const captureUrl=receivedOfficial.received?'':driveUrl(courseMeta.captureSupportUrl);
  const officialDocuments=extraOfficial74(courseMeta);
  const officialParts=uniqueSupportParts74(officialUrl,[...(Array.isArray(courseMeta.officialSupportItems)?courseMeta.officialSupportItems.filter(x=>x&&studentVisibleDocument74(x)&&driveUrl(x.url)):[]),...officialDocuments.map(x=>({url:x.url,title:x.label}))]);
  const captureParts=uniqueSupportParts74(captureUrl,!receivedOfficial.received&&Array.isArray(courseMeta.captureSupportItems)?courseMeta.captureSupportItems.filter(x=>x&&studentVisibleDocument74(x)&&driveUrl(x.url)):[]);
  const supportSource=officialUrl||officialParts.length?'official':captureUrl||captureParts.length?'capture':'missing';
  return {officialUrl,receivedOfficial,captureUrl,officialDocuments,officialParts,captureParts,supportSource};
}
function renderCourse74(){
  const box=$74('v74CourseDetail');if(!box||!selectedCourse)return;
  const d=courseData74(selectedCourse),vf=favoriteSet74(vocalState74()?.favorites),mastery=d.rate??0;
  const labelOf=x=>String(x?.displayTitle||x?.label||x?.title||'');
  const sheets=[...d.sheets].filter(x=>!unavailableSheet74(x)).sort((a,b)=>Number(!!b.primaryRevision)-Number(!!a.primaryRevision)||labelOf(a).localeCompare(labelOf(b),'fr',{numeric:true,sensitivity:'base'}));
  const infos=[...d.infos].sort((a,b)=>labelOf(a).localeCompare(labelOf(b),'fr',{numeric:true,sensitivity:'base'}));
  const courseMeta=registryCourse74(selectedCourse)||{};
  displayedCourseData=d;
  const quizLabel=courseQuizLabel74(d.qs);
  displayedQuestionCount=courseQuestionCount74(d.qs.length);
  displayedCourseMeta=courseMeta;
  const driveUrl=studentSourceUrl74;
  const {officialUrl,receivedOfficial,captureUrl,officialDocuments,officialParts,captureParts,supportSource}=supportPlan74(courseMeta);
  const reviewedPrivateOfficial=receivedOfficial.received;
  const supportStatus=supportSource==='official'?(courseMeta.officialSupportCoverage==='partial'?'📘 Support officiel partiel':'✅ Support officiel du professeur'):reviewedPrivateOfficial?'📘 Support officiel reçu':supportSource==='capture'?'⏳ Support officiel en attente · 📸 Captures du cours — provisoires':courseMeta.sourceBasis==='course_captures'?'⏳ Support officiel en attente · captures intégrées aux révisions':'⏳ Support officiel en attente · Support du cours non disponible';
  const resourceLinks=(url,parts,kind)=>'<div class="v74-original-docs">'+
    (url?'<a class="btn outline v74-official-link" href="'+esc74(url)+'" target="_blank" rel="noopener noreferrer">'+(kind==='official'?(courseMeta.officialSupportCoverage==='partial'?'📘 Support officiel partiel ↗':'📘 Ouvrir le support officiel ↗'):'📸 Ouvrir les captures provisoires ↗')+'</a>':'')+
    parts.map(x=>'<a class="btn outline v74-official-part" href="'+esc74(x.url)+'" target="_blank" rel="noopener noreferrer">📄 '+esc74(x.title||'Partie du cours')+' ↗</a>').join('')+'</div>';
  const courseSourceHtml='<div data-reviewed-source="'+reviewedPrivateOfficial+'" class="card v74-resource-block v74-original-support"><div class="row"><b>📚 Support du cours (documents sources)</b></div><div class="small v74-source-status">'+supportStatus+'</div>'+
    (supportSource==='official'?resourceLinks(officialUrl,officialParts,'official'):reviewedPrivateOfficial?'<div class="small">Le support officiel a été reçu. Son original n’est pas partagé dans l’application.</div>':supportSource==='capture'?resourceLinks(captureUrl,captureParts,'capture'):courseMeta.sourceBasis==='course_captures'?'<div class="small">Les documents de révision ci-dessous intègrent les captures retrouvées. Le PDF natif officiel reste à rapprocher.</div>':'<div class="small">Aucun support officiel à ouvrir dans l’application pour ce cours.</div>')+
    ((receivedOfficial.reviewPending||receivedOfficial.revised)&&receivedOfficial.note?'<div class="small v74-source-review-note">'+esc74(receivedOfficial.note)+'</div>':'')+
    (supportSource==='official'&&(captureUrl||captureParts.length)?'<details class="v74-source-archive"><summary>📸 Anciennes captures provisoires</summary>'+resourceLinks(captureUrl,captureParts,'capture')+'</details>':'')+
    '</div>';
  const children=(window.IFSI_V741?.getRegistry?.()?.courses||[]).filter(x=>x.parentId===courseMeta.id);
  const childSupportHtml=children.length?'<div class="card v74-resource-block v74-child-supports"><div class="row"><b>📚 Supports officiels par sous-cours</b><span class="badge">'+children.length+'</span></div><div class="v74-resource-list">'+children.map(child=>{
    const {officialUrl:url,officialParts:parts,receivedOfficial:state}=supportPlan74(child);
    const title=esc74(child.label),partial=child.officialSupportCoverage==='partial';
    const link=url?'<a class="btn outline v74-child-link" target="_blank" rel="noopener noreferrer" href="'+esc74(url)+'">'+(partial?'📘 Support partiel ↗':'📘 Support officiel ↗')+'</a>':
      parts.length?'':'<span class="v74-official-empty" role="status">'+(state.received?'Support reçu, original non partagé':'⏳ Support officiel en attente · Support officiel non disponible')+'</span>';
    const pdf=child.reviewedDocuments8512==='sheet_qcm'&&child.qcmPdfUrl?
      '<a class="btn outline v74-child-link" href="'+esc74(child.qcmPdfUrl)+'" target="_blank" rel="noopener noreferrer">QCM PDF · '+Number(child.qcmPdfQuestionCount)+' questions ↗</a>':'';
    return '<div class="v74-resource"><b>'+title+'</b><div class="v74-subcourse-actions">'+link+pdf+'</div>'+parts.map(p=>'<a class="btn outline v74-child-part" href="'+esc74(p.url)+'" target="_blank" rel="noopener noreferrer">📄 '+esc74(p.title||'Partie du cours')+' ↗</a>').join('')+'</div>';
  }).join('')+'</div></div>':'';
  // Masquage d'affichage seulement : aucune mutation des lots approuvés.
  const p1HiddenDocument74=doc=>{
    const url=String(doc?.url||'');
    if(Array.isArray(courseMeta.activeDocumentUrls)&&!courseMeta.activeDocumentUrls.includes(url))return true;
    if(courseMeta.id==='sante_mondiale_sante_france')
      return /\/(?:1dD5itQ7ikaQvz9oUpAZEr7vo8cDFOLKQ|10Gg_4oTzVn7qM6Cm2J9R69albTl-3ZPm)\/view(?:[?#]|$)/.test(url);
    if(courseMeta.id==='responsabilite_exercice_professionnel')
      return /\/(?:1G0EA9vtXbwSbDRI77sSInGlMDxYnKqPN|1we0v8BkXplPY9H0fLfUPukRP1p_U4yMB)\/view(?:[?#]|$)/.test(url);
    if(courseMeta.id==='d1_relation_soignant_soigne_ecoute_active')
      return /^(?:Fiche de révision|Flashcards).*PROVISOIRE$/i.test(String(doc?.label||''));
    return false;
  };
  const qcmDocuments=[
    ...(courseMeta.qcmPdfUrl&&!p1HiddenDocument74({url:courseMeta.qcmPdfUrl})?[{label:'QCM PDF — '+(courseMeta.qcmPdfQuestionCount||50)+(courseMeta.id==='plaies_pansements'?' questions (corrigé dans un PDF séparé)':' questions et corrigé argumenté'),url:courseMeta.qcmPdfUrl}]:[]),
    ...((courseMeta.additionalDocuments||[]).filter(x=>x.category!=='anatomy'&&studentVisibleDocument74(x)&&!p1HiddenDocument74(x)&&isQcmDocument74(x)).map(x=>({label:x.label||'QCM PDF',url:driveUrl(x.url)})))
  ].filter(x=>x.url);
  const qcmSeen=new Set();
  const qcmPdfCards=qcmDocuments.filter(x=>!qcmSeen.has(x.url)&&qcmSeen.add(x.url))
    .map(x=>'<div class="v74-resource"><b>📝 '+esc74(x.label)+'</b><div class="actions"><a class="btn primary" href="'+esc74(x.url)+'" target="_blank" rel="noopener">Ouvrir ↗</a></div></div>').join('');
  const extraDocs=(courseMeta.additionalDocuments||[])
    .filter(x=>x.category!=='anatomy'&&studentVisibleDocument74(x)&&!p1HiddenDocument74(x)&&!isQcmDocument74(x)&&!officialDocuments.includes(x))
    .map(x=>['📄',studentDocumentLabel74(x.label,courseMeta),driveUrl(x.url)]).filter(x=>x[2])
    .map(([icon,label,url])=>restrictedPlanche74(url)
      ? '<div class="v74-resource"><b>'+icon+' '+esc74(label)+'</b><span class="badge">Accès restreint</span></div>'
      : '<div class="v74-resource"><b>'+icon+' '+esc74(label)+'</b><div class="actions"><a class="btn primary" href="'+esc74(url)+'" target="_blank" rel="noopener">Ouvrir ↗</a></div></div>')
    .join('');

  const approvedDownloads74=window.IFSI_AUDIO_SERIES?.downloadsFor?.(courseMeta.id)||[];
  const downloadCards74=approvedDownloads74.map(x=>'<div class="v74-resource"><b>'+esc74(x.label)+'</b><div class="actions"><a class="btn primary" href="./'+esc74(x.path)+'" download>Télécharger le ZIP</a></div></div>').join('');
  box.innerHTML=`<div class="card v74-course-head"><button class="btn outline v74-back" id="v74BackCourses">← Mes cours</button><div class="row"><div><div class="small">COURS</div><h2>${esc74(d.course)}</h2></div><span class="badge">${displayedQuestionCount}</span></div><div class="v74-course-meta"><span class="v74-pill">${d.seen}/${d.qs.length} questions vues</span><span class="v74-pill">${d.rate===null?'Pas encore de score':d.rate+'% réussite'}</span><span class="v74-pill">${d.err} erreur${d.err>1?'s':''}</span>${d.vs.length?`<span class="v74-pill ok">🎧 ${d.listenedCount}/${d.vs.length} écoutés</span>`:''}</div><div class="v74-master"><span style="width:${mastery}%"></span></div></div>
  ${downloadCards74?`<div class="card v74-resource-block v74-approved-downloads"><div class="row"><b>📦 Ressources à télécharger</b></div><div class="v74-resource-list">${downloadCards74}</div></div>`:''}
  ${d.qs.length||qcmPdfCards?`<div class="card v74-resource-block v74-qcm-section"><div class="row"><b>🧠 QCM</b></div>${d.qs.length?`<div class="v74-course-actions"><button class="btn primary" id="v74Course10"><b>▶ ${quizLabel.title}</b><small>${quizLabel.subtitle}</small></button><button class="btn secondary" id="v74CourseAll"><b>📚 ${quizLabel.all}</b><small>${d.qs.length} question${d.qs.length===1?"":"s"}</small></button></div>`:''}${qcmPdfCards?`<div class="v74-resource-list">${qcmPdfCards}</div>`:''}</div>`:''}
  ${courseSourceHtml}
  ${childSupportHtml}
  ${extraDocs?`<div class="card v74-resource-block"><div class="row"><b>📚 Documents du cours</b></div><div class="v74-resource-list">${extraDocs}</div></div>`:''}
  ${sheets.length?`<div class="card v74-resource-block"><div class="row"><b>📄 Fiches de révision</b><span class="badge">${sheets.length}</span></div><div class="v74-resource-list">${sheets.map(x=>resourceCard74(x,'sheet')).join('')}</div></div>`:''}
  ${infos.length?`<div class="card v74-resource-block"><div class="row"><b>◫ Infographies</b><span class="badge">${infos.length}</span></div><div class="v74-resource-list">${infos.map(x=>resourceCard74(x,'info')).join('')}</div></div>`:''}
  ${d.vs.length?`<div class="card v74-resource-block"><div class="row"><b>🎧 Vocaux</b><span class="badge">${d.vs.length}</span></div><div class="v74-resource-list">${d.vs.map(v=>`<div class="v74-resource"><div class="row"><div><b>${esc74(v.title)}</b><div class="small">Vocal ${String(v.number).padStart(2,'0')}</div></div><span>${vf.has(v.id)?'♥':''}</span></div><div class="actions"><button class="btn primary" type="button" data-vocal74="${esc74(v.id)}">▶ Écouter</button><button class="v74-star ${vf.has(v.id)?'on':''}" type="button" data-vocalfav74="${esc74(v.id)}">${vf.has(v.id)?'★':'☆'}</button></div></div>`).join('')}</div></div>`:''}`;
  $74('v74BackCourses').onclick=showCourses74;
  if($74('v74Course10'))$74('v74Course10').onclick=()=>begin(shuffle(window.IFSI_QCM_SERIES?.distinct(d.qs)??d.qs).slice(0,Math.min(10,d.qs.length)));
  if($74('v74CourseAll'))$74('v74CourseAll').onclick=()=>begin(d.qs);
  box.querySelectorAll('[data-docfav]').forEach(b=>b.onclick=()=>{toggleDocFavorite74(b.dataset.docfav);renderCourse74()});
  box.querySelectorAll('[data-vocal74]').forEach(b=>b.onclick=()=>{window.showVocals?.();setTimeout(()=>window.IFSI_V73?.play?.(b.dataset.vocal74),80)});
  box.querySelectorAll('[data-vocalfav74]').forEach(b=>b.onclick=()=>{window.IFSI_V73?.toggleFavorite?.(b.dataset.vocalfav74);setTimeout(()=>{renderCourse74();renderDashboard74()},30)});
  window.IFSI_VOCAB?.mountCourse?.(courseMeta.id);
  // Ordonner le détail dès le rendu, y compris si une banque arrive entre deux frames.
  if(courseMeta.id==='calculs_doses_mathematiques')
    window.IFSI_CALCULS_MASTERY?.refresh?.();
  window.IFSI_COURSE_NAV_UI?.prepareDetail?.();
}
function openCourse74(course){
  selectedCourse=registryCourse74(course)?.label||course;
  window.show('course74');
  const detail=$74('v74CourseDetail');
  if(detail)detail.dataset.visit=String(Number(detail.dataset.visit||0)+1);
  renderCourse74();
  window.IFSI_V77?.activity?.('cours','open',registryCourse74(selectedCourse)?.id);
}
window.openCourse74=openCourse74;

function toggleDocFavorite74(key){const f=docFavs74();f.has(key)?f.delete(key):f.add(key);writeJSON74(DOC_FAV_KEY,[...f]);renderDashboard74();renderFavorites74();enhanceResourceCards74()}
function removeQFavorite74(id){const f=qFavs74();f.delete(id);writeJSON74(Q_FAV_KEY,[...f]);try{fill()}catch{}renderDashboard74();renderFavorites74()}
function renderFavorites74(){
  const box=$74('v74FavoritesBody');if(!box)return;const {qs,vs,sheets,infos,total}=favoriteItems74();if($74('v74FavTotal'))$74('v74FavTotal').textContent=total;
  const qhtml=qs.map(q=>`<div class="v74-resource"><b>${esc74(q.question)}</b><div class="small">${esc74(qCourse(q))}${q.number?' • Q'+q.number:''}</div><div class="actions"><button class="btn primary" type="button" data-favqopen="${esc74(q.id)}">▶ Réviser</button><button class="v74-star on" type="button" data-favqremove="${esc74(q.id)}">★</button></div></div>`).join('');
  const vhtml=vs.map(v=>`<div class="v74-resource"><b>${esc74(v.title)}</b><div class="small">${esc74(v.course)} • Vocal ${String(v.number).padStart(2,'0')}</div><div class="actions"><button class="btn primary" type="button" data-favvopen="${esc74(v.id)}">▶ Écouter</button><button class="v74-star on" type="button" data-favvremove="${esc74(v.id)}">★</button></div></div>`).join('');
  box.innerHTML=`<div class="card v74-fav-section"><div class="row"><b>QCM</b><span class="badge">${qs.length}</span></div><div class="v74-fav-list" style="margin-top:8px">${qhtml||'<div class="v74-fav-empty">Aucun QCM favori.</div>'}</div></div><div class="card v74-fav-section"><div class="row"><b>🎧 Vocaux</b><span class="badge">${vs.length}</span></div><div class="v74-fav-list" style="margin-top:8px">${vhtml||'<div class="v74-fav-empty">Aucun vocal favori.</div>'}</div></div><div class="card v74-fav-section"><div class="row"><b>📄 Fiches</b><span class="badge">${sheets.length}</span></div><div class="v74-resource-list">${sheets.length?sheets.map(x=>resourceCard74(x,'sheet')).join(''):'<div class="v74-fav-empty">Aucune fiche favorite.</div>'}</div></div><div class="card v74-fav-section"><div class="row"><b>◫ Infographies</b><span class="badge">${infos.length}</span></div><div class="v74-resource-list">${infos.length?infos.map(x=>resourceCard74(x,'info')).join(''):'<div class="v74-fav-empty">Aucune infographie favorite.</div>'}</div></div>`;
  box.querySelectorAll('[data-favqopen]').forEach(b=>b.onclick=()=>{const q=Q.find(x=>x.id===b.dataset.favqopen);if(q)begin([q])});box.querySelectorAll('[data-favqremove]').forEach(b=>b.onclick=()=>removeQFavorite74(b.dataset.favqremove));box.querySelectorAll('[data-favvopen]').forEach(b=>b.onclick=()=>{window.showVocals?.();setTimeout(()=>window.IFSI_V73?.play?.(b.dataset.favvopen),80)});box.querySelectorAll('[data-favvremove]').forEach(b=>b.onclick=()=>{window.IFSI_V73?.toggleFavorite?.(b.dataset.favvremove);setTimeout(()=>{renderFavorites74();renderDashboard74()},30)});box.querySelectorAll('[data-docfav]').forEach(b=>b.onclick=()=>toggleDocFavorite74(b.dataset.docfav));
}
function showFavorites74(){window.show('favorites74');renderFavorites74()}
window.showFavorites74=showFavorites74;

function enhanceResourceCards74(){
  const favorites=docFavs74();
  for(const [listId,type,items] of [['sheetList','sheet',S],['infoList','info',I]]){
    const list=$74(listId);
    if(!list||!Array.isArray(items))continue;
    for(const card of list.querySelectorAll('.sheet')){
      const a=card.querySelector('a[href]');
      const item=a&&items.find(x=>x.url===a.href||x.url===a.getAttribute('href'));
      let button=card.querySelector('.v74-docfav');
      if(!item){button?.remove();continue}
      const key=docKey74(type,item.favoriteUrl||item.url);
      if(!button){
        button=document.createElement('button');
        button.type='button';
        button.className='btn outline full v74-docfav';
        card.appendChild(button);
      }
      button.onclick=()=>toggleDocFavorite74(key);
      const on=favorites.has(key);
      if(button.getAttribute('aria-pressed')!==String(on)){
        button.setAttribute('aria-pressed',String(on));
        button.textContent=on?'★ Retirer des favoris':'☆ Ajouter aux favoris';
      }
    }
  }
}
let resourceRenderPatched74=false;
function patchResourceRender74(){
  if(resourceRenderPatched74)return;try{if(typeof window.renderSheets==='function'){const rs=window.renderSheets;window.renderSheets=function(){rs();enhanceResourceCards74()}}if(typeof window.renderInfographics==='function'){const ri=window.renderInfographics;window.renderInfographics=function(){ri();enhanceResourceCards74()}}resourceRenderPatched74=true}catch{}
}

function injectNews74(){const home=$74('home');if(!home||$74('v74News'))return;const c=document.createElement('div');c.id='v74News';c.className='card';c.innerHTML='<b>🧭 Nouveau V7.4 : parcours par cours</b><div class="small" style="margin-top:5px">Chaque cours regroupe QCM, fiches, infographies et vocaux. L’accueil propose maintenant la prochaine action utile et tous les favoris sont réunis.</div>';const app=[...home.querySelectorAll('.section')].find(x=>x.textContent.trim()==='Application');if(app)app.insertAdjacentElement('beforebegin',c);else home.appendChild(c)}
let fillPatched74=false;
function patchFill74(){if(fillPatched74)return;try{const prev=window.fill;window.fill=function(){prev();setTimeout(()=>{if(!$74('home')?.classList.contains('hidden'))renderDashboard74()},0)};fillPatched74=true}catch{}}
function refreshVisibleCourses74(){
  if(!$74('courses74')?.classList.contains('hidden'))renderCourses74();
  if(!selectedCourse||$74('course74')?.classList.contains('hidden'))return;
  const data=courseData74(selectedCourse);
  const sameResources=displayedCourseData&&['qs','sheets','infos','vs'].every(key=>{
    const before=displayedCourseData[key],after=data[key];
    return before.length===after.length&&before.every((item,n)=>item===after[n]);
  });
  if(!sameResources||registryCourse74(selectedCourse)!==displayedCourseMeta)renderCourse74();
}
if(typeof document!=='undefined'){
addStyles74();injectSections74();patchShow74();injectSearch74();injectDashboard74();injectNews74();
patchResourceRender74();patchFill74();
window.addEventListener('ifsi:course-resources',refreshVisibleCourses74);
for(const event of ['ifsi:course-resources','ifsi:v73-ready','ifsi:qcm-load'])window.addEventListener(event,()=>{
 if($74('v74Dashboard')?.offsetWidth)renderDashboard74();
 if($74('v74FavoritesBody')?.offsetWidth)renderFavorites74();
});
window.addEventListener('ifsi:qcm-load',()=>{
  if(!selectedCourse||$74('course74')?.classList.contains('hidden')||displayedCourseData?.qs.length!==0)return;
  if(displayedQuestionCount!==courseQuestionCount74(0))renderCourse74();
});
window.addEventListener('storage',()=>{renderDashboard74();renderCourses74();renderFavorites74();if(selectedCourse)renderCourse74();enhanceResourceCards74()});
}
window.IFSI_V74={version:VERSION,supportPlan:supportPlan74,extraOfficial:extraOfficial74,sourceState:sourceState74,showCourses:showCourses74,openCourse:openCourse74,showFavorites:showFavorites74,resourceFavorites:()=>[...docFavs74()],courses:allCourses74,refreshCourses:renderCourses74,refreshCourse:renderCourse74};
})();
