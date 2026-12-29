from playwright.sync_api import sync_playwright
import sys,shutil
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
 a=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 errors=[]
 def report(e):
  print(e.stack,flush=True);errors.append(e)
 a.on("pageerror",report)
 a.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:3335/")
 e=a.evaluate
 e('document.querySelector("#begin").click()')
 a.wait_for_selector('#pause')
 def cmd(k):e('k=>__ny.cmd(k)',k)
 def check(k,shot=None):
  a.wait_for_function('k=>!nyGuide.hidden&&nyGuide.dataset.cmd===k',arg=k,timeout=16000)
  print(k,e('nyGuide.textContent'),flush=True)
  if shot:a.screenshot(path='/tmp/flow-'+shot+'.png')
 def click():e("nyGuide.click()")
 cmd('cafeGo');check('ny:go:enter','door');click()
 a.wait_for_selector('[data-cmd=pairs]')
 e('document.querySelector("[data-cmd=pairs]").click()')
 for turn in range(2):
  if turn:cmd('pairs')
  cards=[]
  for j in range(8):
   cmd('flip:'+str(j))
   cards.append(e('j=>document.querySelector(".tiles").children[j].textContent',j))
  for ch in set(cards):
   for j,c in enumerate(cards):
    if ch==c:cmd('flip:'+str(j))
  assert '四对集齐' in a.inner_text('#sheet')
  assert e('__ny.state().money')==2
 cmd('close')
 for i,k in enumerate(['go:stall','friend','job:0','job:2','bankSide','job:1']):
  e('i=>{let w=__ny.world(),n=w.village.people[i];Object.assign(w.pos,{x:n.x,z:n.z+2,yaw:0,pitch:-.12})}',i)
  check('ny:'+k,'granny' if i==2 else None)
 click()
 check('ny:touch')
 assert e('nyTouch.textContent')=='贴上联'
 click();cmd('ny:cancel');cmd('ny:job:1')
 a.wait_for_function("()=>nyGuide.textContent.includes('1/3')")
 cmd('ny:touch');cmd('ny:touch');cmd('ny:bless:1');cmd('ny:claim:1')
 assert e('__ny.state().money')==14
 cmd('ny:job:2');check('ny:route')
 assert e('nyTouch.textContent')=='带我过去'
 e('nyTouch.click()')
 a.wait_for_function("()=>nyGuide.textContent.includes('抱回')")
 cmd('ny:touch');cmd('ny:bless:0');cmd('ny:claim:2')
 cmd('ny:bankSide');check('ny:cart','bank');click()
 check('ny:ride','cart');click()
 a.wait_for_function("()=>nyGuide.textContent.includes('停车')")
 a.screenshot(path='/tmp/flow-ride.png')
 e('()=>{let w=__ny.world();for(let j=0;j<16;j++)w.step(0,-1,.06)}')
 assert e('__ny.world().pos.x')>8
 click()
 cmd('ny:spot:3');check('ny:touch')
 assert not errors
 print("PASS guidance")
