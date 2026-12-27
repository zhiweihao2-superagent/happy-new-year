"""Inject known blast locations into the scene to isolate NPC and quest reactions."""
import sys,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    a=b.new_page(viewport={'width':320,'height':700})
    errors=[]
    a.on('pageerror',lambda err:errors.append(err.stack))
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3335/')
    ev=a.evaluate
    ev('''()=>{const make=winterOuting;window.winterOuting=args=>(window.testOuting=make(args));
        document.querySelector('#begin').click()}''')
    a.wait_for_selector('#nyBook')
    ev('''()=>{let w=__ny.world();Object.assign(w.pos,{x:2.95,z:-7.1,yaw:0});
        for(let j=0;j<2;j++)testOuting.fire(0,[2.95,0,-9.1],null)}''')
    assert ev('testOuting.angry("刘奶奶")')
    a.wait_for_function("()=>nyGuide.dataset.cmd==='ny:sorry:2'")
    ev('nyGuide.click()')
    assert not ev('testOuting.angry("刘奶奶")')
    ev('''()=>{__ny.cmd("close");testOuting.fire(0,[2,0,-16],null)}''')
    assert ev('__ny.state().outing.scattered')
    ev('''()=>{for(let k of ["job:2","route","touch","bless:0","claim:2"])__ny.cmd("ny:"+k)}''')
    assert ev('!__ny.state().outing.scattered&&__ny.state().money===16')
    ev('__ny.cmd("cafe:3")')
    assert '妈妈' in a.inner_text('#sheet')
    assert ev('__ny.state().money===11')
    assert not errors,errors
    print('PASS apology, chickens, café')
