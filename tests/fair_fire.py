"""Exercise market stall impact, cleanup and the daily opening bonus."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"),args=["--enable-unsafe-swiftshader"])
    a=browser.new_page(viewport={"width":390,"height":844},has_touch=True)
    errors=[]
    a.on("pageerror",lambda e:(errors.append(str(e)),print(e,flush=True)))
    def hooks(route):
        res=route.fetch()
        src=res.text().replace('window.__ny = {','window.__ny = { fx,flightParams,')
        route.fulfill(response=res,body=src)
    a.route('**/game.js*',hooks)
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3335/')
    ev=a.evaluate
    ev('''()=>{const GL=THREE.WebGLRenderer;THREE.WebGLRenderer=class extends GL{
        constructor(o){super(o);this.render=(s,c)=>c.updateMatrixWorld()}};begin.click()}''')
    a.wait_for_selector('#pause')
    a.tap('#skipLesson')
    ev('()=>{__ny.cmd("fair");window.w=__ny.world();window.s=__ny.state()}')
    a.wait_for_function("()=>w.fair.crowd?.visible")
    ev("""()=>{window.f=w.fair;window.fx=__ny.fx;fx.sound(false);
        Object.assign(w.pos,f.point(-1,26.2),{yaw:Math.PI,pitch:-.23})}""")
    a.wait_for_function("()=>w.shotHit(.5,.5).kind==='stall'",timeout=7000)
    ev("""()=>{const hit=w.shotHit(.5,.5);fx.shot(.5,.5,w.rayPoint(.7,.7,.91),w.rayPoint(.5,.5,hit.distance))}""")
    a.wait_for_function('()=>f.stalls[4].mess&&nyGuide.dataset.cmd==="ny:tidy:4"',timeout=8000)
    assert ev("f.stalls[4].drops.some(m=>m.visible)")
    ev("""()=>{window.first=f.stalls[4].mess.at;
        const land=__ny.flightParams(1).land;
        if(Math.abs(f.local(land).x+2.41)>.08||land.y!==1.04)throw Error(JSON.stringify(land));
        window.hitAt=[land.x,land.y+.3,land.z]}""")
    a.wait_for_function('()=>Math.abs(f.stalls[4].rack.rotation.z)>.08')
    a.wait_for_timeout(450)
    ev("()=>fx.fire(0,.5,.5,[],()=>{},null,hitAt,0)")
    a.wait_for_function('()=>f.stalls[4].mess.at>first')
    a.tap("#nyGuide")
    assert ev("!f.stalls[4].mess&&!f.stalls[4].rack.rotation.z&&f.stalls[4].drops.every(m=>!m.visible)")
    ev("""()=>{Object.assign(w.pos,f.point(0,-.1),{yaw:Math.PI/2,pitch:-.39});
      const p=f.point(0,f.padZ);
      window.testPad=[p.x,.3,p.z];window.before=[s.bag[1],s.outing.loot[3]];
      fx.fire(0,.5,.5,[],()=>{},null,testPad,0)}""")
    a.wait_for_function('()=>s.outing.openedDay===s.day',timeout=6000)
    ev('()=>{fx.stop();fx.fire(6,.5,.5,[],()=>{},null,testPad,0)}')
    a.wait_for_timeout(1000)
    assert ev("s.bag[1]===before[0]+1&&s.outing.loot[3]===before[1]+1")
    assert ev("JSON.parse(previewStore.read()).outing.openedDay===s.day")
    # Exercise each owner's route and return without waiting for real-time cleanup.
    ev("""()=>{fx.stop();
      for(const b of f.stalls){
        const p={x:b.x,z:b.z},eye={x:Math.sign(b.x),z:b.z,yaw:0};
        let caught=0,bills=0,rockets=0;
        const event=(stall,kind)=>{
          if(kind==="rocket")rockets++;
          if(kind==="bill"){bills++;stall.mess.billed=true;}
          if(kind==="caught")caught++;
        };
        f.bang(p,.4,1,0);
        const phases=new Set();
        for(let i=0;i<260;i++){
          f.incidents(i*.1,.1,eye,event);
          phases.add(b.owner.phase);
        }
        if(!phases.has("pick")||b.owner.phase!=="shop"||b.mess||
          b.owner.g.position.distanceTo(b.owner.home)>.03)throw Error(b.name+" "+[...phases]);
        if(b.id===5&&(caught!==1||b.drops.length<40))throw Error("dry goods pursuit");
        if(b.id===2&&(rockets!==33||bills!==1))throw Error("chain reaction");
      }
      // Sidestep after the wind-up. The swing should miss without a second attempt.
      const dry=f.stalls[5],eye={x:0,z:dry.z,yaw:-Math.PI/2};
      let swung=0,hit=0;
      f.bang({x:dry.x,z:dry.z},.4,1,0);
      for(let i=0;i<220;i++){
        f.incidents(i*.1,.1,eye,(_,kind)=>{
          if(kind==="swish"){swung++;eye.z+=1.6;}
          if(kind==="caught")hit++;
        });
      }
      if(swung!==1||hit!==0||dry.mess)throw Error("sidestep");
      const b=f.stalls[2];Object.assign(w.pos,f.point(-.8,b.z));
      const p=f.point(b.x,b.z);s.money=20;s.outing.marketMomPaid=0;
      // A near miss only scatters goods. Charge a direct hit once at shelf price.
      for(const stall of f.stalls){
        if(stall.id===2)continue;
        const q=f.point(stall.x,stall.z);
        fx.blast([q.x,2.3,q.z],.45,0);
        if(!stall.mess||stall.mess.destroyed||s.money!==20)throw Error("recoverable "+stall.id);
        const at=stall.drops[0].userData.slot,r=f.point(at.x,at.z),prior=s.fine;
        fx.blast([r.x,at.y,r.z],.1,0);
        const bill=s.outing.lastDamage;
        if(s.fine-prior!==bill.paid||!lossNote.textContent.includes(stall.name))throw Error("receipt "+stall.id);
        if(!stall.mess.destroyed||bill.name!==stall.name||s.money!==20-bill.total)throw Error("price "+stall.id);
        fx.blast([r.x,at.y,r.z],.1,0);
        if(s.money!==20-bill.total)throw Error("double bill "+stall.id);
        f.tidy(stall);s.money=20;
      }
      const rocket=fx.marketRocket;window.launched=0;
      fx.marketRocket=(o,i)=>{launched++;rocket(o,i)};
      fx.blast([p.x,1,p.z],1,0);fx.blast([p.x,1,p.z],1,0);
      f.tidy(b);if(!b.mess)throw Error("early cleanup");
    }""")
    a.wait_for_function('()=>f.stalls[2].mess?.billed',timeout=30000)
    assert ev('launched===33&&s.money===0&&s.outing.marketMomPaid===439&&!s.outing.marketClaim')
    assert ev('JSON.parse(previewStore.read()).outing.marketMomPaid===439')
    assert ev("s.outing.lastDamage.total===459&&s.outing.lastDamage.rows.reduce((sum,r)=>sum+r.count,0)===33")
    assert ev("!s.outing.marketDebt&&!document.querySelector('[data-cmd=\"ny:repay\"]')")
    a.wait_for_function('()=>!veil.hidden&&veil.innerText.includes("459元")')
    assert ev('veil.innerText.includes("439元")&&!veil.innerText.includes("还款")')
    ev("""()=>{w.swat(200,-1);
      if(w.fall(200.8).depth<.99||w.fall(202.5).depth>.63||w.fall(203.9))throw Error("fall timing");
      w.swat(-10,1)}""")
    assert not errors,errors
    print("PASS ten owners, recoverable goods, itemized damage, 33 launches, full family settlement, daily gifts")
