def check_revision(browser, directory, site):
    with site(directory) as (_, url):
        ctx = browser.new_context(service_workers='block', viewport={'width': 390, 'height': 844})
        ctx.add_init_script("localStorage.ifsiabc_analytics_optout_v1='1'")
        p = ctx.new_page()
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url, wait_until='domcontentloaded')
        p.wait_for_function("window.IFSI_QCM_LOAD?.status==='ready' && window.IFSI_V73?.getVocals().length && window.IFSI_V741?.getRegistry()?.courses?.length")
        p.locator('#v8303HomeExtras #v742Changelog').wait_for(state='attached')
        for i in range(3):
            p.evaluate('IFSI_V81.showHub()')
            p.locator('#fcOpen').wait_for(state='attached', timeout=3000)
            p.locator('#v8339VocalsCard').wait_for(state='attached', timeout=3000)
            for selector in ('#v8357QcmCard', '#v8312MyRevision', '#v8339VocalsCard', '.fc-revision-entry', '#fcOpen'):
                assert p.locator(selector).count() == 1, (i, selector)
            toggle = p.locator('#v8357Toggle')
            if i == 0:
                toggle.click()
            assert toggle.get_attribute('aria-expanded') == 'true'
            p.locator('#v87Home').click()
        p.evaluate("IFSI_V74.openCourse(IFSI_V741.getRegistry().courses.find(c=>c.id==='calculs_doses_mathematiques').label)")
        assert p.locator('#calcMastery').count() == 1
        assert p.locator('#calcMastery [data-calcprog]').count() == 10
        assert not errors, errors
        ctx.close()
        print('Mobile: repeated revision, persistent filters and calculation levels OK', flush=True)
