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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.256'",timeout=30000)
    print('VERSION 8.30.256')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===6307')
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
    for key in ["infections_urinaires_b1_013","infections_urinaires_b1_016","infections_urinaires_b1_020","infections_urinaires_b1_058","infections_urinaires_b1_060","infections_urinaires_b1_032","infections_urinaires_b1_038","infections_urinaires_b1_056","infections_urinaires_b1_057","infections_urinaires_b1_040","infections_urinaires_b1_041","infections_urinaires_b1_042","infections_urinaires_b1_046","infections_urinaires_b1_047","infections_urinaires_b1_051","infections_urinaires_b1_059","infections_urinaires_b1_045","v820_ias_060","v820_ias_061","v820_ias_062","v820_ias_063","v820_ias_064","v820_ias_066","v820_ias_067","v820_ias_069","v820_ias_072","v820_ias_076","v820_iastd_020","c11_s1_q039","c11_s1_q040","physiopath_infections_035","parasites_champignons_044","diagnostic_bacteriologie_b1_040","diagnostic_bacteriologie_b1_031","diagnostic_bacteriologie_b1_034","v820_iastd_018","v820_iastd_019","v820_iastd_027","v820_iastd_028","v820_iastd_034","v820_iastd_045","droits_patients_p01_q062","droits_patients_p01_q078","diagnostic_bacteriologie_b1_015","diagnostic_bacteriologie_b1_016","diagnostic_bacteriologie_b1_018","diagnostic_bacteriologie_b1_004","diagnostic_bacteriologie_b1_035","parasites_champignons_017","parasites_champignons_019","parasites_champignons_027","parasites_champignons_060","physiopath_infections_039","v820_iastd_014","v820_iastd_047","v820_iastd_049"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8556 QCM 6568 JUSTIFICATIONS 6307 RESERVES 48 CORRECTION 56/56')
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
