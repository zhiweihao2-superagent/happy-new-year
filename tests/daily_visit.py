import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:5993/')
    ev=a.evaluate
    ev('''()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
        constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}''')
    a.wait_for_selector('#pause')
    a.tap('#skipLesson')
    a.tap('#earn')
    assert '这里只统计任务报酬' in a.inner_text('#sheet')
    assert not a.locator('#sheet [data-cmd="visit"]').count()
    ev('__ny.cmd("close")')
    for width in [320,360,390,430]:
        a.set_viewport_size(dict(width=width,height=800))
        assert ev('dailyVisit.getBoundingClientRect().right<=pause.getBoundingClientRect().left'),width
    a.tap('#dailyVisit')
    assert '0/9 家' in a.inner_text('#sheet')
    ev('''()=>{window.s=__ny.state();window.startCash=s.money;
      __ny.cmd("greet:0:0");__ny.cmd("claim:0");__ny.cmd("visit")}''')
    assert '1/9 家' in a.inner_text('#sheet')
    assert ev('s.money>startCash&&!s.outing.jobs.some(Boolean)')
    ev('__ny.cmd("tomorrow")')
    assert ev('!s.visits.some(Boolean)&&!Object.keys(s.visitCount).length')
    ev('()=>{__ny.cmd("greet:0:0");__ny.cmd("claim:0");__ny.cmd("close");__ny.advanceClock(600)}')
    assert ev('s.day===3&&!s.visits.some(Boolean)&&!Object.keys(s.visitCount).length')
    assert not errors,errors
    print('PASS separate jobs, visits, HUD sizes and dawn resets')
