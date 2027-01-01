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
    p.wait_for_function("window.IFSI_APP_VERSION==='8.30.269'",timeout=30000)
    print('VERSION 8.30.269')
    p.wait_for_function('!!navigator.serviceWorker.controller',timeout=120000)
    p.reload(wait_until='domcontentloaded')
    p.wait_for_function('typeof IFSI_QCM_ENSURE==="function"')
    p.evaluate('()=>IFSI_QCM_ENSURE()')
    p.wait_for_function('Q.length===6571',timeout=40000)
    assert p.evaluate('qcmOnHold.size===45 && !Q.some(q=>qcmOnHold.has(q.id))')
    assert p.evaluate('Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length===5).length===6402')
    assert p.evaluate("""()=>{
        const write=Storage.prototype.setItem;
        Storage.prototype.setItem=()=>{throw Error('quota')};
        try{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_tnr_probe','ok')}finally{Storage.prototype.setItem=write}
        const blocked=IFSI_VERSION_UI.unsaved();
        const restored=IFSI_PROGRESS_STORAGE.retry()&&localStorage.getItem('ifsiabc_tnr_probe')==='ok';
        localStorage.removeItem('ifsiabc_tnr_probe');
        return blocked&&restored&&!IFSI_VERSION_UI.unsaved()&&typeof IFSI_RETRY_AUDIO==='function'
    }""")
    print('REPRISE OK')
    p.wait_for_function("window.IFSI_V73?.getVocals().length>250 && window.IFSI_V741?.getRegistry()?.courses?.length>70 && S.length>=100")
    assert p.evaluate("""()=>{
      const v=IFSI_V73.getVocals().filter(x=>/^(?:calculs_doses_mathematiques_p01_vocal_0[1-8]|hepatites_virales_0[12]|d1_communication_td1_p01_vocal_0[12]|d1_bientraitance_p01_vocal_01|d1_relation_soignant_soigne_ecoute_active_p01_vocal_01)$/.test(x.id));
      return v.length===14&&v.every(x=>!x.driveId&&(x.publicAudio||x.localAudio).endsWith('.mp3'))&&S.some(x=>x.courseId==='hepatites_virales'&&!x.driveId&&x.url.endsWith('.pdf'));
    }""")
    print('ACCES OK')
    print('PRIORITES',p.evaluate("""()=>{
        const counts={};
        for(const q of Q.filter(q=>IFSI_QCM_FEEDBACK.reasons(q)?.length!==5)){
          const key=q.courseId||q.course||q.subject||q.theme||'autre';
          counts[key]=(counts[key]||0)+1;
        }
        return Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,20);
    }"""))
    p.evaluate("IFSI_SENS_ATLAS.show()")
    p.locator('#v87Anat.on').wait_for(timeout=5000)
    p.click('#v87Settings')
    p.locator('#v87Settings.on').wait_for(timeout=5000)
    assert not p.locator('#vsensRespAtlas').is_visible()
    p.click('#v87Home')
    print('NAVIGATION OK')
    assert p.evaluate("IFSI_QCM_LOAD.baseBankOnly===false && typeof IFSI_AUDIO_EXPORT==='function' && typeof IFSI_V77.temporaryOptOut==='function'")
    print('FONDATIONS OK')
    assert p.evaluate("document.querySelectorAll('script[src]').length===53 && document.querySelectorAll('script[src*=atlas-systems]').length===1")
    pdf='./assets/b3-8527/B32_TD1_QCM.pdf'
    probe="""async path=>{const r=await fetch(path,{headers:{Range:'bytes=0-4'}});return [r.status,await r.text()]}"""
    assert p.evaluate(probe,pdf)==[206,'%PDF-']
    print('FONDATIONS 53 SCRIPTS OK')
    for visit in range(2):
        p.evaluate('IFSI_V81.showHub()')
        p.locator('#fcOpen').wait_for(state='attached',timeout=8000)
        if not visit:
            p.locator('#v8357Toggle').click()
        assert p.locator('#v8357Toggle').get_attribute('aria-expanded')=='true'
        assert p.locator('#v8357QcmCard').count()==1
        p.locator('#v87Home').click()
    p.evaluate("IFSI_V74.openCourse(IFSI_V741.getRegistry().courses.find(c=>c.id==='calculs_doses_mathematiques').label)")
    assert p.locator('#calcMastery [data-calcprog]').count()==10
    p.locator('#v87Home').click()
    print('FONDATIONS REVISION OK')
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
    for key in ["pssm_p01_q034","pssm_p01_q049","pssm_p02_q039","pssm_p02_q041","pssm_p02_q042","pssm_p02_q049","pssm_p02_q050","v820_trauma_017","v820_trauma_026","v820_trauma_031","fievre_palu_20261027_018","fievre_palu_20261027_025"]:
        p.evaluate("id=>begin([Q.find(q=>q.id===id)])",key)
        p.wait_for_function("document.querySelectorAll('#choices input').length===5")
        p.evaluate("""()=>{for(const inp of document.querySelectorAll('#choices input')) if(session[0].answers.includes(+inp.value))inp.click();document.querySelector('#valid').click()}""")
        assert 'Bonne réponse' in p.inner_text('.qr-status')
        assert p.locator('#exp li p').count()==5
    print('SMOKE_PAGES_PASS 8569 QCM 6571 JUSTIFICATIONS 6402 RESERVES 45 CORRECTION 12/12')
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
    assert p.locator('#zoomPackDownload').count()==1 or 'zoomPackDownload' in p.evaluate("async()=>await (await fetch('./v87-settings.js')).text()")
    print('ZOOMS OK')
    p.evaluate("""()=>{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_v7_mode','train');begin(Q.filter(q=>q.answers.length>1).slice(0,3))}""")
    target=p.evaluate("session[i].id")
    p.locator('#choices input').nth(1).click()
    assert p.evaluate("JSON.parse(localStorage.ifsiabc_resume_v1).draft.picks[0]===1")
    context.set_offline(True)
    p.reload(wait_until='domcontentloaded')
    p.evaluate("resumeSession()")
    p.wait_for_function("document.querySelectorAll('#choices input')[1]?.checked",timeout=45000)
    assert p.evaluate("session[i].id") == target and p.evaluate("!done && !res.length")
    print('REPRISE HORS LIGNE OK')
    assert p.evaluate(probe,pdf)==[206,'%PDF-']
    print('REPRISE PDF HORS LIGNE OK')
    b.close()
