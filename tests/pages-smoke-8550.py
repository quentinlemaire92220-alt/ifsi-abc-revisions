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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.250'",timeout=30000)
    print('VERSION 8.30.250')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6568',timeout=40000)
    assert p.evaluate('qcmOnHold.size===48 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===5860')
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
    for key in ["v820_loco_001","v820_loco_002","v820_loco_003","v820_loco_004","v820_loco_005","v820_loco_009","v820_loco_010","v820_loco_011","v820_loco_012","v820_loco_013","v820_loco_014","v820_loco_015","v820_loco_016","v820_loco_017","v820_loco_018","v820_loco_019","v820_loco_020","v820_loco_021","v820_loco_022","v820_loco_023","v820_loco_024","v820_loco_025","v820_loco_026","v820_loco_027","v820_loco_028","v820_loco_029","v820_loco_030","v820_loco_032","v820_loco_033","v820_loco_034","v820_loco_035","v820_loco_036","v820_loco_037","v820_loco_038","v820_loco_039","v820_loco_040","v820_loco_041","v820_loco_042","v820_loco_044","v820_loco_045","v820_loco_046","v820_loco_049","v820_loco_050","biomolecules_034","biomolecules_037","biomolecules_038","biomolecules_039","biomolecules_040","biomolecules_041","biomolecules_042","biomolecules_043","biomolecules_044","biomolecules_045","biomolecules_046","biomolecules_047","biomolecules_048","biomolecules_052","biomolecules_053","biomolecules_057","biomolecules_058","biomolecules_059","biomolecules_060","biomolecules_063","biomolecules_064","biomolecules_065","biomolecules_067","biomolecules_068","biomolecules_069","biomolecules_070","biomolecules_071","biomolecules_072","biomolecules_073","biomolecules_074","biomolecules_075","biomolecules_076","biomolecules_078","biomolecules_079","biomolecules_082","biomolecules_083","biomolecules_085","biomolecules_086","biomolecules_087","biomolecules_088","biomolecules_089","biomolecules_091","biomolecules_092","biomolecules_093","biomolecules_094","biomolecules_095","biomolecules_096","biomolecules_097","biomolecules_098","biomolecules_099","v820_digest1_001","v820_digest1_002","v820_digest1_003","v820_digest1_004","v820_digest1_005","v820_digest1_006","v820_digest1_007","v820_digest1_009","v820_digest1_010","v820_digest1_011","v820_digest1_012","v820_digest1_013","v820_digest1_014","v820_digest1_016","v820_digest1_017","v820_digest1_018","v820_digest1_019","v820_digest1_020","v820_digest1_021","v820_digest1_022","v820_digest1_023","v820_digest1_025","v820_digest1_026","v820_digest1_027","v820_digest1_028","v820_digest1_029","v820_digest1_030","v820_digest2_001","v820_digest2_002","v820_digest2_003","v820_digest2_004","v820_digest2_008","v820_digest2_009","v820_digest2_012","v820_digest2_013","v820_digest2_016","v820_digest2_018","v820_digest2_019","v820_digest2_020","v820_digest2_021","v820_digest2_022","v820_digest2_025","v820_digest2_026","v820_digest2_028","v820_digest2_029","v820_digest2_030","v820_digest2_032","v820_digest2_033","v820_digest2_035","v820_digest2_036","v820_digest2_037","v820_digest2_039","v820_digest2_040","v820_digest2_041","v820_digest2_042","v820_digest2_043","v820_digest2_044","v820_digest2_045","v820_digest2_046","v820_digest2_048","v820_digest2_049","cardio_001","cardio_002","cardio_005","cardio_009","cardio_010","cardio_011","cardio_012","cardio_013","cardio_014","cardio_016","cardio_017","cardio_018","cardio_019","cardio_020","cardio_021","cardio_022","cardio_023","cardio_025","cardio_026","cardio_027","cardio_029","cardio_030","cardio_031","cardio_032","cardio_035","cardio_036","cardio_038","cardio_040","cardio_045","cardio_049","cardio_050","cardio_051","cardio_053","cellules_001","cellules_002","cellules_003","cellules_004","cellules_006","cellules_008","cellules_012","cellules_014","cellules_015","cellules_017","cellules_018","cellules_019","cellules_020","cellules_021","cellules_022","cellules_023","cellules_024","cellules_025","cellules_026","cellules_030","cellules_031","cellules_040","cellules_041","cellules_043","cellules_045","cellules_046","cellules_050","cellules_052","cellules_053","cellules_054","cellules_055","cellules_056","cellules_057","cellules_059","cellules_060","cellules_061","cellules_062","cellules_063","cellules_065","cellules_066","cellules_067","cellules_070","cellules_072","cellules_073","cellules_077","cellules_079","cellules_080","cellules_081","cellules_082","cellules_083","cellules_084","cellules_085","cellules_086","cellules_088","cellules_089","cellules_090","v820_ethique_006","v820_ethique_007","v820_ethique_008","v820_ethique_009","v820_ethique_010","v820_ethique_011","v820_ethique_012","v820_ethique_015","v820_ethique_017","v820_ethique_018","v820_ethique_019","v820_ethique_020","v820_ethique_021","v820_ethique_023","v820_ethique_024","v820_ethique_026","v820_ethique_029","v820_ethique_030","v820_ethique_032","v820_ethique_033","v820_ethique_035","v820_ethique_037","v820_ethique_039","v820_ethique_040","v820_ethique_041","v820_ethique_042","v820_ethique_044","v820_ethique_045","v820_ethique_046","v820_ethique_048","v820_ethique_049"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8550 QCM 6568 JUSTIFICATIONS 5860 RESERVES 48 CORRECTION 274/274')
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
