"""Reopen in a fresh tab, no unload handlers, real storage exhaustion."""
def check_restart(browser,directory,site):
    with site(directory) as (_,url):
        ctx=browser.new_context(service_workers='block',viewport={'width':390,'height':844})
        ctx.add_init_script("""try{localStorage.ifsiabc_analytics_optout_v1='1'}catch{}
          for(const [target,name] of [[window,'pagehide'],[window,'beforeunload'],[document,'freeze'],[document,'visibilitychange']])
            target.addEventListener(name,e=>e.stopImmediatePropagation(),true)""")
        errors=[]
        def start():
            p=ctx.new_page()
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.goto(url,wait_until='domcontentloaded')
            p.wait_for_function("window.IFSI_QCM_LOAD?.status==='ready' && window.IFSI_V73?.getVocals().length")
            return p
        p=start()
        p.locator('#v813Search').fill('Psychométrie')
        p.wait_for_function("document.querySelector('#v813Results [data-v813course=psychometrie]')")
        assert p.evaluate('''()=>{
            const button=document.querySelector('#v813Results [data-v813course=psychometrie]');
            window.dispatchEvent(new Event('ifsi:course-resources'));
            const box=button.getBoundingClientRect();
            return button.isConnected && box.height>0 && box.bottom<=document.getElementById('v87Nav').getBoundingClientRect().top;
        }''')
        p.evaluate("""()=>{localStorage.ifsiabc_v7_mode='train';startProgressive()}""")
        assert p.evaluate('JSON.stringify(session.map(q=>q.id))===JSON.stringify(JSON.parse(localStorage.ifsiabc_resume_v1).ids)')
        p.evaluate('begin(Q.filter(q=>q.answers.length>1).slice(0,3))')
        first=p.evaluate("session[i].id")
        p.evaluate("""()=>{
          if(!localStorage.getItem('ifsi-abc:progress:reserve'))throw Error('reserve missing');
          let pad='';
          for(let n=1048576;n>=1;n=Math.floor(n/2)){
            try{while(true){localStorage.setItem('test-pad',pad+'x'.repeat(n));pad+='x'.repeat(n)}}catch(e){if(e.name!=='QuotaExceededError')throw e}
          }
        }""")
        p.locator('#choices input').nth(1).click()
        p.locator('#choices input').nth(3).click()
        assert p.evaluate("!localStorage.getItem('ifsi-abc:progress:reserve') && !IFSI_PROGRESS_STORAGE.pendingEntries().length")
        p.close()
        p=start()
        p.evaluate('resumeSession()')
        assert p.evaluate('session[i].id')==first
        assert p.evaluate("Array.from(document.querySelectorAll('#choices input:checked'),x=>+x.value)")==[1,3]
        assert p.evaluate("!done && !res.length")
        p.evaluate("localStorage.removeItem('test-pad')")
        p.locator('#choices input').nth(1).click()
        p.locator('#choices input').nth(3).click()
        assert p.evaluate("!JSON.parse(localStorage.ifsiabc_resume_v1).draft")
        p.evaluate("""()=>{localStorage.ifsiabc_v7_mode='exam';begin(Q.slice(0,3))}""")
        p.locator('#choices input').nth(0).click()
        p.locator('#examFlag').click()
        p.close()
        p=start()
        p.evaluate('resumeSession()')
        p.wait_for_function("document.querySelector('#choices input')?.checked && document.getElementById('examMap')?.innerText.includes('⚑')")
        p.evaluate('''()=>{
            const write=Storage.prototype.setItem;
            Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')};
            try{IFSI_PROGRESS_STORAGE.setItem('ifsiabc_favorites_v1','["pending"]')}
            finally{Storage.prototype.setItem=write}
        }''')
        probe='''async()=>{const b={},l={}; await IFSI_BACKUP.copyPanel(b,l);return l.textContent.includes('secours')}'''
        p.wait_for_function(probe)
        p.close()
        p=start()
        assert p.evaluate(probe)
        p.evaluate('''localStorage.ifsiabc_favorites_v1='["other-tab"]' ''')
        assert not p.evaluate(probe)
        assert not errors,errors[:3]
        ctx.close()
        print('PASS quota, closed tab without unload, training draft and exam flag',flush=True)
