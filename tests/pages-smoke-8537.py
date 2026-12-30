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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.237'",timeout=30000)
    print('VERSION 8.30.237')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===5296')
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
    for key in ["droit_intro_001","droit_intro_006","droit_intro_007","droit_intro_009","droit_intro_013","droit_intro_015","droit_intro_016","droit_intro_017","droit_intro_018","droit_intro_022","droit_intro_023","droit_intro_025","droit_intro_027","droit_intro_028","droit_intro_033","droit_intro_035","droit_intro_037","droit_intro_038","droit_intro_040","droit_intro_043","droit_intro_044","droit_intro_047","droit_intro_048","droit_intro_051","droit_intro_053","droit_intro_054","droit_intro_055","droit_intro_056","v820_arthrose_002","v820_arthrose_003","v820_arthrose_004","v820_arthrose_006","v820_arthrose_008","v820_arthrose_011","v820_arthrose_013","v820_arthrose_015","v820_arthrose_016","v820_arthrose_019","v820_arthrose_021","v820_arthrose_022","v820_arthrose_023","v820_arthrose_025","v820_arthrose_026","v820_arthrose_028","v820_arthrose_029","v820_arthrose_030","v820_arthrose_037","v820_arthrose_039","v820_arthrose_040","v820_chirortho_001","v820_chirortho_002","v820_chirortho_003","v820_chirortho_004","v820_chirortho_005","v820_chirortho_008","v820_chirortho_011","v820_chirortho_014","v820_chirortho_018","v820_chirortho_020","v820_chirortho_028","v820_chirortho_030","v820_rhuminf_003","v820_rhuminf_006","v820_rhuminf_009","v820_rhuminf_018","v820_rhuminf_020","v820_rhuminf_021","v820_rhuminf_026","v820_rhuminf_028","v820_rhuminf_029","v820_rhuminf_030","v820_rhuminf_032","v820_rhuminf_033","v820_rhuminf_034","v820_rhuminf_035","v820_rhuminf_036","v820_micro_002","v820_micro_009","v820_micro_013","v820_micro_014","v820_micro_015","v820_micro_016","v820_micro_017","v820_micro_018","v820_micro_019","v820_micro_022","v820_micro_023","v820_micro_026","v820_micro_027","v820_micro_028","v820_micro_030","v820_micro_031","v820_micro_032","v820_micro_034","v820_micro_038","v820_micro_040","v820_micro_041","v820_micro_042","v820_micro_043"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8537 QCM 6568 JUSTIFICATIONS 5296 RESERVES 48 CORRECTION 99/99')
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
