"""Run against Pages. Two real browser touch contacts, both press orders."""
import shutil, sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4048/'
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width':360,'height':720},has_touch=True)
    page.set_default_timeout(90000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("localStorage.setItem('newyear-v3',JSON.stringify({sel:2,visits:[0,0],bag:Array(12).fill(5)}))")
    page.goto(url)
    # Keep all game and input logic active, skip GPU submission on software-only CI.
    if "--no-draw" in sys.argv:
        page.evaluate("""()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL {constructor(opts){super(opts);this.render=()=>{};}}}""")
    page.evaluate('document.querySelector("#begin").click()')
    page.wait_for_selector('#action')
    session=page.context.new_cdp_session(page)
    def touch(kind,*pts):
        session.send('Input.dispatchTouchEvent',{'type':'touch'+kind,'touchPoints':list(pts)})
    def point(selector,id):
        r=page.locator(selector).bounding_box()
        return dict(x=r['x']+r['width']/2,y=r['y']+r['height']/2,id=id)
    for i in [2,3,4,0]:
        page.wait_for_selector('#pause')
        page.evaluate('i=>{__ny.cmd("pick:"+i);Object.assign(__ny.world().pos,{x:0,z:-24,yaw:0})}',i)
        assert page.evaluate('__ny.state().sel')==i
        before=page.evaluate('__ny.state().fired')
        stick=point('#pad',1)
        stick['y']-=24
        action=point('#action',2)
        first,second=(stick,action) if i%2==0 else (action,stick)
        touch('Start',first)
        touch('Start',first,second)
        page.evaluate('window.startZ=__ny.world().pos.z')
        page.wait_for_function('()=>charge.dataset.charge && JSON.parse(charge.dataset.charge).held>.95')
        delta=page.evaluate('startZ-__ny.world().pos.z')
        print(i,delta,flush=True)
        assert delta>.3
        touch('End')
        page.wait_for_function('n=>__ny.state().fired>n',arg=before)
        page.wait_for_function('()=>!charge.dataset.charge')
    assert not errors,errors
    browser.close()
