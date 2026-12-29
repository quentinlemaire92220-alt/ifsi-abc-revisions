import {readHistoricalAudioJson} from './historical-audio-fixture.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';

// Execute the production service worker loader, including compressed packs and overrides.
export async function runtimeDeck({practice=false,allCards=false,historical=false,loadResources=false}={}){
  const read=p=>historical&&['course-registry-v741.json','questions-5.json','vocabulaire-v1.json','vocals.json','sheets-1.json','sheets-2.json','sheets-3.json'].includes(p)?JSON.stringify(readHistoricalAudioJson(p)):fs.readFileSync(p,'utf8');
  const quiet={log(){},warn(){},error(){}};
  const sw=read('sw.js');
  const loader={Response,Blob,DecompressionStream,TextDecoder,Uint8Array,atob,console:quiet,
    fetch:async name=>new Response(read(String(name).replace(/^\.\//,''))),caches:{match:async()=>null}};
  vm.createContext(loader);vm.runInContext(sw.slice(0,sw.indexOf("self.addEventListener('install'")),loader);
  const extra=await vm.runInContext('loadExtras()',loader);
  const questions=[];
  for(let n=1;n<=5;n++){
    loader.base=JSON.parse(read(`questions-${n}.json`));
    const base=vm.runInContext('validQuestions(base.filter(keepQuestion).map(fixKnownContent))',loader);
    if(n===5){const seen=new Set(base.map(q=>q.id));for(const q of extra)if(!seen.has(q.id)){base.push(q);seen.add(q.id)}}
    if(practice){
      loader.documentRows=base;
      questions.push(...vm.runInContext('documentRows.map(q=>withPracticeVersion(q).practiceVersion)',loader));
    }else questions.push(...base);
  }
  const registry=JSON.parse(read('course-registry-v741.json'));
  let vocals=loadResources?JSON.parse(read('vocals.json')):[];
  if(loadResources&&!historical){
    const audio={window:{},crypto:webcrypto,TextEncoder,Uint8Array,console:quiet,fetch:async()=>({ok:true,json:async()=>JSON.parse(read('audio-series-v1.json'))})};
    vm.runInNewContext(read('audio-series-v1.js'),audio);await audio.window.IFSI_AUDIO_SERIES.ready;vocals=audio.window.IFSI_AUDIO_SERIES.applyVocals(vocals);
  }
  const window={addEventListener(){},IFSI_V73:{getVocals:()=>vocals},IFSI_V79:{themeOf:q=>q.theme,difficultyOf:q=>q.difficulty}};
  const context={window,Q:questions,S:loadResources?[1,2,3].flatMap(n=>JSON.parse(read(`sheets-${n}.json`))):[],I:[],registryFixture:registry,console:quiet,
    document:{getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[]},
    localStorage:{getItem:()=>null,setItem(){}},setInterval:()=>0,clearInterval(){},setTimeout:()=>0,clearTimeout(){},scrollTo(){},MutationObserver:class{observe(){}}};
  vm.createContext(context);
  let source=read('course-registry-v741.js').replace('let registry=null,','let registry=registryFixture,');
  source=source.replace('window.IFSI_V741={','buildCourseIndexes();attachIds();rebuildResourceIndex();window.IFSI_V741={');
  vm.runInContext(source,context);
  if(fs.existsSync('p3-vocabulary-flashcards.js'))vm.runInContext(read('p3-vocabulary-flashcards.js'),context);
  const vocab=read('v8355-vocabulary.js');
  const before=vocab.slice(0,vocab.indexOf('function ensure(){')).replace(/let data=\[\]/,'let data=vocabFixture');
  context.vocabFixture=JSON.parse(read('vocabulaire-v1.json')).entries;
  vm.runInContext(before+'window.IFSI_VOCAB={flashcards,countForCourse,forCourse};})();',context);
  vm.runInContext(read('qcm-subthemes-v1.js'),context);
  const themeSource=read('v79-themes.js');
  vm.runInContext(themeSource.slice(0,themeSource.indexOf('function difficultyOf'))+'window.IFSI_V79.themeOf=themeOf;})();',context);
  const engine=read('v8338-flashcards.js').replace('window.IFSI_V8338_FLASHCARDS={','window.flashcardTest={correctAnswers,atomicCards,contextualizeFront,revisionFront};window.IFSI_V8338_FLASHCARDS={');
  vm.runInContext(allCards?engine.replace('selectCards(candidates,40)','selectCards(candidates,Number.MAX_SAFE_INTEGER)'):engine,context);
  window.IFSI_V8338_FLASHCARDS.rebuild();
  return {deck:window.IFSI_V8338_FLASHCARDS.getDeck(),questions,registry,window,cardsForQuestion:q=>window.flashcardTest.atomicCards(q),answersForQuestion:q=>window.flashcardTest.correctAnswers(q),frontForQuestion:q=>window.flashcardTest.revisionFront(q.id,window.flashcardTest.contextualizeFront(window.flashcardTest.atomicCards(q)[0].front,q))};
}
