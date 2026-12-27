"""Exercise the actual gun input and timeline with a disposable game state."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':360,'height':760},has_touch=True)
 a.set_default_timeout(120000)
 errors=[]
 a.on('pageerror',lambda err:errors.append(err.stack))
 a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3335/')
 e=a.evaluate
 e('document.querySelector("#begin").click()')
 a.wait_for_selector('#nyBook')
 e('''()=>{const s=__ny.state();s.money=18;s.bag[9]=1;s.commentUnlocked[9]=true;
 Object.assign(__ny.world().pos,{x:1,z:3,yaw:-.46,pitch:-.19});__ny.cmd("pick:9")}''')
 a.wait_for_function("()=>!document.getElementById('aim').hidden")
 assert e("__ny.world().hit(.5,.5)")== "wood"
 a.touchscreen.tap(180,380)
 a.wait_for_function("()=>__ny.state().wood")
 assert e("__ny.state().money===8")
 a.wait_for_function("()=>__ny.world().village.people[4].z>-4")
 a.screenshot(path='/tmp/rescue25.png')
 a.wait_for_function("()=>!veil.hidden&&sheet.textContent.includes('火已扑灭')")
 e('__ny.cmd("close")')
 a.wait_for_function("()=>__ny.world().village.people[4].z===-30.7")
 assert not errors,errors
 print("PASS rescue")
