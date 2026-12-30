"""Pass through the arch, reach the ice, and verify bell and menu visits."""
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
    result=ev("""()=>{
      const w=__ny.world();
      function walk(x,z,dx,dz,n){
        w.brake();Object.assign(w.pos,{x,z,yaw:0});
        for(let i=0;i<n;i++)w.step(dx,dz,1/60);
        return [w.pos.x,w.pos.z];
      }
      const centre=walk(0,-30,0,-1,229);
      const side=walk(1.5,-30,0,-1,130);
      const post=walk(2.11,-32,0,-1,90);
      const ice=walk(...centre,1,0,145);
      w.brake();
      return {centre,side,post,ice,skating:w.onIce(...ice),
        phantom:w.doors.some(d=>d.z===-31)};
    }""")
    print(result,flush=True)
    assert result["centre"][1]<-42 and result["side"][1]<-36
    assert result["post"][1]>-35 and result["skating"] and not result["phantom"]
    cmd('ny:spot:7')
    page.wait_for_function("()=>!nyTouch.hidden&&nyTouch.textContent.includes('敲新年钟')")
    page.tap('#nyTouch')
    assert 7 in ev("__ny.state().outing.found")
    cmd("visit")
    for name in ("周婶","孙爷爷"):
        page.tap('#sheet [data-cmd="host:'+name+'"]')
        page.wait_for_selector('#sheet [data-cmd="chatHost:'+name+'"]')
        cmd('visit')
    assert not errors,errors
    print('PASS arch')
    browser.close()
