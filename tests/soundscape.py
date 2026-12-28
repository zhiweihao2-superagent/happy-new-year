"""Render the game's actual synthesis graph and check the live sound switch."""
import base64,shutil,sys,wave
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('chromium'),args=['--enable-unsafe-swiftshader'])
    a=b.new_page()
    errors=[]
    a.on('pageerror',lambda e:errors.append(str(e)))
    a.add_script_tag(path=str(Path(__file__).resolve().parents[1]/'dist/soundscape.js'))
    result=a.evaluate('''async()=>{
      const c=new OfflineAudioContext(2,24000*15,24000),m=villageAudio(c);
      m.scene(0,"home",false,false,1);
      m.cue("boom",.25,.55,3.3,.89,true);
      m.cue("fuse",.31,-.12,4.1);
      m.cue("chain",.84,.2,5);
      m.cue("launch",.26,-.38,8.7);
      m.cue("boom",.88,-.36,9.7);
      m.cue("launch",.26,.45,10.8);
      m.cue("boom",.84,.45,11.8);
      for(let j=0;j<6;j++)m.cue(j%2?"snowR":"snowL",.006,j%2?.13:-.13,12.8+j*.33);
      const b=await c.startRendering(),l=b.getChannelData(0),r=b.getChannelData(1);
      const pcm=new Int16Array(b.length*2);
      let max=0,diff=0;
      for(let i=0;i<b.length;i++){
        max=Math.max(max,Math.abs(l[i]),Math.abs(r[i]));
        diff+=Math.abs(l[i]-r[i]);
        pcm[2*i]=l[i]*32767;pcm[2*i+1]=r[i]*32767;
      }
      let str="",bytes=new Uint8Array(pcm.buffer);
      for(let j=0;j<bytes.length;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,j+8192));
      return [max,diff/b.length,btoa(str)];
    }''')
    print('peak, stereo difference',result[:2],flush=True)
    assert .1<result[0]<1 and result[1]>.001
    with wave.open('/tmp/newyear42.wav','wb') as f:
        f.setparams((2,2,24000,0,'NONE','NONE'))
        f.writeframes(base64.b64decode(result[2]))
    if len(sys.argv)>1:
        a.add_init_script('window.AudioContext=class extends AudioContext{constructor(){super();window.ac=this}}')
        a.goto(sys.argv[1])
        a.click('#begin')
        a.wait_for_selector('#pause',timeout=60000)
        a.wait_for_function('()=>ac.state==="running"')
        for state in ['suspended','running']:
            a.evaluate('__ny.cmd("pauseSound")')
            a.wait_for_function('s=>ac.state===s',arg=state)
        a.evaluate('__ny.cmd("pref:ambience")')
        assert a.evaluate('__ny.state().options.ambience')==2
        a.evaluate('__ny.cmd("close")')
        a.wait_for_timeout(2000)
    assert not errors,errors
    b.close()
    print("PASS")
