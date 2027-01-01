"""Input and hit regression in a disposable browser profile."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=b.new_page(viewport={"width":390,"height":844},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
    a.goto(sys.argv[1] if len(sys.argv)>1 else "http://localhost:5970/")
    ev=a.evaluate
    ev('''()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
      constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}''')
    a.wait_for_selector('#pause')
    a.tap('#skipLesson')
    ev('''()=>{const s=__ny.state();s.commentUnlocked[9]=true;s.bag[9]=2;__ny.cmd("use:9")}''')
    a.wait_for_selector('#aim:visible',timeout=10000)
    ev('window.w=__ny.world();window.s=__ny.state();window.yaw0=w.pos.yaw')
    a.mouse.move(170,410);a.mouse.down();a.mouse.move(276,340);a.mouse.up()
    assert ev('Math.abs(w.pos.yaw-yaw0)>.25&&s.bag[9]===2')
    print("drag ok",flush=True)
    ev('Object.assign(w.pos,{x:2.25,z:-27.5,yaw:0,pitch:-.2})')
    a.wait_for_function('()=>w.shotHit(.5,.5).index===4',timeout=5000)
    a.touchscreen.tap(195,422)
    a.wait_for_timeout(400)
    print(ev('[s.rounds,s.outing.upset,speech.textContent]'),flush=True)
    assert ev('s.rounds===49&&s.outing.upset[4]===1&&w.village.people[4].backAt!=null')
    r=a.locator('#action').bounding_box()
    x,y=r['x']+r['width']/2,r['y']+r['height']/2
    a.mouse.move(x,y);a.mouse.down();a.wait_for_timeout(470);a.mouse.move(x-80,y-60);a.mouse.up()
    assert ev('s.rounds<49&&s.outing.upset[4]===1&&w.pos.yaw>.15')
    ev('Object.assign(w.pos,{x:1,z:3,yaw:-.46,pitch:-.19})')
    a.wait_for_function('()=>w.hit(.5,.5)==="wood"',timeout=5000)
    a.wait_for_timeout(400);a.touchscreen.tap(195,422)
    assert ev('s.wood') and not errors
    print("PASS hit, burst, button drag, wood")
    b.close()
