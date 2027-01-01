(()=>{
'use strict';
const VERSION='7.9';
const MODE_KEY='ifsiabc_v7_mode';
const modeStore=window.IFSI_PROGRESS_STORAGE||globalThis.localStorage;
const $79=id=>document.getElementById(id);
const norm79=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const qCourse79=q=>q?.course||q?.theme||'';
const themeOf=q=>window.IFSI_QCM_SUBTHEMES?.resolve?.(q)||(()=>{const t=String(q?.theme||'').trim(),c=String(q?.course||'').trim();return t&&(!c||norm79(t)!==norm79(c))?t:'Général'})();

function difficultyOf(q){
  if(['easy','medium','hard'].includes(q?.difficulty))return q.difficulty;
  const t=((q?.question||'')+' '+(q?.theme||'')+' '+(q?.course||'')).toLowerCase();let score=0;
  if((q?.answers||[]).length>=3)score+=2;else if((q?.answers||[]).length===2)score+=1;
  if(/sch[ée]ma|figure|caryotype|pcr|physiopath|m[ée]canisme|r[ée]gulation|association|associer|interpr|cascade|cons[ée]quence|diagnostic|g[ée]n[ée]tiq|gaz du sang|hom[ée]ostasie/.test(t))score+=2;
  if(/sauf|fausse|fausses|incorrect|ne .* pas|exception/.test(t))score+=1;
  if((q?.choices||[]).some(c=>String(c).length>95))score+=1;
  if(/d[ée]finition|correspond|d[ée]signe|quel est|quelle est/.test(t))score-=1;
  return score>=4?'hard':score>=2?'medium':'easy';
}
function questionsFor(course){return (Array.isArray(Q)?Q:[]).filter(q=>qCourse79(q)===course)}
function themesFor(course){const m=new Map();for(const q of questionsFor(course)){const t=themeOf(q);m.set(t,(m.get(t)||0)+1)}return [...m.entries()].sort((a,b)=>a[0].localeCompare(b[0],'fr'))}
function courseIdFor(course,qs){return qs.find(q=>q.courseId)?.courseId||window.IFSI_V741?.courseIdForLabel?.(course)||null}

function startCustom(course,opts){
  let pool=questionsFor(course);const themes=new Set(opts.themes||[]);if(themes.size)pool=pool.filter(q=>themes.has(themeOf(q)));if(opts.difficulty&&opts.difficulty!=='all')pool=pool.filter(q=>difficultyOf(q)===opts.difficulty);
  pool=window.IFSI_QCM_SERIES?.distinct(pool)??pool;
  if(!pool.length)return alert('Aucune question disponible avec ces filtres.');
  const count=opts.count===999?pool.length:Math.min(Number(opts.count)||10,pool.length);const picked=(typeof shuffle==='function'?shuffle([...pool]):[...pool].sort(()=>Math.random()-.5)).slice(0,count);
  const selectedMode=['exam','one'].includes(opts.mode)?opts.mode:'train';
  modeStore.setItem(MODE_KEY,selectedMode);
  const cid=courseIdFor(course,pool);window.IFSI_V77?.track?.('qcm_start',{resource_type:'qcm',resource_id:'v79_'+(opts.source||'custom'),course_id:cid,metadata:{themes:[...themes],difficulty:opts.difficulty||'all',count,mode:selectedMode}});
  if(typeof begin==='function')begin(picked);else alert('Le moteur QCM n’est pas encore prêt.');
}

function clearCourseCustomizer(){
  const box=$79('v74CourseDetail');if(!box)return false;
  box.querySelector('#v79Builder')?.remove();
  box.querySelector('#v79ThemesCard')?.remove();
  return true;
}
function injectIntoCourse(){return clearCourseCustomizer()}
function injectHomeShortcut(){
  $79('v79HomeShortcut')?.remove();
  return true;
}
// Compatibility cleanup runs only when explicitly requested.
window.IFSI_V79={version:VERSION,difficultyOf,themeOf,themesFor,startCustom,refresh:()=>{injectHomeShortcut();injectIntoCourse()}};
})();
