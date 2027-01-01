from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 a.set_default_timeout(7000)
 errors=[]
 a.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
 a.goto('http://127.0.0.1:5996/')
 a.wait_for_timeout(800)
 a.screenshot(path='/tmp/pot.png')
 assert not errors
 a.tap('#edit');a.tap('#right');a.tap('#rune');a.tap('#done');a.tap('#launch')
 a.wait_for_timeout(1300)
 a.screenshot(path='/tmp/fly.png')
 a.mouse.move(196,350);a.mouse.down();a.wait_for_timeout(750);a.mouse.up()
 print(a.inner_text('#ammo'),flush=True)
 a.wait_for_selector('#results',timeout=45000)
 print(a.inner_text('#stats'),flush=True)
 a.tap('#retry');a.wait_for_selector('#flight')
 assert not errors
