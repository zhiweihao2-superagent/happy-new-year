"""Verify inventory and actual animated pot height in a disposable game session."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    a=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    errors=[]
    a.on('pageerror',lambda e:errors.append(str(e)))
    def instrument(route):
        res=route.fetch()
        js=res.text()
        js=js.replace('  function fire(i,anchor,station){','  window.testFire=fire; function fire(i,anchor,station){')
        js=js.replace('      const age=t-flight;', '      if(t-flight<3)window.peak=Math.max(window.peak||0,pan.position.y); const age=t-flight;')
        route.fulfill(response=res,body=js)
    a.route('**/village.js*',instrument)
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:5970/')
    ev=a.evaluate
    ev('()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{constructor(o){super(o);this.render=()=>{}}};begin.click()}')
    a.wait_for_selector('#pause')
    a.tap('#skipLesson')
    ev('()=>{const s=__ny.state();s.bag.fill(3);s.left=0;__ny.cmd("ny:spot:1")}')
    a.wait_for_timeout(650)
    ev('()=>{window.peak=0;for(const id of [1,2,4,6,7,8,9,10,11])testFire(id,[-2.2,0,2.6])}')
    a.wait_for_timeout(800)
    assert ev('window.peak<.2'),errors
    peaks=[]
    for n,i in enumerate([0,3,5]):
        ev('__ny.cmd("ny:touch")')
        a.wait_for_selector('[data-cmd="ny:cover:5"]',timeout=4500)
        assert a.locator('[data-cmd^="ny:cover:"]').count()==3
        if n==0:
            a.wait_for_timeout(450)
            a.screenshot(path='/tmp/pot78.png')
            ev('__ny.cmd("ny:cover:7")')
            assert ev('__ny.state().bag[7]===3')
        ev('window.peak=0')
        a.tap('[data-cmd="ny:cover:'+str(i)+'"]')
        ev('i=>__ny.cmd("ny:cover:"+i)',i)
        a.wait_for_function('n=>__ny.state().outing.potWins===n',arg=n+1,timeout=8500)
        a.wait_for_selector('#pause:visible',timeout=8500)
        peaks.append(ev('window.peak'))
        assert ev('i=>__ny.state().bag[i]===2&&__ny.state().left===2',i)
        print(i,peaks[-1],errors,flush=True)
    assert peaks[0]<peaks[1]<peaks[2] and not errors
    b.close()
