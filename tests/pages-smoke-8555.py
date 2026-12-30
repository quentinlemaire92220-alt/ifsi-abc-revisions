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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.255'",timeout=30000)
    print('VERSION 8.30.255')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===6251')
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
    for key in ["diagnostic_virologie_002","diagnostic_virologie_003","diagnostic_virologie_004","diagnostic_virologie_005","diagnostic_virologie_006","diagnostic_virologie_034","diagnostic_virologie_042","diagnostic_virologie_044","diagnostic_virologie_045","diagnostic_virologie_046","diagnostic_virologie_048","diagnostic_virologie_049","diagnostic_bacteriologie_b1_051","parasites_champignons_004","parasites_champignons_007","parasites_champignons_008","parasites_champignons_009","parasites_champignons_011","parasites_champignons_012","parasites_champignons_013","parasites_champignons_030","parasites_champignons_036","parasites_champignons_038","parasites_champignons_041","parasites_champignons_043","parasites_champignons_048","parasites_champignons_050","parasites_champignons_031","parasites_champignons_032","physiopath_infections_001","physiopath_infections_002","physiopath_infections_003","physiopath_infections_005","physiopath_infections_041","physiopath_infections_042","physiopath_infections_043","physiopath_infections_048","physiopath_infections_006","physiopath_infections_011","physiopath_infections_012","physiopath_infections_013","physiopath_infections_015","physiopath_infections_016","physiopath_infections_018","physiopath_infections_020","physiopath_infections_021","physiopath_infections_022","physiopath_infections_023","physiopath_infections_025","physiopath_infections_032","physiopath_infections_034","physiopath_infections_037","physiopath_infections_038","physiopath_infections_050","pulm_bact_018","pulm_bact_019","pulm_bact_021","pulm_bact_022","pulm_bact_024","pulm_bact_025","pulm_bact_028","pulm_bact_032","pulm_bact_033","pulm_bact_034","pulm_bact_004","pulm_bact_017","pulm_bact_035","pulm_bact_036","pulm_bact_037","pulm_bact_041","pulm_bact_049","diagnostic_bacteriologie_b1_001","diagnostic_bacteriologie_b1_010","diagnostic_bacteriologie_b1_033","diagnostic_bacteriologie_b1_039","diagnostic_bacteriologie_b1_048","v820_ias_004","v820_ias_002","pssm_p02_q029","pssm_p02_q026"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8555 QCM 6568 JUSTIFICATIONS 6251 RESERVES 48 CORRECTION 80/80')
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
