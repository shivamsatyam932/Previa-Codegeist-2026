from pathlib import Path
from playwright.sync_api import sync_playwright
import os, json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
    x=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    x.set_default_timeout(7000); errors=[];x.on('pageerror',lambda e:errors.append(str(e)))
    x.goto((root/'Previa.html').as_uri())
    x.screenshot(path=str(root.parent/'previa-welcome.png'))
    x.get_by_role('button',name='Create company workspace').click()
    d={'company':'Acme Platform','mark':'AP','name':'December update','service':'Gateway','owner':'Platform team','current':'1.0','target':'2.0','restore':'4','deploy':'8'}
    for k,v in d.items(): x.locator('#modal-form [name="'+k+'"]').fill(v)
    x.locator('#modal-form [name="theme"]').select_option('forest')
    x.locator('#modal-form button[type=submit]').click()
    assert x.locator('main h1').inner_text()=='Scenario builder'
    assert x.locator('#scenario-select option').count()==1
    assert x.locator('.workspace-select strong').inner_text()=='Acme Platform'
    assert x.locator('html').get_attribute('data-theme')=='forest'
    x.locator('.nav-item[data-to="dashboard"]').click()
    assert x.get_by_text('No dependency contracts are declared.',exact=False).count()==1
    assert x.get_by_text('No linked Jira evidence',exact=True).count()==1
    x.locator('.nav-item[data-to="settings"]').click()
    x.get_by_role('button',name='Edit company identity').click()
    x.locator('#modal-form [name=company]').fill('Updated Platform')
    x.locator('#modal-form [name=theme]').select_option('clay')
    x.locator('#logo-file').set_input_files(str(root.parent/'previa-welcome.png'))
    x.get_by_text('Logo ready. Save changes to apply.',exact=True).wait_for()
    x.locator('#modal-form button[type=submit]').click()
    assert x.locator('.workspace-select strong').inner_text()=='Updated Platform'
    assert x.locator('.workspace-avatar img').evaluate('(el)=>el.complete&&el.naturalWidth===80')
    x.locator('.nav-item[data-to="exports"]').click()
    with x.expect_download() as downloaded: x.get_by_role('button',name='Export JSON').click()
    w=json.loads(Path(downloaded.value.path()).read_bytes())
    assert all(s['source']!='demo' for s in w['scenarios']);assert 'demoEvidence' not in w
    x.locator('.workspace-select').click()
    x.get_by_role('button',name='Explore demonstration').click()
    assert x.locator('#scenario-select option').count()==4
    assert x.get_by_text('December update',exact=True).count()==0
    x.locator('.nav-item[data-to="jira"]').click()
    assert x.locator('#jira-form').count()==0
    x.locator('.workspace-select').click()
    x.get_by_role('button',name='Continue workspace').click()
    assert x.locator('#scenario-select option').count()==1
    assert x.locator('html').get_attribute('data-theme')=='clay'
    x.reload()
    assert x.locator('.workspace-select strong').inner_text()=='Updated Platform'
    x.screenshot(path=str(root.parent/'previa-company.png'))
    assert x.locator('.workspace-avatar img').count()==1
    mobile=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    mobile.goto((root/'Previa.html').as_uri())
    assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    b.close()
    print('PASS: first-run onboarding, real-data company setup, separate demo/company data, personalized theme, scoped export and persistence.')
