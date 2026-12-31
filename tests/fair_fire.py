"""Exercise market stall impact, cleanup and the daily opening bonus."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
    def hooks(route):
        res=route.fetch()
        src=res.text().replace('window.__ny = {','window.__ny = { fx,flightParams,')
        route.fulfill(response=res,body=src)
    a.route('**/game.js*',hooks)
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3335/')
    ev=a.evaluate
    ev('''()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
        constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}''')
    a.wait_for_selector('#pause')
    a.tap('#skipLesson')
    ev('()=>{__ny.cmd("fair");window.w=__ny.world();window.s=__ny.state()}')
    a.wait_for_function("()=>w.fair.crowd?.visible")
    ev("""()=>{window.f=w.fair;window.fx=__ny.fx;fx.sound(false);
        Object.assign(w.pos,f.point(-1,26.2),{yaw:Math.PI,pitch:-.23})}""")
    a.wait_for_function("()=>w.shotHit(.5,.5).kind==='stall'",timeout=7000)
    ev("""()=>{const hit=w.shotHit(.5,.5);fx.shot(.5,.5,w.rayPoint(.7,.7,.91),w.rayPoint(.5,.5,hit.distance))}""")
    a.wait_for_function('()=>f.stalls[4].mess&&nyGuide.dataset.cmd==="ny:tidy:4"',timeout=8000)
    assert ev("f.stalls[4].drops.some(m=>m.visible)")
    ev("""()=>{window.first=f.stalls[4].mess.at;
        const land=__ny.flightParams(1).land;
        if(Math.abs(f.local(land).x+2.41)>.08||land.y!==1.04)throw Error(JSON.stringify(land));
        window.hitAt=[land.x,land.y+.3,land.z]}""")
    a.wait_for_function('()=>Math.abs(f.stalls[4].rack.rotation.z)>.08')
    a.wait_for_timeout(450)
    ev("()=>fx.fire(0,.5,.5,[],()=>{},null,hitAt,0)")
    a.wait_for_function('()=>f.stalls[4].mess.at>first')
    a.tap("#nyGuide")
    assert ev("!f.stalls[4].mess&&!f.stalls[4].rack.rotation.z&&f.stalls[4].drops.every(m=>!m.visible)")
    ev("""()=>{Object.assign(w.pos,f.point(0,-.1),{yaw:Math.PI/2,pitch:-.39});
      const p=f.point(0,f.padZ);
      window.testPad=[p.x,.3,p.z];window.before=[s.bag[1],s.outing.loot[3]];
      fx.fire(0,.5,.5,[],()=>{},null,testPad,0)}""")
    a.wait_for_function('()=>s.outing.openedDay===s.day',timeout=6000)
    ev('()=>{fx.stop();fx.fire(6,.5,.5,[],()=>{},null,testPad,0)}')
    a.wait_for_timeout(1000)
    assert ev("s.bag[1]===before[0]+1&&s.outing.loot[3]===before[1]+1")
    assert ev("JSON.parse(previewStore.read()).outing.openedDay===s.day")
    assert not errors,errors
    print("PASS market impact, tidy, opening gifts, duplicate protection")
