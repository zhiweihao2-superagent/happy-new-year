"""Pages only. Walk up to Zhou, shop, then verify the demo did not touch the save."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":390,"height":812},has_touch=True)
    a.set_default_timeout(90000)
    errors=[]
    a.on("pageerror",lambda e:errors.append(str(e)))
    a.goto((sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:5858/")+"?demo=stall")
    ev=a.evaluate
    ev("localStorage.setItem('newyear-v3','sentinel')")
    a.tap("#begin")
    a.wait_for_function("()=>__ny.world()?.pos.z < -18")
    assert ev("__ny.state().money===200")
    a.keyboard.down("w")
    a.wait_for_function("()=>__ny.world().pos.x>.6")
    a.keyboard.up("w")
    a.wait_for_function("()=>nyGuide.textContent.includes('老周')")
    a.tap("#nyGuide")
    a.tap('[data-cmd="item:1"]')
    a.tap('[data-cmd="buy:1"]')
    a.tap('[data-cmd="use:1"]')
    assert ev("__ny.state().money===198")
    assert ev("localStorage.getItem('newyear-v3')==='sentinel'")
    assert not errors,errors
    print("PASS walk, shop and isolated storage")
    browser.close()
