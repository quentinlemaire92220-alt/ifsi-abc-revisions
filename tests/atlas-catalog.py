"""Run from the root with Playwright, against a local build with Drive blocked."""
import http.server
import os
import shutil
import threading
from playwright.sync_api import sync_playwright


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_catalog(page):
    page.wait_for_function('!!window.IFSI_V8318 && !!window.IFSI_V74')
    page.evaluate('IFSI_V82.showAnatomy()')
    groups = page.locator('.v82-catalog .v82-system')
    page.wait_for_function("document.querySelectorAll('.v82-catalog .v82-system .v82-toggle').length===13")
    keys = groups.evaluate_all('els=>els.map(s=>s.dataset.v82system||s.dataset.v8318group)')
    assert len(set(keys)) == 13
    seen = set()
    for key in keys:
        group = page.locator(f'[data-v82system="{key}"],[data-v8318group="{key}"]')
        if not group.locator('.atlas-card').count():
            group.locator('.v82-toggle').first.evaluate('b=>b.click()')
        group.locator('.atlas-card').first.wait_for()
        group.evaluate("""async el=>{
          await Promise.all([...el.querySelectorAll('img')].map(img=>{
            img.loading='eager';
            return img.decode();
          }));
        }""")
        cards = group.evaluate("""el=>Array.from(el.querySelectorAll('.atlas-card')).map(a=>[
          a.dataset.plate,a.offsetWidth,a.scrollWidth,
          a.querySelectorAll('.v82-resp-actions button:enabled').length,
          a.querySelector('.v82-resp-fav').getAttribute('aria-pressed'),
          a.querySelector('.atlas-kicker').innerText
        ])""")
        for code, width, scroll, actions, favorite, number in cards:
            assert code not in seen and width > 0 and scroll <= width + 1, code
            assert actions == 1 and favorite in ('true','false') and number, code
            seen.add(code)
        assert not group.locator('button:disabled').count()
    assert len(seen) == 112 and 'resp_atlas_02' not in seen
    return seen


def check_zoom(page, seen):
    opened = set()
    for key in ['814','815','816','817','822','823','824','829','8318','sens']:
        prefix = 'v830' if key == '829' else 'v'+key
        ids = page.evaluate("""k=>(k==='sens'?IFSI_SENS_ATLAS:window['IFSI_V'+k])
          .atlas().filter(x=>!x.needsReview).map(x=>x.id)""",key)
        for code in ids:
            page.evaluate("([k,id])=>(k==='sens'?IFSI_SENS_ATLAS:window['IFSI_V'+k]).show(id)",[key,code])
            page.locator('#'+prefix+'ZoomOpen').wait_for()
            page.evaluate("k=>document.getElementById(k+'ZoomOpen').click()",prefix)
            ok = page.evaluate("""async key=>{
              const z=document.getElementById(key+'Zoom');
              let img=z.querySelector('img');
              if(!img){
                img=new Image();
                img.src=getComputedStyle(z.querySelector('.v815-panel')).backgroundImage.split('"')[1];
              }
              await img.decode();
              const ok=img.naturalWidth>0&&!z.classList.contains('hidden');
              document.getElementById(key+'Plus').click();
              document.getElementById(key+'Close').click();
              return ok && z.classList.contains('hidden');
            }""",prefix)
            assert ok, code
            opened.add(code)
    assert opened == seen


with http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    chrome=os.getenv('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
    browser=pw.chromium.launch(executable_path=chrome,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    for width in (1380,390):
        page=browser.new_page(viewport=dict(width=width,height=900),service_workers='block')
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.') else r.abort())
        if width==390:
            page.add_init_script("localStorage.setItem('ifsiabc_v72_dark','1')")
        page.goto('http://127.0.0.1:%s/'%server.server_port,wait_until='domcontentloaded')
        seen=check_catalog(page)
        if width==390:
            check_zoom(page,seen)
        assert not errors, errors
        print(width,len(seen),'OK',flush=True)
        page.close()
    browser.close()
    server.shutdown()
