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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.254'",timeout=30000)
    print('VERSION 8.30.254')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===6171')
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
    for key in ["ist_hors_vih_017","ist_hors_vih_018","ist_hors_vih_019","ist_hors_vih_020","ist_hors_vih_021","ist_hors_vih_022","ist_hors_vih_032","ist_hors_vih_034","ist_hors_vih_035","ist_hors_vih_037","ist_hors_vih_039","ist_hors_vih_040","ist_hors_vih_041","ist_hors_vih_042","ist_hors_vih_025","ist_hors_vih_026","ist_hors_vih_027","ist_hors_vih_028","ist_hors_vih_029","ist_hors_vih_030","ist_hors_vih_003","ist_hors_vih_004","ist_hors_vih_006","ist_hors_vih_036","ist_hors_vih_015","ist_hors_vih_050","ist_hors_vih_051","ist_hors_vih_053","ist_hors_vih_007","ist_hors_vih_044","ist_hors_vih_045","ist_hors_vih_046","ist_hors_vih_005","ist_hors_vih_008","ist_hors_vih_009","ist_hors_vih_011","ist_hors_vih_012","ist_hors_vih_010","ist_hors_vih_016","ist_hors_vih_043","ist_hors_vih_047","ist_hors_vih_048","ist_hors_vih_055","ist_hors_vih_058","ist_hors_vih_060","v820_ias_020","v820_ias_021","v820_ias_023","v820_ias_024","v820_ias_025","v820_ias_026","v820_ias_027","v820_ias_028","v820_ias_045","v820_ias_051","v820_ias_046","v820_ias_047","v820_ias_048","v820_ias_052","v820_ias_057","v820_ias_011","v820_ias_013","v820_ias_017","v820_ias_029","v820_ias_031","v820_ias_032","v820_ias_033","v820_ias_039","v820_ias_040","v820_ias_041","v820_ias_043","v820_ias_044","v820_ias_054","v820_ias_078","v820_ias_080","v820_ias_030","v820_ias_036","v820_ias_042","v820_ias_081","v820_iastd_002","v820_iastd_003","v820_iastd_005","v820_iastd_007","v820_iastd_029","v820_iastd_030","v820_iastd_031","v820_iastd_043","v820_iastd_032","v820_iastd_044","v820_iastd_033","v820_iastd_035","v820_iastd_037","v820_iastd_038","v820_iastd_039","v820_iastd_041","v820_iastd_046"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8554 QCM 6568 JUSTIFICATIONS 6171 RESERVES 48 CORRECTION 96/96')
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
