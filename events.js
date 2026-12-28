"use strict";
// The yard stays live during the incident. Actors return along the lane afterwards.
function yardRescue(w,root,group,part,bake,pipe){
  const people=w.village.people,base=people.map(n=>[n.x,n.z,n.g.rotation.y]);
  const fire=group(root,2.86,0,-1),char=group(root,2.86,0,-1);
  const light=new THREE.PointLight(0xff8127,2,6);light.position.y=1.6;fire.add(light);
  const flames=[],steam=[];
  function plume(color,glow){
    const m=new THREE.Sprite(new THREE.SpriteMaterial({map:w.village.fade,color,
      transparent:true,depthWrite:false,blending:glow?THREE.AdditiveBlending:THREE.NormalBlending}));
    fire.add(m);return m;
  }
  for(let j=0;j<15;j++){
    const x=Math.sin(j*4)*.72,z=Math.cos(j*7)*.31;
    const flame=plume(j%3?0xff5613:0xffbf36,true);
    flame.position.set(x,1,z);flame.scale.x=.77;flames.push(flame);
    steam.push(plume(j%2?0x494040:0x9c9391,false));
    part(char,0,0x382620,x,.026,z+.45,.33,.02,.34);
  }
  bake(char);fire.visible=char.visible=false;
  const gear=people.map((n,j)=>{
    const can=group(root,0,0,0);
    part(can,1,0x7b868a,0,0,0,.155,.32,.155);
    part(can,1,0x4385af,0,.16,0,.14,.012,.14);
    pipe(can,0x42444b,.013,[[-.155,.1,0],[0,.34,0],[.155,.1,0]]);
    bake(can);can.visible=false;
    const water=group(root,0,0,0);water.visible=false;
    for(let k=0;k<9;k++)part(water,0,k%2?0x77b6de:0xc0e7fc,0,0,0,.047,.07,.046);
    return {can,water};
  });
  let start=null;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function frame(t,burnt){
    char.visible=burnt&&start===null;
    if(start===null)return;
    const age=t-start,heat=clamp((9-age)/3);
    fire.visible=age<10;char.visible=age>7;
    light.intensity=heat*(2+Math.sin(21*t)*.45);
    flames.forEach((m,j)=>{
      m.visible=heat>0;
      m.scale.y=heat*(1.18+.56*Math.sin(t*13+j));m.position.y=.89+m.scale.y*.38;
      m.material.rotation=.24*Math.sin(t*9+j);
      const a=(t*.49+j*.173)%1,p=steam[j];
      p.position.y=1.3+3*a;p.position.x=m.position.x+a*.89;
      p.scale.setScalar((.7+a*1.8)*clamp(10-age));
      p.material.opacity=.82*(1-a);p.material.rotation=a+j;
      if(age>7)p.material.color.setHex(0xcfdfef);
    });
    people.forEach((n,j)=>{
      if(j===1)return; // child stays clear
      const [x,z,yaw]=base[j],{can,water}=gear[j];
      const arrival=[5,0,3,4,6,5.6][j],u=clamp((age-.6)/arrival)*clamp((14-age)/4);
      const angle=[-1.4,0,-2.68,2.85,1.29,2.1][j];
      const tx=2.86+1.85*Math.cos(angle),tz=-1+1.85*Math.sin(angle);
      const run=u>0&&u<1;
      n.x=x+(tx-x)*u-Math.sin(u*Math.PI)*x*.77;n.z=z+(tz-z)*u;
      n.g.position.set(n.x,run?.065*Math.abs(Math.sin(t*11)):0,n.z);
      n.g.rotation.y=age>=14?yaw:run?(age>10?Math.PI:0):Math.atan2(2.86-n.x,-1-n.z);
      n.model.userData.hips.forEach((h,k)=>h.rotation.x=run?.41*Math.sin(t*11+k*Math.PI):0);
      can.visible=age>.7&&age<10;
      const pouring=age>arrival+1&&age<9.15;
      can.position.set(n.x+.26, pouring?1.12:.55,n.z+.23);
      can.rotation.y=n.g.rotation.y;can.rotation.x=pouring?1.34:.08*Math.sin(t*11);
      water.visible=pouring;
      if(pouring)water.children.forEach((m,k)=>{
        const f=(t*1.7+k/9)%1;
        m.position.set(can.position.x*(1-f)+2.86*f,1.2+f*(1-f)*2.4-.41*f,can.position.z*(1-f)-f);
      });
    });
    if(age>=14)start=null;
  }
  return {active:()=>start!==null,begin(t){start=t;steam.forEach((m,j)=>m.material.color.setHex(j%2?0x494040:0x9c9391));},frame};
}
