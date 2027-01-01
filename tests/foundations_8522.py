"""Real worker, Cache Storage and IndexedDB, isolated browser profile."""
import json
import re


def check_foundations(browser, directory, site):
    source = (directory / 'sw.js').read_text()
    pdfs = json.loads(re.search(r'const DEFERRED_PDFS = (.*?);', source)[1])
    assert pdfs and all(name.endswith('.pdf') and size > 0 and (size > 500000 or re.search(r"qcm|flashcards?", name.split("/")[-1], re.I)) for name, size in pdfs.items())
    with site(directory) as (server, url):
        context = browser.new_context(viewport={'width': 390, 'height': 844})
        page = context.new_page()
        page.set_default_timeout(90000)
        page.add_init_script("""if(!localStorage.seeded){
            localStorage.seeded='1';
            localStorage.ifsiabc_favorites_v1='["saved"]';
            localStorage.ifsiabc_analytics_optout_v1='1';
            localStorage.ifsiabc_followup_private_sources_v1='excluded';
        }""")
        page.goto(url, wait_until='domcontentloaded')
        page.wait_for_function("navigator.serviceWorker.controller && window.IFSI_QCM_LOAD?.status==='ready'")
        worker = context.service_workers[0]
        def count():
            return worker.evaluate("""async () => {
                const keys=new Set((await (await caches.open(mediaCacheName())).keys()).map(r=>r.url));
                return Object.keys(DEFERRED_PDFS).filter(k=>keys.has(mediaKey(k))).length;
            }""")
        assert count() == 0
        # A first open puts a complete PDF in cache even for a range request.
        first, _, third = list(pdfs)[:3]
        probe = """async path => {
            const r=await fetch(path,{headers:{Range:'bytes=0-4'}});
            return [r.status,await r.text()];
        }"""
        assert page.evaluate(probe, first) == [206, '%PDF-']
        assert count() == 1
        page.locator('#v87Settings').click()
        page.locator('#v87DataPanel > summary').click()
        page.wait_for_function("!document.getElementById('packDownload').disabled")
        handler = server.RequestHandlerClass
        original = handler.do_GET
        def fail_one(req):
            if req.path == list(pdfs)[-2][1:]:
                req.send_error(503)
            else:
                original(req)
        handler.do_GET = fail_one
        page.locator('#packDownload').click()
        page.wait_for_function("document.getElementById('packStatus').textContent.includes('connexion')")
        assert count() == 2
        handler.do_GET = original
        # Simuler un stockage plein après deux téléchargements réussis.
        worker.evaluate("""() => {
            const put=Cache.prototype.put;
            Cache.prototype.put=function(key,response){
                if(String(key).includes('.pdf')){
                    Cache.prototype.put=put;
                    return Promise.reject(new DOMException('Full','QuotaExceededError'));
                }
                return put.call(this,key,response);
            };
        }""")
        page.locator('#packDownload').click()
        page.wait_for_function("document.getElementById('packStatus').textContent.includes('Stockage insuffisant')",timeout=12000)
        assert count()==2 and page.locator('#packDownload').is_enabled()
        assert 'Mo' in page.locator('#packStatus').inner_text()
        page.locator('#packDownload').click()
        page.wait_for_function("document.getElementById('packStatus').textContent.includes('disponibles hors ligne')")
        assert count() == len(pdfs)
        # A truncated entry must not make a whole pack look available.
        worker.evaluate("""async name=>{
          const cache=await caches.open(mediaCacheName());
          await cache.put(mediaKey(name),new Response('%PDF-truncated'));
        }""",first)
        page.locator('#v87DataPanel > summary').click()
        page.locator('#v87DataPanel > summary').click()
        page.wait_for_function("!document.getElementById('packDownload').disabled")
        assert page.locator('#packStatus').inner_text().startswith('1 PDF')
        page.locator('#packDownload').click()
        page.wait_for_function("document.getElementById('packStatus').textContent.includes('disponibles hors ligne')")
        assert worker.evaluate("""async name=>matchesDigest(await (await caches.open(mediaCacheName())).match(mediaKey(name)),MEDIA_DIGESTS[name])""",first)
        rows = """async () => {
          const db=await new Promise((ok,no)=>{const r=indexedDB.open('ifsiabc-revisions-local');r.onsuccess=()=>ok(r.result);r.onerror=no});
          return new Promise((ok,no)=>{
           const r=db.transaction('progress').objectStore('progress').getAll();
           r.onsuccess=()=>{db.close();ok(Object.fromEntries(r.result.filter(x=>x.key).map(x=>[x.key,x.value])))};
           r.onerror=no;
          });
        }"""
        values = page.evaluate(rows)
        assert values['ifsiabc_favorites_v1'] == '["saved"]'
        assert 'ifsiabc_followup_private_sources_v1' not in values and 'ifsiabc_analytics_optout_v1' not in values
        page.evaluate("""async ()=>{
          const keys=['ifsiabc_stats','ifsiabc_favorites_v1'];
          localStorage.ifsiabc_stats=JSON.stringify({answered:8,correct:5,themes:{},errors:[]});
          await IFSI_BACKUP.sync(keys);
          localStorage.ifsiabc_stats='{';
          localStorage.ifsiabc_favorites_v1='["isolated"]';
          await IFSI_BACKUP.sync(keys);
        }""")
        updated=page.evaluate(rows)
        assert json.loads(updated['ifsiabc_stats'])['answered']==8
        assert updated['ifsiabc_favorites_v1']=='["isolated"]'
        page.evaluate("localStorage.removeItem('ifsiabc_stats')")
        page.evaluate("""IFSI_PROGRESS_STORAGE.setItem('ifsiabc_favorites_v1','["new"]')""")
        page.wait_for_function("async () => (await (" + rows + ")()).ifsiabc_favorites_v1==='[\"new\"]'")
        page.evaluate("localStorage.removeItem('ifsiabc_favorites_v1')")
        page.once('dialog', lambda dialog: dialog.accept())
        with page.expect_navigation(wait_until='domcontentloaded'):
            page.locator('#recoverCopy').click()
        assert page.evaluate('localStorage.ifsiabc_favorites_v1') == '["new"]'
        # Simulate eviction and stale bytes. Restore the identical module and
        # duplicate entry page locally without any network.
        worker.evaluate("""async () => {
          const cache=await caches.open(CACHE),old=await caches.open('ifsi-abc-v-fixture');
          const path='./progress-backup.js';
          await old.put(path,await cache.match(path));
          await cache.put(path,new Response('obsolete'));
          await cache.delete('./index.html');
        }""")
        serve = server.finish_request
        server.finish_request = lambda sock, _: sock.close()
        context.set_offline(True)
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function("window.IFSI_BACKUP && window.IFSI_QCM_LOAD?.status==='ready'")
        assert page.evaluate(probe, third) == [206, '%PDF-']
        assert worker.evaluate("""async () => {
          const c=await caches.open(CACHE);
          for(const k of ['./index.html','./progress-backup.js'])
            if(!await matchesDigest(await c.match(k),SHELL_HASHES[k]))return false;
          return true;
        }""")
        # A previous release with a different digest cannot supply the file.
        assert awaitable_repair(worker, False) is False
        server.finish_request = serve
        context.set_offline(False)
        assert awaitable_repair(worker, True) is True
        context.close()
        print('PASS IndexedDB, private exclusions, PDF pack retry, offline range and repair', flush=True)


