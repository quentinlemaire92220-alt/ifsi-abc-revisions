"""Contrôle ponctuel de la version étudiante sur Pages, sans modification de données distantes."""
import os
from playwright.sync_api import sync_playwright
site = 'https://quentinlemaire92220-alt.github.io/ifsi-abc-revisions/'
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path='/usr/bin/google-chrome', headless=True)
    context = b.new_context(service_workers='allow', viewport={'width':390,'height':844})
    context.route('**/*', lambda r: r.continue_() if r.request.url.startswith(site) or r.request.url.startswith('data:') else r.abort())
    p = context.new_page()
    context.on('requestfailed',lambda r:print('FAILED',r.url.split('?')[0],r.failure) if r.url.startswith(site) else None)
    context.on('response', lambda r:print('HTTP',r.status,r.url.split('?')[0]) if r.status>=400 and r.url.startswith(site) else None)
    p.on('pageerror',lambda e: print('ERROR',str(e)[:140]))
    p.goto(site,wait_until='domcontentloaded')
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.240'",timeout=30000)
    print('VERSION 8.30.240')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===5390')
    context.set_offline(True)
    p.evaluate("()=>begin([Q.find(q=>q.id==='droit_intro_003')])")
    assert not p.locator('#v75Confidence').count()
    p.locator('#choices input[value="2"]').check(timeout=4500)
    p.click('#valid')
    assert p.locator('#exp li.missed strong').all_text_contents()==['Oubli']*3
    assert p.locator('#exp li.incorrect strong').all_text_contents()==['Erreur']
    assert not any(p.locator('#exp li.excluded strong').all_text_contents())
    assert p.locator('#exp li p:visible').count()==4
    assert p.evaluate("IFSI_V75.getReviewState()['droit_intro_003'].intervalDays===1")
    print("CORRIGE SIMPLIFIE OK")
    for key in ["v820_histoire_002","v820_histoire_003","v820_histoire_004","v820_histoire_010","v820_histoire_011","v820_histoire_012","v820_histoire_013","v820_histoire_017","v820_histoire_018","v820_histoire_019","v820_histoire_024","v820_histoire_025","v820_histoire_027","v820_histoire_029","v820_histoire_030","v820_histoire_033","v820_histoire_036","v820_histoire_037","v820_histoire_038","v820_histoire_039","v820_histoire_041","v820_histoire_042","v820_histoire_044","v820_histoire_049","v820_histoire_050","a21_resp_p01_001","a21_resp_p01_002","a21_resp_p01_003","a21_resp_p01_005","a21_resp_p01_009","a21_resp_p01_011","a21_resp_p01_012","a21_resp_p01_013","a21_resp_p01_014","a21_resp_p01_019","a21_resp_p01_020","a21_resp_p01_021","a21_resp_p01_022","a21_resp_p01_024","a21_resp_p01_027","a21_resp_p01_028","a21_resp_p01_030","a21_resp_p01_032","a21_resp_p01_038","a21_resp_p01_040","a21_resp_p01_018","a21_resp_p01_043","droits_patients_p01_q026","droits_patients_p01_q036","droits_patients_p01_q046","droits_patients_p01_q065","droits_patients_p01_q085","droits_patients_p01_q001","droits_patients_p01_q002","droits_patients_p01_q007","droits_patients_p01_q010","droits_patients_p01_q015","droits_patients_p01_q025","droits_patients_p01_q003","droits_patients_p01_q006","droits_patients_p01_q019","droits_patients_p01_q028","droits_patients_p01_q032","droits_patients_p01_q043","droits_patients_p01_q045","droits_patients_p01_q054","droits_patients_p01_q055","droits_patients_p01_q057","droits_patients_p01_q059","droits_patients_p01_q024","droits_patients_p01_q063","droits_patients_p01_q068","droits_patients_p01_q070","droits_patients_p01_q075","droits_patients_p01_q082","droits_patients_p01_q083","droits_patients_p01_q103","droits_patients_p01_q089","droits_patients_p01_q090","droits_patients_p01_q091","droits_patients_p01_q094","droits_patients_p01_q097","droits_patients_p01_q102","droits_patients_p01_q105","vih_b13_20261027_002","vih_b13_20261027_031","vih_b13_20261027_033","v820_digest2_024","cellules_035","genetique_015","v820_a1p4_020","v820_trauma_021","homeostasie_058","diagnostic_virologie_013"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8540 QCM 6568 JUSTIFICATIONS 5390 RESERVES 48 CORRECTION 94/94')
    assert p.locator('#exp li p:visible').count()==0
    p.click('.qr-toggle')
    assert p.locator('#exp li p:visible').count()==5
    p.evaluate("""()=>{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_v7_mode','one');begin([Q.find(q=>q.id==='v820_cut_020')])}""")
    for vote in ['?', 'V', 'F', 'F', 'V']:
        p.click(f'[data-vote="{vote}"]')
    p.click('#valid')
    assert 'Doute' in p.inner_text('#exp')
    p.evaluate("""()=>{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_v7_mode','exam');begin(Q.slice(0,3))}""")
    p.click('#examFlag')
    p.click('#examMap button:nth-child(3)')
    assert '⚑' in p.inner_text('#examMap') and p.is_hidden('#exp')
    p.once('dialog',lambda d:d.accept())
    p.click('#valid')
    assert p.locator('#v7ExamReview li').count()==15
    print('3 MODES OK')
    b.close()
