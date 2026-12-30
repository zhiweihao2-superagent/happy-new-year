"use strict";
// Offline synthesis. Bake irregular clusters into short reusable buffers so
// that a slow rendering frame cannot bunch the cracks into a single click.
function villageAudio(ctx){
  const sr=24000,tau=2*Math.PI,R=Math.random,cache={},sources=new Set();
  const master=ctx.createGain(),street=ctx.createGain(),limit=ctx.createDynamicsCompressor();
  master.gain.value=.84;
  limit.threshold.value=-13;limit.knee.value=10;limit.ratio.value=5;
  limit.attack.value=.002;limit.release.value=.21;
  master.connect(limit);limit.connect(ctx.destination);
  street.gain.value=.65;street.connect(master);
  const wall=ctx.createDelay(.5),air=ctx.createBiquadFilter(),wet=ctx.createGain();
  wall.delayTime.value=.147;air.frequency.value=1800;wet.gain.value=.22;
  wall.connect(air);air.connect(wet);wet.connect(master);wet.connect(wall);
  const dry=ctx.createGain();dry.connect(master);dry.connect(wall);
  function bake(key){
    if(cache[key])return cache[key];
    const length={chain:3.55,boom:2.1,crack:.65,launch:1,spin:.43,fuse:.9,
      splash:.88,spray:.62,drum:.64,gong:2.8,clash:1.25,snowL:.26,snowR:.26,glide:.61,brake:.34,coin:.58};
    const buf=ctx.createBuffer(1,Math.floor(length[key]*sr),sr),a=buf.getChannelData(0);
    function layer(start,duration,fn){
      const k=Math.floor(start*sr),n=Math.min(a.length-k,Math.floor(duration*sr));
      for(let i=0;i<n;i++)a[k+i]+=fn(i/sr)*Math.min(1,i/6,(n-i)/100);
    }
    function hit(start,amp,size){
      let bass=0,body=0;
      layer(start,size*1.8,t=>{
        const z=R()*2-1;
        bass+=.043*(z-bass);body+=.31*(z-body);
        return amp*(z*Math.exp(-t*180)+body*1.3*Math.exp(-t*39/size)
          +bass*2.8*Math.exp(-t*4/size)+.45*Math.sin(1.9*(1-Math.exp(-t*85))+t*335/size)*Math.exp(-t*22/size));
      });
    }
    if(key==="splash"){
      let low=0,mid=0;
      layer(0,.86,t=>{
        const n=R()*2-1;
        low+=.055*(n-low);mid+=.38*(n-mid);
        return (low*2+mid*.45)*Math.min(1,t*27)*Math.exp(-4*t);
      });
      for(let j=0;j<32;j++){
        const hz=320+R()*1500;
        layer(R()*.51,.13,t=>.11*Math.sin(t*hz*6.28*(1+t*2))*Math.exp(-46*t));
      }
    }else if(key==="chain"){
      let t=.01;
      while(t<3.06){
        hit(t,.4+R()*.6,.11+R()*.12);
        if(R()<.39)hit(t+.009+R()*.015,.28,.08);
        t+=(.023+R()*.063)*(1.42-t*.27)+(R()<.075?.105:0);
      }
      hit(3.12,1.25,.29);
    }else if(key==="boom"||key==="crack"){
      const big=key==="boom";
      hit(0,1,big?1:.28);
      for(let j=0;j<(big?34:4);j++)hit(.045+R()*(big?1.05:.13),.045+R()*.115,.08+R()*.13);
      if(big){hit(.092,.29,.86);hit(.31,.17,.93);}
    }else if(key==="launch"||key==="spin"){
      let phase=0,flow=0;
      const spin=key==="spin";
      layer(0,1,t=>{
        phase+=tau/sr*(spin?540+155*Math.sin(31*t):620+1170*t+24*Math.sin(41*t));
        flow+=.25*(R()*2-1-flow);
        return (flow+.14*Math.sin(phase)+.032*Math.sin(phase*2.01))*
          (spin?.65+.32*Math.cos(54*t):1-t)*Math.min(1,t*40);
      });
      if(!spin)hit(0,.73,.2);
    }else if(key==="fuse"||key==="spray"){
      let last=0;
      layer(0,.9,t=>{
        const z=R()-.5,h=z-last;last=z;
        return (.09*h+(key==="spray"?.24:.04)*z)*(.78+.21*Math.sin(38*t))*Math.min(1,t*26);
      });
      for(let j=0;j<44;j++)layer(R()*.6,.024,t=>(R()-.5)*Math.exp(-t*290));
    }else if(key==="snowL"||key==="snowR"){
      // A boot compresses powder, then rolls forward over a few ice grains.
      let low=0,mid=0;
      const roll=key==="snowL"?.072:.083;
      layer(0,.26,t=>{
        const z=R()*2-1;
        low+=.075*(z-low);mid+=.34*(z-mid);
        const heel=Math.min(1,t/.016)*Math.exp(-t*26);
        const toe=Math.exp(-(((t-roll)/.042)**2));
        return low*heel*2.6+(mid-low)*(.25*heel+.33*toe);
      });
      for(let j=0;j<22;j++)layer(.018+R()*.11,.014,t=>(R()-.5)*.19*Math.exp(-t*280));
    }else if(key==="glide"||key==="brake"){
      const brake=key==="brake",len=length[key];
      let low=0,mid=0;
      layer(0,len,t=>{
        const z=R()*2-1;
        low+=.09*(z-low);mid+=(brake?.53:.27)*(z-mid);
        const env=brake?Math.min(1,t*40)*Math.exp(-t*10):Math.sin(Math.PI*t/len)**2;
        return (mid-low)*env*(.84+.16*Math.sin(t*39));
      });
    }else{
      const drum=key==="drum",metal=key==="clash",coin=key==="coin";
      const modes=drum?[94,157,207,292]:coin?[1460,2254,3879]:metal?[1362,1940,2439,3080,4570,6321]:[253,269,384,583,844,1221,1729,2614];
      modes.forEach((f,j)=>layer(0,length[key],t=>{
        const bend=(drum?1.9:coin?0:-.8)*(1-Math.exp(-t*(drum?48:8)));
        return Math.sin(tau*f*t+bend*(j+1))*Math.exp(-t*(drum?9:coin?12:metal?5:1.7)*(1+j*.27))/(1+j*.37);
      }));
      layer(0,.8,t=>(R()-.5)*Math.exp(-t*(metal?7:65))*(metal?5:1.6));
    }
    let peak=.01;
    for(let i=0;i<a.length;i++)peak=Math.max(peak,Math.abs(a[i]));
    for(let i=0;i<a.length;i++)a[i]=Math.tanh(1.65*a[i]/peak);
    cache[key]=buf;
    return buf;
  }
  let next=0,turn=0,lastMode=-1,level=-1;
  function cue(key,vol,pan=0,delay=0,rate=1,far=false){
    if((far&&level===0)||sources.size>=64||(far&&sources.size>=44))return;
    const src=ctx.createBufferSource(),g=ctx.createGain();
    src.buffer=bake(key);src.playbackRate.value=rate;
    src.connect(g);g.gain.value=vol;
    let out=g;
    if(far){
      const f=ctx.createBiquadFilter();f.frequency.value=key==="boom"?630:2150;
      g.connect(f);out=f;
    }
    if(ctx.createStereoPanner){
      const p=ctx.createStereoPanner();p.pan.value=Math.min(1,Math.max(-1,pan));
      out.connect(p);out=p;
    }
    const foot=key==="snowL"||key==="snowR"||key==="glide"||key==="brake";
    out.connect(foot?master:far?street:dry);
    src.far=far;sources.add(src);src.onended=()=>sources.delete(src);
    if(far&&key==="chain"){
      // Neighbours light different lengths of crackers on either side.
      const offset=R()*.95,span=.82+R()*1.49;
      const end=ctx.currentTime+delay+span/rate;
      g.gain.setValueAtTime(vol,end-.14);
      g.gain.linearRampToValueAtTime(0,end);
      src.start(ctx.currentTime+delay,offset,span);
    }else src.start(ctx.currentTime+delay);
  }
  function clear(localOnly){
    sources.forEach(src=>{if(!localOnly||!src.far){src.stop();sources.delete(src);}});
    if(!localOnly)next=0;
  }
  function scene(clock,area,indoor,busy,setting){
    const t=ctx.currentTime,mode=clock>=420&&clock<432?2:clock>=240&&clock<570?1:0;
    const target=[0,.67,1][setting]*(indoor?.24:area==="river"?.48:1)*(busy?.38:1);
    if(level!==target){
      street.gain.setTargetAtTime(target,t,.12);level=target;
    }
    if(!setting){next=0;return;}
    if(t<next&&mode===lastMode)return;
    lastMode=mode;
    const side=(turn%2?1:-1)*(.35+R()*.46);
    if(turn%3!==1||mode===2){
      const step=.138+R()*.025;
      const pattern=turn%2?[0,2,3,6,8,9,10,12]:[0,3,4,6,7,8,10,12];
      pattern.forEach((n,j)=>cue("drum",j%3===0?.25:.14,side,n*step,.89+R()*.2,true));
    }
    if(!turn||mode===2||turn%3===1)cue("chain",.31,-side,.46,.93+R()*.17,true);

    next=t+(mode===2?4:mode===1?10:15)+R()*(mode===2?.5:7);
    turn++;
  }
  return {cue,scene,clear,dry};
}
