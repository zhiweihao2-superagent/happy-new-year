"""Check Liu's face states in the release character viewer."""
import shutil,sys
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    a=b.new_page(viewport={'width':390,'height':700})
    errors=[]
    a.on('pageerror',lambda e:errors.append(str(e)))
    a.goto(sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:4054/villagers.html')
    a.click('#zoom')
    assert a.evaluate('g.userData.tailored && g.userData.hips.length===2 && g.userData.arms.every(a=>a.children[0].geometry.attributes.uv.count>0)')
    a.click('#hello')
    a.wait_for_function('()=>g.userData.head.userData.expression.eyes.visible')
    a.click('#boom')
    a.wait_for_function('''()=>{
      const h=g.userData.head,f=h.userData.expression;
      return h.position.y<1.514&&f.blink.visible&&!f.eyes.visible;
    }''')
    a.wait_for_function('()=>g.userData.head.userData.expression.eyes.visible')
    for i in range(1,6):
        a.click('#next')
        assert a.evaluate('''i=>{
            const r=g.userData;
            return r.role===cast[i] && r.tailored && r.head.userData.expression &&
              !!r.spark===(i===2) && !!r.bag===(i===3) && r.hips.length===2;
        }''',i)
        a.click('#boom')
        a.wait_for_function('()=>!g.userData.arms[0].visible && g.userData.head.userData.expression.blink.visible')
        a.click('#hello')
        a.wait_for_function('()=>g.userData.head.userData.expression.eyes.visible')
    assert not errors,errors
    print('PASS six villagers')
    b.close()
