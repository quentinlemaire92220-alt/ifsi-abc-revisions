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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.244'",timeout=30000)
    print('VERSION 8.30.244')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===5586')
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
    for key in ["repro_001","repro_002","repro_003","repro_004","repro_005","repro_006","repro_007","repro_008","repro_009","repro_011","repro_012","repro_013","repro_014","repro_015","repro_018","repro_019","repro_020","repro_010","repro_021","repro_022","repro_023","repro_024","repro_026","repro_028","repro_029","repro_030","repro_031","repro_035","repro_036","repro_037","repro_038","repro_039","repro_040","repro_041","repro_043","repro_044","repro_045","repro_046","repro_047","repro_048","repro_050","homeostasie_002","homeostasie_006","homeostasie_014","homeostasie_016","homeostasie_017","homeostasie_018","homeostasie_019","homeostasie_024","homeostasie_026","homeostasie_027","homeostasie_030","homeostasie_031","homeostasie_034","homeostasie_038","homeostasie_039","homeostasie_040","homeostasie_042","homeostasie_044","homeostasie_045","homeostasie_052","homeostasie_057","homeostasie_059","homeostasie_060","homeostasie_061","homeostasie_062","homeostasie_065","homeostasie_066","homeostasie_067","homeostasie_068","urinaire_001","urinaire_002","urinaire_004","urinaire_007","urinaire_008","urinaire_010","urinaire_013","urinaire_016","urinaire_017","urinaire_018","urinaire_019","urinaire_020","urinaire_021","urinaire_022","urinaire_025","urinaire_026","urinaire_027","urinaire_028","urinaire_029","urinaire_031","urinaire_032","urinaire_038","urinaire_039","urinaire_041","urinaire_043","urinaire_044","endocrinien_001","endocrinien_003","endocrinien_004","endocrinien_005","endocrinien_006","endocrinien_008","endocrinien_009","endocrinien_010","endocrinien_011","endocrinien_012","endocrinien_013","endocrinien_014","endocrinien_016","endocrinien_017","endocrinien_018","endocrinien_019","endocrinien_020","endocrinien_021","endocrinien_024","endocrinien_025","endocrinien_026","endocrinien_027","endocrinien_028","endocrinien_029","endocrinien_030","endocrinien_031","endocrinien_032","endocrinien_033","endocrinien_035","endocrinien_036","endocrinien_037","endocrinien_038","endocrinien_039","endocrinien_040","genetique_001","genetique_006","genetique_010","genetique_011","genetique_012","genetique_014","genetique_016","genetique_021","genetique_022","genetique_023","genetique_024","genetique_025","genetique_026","genetique_029","genetique_030","genetique_031","genetique_033","genetique_034","genetique_035","genetique_038","genetique_042","genetique_044","genetique_045","genetique_047","genetique_049","genetique_050","nervous_002","nervous_003","nervous_005","nervous_006","nervous_009","nervous_010","nervous_011","nervous_012","nervous_013","nervous_014","nervous_015","nervous_017","nervous_018","nervous_019","nervous_020","nervous_021","nervous_022","nervous_023","nervous_024","nervous_025","nervous_026","nervous_027","nervous_028","nervous_029","nervous_030","nervous_031","nervous_032","nervous_033","nervous_034","nervous_035","nervous_036","nervous_037","nervous_038","nervous_039","nervous_041","nervous_043","nervous_045","nervous_046","nervous_044","nervous_008"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8544 QCM 6568 JUSTIFICATIONS 5586 RESERVES 48 CORRECTION 196/196')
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
