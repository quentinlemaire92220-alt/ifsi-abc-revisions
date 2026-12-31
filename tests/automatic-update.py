"""Simulate the next release in a temporary directory, using the shipped worker."""
from pathlib import Path
import base64, hashlib, json, os, runpy, shutil, tempfile
from playwright.sync_api import sync_playwright
site=runpy.run_path('tests/mobile-release-news.py')['site']
root=Path.cwd()
meta=json.loads(Path('build-meta.json').read_text())
build=meta['build']
new=str(int(build)+1)
version='8.30.9999'

def stage(target):
    for f in root.iterdir():
        if f.name.startswith('.'):continue
        if f.name not in ['sw.js','app-version-v742.js','build-meta.json','index.html']:
            (target/f.name).symlink_to(f)
    worker=Path('sw.js').read_text().replace("BUILD='"+build+"'","BUILD='"+new+"'").replace('local-revisions','local-revisions-test')
    for name in ['index.html','app-version-v742.js','build-meta.json']:
        data=Path(name).read_bytes()
        updated=data.replace(meta['version'].encode(),version.encode()).replace(build.encode(),new.encode())
        (target/name).write_bytes(updated)
        def sha(b):return base64.b64encode(hashlib.sha256(b).digest()).decode()
        assert sha(data) in worker
        worker=worker.replace(sha(data),sha(updated))
    (target/'sw.js').write_text(worker)

with tempfile.TemporaryDirectory() as tmp, site(root) as (server,url), sync_playwright() as pw:
    future=Path(tmp)
    stage(future)
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium'),args=['--no-sandbox'])
    ctx=browser.new_context()
    page=ctx.new_page()
    page.set_default_timeout(60000)
    page.goto(url)
    page.wait_for_function("navigator.serviceWorker.controller && window.IFSI_QCM_LOAD?.status==='ready'")
    page.evaluate("localStorage.setItem('ifsiabc_favorites_v1',JSON.stringify(['keep']))")
    page.evaluate('()=>IFSI_VERSION_UI.checkUpdate({manual:true})')
    ctx.set_offline(True)
    page.evaluate('()=>IFSI_VERSION_UI.checkUpdate({manual:true})')
    assert page.evaluate('navigator.onLine') is False
    assert 'impossible' in page.locator('#v87UpdateStatus').text_content()
    ctx.set_offline(False)
    second=ctx.new_page()
    second.goto(url)
    page.bring_to_front()
    page.evaluate('startQuick()')
    page.locator('#quiz').wait_for()
    question=page.locator('#qtext').inner_text()
    server.root=future
    page.evaluate("window.dispatchEvent(new Event('online'))")
    page.wait_for_function('async()=>!!(await navigator.serviceWorker.getRegistration()).waiting')
    page.wait_for_timeout(7000)
    assert page.locator('#qtext').inner_text()==question and page.locator('#quiz').is_visible()
    print('PASS offline check and uninterrupted quiz',flush=True)
    page.evaluate("show('home')")
    page.wait_for_function("document.getElementById('v87UpdateStatus').textContent.includes('Ferme les autres')")
    assert page.evaluate('IFSI_APP_VERSION')==meta['version']
    page.evaluate('''() => {
        const media=document.createElement('audio');
        media.id='playing-fixture';
        Object.defineProperty(media,'paused',{value:false});
        document.body.appendChild(media);
    }''')
    second.close()
    page.bring_to_front()
    page.wait_for_timeout(6500)
    assert page.evaluate('IFSI_APP_VERSION')==meta['version']
    # No automatic restart while a score or listening history is only in memory.
    page.evaluate("""() => {
      const save=Storage.prototype.setItem;
      Storage.prototype.setItem=()=>{throw Error('quota')};
      try{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_favorites_v1','["keep","new"]')}
      finally{Storage.prototype.setItem=save}
      document.getElementById('playing-fixture').remove();
    }""")
    page.wait_for_function("document.getElementById('v87UpdateStatus').textContent.includes('en pause')")
    page.locator('#v87Settings').click()
    page.once('dialog',lambda dialog:dialog.accept())
    page.evaluate("document.getElementById('v87Reload').click()")
    assert page.evaluate('IFSI_APP_VERSION')==meta['version']
    page.evaluate("window.IFSI_AUDIO_PENDING=()=>true")
    page.once('dialog',lambda dialog:dialog.accept())
    page.locator('#retryLocalSave').click()
    assert page.evaluate("localStorage.ifsiabc_favorites_v1")=='["keep","new"]'
    page.evaluate("show('home')")
    page.wait_for_timeout(7500)
    assert page.evaluate("IFSI_VERSION_UI.unsaved() && IFSI_APP_VERSION") == meta['version']
    page.evaluate("window.IFSI_AUDIO_PENDING=()=>false")
    print('PASS pending progress and audio prevent automatic restart',flush=True)
    page.wait_for_function('v=>window.IFSI_APP_VERSION===v',arg=version)
    assert page.evaluate("localStorage.getItem('ifsiabc_favorites_v1')")=='["keep","new"]'
    print('PASS deferred multi-tab activation, automatic restart and retained favorites')
    browser.close()
