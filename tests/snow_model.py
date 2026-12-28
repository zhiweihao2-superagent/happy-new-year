"""Check the Blender asset, interactive pivots and reset."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=b.new_page(viewport={"width":390,"height":844})
    a.set_default_timeout(60000)
    a.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:4053/")
    a.evaluate("""()=>{
      const GL=THREE.WebGLRenderer;
      THREE.WebGLRenderer=class extends GL {constructor(opts){super(opts);this.render=()=>{};}};
      document.querySelector("#begin").click();
    }""")
    a.wait_for_selector("#pause")
    assert a.evaluate('()=>__ny.world().village.hat.isMesh && __ny.world().village.nose.isMesh')
    a.evaluate('__ny.cmd("ny:spot:0")')
    a.wait_for_function('()=>!nyTouch.hidden')
    a.evaluate('__ny.cmd("ny:touch")')
    a.wait_for_function('()=>__ny.world().village.hat.position.x>.22 && __ny.world().village.nose.position.y<1')
    a.wait_for_function('()=>__ny.world().village.hat.position.x===0 && __ny.world().village.nose.position.y>1.65')
    print("PASS snowman")
    b.close()
