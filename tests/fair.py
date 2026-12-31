"""Exercise market purchases and physical damage in a disposable game."""
import shutil, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=b.new_page(viewport={"width":390,"height":800},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
    a.goto(sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:3335/")
    ev=a.evaluate
    ev("""()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
      constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}""")
    a.wait_for_selector("#pause",timeout=60000)
    a.tap("#skipLesson")
    ev("()=>{window.w=__ny.world();window.s=__ny.state();s.money=100}")
    a.tap("#pause")
    a.tap('[data-cmd="fair"]:visible')
    a.wait_for_function("()=>w.pos.x>w.fair.gateX&&w.fair.crowd?.visible")
    # Move in both directions through the same opening with actual collisions.
    assert ev("""()=>{
        const start=w.pos.x,z=w.pos.z;
        function walk(dir,n){
            w.brake();
            for(let i=0;i<n;i++) w.step(0,dir,1/60);
            w.brake();
        }
        walk(-1,360);
        if(w.pos.x>-22||Math.abs(w.pos.z-z)>.01)return false;
        walk(1,360);
        if(Math.abs(w.pos.x-start)>.06)return false;
        walk(-1,170);
        return w.fair.inside(w.pos.x,w.pos.z);
    }""")
    # Cross the lane past the former side walls, on both sides.
    assert ev("""()=>[-1,1].every(dir=>{
        Object.assign(w.pos,w.fair.point(0,16.82),{yaw:Math.PI/2});
        w.brake();
        for(let n=0;n<121;n++)w.step(dir,0,1/60);
        w.brake();
        return dir*w.fair.local(w.pos).x>6;
    })""")
    for j in range(10):
        print("stall",j,flush=True)
        ev("j=>{const b=w.fair.stalls[j];Object.assign(w.pos,w.fair.point(Math.sign(b.x),b.z))}",j)
        key="shop" if j==2 else f"ny:booth:{j}"
        a.wait_for_function("k=>!nyGuide.hidden&&nyGuide.dataset.cmd===k",arg=key)
        a.tap("#nyGuide")
        if j==2:
            assert a.locator('[data-cmd="item:0"]:visible').count()
        elif j>=4:
            key=(j-4)*10
            before=ev("s.money")
            price=ev("j=>w.fair.stalls[j].stock[0][1]",j)
            a.tap(f'[data-cmd="ny:trade:{key}"]:visible')
            assert ev("s.money")==before-price
            assert ev(f"JSON.parse(previewStore.read()).outing.basket[{key}]")==1
        else:
            k=[3,4,None,6][j]
            before=ev("s.money")
            a.tap(f'[data-cmd="ny:buy:{k}"]:visible')
            assert ev("s.money")==before-[3,2,None,5][j] and ev(f"s.outing.loot[{k}]")==1
        ev('__ny.cmd("close")')
    ev('__ny.cmd("ny:basket")')
    assert a.locator('[data-cmd^="ny:takeGood:"]:visible').count()==6
    a.tap('[data-cmd="ny:takeGood:0"]')
    assert ev("s.outing.basket[0]===0")
    ev("()=>{Object.assign(w.pos,w.fair.point(0,16),{yaw:-Math.PI/2})}")
    a.wait_for_function('()=>nyGuide.dataset.cmd==="street"')
    a.tap("#nyGuide")
    a.wait_for_function("()=>w.pos.z===-8&&!w.fair.crowd.visible")
    ev('()=>{__ny.cmd("home");s.commentUnlocked[9]=true;s.bag[9]=2;__ny.cmd("use:9");Object.assign(w.pos,{x:-3.25,z:5.9,yaw:0,pitch:-.43})}')
    a.wait_for_selector("#aim:visible",timeout=15000)
    a.wait_for_function("()=>w.hit(.5,.5)==='fragile'",timeout=9000)
    ev('()=>{window.box=w.targets.find(b=>b.kind==="crate")}')
    a.touchscreen.tap(195,400)
    a.wait_for_function("()=>box.broken",timeout=7000)
    assert ev('!box.g.visible&&!w.obstacle(box.x,box.z)&&w.traces.count()>0')
    ev('()=>{w.pos.z=box.z;box.at-=31}')
    a.wait_for_timeout(350)
    assert ev('box.broken')
    ev('w.pos.z=5.9')
    a.wait_for_function("()=>!box.broken",timeout=5000)
    assert ev('box.g.visible&&w.obstacle(box.x,box.z)')
    assert ev('w.blast([4.75,1.1,-5.2],1.2)')=="陶缸"
    assert ev('w.targets.some(b=>b.kind==="jar"&&b.broken)')
    assert not errors,errors
    print("PASS open sides, ten stalls, basket, stock, prices, Gatling damage, traces, repair delay and jar")
    b.close()
