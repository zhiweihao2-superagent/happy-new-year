"""Run against a local copy of the Pages build. Use a new browser profile per test."""
import sys,shutil
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3335/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:print('http error',r.status,r.url) if r.status>=400 else None)
 page.set_default_timeout(6000)
 page.goto(url)
 page.evaluate('document.fonts.ready')
 def shot(name):
  page.wait_for_timeout(330)
  page.screenshot(path='/tmp/'+name+'.png')
 def tap(k):
  page.locator('[data-cmd="'+k+'"]').last.tap()
 def state():return page.evaluate('JSON.parse(previewStore.read())')
 def close():tap('close')
 def start():
  page.tap('#begin')
  page.wait_for_selector('#hud')
  assert page.locator('#world canvas').count()
 page.on('pageerror',lambda e: print(e,flush=True))
 start()
 shot('newHand')
 page.tap('#action')
 page.wait_for_timeout(360)
 shot('newMatch')
 page.wait_for_timeout(1400)
 shot('newSpark')
 for i in [2,7,6]:
  page.evaluate('i=>previewStore.write(JSON.stringify({sel:i,visits:[0,0],bag:Array(12).fill(1)}))',i)
  page.reload()
  start()
  shot('new'+str(i))
  page.tap('#action')
  page.wait_for_selector('#action',timeout=10000)
  print(page.inner_text('#action'),flush=True)
  page.tap('#action')
  page.wait_for_function('()=>JSON.parse(previewStore.read()).fired>0',timeout=10000)
 assert not errors,errors
