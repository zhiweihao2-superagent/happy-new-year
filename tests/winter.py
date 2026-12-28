"""Winter controls, physical marks, sound, light and shader smoke tests."""
from playwright.sync_api import sync_playwright
import sys,shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 def report(e):
  errors.append(str(e));print(str(e)[:800],flush=True)
 a.on("pageerror",lambda err:report(err.stack))
 a.on("console",lambda m:report(m.text) if m.type=='error' and 'Shader' in m.text else None)
 a.set_default_timeout(50000)
 a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4032/')
 ev=a.evaluate
 ev('document.querySelector("#begin").click()')
 a.wait_for_selector('#pause')
 def cmd(k):ev('k=>__ny.cmd(k)',k)
 def shot(k):
  a.wait_for_timeout(430);a.screenshot(path='/tmp/winter-'+k+'.png');print(k,flush=True)
 assert ev('!!__ny.world()')
 shot('yard')
 cmd('preferences')
 for key in ['left','sense','steady','quiet','quality','quality']:cmd('pref:'+key)
 shot('settings')
 cmd('close');shot('left')
 cmd('ny:cart');a.wait_for_function('()=>nyGuide.dataset.cmd==="ny:ride"')
 cmd('ny:ride');shot('push')
 ev('''()=>{let w=__ny.world();for(let i=0;i<28;i++)w.step(0,-1,.06)}''')
 a.wait_for_function('()=>__ny.world().traces.count()>4')
 cmd('ny:ride')
 ev('__ny.world().pos.yaw=Math.PI/2;__ny.world().pos.pitch=-.58')
 shot('tracks')
 cmd('home')
 ev('''()=>{const w=__ny.world();w.light("#ff3535",3,[0,.8,3]);}''')
 shot('glow')
 a.reload()
 ev('document.querySelector("#begin").click()')
 a.wait_for_selector('#pause')
 assert ev('__ny.state().options.left&&__ny.state().options.quality===0')
 assert not errors,errors
 print('PASS winter')
