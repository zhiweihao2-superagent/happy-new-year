"""Exercise projected shows, sparkler and muzzle at two frame rates."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which('chromium'))
    page=browser.new_page(viewport={'width':390,'height':565})
    page.set_content('<body style="margin:0;background:#121a32"><canvas style="width:390px;height:565px"></canvas>')
    page.add_script_tag(path=str(Path(__file__).resolve().parents[1]/'dist/fx.js'))
    page.evaluate('''()=>{
      window.fx=festivalFX(document.querySelector('canvas'));
      fx.sound(false);
      fx.project=(x,y,z)=>({x:195+x*44,y:510-y*44,s:44,visible:true});
    }''')
    for hz in (60,20):
        for i in range(12):
            page.evaluate('''i=>{
              fx.stop();window.done=false;
              if(i===9)fx.shot(.5,.5,[1,1,0],[0,5,0]);
              else fx.fire(i,.5,.5,[[.5,.5]],()=>window.done=true,null,i===1?null:[0,.3,0],0);
            }''',i)
            t=[.12,.6,1.8,1.6,1.4,1.19,.63,2,2,.32,3.5,2.4][i]
            seen=page.evaluate('''([t,hz])=>{
              for(let j=0;j<Math.round(t*hz);j++)fx.tick(1/hz,false);
              const ctx=document.querySelector('canvas').getContext('2d');
              return new Uint32Array(ctx.getImageData(0,0,390,565).data.buffer).some(v=>v);
            }''',[t,hz])
            assert seen,(i,hz)
            if hz==60:page.screenshot(path=f'/tmp/fx21-{i}.png')
            page.evaluate('''hz=>{for(let j=0;j<12*hz&&!window.done;j++)fx.tick(1/hz,false)}''',hz)
            assert i==9 or page.evaluate('window.done'),(i,hz)
        print('PASS',hz,'fps')
    # A short frame drop must not permanently thin out later shows.
    for quality, ceiling in enumerate((.45,.84,1)):
        low, recovered = page.evaluate('''q=>{
          fx.stop();fx.quality(q);
          for(let i=0;i<12;i++)fx.tick(.05,false);
          const low=fx.stats().budget;
          for(let i=0;i<100;i++)fx.tick(1/60,false);
          return [low,fx.stats().budget];
        }''',quality)
        assert low < recovered == ceiling,(quality,low,recovered)
    print('PASS budget recovery')
    browser.close()
