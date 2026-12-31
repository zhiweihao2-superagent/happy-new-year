"use strict";
// The fair has its own culled batch behind the courtyard. Coordinates are metres.
function springFair({T,scene,box,cyl,ball,put,plane,canvas,cap,woodMat,brick,lit,shade,lantern,lightPool,block}){
  const vendors=[],stalls=[],crowd=new T.Group(),gold=0xffcb64,oak=0x9a6340;
  scene.add(crowd);
  function beam(x,y,z,w,h,d,roll=0){
    box(x,y,z,w,h,d,0xf5d6b5,0,0,roll,woodMat);
  }
  function plaque(text,x,y,z,width,height,yaw,color){
    const map=canvas(256,(c,n)=>{
      c.fillStyle=color;c.fillRect(0,0,n,n);
      c.strokeStyle="#ffda8b";c.lineWidth=3;c.strokeRect(5,9,246,238);
      c.scale(1,width/height);
      c.font='54px Brush,serif';c.textAlign="center";c.textBaseline="middle";
      c.fillStyle="#ffdf98";c.fillText(text,128,132*height/width,220);
    });
    put(plane,x,y,z,width,height,1,0xffffff,0,yaw,0,new T.MeshBasicMaterial({map,vertexColors:true}));
  }
  // Timber entrance and a return gate at the other end of the snowy lane.
  for(const end of [14,31.7]){
    const dir=end===14?1:-1;
    for(const side of [-1,1]){
      beam(side*2,1.82,end,.24,3.64,.24);
      beam(side*1.72,2.86,end,.14,1.1,.14,-side*.8);
      lantern(side*1.51,2.47,end+dir*.24,.23,3.26);
      box(side*3.97,1.05,end,3.72,2.1,.32,0xffffff,0,0,0,brick);
      cap(side*3.97,2.12,end,3.86,.16,.43);
    }
    beam(0,3.35,end,5.55,.27,.58);
    box(0,3.62,end,5.94,.28,1.15,0x413e45);
    cap(0,3.81,end,6.02,.23,1.2);
    plaque(end===14?"太平大集":"回太平村",0,3.18,end+dir*.31,2.35,.78,end===14?0:Math.PI,"#691d16");
  }
  for(const side of [-1,1]){
    box(side*5.35,1.24,22.8,.26,2.48,17.6,0xffffff,0,0,0,brick);
    cap(side*5.35,2.51,22.8,.42,.18,17.7);
    for(let k=0;k<9;k++)beam(side*5.12,1.22,14.7+k*2,.2,2.44,.16);
  }
  for(const z of [17,22.6,28.3]){
    for(const side of [-1,1])beam(side*4.7,2,z,.1,4,.1);
    const line=x=>3.36+.033*x*x;
    for(let k=-10;k<10;k++){
      const x=(k+.5)*.47;
      box(x,line(x),z,.493,.026,.028,0x513529,0,0,Math.atan(.066*x));
      if(k%2===0)lantern(x,line(x)-.36,z,.15,line(x));
    }
  }
  const names=["冰糖葫芦","年货玩具","老周花炮","新春福袋"];
  const inks=["#99281a","#185958","#8a1e16","#814120"];
  for(let id=0;id<4;id++){
    const side=id%2?1:-1,z=id<2?26:19.6,x=side*3.5,yaw=-side*Math.PI/2;
    const front=side*2.48;
    stalls.push({id,name:names[id],x:front,z});
    block(x,z,2.08,4.42);shade(x,z,3.6,5.6);lightPool(side*2.14,z,2.72,4.1);
    for(const dz of [-2,2])for(const dx of [-.86,.86])beam(x+dx,1.39,z+dz,.12,2.78,.12);
    for(let j=0;j<13;j++){
      const v=z+(j-6)*.35;
      box(x,2.66,v,2.72,.085,.354,j%2?[0xb13323,0x337876,0xa81b16,0xbd4325][id]:0xffd6a1,0,0,side*.14);
      box(side*2.16,2.4,v,.07,.19,.347,j%2?0xa52f1f:0xffce8b);
    }
    cap(x,2.72,z,2.78,.12,4.6,0,0,side*.14);
    beam(side*2.38,2.35,z,.16,.14,4.42);
    for(const k of [-1,1])lantern(side*2.23,1.97,z+1.82*k,.17,2.42);
    plaque(names[id],side*2.28,2.13,z,1.68,.51,yaw,inks[id]);
    for(let k=0;k<14;k++)beam(side*2.56,.46,z+(k-6.5)*.29,.09,.84,.28);
    beam(side*2.83,.93,z,.86,.1,4.25);
    beam(side*2.47,.16,z,.1,.1,4.16);
    for(const dz of [-1.86,1.86,0])beam(side*2.46,.49,z+dz,.08,.81,.085);
    const npc=MODELS.villager(1.72,["npc-b0","npc-b2","npc-a1","npc-a0"][id]);
    npc.position.set(side*3.75,0,z);npc.rotation.y=yaw;crowd.add(npc);vendors.push(npc);
    for(let j=0;j<11;j++){
      const v=z+(j-5)*.34,u=side*2.83;
      if(!id){
        if(j===5)continue;
        cyl(u,1.055,v,.135,.15,.135,oak);
        for(let a=-1;a<=1;a++){
          const dx=a*.116;
          cyl(u+dx,1.39,v,.009,.68,.009,0xffda86);
          for(let k=0;k<5;k++){
            ball(u+dx,1.31+k*.087,v,.048,.047,.047,k===3?0xec5925:0xcd2011);
            ball(u+dx-side*.041,1.329+k*.087,v+.011,.01,.012,.009,0xffdaa1,0,0,0,lit);
          }
        }
      }else if(id===1){
        const hue=[0x248877,0xffaf26,0xce3727][j%3];
        box(u,1.08,v,.43,.2,.31,hue);
        cyl(u,1.31,v,.011,.3,.011,oak);
        box(u,1.45,v,.045,.036,.33,hue,.3*Math.sin(j),0,0);
      }else if(id===2){
        for(let k=0;k<3;k++){
          const h=.22+.11*((j+k)%3);
          cyl(u+side*(k-1)*.19,.98+h/2,v,.088,h,.088,k===1?0xd73b1a:0x9b1412);
          for(const y of [1.016,.95+h])cyl(u+side*(k-1)*.19,y,v,.091,.024,.091,gold);
        }
      }else{
        ball(u,1.155,v,.19,.186,.155,j%2?0xbf2416:0xf49920);
        cyl(u,1.315,v,.091,.043,.091,gold);
        ball(u,1.365,v,.127,.068,.104,0xe83821);
        box(u-side*.19,1.16,v,.02,.115,.115,gold,.785);
      }
    }
  }
  // Two shoppers walk a loop, with foot placement driven by actual displacement.
  const walkers=["npc-a2","npc-b1"].map((skin,j)=>{
    const g=new T.Group(),model=MODELS.villager(j?1.69:1.25,skin);
    g.add(model);crowd.add(g);return {g,model};
  });
  function step(time,pos){
    vendors.forEach((npc,j)=>{
      const p=npc.position,angle=Math.atan2(pos.x-p.x,pos.z-p.z)-npc.rotation.y;
      npc.userData.sweep(time+j,Math.atan2(Math.sin(angle),Math.cos(angle)),Math.abs(pos.z-p.z)<1.9,false);
    });
    walkers.forEach((n,j)=>{
      const a=time*.215+Math.PI*j+.7;
      n.g.position.set(1.32*Math.cos(a),0,22.6+5.35*Math.sin(a));
      n.g.rotation.y=Math.atan2(-1.32*Math.sin(a),5.35*Math.cos(a));
      n.model.userData.sweep(time,0,false,false);
      villageFootsteps(n,time);
    });
  }
  return {crowd,stalls,step};
}
