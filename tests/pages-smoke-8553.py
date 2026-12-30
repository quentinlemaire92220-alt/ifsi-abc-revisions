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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.253'",timeout=30000)
    print('VERSION 8.30.253')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===6075')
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
    for key in ["immunitaire_006","immunitaire_007","immunitaire_008","immunitaire_010","immunitaire_011","immunitaire_014","immunitaire_015","immunitaire_016","immunitaire_018","immunitaire_019","immunitaire_020","immunitaire_024","immunitaire_026","immunitaire_028","immunitaire_032","immunitaire_039","virus_001","virus_004","virus_006","virus_007","virus_008","virus_012","virus_017","virus_021","virus_023","virus_032","virus_033","virus_034","virus_035","virus_036","virus_037","virus_038","virus_041","virus_044","virus_048","virus_050","virus_015","virus_019","virus_022","virus_027","virus_039","virus_042","virus_045","virus_046","vih_b13_20261027_005","vih_b13_20261027_012","vih_b13_20261027_015","vih_b13_20261027_020","vih_b13_20261027_023","vih_b13_20261027_024","vih_b13_20261027_025","vih_b13_20261027_028","vih_b13_20261027_037","vih_b13_20261027_042","vih_b13_20261027_050","vih_b13_20261027_049","infections_urinaires_b1_001","infections_urinaires_b1_002","infections_urinaires_b1_004","infections_urinaires_b1_006","infections_urinaires_b1_007","infections_urinaires_b1_008","infections_urinaires_b1_009","infections_urinaires_b1_010","infections_urinaires_b1_011","infections_urinaires_b1_015","infections_urinaires_b1_017","infections_urinaires_b1_019","infections_urinaires_b1_021","infections_urinaires_b1_022","infections_urinaires_b1_023","infections_urinaires_b1_024","infections_urinaires_b1_025","infections_urinaires_b1_026","infections_urinaires_b1_029","infections_urinaires_b1_039"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8553 QCM 6568 JUSTIFICATIONS 6075 RESERVES 48 CORRECTION 76/76')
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
