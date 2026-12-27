"""Exercise the seven additions in a throwaway Pages profile."""
import sys,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    page.set_default_timeout(25000)
    errors=[]
    def report(e):
        print(e,flush=True);errors.append(str(e))
    page.on('pageerror',report)
    page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3335/')
    ev=page.evaluate
    def start():
        ev("document.getElementById('begin').click()")
        page.wait_for_selector('#pause')
        page.wait_for_timeout(900)
        assert ev('!!__ny.world()')
    def cmd(key):
        ev('k=>__ny.cmd("ny:"+k)',key)
    def shot(key):
        page.wait_for_timeout(420)
        page.screenshot(path='/tmp/out-'+key+'.png')
    def touch():
        page.wait_for_selector('#nyTouch:visible')
        cmd('touch')
    start()
    shot('start')
    page.tap('#pause')
    page.tap('#sheet [data-cmd="ny:home"]')
    shot('book')
    assert '年味手册' in page.inner_text('#sheet')
    cmd('join')
    for i in range(8):
        cmd('spot:'+str(i))
        page.wait_for_timeout(350)
        touch()
        if i==1:
            cmd('cover')
            cmd('cover')
            page.wait_for_function('()=>__ny.state().outing.potWins===1')
            page.wait_for_selector('#pause:visible')
            assert ev('__ny.state().left===2 && __ny.state().outing.lit===1')
        if i==2:
            touch()
            assert ev('__ny.state().outing.record>0')
        if i in [1,4,7]:shot(str(i))
    print('spots',ev('__ny.state().outing.found'),flush=True)
    assert ev('__ny.state().outing.found.length')==8
    for i in range(3):
        cmd('job:'+str(i))
        if i==2:
            touch()
            assert ev('__ny.state().outing.pending==null')
            ev('Object.assign(__ny.world().pos,{x:1.8,z:-14})')
        for j in range(1 if i==2 else 3):touch()
        cmd('bless:1')
        cmd('claim:'+str(i))
        cash=ev('__ny.state().money')
        cmd('claim:'+str(i))
        assert ev('__ny.state().money')==cash
    assert cash==38,cash
    for k in ['hide','mom','take','back']:cmd(k)
    assert ev('__ny.state().money')==cash
    for i in range(7):
        cmd('buy:'+str(i));cmd('use:'+str(i))
        if i==3:
            for _ in range(5):touch()
    assert ev('__ny.state().money')==19.5
    cmd('goods');shot('goods')
    cmd('spark');shot('duo')
    assert ev('__ny.state().outing.duet')
    cmd('card');shot('card')
    assert ev('document.querySelector(".nyCard").naturalWidth')==900
    for mode in [0,1]:
        cmd('match:'+str(mode))
        for stage in range(3):
            page.wait_for_function('n=>document.getElementById("nyTouch").textContent.includes(n+"/3")',arg=stage+1)
            page.wait_for_timeout(850)
            page.tap('#nyTouch')
        page.wait_for_selector('#sheet [data-cmd="ny:match:'+str(mode)+'"]:visible')
        shot('match'+str(mode))
    cmd('eve')
    page.wait_for_timeout(400)
    ev('__ny.advanceClock(4)')
    shot('eve')
    ev('__ny.advanceClock(9)')
    shot('midnight')
    cmd('dawn')
    page.wait_for_timeout(500)
    assert ev('__ny.state().day')==2
    page.reload();start()
    assert ev('__ny.state().outing.received')==36
    assert ev('__ny.state().outing.saved')
    ev('''()=>{const s=__ny.state();s.bag[11]=1;s.commentUnlocked[11]=true;s.followUnlocked=true}''')
    cmd('wish')
    for k in ['type','example','preview','countWish']:ev('k=>__ny.cmd(k)',k)
    ev('__ny.advanceClock(11.5)')
    page.wait_for_function("()=>__ny.state().outing.wish")
    assert ev('__ny.state().bag[11]')==0
    assert not errors,errors
    print('PASS outing')
