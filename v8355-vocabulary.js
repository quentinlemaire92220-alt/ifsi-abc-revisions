(()=>{'use strict';
const progressStorage=window.IFSI_PROGRESS_STORAGE||globalThis.localStorage;
const V='8.30.79',ID='v8355Vocab';
const $=id=>document.getElementById(id);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe');
let questionCache=null,questionRegistry=null,questionData=null;
let data=[],loadError='',search='',selectedTheme='all',selectedCourse='all',originCourse=null,view='fiche';
const registry=()=>window.IFSI_V741?.getRegistry?.()?.courses||[];
const courseName=id=>window.IFSI_COURSE_CLASSIFICATION?.courseTitle?.(id)||registry().find(c=>c.id===id)?.label||id;
function validate(entries){const seen=new Set();return entries.filter(x=>{if(!x||!x.id||!x.term||!x.definition||!x.theme||!Array.isArray(x.courseIds)||!x.courseIds.length||seen.has(x.id))return false;seen.add(x.id);return true})}
const flashcards=()=>data.filter(x=>!x.courseIds.every(id=>registry().find(c=>c.id===id)?.vocabularyCoveredByAuthoredCards===true)).map(x=>{const supplement=x.sourceType==='reference_pedagogique'?window.IFSI_P3_VOCAB_FLASHCARDS?.[x.id]:null;return{id:'voc:'+x.id,qid:null,courseId:x.courseIds[0],courseIds:[...x.courseIds],course:courseName(x.courseIds[0]),theme:x.theme,difficulty:'easy',kind:'Vocabulaire',front:supplement?.[0]||'Que signifie « '+x.term+' » ?',answers:[supplement?.[1]||x.definition],explanation:x.distinction||'',distinction:x.distinction||'',etymologie:x.etymologie||'',officialSupport:false,sourceType:x.sourceType}});
const forCourse=id=>{const ids=registry().find(c=>c.id===id)?.vocabularyEntryIds;return data.filter(x=>x.courseIds.includes(id)&&(!Array.isArray(ids)||ids.includes(x.id)))};
const countForCourse=id=>forCourse(id).length;
function ensure(){if($(ID))return;const s=document.createElement('section');s.id=ID;s.className='hidden';s.innerHTML='<div id="vgApp"></div>';const anchor=$('quiz');anchor?.parentNode?.insertBefore(s,anchor)}
function css(){if($('v8355VocabCss'))return;const s=document.createElement('style');s.id='v8355VocabCss';s.textContent=[
'#v81Body .vg-entry{grid-column:1/-1!important;order:4!important;padding:18px!important;border:1px solid #c3b1ee!important;background:linear-gradient(135deg,#f8f4ff,#f1fcf9)!important;color:#252036!important}',
'body.v72-dark #v81Body .vg-entry{background:linear-gradient(140deg,#292237,#211e2f)!important;border:1px solid #69548e!important;color:#f7f2ff!important;box-shadow:0 8px 24px #09071136!important}',
'body.v72-dark #v81Body .vg-entry h3,body.v72-dark #v81Body .vg-entry b{color:#faf6ff!important}body.v72-dark #v81Body .vg-entry .small{color:#c9c0dc!important}body.v72-dark #v81Body .vg-entry .badge{background:#23433f!important;color:#a1f3e5!important}body.v72-dark #v81Body .vg-entry .btn.primary{background:#7950df!important;color:#fff!important}',
'#v81Body .vcr-custom{order:5!important}#v81Body .v8309-quick{order:6!important}#v81Body .v8309-exam{order:7!important}#v81Body .v8309-goal{order:8!important}',
'.vg-shell{max-width:900px;margin:auto;padding-bottom:90px}.vg-header{display:flex;align-items:center;gap:12px;margin:8px 0 14px}.vg-header h2{font-size:25px;margin:0}.vg-back{flex-shrink:0}.vg-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:13px}.vg-actions .btn{flex:1;min-width:135px}',
'.vg-filters{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:9px;margin:12px 0}.vg-filters label{display:grid;gap:5px;font-size:12px;font-weight:800}.vg-filters input,.vg-filters select{min-width:0;width:100%;font-size:14px}',
'.vg-summary{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px}.vg-theme{margin-top:12px;border:1px solid var(--line);border-radius:16px;padding:12px;background:var(--card)}.vg-theme summary{cursor:pointer;display:list-item;padding:3px 6px;font-size:16px;font-weight:850;line-height:1.5;color:var(--ink)}.vg-theme summary:focus-visible{outline:2px solid #7950df;outline-offset:3px}.vg-theme[open] summary{margin-bottom:10px}.vg-grid{display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr))}',
'.vg-term{padding:14px;border:1px solid var(--line);background:var(--card);border-radius:15px;min-width:0}.vg-term h4{margin:0 0 8px;font-size:17px;color:var(--ink)}.vg-term p{margin:0 0 8px;line-height:1.5}.vg-term small{display:block;line-height:1.45;color:var(--muted)}.vg-label{font-weight:800;color:#6941c6}',
'.vg-warning{font-size:12px;line-height:1.5}.vg-question{font-size:20px;font-weight:850;line-height:1.4;margin:16px 0}.vg-answer{width:100%;text-align:left;padding:14px;border:1px solid var(--line);border-radius:13px;background:var(--card);color:var(--ink);margin:5px 0;cursor:pointer;font-size:15px}',
'.vg-progress{height:8px;background:#e9e1f5;border-radius:20px;overflow:hidden;margin:10px 0}.vg-progress span{display:block;height:100%;background:#6941c6}',
'body.v72-dark .vg-theme,body.v72-dark .vg-term,body.v72-dark .vg-answer{background:#282332;color:#f6f1ff;border-color:#554b69}body.v72-dark .vg-theme summary,body.v72-dark .vg-term h4{color:#f6f1ff}body.v72-dark .vg-label{color:#c4a8ff}body.v72-dark .vg-term small{color:#c8c0d5}body.v72-dark .vg-answer.selected{background:#3d3059}body.v72-dark .vg-answer.good{background:#21442c}body.v72-dark .vg-answer.bad{background:#51292a}body.v72-dark .vg-correction{background:#332842;color:#f6f1ff}',
'@media(max-width:650px){.vg-filters{grid-template-columns:1fr}.vg-grid{grid-template-columns:1fr}.vg-header h2{font-size:21px}.vg-actions .btn{min-width:125px}}',
'@media print{body{background:#fff!important}.head,nav,.vg-actions,.vg-back,.vg-filters,.vg-warning,.vg-progress{display:none!important}.app{max-width:none;padding:0}body .app>section:not(#v8355Vocab){display:none!important}#v8355Vocab{display:block!important}.vg-grid{grid-template-columns:1fr 1fr}.vg-theme,.vg-term{break-inside:avoid}.vg-term{box-shadow:none!important}.vg-term h4{color:#222!important}.vg-summary{color:#333}}',
'@media print{body.v72-dark .vg-theme,body.v72-dark .vg-term{background:#fff!important;color:#111!important;border-color:#ddd!important}body.v72-dark .vg-theme summary,body.v72-dark .vg-term h4,body.v72-dark .vg-term small,body.v72-dark .vg-label{color:#111!important}}',
'.vg-course-entry{border:1px solid var(--line)!important}.vg-course-entry .vg-course-samples{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:9px;margin:12px 0}.vg-course-entry .vg-course-sample{background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:11px;min-width:0;line-height:1.4}.vg-course-entry .vg-course-sample b{display:block;margin-bottom:4px}.vg-course-entry .vg-actions{margin-top:10px}.vg-catalog-entry .btn{min-width:130px}',
'body.v72-dark .vg-course-entry .vg-course-sample{background:#30293b;color:#f4efff;border-color:#544566}body.v72-dark .vg-course-entry .vg-course-sample .small{color:#cdc4de}',
'@media(max-width:600px){.vg-course-entry .vg-course-samples{grid-template-columns:1fr}}'
].join('\n');document.head.appendChild(s)}
const lexicalKey=s=>fold(s).trim().replace(/’/g,"'").replace(/\s+/g,' ');
const compareTerms=new Intl.Collator('fr',{sensitivity:'base',numeric:true}).compare;
function filtered(){
 const entries=selectedCourse==='all'?data:forCourse(selectedCourse);
 const needle=lexicalKey(search);
 return entries.filter(x=>(selectedTheme==='all'||x.theme===selectedTheme)&&(!needle||
   lexicalKey([x.term,x.definition,x.distinction,x.etymologie,x.theme,...x.courseIds.map(courseName)].join(' ')).includes(needle)));
}
function grouped(list){
 const groups=new Map();
 for(const x of list){
  const key=lexicalKey(x.term);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(x);
 }
 return [...groups.values()].sort((a,b)=>compareTerms(a[0].term,b[0].term));
}
function termCard(items){
 const variants=new Map();
 for(const x of items){
  const key=JSON.stringify([x.term,x.definition,x.distinction,x.etymologie]);
  if(!variants.has(key))variants.set(key,{...x,courses:new Set()});
  for(const id of x.courseIds)variants.get(key).courses.add(courseName(id));
 }
 const title=items[0].term;
 return '<article class="vg-term"><h4>'+E(title)+'</h4>'+[...variants.values()].map(x=>
  (x.term!==title?'<b>'+E(x.term)+'</b>':'')+'<p>'+E(x.definition)+'</p>'+
  (x.distinction?'<small><span class="vg-label">À distinguer</span> '+E(x.distinction)+'</small>':'')+
  (x.etymologie?'<small><span class="vg-label">Étymologie</span> '+E(x.etymologie)+'</small>':'')+
  '<small>'+E([...x.courses].join(' · '))+'</small>').join('<hr>')+'</article>';
}
function renderTerms(){
 const host=$('vgTerms');if(!host)return;
 const list=filtered(),terms=grouped(list);
 $('vgCount').textContent=terms.length+' terme'+(terms.length===1?'':'s')+' · '+list.length+' entrée'+(list.length===1?'':'s');
 const letters=new Map();
 for(const group of terms){
  const key=lexicalKey(group[0].term)[0]?.toUpperCase();
  const letter=/^[A-Z]$/.test(key)?key:'#';
  if(!letters.has(letter))letters.set(letter,[]);
  letters.get(letter).push(group);
 }
 host.innerHTML=terms.length?'':'<div class="card">Aucun terme ne correspond aux filtres.</div>';
 for(const [letter,groups] of letters){
  host.insertAdjacentHTML('beforeend','<details class="vg-theme"></details>');
  const section=host.lastElementChild;
  section.innerHTML='<summary>'+E(letter)+' ('+groups.length+')</summary>';
  const fill=()=>{if(section.open&&!section.querySelector('.vg-grid'))section.insertAdjacentHTML('beforeend','<div class="vg-grid">'+groups.map(termCard).join('')+'</div>')};
  section.addEventListener('toggle',fill);section.open=terms.length<=80||host.childElementCount===1;
  fill();
 }
 $('vgStart').disabled=!list.length;
}
function updateThemes(){
 const themes=[...new Set((selectedCourse==='all'?data:forCourse(selectedCourse)).map(x=>x.theme))].sort(compareTerms);
 if(!themes.includes(selectedTheme))selectedTheme='all';
 $('vgTheme').innerHTML='<option value="all">Tous les thèmes</option>'+themes.map(t=>'<option value="'+E(t)+'">'+E(t)+'</option>').join('');
 $('vgTheme').value=selectedTheme;
}
function showFiche(){view='fiche';$('vgApp').innerHTML='<div class="vg-shell"><div class="vg-header"><button type="button" class="btn outline vg-back" data-vg="back" aria-label="Retour aux cours">←</button><div><h2>📘 '+(originCourse?'Vocabulaire — '+E(courseName(originCourse)):'Dictionnaire médical')+'</h2><div class="small">Glossaire IFSI • fiche et QCM par thème</div></div></div><div class="card"><div class="vg-actions"><button id="vgStart" type="button" class="btn primary" data-vg="start">▶ QCM vocabulaire</button><button type="button" class="btn outline" data-vg="print">▤ Imprimer la fiche / PDF</button></div></div><div class="card"><div class="vg-filters"><label>Rechercher un mot<input type="text" id="vgSearch" placeholder="Ex. hypoxie, dyspnée…" value="'+E(search)+'"></label><label>Thème<select id="vgTheme"></select></label><label>Cours<select id="vgCourse">'+['<option value="all">Tous les cours</option>',...[...new Set(data.flatMap(x=>x.courseIds))].sort((a,b)=>courseName(a).localeCompare(courseName(b),'fr')).map(id=>'<option value="'+E(id)+'"'+(selectedCourse===id?' selected':'')+'>'+E(courseName(id))+'</option>')].join('')+'</select></label></div><div class="vg-summary"><b id="vgCount"></b><button type="button" class="btn outline" id="vgReset">Réinitialiser</button></div><div class="vg-warning muted">Contenu pédagogique transversal. Les termes ne sont pas présentés comme des extraits des supports officiels.</div></div><div id="vgTerms"></div></div>';
$('vgSearch').addEventListener('input',e=>{search=e.target.value;renderTerms()});$('vgTheme').addEventListener('change',e=>{selectedTheme=e.target.value;renderTerms()});$('vgCourse').addEventListener('change',e=>{selectedCourse=e.target.value;updateThemes();renderTerms()});
 $('vgReset').onclick=()=>{selectedCourse=originCourse||'all';selectedTheme='all';search='';showFiche()};
 updateThemes();renderTerms()}
function hash(s){let h=0;for(const c of String(s)){h=(h*31+c.charCodeAt(0))>>>0}return h}
function mix(list,seed){
 return list.map(term=>({term,rank:hash(seed+':'+term.id)}))
  .sort((a,b)=>a.rank-b.rank).map(item=>item.term);
}
function makeQuestion(term,pool){
 const used=new Set([term.term.trim().toLocaleLowerCase('fr')]),distractors=[];
 function addOptions(candidates,tier){
  for(const option of mix(candidates,term.id+':'+tier)){
   const key=option.term.trim().toLocaleLowerCase('fr');
   if(used.has(key))continue;
   used.add(key);
   distractors.push(option);
   if(distractors.length===3)break;
  }
 }
 addOptions(pool.filter(x=>x.id!==term.id&&x.theme===term.theme),'same');
 if(distractors.length<3)addOptions(pool.filter(x=>x.id!==term.id&&x.theme!==term.theme),'other');
 if(distractors.length<3)addOptions(data.filter(x=>x.id!==term.id),'fallback');
 const options=mix([term,...distractors],term.id+':answers');
 return {term,options,answer:options.findIndex(x=>x.id===term.id)};
}
// Rotate the existing answer options: the original ordering remains the storage format for exams.
function balanceAnswerPositions(questions){
 const groups=new Map();
 for(const question of questions){
  const key=question.courseId+'|'+question.choices.length;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(question);
 }
 let nextSlot=0;
 for(const [key,group] of groups){
  let seed=hash(key);
  for(let i=group.length-1;i>0;i--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const j=Math.floor(seed/4294967296*(i+1));
   [group[i],group[j]]=[group[j],group[i]];
  }
  for(const q of group){
   const n=q.choices.length,slot=nextSlot++%n,shift=(slot-q.answers[0]+n)%n;
   q.vocabularyChoiceShift=shift;
   q.choices=q.choices.slice(n-shift).concat(q.choices.slice(0,n-shift));
   q.rationales=q.rationales.slice(n-shift).concat(q.rationales.slice(0,n-shift));
   q.answers=[slot];
  }
 }
 return questions;
}
function examAnswerIndices(answers,questions,toStorage){
 const result={...answers};
 for(const q of questions){
  const picks=answers?.[q.id],shift=q.vocabularyChoiceShift;
  if(!shift||!Array.isArray(picks))continue;
  const n=q.choices.length;
  result[q.id]=picks.map(i=>(i+(toStorage?n-shift:shift))%n);
 }
 return result;
}
function vocabPrompt(term,courseId){
 const prefix='Vocabulaire — '+courseName(courseId)+' : ';
 if(courseId==='administration_medicamenteuse'){
  if(term.id==='enrich_formule_concentration')return prefix+'une solution contient 20 mg de substance dans un volume final de 10 mL. Quelle grandeur exprime le résultat de 2 mg/mL ?';
  if(term.id==='enrich_debit_perfusion')return prefix+'une pompe affiche 25 mL/h. Quelle grandeur indique cette valeur ?';
 }
 return prefix+'quel terme correspond à cette définition ? '+term.definition;
}
function fifthTerm(term,courseId,options){
 const clean=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const used=new Set(options.map(x=>clean(x.term)));
 const pool=forCourse(courseId);
 const seed=term.id+':fifth';
 // Même séquence que la première mise à jour des examens locomoteurs.
 if(courseId==='appareil_locomoteur')return mix(pool,seed).find(x=>!used.has(clean(x.term)));
 const definition=clean(term.definition);
 const available=x=>!used.has(clean(x.term))&&clean(x.definition)!==definition&&
   !definition.includes(clean(x.term))&&clean(x.baseTerm||x.term)!==clean(term.baseTerm||term.term);
 const local=mix(pool,seed);
 return local.find(x=>x.theme===term.theme&&available(x))||local.find(available)||
   mix(data.filter(x=>x.theme===term.theme&&available(x)),seed)[0]||
   mix(data.filter(available),seed)[0];
}
function questions(){
 const currentRegistry=window.IFSI_V741?.getRegistry?.();
 if(questionCache&&questionRegistry===currentRegistry&&questionData===data)return questionCache;
 questionRegistry=currentRegistry;questionData=data;
 return questionCache=balanceAnswerPositions(data.filter(term=>!term.qcmQuestionId).flatMap(term=>term.courseIds.filter(courseId=>!term.qcmQuestionIdsByCourse?.[courseId]).map(courseId=>{
 const q=makeQuestion(term,forCourse(courseId));
 // Append after mixing to preserve all four historical exam storage indices.
 if(q.options.length===4){
  const extra=fifthTerm(term,courseId,q.options);
  if(extra)q.options.push(extra);
 }
 return {id:'vocab_'+courseId+'_'+term.id,courseId,course:courseName(courseId),theme:'Vocabulaire',difficulty:'easy',kind:'Vocabulaire',vocabularyTermId:term.id,
 question:vocabPrompt(term,courseId),
 choices:q.options.map(x=>x.term),rationales:q.options.map(x=>x.definition+(x.id===term.id&&x.distinction?" À distinguer : "+x.distinction:"")),answers:[q.answer],explanation:term.term+' : '+term.definition+(term.distinction?' À distinguer : '+term.distinction:''),officialSupport:false,sourceType:term.sourceType};
})));}
function startQuiz(){
 const ids=new Set(filtered().map(x=>x.id));
 const pool=(typeof Q!=='undefined'?Q:[]).filter(q=>(selectedCourse==='all'||q.courseId===selectedCourse)&&((q.kind==='Vocabulaire'&&ids.has(q.vocabularyTermId))||q.vocabularyTermIds?.some(id=>ids.has(id))));
 // Shared terms have one question per associated course; a global vocabulary session uses each term once.
 const unique=new Map();for(const q of pool){const id=q.vocabularyTermId||q.id;if(!unique.has(id))unique.set(id,q)}
 if(!unique.size&&window.IFSI_QCM_LOAD?.status==='loading'&&window.IFSI_QCM_WHEN_READY)return window.IFSI_QCM_WHEN_READY(startQuiz);
 if(!unique.size||typeof begin!=='function')return;
 progressStorage.setItem('ifsiabc_v7_mode','train');
 begin(shuffle([...unique.values()]).slice(0,10));
}
function back(){view='fiche';if(originCourse)window.IFSI_V74?.openCourse?.(courseName(originCourse));else window.IFSI_V74?.showCourses?.()||window.show?.('courses74')}
function open(courseId='all'){ensure();originCourse=courseId!=='all'?courseId:null;selectedCourse=originCourse||'all';selectedTheme='all';search='';document.querySelectorAll('.app > section').forEach(s=>s.classList.add('hidden'));$(ID).classList.remove('hidden');document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));showFiche();window.IFSI_V77?.activity?.('vocabulaire','open',originCourse);window.scrollTo?.({top:0,behavior:'smooth'})}
function openCourse(courseId){open(courseId)}
function startCourseQuiz(courseId){selectedCourse=courseId;selectedTheme='all';search='';startQuiz()}
function handleClick(e){const btn=e.target.closest('[data-vg]');if(!btn)return;switch(btn.dataset.vg){case 'back':back();break;case 'quit':showFiche();break;case 'fiche':showFiche();break;case 'start':case 'retry':startQuiz();break;case 'print':document.querySelectorAll('#vgTerms details').forEach(d=>{d.open=true;d.dispatchEvent(new Event("toggle"))});window.print();break;}}
function mountCatalog(){
 const head=$('courses74')?.querySelector(':scope > .card');if(!head||!data.length)return;
 let card=$('vgCatalogEntry');if(!card){card=document.createElement('div');card.id='vgCatalogEntry';card.className='card vg-catalog-entry';head.insertAdjacentElement('afterend',card)}
 card.innerHTML='<div class="row"><div><b>📘 Dictionnaire médical</b><div class="small">'+grouped(data).length+' termes · '+new Set(data.map(x=>x.theme)).size+' thèmes · '+new Set(data.flatMap(x=>x.courseIds)).size+' cours associés</div></div><button type="button" class="btn primary" id="vgCatalogOpen">Consulter →</button></div>';
 $('vgCatalogOpen').onclick=()=>open('all');
}
function mountCourse(courseId){
 const head=$('v74CourseDetail')?.querySelector('.v74-course-head');if(!head||!courseId)return;
 const terms=forCourse(courseId);if(!terms.length)return;
 let card=$('vgCourseEntry');if(!card){card=document.createElement('div');card.id='vgCourseEntry';card.className='card v74-resource-block vg-course-entry';head.insertAdjacentElement('afterend',card)}
 const previews=terms.slice(0,3).map(x=>'<div class="vg-course-sample"><b>'+E(x.term)+'</b><div class="small">'+E(x.definition)+'</div></div>').join('');
 card.innerHTML='<div class="row"><div><b>📘 Vocabulaire du cours</b><div class="small">'+terms.length+' terme'+(terms.length>1?'s':'')+' · Définition, distinction et étymologie</div></div><span class="badge">Ressource pédagogique</span></div><div class="vg-course-samples">'+previews+'</div><div class="vg-actions"><button class="btn outline" type="button" id="vgCourseSheet">📖 Fiche vocabulaire</button><button class="btn primary" type="button" id="vgCourseQuiz">▶ QCM vocabulaire</button></div>';
 $('vgCourseSheet').onclick=()=>openCourse(courseId);
 $('vgCourseQuiz').onclick=()=>startCourseQuiz(courseId);
}
async function load(){try{const response=await fetch('./vocabulaire-v1.json',{cache:'no-cache'});if(!response.ok)throw Error('HTTP '+response.status);const doc=await response.json();data=validate([...(doc.entries||[]),...(window.IFSI_PSSM_TERMS||[])]).flatMap(entry=>{
 const replacement=entry.id.startsWith('pssm_v8393_')&&window.IFSI_PSSM_TERMS?.find(x=>x.qcmQuestionId.startsWith('pssm_p01_')&&x.term===entry.term);
 if(replacement)entry={...entry,qcmQuestionId:replacement.qcmQuestionId};
 const courseIds=entry.courseIds.filter(id=>window.IFSI_COURSE_CLASSIFICATION?.isActive?.(id)!==false);
 return courseIds.length?[{...entry,courseIds}]:[];
});if(!data.length)throw Error('Glossaire vide');window.IFSI_QCM_HYDRATE?.();window.dispatchEvent(new Event('ifsi:vocabulary-ready'));window.IFSI_V8338_FLASHCARDS?.invalidate?.();window.IFSI_V74?.refreshCourses?.();window.IFSI_V74?.refreshCourse?.();mountCatalog();if(!$(ID).classList.contains('hidden')&&view==='fiche')showFiche()}catch(err){loadError=String(err);console.warn('Vocabulaire indisponible',err)}}
ensure();css();$(ID)?.addEventListener('click',handleClick);
window.IFSI_VOCAB={version:V,open,openCourse,startCourseQuiz,countForCourse,forCourse,entries:()=>data.slice(),questions,examAnswerIndices,flashcards,mountCatalog,mountCourse,refresh:load};
load();
})();
