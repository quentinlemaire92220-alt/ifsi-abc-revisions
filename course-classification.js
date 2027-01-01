// Codes de présentation du semestre 1, rapprochés des programmes FAC et des séances IFSI.
// Les identifiants des cours et les métadonnées des documents publiés restent historiques.
(() => {
  'use strict';
  // La banque et les reprises gardent leurs identifiants. Le tirage s’effectue
  // après les filtres et avant la limite de taille d’une nouvelle série.
  function seriesKey(q) {
    if(q?.courseId!=='sante_mondiale_sante_france' ||
       !/^(?:smf_20261103_q|c11_s1_q)\d{3}$/.test(q.id) ||
       !q.question || !Array.isArray(q.choices) || !Array.isArray(q.answers))return null;
    return JSON.stringify([q.question,q.choices,q.answers]);
  }
  function seriesPreferences(){
    const read=(key,fallback)=>{
      try{return JSON.parse((window.IFSI_PROGRESS_STORAGE||window.localStorage).getItem(key))??fallback}
      catch{return fallback}
    };
    const stats=read('ifsiabc_stats',{}),fav=read('ifsiabc_favorites_v1',[]);
    const favorites=new Set(Array.isArray(fav)?fav:[]);
    const errors=new Set(Array.isArray(stats.errors)?stats.errors:[]);
    const review=read('ifsiabc_v75_review_v1',{}),now=Date.now();
    const priority=q=>errors.has(q.id)?3:review[q.id]?.due>0&&review[q.id].due<=now?2:favorites.has(q.id)?1:0;
    const attempts=q=>Number(stats.v7QuestionStats?.[q.id]?.answered)||0;
    return (a,b)=>priority(a)-priority(b)||attempts(b)-attempts(a)||
      Number(a.id.startsWith('smf_'))-Number(b.id.startsWith('smf_'));
  }
  function distinctSeries(items,preferProgress=true){
    const first=new Map(),skip=new Set();
    let compare;
    for(const q of items){
      const key=seriesKey(q);
      if(!key)continue;
      const previous=first.get(key);
      if(!previous){first.set(key,q);continue}
      if(previous.id.startsWith('smf_')===q.id.startsWith('smf_'))continue;
      if(preferProgress)compare??=seriesPreferences();
      skip.add(compare&&compare(q,previous)>0?previous:q);
    }
    return skip.size?items.filter(q=>!skip.has(q)):items;
  }
  window.IFSI_QCM_SERIES={distinct:distinctSeries,count:items=>distinctSeries(items,false).length};

  const byCourse = new Map();
  // UE de rattachement et blocs du semestre 1. Les documents historiques conservent leurs codes.
  const groups = {
    "A2.1": [
      "ethique_infirmiere",
      "droits_patients",
      "responsabilite_exercice_professionnel"
    ],
    "B1.1": [
      "niveaux_organisation",
      "biomolecules",
      "cellules_tissus",
      "genetique",
      "homeostasie",
      "systeme_nerveux",
      "systeme_digestif",
      "systeme_urinaire",
      "systeme_respiratoire",
      "systeme_cardiovasculaire",
      "pharmacologie",
      "systeme_reproducteur",
      "organes_des_sens_b11",
      "etapes_de_la_vie",
      "systeme_endocrinien",
      "systeme_immunitaire"
    ],
    "B1.2": [
      "appareil_locomoteur",
      "traumatologie",
      "arthrose",
      "chirurgie_orthopedique",
      "rhumatismes_inflammatoires",
      "pathologies_microcristallines_osteoporose"
    ],
    "B1.3": [
      "parasites_champignons",
      "virus",
      "physiopathologie_infections",
      "diagnostic_bacteriologie",
      "diagnostic_virologie",
      "infections_urinaires",
      "infections_pulmonaires_bacteriennes",
      "infections_respiratoires_virales",
      "ist_hors_vih",
      "infections_neuro_meningees",
      "infections_cutanees",
      "fievre_retour_voyage_paludisme",
      "vih_b13_20261027",
      "hepatites_virales",
      "diarrhees_infectieuses",
      "prevention_ias_asepsie"
    ],
    "B2.1.1": [
      "psychologie_sociale",
      "psychopathologie",
      "psychometrie",
      "psychologie_developpement",
      "psychologie_sante"
    ],
    "B3.1": [
      "calculs_doses_mathematiques"
    ],
    "B3.2": [
      "gestion_stress_professionnel", "pssm"
    ],
    "B3.3": [
      "douleur",
      "plaies_pansements",
      "stomatotherapie"
    ],
    "C1.1": [
      "sante_mondiale_sante_france",
      "offre_soins_systeme_sante",
      "determinants_sante",
      "prevention_promotion_sante"
    ],
    "D1.1": [
      "d1_bientraitance",
      "d1_relation_soignant_soigne_ecoute_active",
      "entretien_infirmier"
    ]
  };
  for (const [code, ids] of Object.entries(groups)) {
    for (const id of ids) byCourse.set(id, code);
  }
  const titles = {
    "A2.1": "Éthique, droits et responsabilité",
    "B1.1": "Bases fondamentales et fonctionnement du corps humain",
    "B1.2": "Appareil locomoteur",
    "B1.3": "Système immunitaire, pathologies inflammatoires et infectieuses • 3i",
    "B2.1.1": "Psychologie",
    "B3.1": "Mise en œuvre d’une prescription avec calculs de doses",
    "B3.2": "Santé mentale",
    "B3.3": "Plaies et pansements",
    "B3.4": "Prévention et contrôle des infections liées aux soins",
    "C1.1": "Santé des populations et système de santé",
    "D1.1": "Relation soignant-soigné"
  };
  // Premier élément affiché, anciens titres conservés pour la recherche.
  const names = new Map(Object.entries({
    "administration_medicamenteuse": ["Administration des médicaments", "Initiation à l’administration médicamenteuse"],
    "appareil_locomoteur": ["Appareil locomoteur", "Système locomoteur"],
    "calculs_doses_mathematiques": ["Calculs de doses et mathématiques"],
    "chirurgie_orthopedique": ["Chirurgie orthopédique et prothèses articulaires", "Chirurgie orthopédique"],
    "d1_bientraitance": ["Bientraitance", "La bientraitance"],
    "d1_communication_td1": ["Communication soignante", "Communication", "TD communication", "TD 1 communication", "Communication (TD 1)"],
    "d1_posture_professionnelle_td2": ["Posture professionnelle en situation de soin", "Posture professionnelle et contexte de soin", "TD posture", "TD2 posture", "TD 2 posture", "Posture professionnelle et contexte de soin (TD 2)"],
    "diagnostic_bacteriologie": ["Bases du diagnostic bactériologique", "Diagnostic bactériologique"],
    "diagnostic_virologie": ["Bases du diagnostic virologique", "Diagnostic virologique"],
    "entretien_infirmier": ["Entretien infirmier"],
    "etapes_de_la_vie": ["Étapes de la vie", "Les étapes de la vie"],
    "ethique_infirmiere": ["Éthique infirmière et éthiques du care", "Introduction à l’éthique infirmière"],
    "fievre_retour_voyage_paludisme": ["Fièvre au retour de voyage et paludisme"],
    "gestion_stress_professionnel": ["Stress et souffrance au travail", "Gestion du stress, souffrance au travail et analyse des émotions", "Santé mentale", "Gestion du stress et analyse des émotions", "B3.2.1"],
    "grands_brules": ["Prise en charge des grands brûlés", "Grands brûlés"],
    "introduction_droit": ["Introduction au droit et aux institutions judiciaires", "Institutions judiciaires et grands principes du droit"],
    "ist_hors_vih": ["Infections sexuellement transmissibles hors VIH", "IST hors VIH"],
    "niveaux_organisation": ["Niveaux d’organisation du corps humain"],
    "offre_soins_systeme_sante": ["Offre de soins et parcours de santé", "Offre de soins et système de santé"],
    "organes_des_sens_b11": ["Organes des sens", "Les organes des sens"],
    "organisation_systeme_sante": ["Organisation et financement du système de santé", "Organisation du système de santé"],
    "parasites_champignons": ["Parasites et champignons", "Parasites & champignons"],
    "pathologies_microcristallines_osteoporose": ["Rhumatismes microcristallins et ostéoporose", "Pathologies microcristallines et ostéoporose"],
    "physiopathologie_infections": ["Transmission et physiopathologie des infections", "Physiopathologie des infections"],
    "plaies_pansements": ["Plaies et pansements", "Plaies et pansements — Partie 1/2"],
    "prevention_ias_asepsie": ["Asepsie et prévention des infections associées aux soins", "Prévention des IAS et asepsie", "B3.4", "Prévention et contrôle des infections liées aux soins"],
    "responsabilite_exercice_professionnel": ["Responsabilité infirmière et secret professionnel", "Responsabilité, exercice professionnel, confidentialité et secret professionnel"],
    "roles_missions_ide": ["Rôles et missions de l’infirmier", "Rôles et missions de l’IDE"],
    "systeme_immunitaire": ["Système immunitaire et mécanismes de défense", "Système immunitaire"],
    "theorie_gestion_symptomes_td": ["Théorie de gestion des symptômes", "A1 TD d’application", "TD application", "TD3 théorie de gestion des symptômes"],
    "vaccination_prs": ["Vaccination et projet régional de santé", "Vaccination", "TD vaccination"],
    "vih_b13_20261027": ["Infection par le VIH"],
    "virus": ["Virus et infections virales", "Virus"]
  }));
  const subtitles = {
    "administration_medicamenteuse": "Initiation et sécurité du circuit du médicament",
    "d1_communication_td1": "TD 1",
    "d1_posture_professionnelle_td2": "TD 2",
    "gestion_stress_professionnel": "Gestion du stress et analyse des émotions",
    "ist_hors_vih": "IST hors VIH",
    "plaies_pansements": "Partie 1 sur 2",
    "prevention_ias_asepsie": "IAS, hygiène des mains et exposition au sang",
    "responsabilite_exercice_professionnel": "Exercice professionnel et confidentialité",
    "vaccination_prs": "Travail PRS"
  };
  const isActive = id => Boolean(id);
  const tdPdf = (td,type) => 'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/b3-8527/B32_TD'+td+'_'+type+'.pdf';
  const courseTitle = id => names.get(id)?.[0];
  // N’utiliser que les copies déjà publiées et de même empreinte.
  const publishedCopies=new Map(Object.entries({
    "1pMQAy8WlSatUsUtwbxNrb7F3O9_QthEI": "https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/hepatites-virales-20261102/Fiche_Hepatites_virales_18p.pdf",
    "1qhBukiXlbHsgeRtL8__L3_iZuPTXOV73": "https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/hepatites-virales-20261102/Flashcards_Hepatites_virales_50_Recto_Verso.pdf",
    "1Z6xRuwLyIda_RYnwnX5sF3EH9eD6XAgK": "https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/hepatites-virales-20261102/QCM_Hepatites_virales_50_Corriges.pdf"
}));
  const restrictedSheets=new Set(["1jmXbi76eucP42lg4pJLU6MpApjIf1M8e", "1mlwgSvyVXpjGpHD3R08nfofWnUJ3MCCy", "1dx5oEeYoqkxMMhjT7CFrFW3g98hydUje", "1c0LUu4JhXGSO6GeLZCPlWiXb1heS3bL8"]);
  const sourceId=url=>String(url||'').match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1];
  // Remplacer uniquement les éditions historiques désignées, en gardant les clés des favoris.
  const cardioPdf = suffix=>'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/revisions-8516/B1_Cardiovasculaire'+suffix+'.pdf';
  const b1Pdf = file=>'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/revisions-8519/'+file+'.pdf';
  const revisions8520 = Object.freeze({
    parametres_vitaux: {previous:'1_MOHrTS4FGAv_XauGjqZGksR64r9qq_s',file:'B3_Parametres_vitaux',
      label:'Paramètres vitaux',pages:18,count:50,note:'Les repères du TD sont distingués des objectifs individuels de soins.'},
    ethique_infirmiere: {previous:'1S2FRYmuEz-BURIabkoRZSeA4vTo0Bwuw',file:'A21_Ethiques_du_care_P2',
      label:'Éthiques du care — partie 2',pages:20,count:60,note:'Le support écrit concerne la première partie. Le cas en EHPAD est adapté de la deuxième séance.'}
  });
  const pdf8520 = (edition,kind)=> 'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/revisions-8520/'+edition.file+'_'+kind+'_V3.pdf';
  const editions8512 = Object.freeze({
    arthrose: ['1DtIH7sC6LaWDfk6MpTX5PNxHhCuupjE-','B1_Arthrose_Fiche','Arthrose',15,40],
    chirurgie_orthopedique: ['1xDKsKP_wxaJb3BIDxllM1djltMgngjWV','B1_Chirurgie_orthopedique_Fiche','Chirurgie orthopédique',15,30],
    systeme_cardiovasculaire: ['1cg5sQD7cSQqCwIUqzQNnfAlIMkH4HWcf','B1_Cardiovasculaire','Système cardiovasculaire',17],
    methodes_travail_reussite: ['1jmXbi76eucP42lg4pJLU6MpApjIf1M8e','E3_Methodes_de_travail','Méthodes de travail et aide à la réussite',7],
    competences_psychosociales: ['1dx5oEeYoqkxMMhjT7CFrFW3g98hydUje','D1_Competences_psychosociales','Compétences psychosociales',7],
    vaccination_prs: ['1c0LUu4JhXGSO6GeLZCPlWiXb1heS3bL8','C1_Vaccination_PRS','Vaccination et projet régional de santé',7],
    responsabilite_exercice_professionnel: ['1we0v8BkXplPY9H0fLfUPukRP1p_U4yMB','A2_Responsabilite','Responsabilité et exercice professionnel',21]
  });
  const pdf8512 = name=>'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/revisions-8512/'+name+'.pdf';
  function studentRegistry(registry) {
    const courses = registry.courses.filter(c => isActive(c.id)).map(c => {
      // La réserve figure dans le registre historique de première livraison.
      // L’approbation du lot de 11 vocaux ne modifie que la présentation étudiante.
      if(c.id==='pssm'){
        c={...c,officialSupport:true,nativeSupportAvailable:true,officialSupportCoverage:'received',
          sourceStatus:'official',provisional:false,flashcardTarget:100,vocabularyCoveredByAuthoredCards:true,
          sourceNote:'Supports des deux TD consultés. Les vidéos et les jeux de rôle originaux ne sont pas reproduits.',
          additionalDocuments:[1,2].flatMap(td=>[
            {type:'qcm',label:'QCM corrigés — TD '+td,url:tdPdf(td,'QCM')},
            {type:'flashcards',label:'Flashcards — TD '+td,url:tdPdf(td,'Flashcards')}
          ])};
      }
      if(c.id==='psychometrie'){
        c={...c,sourceNote:String(c.sourceNote||'').replace(' Les vocaux sont vérifiés techniquement ; leur contenu parlé reste à vérifier à l’écoute.','')};
      }
      if(Object.hasOwn(revisions8520,c.id)){
        const edition=revisions8520[c.id];
        c={...c,officialSupport:true,provisional:false,reviewedDocuments8512:'sheet_qcm',sourceNote:edition.note,
          qcmPdfUrl:pdf8520(edition,'QCM'),qcmPdfQuestionCount:edition.count};
      }else if(Object.hasOwn(editions8512,c.id) && editions8512[c.id][4]){
        const [,file,,,count]=editions8512[c.id];
        c={...c,officialSupport:true,nativeSupportAvailable:true,officialSupportCoverage:'received',
          sourceStatus:'official',provisional:false,reviewedDocuments8512:'sheet_qcm',
          sourceNote:'Fiche et QCM rapprochés du support écrit et des notes disponibles.',
          qcmPdfUrl:b1Pdf(file.replace(/_Fiche$/,'_QCM')),qcmPdfQuestionCount:count};
      }else if(c.id==='systeme_cardiovasculaire'){
        c={...c,officialSupport:true,nativeSupportAvailable:true,officialSupportCoverage:'received',
          sourceStatus:'official',provisional:false,reviewedDocuments8512:'sheet_qcm',
          sourceNote:'Fiche et corrigés fondés sur le support écrit du cours du 5 octobre 2026.',
          qcmPdfUrl:cardioPdf('_57_QCM'),qcmPdfQuestionCount:57};
      }else if(Object.hasOwn(editions8512,c.id)){
        const qcm=c.id==='responsabilite_exercice_professionnel' && sourceId(c.qcmPdfUrl)==='1G0EA9vtXbwSbDRI77sSInGlMDxYnKqPN';
        c={...c,officialSupport:true,nativeSupportAvailable:true,officialSupportCoverage:'received',
          sourceStatus:'official',provisional:false,reviewedDocuments8512:qcm?'sheet_qcm':'sheet',
          sourceNote:qcm?'La fiche et les 46 QCM corrigés ont été vérifiés avec le cours et le TD.':'La fiche de révision a été vérifiée avec le support du cours.',
          ...(qcm?{qcmPdfUrl:pdf8512('A2_Responsabilite_46_QCM'),
            additionalDocuments:(c.additionalDocuments||[]).filter(doc=>sourceId(doc.url)!==editions8512[c.id][0])}:{})};
      }
      if(c.id==='hepatites_virales'){
        const published=url=>publishedCopies.get(sourceId(url))||url;
        c={...c,qcmPdfUrl:published(c.qcmPdfUrl),flashcardsPdfUrl:published(c.flashcardsPdfUrl),
          additionalDocuments:(c.additionalDocuments||[]).map(doc=>({...doc,url:published(doc.url)}))};
        if(sourceId(c.officialSupportUrl)==='1m4vefDhogYgSdimhAnUH1Rx6h70rDEif')c.officialSupportUrl=null;
      }
      // Les deux planches retirées n’ont pas de copie publique validée.
      if(c.id==='stomatotherapie'&&c.additionalDocuments){
        c={...c,additionalDocuments:c.additionalDocuments.filter(doc=>
          !['1lG-rVWfoUMl9xqP3P2qHCvR-I5fVjjiK','1Xqb-kXAX0flb7hTZnXeqoajHHFu9ZJBo'].includes(sourceId(doc.url)))};
      }
      const namesForCourse = names.get(c.id);
      if (!namesForCourse) return c;
      const [label, ...extra] = namesForCourse;
      return {...c, label, aliases: [...new Set([...(c.aliases || []), c.label, ...extra])]};
    });
    const ueResources=registry.ueResources?.map(r=>r.id==='b2_concepts_definitions_td'
      ? {...r,title:'Recueil de concepts et définitions'} : r);
    return {...registry, courses, ueResources};
  }
  // The earlier QCM deliveries seal the original sheet lists. Add the two
  // independently reviewed PDFs to the live catalogue on each pack refresh.
  function withPublishedSheets(sheets) {
    const result = sheets.slice();
    for (const [courseId, label, file, pageCount] of [
      ['diagnostic_bacteriologie', 'Diagnostic bactériologique', 'B1_Diagnostic_bacteriologique_Fiche_V4.pdf', 12],
      ['infections_urinaires', 'Infections urinaires', 'B1_Infections_urinaires_Fiche_V4.pdf', 14]
    ]) {
      const resourceId = courseId + '_fiche_8525';
      const url = 'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/revisions-8525/' + file;
      if (result.some(s => s.resourceId === resourceId || s.url === url)) continue;
      result.push({courseId, resourceId, url, title:file, label, ue:'S1 B1', pageCount,
        displayTitle:label + ' — fiche de révision (' + pageCount + ' pages)',
        sheetFormat:'hybrid_infographic', primaryRevision:true, sourceStatus:'active',
        sourceBasis:'official_support', sourceNote:'Fiche personnelle fondée sur le diaporama et le cours oral.'});
    }
    for(const [td,label,pageCount] of [[1,'TD 1 — Repérage précoce de la souffrance psychique',15],[2,'TD 2 — Premiers secours en santé mentale',11]]){
      const resourceId='pssm_td'+td+'_8527',url=tdPdf(td,'Fiche');
      if(!result.some(s=>s.resourceId===resourceId||s.url===url))
        result.push({courseId:'pssm',resourceId,url,title:url.split('/').pop(),label,ue:'S1 B3',pageCount,
          displayTitle:label+' ('+pageCount+' pages)',sheetFormat:td===1?'hybrid_infographic':'written',
          sourceStatus:'active',sourceBasis:'official_support'});
    }
    return result;
  }
  function studentSheet(sheet) {
    const id=sourceId(sheet.url);
    const updated=revisions8520[sheet.courseId];
    if(updated && id===updated.previous){
      return {...sheet,url:pdf8520(updated,'Fiche'),favoriteUrl:sheet.url,driveId:null,accessRestricted:false,
        title:updated.file+'_Fiche_V3.pdf',label:updated.label,displayTitle:updated.label+' — fiche de révision ('+updated.pages+' pages)',
        sheetFormat:'written',pageCount:updated.pages,provisional:false,sourceNote:updated.note,sourceStatus:'active'};
    }
    const edition=editions8512[sheet.courseId];
    if(edition && id && edition[0]===id){
      const [,file,label,pageCount]=edition;
      return {...sheet,url:edition[4]?b1Pdf(file):sheet.courseId==='systeme_cardiovasculaire'?cardioPdf(''):pdf8512(file),favoriteUrl:sheet.url,driveId:null,accessRestricted:false,
        title:file+'.pdf',label,displayTitle:label+' — fiche de révision ('+pageCount+' pages)',
        sheetFormat:'written',pageCount,provisional:false,officialSupport:true,sourceBasis:'official_support',
        sourceNote:'Fiche vérifiée avec le support du cours.',sourceStatus:'active'};
    }
    if(restrictedSheets.has(id))sheet={...sheet,accessRestricted:true,favoriteUrl:sheet.url,url:null,driveId:null};
    if(id==='1we0v8BkXplPY9H0fLfUPukRP1p_U4yMB')sheet={...sheet,sourceStatus:'archived'};
    if(publishedCopies.has(id))sheet={...sheet,favoriteUrl:sheet.url,url:publishedCopies.get(id)};
    // L'identifiant de provenance n'est pas un lien de secours pour un PDF publié.
    if(sheet.driveId && sheet.url?.startsWith('https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/assets/')){
      sheet={...sheet,driveId:null};
    }
    const title=courseTitle(sheet.courseId);
    if(!title)return sheet;
    if(sheet.courseId==='vaccination_prs'&&sheet.displayTitle==='Vaccination — travail PRS'
      ||sheet.courseId==='niveaux_organisation'&&sheet.displayTitle==='Niveaux d’organisation'
      ||['d1_communication_td1_written_p01','d1_posture_td2_written_p02','a1_tgs_td_written_p01',
         'entretien_infirmier_sheet_v4','fievre_paludisme_written_p01'].includes(sheet.resourceId)){
      return {...sheet,label:title,displayTitle:title+' — fiche de révision'};
    }
    return sheet;
  }
  function normalize(value) {
    const code = String(value || '').trim().toUpperCase().replace(/^(?:(?:UE|S1)\s+)+/, '')
      .trim().replace(/^([A-E])\.(?=\d)/, '$1');
    return /^[A-E][1-9]\d*(?:\.\d+)*$/.test(code) ? code : '';
  }
  function sourceCourseCode(course) {
    return normalize(course?.ue);
  }
  function courseCode(course) {
    return byCourse.get(course?.id) || sourceCourseCode(course);
  }
  function sourceSheetCode(sheet) {
    return normalize(sheet.ue);
  }
  function sheetCode(sheet) {
    const registered = window.IFSI_V741?.getRegistry?.()?.courses?.find(c => c.id === sheet.courseId);
    return byCourse.get(sheet.courseId) || courseCode(registered) || sourceSheetCode(sheet);
  }
  function courseSearch(id) {
    return [...(names.get(id)||[]), subtitles[id], label(byCourse.get(id))].filter(Boolean).join(' ');
  }
  function filterCodes(codes) {
    return [...new Set(codes.flatMap(code=>[code.split('.')[0],code]))]
      .sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}));
  }
  function matchesCode(code, selected) {
    return code===selected || code.startsWith(selected+'.');
  }
  function label(code) {
    return titles[code] ? code + ' — ' + titles[code] : code;
  }
  window.IFSI_COURSE_CLASSIFICATION = {filterCodes, matchesCode, courseSearch, subtitle:id=>subtitles[id], courseCode, sourceCourseCode, sourceSheetCode, sheetCode, label, isActive, courseTitle, studentRegistry, studentSheet, withPublishedSheets};
})();
