(function(){
 'use strict';
 var report={attempts:0,jsErrors:[],openedCourses:false,phase:'boot'};
 var result=document.createElement('output');
 result.id='ifsiRealAppTest';result.dataset.result='pending';result.textContent='Initialisation';
 document.body.appendChild(result);
 window.addEventListener('error',function(e){if(report.jsErrors.length<10)report.jsErrors.push(e.message)},true);
 function fail(msg){
   result.dataset.result='fail';
   result.textContent=String(msg)+' | '+JSON.stringify({attempts:report.attempts,errors:report.jsErrors,phase:report.phase});
 }
 function pass(msg){result.dataset.result='pass';result.textContent=msg}
 function next(callback){setTimeout(callback,240)}
 function checkBoot(){
   if(result.dataset.result!=='pending')return;
   var v74=window.IFSI_V74,reg=window.IFSI_V741&&window.IFSI_V741.getRegistry&&window.IFSI_V741.getRegistry();
   var grid=document.getElementById('v74CourseGrid');
   var ui=window.IFSI_COURSE_NAV_UI;
   report.attempts++;
   if(!v74||!reg||reg.courses.length<55||!grid||grid.querySelectorAll('.v74-domain-group').length<4||!ui||!ui.status().active){
     if(report.attempts<90)return next(checkBoot);
     return fail('Démarrage incomplet : '+JSON.stringify({hasV74:!!v74,courses:reg&&reg.courses.length,groups:grid&&grid.querySelectorAll('.v74-domain-group').length,ui:ui&&ui.status()}));
   }
   try{
     // showCourses() reconstruit la liste. Patienter une passe de l'observateur après ce rendu.
     if(!report.openedCourses){report.openedCourses=true;v74.showCourses();return next(checkBoot)}
     if(!grid.querySelector('.v8430-domain-switch')){
       if(report.attempts<90)return next(checkBoot);
       throw Error('Menus pédagogiques absents après 90 contrôles : '+JSON.stringify(ui.status()));
     }
     report.phase='navigation';
     if(document.querySelector('#courses74 .v8430-note'))throw Error('Avertissement permanent inattendu');
     // Contrôler une vraie UE après rendu V74 (mode sombre/clair compatible).
     var ueHead=grid.querySelector('.v8430-ue-switch');
     var ueTitle=ueHead&&ueHead.querySelector('.v74-ue-title');
     var ueName=ueHead&&ueHead.querySelector('.v8430-ue-name');
     var ueCount=ueHead&&ueHead.querySelector('.v74-ue-count');
     var arrow=ueHead&&ueHead.querySelector('.v8430-arrow');
     if(!ueTitle||!ueName||!ueCount||!arrow)throw Error('Structure pédagogique UE incomplète');
     if(getComputedStyle(ueTitle).display!=='grid')throw Error('UE : titre et compteurs non séparés');
     if(arrow.getBoundingClientRect().width<28||arrow.getBoundingClientRect().height<28)throw Error('Flèche de navigation trop petite');
     if(ueCount.getBoundingClientRect().top<=ueName.getBoundingClientRect().top)throw Error('Compteurs UE non placés sous son titre');
     var before=ui.status().passes;
     var cards=grid.querySelectorAll('.v74-course-card').length;
     if(cards<40)throw Error('Seulement '+cards+' cours dans le catalogue');
     grid.querySelectorAll('.v74-course-card').forEach(function(card){
       var tile=card.closest('.v74-course-tile'),actions=tile&&tile.querySelector('.v8433-card-actions');
       if(!actions||!actions.querySelector('.v8433-course-open'))throw Error('Accès au cours non regroupé');
       var bounds=tile.getBoundingClientRect();
       actions.querySelectorAll('a,button').forEach(function(action){
         if(action.closest('button')!==action&&action.closest('button'))throw Error('Action imbriquée dans un bouton');
         if(!tile.contains(action))throw Error('Action hors de sa carte');
         if(!action.getClientRects().length)return;
         var rect=action.getBoundingClientRect();
         if(rect.top<bounds.top||rect.bottom>bounds.bottom+1||rect.left<bounds.left||rect.right>bounds.right+1)throw Error('Action débordant du cadre');
       });
     });
     var first=grid.querySelector('.v74-course-card');
     for(var i=0;i<300;i++){var node=document.createElement('em');first.appendChild(node);node.remove()}
     next(function(){
       try{
         var after=ui.status().passes;
         if(after>before+4)throw Error('Rafales non maîtrisées : '+before+' -> '+after);
         v74.openCourse('Biomolécules');
         next(function(){checkDetail(cards,after)});
       }catch(e){fail(e.stack||String(e))}
     });
   }catch(e){fail(e.stack||String(e))}
 }
 function checkDetail(cards,passes){
   try{
     var detail=document.getElementById('v74CourseDetail');
     var ui=window.IFSI_COURSE_NAV_UI;
     var blocks=Array.from(detail.querySelectorAll(':scope > .v74-resource-block')).map(function(el){
       if(el.classList.contains('v74-original-support'))return 'support';
       if(el.classList.contains('v74-child-supports'))return 'support';
       if(el.classList.contains('v74-qcm-section'))return 'qcm';
       var text=(el.querySelector('.row b')?.textContent||'').toLowerCase();
       if(text.includes('fiches de révision'))return 'fiche';
       if(text.includes('infographie'))return 'infographie';
       if(text.includes('vocau'))return 'vocal';
       return 'complement';
     });
     for(var i=1;i<blocks.length;i++){
       var rank={support:0,fiche:1,qcm:2,infographie:3,vocal:4,complement:5};
       if(rank[blocks[i]]<rank[blocks[i-1]])throw Error('Ordre réel incorrect : '+blocks.join(', '));
     }
     var breadcrumb=detail.querySelector('.v8430-path');
     if(!breadcrumb||!breadcrumb.textContent.toLowerCase().includes('biomédicales'))throw Error('Fil pédagogique biomolécules absent');
     var badge=document.querySelector('.v8430-provisional');
     if(!badge)throw Error('Pastille Provisoire absente du catalogue');
     document.body.classList.add('v72-dark');
     var dark=getComputedStyle(badge).backgroundColor;
     document.body.classList.remove('v72-dark');
     var light=getComputedStyle(badge).backgroundColor;
     if(dark===light)throw Error('Thème sombre identique au clair');

     detail.querySelectorAll('.mku-toggle:not(:disabled)').forEach(function(button){if(button.getAttribute('aria-expanded')==='false')button.click()});
     var compact=detail.querySelector('.v74-resource-list > .v74-resource > .actions .btn');
     if(!compact)throw Error('Aucun bouton de ressource pour tester la compacité');
     var dimensions=compact.getBoundingClientRect();
     if(dimensions.width>190||dimensions.height<(innerWidth<=690?42:34))throw Error('Bouton de ressource trop large ou trop petit : '+dimensions.width+'×'+dimensions.height);
     var resource=compact.closest('.v74-resource');
     if(getComputedStyle(resource).display!=='grid')throw Error('Carte ressource pas en mise en page compacte');
     document.querySelectorAll('#v74CourseGrid .v74-tile-support').forEach(function(link){
       if(!link.getClientRects().length)return;
       var width=link.getBoundingClientRect().width;
       if(width>230||width>=link.parentElement.getBoundingClientRect().width-8)throw Error('Raccourci officiel encore en grand bandeau : '+width);
       if(!link.querySelector('.v8433-emoji'))throw Error('Pictogramme coloré du support absent');
     });
     detail.querySelectorAll('.v74-course-actions .btn').forEach(function(button){
       var rect=button.getBoundingClientRect();
       if(rect.width>280||rect.height>54)throw Error('Bouton QCM trop grand : '+rect.width+'×'+rect.height);
       if(!button.title.includes('questions')||!button.querySelector('.v8433-emoji'))throw Error('Précisions ou icône du QCM perdues');
     });
     detail.querySelectorAll('.v74-resource-block > .row b').forEach(function(heading){
       if(!heading.closest('.mku-toggle')?.querySelector('.mku-icon svg'))throw Error('Icône colorée de rubrique absente : '+heading.textContent);
     });
     if(!ui.status().active)throw Error('Le module s’est désactivé');
     if(ui.status().passes>30)throw Error('Nombre excessif de passages '+ui.status().passes);
     checkAllCourses(cards).catch(function(e){fail(e.stack||String(e))});
   }catch(e){fail(e.stack||String(e))}
 }
 async function checkAllCourses(cards){
   report.phase='all_courses';
   // The inventory below checks the entire installed bank, including worker additions.
   // Early access with deliberately pending datasets is covered by the mobile sheet test.
   var limit=Date.now()+30000;
   while(!(navigator.serviceWorker.controller&&window.IFSI_QCM_LOAD?.status==='ready'&&
           Q.some(q=>q.id==='v820_digest1_024')&&window.IFSI_V73?.getVocals?.().length&&S.length&&I.length)){
     if(Date.now()>limit)throw Error('Banques installées incomplètes avant le contrôle de tous les cours');
     await new Promise(resolve=>setTimeout(resolve,80));
   }
   var courses=window.IFSI_V741.getRegistry().courses;
   await checkFutureCatalog(courses);
   var missing=0,official=0,qcm=0,flashcards=0,vocab=0;
   for(var course of courses){
     window.IFSI_V74.openCourse(course.label);
     await new Promise(function(resolve){setTimeout(resolve,80)});
     var detail=document.getElementById('v74CourseDetail');
     var linksBefore=Array.from(detail.querySelectorAll('a[href]')).map(function(a){return a.href});
     window.IFSI_COURSE_NAV_UI.refresh();
     await new Promise(function(resolve){setTimeout(resolve,40)});
     var linksAfter=Array.from(detail.querySelectorAll('a[href]')).map(function(a){return a.href});
     if(JSON.stringify(linksBefore)!==JSON.stringify(linksAfter))throw Error('Liens modifiés par le décor graphique : '+course.id);
     for(var activeUrl of course.activeDocumentUrls||[]){
       if(!linksAfter.includes(activeUrl))throw Error('PDF actif inaccessible : '+course.id);
     }
     if(['diagnostic_bacteriologie','infections_urinaires'].includes(course.id)){
       const resources=window.IFSI_V741.resourcesForCourse(course.id);
       const published=resources.sheets.filter(x=>x.resourceId===course.id+'_fiche_8525');
       if(published.length!==1||!linksAfter.includes(published[0].url))throw Error('Fiche illustrée B1 inaccessible : '+course.id);
       // Les questions de vocabulaire sont ajoutées au chargement, en plus de la série publiée.
       const series=resources.questions.filter(q=>q.id.startsWith(course.id+'_b1_'));
       const ids=new Set(series.map(q=>q.id));
       // Le PDF historique conserve sa numérotation. En ligne, deux réserves par série.
       const held=course.id==='diagnostic_bacteriologie'?[6,57]:[34,37];
       const numbered=Array.from({length:60},(_,i)=>course.id+'_b1_'+String(i+1).padStart(3,'0'));
       if(series.length!==58||ids.size!==58||numbered.some((id,i)=>ids.has(id)===held.includes(i+1)))
         throw Error('Série B1 différente des 58 identifiants actifs attendus : '+course.id+' ('+series.length+')');
       if(!linksAfter.some(url=>url.endsWith('/b1-8524/B1_'+course.id+'_QCM_60.pdf')))throw Error('PDF QCM B1 absent : '+course.id);
       if(S.filter(x=>x.url===published[0].url).length!==1)throw Error('Doublon dans les fiches : '+course.id);
     }
     if(course.primarySheetResourceId){
       var primary=window.IFSI_V741.resourcesForCourse(course.id).sheets;
       if(primary.length!==1||primary[0].resourceId!==course.primarySheetResourceId||!linksAfter.includes(primary[0].url))throw Error('Fiche principale inaccessible : '+course.id);
     }
     if(Array.isArray(course.activeVocalIds)){
       var activeButtons=Array.from(detail.querySelectorAll('[data-vocal74]')).map(function(b){return b.dataset.vocal74}).sort();
       if(JSON.stringify(activeButtons)!==JSON.stringify(course.activeVocalIds.slice().sort()))throw Error('Boutons vocaux actifs incorrects : '+course.id);
     }
     var blocks=Array.from(detail.querySelectorAll(':scope > .v74-resource-block'));
     // La présentation validée replie les documents, sans retirer leurs accès.
     var missingPanels=blocks.filter(function(block){return !block.querySelector(':scope > .row .mku-toggle')});
     if(missingPanels.length)throw Error('Rubrique compacte absente pour '+course.id+' : '+missingPanels.map(b=>b.id||b.querySelector('.row')?.textContent));
     detail.querySelectorAll('.mku-toggle').forEach(function(button){
       var panel=document.getElementById(button.getAttribute('aria-controls'));
       if(!panel||!button.querySelector('.mku-icon svg'))throw Error('Rubrique sans panneau ou icône colorée pour '+course.id);
       if(button.disabled)return;
       if(button.getBoundingClientRect().height<44)throw Error('Zone cliquable trop petite pour '+course.id);
       button.click();
       if(panel.hidden||button.getAttribute('aria-expanded')!=='true')throw Error('Ouverture de rubrique impossible pour '+course.id);
       button.click();
       if(!panel.hidden||button.getAttribute('aria-expanded')!=='false')throw Error('Fermeture de rubrique impossible pour '+course.id);
     });
     var ranks=blocks.map(function(el){
       if(el.classList.contains('v74-original-support')||el.classList.contains('v74-child-supports'))return 0;
       if(el.classList.contains('v74-qcm-section'))return 2;
       var text=(el.querySelector(':scope > .row b')?.textContent||'').toLowerCase();
       return text.includes('fiches de révision')?1:text.includes('infographies')?3:text.includes('vocaux')?4:5;
     });
     if(ranks[0]!==0||ranks.some(function(rank,i){return i&&rank<ranks[i-1]}))throw Error('Ordre incorrect pour '+course.id+': '+ranks);
     var support=detail.querySelector('.v74-original-support');
     var audioOnly=['roles_missions_ide','organisation_systeme_sante'].includes(course.id);
     if((audioOnly||course.reviewedDocuments8512)&&detail.querySelector('.v8430-provisional'))throw Error('Pastille inutile pour '+course.id);
     if(course.id==='vih_b13_20261027'&&detail.querySelector('.v8430-provisional'))throw Error('Ancienne réserve VIH affichée');
     var reviewedPrivateOfficial=(course.officialSupport===true||course.nativeSupportAvailable===true||['vih_b13_20261027','responsabilite_exercice_professionnel','diagnostic_bacteriologie','infections_neuro_meningees','organisation_systeme_sante'].includes(course.id))&&!course.officialSupportUrl&&!(course.officialSupportItems||[]).length&&!(course.additionalDocuments||[]).some(function(doc){return doc.type==='official_support'});
     if(course.id==='appareil_locomoteur'){
       var family=Array.from(detail.querySelectorAll('a[href*="/assets/revisions-8519/"]'),function(a){return new URL(a.href).pathname.split('/').pop()}).sort();
       if(family.join(',')!=='B1_Arthrose_Fiche.pdf,B1_Arthrose_QCM.pdf,B1_Chirurgie_orthopedique_Fiche.pdf,B1_Chirurgie_orthopedique_QCM.pdf')throw Error('Les quatre documents B1 doivent rester accessibles depuis le système locomoteur');
     }
     if(course.reviewedDocuments8512){
       var cardio=course.id==='systeme_cardiovasculaire';
       var b1Edition={arthrose:'B1_Arthrose',chirurgie_orthopedique:'B1_Chirurgie_orthopedique'}[course.id];
       var edition8520={parametres_vitaux:'B3_Parametres_vitaux',ethique_infirmiere:'A21_Ethiques_du_care_P2'}[course.id];
       var revisedLinks=detail.querySelectorAll(edition8520?'a[href*="/assets/revisions-8520/"]':b1Edition?'a[href*="/assets/revisions-8519/"]':cardio?'a[href*="/assets/revisions-8516/"]':'a[href*="/assets/revisions-8512/"]');
       if(edition8520){
         var pdfNames=Array.from(revisedLinks,function(a){return new URL(a.href).pathname.split('/').pop()}).sort();
         if(pdfNames.join(',')!==edition8520+'_Fiche_V3.pdf,'+edition8520+'_QCM_V3.pdf')throw Error('Édition 8520 absente ou dupliquée pour '+course.id);
         if(course.id==='ethique_infirmiere'&&!detail.querySelector('a[href*="1f3U91NKQVUAAGoHFTUc1jbbzQyBwIab1"]'))throw Error('Première partie d’éthique absente');
       }
       if(b1Edition){
         var b1Names=Array.from(revisedLinks,function(a){return new URL(a.href).pathname.split('/').pop()}).sort();
         if(b1Names.join(',')!==b1Edition+'_Fiche.pdf,'+b1Edition+'_QCM.pdf')throw Error('Fiche ou QCM absent, inversé ou dupliqué pour '+course.id);
       }
       if(cardio){
         var filenames=Array.from(revisedLinks,function(a){return new URL(a.href).pathname.split('/').pop()}).sort();
         if(filenames.join(',')!=='B1_Cardiovasculaire.pdf,B1_Cardiovasculaire_57_QCM.pdf')throw Error('Éditions cardiovasculaires absentes ou dupliquées');
       }
       if(revisedLinks.length!==(course.reviewedDocuments8512==='sheet_qcm'?2:1))throw Error('Nombre de PDF incorrect pour '+course.id);
     }
     if(reviewedPrivateOfficial){
       official++;
       if(support.dataset.reviewedSource!=='true'||!support.textContent.includes('Support officiel reçu'))throw Error('Rapprochement officiel privé absent pour '+course.id);
       if(support.textContent.includes('Support officiel en attente'))throw Error('Ancienne attente officielle conservée pour '+course.id);
       if(support.querySelector('a[href]'))throw Error('Faux accès aux originaux privés pour '+course.id);
       if(!audioOnly&&!course.reviewedDocuments8512&&(course.provisional===true||['vih_b13_20261027','responsabilite_exercice_professionnel','diagnostic_bacteriologie','infections_neuro_meningees','organisation_systeme_sante'].includes(course.id))&&!support.querySelector('.v74-source-review-note')?.textContent.trim())throw Error('Réserve de relecture absente pour '+course.id);
       if(!audioOnly&&course.provisional===true&&detail.querySelector('.v8430-provisional')?.textContent!=='Ressources de révision en relecture')throw Error('Statut de relecture absent pour '+course.id);
       if(!support.querySelector('.mku-toggle:not(:disabled)'))throw Error('Notice des sources inaccessible pour '+course.id);
     }else if(!course.officialSupportUrl&&!(course.officialSupportItems||[]).length&&!(course.additionalDocuments||[]).some(function(doc){return doc.type==='official_support'})){
       missing++;
       if(!support.textContent.includes('Support officiel en attente'))throw Error('Attente officielle absente pour '+course.id);
       if(support.querySelector('.v74-official-link')?.textContent.includes('Ouvrir le support officiel'))throw Error('Faux support officiel pour '+course.id);
     }else{
       official++;
       if(course.id==='psychologie_sante'){
         if(course.provisional!==false||course.officialSupportItems.length!==3)throw Error('Publication officielle incomplète pour '+course.id);
         for(var officialItem of course.officialSupportItems){
           if(!Array.from(support.querySelectorAll('a[href]')).some(function(a){return a.href===officialItem.url;}))throw Error('Accès à un support officiel perdu pour '+course.id);
         }
         if(support.textContent.includes('Support officiel en attente')||detail.querySelector('.v8430-provisional'))throw Error('Ancien statut provisoire conservé pour '+course.id);
       }
     }
     if(course.qcmPdfUrl){
       qcm++;
       if(course.id==='responsabilite_exercice_professionnel'&&course.qcmPdfUrl.includes('1G0EA9vtXbwSbDRI77sSInGlMDxYnKqPN')){if(Array.from(detail.querySelectorAll('a')).some(function(a){return a.href===course.qcmPdfUrl}))throw Error('Lien QCM 404 encore affiché : '+course.id);}else if(!Array.from(detail.querySelectorAll('.v74-qcm-section a')).some(function(a){return a.href===course.qcmPdfUrl}))throw Error('PDF QCM mal classé : '+course.id);
       if(Array.from(support.querySelectorAll('a')).some(function(a){return a.href===course.qcmPdfUrl}))throw Error('QCM présenté comme support : '+course.id);
     }
     for(var doc of course.additionalDocuments||[]){
       if((doc.type==='flashcards'||/flashcards/i.test(doc.label))&&Array.isArray(course.activeDocumentUrls)&&!course.activeDocumentUrls.includes(doc.url)){
         if(Array.from(detail.querySelectorAll('a[href]')).some(function(a){return a.href===doc.url}))throw Error('Document historique inactif encore affiché : '+course.id);
         continue;
       }
       if(doc.type==='flashcards'||/flashcards/i.test(doc.label)){
         flashcards++;
         if(course.id==='d1_relation_soignant_soigne_ecoute_active'&&/PROVISOIRE/i.test(doc.label||'')){if(Array.from(detail.querySelectorAll('a')).some(function(a){return a.href===doc.url}))throw Error('Flashcards provisoires encore visibles : '+course.id);}else if(!Array.from(detail.querySelectorAll('a')).some(function(a){return a.href===doc.url}))throw Error('Accès flashcards perdu : '+course.id);
       }
     }
     if(window.IFSI_VOCAB.countForCourse(course.id)){
       vocab++;
       if(!detail.querySelector('#vgCourseSheet')||!detail.querySelector('#vgCourseQuiz'))throw Error('Lexique perdu : '+course.id);
     }
     if(detail.querySelector('.v8430-course-why'))throw Error('Avertissement permanent dans '+course.id);
   }
   window.IFSI_V74.openCourse('Biomolécules');
   await new Promise(function(resolve){setTimeout(resolve,80)});
   var favoritesBefore=window.IFSI_V74.resourceFavorites().slice().sort();
   var favorite=document.querySelector('#v74CourseDetail [data-docfav]');
   var key=favorite.dataset.docfav;
   favorite.click();
   await new Promise(function(resolve){setTimeout(resolve,80)});
   var favoriteAfter=document.querySelector('#v74CourseDetail [data-docfav="'+key+'"]');
   if(!favoriteAfter.querySelector('.v8433-emoji')||!favoriteAfter.getAttribute('aria-label'))throw Error('Favori sans icône ou nom accessible après clic');
   if(window.IFSI_V74.resourceFavorites().includes(key)===favoritesBefore.includes(key))throw Error('Action favori perdue');
   favoriteAfter.click();
   if(JSON.stringify(window.IFSI_V74.resourceFavorites().slice().sort())!==JSON.stringify(favoritesBefore))throw Error('Favori non restauré');
   // Les rapprochements officiels retirent le badge des cours relus.
   var reconciled=courses.find(function(c){return c.id==='d1_relation_soignant_soigne_ecoute_active'});
   if(!reconciled||reconciled.provisional!==false||reconciled.officialSupport!==true)throw Error('Rapprochement officiel non déclaré');
   window.IFSI_V74.openCourse(reconciled.label);
   await new Promise(function(resolve){setTimeout(resolve,80)});
   if(document.querySelector('#v74CourseDetail .v8430-provisional'))throw Error('Pastille provisoire conservée après rapprochement officiel');
   var bientraitance=courses.find(function(c){return c.id==='d1_bientraitance'});
   if(!bientraitance||bientraitance.provisional!==false||bientraitance.officialSupport!==true||bientraitance.qcmPdfQuestionCount!==63)throw Error('Publication officielle de bientraitance absente');
   window.IFSI_V74.openCourse(bientraitance.label);
   await new Promise(function(resolve){setTimeout(resolve,80)});
   if(document.querySelector('#v74CourseDetail .v8430-provisional'))throw Error('Ancien statut provisoire conservé pour la fiche relue');
   if(!document.querySelector('#v74CourseDetail a[href*="D1_Bientraitance_QCM_63_Corriges.pdf"]')||!document.querySelector('#v74CourseDetail a[href*="D1_Bientraitance_Fiche_Complete.pdf"]'))throw Error('PDF relus de bientraitance non accessibles');
   // Un cours dont le support officiel est toujours attendu garde son badge.
   var provisionalCourse=courses.find(function(c){return c.id==='fievre_retour_voyage_paludisme'});
   if(!provisionalCourse||provisionalCourse.provisional!==true)throw Error('Cours témoin provisoire altéré');
   window.IFSI_V74.openCourse(provisionalCourse.label);
   await new Promise(function(resolve){setTimeout(resolve,80)});
   var badge=document.querySelector('#v74CourseDetail .v8430-provisional');
   if(!badge)throw Error('Pastille du cours provisoire absente');
   badge.click();
   var dialog=document.getElementById('v8431ProvisionalDialog');
   if(!dialog.open||!dialog.textContent.includes(provisionalCourse.sourceNote))throw Error('Sources exactes non consultables');
   dialog.querySelector('button').click();
   window.IFSI_V74.openCourse(reconciled.label);
   await new Promise(function(resolve){setTimeout(resolve,80)});
   document.getElementById('vgCourseSheet').click();
   if(!document.querySelector('#vgApp #vgTerms'))throw Error('Navigation lexique impossible');
   window.IFSI_V74.openCourse(reconciled.label);
   await new Promise(function(resolve){setTimeout(resolve,80)});
   document.getElementById('v74Course10').click();
   if(!document.getElementById('course74').classList.contains('hidden')||document.getElementById('quiz').classList.contains('hidden'))throw Error('Navigation QCM bloquée');
   window.IFSI_COURSE_NAV_UI.stop();
   pass('APP COMPLETE OK : '+courses.length+' cours, '+cards+' cartes ; '+missing+' supports en attente, '+official+' officiels, '+qcm+' PDF QCM, '+flashcards+' accès flashcards, '+vocab+' lexiques ; ordre, thèmes, navigation QCM/lexique et pastille au clic vérifiés');
 }
 async function checkFutureCatalog(courses){
   var api=window.IFSI_V741,originalResources=api.resourcesForCourse,originalId=api.courseIdForLabel;
   var before=JSON.stringify(courses),originalLength=courses.length;
   var added=[
     {id:'fixture_future_b1',label:'Paludisme futur',domain:'B',ue:'B1.9.8'},
     {id:'fixture_future_b2',label:'Psychologie sociale future',domain:'B',ue:'B2.7.6'},
     {id:'fixture_future_b3',label:'Soins infirmiers futurs',domain:'B',ue:'B3.4.2'}
   ];
   function assertCatalog(extra){
     var grid=document.getElementById('v74CourseGrid');
     var b=Array.from(grid.querySelectorAll('.v74-domain-group')).find(function(g){return g.querySelector('.v74-domain-badge').textContent==='DOMAINE B'});
     var groups=Array.from(b.querySelectorAll('.v74-ue-code')).map(function(e){return e.textContent});
     if(JSON.stringify(groups)!==JSON.stringify(['UE B1','UE B2','UE B3']))throw Error('Groupes B incorrects : '+groups.join(', '));
     var n=courses.filter(function(c){return (c.domain==='B'||c.id==='calculs_doses_mathematiques')&&c.showInCourses!==false}).length;
     if(document.getElementById('vPlanningNav')||document.getElementById('planningPromo'))throw Error('Planning visible pendant sa mise en pause');
     if(!window.IFSI_PLANNING?.weeks.length)throw Error('Historique du planning indisponible');
     var infection=b.querySelector('[data-course74="Infections cutanées"]');
     if(infection?.dataset.courseUe!=='B1.3'||!b.querySelector('.v74-subgroup'))throw Error('Infections hors B1.3');
     if(grid.querySelectorAll('.v74-domain-group').length!==4||!grid.querySelector('[data-outside74]'))throw Error('Catalogue A–D ou accès hors catalogue absent');
     if(b.querySelectorAll('.v74-course-card').length!==n)throw Error('Comptage du domaine B incorrect');
     grid.querySelectorAll('.v74-course-card').forEach(function(card){
       if(!card.querySelector('.mku-thumbnail img.ifsi-course-picture'))throw Error('Cours sans illustration : '+card.dataset.course74);
     });
     if(extra)added.forEach(function(c){
       var card=Array.from(grid.querySelectorAll('.v74-course-card')).find(function(el){return el.dataset.course74===c.label});
       if(!card||card.closest('.v74-ue-group').querySelector('.v74-ue-code').textContent!=='UE '+c.ue.split('.')[0])throw Error('Futur cours mal classé : '+c.id);
       if(card.querySelector('.mku-thumbnail').dataset.thumbnailStatus!=='thematic')throw Error('Illustration automatique absente : '+c.id);
     });
   }
   try{
     window.IFSI_V74.showCourses();
     await new Promise(function(resolve){setTimeout(resolve,80)});
     assertCatalog(false);
     courses.push.apply(courses,added);
     api.resourcesForCourse=function(id){return added.some(function(c){return c.id===id})?
       {questions:[{id:id+'_q',courseId:id}],sheets:[],infographics:[],vocals:[]}:originalResources(id)};
     api.courseIdForLabel=function(label){return added.find(function(c){return c.label===label})?.id||originalId(label)};
     window.IFSI_V74.showCourses();
     await new Promise(function(resolve){setTimeout(resolve,80)});
     assertCatalog(true);
   }finally{
     courses.splice(originalLength);
     api.resourcesForCourse=originalResources;api.courseIdForLabel=originalId;
     window.IFSI_V74.showCourses();
     await new Promise(function(resolve){setTimeout(resolve,80)});
   }
   if(JSON.stringify(courses)!==before)throw Error('Métadonnées modifiées par le classement');
 }
 setTimeout(checkBoot,300);
 // Preserve the startup bound; the subsequent full-catalog exercises have their
 // own deadline and must not be confused with an incomplete application boot.
 setTimeout(function(){if(result.dataset.result==='pending'&&report.phase==='boot')fail('Délai dépassé au démarrage réel')},24000);
 setTimeout(function(){if(result.dataset.result==='pending')fail('Délai dépassé lors du contrôle de navigation complet')},75000);
})();
