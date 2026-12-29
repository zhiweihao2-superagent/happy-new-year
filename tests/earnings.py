"""Check menu destinations, daily task availability, and claim accounting."""
import shutil,sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":375,"height":812},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:errors.append(str(e)))
    a.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:5555/")
    ev=a.evaluate
    ev('document.querySelector("#begin").click()')
    a.wait_for_selector("#pause",timeout=65000)
    def cmd(k):ev("k=>__ny.cmd(k)",k)
    def tap(k):a.tap('#sheet [data-cmd="'+k+'"]')
    def check(text):
        assert text in a.inner_text("#sheet"),a.inner_text("#sheet")
        assert not ev('veil.classList.contains("inside")')
    a.tap("#pause")
    check("村里菜单")
    tap("ny:jobs")
    check("还可赚 40 元")
    a.wait_for_timeout(450)
    a.screenshot(path="/tmp/tasks55.png")
    tap("visit")
    check("预计")
    cmd("close")
    a.tap("#earn")
    tap("ny:job:0")
    for _ in range(3):cmd("ny:touch")
    cmd("close")
    a.tap("#earn")
    check("去拜年拆红包")
    tap("ny:job:0")
    tap("ny:bless:0")
    tap("ny:claim:0")
    tap("ny:jobs")
    check("还可赚 32 元")
    tap("ny:spot:6")
    a.wait_for_function("()=>!nyTouch.hidden&&nyTouch.textContent.includes('翻雪堆')")
    a.tap("#nyTouch")
    a.tap("#earn")
    check("还可赚 30 元")
    assert ev("__ny.state().earned")==10
    tap("pairs")
    assert ev('veil.classList.contains("inside")')
    cards={}
    for j in range(8):
        cmd("flip:"+str(j))
        if "四对集齐" in a.inner_text("#sheet"):break
        ch=a.locator(".tiles > *").nth(j).inner_text()
        cards.setdefault(ch,[]).append(j)
    for pair in cards.values():
        for j in pair:cmd("flip:"+str(j))
    tap("ny:jobs")
    check("还可赚 28 元")
    cmd("close")
    a.tap("#pause")
    check("还可赚 28 元")
    cmd("map")
    check("村里地图")
    cmd("tomorrow")
    cmd("ny:jobs")
    check("还可赚 40 元")
    assert not errors,errors
    print("PASS daily rewards and menu")
    browser.close()
