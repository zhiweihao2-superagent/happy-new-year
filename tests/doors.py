"""Check actual touch targets at the jamb, including while a job is active."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    page=browser.new_page(viewport={"width":375,"height":740},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e: (errors.append(e),print(e,flush=True)))
    page.set_default_timeout(60000)
    page.goto(sys.argv[1])
    ev=page.evaluate
    ev("()=>{THREE.WebGLRenderer=class extends THREE.WebGLRenderer{constructor(o){super(o);this.render=()=>{}}};document.querySelector('#begin').click()}")
    page.wait_for_selector('#pause')
    ev("document.querySelector('#skipLesson').click()")
    def cmd(k):ev('k=>__ny.cmd(k)',k)
    def enter(name):
        page.wait_for_function("""name=>!nyGuide.hidden&&nyGuide.dataset.cmd==='ny:go:enter'&&nyGuide.textContent.includes(name)""",arg=name)
        assert not page.locator('#door').is_visible()
        assert not page.locator('#nyPin').is_visible()
        page.tap('#nyGuide')
        page.wait_for_selector('#veil:not([hidden])')
        if name in ("爷爷奶奶家","姥姥姥爷家"):
            h=name[:-1]
            before=ev("__ny.state().favor").get(h,0)
            page.tap('#sheet [data-cmd="chatHost:'+h+'"]')
            assert ev("__ny.state().favor")[h]>before
        print(name,flush=True)
        cmd('close')
    # Walk through the gate from both sides, then try to cross each leaf.
    crossings=ev("""()=>{
        const w=__ny.world();
        function walk(x,z,dx,dz){
            w.brake();
            Object.assign(w.pos,{x,z,yaw:0});
            for(let i=0;i<90;i++)w.step(dx,dz,1/60);
            w.brake();
            return [w.pos.x,w.pos.z];
        }
        return [walk(0,-4,0,-1),walk(0,-8.4,0,1),walk(0,-7,1,0),walk(0,-7,-1,0)];
    }""")
    assert crossings[0][1]<-8 and crossings[1][1]>-5, crossings
    assert all(.7<abs(x)<1 for x,z in crossings[2:]),crossings
    print("PASS courtyard gate",crossings,flush=True)
    cmd('cafeGo')
    enter('黑网吧')
    for d in ev('__ny.world().doors.filter(d=>d.kind!=="stall")'):
        ev("""d=>Object.assign(__ny.world().pos,d.x?
          {x:Math.sign(d.x)*5.43,z:d.z+.84,yaw:-Math.sign(d.x)*Math.PI/2}:
          {x:.8,z:6.95,yaw:Math.PI})""",d)
        enter(d['name'])
    cmd('ny:job:1')
    ev('Object.assign(__ny.world().pos,{x:-5.41,z:-13,yaw:Math.PI/2})')
    enter('爷爷奶奶家')
    ev('Object.assign(__ny.world().pos,{x:-3,z:-13})')
    page.wait_for_function("()=>nyGuide.dataset.cmd==='ny:touch'&&!nyTouch.hidden")
    assert not errors,errors
    print('PASS all doors and active task')
    browser.close()
