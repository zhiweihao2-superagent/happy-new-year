"""Check aim ray, off-center touch and magazine size."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
    def hooks(route):
        res=route.fetch()
        src=res.text().replace('window.__ny = {','window.__ny = { fx,quantity,use,shoot,armTest(){gun=true;setAim(.5,.5);refresh()},')
        route.fulfill(response=res,body=src)
    a.route('**/game.js*',hooks)
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5987/')
    ev=a.evaluate
    ev('''()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
        constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}''')
    a.wait_for_selector('#pause',timeout=75000)
    a.tap('#skipLesson')
    ev("""()=>{const g=window.g=__ny,s=window.s=g.state(),w=window.w=g.world();
        s.bag[9]=1;s.rounds=0;s.stamps.fill(true);s.sel=9;w.pos.pitch=-.75;
        g.armTest();window.shots=[];g.fx.shot=(x,y,from,to)=>shots.push([x,y,w.projectPoint(...to)])}""")
    assert ev('g.quantity(9)===50')
    a.wait_for_timeout(500)
    a.touchscreen.tap(80,350)
    print(ev("shots"),flush=True)
    assert ev('shots.length===1&&shots[0].every((v,i)=>i===2?Math.hypot(v.x-.5,v.y-.5)<.00001:v===.5)&&g.quantity(9)===49')
    assert ev('()=>{for(let i=0;i<49;i++)if(!g.use(9))return false;return !g.use(9)&&g.quantity(9)===0}')
    assert not errors,errors
