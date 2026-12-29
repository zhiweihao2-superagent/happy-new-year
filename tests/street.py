"""Exercise the stall and arcade, flip cards by reading the DOM and verify the offline assets."""
import shutil, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':390,'height':800},has_touch=True)
    errors=[]
    page.on("pageerror",lambda err:errors.append(str(err)))
    page.on("response",lambda r:errors.append(r.url) if r.status>=400 else None)
    page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4949/')
    ev=page.evaluate
    ev('document.getElementById("begin").click()')
    page.wait_for_selector('#pause',timeout=65000)
    def cmd(name):
        ev('name=>__ny.cmd(name)',name)
    for name in ['shop','lobby']:
        cmd(name)
        assert ev('veil.classList.contains("inside")&&!veil.style.backgroundImage')
        page.wait_for_timeout(500)
        page.screenshot(path='/tmp/street-'+name+'.png')
    assert "点灯阵" in page.inner_text("#sheet")
    for name in ["light","slide"]:
        page.tap('[data-cmd="retro:'+name+'"]')
        cells=page.locator(".keys > *")
        assert cells.count()==(16 if name=="light" else 9)
        hole=cells.all_text_contents().index("") if name=="slide" else 0
        i=hole+1 if hole%3!=2 else hole-1
        page.tap('[data-cmd="cell:'+str(i)+'"]')
        assert "1 步" in page.inner_text(".retro")
        page.screenshot(path="/tmp/"+name+"52.png")
        cmd("lobby")
    page.tap('[data-cmd="pairs"]')
    money=ev('__ny.state().money')
    for game in range(2):
        if game: cmd('pairs')
        cards={}
        for i in range(8):
            cmd('flip:'+str(i))
            if "四对集齐" in page.inner_text("#sheet"): break
            ch=page.locator('.tiles > *').nth(i).inner_text()
            cards.setdefault(ch,[]).append(i)
        if "四对集齐" not in page.inner_text("#sheet"): assert len(cards)==4
        for pair in cards.values():
            for i in pair: cmd('flip:'+str(i))
        assert '四对集齐' in page.inner_text('#sheet')
        assert ev('__ny.state().money')==money+2
    cmd('close')
    assert ev('veil.hidden')
    assert not errors,errors
    print('PASS rooms and once-daily pair reward')
    b.close()
