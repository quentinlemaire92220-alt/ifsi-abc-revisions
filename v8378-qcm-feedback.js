/* IFSI ABC - Feedback personnalisé QCM, complément du corrigé officiel. */
(function(){
'use strict';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
// Les choix conservent leurs indices source. Les lettres suivent l’ordre affiché.
const balancedCourses=new Set([
 'histoire_profession_infirmiere',
 'niveaux_organisation','systeme_digestif','systeme_reproducteur',
 'diarrhees_infectieuses',
 'systeme_endocrinien',
 'infections_neuro_meningees','pharmacologie',
 'diagnostic_virologie','grands_brules','systeme_nerveux','virus',
 'diagnostic_bacteriologie','infections_urinaires','ist_hors_vih',
 'traumatologie',
 'appareil_locomoteur','biomolecules','cellules_tissus','chirurgie_orthopedique','droits_patients','epistemologie_savoirs','ethique_infirmiere','genetique','infections_pulmonaires_bacteriennes','infections_respiratoires_virales','pathologies_microcristallines_osteoporose','plaies_pansements','prevention_ias_asepsie','pssm','psychologie_sociale','responsabilite_exercice_professionnel','stomatotherapie','systeme_cardiovasculaire','systeme_immunitaire','systeme_urinaire',
 'homeostasie','introduction_droit','gestion_stress_professionnel',
 'douleur','calculs_doses_mathematiques',
 'sante_mondiale_sante_france','psychometrie','vih_b13_20261027',
 'd1_relation_soignant_soigne_ecoute_active','d1_bientraitance','parametres_vitaux','psychologie_sante',
 'theorie_gestion_symptomes_td','parasites_champignons','physiopathologie_infections',
 'arthrose','rhumatismes_inflammatoires','fievre_retour_voyage_paludisme'
]);
const catalogues=new WeakMap();
function rank(text){
 let hash=2166136261;
 for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
 hash=Math.imul(hash^(hash>>>16),0x85ebca6b);
 return (hash^(hash>>>13))>>>0;
}
function dependsOnOrder(q){
 const reference=/(?:[Pp]roposition|[Rr]éponse|[Oo]ption|[Cc]hoix|[Ii]tem)s?\s+(?:[«"]\s*)?[A-E]\b|\b[A-E]\s*(?:et|ou|,|\+)\s*[A-E]\b|ci[- ](?:dessus|dessous)|(?:propositions?|réponses?|options?) précédentes?|(?:première|deuxième|dernière) (?:proposition|option|réponse)|^[A-E][.):]\s/;
 return [q.question,...q.choices].some(text=>reference.test(text));
}
function planCourse(questions){
 const groups=new Map(),orders=new Map();
 for(const q of questions){
  const n=q.choices?.length,k=q.answers?.length;
  if(!q.id||!Array.isArray(q.choices)||!Array.isArray(q.answers)||!(n>=2&&n<=5&&k>0&&k<n))continue;
  const key=n+':'+k;
  if(!groups.has(key))groups.set(key,{n,k,rows:[],slots:Array(n).fill(0),counts:new Map()});
  const group=groups.get(key);
  if(q.vocabularyTermId||dependsOnOrder(q)){
   const mask=q.answers.reduce((bits,i)=>bits|(1<<i),0);
   group.counts.set(mask,(group.counts.get(mask)||0)+1);
   for(const i of q.answers)group.slots[i]++;
  }else group.rows.push(q);
 }
 for(const {n,k,rows,slots,counts} of groups.values()){
  const indices=Array.from({length:n},(_,i)=>i), combinations=[];
  for(let mask=1;mask<(1<<n);mask++){
   const positions=indices.filter(i=>mask&(1<<i));
   if(positions.length===k)combinations.push({mask,positions});
  }
  rows.sort((a,b)=>rank(a.id)-rank(b.id)||a.id.localeCompare(b.id));
  for(const q of rows){
   // Répartir chaque combinaison, puis départager par les positions les moins utilisées.
   let best,lowest=Infinity,least=Infinity,tie=Infinity;
   for(const candidate of combinations){
    const count=counts.get(candidate.mask)||0;
    const occupied=candidate.positions.reduce((total,i)=>total+slots[i],0);
    const randomRank=rank(q.id+':'+candidate.mask);
    if(count<lowest||count===lowest&&(occupied<least||occupied===least&&randomRank<tie)){
     best=candidate;lowest=count;least=occupied;tie=randomRank;
    }
   }
   counts.set(best.mask,lowest+1);
   for(const i of best.positions)slots[i]++;
   const shuffled=indices.slice().sort((a,b)=>rank(q.id+'#'+a)-rank(q.id+'#'+b)||a-b);
   const correct=shuffled.filter(i=>q.answers.includes(i)),other=shuffled.filter(i=>!q.answers.includes(i));
   orders.set(q.id,indices.map(i=>best.mask&(1<<i)?correct.shift():other.shift()));
  }
 }
 return orders;
}
function choiceOrder(q,catalogue){
 if((!balancedCourses.has(q?.courseId)&&!q?.fiveChoicesRevision)||q.vocabularyTermId||!Array.isArray(catalogue))return null;
 if(!catalogues.has(catalogue))catalogues.set(catalogue,new Map());
 const courses=catalogues.get(catalogue);
 if(!courses.has(q.courseId))courses.set(q.courseId,planCourse(catalogue.filter(row=>row.courseId===q.courseId&&(balancedCourses.has(q.courseId)||row.fiveChoicesRevision))));
 return courses.get(q.courseId).get(q.id)||null;
}
function reviewChoices(q,indices,catalogue,displayed=false){
 const order=choiceOrder(q,catalogue);if(!order)return null;
 return (indices||[]).map(i=>'ABCDE'[displayed?order.indexOf(i):i]+'. '+q.choices[i]).join(' · ')||'Aucune';
}
function list(q,selected){
 if(!q||!Array.isArray(q.choices)||!Array.isArray(q.answers)||!Array.isArray(selected))return [];
 var chosen=new Set(selected.filter(Number.isInteger)),expected=new Set(q.answers),rows=[];
 if(chosen.size===expected.size&&Array.from(chosen).every(function(i){return expected.has(i);}))return [];
 q.choices.forEach(function(choice,i){
  if(chosen.has(i)&&!expected.has(i)){
   var personal=q.choiceFeedback&&q.choiceFeedback[i],reason='';
   if(typeof personal==='string')reason=personal;
   else if(personal&&typeof personal.incorrect==='string')reason=personal.incorrect;
   else if(/\breins?\b/i.test(String(q.question))&&/\bdigestif\b/i.test(String(choice)))reason='Les reins appartiennent au système urinaire : ils filtrent le sang et participent à la production de l’urine, pas à la digestion.';
   else reason='Cette proposition n’est pas retenue par le corrigé pour cette question. Confronte ce choix à la justification pédagogique ci-dessus.';
   rows.push({kind:'incorrect',index:i,choice:String(choice),message:'Tu as sélectionné « '+String(choice)+' ». '+reason});
  }else if(!chosen.has(i)&&expected.has(i)){
   var missing=q.choiceFeedback&&q.choiceFeedback[i],detail=missing&&typeof missing==='object'&&typeof missing.missed==='string'?missing.missed:'Cette proposition fait partie des réponses attendues. Relis la justification pour comprendre son rôle.';
   rows.push({kind:'missed',index:i,choice:String(choice),message:'Tu as oublié « '+String(choice)+' ». '+detail});
  }
 });
 return rows;
}
function calculationReasons(q){
 if(q.courseId!=='calculs_doses_mathematiques'||q.answers.length!==1)return null;
 const matches=q.choices.map(c=>c.trim().match(/^(\d[\d \u00a0\u202f]*(?:[.,]\d+)?)\s*([a-zA-Zµ%/]+)$/));
 if(matches.some(m=>!m||m[2]!==matches[0][2]))return null;
 const values=matches.map(m=>Number(m[1].replace(/\s/g,'').replace(',','.')));
 if(new Set(values).size!==values.length||values.some(v=>!Number.isFinite(v)||v<=0))return null;
 const ref=q.answers[0],target=values[ref];
 return values.map((v,i)=>{
  if(i===ref)return q.explanation;
  const ratio=Math.max(v,target)/Math.min(v,target);
  const direction=v>target?'surestime':'sous-estime';
  if(Number.isInteger(ratio))return 'Ce résultat '+direction+' la valeur attendue d’un facteur '+ratio+'. Le calcul donne '+q.choices[ref]+'.';
  const delta=Math.abs(v-target);
  if(delta<0.000001)return null;
  return 'Ce résultat '+direction+' la valeur attendue de '+Number(delta.toPrecision(10)).toLocaleString('fr-FR',{maximumFractionDigits:10})+' '+matches[i][2]+'. Le calcul donne '+q.choices[ref]+'.';
 });
}
function reasons(q){
 const full=xs=>Array.isArray(xs)&&xs.length===q.choices.length&&xs.every(x=>typeof x==='string'&&x.trim());
 if(full(q.rationales)){
  const distinct=new Set(q.rationales.map(s=>s.replace(/^(Vrai|Faux)[. :]+/i,'').trim()));
  if(distinct.size>1)return q.rationales;
 }
 if(q.choiceFeedback){
  const detail=q.choices.map((_,i)=>{
   const item=q.choiceFeedback[i];
   return typeof item==='string'?item:item?.[q.answers.includes(i)?'missed':'incorrect'];
  });
  if(full(detail))return detail;
 }
 const simple=[...String(q.explanation||'').matchAll(/(?:^|\s)([A-E])\s*:\s+/g)];
 if(simple.length===5&&simple[0].index===0&&simple.every((m,i)=>m[1]==='ABCDE'[i])){
  const detail=simple.map((m,i)=>q.explanation.slice(m.index+m[0].length,simple[i+1]?.index).trim());
  if(full(detail))return detail;
 }
 const marked=[...String(q.explanation||'').matchAll(/(?:^|\s)([A-E])\s*[-–—.)]\s*(Vrai|Faux)\s*[. :–—-]+/gi)];
 if(marked.length===5&&marked.every((m,i)=>m[1]==='ABCDE'[i]&&(/^vrai$/i.test(m[2])===q.answers.includes(i)))){
  const detail=marked.map((m,i)=>q.explanation.slice(m.index+m[0].length,marked[i+1]?.index).trim());
  if(full(detail))return detail;
 }
 const math=calculationReasons(q);
 return full(math)?math:null;
}
function summary(q){
 const why=reasons(q),text=q.explanation||'';
 if(!why)return text;
 if(q.vocabularyTermId||why.includes(text))return '';
 if(/^A\s*:\s/.test(text)&&text.includes(why[4]))return '';
 if(!why.every(s=>text.includes(s)))return text;
 const start=text.indexOf(why[0]);
 return text.slice(0,start).replace(/\bA\s*[-–—.)]\s*Vrai\s*[. :–—-]*$|\bA\s*[-–—.)]\s*Faux\s*[. :–—-]*$/i,'').trim();
}
const meanings={
 "DHDNN": "dermo-hypodermite non nécrosante",
 "DHD": "dermo-hypodermite",
 "AINS": "anti-inflammatoires non stéroïdiens",
 "VIH": "virus de l’immunodéficience humaine",
 "SIDA": "syndrome d’immunodéficience acquise",
 "ADN": "acide désoxyribonucléique",
 "ARN": "acide ribonucléique",
 "ARNm": "ARN messager",
 "TD": "travaux dirigés",
 "PCR": "réaction de polymérisation en chaîne",
 "RT-PCR": "PCR après transcription inverse",
 "QCM": "questionnaire à choix multiples",
 "IST": "infection sexuellement transmissible",
 "IDE": "infirmier diplômé d’État",
 "SHA": "solution hydroalcoolique",
 "PTH": "prothèse totale de hanche",
 "PTG": "prothèse totale de genou",
 "FHA": "friction hydroalcoolique",
 "BMR": "bactérie multirésistante aux antibiotiques",
 "UE": "unité d’enseignement",
 "PVVIH": "personne vivant avec le VIH",
 "HPV": "papillomavirus humain",
 "LCS": "liquide cérébrospinal",
 "LCR": "liquide céphalorachidien",
 "ATP": "adénosine triphosphate",
 "OMS": "Organisation mondiale de la santé",
 "TGS": "théorie de gestion des symptômes",
 "IV": "voie intraveineuse",
 "AES": "accident d’exposition au sang",
 "CPS": "compétences psychosociales",
 "ADH": "hormone antidiurétique",
 "ODD": "objectifs de développement durable",
 "GH": "hormone de croissance",
 "TSH": "thyréostimuline",
 "FSH": "hormone folliculostimulante",
 "LH": "hormone lutéinisante",
 "ECBU": "examen cytobactériologique des urines",
 "LMD": "licence, master, doctorat",
 "CNU": "Conseil national des universités",
 "LT8": "lymphocyte T CD8",
 "LT4": "lymphocyte T CD4",
 "PL": "ponction lombaire",
 "ACTH": "hormone corticotrope",
 "HAS": "Haute Autorité de santé",
 "IAS": "infection associée aux soins",
 "EHPAD": "établissement d’hébergement pour personnes âgées dépendantes",
 "CRP": "protéine C-réactive",
 "VZV": "virus varicelle-zona",
 "VRS": "virus respiratoire syncytial",
 "SCB": "surface corporelle brûlée",
 "CMV": "cytomégalovirus",
 "VHC": "virus de l’hépatite C",
 "VHA": "virus de l’hépatite A",
 "VHB": "virus de l’hépatite B",
 "VHE": "virus de l’hépatite E",
 "VVP": "voie veineuse périphérique",
 "EPI": "équipement de protection individuelle",
 "RMM": "rapport de mortalité maternelle",
 "AVC": "accident vasculaire cérébral",
 "HSV": "virus de l’herpès simplex",
 "PA": "pression artérielle",
 "SNP": "système nerveux périphérique",
 "DD": "détergent-désinfectant",
 "LB": "lymphocyte B",
 "VC": "volume courant",
 "OPCT": "objet piquant, coupant ou tranchant",
 "DM": "dispositif médical",
 "CHU": "centre hospitalier universitaire",
 "ARS": "agence régionale de santé",
 "EVA": "échelle visuelle analogique",
 "DN4": "douleur neuropathique en quatre questions",
 "DSM": "manuel diagnostique et statistique des troubles mentaux",
 "MTP1": "première articulation métatarso-phalangienne",
 "BK": "bacille de Koch",
 "UMP": "unité mobile de protection",
 "QPC": "question prioritaire de constitutionnalité",
 "VRE": "volume de réserve expiratoire",
 "TPE": "traitement post-exposition",
 "BLSE": "bêta-lactamase à spectre étendu",
 "LFSS": "loi de financement de la Sécurité sociale",
 "PCA": "analgésie contrôlée par le patient",
 "TILT": "temps, intensité, localisation, type",
 "RCP": "résumé des caractéristiques du produit",
 "PAS": "pression artérielle systolique",
 "IRM": "imagerie par résonance magnétique",
 "IPS": "index de pression systolique",
 "HDL": "lipoprotéine de haute densité",
 "EBV": "virus d’Epstein-Barr",
 "CPA": "cellule présentatrice d’antigène",
 "DE": "diplôme d’État",
 "IPA": "infirmier en pratique avancée",
 "BABP": "brachio-antébrachio-palmaire",
 "DCI": "dénomination commune internationale",
 "VRI": "volume de réserve inspiratoire",
 "VR": "volume résiduel",
 "FR": "fréquence respiratoire",
 "AERER": "approcher et évaluer, écouter, réconforter, encourager, renseigner",
 "ARV": "antirétroviral",
 "DASRI": "déchets d’activités de soins à risques infectieux",
 "DASRIA": "déchets d’activités de soins à risques infectieux et assimilés",
 "EPC": "entérobactérie productrice de carbapénémase",
 "SARM": "Staphylococcus aureus résistant à la méticilline",
 "TRH": "hormone de libération de la thyréostimuline",
 "TCC": "thérapie cognitivo-comportementale",
 "MMSE": "Mini-Mental State Examination, test d’évaluation cognitive",
 "BU": "bandelette urinaire",
 "SNC": "système nerveux central",
 "PAD": "pression artérielle diastolique",
 "HSH": "hommes ayant des rapports sexuels avec des hommes",
 "LDL": "lipoprotéine de basse densité",
 "CTB": "centre de traitement des brûlés",
 "TCP": "tubule contourné proximal",
 "TCD": "tubule contourné distal",
 "AS": "aide-soignant",
 "PSSM": "premiers secours en santé mentale",
 "SAMU": "service d’aide médicale urgente",
 "RPS": "risques psychosociaux",
 "TSPT": "trouble de stress post-traumatique",
 "PEP": "prophylaxie post-exposition",
 "OMD": "objectifs du Millénaire pour le développement",
 "HTA": "hypertension artérielle",
 "CPTS": "communauté professionnelle territoriale de santé",
 "DGS": "direction générale de la santé",
 "CPAM": "caisse primaire d’assurance maladie",
 "ANSM": "Agence nationale de sécurité du médicament et des produits de santé",
 "EVS": "échelle verbale simple",
 "LI": "libération immédiate",
 "LP": "libération prolongée",
 "MEOPA": "mélange équimolaire d’oxygène et de protoxyde d’azote",
 "ISO": "infection du site opératoire",
 "KTC": "cathéter veineux central",
 "NFS": "numération formule sanguine",
 "AOMI": "artériopathie oblitérante des membres inférieurs",
 "MCP": "articulation métacarpo-phalangienne",
 "DMO": "densité minérale osseuse",
 "PDP": "prélèvement distal protégé",
 "CSP": "Code de la santé publique",
 "MICI": "maladies inflammatoires chroniques de l’intestin",
 "RGPD": "règlement général sur la protection des données",
 "RU": "représentant des usagers",
 "CDU": "commission des usagers",
 "CO2": "dioxyde de carbone",
 "CO₂": "dioxyde de carbone",
 "LBA": "lavage bronchoalvéolaire",
 "NK": "lymphocyte Natural Killer",
 "OCU": "objectif central et unificateur",
 "DMA": "déchets ménagers et assimilés",
 "ORL": "oto-rhino-laryngologie",
 "PNN": "polynucléaires neutrophiles",
 "CV": "capacité vitale",
 "CRF": "capacité résiduelle fonctionnelle",
 "CPT": "capacité pulmonaire totale",
 "VD": "volume de l’espace mort",
 "TDR": "test de diagnostic rapide",
 "TROD": "test rapide d’orientation diagnostique",
 "PMA": "procréation médicalement assistée",
 "ERG": "entérocoque résistant aux glycopeptides",
 "TIAC": "toxi-infection alimentaire collective",
 "IMC": "indice de masse corporelle",
 "PIB": "produit intérieur brut",
 "ESPIC": "établissement de santé privé d’intérêt collectif",
 "MCO": "médecine, chirurgie, obstétrique",
 "SSR": "soins de suite et de réadaptation",
 "USLD": "unité de soins de longue durée",
 "HAD": "hospitalisation à domicile",
 "ESP": "équipe de soins primaires",
 "MSP": "maison de santé pluriprofessionnelle",
 "DMP": "dossier médical partagé",
 "DSS": "direction de la Sécurité sociale",
 "DGOS": "direction générale de l’offre de soins",
 "DGCS": "direction générale de la cohésion sociale",
 "DREES": "direction de la recherche, des études, de l’évaluation et des statistiques",
 "IGAS": "Inspection générale des affaires sociales",
 "ONDAM": "objectif national de dépenses d’assurance maladie",
 "CNAM": "Caisse nationale de l’Assurance Maladie",
 "EFS": "Établissement français du sang",
 "EMA": "Agence européenne des médicaments",
 "CVP": "cathéter veineux périphérique",
 "PICC": "cathéter central inséré par voie périphérique",
 "ROR": "rougeole, oreillons, rubéole",
 "CIM": "classification internationale des maladies",
 "TDAH": "trouble du déficit de l’attention avec ou sans hyperactivité",
 "TA": "tension artérielle",
 "ECG": "électrocardiogramme",
 "PAM": "pression artérielle moyenne",
 "SRAA": "système rénine-angiotensine-aldostérone",
 "IDR": "intradermoréaction",
 "ITL": "infection tuberculeuse latente",
 "MIDAS": "métabolique, infection, décharge, artériopathie, soins locaux",
 "CADA": "Commission d’accès aux documents administratifs",
 "CDSP": "commission départementale des soins psychiatriques",
 "ASAT": "aspartate aminotransférase",
 "ALAT": "alanine aminotransférase",
 "PRL": "prolactine",
 "EPS": "examen parasitologique des selles",
 "EOH": "équipe opérationnelle d’hygiène",
 "IOT": "intubation orotrachéale",
 "ONU": "Organisation des Nations unies",
 "JLD": "juge des libertés et de la détention",
 "LIC": "liquide intracellulaire",
 "LEC": "liquide extracellulaire",
 "LT": "lymphocyte T",
 "SNA": "système nerveux autonome",
 "UV": "ultraviolets",
 "LED": "lupus érythémateux disséminé",
 "ADME": "absorption, distribution, métabolisme, élimination",
 "AMM": "autorisation de mise sur le marché",
 "SA": "semaines d’aménorrhée",
 "AP": "auxiliaire de puériculture",
 "DFP": "déficit fonctionnel permanent",
 "ONIAM": "Office national d’indemnisation des accidents médicaux",
 "PrEP": "prophylaxie pré-exposition",
 "SpO2": "saturation pulsée en oxygène",
 "SpO₂": "saturation pulsée en oxygène",
 "AEG": "altération de l’état général",
 "CTC": "corticoïdes",
 "qSOFA": "quick Sequential Organ Failure Assessment, score clinique rapide"
};
function glossary(q,after=false){
 if(!q||!Array.isArray(q.choices))return [];
 if(!after&&(q.vocabularyTermId||/sigle|abréviat|acronyme|signifi|veut dire|désigne|définition|défini[rt]|correspond|association|mémo|initiales?|quel terme|qu.est.ce|développe|que veut|quel est le sens|traduire|lettres? |appellation|intitulé/i.test(q.question)))return [];
 const source=after?[q.question,...q.choices,q.explanation,...(q.rationales||[])].join(' '):q.question;
 const entries=[],course=q.courseId;
 for(const m of new Set(String(source).match(/(?<![\p{L}\p{N}])(?:RT-PCR|PrEP|ARNm|SpO[₂2]|CO₂|qSOFA|[A-Z]{2,}\d*)(?![\p{L}\p{N}])/gu)||[])){
  let meaning=meanings[m];
  if(m==='UE'&&course==='introduction_droit')meaning='Union européenne';
  if(m==='RCP'&&course==='responsabilite_exercice_professionnel')meaning='responsabilité civile professionnelle';
  if(m==='DE'&&course!=='histoire_profession_infirmiere')continue;
  if(m==='PTH'&&course!=='chirurgie_orthopedique')meaning=['systeme_endocrinien','homeostasie','pathologies_microcristallines_osteoporose'].includes(course)?'parathormone':null;
  if(m==='CCI')meaning=course==='prevention_ias_asepsie'?'chambre à cathéter implantable':course==='responsabilite_exercice_professionnel'?'commission de conciliation et d’indemnisation':null;
  if(m==='AES'&&course==='responsabilite_exercice_professionnel')meaning='accompagnant éducatif et social';
  if(m==='PR'&&course==='rhumatismes_inflammatoires')meaning='polyarthrite rhumatoïde';
  if(m==='CV'&&course!=='systeme_respiratoire')meaning=course.startsWith('vih_')?'charge virale':null;
  if(m==='IV'&&!['pharmacologie','douleur','fievre_retour_voyage_paludisme','calculs_doses_mathematiques'].includes(course))continue;
  if(!meaning||source.includes('('+m+')')&&source.toLowerCase().includes(meaning.toLowerCase())&&!after)continue;
  if(!after&&q.choices.some(c=>c.toLowerCase().includes(meaning.toLowerCase())))continue;
  entries.push([m,meaning]);
 }
 return entries;
}
function glossaryHtml(q,after){
 const pairs=glossary(q,after);
 if(!pairs.length)return '';
 const body=pairs.map(([k,v])=>'<b>'+esc(k)+'</b> · '+esc(v)).join('<br>');
 return after?'<details class="qcm-terms"><summary>Sigles de la question</summary>'+body+'</details>':'<div class="qcm-terms">'+body+'</div>';
}
function showTerms(host,q,exam){
 if(!host)return;
 host.innerHTML=exam?'':glossaryHtml(q,false);
 host.hidden=!host.innerHTML;
}

function reference(q){
 const link=window.IFSI_V741?.getRegistry?.()?.courses?.find(c=>c.id===q.courseId)?.officialSupportUrl;
 const ref=q.reviewSource|| (q.reviewSlides?'Diapositives '+q.reviewSlides:'');
 return (ref?'<p class="qr-reference">Repère de la question · '+esc(ref)+'</p>':'')+
  (/^https:\/\/(drive|docs)\.google\.com\//.test(link)?'<a target="_blank" rel="noopener noreferrer" href="'+esc(link)+'">Consulter le support du cours ↗</a>':'');
}
function html(q,selected,catalogue){
 if(!q||!Array.isArray(q.choices)||!Array.isArray(q.answers)||!Array.isArray(selected))return '';
 const why=reasons(q);
 const order=choiceOrder(q,catalogue)||q.choices.map((_,j)=>j);
 const rows=order.map((i,k)=>{
  const choice=q.choices[i];
  const expected=q.answers.includes(i),picked=selected.includes(i);
  const kind=expected?(picked?'correct':'missed'):(picked?'incorrect':'excluded');
  const label=expected?(picked?'Bien cochée':'À cocher • oubliée'):(picked?'Cochée à tort':'Écartée à juste titre');
  return '<li class="'+kind+'"><strong>'+String.fromCharCode(65+k)+' · '+label+'</strong><div>'+esc(choice)+'</div>'+
    (why?'<p>'+esc(why[i])+'</p>':'')+'</li>';
 });
 return '<div class="ifsi-qcm-personalized"><b>'+(why?'Pourquoi chaque choix ?':'Détail de ta réponse')+'</b><ul>'+rows.join('')+'</ul>'+reference(q)+glossaryHtml(q,true)+'</div>';
}
function append(host,q,selected){
 if(host)host.insertAdjacentHTML('beforeend',html(q,selected));
}
// Display order is independent of the stored source indices, including on retries.
function training(host,q,selected,reviewMsg,source){
 const quiz=document.getElementById('quiz');
 const options=document.querySelectorAll('#choices input');
 const order=Array.from(options,el=>Number(el.value));
 if(!quiz||order.length!==q.choices.length||new Set(order).size!==order.length||
    order.some(j=>!Number.isInteger(j)||j<0||j>=order.length))return false;
 const why=reasons(q),overview=summary(q);
 const letter=i=>String.fromCharCode(65+i);
 const letters=order.map((j,i)=>q.answers.includes(j)?letter(i):null).filter(Boolean).join(', ');
 const explanationId='qcm-correction-rows';
 function view(picks,retry=false){
  const doubts=retry?[]:document.getElementById('choices').oneDraft?.values||[];
  const success=!doubts.includes('?')&&order.every(j=>q.answers.includes(j)===picks.includes(j));
  const rows=order.map((j,i)=>{
   const right=q.answers.includes(j),chosen=picks.includes(j);
   const unsure=doubts[j]==='?';
   const state=right?(chosen?'correct':'missed'):(chosen?'incorrect':'excluded');
   const open=unsure||chosen!==right;
   const verdict=unsure?'Doute · '+(right?'Vrai':'Faux'):right?(chosen?'✓ Bien cochée':'À cocher'):(chosen?'✕ À écarter':'Écartée');
   return '<li class="'+state+'"><b class="qr-letter">'+letter(i)+'</b><div>'+esc(q.choices[j])+
    (why?'<p id="reason-'+i+'" '+(open?'':'hidden')+'>'+esc(why[j])+'</p>':'')+'</div><strong>'+
     (why?'<button class="qr-detail" aria-controls="reason-'+i+'" aria-expanded="'+open+'">'+verdict+'</button>':verdict)+'</strong></li>';
  }).join('');
  const headline=success?'✓ Bonne réponse':'À revoir';
  host.innerHTML='<div class="qr-status '+(success?'right':'wrong')+'" role="status"><b>'+
   (retry?'Essai sans score · ':'')+headline+' · '+letters+'</b>'+
   (why?'<button type="button" class="qr-toggle" aria-controls="'+explanationId+'" aria-expanded="false">Tout expliquer</button>':'')+'</div>'+
   '<div class="ifsi-qcm-personalized"><ul id="'+explanationId+'">'+rows+'</ul></div>'+
   (overview||reference(q)?'<details class="qr-recap" '+(!why?'open':'')+'><summary>À retenir'+(reference(q)?' et source':'')+'</summary>'+
    (overview?'<p class="qcm-explanation">'+esc(overview)+'</p>':'')+
    reference(q)+'</details>':'')+
   glossaryHtml(q,true)+'<div class="qr-foot"><div class="qr-note">'+(reviewMsg?'<div class="mastery-note">'+esc(reviewMsg)+'</div>':'')+
   '</div><button type="button" class="qr-retry">Réessayer</button></div>';
  if(why){
   const toggle=host.querySelector('.qr-toggle');
   const buttons=[...host.querySelectorAll('.qr-detail')];
   function refresh(){
    const all=buttons.every(b=>b.getAttribute('aria-expanded')==='true');
    toggle.setAttribute('aria-expanded',String(all));
    toggle.textContent=all?'Tout masquer':'Tout expliquer';
   }
   function reveal(b,show){
    b.setAttribute('aria-expanded',String(show));
    b.closest('li').querySelector('p').hidden=!show;
   }
   buttons.forEach(b=>b.onclick=()=>{reveal(b,b.getAttribute('aria-expanded')!=='true');refresh()});
   toggle.onclick=()=>{
    buttons.forEach(b=>reveal(b,toggle.getAttribute('aria-expanded')!=='true'));
    refresh();
   };
   refresh();
  }
  host.querySelector('.qr-retry').onclick=()=>{
   const note=host.querySelector('#v75ReviewNote');
   const multiple=q.answers.length>1;
   host.innerHTML='<p class="qr-info">Nouvel essai sans modifier ton score ni la prochaine révision.</p>'+
    order.map((j,i)=>'<label class="choice"><input name="qr-second" type="'+(multiple?'checkbox':'radio')+'" value="'+j+'"><span><b>'+letter(i)+'.</b> '+esc(q.choices[j])+'</span></label>').join('')+
    '<div class="qr-foot"><button type="button" class="qr-cancel">Revoir le corrigé</button><button type="button" class="btn primary qr-check" disabled>Vérifier</button></div>';
   const check=host.querySelector('.qr-check');
   const answers=()=>Array.from(host.querySelectorAll('input:checked'),el=>Number(el.value));
   const finish=next=>{
    view(next||picks,!!next||retry);
    if(note)host.querySelector('.qr-note').prepend(note);
    host.querySelector('.qr-status').scrollIntoView({block:'nearest'});
   };
   host.querySelectorAll('input').forEach(el=>el.onchange=()=>{check.disabled=!answers().length});
   check.onclick=()=>finish(answers());
   host.querySelector('.qr-cancel').onclick=()=>finish(null);
   host.querySelector('input').focus();
  };
 }
 view(selected);
 quiz.classList.add('qr-reviewed');
 return true;
}

function css(){
 if(document.getElementById('ifsi-qcm-personalized-style'))return;
 var style=document.createElement('style');style.id='ifsi-qcm-personalized-style';
 style.textContent='.qcm-terms{font-size:.92rem;line-height:1.55;margin:.6rem 0 1rem;color:var(--ink);font-weight:400;overflow-wrap:anywhere}.qcm-terms summary{cursor:pointer;font-weight:650;margin-bottom:.3rem}#choices input:enabled + span > .qcm-source-letter{display:none}.ifsi-qcm-personalized{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);line-height:1.5}.ifsi-qcm-personalized ul{list-style:none;padding:0;overflow-wrap:anywhere;margin:8px 0 0}.ifsi-qcm-personalized li{margin:12px 0;padding-left:12px;border-left:3px solid var(--line)}.ifsi-qcm-personalized .incorrect,.ifsi-qcm-personalized .missed{border-color:#dc704d}.ifsi-qcm-personalized .correct{border-color:#24966b}.ifsi-qcm-personalized p{margin:4px 0;font-size:.95em}.ifsi-qcm-personalized .missed::marker{color:#187a3c}';
 style.textContent+=`#quiz{--qr-green:#106449;--qr-red:#983923;--qr-mute:#565163;--qr-accent:#6541b6}
body.v72-dark #quiz{--qr-green:#83e5c4;--qr-red:#ffc2ac;--qr-mute:#c8c3d6;--qr-accent:#ccbbff}
#quiz .card>.row:first-child{gap:8px;flex-wrap:wrap;margin-bottom:12px}
#quiz #meta{flex:1 1 36%;font-size:14px;overflow-wrap:anywhere}
#quiz #pos{white-space:nowrap}
#quiz .bar{height:6px;border-radius:20px;overflow:hidden}
#quiz #prog{background:linear-gradient(90deg,#23ada9,#9267ec)}
#quiz #qtext{font-size:clamp(20px,2.4vw,25px);line-height:1.32;margin:14px 0 18px;font-weight:750}
#quiz .choice{padding:13px 15px;border-radius:13px;overflow-wrap:anywhere;line-height:1.45}
#quiz .choice:has(input:checked){border-color:var(--qr-accent);background:color-mix(in srgb,#9065e5 12%,var(--card))}
#quiz .choice:focus-within{outline:2px solid var(--qr-accent)}
#quiz .choice input{accent-color:#7951db}
#quiz .v75-confidence-title{color:var(--qr-mute)}
#quiz .qr-detail{color:inherit;font:inherit;background:none;border:none;padding:4px;cursor:pointer}
#quiz .qr-detail:after{content:' ＋'}
#quiz .qr-detail[aria-expanded=true]:after{content:' −'}
#quiz #exp p[hidden],#quiz.qr-one :is(#choices,#expected,#v75Confidence),#quiz.qr-exam :is(#v72QuestionMeta,#v75Confidence),#quiz.qr-reviewed #qrOne{display:none!important}
#quiz .qrSteps,#examMap{position:relative;display:flex;gap:5px;margin:12px 0;overflow:auto}
#quiz .qrSteps button,#examTools button{border:1px solid var(--line);border-radius:11px;background:var(--card);color:var(--ink);font-weight:bold;cursor:pointer;padding:5px;min-height:44px;min-width:40px}
#quiz .qrSteps button{flex:1}
#quiz #examFlag{padding:8px 14px}
#quiz :is(.qrSteps,#examTools) button:is([aria-current=step],[aria-pressed=true]){background:#6543bf;color:white}
#quiz #valid:disabled{opacity:.55}
#quiz.qr-reviewed :is(#choices,#v75Confidence){display:none!important}
#quiz.qr-reviewed #exp:not(.hidden){background:none;border:0;padding:0;margin:0;color:var(--ink)}
#quiz .qr-status,#quiz .qr-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
#quiz .qr-status{padding:8px 14px;border-radius:12px;min-height:48px}
#quiz .qr-status.right{background:color-mix(in srgb,#269e7c 14%,var(--card));color:var(--qr-green)}
#quiz .qr-status.wrong{background:color-mix(in srgb,#c46545 12%,var(--card));color:var(--qr-red)}
#quiz .qr-toggle,#quiz .qr-retry,#quiz .qr-cancel{font:inherit;font-weight:650;font-size:14px;padding:8px;color:inherit;cursor:pointer;background:transparent;border:none}
#quiz .qr-retry,#quiz .qr-cancel{border:1px solid var(--line);border-radius:11px;padding:10px 15px}
#quiz .ifsi-qcm-personalized{margin:12px 0;padding:0;background:none;border:0}
#quiz .ifsi-qcm-personalized li{display:grid;grid-template-columns:28px minmax(0,1fr) auto;align-items:start;gap:11px;padding:13px 15px;margin:9px 0;border:1px solid var(--line);border-radius:13px;font-size:16px;background:color-mix(in srgb,#9187a7 6%,var(--card))}
#quiz li .qr-letter{display:block;text-align:center;line-height:28px;background:color-mix(in srgb,#9387a9 20%,var(--card));border-radius:8px;font-size:14px}
#quiz .ifsi-qcm-personalized li.correct,#quiz .ifsi-qcm-personalized li.missed{background:color-mix(in srgb,#1b9970 11%,var(--card));border-color:color-mix(in srgb,#259474 57%,var(--line))}
#quiz .ifsi-qcm-personalized li.incorrect{background:color-mix(in srgb,#df7847 11%,var(--card));border-color:#b3684c}
#quiz #exp li p{margin:5px 0 0;color:var(--qr-mute);font-size:14px;line-height:1.5}
#quiz #exp li strong{font-size:13px;color:var(--qr-mute)}
#quiz #exp :is(li.correct,li.missed) :is(strong,.qr-letter){color:var(--qr-green)}
#quiz #exp li.incorrect :is(strong,.qr-letter){color:var(--qr-red)}
#quiz #exp summary,#quiz .qr-recap a{color:var(--qr-accent);cursor:pointer;font-weight:650}
#quiz .qr-foot{margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}
#quiz .qr-note{flex:1 1 220px}
#quiz .qr-note :is(.mastery-note,#v75ReviewNote){border:0;background:none;color:var(--qr-mute);margin:0;padding:3px 0;font-size:14px}
#quiz .qr-note #v75ReviewNote{color:var(--ink);font-weight:700}
@media(max-width:620px){
#quiz #meta{flex-basis:72%}
#quiz .ifsi-qcm-personalized li{grid-template-columns:26px minmax(0,1fr);gap:6px 10px;padding:11px;font-size:15px}
#quiz #exp li strong{grid-column:2}
#quiz .qr-status{font-size:14px}
#quiz .qr-toggle{padding:4px 0}
#quiz .v75-confidence-row{display:flex;flex-wrap:wrap}
#quiz .v75-conf{flex:1 1 85px}
}
`;
 style.textContent+=`
#quiz #meta{display:flex;align-items:center;gap:6px 9px;flex-wrap:wrap;min-width:0;flex:1 1 45%}
#quiz #meta strong{color:var(--ink);font-size:15px}
#quiz .qr-ue{border-radius:8px;color:var(--qr-accent);background:color-mix(in srgb,#9164e8 17%,transparent);padding:3px 8px}
#quiz .qr-theme{flex-basis:100%;color:var(--qr-mute)}
#quiz .card>.row:first-child :is(#favQBtn,#v71ReportBtn){min-height:44px;background:transparent!important;color:var(--qr-mute)!important;border:0;box-shadow:none;padding:7px 10px}
#quiz #favQBtn.on{color:var(--qr-accent)!important}
#quiz #pos{font-size:15px;font-weight:700}
#quiz #expected{color:var(--qr-mute)}
#quiz .qr-line{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;margin-top:12px}
#quiz #pos{margin-left:auto}
#quiz #v72QuestionMeta{order:-1;margin:0!important}
#quiz #v72QuestionMeta .v72-mid{color:var(--qr-accent);background:transparent;padding:0;border:none}
#quiz #exp li:is(.correct,.missed){background:color-mix(in srgb,#158965 15%,transparent);border-color:color-mix(in srgb,#158965 48%,transparent)}
#quiz #exp li.incorrect{background:color-mix(in srgb,#cb4b31 12%,transparent)}
@media(max-width:580px){#quiz #meta{flex:1 1 74%}#quiz #meta strong{font-size:14px}#quiz .card>.row:first-child{justify-content:flex-start}}
`;
 document.head.appendChild(style);
}
window.IFSI_QCM_FEEDBACK={training,showTerms,glossary,summary,reasons,list:list,html:html,append:append,choiceOrder,reviewChoices};
if(typeof document!=='undefined'&&document.head)css();
})();
