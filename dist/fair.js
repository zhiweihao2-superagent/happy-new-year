"use strict";
// Local metres, facing west down the lane from the village gate.
function springFair({T,scene,box,cyl,ball,put,plane,canvas,cap,woodMat,brick,lit,shade,lantern,lightPool,block}){
  const vendors=[],stalls=[],crowd=new T.Group(),gold=0xffcb64,oak=0x9a6340;
  scene.add(crowd);
  function beam(x,y,z,w,h,d,roll=0){
    box(x,y,z,w,h,d,0xf5d6b5,0,0,roll,woodMat);
  }
  const slate=0x3a4147,vermilion=0x9c3021,brass=0xc6924b;
  const timber=new T.MeshLambertMaterial({map:new T.TextureLoader().load("assets/gate-grain.webp"),vertexColors:true,emissive:0x1f0a03});
  function plaque(text,x,y,z,width,height,yaw,color){
    const map=canvas(512,(c,n)=>{
      c.fillStyle=color;c.fillRect(0,0,n,n);
      for(let j=0;j<350;j++){
        c.fillStyle=j%2?"#f1bd7110":"#1f0f1315";
        c.fillRect(Math.random()*n,Math.random()*n,24+Math.random()*320,1+Math.random()*3);
      }
      c.strokeStyle="#e7b865";c.lineWidth=3;c.strokeRect(8,20,496,472);
      for(const x of [18,494])for(const y of [47,465]){
        c.beginPath();c.ellipse(x,y,5,14,0,0,Math.PI*2);c.fillStyle="#ecbd73";c.fill();
      }
      c.scale(1,width/height);c.font="106px Brush,serif";
      c.textAlign="center";c.textBaseline="middle";
      c.shadowColor="#290f03";c.shadowBlur=5;c.shadowOffsetY=5;
      c.fillStyle="#ffda89";c.fillText(text,256,264*height/width,425);
    });
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    box(x-dx*.065,y,z-dz*.065,width+.083,height+.072,.116,0x72351d,0,yaw,0,timber);
    for(const k of [-1,1])box(x,y+k*height/2,z,width+.03,.024,.039,brass,0,yaw);
    put(plane,x,y,z,width,height,1,0xffffff,0,yaw,0,new T.MeshBasicMaterial({map,vertexColors:true}));
  }
  // Recessed end wall with a closed double door and raised copper knockers.
  box(0,1.32,14,10.14,2.64,.34,0xffffff,0,0,0,brick);
  cap(0,2.75,14,10.3,.23,.78);
  for(let k=-7;k<7;k++)beam((k+.5)*.18,1.13,14.23,.173,2.26,.14);
  for(const side of [-1,1]){
    beam(side*1.35,1.22,14.25,.18,2.44,.32);
    lantern(side*1.81,1.88,14.42,.23,2.57);
    for(const h of [.29,1.91])beam(side*.63,h,14.33,1.23,.13,.064);
    put(new T.TorusGeometry(.105,.019,7,20),side*.17,1.06,14.37,1,1,1,brass);
    ball(side*.17,1.17,14.35,.054,.052,.056,gold);
  }
  plaque("五谷丰登",0,2.33,14.5,1.94,.54,0,"#612619");
  // The entry is open on both sides. The wing walls meet the original fence line.
  const end=31.7;
  for(const side of [-1,1]){
    const x=side*2.04;
    box(side*3.54,1.05,end,2.98,2.1,.32,0xffffff,0,0,0,brick);
    box(side*3.54,2.1,end,3.04,.1,.45,slate);
    cap(side*3.54,2.17,end,3.08,.14,.46);
    for(const [y,width,h] of [[.1,.69,.2],[.34,.53,.31],[.55,.61,.13]]){
      box(x,y,end,width,h,width,0x80756b);
      box(x,y+h*.37,end,width+.044,.036,width+.044,0xafa08f);
    }
    cyl(x,1.98,end,.164,2.85,.164,vermilion,0,0,0,timber);
    for(const y of [.69,.79,2.88,3.08])cyl(x,y,end,.174,.047,.174,brass);
    for(const dir of [-1,1]){
      beam(side*1.69,2.97,end+dir*.113,.124,1.17,.116,-side*.79);
      lantern(side*1.46,2.45,end+dir*.39,.217,3.41);
      beam(side*1.46,3.43,end+dir*.22,.106,.09,.59);
    }
    for(let j=0;j<3;j++)box(x,3.22+j*.13,end,.51+j*.24,.135,.68+j*.13,j%2?0x46615a:vermilion);
    shade(x,end,1.6,1.58);
  }
  for(const y of [3.02,3.46]){
    box(0,y,end,5.68,.16,.48,vermilion,0,0,0,timber);
    box(0,y+.081,end,5.74,.028,.51,brass);
  }
  // Cambered grey tile eaves, round tile ends and snow along both pitches.
  for(let j=-19;j<=19;j++){
    const x=j*.154,h=3.76+.21*(j/19)**6;
    for(const dir of [-1,1]){
      const pitch=dir*.39;
      box(x,h,end+dir*.38,.164,.114,.86,slate,pitch);
      cyl(x,h+.054,end+dir*.38,.057,.876,.057,0x535456,Math.PI/2+pitch);
      cyl(x,h-.117,end+dir*.79,.071,.058,.071,slate,Math.PI/2);
      cyl(x,h-.117,end+dir*.824,.041,.014,.041,0x877461,Math.PI/2);
    }
  }
  for(const dir of [-1,1])cap(0,3.88,end+dir*.38,6.1,.151,.86,dir*.39,0,0,null,x=>.21*(x/2.93)**6);
  beam(0,3.99,end,6.11,.18,.21);
  cap(0,4.11,end,6.2,.14,.31);
  plaque("太平大集",0,3.12,end+.51,2.26,.81,0,"#651d15");
  plaque("回太平村",0,3.12,end-.51,2.26,.81,Math.PI,"#651d15");
  for(const side of [-1,1]){
    box(side*4.99,1.24,22.8,.26,2.48,17.6,0xffffff,0,0,0,brick);
    cap(side*4.99,2.51,22.8,.42,.18,17.7);
    for(let k=0;k<9;k++)beam(side*4.82,1.22,14.7+k*2,.2,2.44,.16);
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
    const cloth=[0xa43224,0x24655d,0x961c16,0xac4c2b][id];
    for(let j=0;j<13;j++){
      const v=z+(j-6)*.35;
      box(x,2.66,v,2.72,.085,.354,j%2?cloth:0xf6d39c,0,0,side*.14);
      const stripe=j%2?cloth:0xe8c18a;
      box(side*2.16,2.4,v,.07,.16,.347,stripe);
      cyl(side*2.16,2.32,v,.173,.071,.127,stripe,0,0,Math.PI/2);
      if(j%3===0)beam(side*2.41,2.336,v,.43,.09,.095);
    }
    cap(x,2.72,z,2.78,.12,4.6,0,0,side*.14);
    beam(side*2.38,2.35,z,.16,.14,4.42);
    for(const k of [-1,1])lantern(side*2.23,1.97,z+1.82*k,.17,2.42);
    for(const d of [-1,1]){
      cyl(side*2.17,2.34,z+d*.64,.014,.39,.014,brass);
      for(const h of [.42,1.74,1.81])box(side*2.64,h,z+d*2,.14,.037,.14,brass);
      beam(side*2.63,1.99,z+d*1.68,.078,.084,.94);
    }
    plaque(names[id],side*2.08,2.016,z,1.52,.438,yaw,inks[id]);
    for(const d of [-1,1]){
      const center=z+d*1.06;
      box(side*2.522,.535,center,.035,.55,1.8,cloth);
      for(const h of [.29,.78])box(side*2.496,h,center,.021,.023,1.78,gold);
      for(let k=-3;k<=3;k++)box(side*2.49,.54,center+k*.237,.018,.102,.102,brass,.785);
      for(const u of [2.44,3.22])beam(side*u,1.014,center,.041,.078,2.09);
      for(const v of [center-1,center+1])beam(side*2.83,1.014,v,.79,.074,.039);
    }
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
        for(const y of [1.024,1.102])cyl(u,y,v,.139,.018,.139,brass);
        for(let a=-1;a<=1;a++){
          const dx=a*.116;
          const tilt=a*.14+.045*Math.cos(j*11+a);
          const len=.6+.072*Math.sin(j*13+a*9);
          cyl(u+dx+tilt*.5*len,1.114+len*.5,v,.008,len,.008,0xffda86,0,0,-tilt);
          for(let k=0;k<5;k++){
            const ht=len-.417+k*.084,px=u+dx+ht*tilt,y=1.11+ht;
            ball(px,y,v,.045,.046,.045,k===3?0xe04c18:j%2?0xb71c0d:0xe13016);
            ball(px-side*.039,y+.017,v+.008,.008,.012,.008,0xffd491,0,0,0,lit);
          }
        }
      }else if(id===1){
        const hue=[0x248877,0xffaf26,0xce3727][j%3];
        box(u,1.08,v,.43,.2,.31,hue);
        box(u,1.174,v,.445,.037,.317,gold);
        box(u,1.08,v,.446,.202,.035,0xffe5a0);
        if(j%2){
          cyl(u,1.323,v,.067,.27,.067,0x3b5050);
          cyl(u,1.465,v,.089,.064,.089,brass);
          cyl(u,1.508,v,.074,.026,.074,0xfde9a1);
          continue;
        }
        cyl(u,1.31,v,.011,.3,.011,oak);
        box(u,1.45,v,.045,.036,.33,hue,.3*Math.sin(j),0,0);
      }else if(id===2){
        for(let k=0;k<3;k++){
          const h=.22+.11*((j+k)%3);
          cyl(u+side*(k-1)*.19,.98+h/2,v,.088,h,.088,k===1?0xd73b1a:0x9b1412);
          const px=u+side*(k-1)*.19;
          cyl(px,.984+h,v,.074,.015,.074,0x63351b);
          cyl(px,1.036+h,v,.009,.104,.009,0x495440,.24);
          box(px-side*.086,.98+h/2,v,.012,.085,.085,gold,.785);
          for(const y of [1.016,.95+h])cyl(u+side*(k-1)*.19,y,v,.091,.024,.091,gold);
        }
      }else{
        ball(u,1.155,v,.19,.186,.155,j%2?0xbf2416:0xf49920);
        cyl(u,1.315,v,.091,.043,.091,gold);
        ball(u,1.365,v,.127,.068,.104,0xe83821);
        for(const d of [-1,1]){
          ball(u-side*.088,1.32,v+d*.056,.035,.035,.059,gold);
          cyl(u-side*.144,1.266,v+d*.064,.008,.135,.008,gold,d*.31);
        }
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
