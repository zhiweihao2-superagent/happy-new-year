"""Disposable game profile. Exercise all woodpile sites, including repeated calls."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
    def hooks(route):
        res=route.fetch()
        src=res.text().replace('window.__ny = {','window.__ny = { skip:n=>now+=n,dropAt,burn,startIncident,')
        route.fulfill(response=res,body=src)
    a.route('**/game.js*',hooks)
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:5970/')
    ev=a.evaluate
    ev('''()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
        constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}''')
    a.wait_for_selector('#pause')
    a.tap('#skipLesson')
    ev('window.w=__ny.world();window.s=__ny.state();s.money=23;s.bag[0]=8')
    assert ev('w.woodpiles.length===5&&!w.woodAt([0,0,0])')
    for i in range(5):
        ev('''i=>{window.pile=w.woodpiles[i];
          Object.assign(w.pos,{x:pile.x-Math.sign(pile.x)*2.55,z:pile.z,yaw:-Math.sign(pile.x)*Math.PI/2,pitch:-.3})}''',i)
        a.wait_for_timeout(250);print(i,ev("w.shotHit(.5,.5)"),flush=True)
        a.wait_for_function('()=>w.hit(.5,.5)==="wood"&&w.shotHit(.5,.5).index===pile.id',timeout=4000)
    for j,i in enumerate([4,1,0]):
        ev('''i=>{window.pile=w.woodpiles[i];const {x,y,z}=pile;
          __ny.dropAt(0,{x,y,z});__ny.burn(0);__ny.startIncident(pile,{x:.5,y:.5})}''',i)
        assert ev('s.lastPile')==i and ev('s.money')==max(0,23-10*(j+1))
        ev('__ny.skip(7)')
        a.wait_for_function('()=>w.village.people.every((n,j)=>j===1||Math.hypot(n.x-pile.x,n.z-pile.z)<2.1)',timeout=5000)
        ev('__ny.skip(3.3)')
        a.wait_for_function('()=>!veil.hidden&&sheet.textContent.includes("火已扑灭")',timeout=6000)
        assert ev('!veil.classList.contains("inside")')
        ev('__ny.cmd("close");__ny.skip(4.2)')
        a.wait_for_function('()=>w.village.people[4].z===-30.7',timeout=4000)
        print(i,ev('s.money'),flush=True)
    assert not errors and ev('s.fine===23')
    browser.close()
