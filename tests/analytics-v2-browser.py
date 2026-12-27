"""Whole-app Chromium smoke test. All requests intercepted; no production writes."""
from pathlib import Path
from urllib.parse import urlparse, unquote
import json, mimetypes
from playwright.sync_api import sync_playwright
ROOT = Path.cwd()
HOST = 'quentinlemaire92220-alt.github.io'
PREFIX = '/ifsi-abc-revisions/'
BASE = f'https://{HOST}{PREFIX}'
events=[]
def route(r):
    request = r.request
    url = urlparse(request.url)
    if url.hostname == 'ywicbdntavuitkcqvmqx.supabase.co' and url.path == '/rest/v1/analytics_events':
        headers={'access-control-allow-origin':'*','access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'apikey, content-type, prefer'}
        if request.method=='POST': events.append(json.loads(request.post_data))
        return r.fulfill(status=204, headers=headers)
    if url.hostname != HOST or not url.path.startswith(PREFIX): return r.abort()
    path = (ROOT / unquote(url.path[len(PREFIX):] or 'index.html')).resolve()
    if not path.is_relative_to(ROOT.resolve()) or not path.is_file(): return r.fulfill(status=404,body='')
    mime=mimetypes.guess_type(str(path))[0]
    return r.fulfill(path=path,content_type=mime or 'application/octet-stream')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=__import__('os').environ.get('IFSI_CHROMIUM'), args=['--no-sandbox','--disable-dev-shm-usage'])
    for size in [(1280,900),(390,844)]:
        events.clear()
        ctx=browser.new_context(viewport={'width':size[0],'height':size[1]},service_workers='block',ignore_https_errors=False)
        ctx.route('**/*',route)
        page=ctx.new_page()
        page.goto(BASE+'index.html',wait_until='domcontentloaded',timeout=90000)
        page.wait_for_function("window.IFSI_V741?.getRegistry?.()?.courses?.length > 50",timeout=60000)
        page.evaluate("IFSI_QCM_ENSURE()")
        page.wait_for_function("window.IFSI_QCM_LOAD?.status==='ready' && Q.some(q=>q.courseId==='systeme_urinaire')",timeout=90000)
        page.wait_for_timeout(300)
        page.evaluate("""() => { (window.IFSI_PROGRESS_STORAGE||localStorage).setItem('ifsiabc_v7_mode','train'); begin(Q.filter(q=>q.courseId==='systeme_urinaire').slice(0,1)); }""")
        page.wait_for_function("!document.getElementById('quiz').classList.contains('hidden')")
        page.evaluate("""() => {session[0].answers.forEach(j=>document.querySelector('#choices input[value="'+j+'"]').checked=true); validateQ(); nextQ();}""")
        page.wait_for_function("!document.getElementById('result').classList.contains('hidden')")
        page.wait_for_timeout(300)
        starts=[e for e in events if e['event_type']=='qcm_start']
        finishes=[e for e in events if e['event_type']=='qcm_finish']
        assert len(starts)==1 and len(finishes)==1, (size,starts,finishes)
        for e in starts+finishes:
            assert e['course_id']=='systeme_urinaire' and e['metadata']['ue']=='B1.1',e
        page.evaluate("IFSI_V74.openCourse('Système urinaire')")
        page.wait_for_timeout(250)
        page.evaluate("IFSI_EXERCISES.open()")
        page.wait_for_timeout(250)
        page.evaluate("IFSI_EXERCISES.reset('match')")
        page.wait_for_timeout(250)
        page.evaluate("IFSI_V82.showAnatomy()")
        page.wait_for_timeout(250)
        page.evaluate("window.show('progress')")
        page.wait_for_timeout(250)
        features=[e['metadata']['feature'] for e in events]
        assert all(f in features for f in ('home','qcm','cours','exercices','atlas','progression')), (size,features)
        assert all(e['app_version']==json.load(open('build-meta.json'))['version'] for e in events)
        page.evaluate("IFSI_V77.setEnabled(false)")
        page.wait_for_timeout(400)
        before=len(events)
        page.evaluate("IFSI_V82.showAnatomy(); IFSI_V74.openCourse('Système urinaire'); IFSI_EXERCISES.open()")
        page.wait_for_timeout(400)
        assert len(events)==before,(size,before,len(events))
        print(f'PASS chromium {size[0]}px : démarrage, moteur QCM réel, UE, navigation, exercice, atlas, progression, opt-out ; {before} événements interceptés',flush=True)
        ctx.close()
    browser.close()
