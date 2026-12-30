"""Snowman steps survive re-entry, keep the daily coin unique, reset at dawn."""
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
    def touch(label):
        page.wait_for_function("s=>!nyTouch.hidden&&nyTouch.textContent===s",arg=label)
        page.tap('#nyTouch')
        page.wait_for_timeout(850)
    cmd("ny:spot:6")
    before=ev("__ny.state().money")
    touch("翻雪堆")
    touch("滚个大雪球")
    assert ev("__ny.state().outing.sculpt")==1
    page.reload()
    ev("()=>{THREE.WebGLRenderer=class extends THREE.WebGLRenderer{constructor(o){super(o);this.render=()=>{}}};document.querySelector('#begin').click()}")
    page.wait_for_selector('#pause')
    cmd("ny:spot:6")
    touch("放上小雪球")
    touch("装扮雪人")
    touch("和雪人打招呼")
    assert ev("__ny.state().outing.sculpt")==3
    assert ev("__ny.state().money")==before+2
    cmd("ny:dawn")
    assert ev("__ny.state().outing.sculpt")==0
    assert not errors,errors
    print("PASS snowman, save, payment, dawn")
    browser.close()
