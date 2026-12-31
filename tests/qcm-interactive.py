import http.server,threading,os,shutil
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN') or shutil.which('chromium'),args=['--no-sandbox','--no-proxy-server'])
 p=b.new_page(service_workers='allow',viewport={'width':390,'height':844});p.on('pageerror',lambda e: print(str(e)[:160]))
 p.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort())
 p.goto('http://127.0.0.1:'+str(srv.server_port)+'/');p.wait_for_timeout(3000)
 p.wait_for_function('()=>!!navigator.serviceWorker.controller',timeout=80000);p.reload();p.wait_for_timeout(2000)
 p.evaluate('()=>IFSI_QCM_ENSURE()')
 p.wait_for_function("Q.length>6000")
 assert p.evaluate("Q.length===6571 && qcmOnHold.size===45 && !Q.some(q=>qcmOnHold.has(q.id))")
 print("actifs",p.evaluate("Q.length"))
 print(p.evaluate('Array.from(document.querySelectorAll("button")).filter(b=>b.offsetWidth).map(b=>b.textContent.trim().slice(0,20)).slice(0,28)'))
 p.evaluate("document.querySelectorAll('button').forEach(b=>{if(b.offsetWidth && /Centre de révision/.test(b.innerText.trim()))b.click()})");p.wait_for_timeout(300)
 p.evaluate('IFSI_V8357_QCM.open()')
 p.set_default_timeout(5000)
 p.context.set_offline(True)
 for width in [1100,390,320]:
  p.set_viewport_size(dict(width=width,height=1600))
  p.evaluate("()=>{document.body.classList.toggle('v72-dark',innerWidth!==320);begin([Q.find(q=>q.id==='v820_cut_020')])}")
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  for j in [3,4]:p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  print(p.inner_text('#exp')[:135],order,flush=True)
  if os.getenv('QCM_PREVIEW'):p.locator('#quiz').screenshot(path=f'/tmp/ui{width}.png')
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert p.locator('#exp li p').count()==5
  assert p.locator('#choices').is_hidden()
  assert p.evaluate('''()=>Array.from(document.querySelectorAll('#exp li p')).every((el,i)=>el.textContent===session[0].rationales[+document.querySelectorAll('#choices input')[i].value])''')
  assert p.locator('#exp li p').first.is_hidden()
  p.click('.qr-toggle'); assert p.locator('#exp li p').first.is_visible()
  p.click('.qr-toggle'); assert p.locator('#exp li p').first.is_hidden()
  state=p.evaluate('JSON.stringify([st(),res])')
  p.click('.qr-retry')
  p.check('#exp input[value="0"]',force=True)
  p.click('.qr-check')
  assert 'À revoir' in p.inner_text('.qr-status')
  assert state==p.evaluate('JSON.stringify([st(),res])')
  assert p.locator('#v75ReviewNote').count()==1
 p.evaluate("""()=>begin([Q.find(q=>q.rationales && IFSI_QCM_FEEDBACK.choiceOrder(q,Q)?.some((v,i)=>v!==i))])""")
 order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
 assert sorted(order)==list(range(5)) and order!=sorted(order)
 correct=p.evaluate("session[0].answers")
 for j in correct:p.locator(f'#choices input[value="{j}"]').check(force=True)
 p.click('#valid')
 letters=', '.join('ABCDE'[i] for i,v in enumerate(order) if v in correct)
 assert 'Bonne réponse · '+letters in p.inner_text('.qr-status')
 reasons=p.evaluate('session[0].rationales')
 assert p.locator('#exp li p').all_text_contents()==[reasons[i] for i in order]
 rows=p.evaluate("Q.filter(q=>q.courseId==='systeme_respiratoire' && q.reviewSlides).map(q=>[q.id,IFSI_QCM_FEEDBACK.reasons(q),q.answers,q.choices])")
 assert len(rows)==46
 for key,why,correct,choices in rows:
  assert len(set(choices))==len(set(why))==5 and all(len(w)>25 for w in why) and 0<len(correct)<5,key
 print("Contrôle des 230 arguments et de l’ordre mélangé réussi")
 d1={f'D1_ENTRETIEN_INFIRMIER_{n:03}':27 for n in range(1,51)}
 d1.update({f'D1_RELATION_ECOUTE_{n:03}':60 for n in range(11,21)})
 items=p.evaluate("""ids=>Q.filter(q=>ids.includes(q.id)).map(q=>[q.id,q.choices,q.reviewSlides,IFSI_QCM_FEEDBACK.reasons(q)])""",list(d1))
 assert len(items)==len(d1)==60
 import re
 seen=set()
 for key,choices,refs,reasons in items:
  assert len(choices)==len(set(choices))==len(reasons)==5,key
  assert refs and all(1<=int(n)<=d1[key] for n in re.split(r'[,– ]+',refs)),key
  for reason in reasons:
   assert len(reason)>28 and reason not in seen and reason not in choices,key
   seen.add(reason)
 assert len(seen)==300
 p.evaluate("()=>begin([Q.find(q=>q.id==='D1_RELATION_ECOUTE_011')])")
 p.locator('#choices input[value="0"]').check(force=True)
 p.click('#valid')
 assert p.locator('#exp li p').count()==5
 p.click('.qr-recap summary')
 assert '22, 25, 27' in p.inner_text('.qr-recap')
 print("D1 – 60 QCM et 300 justifications distinctes, renvois contrôlés")
 additional=p.evaluate("""()=>Q.filter(q=>['d1_communication_td1','d1_relation_soignant_soigne_ecoute_active','competences_psychosociales','d1_posture_professionnelle_td2'].includes(q.courseId) && !q.vocabularyTermId && /^(D1_COMM_TD1_|D1_RELATION_ECOUTE_|D1_PORTER_20261209_|v820_cps_|D1_POSTURE_TD2_)/.test(q.id)).map(q=>[q.id,q.choices,q.answers,q.reviewSource||q.reviewSlides,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(additional)==218,len(additional)
 for key,choices,answers,ref,why in additional:
  assert ref and len(choices)==len(set(choices))==len(set(why))==5 and all(len(w)>26 for w in why),key
  if key=='v820_cps_014':
   assert 2 not in answers and 'relèvent du paraverbal' in choices[2] and 'non-verbal' in why[2]
  if key=='v820_cps_017':
   assert 3 not in answers and 'masquer' in choices[3] and 'réaction' in why[3]
 print('Communication, relation et compétences psychosociales – 218 questions contrôlées')
 tgs=p.evaluate("""()=>Q.filter(q=>/^a1_tgs_td_/.test(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(tgs)==40 and len(set(reason for _,_,_,why in tgs for reason in why))==200
 mixed=0
 for key,source,choices,why in tgs:
  assert source.startswith('UE A1 · TD 3') and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>0
 print('A1 : 40 QCM testés dont',mixed,'avec choix mélangés')
 yiki=p.evaluate("""()=>Q.filter(q=>["douleur_machado_001", "douleur_machado_002", "douleur_machado_003", "douleur_machado_004", "douleur_machado_005", "douleur_machado_006", "douleur_machado_007", "douleur_machado_008", "douleur_machado_009", "douleur_machado_010", "douleur_machado_011", "douleur_machado_012", "douleur_machado_013", "douleur_machado_014", "douleur_machado_015", "douleur_machado_016", "douleur_machado_017", "douleur_machado_018", "douleur_machado_019", "douleur_machado_020", "douleur_machado_021", "douleur_machado_022", "douleur_machado_023", "douleur_machado_024", "douleur_machado_025", "douleur_machado_026", "douleur_machado_027", "douleur_machado_028", "douleur_machado_029", "douleur_machado_030", "douleur_machado_031", "douleur_machado_032", "douleur_machado_033", "douleur_machado_034", "douleur_machado_035", "douleur_machado_036", "douleur_machado_037", "douleur_machado_038", "douleur_machado_039", "douleur_machado_040", "douleur_machado_041", "douleur_machado_042", "douleur_machado_043", "douleur_machado_044", "douleur_machado_045", "douleur_machado_046", "douleur_machado_047", "douleur_machado_048", "douleur_machado_049", "douleur_machado_050", "douleur_machado_051", "douleur_machado_052", "cdm2_177", "cdm2_197", "cdm2_200", "cdm_030"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==56 and len(set(reason for _,_,_,why in yiki for reason in why))==280
 mixed=0
 for key,source,choices,why in yiki:
  assert source.startswith(('B3 · C. Machado','Calcul vérifié')) and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=40
 print('R7 : 56 QCM testés dont',mixed,'avec choix mélangés')
 yiki=p.evaluate("""()=>Q.filter(q=>["gestion_stress_v149_001", "gestion_stress_v149_002", "gestion_stress_v149_003", "gestion_stress_v149_006", "gestion_stress_v149_010", "gestion_stress_v149_011", "gestion_stress_v149_015", "gestion_stress_v149_016", "gestion_stress_v149_017", "gestion_stress_v149_022", "gestion_stress_v149_023", "gestion_stress_v149_025", "gestion_stress_v149_028", "gestion_stress_v149_031", "gestion_stress_v149_035", "gestion_stress_v149_036", "gestion_stress_v149_037", "gestion_stress_v149_043", "gestion_stress_v149_046", "gestion_stress_v149_048", "gestion_stress_v149_050", "homeostasie_001", "homeostasie_003", "homeostasie_005", "homeostasie_007", "homeostasie_008", "homeostasie_009", "homeostasie_010", "homeostasie_011", "homeostasie_012", "homeostasie_013", "homeostasie_015", "homeostasie_020", "homeostasie_021", "homeostasie_022", "homeostasie_028", "homeostasie_029", "homeostasie_032", "homeostasie_033", "homeostasie_035", "homeostasie_036", "homeostasie_037", "homeostasie_043", "homeostasie_047", "homeostasie_049", "homeostasie_050", "homeostasie_051", "homeostasie_053", "homeostasie_055", "homeostasie_063", "homeostasie_064", "homeostasie_069", "droit_intro_002", "droit_intro_003", "droit_intro_004", "droit_intro_008", "droit_intro_010", "droit_intro_014", "droit_intro_019", "droit_intro_020", "droit_intro_024", "droit_intro_026", "droit_intro_030", "droit_intro_032", "droit_intro_034", "droit_intro_036", "droit_intro_039", "droit_intro_041", "droit_intro_042", "droit_intro_045", "droit_intro_046", "droit_intro_049", "droit_intro_050", "droit_intro_052", "droit_intro_057", "droit_intro_059", "droit_intro_060"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==77 and len(set(reason for _,_,_,why in yiki for reason in why))==385
 mixed=0
 for key,source,choices,why in yiki:
  assert source.startswith(('B1 · V. Petit','A2 · T. James','TD · Gestion')) and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=60
 print('R8 : 77 QCM testés dont',mixed,'avec choix mélangés')
 yiki=p.evaluate("""()=>Q.filter(q=>["v820_chirortho_006", "v820_chirortho_009", "v820_chirortho_013", "v820_chirortho_015", "v820_chirortho_025", "v820_chirortho_026", "v820_chirortho_027", "v820_chirortho_029", "v820_arthrose_010", "v820_arthrose_017", "v820_arthrose_024", "v820_arthrose_031", "v820_arthrose_032", "v820_arthrose_034", "v820_arthrose_036", "v820_arthrose_038", "droits_patients_p01_q023", "droits_patients_p01_q035", "droits_patients_p01_q042", "droits_patients_p01_q048", "droits_patients_p01_q058", "droits_patients_p01_q104", "genetique_003", "genetique_008", "genetique_028", "genetique_040", "genetique_048", "cellules_007", "cellules_033", "cellules_037", "cellules_044", "cellules_051", "biomolecules_062", "biomolecules_066", "biomolecules_084", "immunitaire_003", "immunitaire_004", "immunitaire_023", "immunitaire_027", "immunitaire_031", "immunitaire_035", "v820_loco_008", "v820_loco_047", "v820_micro_011", "v820_micro_012", "v820_micro_036", "v820_a1p3_015", "v820_a1p3_021", "v820_a1p3_028", "psychologie_sante_p01_006", "psychologie_sante_p01_010", "psychologie_sante_p01_016", "psychologie_sante_p01_033", "psychologie_sante_p01_056", "a21_resp_p01_015", "a21_resp_p01_023", "a21_resp_p01_039", "droits_patients_p01_q095", "droits_patients_p01_q101", "v820_ethique_016", "c11_s1_q051", "urinaire_037", "cardio_037", "cardio_043", "stoma_p01_013", "stoma_p01_023", "plaies_p1_026", "plaies_p1_045", "plaies_p1_046", "droits_patients_p01_q004", "plaies_p1_011", "resp_viral_001", "resp_viral_011", "resp_viral_019", "resp_viral_036", "resp_viral_044", "resp_viral_049", "pulm_bact_002", "pulm_bact_027", "pulm_bact_039", "pssm_p01_q020", "pssm_p01_q026", "pssm_p01_q045", "ps_q_005", "ps_q_024", "ps_q_041", "vih_b13_20261027_006", "vih_b13_20261027_014", "vih_b13_20261027_016", "v820_ias_009", "v820_rhuminf_011"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==91 and len(set(reason for _,_,_,why in yiki for reason in why))==455
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=72
 print('R9 : 91 QCM testés dont',mixed,'avec choix mélangés')
 visual=p.evaluate("()=>Q.filter(q=>/schéma (simplifié du cours|de la séance|de circulation pulmonaire)|proportions du schéma|dernières? diapositives?/i.test(q.question)).map(q=>q.id)")
 assert not visual,visual
 loco=p.evaluate("()=>Q.find(q=>q.id==='v820_loco_047')")
 assert 'innervation' in loco['question'] and all(' - ' in v for v in loco['choices']) and 'schéma' not in ' '.join(loco['rationales'])
 assert loco['answers']==[0,2,3]
 yiki=p.evaluate("""()=>Q.filter(q=>["v820_trauma_009", "v820_trauma_001", "v820_trauma_002", "v820_trauma_089", "v820_trauma_092", "v820_trauma_094", "v820_trauma_097", "v820_chirortho_016", "v820_chirortho_024", "ps_q_039", "ps_q_002", "ps_q_003", "ps_q_010", "ps_q_030", "ps_q_034", "ps_q_036", "ps_q_037", "ps_q_043", "ps_q_051", "ps_q_052", "stoma_p01_001", "stoma_p01_016", "stoma_p01_019", "stoma_p01_021"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==24 and len(set(reason for _,_,_,why in yiki for reason in why))==120
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=19
 print('R10 : 24 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R11. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["droits_patients_p01_q031", "droits_patients_p01_q053", "droits_patients_p01_q060", "droits_patients_p01_q072", "droits_patients_p01_q080", "pssm_p01_q024", "pssm_p01_q040", "pssm_p01_q002", "pssm_p01_q003", "pssm_p01_q004", "pssm_p01_q005", "pssm_p01_q006", "pssm_p01_q008", "pssm_p01_q018", "pssm_p01_q019", "pssm_p01_q032", "pssm_p01_q033", "pssm_p01_q043", "infections_urinaires_b1_031", "ist_hors_vih_049", "resp_viral_041", "resp_viral_005", "resp_viral_035", "resp_viral_038", "resp_viral_043", "resp_viral_045", "stoma_p01_012", "stoma_p01_032", "v820_loco_006", "v820_loco_007", "v820_loco_031", "v820_trauma_030", "v820_trauma_033", "v820_trauma_034", "v820_trauma_046", "v820_trauma_070", "v820_trauma_072", "v820_trauma_078", "v820_trauma_079", "v820_trauma_080", "v820_trauma_082", "v820_trauma_083", "v820_trauma_095", "diagnostic_bacteriologie_b1_052", "diagnostic_bacteriologie_b1_054", "physiopath_infections_029", "physiopath_infections_007", "physiopath_infections_008", "physiopath_infections_009", "physiopath_infections_010", "physiopath_infections_014", "physiopath_infections_019", "physiopath_infections_044", "physiopath_infections_046", "infections_urinaires_b1_003", "infections_urinaires_b1_005", "infections_urinaires_b1_043"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["droits_patients_p01_q031", "droits_patients_p01_q053", "droits_patients_p01_q060", "droits_patients_p01_q072", "droits_patients_p01_q080", "pssm_p01_q024", "pssm_p01_q040", "pssm_p01_q002", "pssm_p01_q003", "pssm_p01_q004", "pssm_p01_q005", "pssm_p01_q006", "pssm_p01_q008", "pssm_p01_q018", "pssm_p01_q019", "pssm_p01_q032", "pssm_p01_q033", "pssm_p01_q043", "infections_urinaires_b1_031", "ist_hors_vih_049", "resp_viral_041", "resp_viral_005", "resp_viral_035", "resp_viral_038", "resp_viral_043", "resp_viral_045", "stoma_p01_012", "stoma_p01_032", "v820_loco_006", "v820_loco_007", "v820_loco_031", "v820_trauma_030", "v820_trauma_033", "v820_trauma_034", "v820_trauma_046", "v820_trauma_070", "v820_trauma_072", "v820_trauma_078", "v820_trauma_079", "v820_trauma_080", "v820_trauma_082", "v820_trauma_083", "v820_trauma_095", "diagnostic_bacteriologie_b1_052", "diagnostic_bacteriologie_b1_054", "physiopath_infections_029", "physiopath_infections_007", "physiopath_infections_008", "physiopath_infections_009", "physiopath_infections_010", "physiopath_infections_014", "physiopath_infections_019", "physiopath_infections_044", "physiopath_infections_046", "infections_urinaires_b1_003", "infections_urinaires_b1_005", "infections_urinaires_b1_043"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==57 and len(set(reason for _,_,_,why in yiki for reason in why))==285
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=45
 print('R11 : 57 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R12. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["droits_patients_p01_q008", "droits_patients_p01_q014", "droits_patients_p01_q037", "droits_patients_p01_q050", "droits_patients_p01_q066", "droits_patients_p01_q069", "a21_resp_p01_041", "cellules_047", "genetique_027", "genetique_036", "genetique_041", "v820_a1p3_010", "psychologie_sante_p01_001", "psychologie_sante_p01_008", "psychologie_sante_p01_011", "psychologie_sante_p01_013", "immunitaire_009", "immunitaire_017", "nervous_042", "urinaire_023", "v820_micro_010", "v820_micro_021", "v820_rhuminf_025", "v820_brules_010", "v820_brules_029", "plaies_p1_019", "virus_043", "virus_049", "pssm_p02_q024", "diagnostic_bacteriologie_b1_017", "diagnostic_bacteriologie_b1_008", "diagnostic_virologie_001", "diagnostic_virologie_032", "resp_viral_039", "resp_viral_042", "pulm_bact_010", "pulm_bact_014", "ist_hors_vih_033", "vih_b13_20261027_022", "vih_b13_20261027_036", "vih_b13_20261027_038"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["droits_patients_p01_q008", "droits_patients_p01_q014", "droits_patients_p01_q037", "droits_patients_p01_q050", "droits_patients_p01_q066", "droits_patients_p01_q069", "a21_resp_p01_041", "cellules_047", "genetique_027", "genetique_036", "genetique_041", "v820_a1p3_010", "psychologie_sante_p01_001", "psychologie_sante_p01_008", "psychologie_sante_p01_011", "psychologie_sante_p01_013", "immunitaire_009", "immunitaire_017", "nervous_042", "urinaire_023", "v820_micro_010", "v820_micro_021", "v820_rhuminf_025", "v820_brules_010", "v820_brules_029", "plaies_p1_019", "virus_043", "virus_049", "pssm_p02_q024", "diagnostic_bacteriologie_b1_017", "diagnostic_bacteriologie_b1_008", "diagnostic_virologie_001", "diagnostic_virologie_032", "resp_viral_039", "resp_viral_042", "pulm_bact_010", "pulm_bact_014", "ist_hors_vih_033", "vih_b13_20261027_022", "vih_b13_20261027_036", "vih_b13_20261027_038"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==41 and len(set(reason for _,_,_,why in yiki for reason in why))==205
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=32
 print('R12 : 41 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R13. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["pharmaco_004", "pharmaco_005", "pharmaco_011", "pharmaco_033", "pharmaco_037", "pharmaco_039", "pharmaco_045", "pharmaco_046", "pharmaco_050", "pharmaco_051", "pharmaco_060", "pharmaco_029", "pharmaco_047", "fievre_palu_20261027_001", "fievre_palu_20261027_005", "v820_neuinf_012", "v820_neuinf_018", "v820_neuinf_038", "v820_neuinf_040", "ps_q_022", "ps_q_057", "resp_viral_028", "ps_q_063", "ps_q_004", "ps_q_012", "ps_q_023", "ps_q_025", "ps_q_046", "ps_q_047", "ps_q_048", "ps_q_050", "ps_q_054", "ps_q_058", "ps_q_059", "ps_q_060", "ps_q_062", "v820_ias_018", "pssm_p02_q027", "pssm_p02_q030"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["pharmaco_004", "pharmaco_005", "pharmaco_011", "pharmaco_033", "pharmaco_037", "pharmaco_039", "pharmaco_045", "pharmaco_046", "pharmaco_050", "pharmaco_051", "pharmaco_060", "pharmaco_029", "pharmaco_047", "fievre_palu_20261027_001", "fievre_palu_20261027_005", "v820_neuinf_012", "v820_neuinf_018", "v820_neuinf_038", "v820_neuinf_040", "ps_q_022", "ps_q_057", "resp_viral_028", "ps_q_063", "ps_q_004", "ps_q_012", "ps_q_023", "ps_q_025", "ps_q_046", "ps_q_047", "ps_q_048", "ps_q_050", "ps_q_054", "ps_q_058", "ps_q_059", "ps_q_060", "ps_q_062", "v820_ias_018", "pssm_p02_q027", "pssm_p02_q030"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==39 and len(set(reason for _,_,_,why in yiki for reason in why))==195
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=31
 print('R13 : 39 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R14. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["pharmaco_051", "pharmaco_001", "pharmaco_003", "pharmaco_006", "pharmaco_008", "pharmaco_009", "pharmaco_012", "pharmaco_016", "pharmaco_018", "pharmaco_025", "pharmaco_027", "pharmaco_028", "pharmaco_030", "pharmaco_035", "pharmaco_036", "pharmaco_038", "pharmaco_040", "pharmaco_041", "pharmaco_043", "pharmaco_044", "pharmaco_048", "pharmaco_049", "pharmaco_052", "pharmaco_053", "pharmaco_055", "pharmaco_056", "pharmaco_057", "pharmaco_zip_064", "pharmaco_zip_065", "pharmaco_zip_067", "v820_iastd_042", "v820_trauma_091"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["pharmaco_051", "pharmaco_001", "pharmaco_003", "pharmaco_006", "pharmaco_008", "pharmaco_009", "pharmaco_012", "pharmaco_016", "pharmaco_018", "pharmaco_025", "pharmaco_027", "pharmaco_028", "pharmaco_030", "pharmaco_035", "pharmaco_036", "pharmaco_038", "pharmaco_040", "pharmaco_041", "pharmaco_043", "pharmaco_044", "pharmaco_048", "pharmaco_049", "pharmaco_052", "pharmaco_053", "pharmaco_055", "pharmaco_056", "pharmaco_057", "pharmaco_zip_064", "pharmaco_zip_065", "pharmaco_zip_067", "v820_iastd_042", "v820_trauma_091"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==32 and len(set(reason for _,_,_,why in yiki for reason in why))==160
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=25
 print('R14 : 32 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R15. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["vih_b13_20261027_039", "fievre_palu_20261027_020", "droits_patients_p01_q087", "urinaire_003", "urinaire_005", "urinaire_006", "urinaire_009", "urinaire_012", "urinaire_024", "urinaire_030", "urinaire_033", "urinaire_035", "urinaire_036", "urinaire_040", "urinaire_042", "urinaire_045", "endocrinien_002", "endocrinien_007", "endocrinien_015", "endocrinien_022", "endocrinien_023", "psychologie_sante_p01_003", "psychologie_sante_p01_007", "psychologie_sante_p01_009", "psychologie_sante_p01_017", "psychologie_sante_p01_027", "psychologie_sante_p01_030", "psychologie_sante_p01_031", "psychologie_sante_p01_037", "psychologie_sante_p01_047", "psychologie_sante_p01_048", "psychologie_sante_p01_051", "psychologie_sante_p01_052", "psychologie_sante_p01_053", "psychologie_sante_p01_059", "psychologie_sante_p01_060"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["vih_b13_20261027_039", "fievre_palu_20261027_020", "droits_patients_p01_q087", "urinaire_003", "urinaire_005", "urinaire_006", "urinaire_009", "urinaire_012", "urinaire_024", "urinaire_030", "urinaire_033", "urinaire_035", "urinaire_036", "urinaire_040", "urinaire_042", "urinaire_045", "endocrinien_002", "endocrinien_007", "endocrinien_015", "endocrinien_022", "endocrinien_023", "psychologie_sante_p01_003", "psychologie_sante_p01_007", "psychologie_sante_p01_009", "psychologie_sante_p01_017", "psychologie_sante_p01_027", "psychologie_sante_p01_030", "psychologie_sante_p01_031", "psychologie_sante_p01_037", "psychologie_sante_p01_047", "psychologie_sante_p01_048", "psychologie_sante_p01_051", "psychologie_sante_p01_052", "psychologie_sante_p01_053", "psychologie_sante_p01_059", "psychologie_sante_p01_060"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==36 and len(set(reason for _,_,_,why in yiki for reason in why))==180
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=28
 print('R15 : 36 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R16. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["ps_q_006", "ps_q_007", "ps_q_008", "ps_q_009", "ps_q_011", "ps_q_013", "ps_q_014", "ps_q_015", "ps_q_016", "ps_q_017", "ps_q_018", "ps_q_019", "ps_q_020", "ps_q_021", "ps_q_026", "ps_q_027", "ps_q_028", "ps_q_029", "ps_q_031", "ps_q_032", "ps_q_033", "ps_q_035", "ps_q_038", "ps_q_040", "ps_q_042", "ps_q_044", "ps_q_045", "ps_q_049", "ps_q_053", "ps_q_055", "ps_q_056", "ps_q_061", "ps_q_064", "diarrhees_infectieuses_q035", "v820_a1p3_004", "v820_a1p3_008", "v820_a1p3_011", "v820_a1p3_014", "v820_a1p3_016", "v820_a1p3_017", "v820_a1p3_020", "v820_a1p3_025", "v820_a1p3_026", "v820_a1p3_029", "v820_a1p4_001", "v820_a1p4_003"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["ps_q_006", "ps_q_007", "ps_q_008", "ps_q_009", "ps_q_011", "ps_q_013", "ps_q_014", "ps_q_015", "ps_q_016", "ps_q_017", "ps_q_018", "ps_q_019", "ps_q_020", "ps_q_021", "ps_q_026", "ps_q_027", "ps_q_028", "ps_q_029", "ps_q_031", "ps_q_032", "ps_q_033", "ps_q_035", "ps_q_038", "ps_q_040", "ps_q_042", "ps_q_044", "ps_q_045", "ps_q_049", "ps_q_053", "ps_q_055", "ps_q_056", "ps_q_061", "ps_q_064", "diarrhees_infectieuses_q035", "v820_a1p3_004", "v820_a1p3_008", "v820_a1p3_011", "v820_a1p3_014", "v820_a1p3_016", "v820_a1p3_017", "v820_a1p3_020", "v820_a1p3_025", "v820_a1p3_026", "v820_a1p3_029", "v820_a1p4_001", "v820_a1p4_003"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==46 and len(set(reason for _,_,_,why in yiki for reason in why))==230
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=36
 print('R16 : 46 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R17. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["v820_a1p4_007", "v820_a1p4_013", "v820_a1p4_014", "v820_a1p4_016", "v820_a1p4_017", "v820_a1p4_019", "v820_a1p4_026", "v820_a1p4_028", "v820_a1p4_031", "v820_a1p4_034", "v820_a1p4_038", "v820_epist_001", "v820_epist_008", "v820_epist_012", "v820_epist_019", "v820_epist_024", "v820_epist_029", "v820_epist_031", "v820_epist_032", "v820_epist_033", "v820_epist_034", "v820_epist_036", "v820_epist_037"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["v820_a1p4_007", "v820_a1p4_013", "v820_a1p4_014", "v820_a1p4_016", "v820_a1p4_017", "v820_a1p4_019", "v820_a1p4_026", "v820_a1p4_028", "v820_a1p4_031", "v820_a1p4_034", "v820_a1p4_038", "v820_epist_001", "v820_epist_008", "v820_epist_012", "v820_epist_019", "v820_epist_024", "v820_epist_029", "v820_epist_031", "v820_epist_032", "v820_epist_033", "v820_epist_034", "v820_epist_036", "v820_epist_037"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==23 and len(set(reason for _,_,_,why in yiki for reason in why))==115
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=18
 print('R17 : 23 QCM testés dont',mixed,'avec choix mélangés')
 # Relecture R18. Vérifier les éléments réellement servis, avant le mélange des réponses.
 for qid,stem,choices,answers,why,source in p.evaluate('()=>Q.filter(q=>["stoma_p01_002", "stoma_p01_011", "niveaux_organisation_001", "niveaux_organisation_005", "niveaux_organisation_009", "niveaux_organisation_011", "niveaux_organisation_012", "niveaux_organisation_019", "niveaux_organisation_020", "niveaux_organisation_021", "niveaux_organisation_022", "niveaux_organisation_025", "niveaux_organisation_029", "niveaux_organisation_033", "niveaux_organisation_034", "niveaux_organisation_036", "biomolecules_035", "biomolecules_036", "biomolecules_050", "biomolecules_051", "biomolecules_054", "biomolecules_055", "biomolecules_056", "biomolecules_061", "biomolecules_080", "biomolecules_081", "biomolecules_090", "biomolecules_100", "genetique_004", "genetique_005", "genetique_009", "genetique_017", "genetique_019", "genetique_020", "genetique_032", "genetique_037", "genetique_043", "cellules_009", "cellules_010", "cellules_011", "cellules_013", "cellules_027", "cellules_028", "cellules_029", "cellules_032", "cellules_036", "cellules_038", "cellules_039", "cellules_048", "cellules_049", "cellules_058", "nervous_001", "nervous_004", "nervous_016", "nervous_040", "nervous_047", "cellules_074", "repro_016", "repro_017", "repro_027", "repro_033", "repro_034", "repro_042", "v820_digest2_005", "v820_digest2_007", "v820_digest2_011", "v820_digest2_017", "v820_digest2_023", "v820_digest2_031", "v820_digest2_038", "v820_digest2_050"].includes(q.id)).map(q=>[q.id,q.question,q.choices,q.answers,q.rationales,q.reviewSource])'):
  assert stem.endswith('?') and len(set(choices))==5 and len(set(why))==5 and source, qid
  assert 0<len(answers)<5 and all(0<=idx<5 for idx in answers),qid
  assert all(len(reason.split())>=6 for reason in why),qid
 yiki=p.evaluate("""()=>Q.filter(q=>["stoma_p01_002", "stoma_p01_011", "niveaux_organisation_001", "niveaux_organisation_005", "niveaux_organisation_009", "niveaux_organisation_011", "niveaux_organisation_012", "niveaux_organisation_019", "niveaux_organisation_020", "niveaux_organisation_021", "niveaux_organisation_022", "niveaux_organisation_025", "niveaux_organisation_029", "niveaux_organisation_033", "niveaux_organisation_034", "niveaux_organisation_036", "biomolecules_035", "biomolecules_036", "biomolecules_050", "biomolecules_051", "biomolecules_054", "biomolecules_055", "biomolecules_056", "biomolecules_061", "biomolecules_080", "biomolecules_081", "biomolecules_090", "biomolecules_100", "genetique_004", "genetique_005", "genetique_009", "genetique_017", "genetique_019", "genetique_020", "genetique_032", "genetique_037", "genetique_043", "cellules_009", "cellules_010", "cellules_011", "cellules_013", "cellules_027", "cellules_028", "cellules_029", "cellules_032", "cellules_036", "cellules_038", "cellules_039", "cellules_048", "cellules_049", "cellules_058", "nervous_001", "nervous_004", "nervous_016", "nervous_040", "nervous_047", "cellules_074", "repro_016", "repro_017", "repro_027", "repro_033", "repro_034", "repro_042", "v820_digest2_005", "v820_digest2_007", "v820_digest2_011", "v820_digest2_017", "v820_digest2_023", "v820_digest2_031", "v820_digest2_038", "v820_digest2_050"].includes(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==71 and len(set(reason for _,_,_,why in yiki for reason in why))==355
 mixed=0
 for key,source,choices,why in yiki:
  assert source and ' · ' in source and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=56
 print('R18 : 71 QCM testés dont',mixed,'avec choix mélangés')
 yiki=p.evaluate("""()=>Q.filter(q=>/^(v820_vitals_|D1_BIENTRAITANCE_P01_)/.test(q.id)).map(q=>[q.id,q.reviewSource,q.choices,IFSI_QCM_FEEDBACK.reasons(q)])""")
 assert len(yiki)==90 and len(set(reason for _,_,_,why in yiki for reason in why))==450
 mixed=0
 for key,source,choices,why in yiki:
  assert source.startswith(('D1 · La bientraitance','B3 · TD Les paramètres','B3 · TD Paramètres vitaux, p.')) and len(set(choices))==len(why)==5
  p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
  order=p.locator('#choices input').evaluate_all("els=>els.map(e=>+e.value)")
  assert sorted(order)==list(range(5)),key
  mixed+=int(order!=sorted(order))
  for j in p.evaluate("session[0].answers"):p.locator(f'#choices input[value="{j}"]').check(force=True)
  p.click('#valid')
  assert 'Bonne réponse' in p.inner_text('.qr-status'),key
  assert p.locator('#exp li p').all_text_contents()==[why[j] for j in order],key
 assert mixed>=80
 print('D1 et B3 : 90 QCM testés dont',mixed,'avec choix mélangés')
 p.evaluate("""()=>{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_v7_mode','exam');begin([Q.find(q=>q.id==='v820_cut_020')])}""")
 assert p.locator('#exp li').count()==0 and p.locator('#qcmTerms').is_hidden()
 for j in [3,4]:p.locator(f'#choices input[value="{j}"]').check(force=True)
 p.evaluate("()=>validateQ()");p.wait_for_timeout(400)
 print('exam',p.locator('#v7ExamReview li p').count())
 assert p.locator('#v7ExamReview li p').count()==5
 p.set_default_timeout(3000)
 assert p.eval_on_selector('#v8357Mode','e=>e.value')=='train'
 assert p.locator('#v8357Mode option').count()==3
 p.context.set_offline(True)
 for width in [390,320,1100]:
  p.set_viewport_size(dict(width=width,height=1000))
  def start(mode):
   p.evaluate("""mode=>{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_v7_mode',mode);begin([Q.find(q=>q.id==='v820_cut_020'),Q.find(q=>q.answers.length===1&&q.choices.length===5&&q.rationales),Q.find(q=>q.reviewSlides&&q.rationales)])}""",mode)
  start('one')
  assert p.is_hidden('#choices') and p.is_disabled('#valid')
  p.click('[data-vote="?"]')
  p.evaluate("window.resumeSession()")
  p.wait_for_timeout(200)
  assert '?' in p.inner_text('.qrSteps')
  for k in range(4):p.click('[data-vote="F"]')
  p.click('#valid')
  assert 'Doute' in p.inner_text('#exp') and p.evaluate('res[0]===false')
  p.click('#next')
  for k in range(5):
   vote=p.evaluate("k=>session[i].answers.includes(+document.querySelectorAll('#choices input')[k].value)?'V':'F'",k)
   p.click(f'[data-vote="{vote}"]')
  p.click('#valid')
  assert p.evaluate('res[1]===true')
  start('exam')
  assert p.is_hidden('#qrOne') and p.is_hidden('#exp')
  p.locator('#choices input').first.check(force=True)
  p.click('#examFlag')
  p.click('#examMap button:nth-child(3)')
  p.evaluate('window.resumeSession()')
  p.wait_for_timeout(250)
  assert p.evaluate('i===2') and '⚑' in p.inner_text('#examMap')
  p.click('#examMap button:first-child')
  assert p.locator('#choices input:checked').count()==1
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.click('#examMap button:nth-child(3)')
  p.once('dialog',lambda d:d.accept())
  p.click('#valid')
  assert p.locator('#v7ExamReview details').count()>=3
  assert 'Diapositives' in p.text_content('#v7ExamReview')
  start('train')
  assert not p.locator('#v75Confidence').count()
  assert p.is_hidden('#examTools') and p.is_visible('#choices')
  p.locator('#choices input').first.check(force=True)
  p.click('#valid')
  assert p.locator('#exp li p:visible').count()==p.locator('#exp li.missed,#exp li.incorrect').count()
  assert not any(p.locator('#exp li.correct strong,#exp li.excluded strong').all_text_contents())
  assert all(t=='Oubli' for t in p.locator('#exp li.missed strong').all_text_contents())
  assert all(t=='Erreur' for t in p.locator('#exp li.incorrect strong').all_text_contents())
  p.locator('.qr-detail').first.click()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  print('3 modes OK',width)
 b.close()
