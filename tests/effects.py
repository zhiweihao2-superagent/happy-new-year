"""Exercise every show, hand-drawn wishes, and repeat playback in low graphics mode."""
from playwright.sync_api import sync_playwright
import shutil,glob,os
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=shutil.which('chromium') or sorted(glob.glob(os.path.expanduser('~/.cache/ms-playwright/chromium-*/chrome-linux64/chrome')))[-1],args=['--disable-webgl'])
 page=browser.new_page(viewport={'width':375,'height':812})
 page.set_default_timeout(30000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto('http://127.0.0.1:3335/')
 stats=page.evaluate("""()=>{
 const canv=document.createElement('canvas')
 canv.style='width:375px;height:812px;position:fixed;left:-1000px'
 document.body.appendChild(canv)
 const fx=festivalFX(canv), ctx=canv.getContext('2d')
 let result=[]
 for(let i=0;i<12;i++){
  let ended=false;fx.stop()
  if(i===9)fx.shot(.5,.45)
  else fx.fire(i,.5,.68,[[.5,.4]],()=>ended=true)
  let painted=0;
  for(let t=0;t<210;t++){
    fx.tick(.05,false)
    if(t%6===2&&new Uint32Array(ctx.getImageData(0,0,375,812).data.buffer).some(c=>c!==0))painted++
    if(ended)break
  }
  if(!painted||(!ended&&i!==9))throw Error('effect '+i)
  result.push(painted)
 }
 canv.remove()
 return result
 }""")
 print('Nonempty sampled frames by effect',stats)
 page.evaluate("""()=>previewStore.write(JSON.stringify({bag:[0,0,0,0,0,0,0,0,0,0,0,1],visits:[68,100],sel:11}))""")
 page.reload()
 page.click('#begin')
 page.click('#action')
 c=page.locator('#drawing').bounding_box()
 page.mouse.move(c['x']+60,c['y']+50)
 page.mouse.down()
 for x,y in [(190,140),(260,45)]:page.mouse.move(c['x']+x,c['y']+y,steps=9)
 page.mouse.up()
 page.click('[data-cmd=preview]')
 page.click('[data-cmd=wish]')
 page.wait_for_function("()=>{const a=document.getElementById('action');return !a.hidden&&a.textContent=='划火柴'}",timeout=90000)
 page.click('#action')
 page.wait_for_selector('[data-cmd=replay]',timeout=90000)
 page.click('[data-cmd=replay]')
 assert page.evaluate("JSON.parse(previewStore.read()).bag[11]")==0
 assert not errors,errors
 print('PASS handwriting, replay and non-WebGL fallback')
 browser.close()
