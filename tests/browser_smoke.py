"""Local preview smoke test; requires Playwright and Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1440,'height':960},device_scale_factor=1)
    errors=[]
    page.on('pageerror',lambda err: errors.append(str(err)))
    page.goto((root/'Previa.html').as_uri())
    page.get_by_role('button',name='Explore demonstration').click()
    page.wait_for_selector('.hero')
    page.screenshot(path=str(root.parent/'previa-dashboard.png'))
    page.get_by_role('button',name='Run rehearsal  →').click()
    page.wait_for_selector('.result-banner.good')
    assert page.locator('.step').count()==5
    page.get_by_role('button',name='Direct only',exact=True).click()
    assert page.locator('.result-banner.bad').count()==1
    page.get_by_role('button',name='Fewest stages',exact=True).click()
    assert page.locator('.result-banner.good').count()==1
    page.screenshot(path=str(root.parent/'previa-rehearsal.png'))
    # Regression: a long navigation scroll must survive a click and re-render.
    side=page.locator('.sidebar nav')
    handoffs=page.locator('.nav-item[data-to="handoffs"]')
    handoffs.scroll_into_view_if_needed()
    before=side.evaluate('(el)=>el.scrollTop')
    assert before>0
    handoffs.click()
    after=side.evaluate('(el)=>el.scrollTop')
    assert abs(after-before)<=2, (before,after)
    assert page.locator('main h1').inner_text()=='Team handoffs'
    print(f'PASS: Team handoffs navigation scroll {before} → {after}')
    page.get_by_role('button',name='Guide',exact=True).click()
    assert page.get_by_role('heading',name='Previa: quick guide').count()==1
    page.locator('[data-act="guide-step"][data-to="matrix"]').click()
    assert page.locator('main h1').inner_text()=='Compatibility matrix'
    # Visit every real navigation view.
    ids=page.locator('.nav-item').evaluate_all('(els)=>els.map(e=>e.dataset.to)')
    assert len(ids)==30,ids
    for view in ids:
        page.locator('.nav-item[data-to="'+view+'"]').click()
        assert page.locator('main h1').count()==1,view
    page.locator('#scenario-select').select_option('coupled')
    page.locator('.nav-item[data-to="rehearse"]').click()
    assert page.locator('.result-banner.bad').count()==1
    # Edit the deadlock provider, explicitly declare dual compatibility, and resolve.
    page.locator('.nav-item[data-to="services"]').click()
    page.locator('button[data-act="edit-service"][data-id="identity"]').click()
    page.locator('input[name="bridge"]').check()
    page.locator('input[name="bridgeEdge0"]').fill('session.v1, session.v2')
    page.locator('#modal-form button[type=submit]').click()
    page.locator('.nav-item[data-to="rehearse"]').click()
    assert page.locator('.result-banner.good').count()==1
    assert page.locator('.step').count()==3
    page.locator('#scenario-select').select_option('approval')
    page.locator('.nav-item[data-to="rehearse"]').click()
    assert page.locator('.result-banner.bad').count()==1
    page.locator('.nav-item[data-to="evidence"]').click()
    page.get_by_role('button',name='Change example status').click()
    page.locator('select[name="key"]').select_option('PAY-258')
    page.locator('select[name="status"]').select_option('Done')
    page.locator('#modal-form button[type=submit]').click()
    page.locator('.nav-item[data-to="rehearse"]').click()
    assert page.locator('.result-banner.good').count()==1
    page.locator('.nav-item[data-to="approvals"]').click()
    page.get_by_role('button',name='Record review').click()
    page.locator('textarea[name="note"]').fill('Reviewed compatibility model in browser test')
    page.locator('input[name="confirm"]').check()
    page.locator('#modal-form button[type=submit]').click()
    assert page.get_by_text('Human review recorded',exact=True).count()>=1
    page.reload()
    page.wait_for_selector('.hero')
    assert page.locator('#scenario-select').input_value()=='approval'
    page.locator('.nav-item[data-to="graph"]').click()
    page.wait_for_selector('#graph-lines')
    page.screenshot(path=str(root.parent/'previa-graph.png'))
    assert not errors, errors
    mob=browser.new_page(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True)
    mob.on('pageerror',lambda err: errors.append(str(err)))
    mob.goto((root/'Previa.html').as_uri())
    mob.get_by_role('button',name='Explore demonstration').click()
    mob.wait_for_selector('.hero')
    mob.screenshot(path=str(root.parent/'previa-mobile.png'))
    assert mob.evaluate('document.documentElement.scrollWidth<=innerWidth')
    mob.locator('[data-act="mobile-nav"]').click()
    mobile_side=mob.locator('.sidebar nav')
    mitem=mob.locator('.nav-item[data-to="handoffs"]')
    mitem.scroll_into_view_if_needed()
    mobile_before=mobile_side.evaluate('(el)=>el.scrollTop')
    mitem.click()
    mob.locator('[data-act="mobile-nav"]').click()
    assert abs(mobile_side.evaluate('(el)=>el.scrollTop')-mobile_before)<=2
    mob.locator('.nav-item[data-to="matrix"]').click()
    assert mob.get_by_role('heading',name='Compatibility matrix').count()==1
    assert not errors,errors
    browser.close()
    print('PASS: all 30 views, compatible/direct-blocked strategies, explicit bridge edit, evidence gate edit, review record, persistence, graph and mobile navigation; no JavaScript errors.')
