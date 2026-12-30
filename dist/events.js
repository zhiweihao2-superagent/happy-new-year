"use strict";
// The yard stays live during the incident. Actors return along the lane afterwards.
function yardRescue(w,root,group,part,bake,pipe,fx){
  const people=w.village.people,base=people.map(n=>[n.x,n.z,n.g.rotation.y]);
  const fire=group(root,2.86,0,-1),char=group(root,2.86,0,-1);
  const light=new THREE.PointLight(0xff8127,2,6);light.position.y=1.6;fire.add(light);
  const flames=[],steam=[],smoke=new THREE.Color(0x4b4340);
  function plume(color,glow){
    const m=new THREE.Sprite(new THREE.SpriteMaterial({map:w.village.fade,color,
      transparent:true,depthWrite:false,blending:glow?THREE.AdditiveBlending:THREE.NormalBlending}));
    fire.add(m);return m;
  }
  // A soft, tapered flame with a curling tip and bright core.
  const flameCanvas=document.createElement("canvas");
  flameCanvas.width=64;flameCanvas.height=128;
  const ctx=flameCanvas.getContext("2d"),pixels=ctx.createImageData(64,128);
  for(let y=0;y<128;y++)for(let x=0;x<64;x++){
    const u=y/128,w=.035+.79*Math.sin(Math.PI*u)**.62*u**.58;
    const d=Math.abs((x-32)/32+.24*Math.sin(8*u)*(1-u))/w;
    const alpha=Math.max(0,1-d*d)*Math.min(1,u*6,(1-u)*5);
    pixels.data.set([255,88+154*u*alpha,16+85*alpha,190*alpha],(y*64+x)*4);
  }
  ctx.putImageData(pixels,0,0);
  const tongue=new THREE.CanvasTexture(flameCanvas);
  for(let j=0;j<15;j++){
    const x=Math.sin(j*4)*.72,z=Math.cos(j*7)*.31;
    const flame=plume(0xffffff,true);
    flame.material.map=tongue;
    flame.position.set(x,1,z);flame.scale.x=.61;flames.push(flame);
    steam.push(plume(j%2?0x494040:0x9c9391,false));
    part(char,0,0x382620,x,.026,z+.45,.33,.02,.34);
  }
  bake(char);fire.visible=char.visible=false;
  const gear=people.map((n,j)=>{
    if(j===1)return null;
    // Rotate around the handle, with the same wrist target as the sleeve rig.
    const grip=group(n.model,0,0,0),pivot=group(grip,0,-.23,0),can=group(pivot,0,-.09,0);
    part(can,1,0x657987,0,0,0,.154,.31,.154);
    for(const y of [-.145,.118,.155])part(can,1,0xc5c8c7,0,y,0,.162,.016,.162);
    part(can,1,0x437796,0,.161,0,.146,.009,.146);
    pipe(grip,0x423a36,.013,[[-.155,-.23,0],[-.117,-.032,0],[0,0,0],[.117,-.032,0],[.155,-.23,0]]);
    bake(can);grip.visible=false;
    return {grip,pivot,can,from:new THREE.Vector3(),to:new THREE.Vector3()};
  });
  // One batch for streams and spray, independent of frame rate.
  const drops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),
    new THREE.MeshBasicMaterial({color:0xb6e4fa,transparent:true,opacity:.79,depthWrite:false}),440);
  drops.frustumCulled=false;drops.visible=false;root.add(drops);
  const dot=new THREE.Object3D();
  function bead(x,y,z,r,stretch){
    dot.position.set(x,y,z);dot.scale.set(r,r*stretch,r);
    dot.updateMatrix();drops.setMatrixAt(drops.count++,dot.matrix);
  }
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  function pour(g,age){
    const {from,to}=g;
    for(let i=0;i<65;i++){
      const u=i/64;
      if(age<u*.43||age>u*.43+.48)continue;
      const spread=.004+.019*u;
      bead(from.x+(to.x-from.x)*u+spread*Math.sin(u*16+age*28),
        from.y+(to.y-from.y)*u+1.88*u*(1-u),
        from.z+(to.z-from.z)*u+spread*Math.cos(u*21+age*31),.043-.012*u,1.18);
    }
    for(let i=0;i<19;i++){
      const f=(age-.43-(i%7)*.071)/.54;
      if(f<0||f>1)continue;
      const r=f*(.34+.2*Math.sin(i));
      bead(to.x+r*Math.cos(i*2.4),to.y+f*(1.38+.46*Math.cos(i)-1.94*f),
        to.z+r*Math.sin(i*2.4),.029-.021*f,1.65);
    }
  }
  let start=null,site=null;
  function locate(p){
    site=p;
    fire.position.set(p.x,p.y,p.z);char.position.copy(fire.position);
    fire.scale.setScalar(p.h/1.36);char.scale.copy(fire.scale);
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  function frame(t,burnt){
    if(burnt&&start===null&&site!==burnt)locate(burnt);
    char.visible=!!burnt&&start===null;
    if(start===null)return;
    const age=t-start;
    let heat=1,mist=0;
    drops.count=0;
    for(const g of gear)if(g){
      const f=age-g.arrival-.99;
      heat-=.2*smooth(f/.61);
      mist+=smooth(f/.23)*(1-smooth((f-.29)/1.03));
      if(f>=0&&!g.sounded){g.sounded=true;fx.cue("splash",.31,0,0,.94+.1*Math.sin(g.arrival*7));}
    }
    heat=clamp(heat)*smooth(age/.34);
    fire.visible=age<10;char.visible=age>7;
    light.intensity=heat*(2+Math.sin(21*t)*.45);
    flames.forEach((m,j)=>{
      m.visible=heat>0;
      m.scale.y=heat*(1.73+.48*Math.sin(t*13+j)+.22*Math.cos(t*19+j*4));
      m.position.y=.92+m.scale.y*.39;
      m.position.x=.72*Math.sin(j*4)+.083*Math.sin(t*7+j);
      m.material.opacity=.74*clamp(heat*2);
      m.material.rotation=.24*Math.sin(t*9+j);
      const a=(t*.49+j*.173)%1,p=steam[j];
      p.position.y=1.27+(1.68+heat)*a;p.position.x=m.position.x+a*.69;
      p.position.z=m.position.z+.2*Math.sin(j+a*4);
      p.material.color.setHex(0xdbe7ee).lerp(smoke,heat*(1-clamp(mist)));
      p.scale.setScalar((.7+a*1.8)*clamp(10-age));
      p.material.opacity=(.17+.46*heat+.35*mist)*(1-a)*clamp(10-age);p.material.rotation=a+j;
    });
    people.forEach((n,j)=>{
      if(j===1)return; // child stays clear
      const [x,z,yaw]=base[j],g=gear[j];
      const {arrival,tx,tz,grip,can}=g;
      const u=clamp((age-.45)/(arrival-.45))*clamp((14-age)/4);
      const run=u>0&&u<1;
      const oldX=n.x,oldZ=n.z;
      // Stay in the lane through the gate and on the narrow river ramp.
      n.z=z+(tz-z)*u;
      const join=clamp(u*4),exit=clamp((u-.74)/.26);
      n.x=x*(1-join)+tx*exit;
      // Approach the two flanks on separate tracks.
      n.x+=(1-exit)*join*((j%3)-1)*.52;
      const lane=Math.min(Math.abs(n.z+6)-.85,Math.abs(n.z+38.15)-3.04);
      n.x+=(Math.max(-.86,Math.min(.86,n.x))-n.x)*(1-smooth(lane/.68));
      n.g.position.set(n.x,w.groundY(n.x,n.z),n.z);
      n.g.rotation.y=age>=14?yaw:run?Math.atan2(n.x-oldX,n.z-oldZ):Math.atan2(site.x-n.x,site.z-n.z);
      const f=age-arrival;
      const lift=smooth(f/.5)*(1-smooth((f-1.29)/.55));
      const tilt=smooth((f-.32)/.31)*(1-smooth((f-1.17)/.39));
      grip.visible=age>.43&&age<13.98;
      grip.position.set(-.32+.18*lift,.86+.49*lift,.17+.33*lift+(run?.063*Math.sin(12*t+j):0));
      grip.rotation.order="YXZ";
      grip.rotation.y=0;
      grip.rotation.x=-tilt*.71;
      g.pivot.rotation.x=tilt*2.57;
      n.model.userData.bucket=grip.visible?grip.position:null;
      if(f>.55&&f<2.04){
        // Ancestors have moved since the previous draw. Resolve the lip
        // after updating the actor transform, including the handle pivot.
        n.g.updateMatrixWorld(true);
        can.localToWorld(g.from.set(0,.16,.145));
        pour(g,f-.56);
      }
    });
    drops.visible=drops.count>0;
    if(drops.visible)drops.instanceMatrix.needsUpdate=true;
    if(age>=14)start=null;
  }
  function begin(t,p){
    locate(p);start=t;
    const dist=n=>Math.hypot(n.x-p.x,n.z-p.z);
    const crew=people.map((n,j)=>j).filter(j=>gear[j]).sort((a,b)=>dist(people[a])-dist(people[b]));
    // Leave an opening down the viewing axis, especially at the narrow gate.
    const view=Math.atan2(w.pos.z-p.z,w.pos.x-p.x);
    const facing=p.x>0?Math.PI:0;
    const side=Math.sin(view-facing)>0?-1:1;
    crew.forEach((j,rank)=>{
      const g=gear[j];
      const angle=Math.abs(p.x)<4?view+[1.57,-1.64,2.28,-2.34,3.12][rank]:
        facing+side*[-1.5,1.51,-1.02,.99,.54][rank];
      g.tx=p.x+1.94*Math.cos(angle);
      g.tz=Math.min(p.z<-6?-7.6:Infinity,p.z+1.94*Math.sin(angle));
      g.arrival=2.85+rank*.94;g.sounded=false;
      g.to.set(p.x+.47*Math.cos(angle),p.y+p.h,p.z+.24*Math.sin(angle));
      people[j].backAt=null;people[j].faceUntil=0;
    });
  }
  return {active:()=>start!==null,begin,frame};
}
