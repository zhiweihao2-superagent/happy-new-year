"""Check supported surfaces, button modes, inventory and elevated ignition."""
import sys,shutil
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    a=b.new_page(viewport={'width':390,'height':844},has_touch=True)
    a.set_default_timeout(65000)
    errors=[]
    a.on('pageerror',lambda e:(errors.append(str(e)),print(e,flush=True)))
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4050/')
    ev=a.evaluate
    if '--no-draw' in sys.argv:
        ev('()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL {constructor(opts){super(opts);this.render=()=>{};}}}')
    ev('document.querySelector("#begin").click()')
    a.wait_for_selector('#pause')
    ev('()=>{__ny.state().bag.fill(8);__ny.cmd("pick:7")}')
    assert not a.is_visible('#action')
    for n,(surface,x,z,pitch,h) in enumerate([
        ('wood',2.9,1.45,-.12,1.39),('brick',1,3.6,-.35,.676),
        ('stand',1,-23.5,-.35,.676),('bench',-3.9,4.1,-.4,.58),
        ('jar',4.75,-2.9,-.24,1.0)]):
        ev('p=>Object.assign(__ny.world().pos,p)',dict(x=x,z=z,yaw=0,pitch=pitch))
        a.wait_for_function('()=>setDown.textContent.startsWith("摆上")')
        if n==0:a.screenshot(path='/tmp/wood40.png')
        a.tap('#setDown')
        a.wait_for_function('n=>__ny.floor().length>n',arg=n)
        obj=ev('__ny.floor().slice(-1)[0]')
        print(obj,flush=True)
        assert obj['surface']==surface and abs(obj['y']-h)<.06
        if n==0:a.screenshot(path='/tmp/placed40.png')
    assert ev('__ny.state().bag[7]')==3
    a.wait_for_selector('#igniteBtn')
    assert not a.is_visible('#setDown')
    ev('()=>{__ny.cmd("pick:3");__ny.world().pos.yaw=Math.PI/2}')
    a.wait_for_selector('#setDown')
    assert a.is_visible('#action') and a.is_visible('#setDown')
    ev('Object.assign(__ny.world().pos,{x:1,z:3.6,yaw:0,pitch:-.25})')
    a.wait_for_function('()=>__ny.targeted()==="f2"')
    a.tap('#igniteBtn')
    a.wait_for_function('()=>__ny.floor()[1].state!=="placed"')
    assert ev('__ny.state().bag[7]')==3
    assert not errors,errors
    print('PASS',flush=True)
    b.close()
