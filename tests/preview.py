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
  page.locator('[data-cmd="'+k+'"]:visible').last.tap(timeout=30000)
 def state():return page.evaluate('JSON.parse(previewStore.read())')
 def close():tap('close')
 def start():
  page.evaluate("document.getElementById('begin').click()")
  page.wait_for_selector('#hud')
  assert page.locator('#world canvas').count()
  page.wait_for_timeout(2500)
 start()
 shot('yard')
 page.keyboard.down('w')
 page.wait_for_timeout(550)
 page.keyboard.up('w')
 shot('walk')
 tap('home')
 tap('visit')
 tap('host:爷爷奶奶')
 shot('greet')
 tap('greet:0:2')
 assert state()['money']==0
 pending=state()['visits'][0]
 page.reload()
 start()
 tap('visit')
 tap('host:爷爷奶奶')
 tap('claim:0')
 assert state()['money']==-pending
 tap('visit')
 tap('host:姥姥姥爷')
 tap('greet:1:1')
 tap('claim:1')
 m=state()['money']
 assert m>=168
 close()
 tap('shop')
 tap('item:11')
 tap('unlock:11')
 page.wait_for_selector('[data-cmd="unlockDone:11"]')
 page.wait_for_timeout(700)
 tap('unlockDone:11')
 page.wait_for_selector('[data-cmd="buy:11"]',state='attached',timeout=20000)
 page.wait_for_timeout(600)
 tap('buy:11')
 assert state()['money']==m-168
 tap('use:11')
 tap('type')
 page.fill('#word','新年快乐')
 tap('preview')
 tap('wish')
 page.wait_for_function("()=>{const a=document.getElementById('action');return !a.hidden&&a.textContent=='划火柴'}",timeout=90000)
 page.tap('#action',timeout=30000)
 page.wait_for_timeout(6800)
 shot('fire')
 page.wait_for_selector('[data-cmd="replay"]',timeout=90000)
 close()
 tap('visit')
 tap('bill')
 tap('tomorrow')
 tap('visit')
 tap('host:爷爷奶奶')
 tap('greet:0:0')
 tap('claim:0')
 close()
 tap('shop')
 tap('item:9')
 tap('unlock:9')
 page.wait_for_selector('[data-cmd="unlockDone:9"]')
 page.wait_for_timeout(700)
 tap('unlockDone:9')
 page.wait_for_selector('[data-cmd="buy:9"]',state='attached',timeout=20000)
 page.wait_for_timeout(600)
 tap('buy:9')
 m=state()['money']
 tap('use:9')
 page.wait_for_selector('#aim:visible')
 page.evaluate('Object.assign(__ny.world().pos,{x:1,z:3,yaw:-.46,pitch:-.19})')
 page.wait_for_function("()=>__ny.world().hit(.5,.5)==='wood'")
 page.touchscreen.tap(195,422)  # 按屏幕即瞄准射击
 page.wait_for_selector('[data-cmd="sky"].red',timeout=90000)
 assert state()['money']==m-10 and state()['rounds']==11
 tap('sky')
 shot('square')
 assert not errors,errors
 print('PASS pending/claim, two families, balance, purchase, F12, next day, F10 hit & penalty, visit night')
 b.close()
