"""Run two midnights against the live particle geometry without rendering."""
from pathlib import Path
import shutil
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=shutil.which("chromium"))
    page=browser.new_page()
    for script in ["three.min.js","village.js"]:
        page.add_script_tag(path=str(Path(__file__).resolve().parents[1]/"dist"/script))
    result=page.evaluate("""()=>{
        const w={pos:{x:0,z:-23.4,yaw:0},village:{scene:new THREE.Scene()}};
        const flashes=[],fx={cue(){},pan(){return 0},light(c,p,o){flashes.push(o)}};
        const step=skylineShow(w,fx);
        const sky=w.village.scene.getObjectByName("festivalSky");
        let peak=0;
        for(let day=0;day<2;day++){
          for(let j=-10;j<260;j++){
            w.pos.yaw=j*.02;
            step(10+day*600+j/20,420+j/20,false);
            if(j<0&&flashes.length!==13*day)throw Error("early launch");
            peak=Math.max(peak,sky.geometry.drawRange.count);
          }
        }
        return [flashes.length,flashes.every(([x,y,z])=>Math.abs(x)<4&&z<=-42&&z>-45),peak];
    }""")
    print(result)
    assert result[:2]==[26,True] and 0<result[2]<4800
    browser.close()
