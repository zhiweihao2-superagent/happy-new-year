"""Offline ZIP integration with simulated host responses. Never contacts Xiaohongshu."""
import json,shutil,sys
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5987/'
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    for version in [9550004,9489000,0]:
        page=browser.new_page(viewport={'width':390,'height':800},has_touch=True)
        errors=[]
        page.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
        page.add_init_script("""window.calls=[];window.xhs={miniTool:{
          async getLaunchOptions(){return {miniToolEnv:{buildVersion:%s}}},
          async getWindowInfo(){return {windowHeight:800,safeArea:{top:24,bottom:781},menuButtons:{capsule:{left:300,width:80,height:34,bottom:68}}}},
          async getStorage(){calls.push("read");return {errMsg:"getStorage:ok",data:""}},
          async setStorage({data}){calls.push("save");window.stored=JSON.parse(data);return {errMsg:"setStorage:ok"}},
          async interactionOpenApi(opts){window.draftSent=opts.payload.content;calls.push(opts.payload.action);return {routed:true}},
          async share(opts){calls.push(opts.type);return {errMsg:"share:ok"}},
          async rewardAuthor(){throw Error("Unexpected payment")}
        }}"""%version)
        page.goto(url)
        ev=page.evaluate
        page.wait_for_function("()=>!!window.__ny",timeout=15000)
        page.wait_for_selector("#foldLetter")
        if version==9550004: page.screenshot(path="/tmp/welcome94.png")
        page.tap("#foldLetter")
        assert "新春寄语" in page.inner_text("#welcomeLetter")
        if version!=9550004:
            assert ev('!NewYearHost.supports("comment")&&!NewYearHost.supports("share")')
            if not version:assert ev('!calls.length')
            page.close()
            continue
        ev('''()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
        constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}''')
        page.wait_for_selector('#pause',timeout=60000)
        page.tap('#skipLesson')
        page.wait_for_selector('#letterAction',timeout=25000)
        assert '关注作者' in page.inner_text('#letterAction')
        page.tap('#letterAction')
        assert '作者主页' in page.inner_text('#sheet')
        assert ev('!followArrow.hidden && game.style.getPropertyValue("--followX")==="320px"')
        ev('__ny.cmd("close")')
        page.tap('#pause')
        page.tap('[data-cmd="club"]')
        assert ev('game.style.getPropertyValue("--safeT")==="68px"')
        assert not page.locator('[data-cmd="community:reward"]').count()
        page.screenshot(path="/tmp/club92.png")
        page.tap('[data-cmd="community:share"]')
        page.tap('[data-cmd="draft"]')
        page.tap('[data-cmd="community:comment"]')
        page.wait_for_function('()=>calls.includes("post_comment")')
        assert ev('calls.includes("card")&&calls[calls.indexOf("post_comment")-1]==="save"')
        assert ev('draftSent.includes("我在太平村")')
        assert ev('!stored.commentUnlocked.some(Boolean)&&!stored.followUnlocked')
        ev('()=>{xhs.miniTool.setStorage=async()=>{throw Error("quota")}}')
        page.tap('[data-cmd="community:comment"]')
        page.wait_for_timeout(350)
        assert ev('calls.filter(x=>x==="post_comment").length===1')
        for n,expected in [(0,0),(1,1),(2,1),(3,2),(5,3)]:
            ev('n=>{__ny.state().stamps=Array(n).fill(true);__ny.cmd("club")}',n)
            assert page.locator('.nyRow:has-text("可购买")').count()==expected,n
        assert not errors,errors
        page.close()
    print("PASS simulated host, capsule, version gates, save before commenting, no false rewards")
