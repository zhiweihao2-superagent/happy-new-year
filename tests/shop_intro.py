"""First visit, first red packet and purchase through the mobile UI."""
import shutil, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    page=b.new_page(viewport={"width":375,"height":812},has_touch=True)
    page.set_default_timeout(45000)
    page.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:4047/")
    page.tap("#begin")
    page.tap("#skipLesson")
    page.wait_for_selector('#nyGuide[data-cmd="ny:go:shop"]')
    page.screenshot(path="/tmp/intro37.png")
    page.tap("#nyGuide")
    def tap(cmd):
        page.tap('#sheet [data-cmd="'+cmd+'"]')
        print(cmd,flush=True)
    tap("visit")
    tap("host:爷爷奶奶")
    tap("greet:0:0")
    tap("claim:0")
    tap("shop")
    tap("item:0")
    tap("buy:0")
    tap("use:0")
    page.tap("#bagBtn")
    tap("shop")
    assert page.evaluate("JSON.parse(previewStore.read()).spent") == 1
    b.close()
