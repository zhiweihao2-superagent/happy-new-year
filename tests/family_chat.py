"""First family visit, repeat visits, job and cash display across entry points."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--disable-webgl"])
    page=browser.new_page(viewport={"width":375,"height":740},has_touch=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(sys.argv[1])
    page.locator("#begin").click()
    ev=page.evaluate
    def cmd(k):ev("k=>__ny.cmd(k)",k)
    def tap(k):page.locator('#sheet [data-cmd="'+k+'"]').first.tap(timeout=5000)
    def state():return ev('__ny.state()')
    ev('__ny.state().money=12.5')
    cmd('ny:goods')
    assert '12元5角' in page.inner_text('#sheet') and '5角' in page.inner_text('#sheet')
    tap('ny:buy:1')
    assert state()['money']==12
    for i,h in enumerate(['爷爷奶奶','姥姥姥爷']):
        cmd('visit')
        tap('host:'+h)
        tap('chatHost:'+h)
        assert state()['favor'][h]==6
        cmd('close')
        cmd(['first','second'][i])
        tap('chatHost:'+h)
        assert state()['favor'][h]==11
        tap('greet:'+str(i)+':0')
        tap('claim:'+str(i))
        money=state()['money']
        tap('chatHost:'+h)
        assert state()['favor'][h]==15
        assert not page.locator('[data-cmd="greetHost:'+h+'"]').count()
        cmd('close')
        cmd('host:'+h)
        for _ in range(5):cmd('chatHost:'+h)
        assert state()['favor'][h]==18 and state()['money']==money
    ev('Object.assign(__ny.state().outing,{pending:0,greeting:1})')
    cmd('ny:claim:0')
    tap('chatHost:刘奶奶')
    assert state()['favor']['刘奶奶']==6
    assert not errors,errors
    print("PASS shared favor, family gifts, daily cap, task chat and jiao")
    browser.close()
