"""Drive across the expanded river and inspect portrait/landscape controls."""
from playwright.sync_api import sync_playwright
import sys,shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 def report(e):
  errors.append(e.stack);print(e.stack,flush=True)
 a.on("pageerror",report)
 a.set_default_timeout(45000)
 a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4039/')
 ev=a.evaluate
 ev('document.querySelector("#begin").click()')
 a.wait_for_selector('#pause')
 a.tap("#skipLesson")
 def cmd(k):ev('k=>__ny.cmd(k)',k)
 def shot(k):
  a.wait_for_timeout(450)
  a.screenshot(path='/tmp/river29-'+k+'.png')
  print(k,flush=True)
 shot('start')
 a.tap('#pause');shot('menu')
 a.tap('[data-cmd="pauseSound"]')
 assert not ev('__ny.state().sound')
 a.tap('#sheet [data-cmd="ny:home"]');shot('book');cmd('close')
 cmd('ny:cart')
 a.wait_for_function('()=>nyGuide.dataset.cmd==="ny:ride"')
 a.tap('#nyGuide')
 a.wait_for_function('()=>nyGuide.textContent.includes("停车")')
 def drive(yaw,n):
  return ev('''([yaw,n])=>{const w=__ny.world();w.brake();w.pos.yaw=yaw;
    for(let j=0;j<n;j++)w.step(0,-1,.06);
    w.brake();return [w.pos.x,w.pos.z]}''',[yaw,n])
 assert drive(-1.5708,150)[0]>38
 assert drive(0,110)[1]<-61
 drive(2.25,0)
 shot('corner')
 assert drive(1.5708,75)[0]<25
 assert drive(3.14159,130)[1]>-42
 drive(.64,0)
 shot('south')
 assert drive(0,38)[1]<-46
 assert drive(1.5708,160)[0]<4
 a.wait_for_function('()=>!game.classList.contains("onSled")')
 cmd('home')
 for x,y in [(320,568),(667,375),(390,844)]:
  a.set_viewport_size({'width':x,'height':y});shot(str(x))
  hits=ev('''()=>{const buttons=[...document.querySelectorAll("#hud button:not(.tag),#sound")].filter(b=>b.offsetWidth&&!b.hidden&&getComputedStyle(b).visibility!=="hidden"),hits=[];
  buttons.forEach((u,i)=>{const r=u.getBoundingClientRect();for(const v of buttons.slice(i+1)){const s=v.getBoundingClientRect();if(r.left<s.right&&r.right>s.left&&r.top<s.bottom&&r.bottom>s.top)hits.push([u.id,v.id])}});return hits}''')
  assert not hits,(x,y,hits)
 cmd('ny:job:0');shot('job')
 assert not errors,errors
 print("PASS river")