def awaitable_repair(worker, online):
    return worker.evaluate("""async online => {
      const path='./progress-backup.js',c=await caches.open(CACHE);
      if(!online){
        await c.delete(path);
        await (await caches.open('ifsi-abc-v-fixture')).put(path,new Response('wrong build'));
      }
      try{await cachedBuildAsset(path)}
      catch(e){if(online)throw e;return !!await c.match(path)}
      if(!online)throw Error('Untrusted fallback');
      return matchesDigest(await c.match(path),SHELL_HASHES[path]);
    }""", online)


def check_sens_zooms(browser, directory, site):
    """Cold install, offline fallback, single zoom, interrupted pack and offline reuse."""
    with site(directory) as (server, url):
        context = browser.new_context(viewport={'width': 390, 'height': 844})
        page = context.new_page()
        page.set_default_timeout(90000)
        page.goto(url, wait_until='domcontentloaded')
        page.wait_for_function("navigator.serviceWorker.controller && window.IFSI_SENS_ATLAS && window.IFSI_QCM_LOAD?.status==='ready'")
        worker = context.service_workers[0]
        # Browser offline emulation may not reach the service worker process.
        # Also refuse HD requests at the origin and count any successful transfers.
        handler = server.RequestHandlerClass
        original = handler.do_GET
        transfers = []
        disconnected = False
        def serve(req):
            if '/sens-refonte-' in req.path and req.path.split('?')[0].endswith('.svg'):
                if disconnected:
                    req.send_error(503)
                    return
                transfers.append(req.path)
            original(req)
        handler.do_GET = serve
        def network(offline):
            nonlocal disconnected
            disconnected = offline
            context.set_offline(offline)
        def count():
            return worker.evaluate("""async () => {
                const keys=new Set((await (await caches.open(mediaCacheName())).keys()).map(r=>r.url));
                return Object.keys(DEFERRED_ZOOMS).filter(k=>keys.has(mediaKey(k))).length;
            }""")
        def zoom(index, hd):
            page.evaluate("i=>IFSI_SENS_ATLAS.show(IFSI_SENS_ATLAS.atlas()[i].id)", index)
            page.locator('#vsensZoomOpen').click()
            page.wait_for_function("""hd=>{
                const img=document.querySelector('#vsensZLayer img');
                return img?.naturalWidth>0 && (hd?img.src.endsWith('.svg'):
                    img.src.endsWith('.webp') && document.querySelector('#vsensZTitle').textContent.includes('standard'));
            }""",arg=hd,timeout=10000)
            page.locator('#vsensClose').click()
        assert count() == 0
        network(True)
        zoom(0,False)
        assert count() == 0 and not transfers
        network(False)
        zoom(0,True)
        assert count() == 1
        page.locator('#v87Anat.on').wait_for(timeout=5000)
        page.locator('#v87Settings').click()
        page.locator('#v87Settings.on').wait_for(timeout=5000)
        assert not page.locator('#vsensRespAtlas').is_visible()
        page.locator('#v87DataPanel > summary').click()
        page.wait_for_function("document.getElementById('zoomPackStatus').textContent.startsWith('6 sur 7')")
        network(True)
        page.locator('#zoomPackDownload').click()
        page.wait_for_function("document.getElementById('zoomPackStatus').textContent.includes('connexion')")
        assert count() == 1
        network(False)
        page.locator('#zoomPackDownload').click()
        page.wait_for_function("document.getElementById('zoomPackStatus').textContent.includes('disponibles hors ligne')")
        assert count() == 7
        network(True)
        for i in range(7):
            zoom(i,True)
        assert len(set(transfers)) == len(transfers) == 7, transfers
        context.close()
        print('PASS 7 zooms HD, offline fallback and pack retry', flush=True)


