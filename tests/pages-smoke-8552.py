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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.252'",timeout=30000)
    print('VERSION 8.30.252')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===5999')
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
    for key in ["v820_a1p3_001","v820_a1p3_002","v820_a1p3_003","v820_a1p3_005","v820_a1p3_006","v820_a1p3_007","v820_a1p3_009","v820_a1p3_019","v820_a1p3_022","v820_a1p3_023","v820_a1p3_024","v820_a1p3_027","v820_a1p3_012","v820_a1p3_013","v820_a1p4_002","v820_a1p4_005","v820_a1p4_006","v820_a1p4_008","v820_a1p4_012","v820_a1p4_015","v820_a1p4_018","v820_a1p4_021","v820_a1p4_022","v820_a1p4_023","v820_a1p4_025","v820_a1p4_027","v820_a1p4_029","v820_a1p4_030","v820_a1p4_032","v820_a1p4_033","v820_a1p4_035","v820_a1p4_036","v820_a1p4_037","v820_epist_002","v820_epist_006","v820_epist_007","v820_epist_009","v820_epist_013","v820_epist_016","v820_epist_017","v820_epist_023","v820_epist_026","v820_epist_027","v820_epist_028","v820_epist_035","v820_epist_040","v820_epist_041","v820_epist_011","v820_epist_021","v820_epist_018","v820_epist_045","v820_epist_046","v820_epist_025","v820_epist_015","v820_epist_043","v820_epist_044","v820_a1p4_011","v820_epist_014","v820_epist_038","v820_brules_004","v820_brules_007","v820_brules_009","v820_brules_011","v820_brules_014","v820_brules_016","v820_brules_017","v820_brules_019","v820_brules_021","v820_brules_022","v820_brules_023","v820_brules_027","v820_brules_031","v820_brules_033","v820_brules_035","v820_brules_037","v820_brules_038","v820_brules_024","v820_brules_025"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8552 QCM 6568 JUSTIFICATIONS 5999 RESERVES 48 CORRECTION 78/78')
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
