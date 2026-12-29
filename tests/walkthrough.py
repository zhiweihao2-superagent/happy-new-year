"""Play the first village walkthrough using the actual HUD controls."""
import shutil,sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":375,"height":812},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:errors.append(str(e)))
    a.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:5656/")
    ev=a.evaluate
    ev('document.querySelector("#begin").click()')
    a.wait_for_selector("#pause",timeout=65000)
    a.set_default_timeout(30000)
    def step(hint,selector,i):
        a.wait_for_function("x=>!coach.hidden&&coachHint.textContent.includes(x)",arg=hint)
        print(i,ev("coachHint.textContent"),flush=True)
        a.wait_for_timeout(280)
        a.screenshot(path="/tmp/c56"+str(i)+".png")
        if selector:a.tap(selector)
    step("摇杆",None,0)
    b=a.locator("#pad").bounding_box()
    x,y=b["x"]+b["width"]/2,b["y"]+b["height"]/2
    a.mouse.move(x,y);a.mouse.down();a.mouse.move(x,y-38)
    a.wait_for_function("()=>coachHint.textContent.includes('赚钱')");a.mouse.up()
    step("赚钱","#earn",1)
    step("到村口",'[data-cmd="ny:spot:6"]',2)
    step("捡 2","#nyTouch",3)
    step("去村街","#lessonGo",4)
    step("靠近","#nyGuide",5)
    step("摊上",'[data-cmd="item:1"]',6)
    step("买一盒",'[data-cmd="buy:1"]',7)
    step("现在就玩",'[data-cmd="use:1"]',8)
    step("「点火」","#action",9)
    a.wait_for_function("()=>__ny.state().walkthrough==='done'",timeout=20000)
    assert ev('__ny.state().money===0&&__ny.state().fired===1&&coach.hidden')
    assert not errors,errors
    a.reload()
    ev('document.querySelector("#begin").click()')
    a.wait_for_selector("#pause",timeout=65000)
    assert ev("coach.hidden")
    a.tap("#pause");a.tap('[data-cmd="lesson"]')
    a.tap("#skipLesson")
    assert ev("coach.hidden&&__ny.state().walkthrough==='skipped'&&__ny.state().money===0")
    print("PASS")