def check_storage_limits(browser,directory,site):
    """Read denial and quota failures must not break startup, atlas or settings."""
    with site(directory) as (server,url):
        for denied in [True,False]:
            ctx=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
            page=ctx.new_page()
            errors=[]
            page.on('pageerror',lambda error: errors.append(str(error)))
            page.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('denied')}})""" if denied else
                                 """Storage.prototype.setItem=()=>{throw Error('quota')}""")
            page.goto(url,wait_until='domcontentloaded')
            page.wait_for_function("window.IFSI_QCM_LOAD?.status==='ready' && window.IFSI_V73?.getVocals().length>0 && window.IFSI_V829")
            assert page.evaluate('IFSI_QCM_LOAD.baseBankOnly && Q.length>0')
            page.evaluate("IFSI_V829.show()")
            page.locator('#v829LocomotorAtlas').wait_for()
            page.locator('#v87Settings').click()
            page.locator('#v87Dark').click()
            assert page.evaluate("IFSI_VERSION_UI.unsaved()")
            if not denied:
                page.evaluate("IFSI_V73.toggleFavorite(IFSI_V73.getVocals()[0].id)")
                assert page.evaluate("""()=>{
                  const key='ifsiabc_vocals_v1', values=IFSI_BACKUP.parse(IFSI_BACKUP.snapshot());
                  return !localStorage.getItem(key)&&JSON.parse(values[key]).favorites.includes(IFSI_V73.getVocals()[0].id);
                }""")
            assert not errors,errors[:4]
            ctx.close()
        print('PASS storage blocked, quota, atlas, preferences and pending audio export',flush=True)
