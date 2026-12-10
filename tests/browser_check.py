from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);
 for w,h in [(390,853),(1280,800)]:
  page=b.new_page(viewport={'width':w,'height':h},accept_downloads=True); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto('http://127.0.0.1:8765');page.wait_for_function("document.querySelector('#status').textContent.includes('Prêt')")
  assert page.locator('#export').is_disabled();print(w,'initial OK')
  page.locator('#new').click();a=json.loads(page.locator('#state').inner_text());assert a['character'] is None and not a['clocks']['real']['activated'];print(w,'draft OK')
  with page.expect_download() as d:page.locator('#export').click()
  assert json.load(open(d.value.path()))==a;print(w,'export OK')
  page.locator('#new').click();assert json.loads(page.locator('#state').inner_text())['campaignId']!=a['campaignId'];print(w,'unique OK')
  assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');print(w,'layout OK')
  assert not errors;print(w,'no JS error OK');page.close()
 b.close()
