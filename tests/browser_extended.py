"""Exercise editable workflows, file roundtrip, suggested bridge and review freshness."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, json
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,args=['--no-sandbox'])
    x=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
    x.set_default_timeout(7000);errors=[];x.on('pageerror',lambda e:errors.append(str(e)))
    x.goto((root/'Previa.html').as_uri())
    x.get_by_role('button',name='Explore demonstration').click()
    nav=lambda id:x.locator('.nav-item[data-to="'+id+'"]').click()
    act=lambda a:x.locator('main [data-act="'+a+'"]').first.click()
    fill=lambda n,v:x.locator('#modal-form [name="'+n+'"]').fill(v)
    done=lambda:x.locator('#modal-form button[type=submit]').click()
    nav('scenarios');act('new-case');fill('name','Browser QA model');fill('description','Test creation and edits');done()
    case=x.locator('#scenario-select').input_value();assert x.locator('main h1').inner_text()=='Scenario builder'
    nav('services');act('edit-service');fill('name','Test consumer');fill('owner','QA team');done()
    assert x.get_by_text('Test consumer',exact=True).count()>=1
    nav('dependencies');act('edit-edge');fill('name','Test wire contract')
    fill('offers-v1','token.v1');fill('offers-v2','token.v1,token.v2');fill('needs-v1','token.v1');fill('needs-v2','token.v2');done()
    assert x.get_by_text('Test wire contract',exact=True).count()>=1
    nav('matrix');assert x.locator('.matrix-cell').count()==4
    nav('rehearse');assert x.locator('.result-banner.good').count()==1
    nav('gates');act('edit-gate');fill('name','QA evidence');fill('issueKey','QA-1');fill('status','Done');done()
    nav('rehearse');assert x.locator('.result-banner.bad').count()==1
    nav('gates');act('remove-gate');done();nav('rehearse');assert x.locator('.result-banner.good').count()==1
    nav('dependencies');act('remove-edge');done();assert x.get_by_text('No dependencies declared',exact=True).count()==1
    nav('services');x.locator('main tr',has_text='Test consumer').locator('[data-act="remove-service"]').click();done()
    assert x.locator('main table tbody tr').count()==1
    nav('scenarios');x.locator('[data-act="duplicate-case"][data-id="'+case+'"]').click()
    dup=x.locator('#scenario-select').input_value();assert dup!=case
    nav('scenarios');x.locator('[data-act="delete-case"][data-id="'+dup+'"]').click();done()
    assert x.locator('#scenario-select option[value="'+dup+'"]').count()==0
    print('PASS: create, edit, duplicate, delete scenario, service, dependency, gate; solver reacts to constraints.')
    x.locator('#scenario-select').select_option('payments');nav('calendar')
    x.locator('input[name="start"]').fill('2026-12-22T10:00');x.locator('#calendar-form button[type=submit]').click()
    assert x.locator('input[name="start"]').input_value()=='2026-12-22T10:00'
    nav('handoffs');assert x.get_by_text('Payments platform',exact=True).count()>=1
    nav('recovery');x.locator('[data-act="checkpoint"]').first.click();assert x.locator('#dialog').is_visible();done()
    nav('report')
    with x.expect_download() as brief: act('download-brief')
    assert 'Previa' in Path(brief.value.path()).read_text()
    nav('exports')
    with x.expect_download() as exported: act('export')
    data=Path(exported.value.path()).read_bytes();assert json.loads(data)['active']=='payments'
    x.locator('#file-input').set_input_files({'name':'workspace.json','mimeType':'application/json','buffer':data})
    done();assert x.locator('#scenario-select').input_value()=='payments'
    nav('settings');act('toggle-inspector');assert x.locator('.inspector').count()==0
    act('toggle-inspector');assert x.locator('.inspector').count()==1
    x.locator('#nav-search').fill('team handoffs');x.locator('#search-results button').click();assert x.locator('main h1').inner_text()=='Team handoffs'
    print('PASS: schedule, handoffs, recovery inspector, brief export, workspace export/import, preferences, navigation search.')
    x.locator('#scenario-select').select_option('coupled');nav('failures');x.get_by_role('button',name='Review proposed bridge').click()
    x.locator('input[name=confirm]').check();done();assert x.locator('.result-banner.good').count()==1
    nav('approvals');act('approve');fill('note','QA review');x.locator('#modal-form input[name=confirm]').check();done()
    assert x.get_by_text('Current model revision',exact=True).count()==1
    nav('builder');act('edit-case');fill('description','Changed assumption');done();nav('history')
    assert x.get_by_text('Model changed · re-review',exact=True).count()==1
    nav('jira');assert x.locator('#jira-form').count()==0; assert x.get_by_text('Demo mode never displays or imports real Jira data.',exact=True).count()==1
    nav('publish');assert x.locator('#publish-form button[type=submit]').is_disabled()
    assert not errors,errors
    print('PASS: proposed bridge, review change detection, disabled live-only Jira actions in preview; no JS errors.')
    b.close()
