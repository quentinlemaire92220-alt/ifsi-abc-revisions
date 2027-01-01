(()=>{
'use strict';
const FAV_KEY='ifsiabc_favorites_v1';
const RESUME_KEY='ifsiabc_resume_v1';
const QUESTION_REWRITES={
  homeostasie_057:{
    question:'Quelles propositions décrivent correctement le diabète insipide ?',
    choices:[
      'Il peut provoquer une polyurie claire.',
      'Une insensibilité rénale à l’ADH peut en être la cause.',
      'Il correspond à une sécrétion excessive d’insuline par le foie.',
      'Il peut provoquer une soif importante.'
    ],
    answers:[0,1,3],
    explanation:'Le diabète insipide correspond à un défaut d’action du système antidiurétique, par manque d’hormone ou résistance rénale. Il se traduit par des urines abondantes et diluées avec une soif importante.'
  }
};

const progressStoreV9=()=>window.IFSI_PROGRESS_STORAGE||globalThis.localStorage;
function readFavs(){try{const ids=JSON.parse(progressStoreV9().getItem(FAV_KEY)||'[]');return new Set(Array.isArray(ids)?ids:[])}catch{return new Set()}}
function writeFavs(set){try{progressStoreV9().setItem(FAV_KEY,JSON.stringify([...set]))}catch{}}
function getResume(){try{return JSON.parse(progressStoreV9().getItem(RESUME_KEY)||'null')}catch{return null}}
function setResume(v){try{if(v)progressStoreV9().setItem(RESUME_KEY,JSON.stringify(v));else progressStoreV9().removeItem(RESUME_KEY)}catch{}}
function answerLetters(arr){return (arr||[]).map(j=>'ABCDE'[j]).filter(Boolean).join(', ')||'Aucune'}
function cleanQuestionPrompt(text){
  const cleaned=String(text||'')
    // Une précision de provenance dans Q20 V4.2 ne doit pas imposer d'avoir le TD.
    // La banque d'origine et le PDF restent intacts, seules les questions affichées sont autonomes.
    .replace(/\s+selon\s+le\s+cours\s+et\s+les\s+recommandations\s+de\s+prévention\s*(?=\?)/gi,'')
    .replace(/\s*,?\s*(?:selon|d['’]après|conformément à)\s+(?:(?:ce|cet|cette|le|la|les|l['’])\s+)?(?:sources?\s+du\s+cours|cours(?:\s+et\s+son\s+QCM\s+oral)?|support(?:\s+officiel)?|diapositive(?:\s+(?:«[^»]+»|[^,;:?]+))?|document|affiche\s+du\s+TD|TD)\s*(?=[,;:?]|$)\s*[,;]?/gi,' ')
    .replace(/\s+/g,' ')
    .replace(/\s*([?;:])/g,' $1')
    .replace(/\s+,/g,',')
    .replace(/^[,;:]\s*/,'')
    .trim();
  return cleaned?cleaned.charAt(0).toLocaleUpperCase('fr')+cleaned.slice(1):cleaned;
}
function polishQuestion(q){
  if(!q||typeof q!=='object')return q;
  if(q.courseId==='parametres_vitaux'&&/^v820_vitals_/.test(q.id)){
    // Pied de page collé à certaines propositions et explications lors de l’import.
    const clean=text=>text.replace(/IFSI - Domaine B [|] QCM PROVISOIRE - Paramètres vitaux Page [0-9]+$/,'');
    if(Array.isArray(q.choices))q.choices=q.choices.map(clean);
    if(typeof q.explanation==='string')q.explanation=clean(q.explanation);
  }
  // Retirer seulement les en-têtes et les notes de fabrication accolés au texte.
  if(q.courseId==='ethique_infirmiere' && /^v820_ethique_/.test(q.id)){
    const clean=text=>text
      .replace(/ Cas (?:1 - Refus de transfusion|2 - Contention en EHPAD|4 - Secret et partenaire|5 et synthèse)$/,'')
      .replace(/Introduction à l’éthique infirmière [(]1[/]2[)] - QCM$/,'');
    if(Array.isArray(q.choices))q.choices=q.choices.map(clean);
    if(typeof q.explanation==='string'){
      q.explanation=clean(q.explanation);
      if(q.id==='v820_ethique_050')q.explanation=q.explanation.split(' CONTRÔLE DE COHÉRENCE 50 questions')[0];
    }
  }
  if(q.id==='care_p02_031' && q.question?.includes('dans la situation racontée')){
    q.question='Dans le cas étudié en EHPAD, l’équipe décide provisoirement de ne pas intervenir. Que retenir de cette décision ?';
  }
  if(q.id==='v820_vitals_010')q.question=q.question?.replace(' selon le transcript ?', ' ?');
  if(q.id==='v820_vitals_050' && typeof q.explanation==='string'){
    q.explanation=q.explanation.split(' NOTE PROVISOIRE Ce QCM a été construit')[0];
  }
  if(q.id==='v820_arthrose_040' && typeof q.explanation==='string'){
    q.explanation=q.explanation.split(' Attention : QCM provisoire construit')[0];
  }
  if(q.id==='v820_chirortho_016' && Array.isArray(q.choices)){
    q.question='Après une prothèse totale de hanche programmée, que retenir du premier lever ?';
    q.choices=q.choices.map(text=>{
      if(text==='A lieu le jour même.')return 'Il peut être envisagé le jour même si l’état de la personne le permet.';
      if(text.startsWith("Peut être réalisé avec l'équipe soignante"))return 'Il se prépare avec l’équipe en tenant compte des consignes postopératoires et de la tolérance.';
      return text;
    });
    q.explanation='Une mobilisation précoce aide à limiter les complications de l’alitement. Le premier lever est accompagné et adapté à la situation. Le début de la rééducation le jour même, si possible, ne signifie pas que chaque patient doit se lever ce jour-là.';
  }
  const rewrite=QUESTION_REWRITES[q.id];
  if(rewrite && q.choices?.length===4)Object.assign(q,rewrite,{choices:[...rewrite.choices],answers:[...rewrite.answers]});
  else q.question=cleanQuestionPrompt(q.question);
  return q;
}
function renderTrainingCorrection(q,sel,ok,reviewMsg=''){
  const exp=$('exp');if(!exp)return;
  exp.replaceChildren();
  const link=window.IFSI_V741?.getRegistry?.()?.courses?.find(c=>c.id===q.courseId)?.officialSupportUrl;
  const source=/^https:\/\/(drive|docs)\.google\.com\//.test(link)?link:null;
  if(window.IFSI_QCM_FEEDBACK?.training?.(exp,q,sel,reviewMsg,source))return;
  const status=document.createElement('b');status.textContent=ok?'✅ Bonne réponse':'❌ À revoir';exp.appendChild(status);
  const summary=document.createElement('div');summary.className='qcm-answer-summary';
  const mine=document.createElement('div'),good=document.createElement('div');
  const mineLabel=document.createElement('b');mineLabel.textContent='Ta réponse : ';mine.append(mineLabel,document.createTextNode(answerLetters(sel)));
  const goodLabel=document.createElement('b');goodLabel.textContent='Bonne réponse : ';good.append(goodLabel,document.createTextNode(answerLetters(q.answers)));
  summary.append(mine,good);exp.appendChild(summary);
  const explanation=document.createElement('div');explanation.className='qcm-explanation';const overview=window.IFSI_QCM_FEEDBACK?.summary?.(q);if(overview==null)explanation.textContent=q.explanation||'';else explanation.textContent=overview;if(explanation.textContent)exp.appendChild(explanation);
  window.IFSI_QCM_FEEDBACK?.append(exp,q,sel);
  if(reviewMsg){const note=document.createElement('div');note.className='mastery-note';note.textContent=reviewMsg;exp.appendChild(note)}
}

function addStyles(){
  const s=document.createElement('style');
  s.textContent=`
  .feature-actions{display:grid;gap:8px;margin-top:2px}
  .favQuizBtn{border:1px solid #d9cfef;background:#fff;color:#6941c6;border-radius:999px;padding:7px 10px;font-weight:800;cursor:pointer;white-space:nowrap}
  .favQuizBtn.on{background:#fff7d6;border-color:#f0c952;color:#7b5a00}
  .resume-card{border:1px solid #cfc2ee;background:linear-gradient(135deg,#fff,#f5f0ff)}
  .resume-title{font-weight:900;color:#4f319f}
  .review-note{font-size:12px;color:#6c6878;margin-top:-2px;line-height:1.35}
  .mastery-note{margin-top:10px;padding:9px 10px;border-radius:10px;background:#eef9ff;color:#245675;font-size:13px;font-weight:700}
  .qcm-answer-summary{display:grid;gap:5px;margin:10px 0;padding:10px 11px;border:1px solid var(--line);border-radius:11px;background:var(--card);color:var(--ink)}
  .qcm-answer-summary div{font-size:13px;line-height:1.4}.qcm-explanation{margin-top:8px;line-height:1.5}
  body.v72-dark .qcm-answer-summary{background:#282332;color:#f4f0fb;border-color:#554b69}
  body.v72-dark .mastery-note{background:#23313f;color:#c8eaff;border:1px solid #354b58}
  @media(max-width:520px){.favQuizBtn{font-size:12px;padding:6px 8px}}
  `;
  document.head.appendChild(s);
}

function ensureSingleFavoriteButton(){
  const quiz=document.getElementById('quiz');
  const topRow=quiz?.querySelector('.card > .row');
  if(!topRow)return null;
  const buttons=[...quiz.querySelectorAll('.favQuizBtn')];
  let b=buttons[0]||null;
  buttons.slice(1).forEach(x=>x.remove());
  if(!b){
    b=document.createElement('button');
    b.className='favQuizBtn';
    b.type='button';
    b.textContent='☆ Favori';
    topRow.appendChild(b);
  }
  b.id='favQBtn';
  b.onclick=toggleCurrentFavorite;
  return b;
}

function injectUI(){
  const home=document.getElementById('home');
  const stack=home?.querySelector('.card.stack');
  if(stack&&!document.getElementById('favStartBtn')){
    const errorBtn=[...stack.querySelectorAll('button')].find(b=>b.textContent.includes('Refaire mes erreurs'));
    const fav=document.createElement('button');
    fav.id='favStartBtn'; fav.className='btn secondary full'; fav.innerHTML='⭐ Réviser mes favoris <span id="favCount">(0)</span>';
    fav.onclick=startFavorites;
    if(errorBtn)errorBtn.insertAdjacentElement('afterend',fav); else stack.appendChild(fav);
    const note=document.createElement('div');
    note.className='review-note';
    note.textContent='Une erreur reste « à revoir » jusqu’à 2 bonnes réponses consécutives.';
    fav.insertAdjacentElement('afterend',note);
  }
  const stats=home?.querySelector('.grid');
  if(stats&&!document.getElementById('resumeCard')){
    const card=document.createElement('div');
    card.id='resumeCard'; card.className='card resume-card hidden';
    card.innerHTML='<div class="row"><div><div class="resume-title">▶ Série en cours</div><div id="resumeText" class="small"></div></div><button id="resumeBtn" class="btn primary">Reprendre</button></div>';
    card.querySelector('#resumeBtn').onclick=resumeSession;
    stats.insertAdjacentElement('afterend',card);
  }
  ensureSingleFavoriteButton();
}

function currentQuestion(){try{return session?.[i]||null}catch{return null}}
function cleanMetaText(v){return String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function updateQuizMeta(){
  const q=currentQuestion(),meta=document.getElementById('meta');if(!q||!meta)return;
  const course=String(q.course||'').trim(),theme=String(window.IFSI_QCM_SUBTHEMES?.resolve?.(q)||q.theme||'').trim();
  const code=window.IFSI_COURSE_CLASSIFICATION?.courseCode?.({id:q.courseId,ue:q.ue})||q.ue;
  meta.textContent=!theme||cleanMetaText(theme)===cleanMetaText(course)||cleanMetaText(theme)==='general'?course:`${course} • ${theme}`;
  if(meta.replaceChildren){
    const tag=document.createElement('b'),title=document.createElement('strong'),sub=document.createElement('span');
    tag.className='qr-ue';tag.textContent=code||'';title.textContent=course;
    sub.className='qr-theme';sub.textContent=meta.textContent===course?'':theme;
    meta.replaceChildren(...(code?[tag]:[]),title,...(sub.textContent?[sub]:[]));
  }
}
function updateFavUI(){
  const favs=readFavs();
  const c=document.getElementById('favCount'); if(c)c.textContent=`(${favs.size})`;
  const b=document.getElementById('favStartBtn'); if(b)b.disabled=favs.size===0;
  const q=currentQuestion(),qb=document.getElementById('favQBtn');
  if(qb&&q){const on=favs.has(q.id);qb.classList.toggle('on',on);qb.textContent=on?'★ Favori':'☆ Favori'}
}
function toggleCurrentFavorite(){const q=currentQuestion();if(!q)return;const f=readFavs();f.has(q.id)?f.delete(q.id):f.add(q.id);writeFavs(f);updateFavUI()}
function startFavorites(){const f=readFavs();const a=Q.filter(q=>f.has(q.id));if(!a.length)return alert('Aucune question en favoris.');begin(a)}
window.startFavorites=startFavorites;

// Do not score a draft. Bind it to the exact question and choices across releases.
function trainingDraft(){
 const q=currentQuestion();
 if(!q||done||$('choices').oneDraft||$('choices').examMode)return null;
 const picks=Array.from(document.querySelectorAll('#choices input:checked'),el=>+el.value);
 return picks.length?{id:q.id,question:q.question,choices:q.choices,picks}:null;
}
globalThis.document?.addEventListener?.('change',event=>{
 if(!event.target.matches?.('#choices input')||done||$('choices').examMode||$('choices').oneDraft)return;
 const r=getResume();
 if(!r||r.mode==='exam'||r.mode==='one'||r.index!==i||r.ids?.[i]!==currentQuestion()?.id)return;
 setResume({...r,draft:trainingDraft(),savedAt:Date.now()});
});
function saveResume(nextIndex){
  if(!session?.length)return;
  const idx=Math.max(0,Math.min(nextIndex,session.length));
  if(idx>=session.length){setResume(null);refreshResumeUI();return}
  const draft=idx===i?trainingDraft():null;
  setResume({ids:session.map(q=>q.id),index:idx,...(draft?{draft}:{}),...($('choices').oneDraft?{mode:'one',oneDraft:idx===i?$('choices').oneDraft:null}:{}),results:[...res],savedAt:Date.now()});
  refreshResumeUI();
}
function refreshResumeUI(){
  const c=document.getElementById('resumeCard'),t=document.getElementById('resumeText');
  if(!c||!t)return;
  const r=getResume();
  if(!r||!Array.isArray(r.ids)||!r.ids.length||r.index>=r.ids.length){c.classList.add('hidden');return}
  const available=new Set(Q.map(q=>q.id));
  const valid=r.ids.filter(id=>available.has(id));
  if(!valid.length){c.classList.add('hidden');return}
  c.classList.remove('hidden');
  t.textContent=`Question ${Math.min(r.index+1,r.ids.length)} / ${r.ids.length}`;
}
function resumeSession(){
  const r=getResume();if(!r)return;
  const byId=new Map(Q.map(q=>[q.id,q]));
  const rebuilt=r.ids.map(id=>byId.get(id)).filter(Boolean);
  if(!rebuilt.length){refreshResumeUI();return alert('Série indisponible. Réessaie après le chargement des questions.')}
  session=rebuilt;
  i=Math.min(r.index||0,session.length-1);
  res=Array.isArray(r.results)?r.results.slice(0,i):[];
  done=false;
  show('quiz');
  $('choices').restoreOne=r.oneDraft;
  draw();
  const d=r.draft,q=session[i];
  if(d&&d.id===q.id&&q.question===d.question&&Array.isArray(d.picks)&&
     JSON.stringify(q.choices)===JSON.stringify(d.choices)){
    document.querySelectorAll('#choices input').forEach(el=>{el.checked=d.picks.includes(+el.value)});
  }
  saveResume(i);
  window.IFSI_V77?.qcmStart?.(session,{resume:true});
}
window.resumeSession=resumeSession;

const originalBegin=begin;
begin=function(a){(a||[]).forEach(polishQuestion);originalBegin(a);if(session?.length)saveResume(0);updateFavUI()};

const originalDraw=draw;
draw=function(){
  document.getElementById('quiz')?.classList.remove('qr-reviewed');
  document.getElementById('exp')?.replaceChildren();
  polishQuestion(currentQuestion());originalDraw();
  {
    document.querySelectorAll('#choices .choice span > b:first-child').forEach((el,j)=>{
      el.classList.remove('qcm-source-letter');
      el.textContent=String.fromCharCode(65+j)+'.';
    });
  }
  ensureSingleFavoriteButton();updateQuizMeta();updateFavUI()};

const originalNextQ=nextQ;
nextQ=function(){const last=i>=session.length-1;originalNextQ();if(last){setResume(null);refreshResumeUI()}else saveResume(i)};

validateQ=function(){
  if(done)return;
  const q=session[i];
  const sel=[...document.querySelectorAll('#choices input:checked')].map(x=>+x.value);
  const draft=$('choices').oneDraft;
  if(draft&&draft.values.includes(null))return;
  if(!draft&&!sel.length)return alert('Choisis au moins une réponse.');
  done=true;
  const ok=!draft?.values.includes('?')&&same(sel,q.answers);
  q.choices.forEach((_,j)=>{
    const e=$('c'+j);
    if(q.answers.includes(j))e.classList.add(sel.includes(j)?'good':'miss');
    else if(sel.includes(j))e.classList.add('bad');
    e.querySelector('input').disabled=true;
  });

  const x=st();
  x.errors=Array.isArray(x.errors)?x.errors:[];
  x.reviewStreaks=x.reviewStreaks||{};
  const wasReview=x.errors.includes(q.id)||Object.prototype.hasOwnProperty.call(x.reviewStreaks,q.id);
  let mastered=false,reviewMsg='';

  x.answered++;
  if(ok)x.correct++;
  if(ok&&wasReview){
    const streak=(x.reviewStreaks[q.id]||0)+1;
    if(streak>=2){
      x.errors=x.errors.filter(v=>v!==q.id);
      delete x.reviewStreaks[q.id];
      mastered=true;
      reviewMsg='✅ Notion maîtrisée : 2 bonnes réponses consécutives.';
    }else{
      x.reviewStreaks[q.id]=streak;
      if(!x.errors.includes(q.id))x.errors.push(q.id);
      reviewMsg='🧠 Encore 1 bonne réponse consécutive pour sortir cette question des erreurs.';
    }
  }else if(!ok){
    if(!x.errors.includes(q.id))x.errors.push(q.id);
    x.reviewStreaks[q.id]=0;
    reviewMsg='🧠 Cette question reste dans « Erreurs » jusqu’à 2 bonnes réponses consécutives.';
  }

  const k=(q.course||'')+' — '+q.theme;
  x.themes=x.themes||{};
  x.themes[k]??={answered:0,correct:0};
  x.themes[k].answered++;
  if(ok)x.themes[k].correct++;
  save(x);

  renderTrainingCorrection(q,sel,ok,reviewMsg);
  $('exp').classList.remove('hidden');
  $('valid').classList.add('hidden');
  $('next').classList.remove('hidden');
  res.push(ok);
  fill();
  saveResume(i+1);
  updateFavUI();
};

const originalFill=fill;
fill=function(){originalFill();updateFavUI();refreshResumeUI()};

function ready(){
  if(Array.isArray(Q))Q.forEach(polishQuestion);
  injectUI();
  ensureSingleFavoriteButton();
  updateQuizMeta();
  updateFavUI();
  refreshResumeUI();
  const u=document.getElementById('update');
  if(u&&Q.length)u.textContent='Application prête • favoris, erreurs intelligentes et reprise de série.';
  return Q.length>0;
}
addStyles();injectUI();
let tries=0;const timer=setInterval(()=>{tries++;if(ready()||tries>80)clearInterval(timer)},125);
window.addEventListener('storage',()=>{updateFavUI();refreshResumeUI()});
window.IFSI_QCM_WORDING={cleanQuestionPrompt,polishQuestion};
})();
