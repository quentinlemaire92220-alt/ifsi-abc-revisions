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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.251'",timeout=30000)
    print('VERSION 8.30.251')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===5921')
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
    for key in ["stoma_p01_003","stoma_p01_004","stoma_p01_005","stoma_p01_006","stoma_p01_007","stoma_p01_008","stoma_p01_009","stoma_p01_010","stoma_p01_014","stoma_p01_015","stoma_p01_017","stoma_p01_018","stoma_p01_020","stoma_p01_022","stoma_p01_024","stoma_p01_029","stoma_p01_030","stoma_p01_031","stoma_p01_034","stoma_p01_035","stoma_p01_036","stoma_p01_037","stoma_p01_039","stoma_p01_040","stoma_p01_041","stoma_p01_042","stoma_p01_043","stoma_p01_044","stoma_p01_047","stoma_p01_049","plaies_p1_001","plaies_p1_002","plaies_p1_003","plaies_p1_006","plaies_p1_009","plaies_p1_010","plaies_p1_014","plaies_p1_015","plaies_p1_017","plaies_p1_018","plaies_p1_020","plaies_p1_021","plaies_p1_022","plaies_p1_025","plaies_p1_030","plaies_p1_031","plaies_p1_033","plaies_p1_035","plaies_p1_036","plaies_p1_037","plaies_p1_038","plaies_p1_039","plaies_p1_044","plaies_p1_047","plaies_p1_048","plaies_p1_049","plaies_p1_050","v820_trauma_019","v820_trauma_020","v820_trauma_022","v820_trauma_023"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8551 QCM 6568 JUSTIFICATIONS 5921 RESERVES 48 CORRECTION 61/61')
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
