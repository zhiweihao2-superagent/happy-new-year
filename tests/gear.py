"""Run against a local copy of the Pages build. Use a new browser profile per test."""
import sys,shutil,glob,os
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3335/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium') or sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')))[-1],args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:print('http error',r.status,r.url) if r.status>=400 else None)
 page.set_default_timeout(30000)
 page.goto(url)
 page.evaluate('document.fonts.ready')
 def shot(name):
  page.wait_for_timeout(330)
  page.screenshot(path='/tmp/'+name+'.png',timeout=60000)
 def tap(k):
  if not page.locator('[data-cmd="'+k+'"]:visible').count() and page.locator('#talk:visible').count():
   page.tap('#talk');page.wait_for_timeout(400)
  if k.startswith('bar:') and not page.locator('#bar:visible').count():
   page.tap('#barToggle');page.wait_for_timeout(350)
  page.locator('[data-cmd="'+k+'"]:visible').last.tap(timeout=30000)
 def state():return page.evaluate('JSON.parse(previewStore.read())')
 def close():tap('close')
 def start():
  page.evaluate("document.getElementById('begin').click()")
  page.wait_for_selector('#hud')
  assert page.locator('#world canvas').count()
  page.wait_for_timeout(2500)
 page.on('pageerror',lambda e: print(e,flush=True))
 start()
 shot('newHand')
 page.tap('#action',timeout=30000)
 page.wait_for_timeout(360)
 shot('newMatch')
 page.wait_for_timeout(1400)
 shot('newSpark')
 for i in [2,7,6]:
  page.evaluate('i=>previewStore.write(JSON.stringify({sel:i,visits:[0,0],bag:Array(12).fill(1)}))',i)
  page.reload()
  start()
  shot('new'+str(i))
  page.tap('#action',timeout=30000)
  if i==2:
   # 按住屏幕/按钮即点火，短按松手后自动投出，不再需要第二次点投掷
   page.wait_for_function('()=>JSON.parse(previewStore.read()).fired>0',timeout=90000)
  else:
   page.wait_for_function("()=>{const a=document.getElementById('action');return !a.hidden&&a.textContent=='划火柴'}",timeout=90000)
   print(page.inner_text('#action'),flush=True)
   page.tap('#action',timeout=30000)
   page.wait_for_function('()=>JSON.parse(previewStore.read()).fired>0',timeout=90000)
 assert not errors,errors
