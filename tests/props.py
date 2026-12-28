"""Load the shipped models, render every grip and inspect courtyard attachments."""
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':360,'height':540},has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4848/')
    ev=page.evaluate
    ev('''()=>{
      const c=document.createElement('canvas');
      c.style.cssText='position:fixed;inset:0;z-index:99999;background:linear-gradient(#263352,#9a5247)';
      document.body.appendChild(c);
      window.sheet48=c;window.kit=winterGear(c);kit.reset(360,320);kit.setNight(.2);
    }''')
    page.wait_for_function('()=>performance.getEntriesByType("resource").filter(r=>r.name.includes("wool-")).length>=2')
    for i in range(12):
        assert ev('''i=>{
          kit.reset(360,320);kit.hand(214,199,false,1,0,i);kit.item(i,214,199,1,0);
          if([1,2,3,4,9].includes(i))kit.hand(71,238,true,1,0,-1);
          kit.draw();
          return ![2,3,4,9].includes(i)||kit.tip.every(Number.isFinite);
        }''',i)
        page.screenshot(path='/tmp/grip48-%02d.png'%i,clip={'x':0,'y':0,'width':360,'height':320})
    ev('''()=>{
      sheet48.remove();
      const GL=THREE.WebGLRenderer;
      // Disable only the main loop's draws; inspect the same live actors in a small studio.
      window.studio=new GL({antialias:true,preserveDrawingBuffer:true});
      THREE.WebGLRenderer=class extends GL{constructor(o){super(o);this.render=()=>{}}};
      document.querySelector('#begin').click();
    }''')
    page.wait_for_selector('#pause',timeout=60000)
    ev('''()=>{
      const t=THREE,c=studio.domElement;
      studio.setSize(360,340);studio.setClearColor(0x50576b);
      c.style.cssText='position:fixed;inset:0;z-index:99999';document.body.appendChild(c);
      window.inspectPart=(key,levels,distance,h)=>{
        const src=__ny.world().village.scene.getObjectByName(key);
        let root=src;for(let i=0;i<levels;i++)root=root.parent;
        const scene=new t.Scene(),sun=new t.DirectionalLight(0xffe1bb,.8);
        sun.position.set(-2,3,3);
        const model=key==="woodpile"?MODELS.buildWoodpile(1.9,1.25,.95):root.clone();model.position.set(0,0,0);model.rotation.set(0,0,0);
        model.visible=true;scene.add(model,sun,new t.HemisphereLight(0xffffff,0x97a3ce,.9));
        const cam=new t.PerspectiveCamera(36,360/340,.01,20);
        cam.position.set(.39*distance,h+.48*distance,.89*distance);cam.lookAt(0,h,0);
        studio.render(scene,cam);
      };
    }''')
    for args in [('dog',1,1.8,.47),('pan',1,1.85,.12),('sled',1,3.25,.44),('hen0',1,1.36,.34),('brick',0,2.2,.3),("woodpile",0,3.55,.65)]:
        ev('a=>inspectPart(...a)',args)
        page.screenshot(path='/tmp/studio48-'+args[0]+'.png',clip={'x':0,'y':0,'width':360,'height':340})
    assert not errors,errors
    print('PASS all grips and yard models')
    b.close()
