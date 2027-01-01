"""Run from the main village menu and return to the existing save."""
from playwright.sync_api import sync_playwright
import shutil,sys
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 a.set_default_timeout(30000)
 errors=[]
 a.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
 a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5997/')
 ev=a.evaluate
 ev("""()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}""")
 a.tap('#skipLesson')
 a.tap('#pause')
 def click(key):a.tap('[data-cmd="'+key+'"]')
 click('ny:potSetup')
 a.tap('#potChoices button:nth-child(3)')
 assert '18.0' in a.inner_text('#potEstimate')
 a.screenshot(path='/tmp/combo98.png')
 before=ev('JSON.stringify(__ny.state().bag)')
 click('ny:launchPot')
 a.wait_for_selector('#potSight',timeout=40000)
 print('airborne',flush=True)
 a.wait_for_selector('#potFire:enabled')
 r=a.locator('#potFire').bounding_box()
 a.mouse.move(r['x']+43,r['y']+43);a.mouse.down();a.wait_for_timeout(1250);a.mouse.up()
 a.screenshot(path='/tmp/fire98.png')
 print(a.inner_text('#potReadout'),flush=True)
 a.wait_for_selector('[data-cmd="ny:launchPot"]',timeout=55000)
 print(a.inner_text('#sheet'),flush=True)
 assert ev('JSON.stringify(__ny.state().bag)')==before
 assert ev('__ny.state().outing.potBest>0')
 a.tap('#sheet .close');a.wait_for_selector('#pause:visible')
 assert ev('potRelay.hidden&&veil.hidden')
 assert not errors
