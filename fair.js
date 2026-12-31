"use strict";
// Stall stock is shared by the 3D displays, callouts, checkout and basket.
const fairGoods=[
  ["新鲜水果","苹果脆，橘子甜，来挑一袋！",[["红苹果",3],["砂糖橘",2],["大鸭梨",2]],"#953314","npc-b1"],
  ["干果炒货","红枣、花生、核桃，尝尝新货！",[["红枣",3],["花生",2],["核桃",4]],"#6b3c1b","npc-b0"],
  ["春联福字","带副春联，把福带回家！",[["红春联",3],["福字",1]],"#94170d","npc-b2"],
  ["包子馒头","刚出锅的豆包，趁热吃！",[["豆沙包",2],["玉米馒头",1]],"#78431d","npc-b0"],
  ["新鲜蔬菜","自家菜园的，水灵着呢！",[["大白菜",2],["白萝卜",1],["胡萝卜",1]],"#335737","npc-a1"],
  ["腊肉香肠","自家灌的香肠，肥瘦正好！",[["腊肠",5],["腊肉",6]],"#7d2919","npc-b1"]
];
// Local metres, facing west down the lane from the village gate.
function springFair({flushBatch,T,scene,box,cyl,ball,put,plane,canvas,cap,woodMat,brick,lit,shade,lantern,lightPool,block}){
  const vendors=[],stalls=[],crowd=new T.Group(),gold=0xffcb64,oak=0x9a6340;
  scene.add(crowd);
  function beam(x,y,z,w,h,d,roll=0){
    box(x,y,z,w,h,d,0xf5d6b5,0,0,roll,woodMat);
  }
  const slate=0x3a4147,vermilion=0x9c3021,brass=0xc6924b;
  const timber=new T.MeshLambertMaterial({map:new T.TextureLoader().load("assets/gate-grain.webp"),vertexColors:true,emissive:0x1f0a03});
  function plaque(text,x,y,z,width,height,yaw,color){
    // Draw glyphs at the actual board aspect ratio. Keep narrow prices and 福 legible.
    const tag=height<.3;
    const pad=document.createElement("canvas");
    const W=pad.width=tag?384:512,H=pad.height=Math.round(W*height/width);
    const c=pad.getContext("2d");
    c.fillStyle=color;c.fillRect(0,0,W,H);
    for(let j=0;j<140;j++){
      c.fillStyle=j%2?"#f1bd7110":"#1f0f1315";
      c.fillRect(Math.random()*W,Math.random()*H,24+Math.random()*320,1);
    }
    c.strokeStyle="#e7b865";c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
    const size=Math.floor(Math.min(H*.76,W*.89/text.length));
    c.font=(tag?"bold ":"")+size+"px "+(tag?"sans-serif":"FairBrush,serif");
    c.textAlign="center";c.textBaseline="middle";
    c.shadowColor="#290f03";c.shadowBlur=3;c.shadowOffsetY=3;
    c.fillStyle=tag?"#fff4cf":"#ffe29e";c.fillText(text,W/2,H*.53,W*.9);
    const map=new T.CanvasTexture(pad);
    map.minFilter=T.LinearFilter;map.generateMipmaps=false;
    const dx=Math.sin(yaw),dz=Math.cos(yaw);
    box(x-dx*.065,y,z-dz*.065,width+.083,height+.072,.116,0x72351d,0,yaw,0,timber);
    for(const k of [-1,1])box(x,y+k*height/2,z,width+.03,.024,.039,brass,0,yaw);
    put(plane,x,y,z,width,height,1,0xffffff,0,yaw,0,new T.MeshBasicMaterial({map,vertexColors:true}));
  }
  const end=31.7;
  for(const side of [-1,1]){
    const x=side*2.04;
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
  // Open sight lines between the carts. Only the bunting spans the street.
  for(const z of [2,8,14,20,26,30]){
    for(const side of [-1,1]){
      beam(side*4.7,2.1,z,.103,4.2,.103);
      block(side*4.7,z,.13,.13);
      ball(side*4.7,4.21,z,.107,.127,.107,gold);
    }
    const line=x=>3.36+.033*x*x;
    for(let k=-10;k<10;k++){
      const x=(k+.5)*.47;
      box(x,line(x),z,.493,.026,.028,0x513529,0,0,Math.atan(.066*x));
      if(k%4===0)lantern(x,line(x)-.387,z,.187,line(x));
      else{
        const tilt=Math.atan(.066*x);
        const flag=new T.CylinderGeometry(.179,.005,.356,3,1,false,Math.PI/2);
        put(flag,x+.17*Math.sin(tilt),line(x)-.17,z,1,1,.08,[0xf04719,0xe79619,0xbd2110,0x428482][(k+12)%4],0,0,tilt);
      }
    }
  }
  const names=["冰糖葫芦","童年玩具","老周花炮","新春福袋"];
  const inks=["#99281a","#185958","#8a1e16","#814120"];
  // Keep a separate pivot for each display, with fixed stalls and collision footprints.
  function display(){
    const b=stalls[stalls.length-1],rack=new T.Group();
    rack.position.set(b.x,0,b.z);
    flushBatch(rack);
    for(const m of rack.children)m.position.set(-b.x,0,-b.z);
    crowd.add(rack);b.rack=rack;
  }
  for(let id=0;id<4;id++){
    const side=id%2?1:-1,z=(id<2?20.2:8.1)-(id%2)*.65,x=side*3.5,yaw=-side*Math.PI/2;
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
    const npc=MODELS.villager(1.72,["npc-b0","npc-b2","npc-a1","npc-b0"][id],id);
    npc.position.set(side*3.75,0,z);npc.rotation.y=yaw;crowd.add(npc);vendors.push(npc);
    flushBatch(crowd);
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
    display();
  }
  // Small lots have open backs, unlike the four permanent canvas booths.
  const produce=new T.SphereGeometry(1,8,5),rim=new T.TorusGeometry(1,.048,5,20);
  const speck=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>put(produce,x,y,z,w,h,d,c,rx,ry,rz);
  const {fruit,nuts,bun,root}=marketShapes(T);
  const steam=[];
  function basket(x,y,z,r,h){
    cyl(x,y+h*.48,z,r*.92,h,r*.92,0xb87537);
    for(let i=0;i<4;i++)put(rim,x,y+i*h/3,z,r*(.89+.035*i),r*(.89+.035*i),r,i%2?0xebbb6d:0x875126,Math.PI/2);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      cyl(x+r*.925*Math.cos(a),y+h*.5,z+r*.925*Math.sin(a),.013,h,.013,0xe4ae65);
    }
  }
  function cart(id,side,z){
    const [name,call,stock,ink,skin]=fairGoods[id-4];
    const yaw=-side*Math.PI/2,x=side*3.19;
    stalls.push({id,name,call,stock,x:side*2.55,z});
    block(side*3.51,z,2.08,3.96);
    shade(x,z,3.38,5.04);lightPool(side*2.17,z,2.64,3.79);
    const npc=MODELS.villager(1.67+.045*(id%3),skin,id);
    npc.position.set(side*4.2,0,z);npc.rotation.y=yaw;crowd.add(npc);vendors.push(npc);
    const low=id===5||id===8,rolling=id===4||id===7;
    const deck=low?.067:.875;
    if(low){
      // Fringed ground cloth held down at the corners.
      const cloth=id===5?0x8f241b:0x36595d;
      box(x,.034,z,1.92,.036,4.2,cloth);
      for(const d of [-1,1]){
        for(let n=0;n<3;n++){
          box(x+d*(.8+n*.052),.055,z,.022,.005,4.19,0xeca957);
          box(x,.055,z+d*(1.93+n*.052),1.88,.005,.023,0xeca957);
        }
        for(let j=0;j<28;j++)box(x-.92+j*.068,.031,z+d*2.14,.02,.015,.14,j%2?cloth:0xd39446);
        for(const side of [-1,1])speck(x+d*.84,.1,z+side*1.98,.093,.063,.116,0x746753);
      }
      // A low, handwritten board on two stakes, to one side of the seller.
      const end=z+.82;
      for(const d of [-1,1])beam(side*3.91,.54,end+d*.58,.05,1.08,.055);
      plaque(name,side*3.84,.89,end,1.33,.42,yaw,ink);
      const pole=side*3.82;
      beam(pole,1.13,z-1.81,.086,2.26,.084);
      beam(side*3.58,2.17,z-1.81,.65,.07,.072);
      lantern(side*3.4,1.77,z-1.81,.19,2.17);
    }else if(rolling){
      // Wood handcart and enamel steamer trolley, both with an axle and stands.
      const metal=id===7,paint=metal?0x216461:0x995020;
      const tyre=new T.TorusGeometry(.36,.041,7,32);
      const hoop=new T.TorusGeometry(.323,.016,6,32);
      for(const d of [-1,1]){
        const zz=z+d*1.19;
        cyl(x,.402,zz,.041,1.53,.041,0x433d39,0,0,Math.PI/2);
        for(const dir of [-1,1]){
          const u=x+dir*.714;
          put(tyre,u,.402,zz,1,1,1,0x272120,0,Math.PI/2);
          put(hoop,u,.402,zz,1,1,1,metal?0xadb3ad:0xc89458,0,Math.PI/2);
          for(let k=0;k<9;k++)cyl(u,.402,zz,.009,.66,.009,metal?0xccc4ac:0xbc8a51,k*Math.PI/9);
          cyl(u,.402,zz,.071,.121,.071,paint,0,0,Math.PI/2);
          cyl(u,.402,zz,.033,.134,.033,brass,0,0,Math.PI/2);
        }
      }
      for(const d of [-1,1]){
        beam(x+d*.476,.71,z,.092,.17,4.12);
        cyl(x+d*.476,.751,z+2.235,.039,.59,.039,0x563521,Math.PI/2-.21);
        if(metal){
          box(x+d*.568,.566,z,.04,.44,3.88,paint);
          for(const y of [.36,.772])box(x+d*.591,y,z,.035,.047,3.95,0xd3c9b0);
        }
      }
      if(metal){
        box(x,.58,z,1.1,.43,3.89,paint);
        cyl(x,.563,z+1.956,.14,.053,.14,0x392d25,Math.PI/2);
        for(let j=-2;j<=2;j++)box(x+j*.042,.56,z+1.99,.015,.217,.02,0xa99b86);
      }
      beam(x,.811,z,1.21,.127,4.02);
      for(const d of [-1,1]){
        beam(side*3.71,1.53,z+d*1.855,.071,1.57,.075);
        beam(side*3.22,2.286,z+d*1.855,1.13,.074,.079);
        lantern(side*2.78,1.89,z+d*1.855,.17,2.29);
      }
      beam(side*2.72,2.29,z,.067,.079,3.88);
      if(metal){
        for(let j=-6;j<=6;j++)box(x,2.39,z+j*.309,1.57,.089,.309,j%2?0x246462:0xffe4a3,0,0,side*.075);
      }
      plaque(name,side*2.65,2.108,z,1.56,.408,yaw,ink);
      if(!metal){
        for(const k of [-1,1]){
          beam(x,.975,z+k*1.93,1.25,.206,.058);
          for(const dir of [-1,1])beam(x+dir*.556,.996,z+k*1.93,.084,.34,.075);
        }
      }
    }else{
      for(const d of [-1,1]){
        const v=z+d*1.86;
        for(const u of [2.72,3.62])beam(side*u,.4,v,.1,.8,.1);
        beam(side*3.17,.3,v,1.04,.095,.09);
        beam(side*3.72,1.36,v,.082,2.72,.082);
        beam(side*3.12,2.47,v,1.36,.08,.08);
        lantern(side*2.72,2.06,v,.192,2.46);
        for(const h of [.25,.3,2.31,2.37])cyl(side*3.72,h,v,.066,.039,.066,brass);
      }
      beam(x,.81,z,1.17,.13,4.02);
      beam(side*3.72,2.61,z,.09,.11,4.19);
      beam(side*2.54,2.46,z,.086,.081,3.92);
      for(const d of [-1,1])cyl(side*2.52,2.32,z+d*.64,.014,.31,.014,brass);
      plaque(name,side*2.51,2.04,z,1.69,.47,yaw,ink);
      // Gathered red aprons, edging and gold paper diamonds.
      for(let k=0;k<13;k++){
        const v=z+(k-6)*.298,h=.38+.068*Math.cos(k*Math.PI/3);
        box(side*2.633,.8-h/2,v,.058,h,.3,k%2?0xad2215:0xc32d1b);
        box(side*2.597,.83-h,v,.016,.022,.3,gold);
        if(k%3===0)box(side*2.59,.652,v,.015,.113,.113,gold,.785);
      }
    }
    flushBatch(crowd);
    function tag(k,v,y){
      const [goods,price]=stock[k];
      const u=side*(low?2.42:2.49);
      if(low)beam(u,.163,v,.047,.326,.042);
      plaque(goods+" "+price+"元",u-side*.066,y,v,.824,.232,yaw,"#782315");
    }
    if(id===4||id===5||id===8){
      const dry=id===5,veg=id===8;
      const palette=veg?[0x92b94b,0xe9dfbc,0xe77225]:dry?[0xa9321f,0xe1b374,0x985d30]:[0xce2616,0xff9021,0xf2cf67];
      for(let k=0;k<3;k++){
        const v=z+(k-1)*1.24,r=.525;
        if(dry)basket(x,deck,v,r,.23);
        else{
          for(const d of [-1,1]){
            for(const y of [deck+.049,deck+.167])beam(x+d*.521,y,v,.047,.093,1.15);
            beam(x,deck+.105,v+d*.56,1.09,.209,.045);
          }
        }
        const n=dry?144:veg?27:60;
        for(let j=0;j<n;j++){
          const a=j*2.39996,t=Math.sqrt(j/n),rho=t*(dry?.481:.433);
          const u=x+rho*Math.cos(a),w=v+rho*Math.sin(a);
          const size=(dry?.052:veg?.116:.09)*(1+.12*Math.sin(j*13+k));
          const y=deck+(dry?.242:.205)+.24*(1-t*t)+.025*Math.cos(j*21);
          const color=palette[k]-(j%5)*0x080601;
          if(veg){
            put(k?root:produce,u,y,w,size*.77,size*1.66,size*.77,color,.31*Math.cos(a),a,.41);
            for(const d of [-1,1])speck(u+d*.042,y+.13,w,.043,.118,.059,d>0?0x74a83e:0x548137,.24,a,d*.51);
          }else if(dry){
            put(nuts[k],u,y,w,size*.81,size*(k===2?1:1.39),size*.77,color,1.33+.25*Math.sin(j),a,.3);
          }else{
            put(fruit[k],u,y,w,size,size*(k===2?1.21:.94),size,color,0,a);
            cyl(u,y+size*(k===2?1.27:.85),w,.006,.049,.006,0x59321b,.21);
            if(j%2===0)speck(u+.021,y+size*(k===2?1.32:.87),w,.044,.009,.02,0x477b2c,.23,a);

          }
        }
        tag(k,v,low?.325:1.056);
      }
    }else if(id===6){
      const lines=["一帆风顺年年好","万事如意步步高","春风送暖千家喜","瑞雪迎新万户欢","福星高照全家福","春色满园处处春"];
      tag(0,z-.61,.823);tag(1,z+.61,.823);
      for(let j=-3;j<=3;j++){
        const v=z+j*.48;
        if(j===0)continue;
        beam(side*3.725,2.54,v,.04,.19,.041);
        box(side*3.71,1.833,v,.021,1.35,.37,j%2?0xd61f0b:0xac1610);
        const msg=lines[j<0?j+3:j+2],pad=document.createElement("canvas");
        pad.width=128;pad.height=896;
        const ctx=pad.getContext("2d");ctx.fillStyle="#b6130a";ctx.fillRect(0,0,128,896);
        ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="104px FairBrush,serif";
        ctx.fillStyle="#ffda73";[...msg].forEach((ch,k)=>ctx.fillText(ch,64,68+128*k));
        put(plane,side*3.693,1.833,v,.195,1.35,1,0xffffff,0,yaw,0,
          new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),vertexColors:true}));
      }
      for(let j=-6;j<=6;j++){
        const v=z+j*.263;
        for(let k=0;k<3;k++){
          const y=.943+k*.124;
          cyl(x,y,v,.065,.95,.065,k%2?0xa61912:0xd2391c,0,0,Math.PI/2);
          cyl(x,y,v,.068,.058,.068,gold,0,0,Math.PI/2);
          for(const d of [-1,1])cyl(x+d*.39,y,v,.066,.014,.066,brass,0,0,Math.PI/2);
          cyl(x-side*.477,y,v,.047,.006,.047,0xf4bf78,0,0,Math.PI/2);
          cyl(x-side*.482,y,v,.031,.006,.031,0x591918,0,0,Math.PI/2);
        }
      }
      for(const d of [-1,1])plaque("福",side*2.86,1.458,z+d*.94,.46,.48,yaw,"#c3190c");
    }else if(id===7){
      tag(0,z-1.21,.858);tag(1,z,.858);tag(0,z+1.21,.858);
      for(let j=-1;j<=1;j++){
        const v=z+j*1.21;
        for(let k=0;k<=Math.abs(j);k++)basket(x,.878+.2*k,v,.51,.205);
        const top=1.11+.2*Math.abs(j);
        for(let k=0;k<10;k++){
          const a=k*2.4,r=.13*Math.sqrt(k);
          const u=x+r*Math.sin(a),w=v+r*Math.cos(a);
          put(j?bun:produce,u,top,w,.122,.112,.122,j?0xffedcc:0xffce68,0,a);
        }
        for(let k=0;k<4;k++){
          const puff=new T.Sprite(mist);
          crowd.add(puff);steam.push({puff,x,z:v,y:top+.1,phase:k*.25+j*.12});
        }
      }
    }else{
      tag(0,z-.76,.825);tag(1,z+.76,.825);
      for(let k=-6;k<=6;k++){
        if(Math.abs(k)<2)continue;
        const v=z+k*.27;
        cyl(side*3.72,2.47,v,.011,.27,.011,0xf1be6b);
        for(let j=0;j<4;j++){
          const y=2.25-j*.288;
          put(nuts[0],side*3.72,y,v,.076,.148,.076,j%2?0x9b2e16:0x7e2014,.13*Math.sin(k+j));
          for(let l=0;l<5;l++)speck(side*3.654,y+.084*Math.sin(l*9+j),v+.026*Math.cos(l*5+k),.009,.014,.008,0xe59964);
          cyl(side*3.72,y-.14,v,.026,.05,.026,0xe3a454);
        }
      }
      for(let j=-7;j<=7;j++){
        const v=z+j*.236;
        for(let k=0;k<2;k++){
          box(x,.948+k*.134,v,.83,.126,.184,0x9a321e);
          box(x,.954+k*.134,v,.84,.035,.185,0xf4c99c);
          box(x,.901+k*.134,v,.834,.017,.185,0xd38854);
          box(x,1.007+k*.134,v,.834,.011,.185,0x612411);
        }
      }
    }
    display();
  }
  const mist=new T.SpriteMaterial({transparent:true,depthWrite:false,opacity:.32,
    map:canvas(64,c=>{
      const g=c.createRadialGradient(32,32,0,32,32,32);
      g.addColorStop(0,"#fff9ed");g.addColorStop(1,"#fff9ed00");c.fillStyle=g;c.fillRect(0,0,64,64);
    })});
  for(const [i,z] of [[4,26.2],[5,25.4],[6,14.3],[7,13.5],[8,2.1],[9,1.4]])cart(i,i%2?1:-1,z);
  stalls.sort((a,b)=>a.id-b.id);
  const walkers=["npc-a2","npc-b1","npc-b0","npc-b2"].map((skin,j)=>{
    const g=new T.Group(),model=MODELS.villager(j?1.69:1.25,skin,10+j);
    g.add(model);crowd.add(g);return {g,model};
  });
  // A marked spot beyond the last carts. The bonus only follows a real impact.
  const padZ=-2.86;
  box(0,.005,padZ,2.62,.01,2.62,0xa8291b);
  for(const d of [-1,1]){
    box(d*1.22,.012,padZ,.034,.002,2.48,gold);
    box(0,.012,padZ+d*1.22,2.48,.002,.034,gold);
    beam(d*1.59,1.31,padZ-1.45,.106,2.62,.107);
    beam(d*1.59,2.52,padZ-1.22,.09,.094,.61);
    lantern(d*1.59,2.04,padZ-1.03,.243,2.51);
    block(d*1.59,padZ-1.45,.12,.12);
  }
  beam(0,2.49,padZ-1.45,3.53,.146,.17);
  plaque("开市大吉",0,2.27,padZ-1.31,1.87,.59,0,"#911819");
  put(plane,0,.014,padZ,1.68,1.68,1,0xffffff,-Math.PI/2,0,0,
    new T.MeshBasicMaterial({vertexColors:true,map:canvas(256,c=>{
      c.fillStyle="#b72913";c.fillRect(0,0,256,256);c.fillStyle="#ffd688";
      c.textAlign="center";c.textBaseline="middle";c.font="206px FairBrush,serif";
      c.fillText("福",128,134);
    })}));
  // Move the actual merchant around the short end of the counter. Local X is
  // across the lane, Z runs down it. Walking, flinching and bending share a rig.
  for(const b of stalls){
    const npc=vendors[b.id];
    b.owner={model:npc,g:npc,home:npc.position.clone(),phase:"shop"};
  }
  function phase(b,name,time){
    b.owner.phase=name;b.owner.since=time;
  }
  function walkTo(a,x,z,speed,dt){
    const p=a.g.position,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    if(d<.025)return true;
    a.g.rotation.y=Math.atan2(dx,dz);
    const f=Math.min(1,speed*dt/d);
    p.x+=dx*f;p.z+=dz*f;
    return f===1;
  }
  function ownerTick(b,time,dt,pos,event){
    const a=b.owner,m=b.mess,n=a.g,p=n.position,side=Math.sign(b.x);
    if(a.phase==="shop")return;
    const age=time-a.since,front=side*1.72;
    const dx=pos.x-p.x,dz=pos.z-p.z,dist=Math.hypot(dx,dz);
    const go=(x,z,next,speed=2.8)=>{if(walkTo(a,x,z,speed,dt))phase(b,next,time);};
    switch(a.phase){
      case "alarm":
        if(age>.86)phase(b,"out",time);
        break;
      case "out":go(a.home.x,a.edge,"round");break;
      case "round":
        go(front,a.edge,!m?"back":b.id===2?"report":[4,5,9].includes(b.id)?"chase":"gather");
        break;
      case "chase":{
        if(age>4.6||Math.abs(pos.z-b.z)>5.5){phase(b,"gather",time);break;}
        // Intercept in front of the player without steering the camera or crossing a counter.
        const yaw=Number.isFinite(pos.yaw)?pos.yaw:Math.atan2(-dx,-dz);
        const x=Math.max(-1.86,Math.min(1.86,pos.x-.74*Math.sin(yaw)));
        const dzAim=-Math.cos(yaw);
        const z=pos.z+(Math.abs(dzAim)>.08?Math.sign(dzAim):Math.sign(p.z-pos.z)||1)*
          Math.sqrt(Math.max(0,.74**2-(x-pos.x)**2));
        if(dist>.62&&dist<.88&&(Math.hypot(x-p.x,z-p.z)<.13||age>2.8)){
          n.rotation.y=Math.atan2(dx,dz);phase(b,"warn",time);
          a.contact=null;a.wind=false;break;
        }
        const speed=b.id===5?3.45:2.85;
        // Walk around the eye when approaching from behind.
        const turn=Math.atan2(dx*(z-pos.z)-dz*(x-pos.x),-dx*(x-pos.x)-dz*(z-pos.z));
        if(dist<1.18&&Math.abs(turn)>1.2){
          const angle=Math.atan2(-dz,-dx)-Math.sign(turn)*.68;
          walkTo(a,Math.max(-1.86,Math.min(1.86,pos.x+.83*Math.cos(angle))),pos.z+.83*Math.sin(angle),speed,dt);
        }else walkTo(a,x,z,speed,dt);
        break;
      }
      case "warn":{
        const elapsed=time-a.since;
        if(elapsed<.3)n.rotation.y=Math.atan2(dx,dz);
        if(elapsed>=.27&&!a.wind){a.wind=true;event(b,"swish");}
        if(elapsed>=.44&&a.contact===null){
          a.contact=time;
          const along=dx*Math.sin(n.rotation.y)+dz*Math.cos(n.rotation.y);
          const across=dx*Math.cos(n.rotation.y)-dz*Math.sin(n.rotation.y);
          if(dist<.96&&along>.16&&Math.abs(across)<.4)event(b,"caught");
        }
        if(a.contact!==null&&time-a.contact>.62)phase(b,"gather",time);
        break;
      }
      case "report":
        go(front,b.z+3.31,"call",2.4);break;
      case "call":
        if(age>2.3)phase(b,"gather",time);
        break;
      case "gather":
        go(side*1.46,m.z,"pick");break;
      case "pick":{
        const f=Math.min(1,age/(b.id===5?5:3.5));
        m.collected=Math.floor(f*b.drops.length);
        n.rotation.y=-side*Math.PI/2;
        if(f===1)tidy(b);
        break;
      }
      case "back":go(front,a.edge,"around");break;
      case "around":go(a.home.x,a.edge,"home");break;
      case "home":
        if(walkTo(a,a.home.x,a.home.z,2.5,dt)){
          n.rotation.y=-side*Math.PI/2;phase(b,"shop",time);
        }
    }
  }
  function incidents(time,dt,pos,event){
    for(const b of stalls){
      const m=b.mess;
      if(m){
        const age=time-m.start;
        if(b.id===2){
          // 11 groups of three. Remove each spent group from the display.
          while(m.fired<33&&age>=.22+.115*m.fired){
            event(b,"rocket",m.fired++);
          }
          for(const part of b.rack.children){
            const n=part.geometry.index.count;
            part.geometry.setDrawRange(0,Math.round(n*(11-Math.floor(m.fired/3))/11));
          }
          if(age>=5.1&&!m.billed){m.billed=true;event(b,"bill");}
        }
        if(age>=24)tidy(b);
      }
      ownerTick(b,time,Math.min(.12,dt),pos,event);
    }
  }
  const colors=[0xc22a17,0x369783,0xe74121,0xcf1918,0xe43313,0xc38b47,0xc42218,0xffdda0,0x81a64a,0x953421];
  const paints=new Map(),packet=new T.BoxGeometry(1,1,1),disc=new T.CylinderGeometry(1,1,1,12);
  // One removable sale unit per drop. Cosmetic debris never contributes to a bill.
  function stockSlot(b,j,count){
    const id=b.id,k=j%3;
    let z=b.z+3.4*(j/(count-1)-.5),y=1.19,x=b.x+Math.sign(b.x)*.31;
    let sku=0;
    if([4,5,8].includes(id)){
      sku=k;z=b.z+(k-1)*1.24+.36*Math.sin(j*2.1+j*.31);
      x+=Math.sign(b.x)*(.16+.23*Math.cos(j*2.4));
      y=(id===4?1.19:.39)+.09*Math.cos(j*3);
    }
    if(id===0)sku=3;
    if(id===1)sku=4;
    if(id===3)sku=6;
    if(id===6){sku=j%2?0:1;y=sku?1.46:1.05;}
    if(id===7){sku=k===1?1:0;z=b.z+(k-1)*1.21+.26*Math.cos(j*4);}
    if(id===9){sku=j%2;y=sku?1.04:1.58;}
    return {x,y,z,sku};
  }
  function damage(b,p,y,force,time){
    const m=b.mess;
    if(b.id===2)return;
    const radius=.32+.55*force;
    for(let j=m.collected;j<b.drops.length;j++){
      const item=b.drops[j],unit=item.userData;
      if(unit.broken)continue;
      const at=m.start===time?unit.slot:item.position;
      // The counter front sits ahead of the product centres. Include the
      // exposed face of a crate on direct hits, never inflate a fallen item's radius.
      const direct=m.start===time&&Math.abs(p.x-b.x)<.65&&Math.abs(p.z-b.z)<1.95&&
        (b.id===5||b.id===8?y<.72:y>=.72&&y<1.65);
      const dx=Math.max(0,Math.abs(at.x-p.x)-(direct?.24:0));
      if(Math.hypot(dx,at.y-y,at.z-p.z)>radius)continue;
      unit.broken=true;
      const k=unit.slot.sku;
      m.lost[k]=(m.lost[k]||0)+1;
      m.destroyed++;
      item.material=charred;
      item.scale.copy(unit.size).multiplyScalar(.54);
      item.scale.y*=.26;
      for(const child of item.children)child.visible=false;
    }
  }
  const charred=new T.MeshLambertMaterial({color:0x492619});
  function drop(id,j){
    const k=j%3;
    let g=produce,c=colors[id],x=.08,y=.08,z=.08;
    switch(id){
      case 0:x=y=z=.047;c=k?0xc42113:0xeb5717;break;
      case 1:g=packet;x=.39;y=.034;z=.073;c=[0x2c998d,0xffb522,0xce3727][k];break;
      case 2:g=packet;x=.084;y=.008;z=.14;c=k?0xb42311:0xe2a838;break;
      case 3:x=z=.095;y=.116;c=j%2?0xc52316:0xee8118;break;
      case 4:g=fruit[k];c=[0xc01d10,0xf58009,0xe4c656][k];y=k===2?.098:.075;break;
      case 5:g=nuts[k];c=[0x9a2317,0xe3b36b,0x814324][k];x=z=.04;y=k===2?.046:.057;break;
      case 6:g=packet;x=.158;y=.008;z=j%2?.51:.165;c=j%2?0xb9150b:0xf23315;break;
      case 7:g=k===1?produce:bun;x=z=.11;y=.093;c=k===1?0xffcc69:0xffedcc;break;
      case 8:g=k?root:produce;x=z=.095;y=.21;c=[0x83ac46,0xe4e1bd,0xe6731d][k];break;
      case 9:if(j%2){g=packet;x=.33;y=.1;z=.133;}else{x=z=.069;y=.162;}c=k?0x952313:0x6a2417;break;
    }
    if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}));
    const item=new T.Mesh(g,paints.get(c));item.scale.set(x,y,z);
    if(id===1||id===3){
      if(!paints.has(gold))paints.set(gold,new T.MeshLambertMaterial({color:gold}));
      const stem=new T.Mesh(disc,paints.get(gold));
      stem.position.y=id===1?-2:.86;
      stem.scale.set(...(id===1?[.024,4,.115]:[.59,.19,.59]));
      item.add(stem);
    }
    item.userData={size:item.scale.clone(),original:item.material};
    item.visible=false;crowd.add(item);return item;
  }
  function bang(p,y,force,time){
    let nearest=null,best=Infinity;
    for(const n of [...vendors,...walkers.map(a=>a.g)]){
      if(Math.hypot(n.position.x-p.x,n.position.z-p.z)<4.3+force*1.85)
        n.userData.alarmUntil=time+1.52;
    }
    for(const b of stalls){
      const d=Math.hypot(Math.max(0,Math.abs(p.x-b.x-.56*Math.sign(b.x))-.61),
        Math.max(0,Math.abs(p.z-b.z)-1.84),Math.max(0,y-1.38));
      if(d<best){best=d;nearest=b;}
    }
    // A second shot can hit a fallen item out in the lane.
    for(const b of stalls){
      if(!b.mess||b.id===2)continue;
      const before=b.mess.destroyed;
      damage(b,p,y,force,time);
      if(before!==b.mess.destroyed){b.mess.at=time;return b;}
    }
    if(!nearest||best>.68+force*.97)return;
    const b=nearest,repeat=!!b.mess;
    if(repeat&&(b.id===2||time-b.mess.at<.32))return;
    const a=b.owner;
    if(!repeat){
      const count=[23,6,22,11,18,48,12,12,11,14][b.id];
      b.drops??=Array.from({length:count},(_,j)=>drop(b.id,j));
      b.mess={start:time,fired:0,collected:0,destroyed:0,lost:[],charged:[]};
      b.drops.forEach((item,j)=>{
        const unit=item.userData;
        unit.slot=stockSlot(b,j,count);unit.broken=false;
        item.material=unit.original;item.scale.copy(unit.size);
        for(const child of item.children)child.visible=true;
        item.position.set(unit.slot.x,unit.slot.y,unit.slot.z);
      });
      damage(b,p,y,force,time);
      if(a.phase==="shop"||a.phase==="home"){
        a.edge=b.z+(p.z<b.z?-1:1)*2.56;
        phase(b,"alarm",time);
      }else if(a.phase==="around")phase(b,"round",time);
      else if(a.phase==="back")phase(b,b.id===2?"report":"gather",time);
    }
    Object.assign(b.mess,{at:time,flightAt:time,force:Math.min(1.45,force+.22),z:Math.max(b.z-1.4,Math.min(b.z+1.4,p.z))});
    if(!repeat)return b;
  }
  function tidy(b){
    if(!b?.mess||b.id===2&&!b.mess.billed)return;
    const a=b.owner;
    if(a.phase==="alarm")phase(b,"shop",0);
    else if(a.phase==="out")phase(b,"home",0);
    else if(a.phase==="round")phase(b,"around",0);
    else phase(b,"back",0);
    b.drops.forEach(m=>m.visible=false);b.mess=null;
    b.rack.rotation.set(0,0,0);b.rack.position.y=0;
    for(const part of b.rack.children)part.geometry.setDrawRange(0,Infinity);
  }
  function spillFrame(time){
    for(const b of stalls){
      if(!b.mess)continue;
      const age=Math.max(0,time-b.mess.flightAt),id=b.id,low=id===5||id===8;
      const shock=b.mess.force*Math.exp(-Math.max(0,time-b.mess.at)*4),side=Math.sign(b.x);
      const tilt=(low?.045:id===2?0:.155)*Math.min(1,age*5);
      b.rack.rotation.z=side*(tilt+shock*.29*Math.sin(age*17));
      b.rack.position.y=shock*.41*Math.abs(Math.sin(age*10));
      b.drops.forEach((m,j)=>{
        m.visible=j>=b.mess.collected;
        if(!m.visible)return;
        const broken=m.userData.broken,fly=!broken&&(id===1||id===6),roll=!broken&&[0,4,5,8,9].includes(id);
        const t=Math.min(1,age/((fly?2.25:.71)+.041*(j%14))),f=t*(2-t);
        const lift=(low?.31:1.04)*(1-t)+t*(1-t)*((fly?7:3)+(j%11)*.23)*b.mess.force;
        const slide=roll?1-Math.exp(-age*1.35):f;
        const hop=roll||id===3?Math.abs(Math.sin(10*age))*Math.max(0,1-age/2.8)*.21:0;
        const sideways=!broken&&(id===5||id===8||id===9&&j%2===0);
        const floor=sideways?m.scale.x:id===1&&!broken?.135:m.scale.y;
        const drift=fly?Math.sin(7*t+j)*t*(1-t)*1.6:0;
        m.position.set(m.userData.slot.x*(1-slide)+b.x*slide-side*slide*(.42+(j*7%17)*.166)+drift,floor+lift+hop,
          m.userData.slot.z+Math.sin(j*15)*slide*(low?1.18:1.04));
        m.rotation.set((1-t)*j,(id===1?35:9)*slide+j,(sideways?Math.PI/2:0)+Math.sin(t*Math.PI)*3);
      });
    }
  }
  function step(time,pos){
    spillFrame(time);
    for(const {puff,x,y,z,phase} of steam){
      const f=(time*.68+phase+1)%1;
      puff.position.set(x+.24*Math.sin(time+phase*19)+f*.16,y+f*.69,z+.25*Math.cos(time+phase*16));
      const steamBurst=stalls[7].mess?Math.exp(-Math.max(0,time-stalls[7].mess.at)*1.8):0;
      puff.scale.setScalar((.24+.28*f+1.55*steamBurst)*Math.sin(Math.PI*f));
    }
    vendors.forEach((npc,j)=>{
      npc.visible=Math.abs(npc.position.z-pos.z)<14;
      if(!npc.visible)return;
      const p=npc.position,angle=Math.atan2(pos.x-p.x,pos.z-p.z)-npc.rotation.y;
      const a=stalls[j].owner,shop=a.phase==="shop",rig=npc.userData;
      rig.torso.rotation.set(0,0,0);rig.head.position.z=.055;
      rig.sweep(time+j,Math.atan2(Math.sin(angle),Math.cos(angle)),shop&&Math.abs(pos.z-p.z)<1.9,time<npc.userData.alarmUntil);
      villageFootsteps(a,time);
      if(a.phase==="pick"){
        const bend=.5-.5*Math.cos((time-a.since)*6.1);
        rig.torso.rotation.x+=.11*bend;rig.head.position.y-=.26*bend;
        rig.head.position.z+=.21*bend;rig.head.rotation.x+=.58*bend;
        rig.arms[1].rotation.x-=.85*bend;
      }
      if(a.phase==="warn")rig.swat?.(time-a.since,a.contact===null?0:time-a.contact,1.51/npc.scale.y);
      if(a.phase==="call")rig.arms[1].rotation.x=-1.95;
    });
    walkers.forEach((n,j)=>{
      const a=time*.156+Math.PI*j+.7;
      n.g.position.set(1.32*Math.cos(a),0,(j<2?22:7.6)+6.67*Math.sin(a));
      n.g.rotation.y=Math.atan2(-1.32*Math.sin(a),6.67*Math.cos(a));
      n.g.visible=Math.abs(n.g.position.z-pos.z)<17;
      if(!n.g.visible){n.gait=null;return;}
      n.model.userData.sweep(time,0,false,time<n.g.userData.alarmUntil);
      villageFootsteps(n,time);
    });
  }
  return {crowd,stalls,step,bang,tidy,incidents,padZ};
}

function marketShapes(T,detail=1){
  // Sculpt local profiles once and bake them into each display batch.
  function shape(n,m,profile){
    const g=new T.SphereGeometry(1,n*detail,m*detail),p=g.attributes.position;
    const shade=g.userData.bakedShade=new Float32Array(p.count);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x);
      const [r,h]=profile(y,a,x,z);
      shade[i]=(.75+.25*y)*(.94+.06*Math.cos(7*a+11*y))*Math.min(1,.6+.48*r);
      p.setXYZ(i,r*x,h,r*z);
    }
    g.computeVertexNormals();return g;
  }
  const fruit=[
    shape(15,10,(y,a)=>[1+.13*y+.035*Math.cos(5*a),y-.28*y**9]),
    shape(12,8,(y,a)=>[1+.019*Math.cos(10*a),y-.12*y**7]),
    shape(12,9,(y,a)=>[.89-.38*y+.08*Math.cos(5*y),y])
  ];
  const nuts=[
    shape(9,6,(y,a)=>[1+.06*Math.cos(7*a),y]),
    shape(9,8,y=>[.69+.41*Math.sin(y*3)**2,y]),
    shape(12,6,(y,a)=>[1+.073*Math.cos(6*a+2*y)+.07*Math.cos(2*a),y])
  ];
  const bun=shape(36,13,(y,a)=>{
    const fold=Math.max(0,y)*Math.cos(12*a+2*y);
    return [1+.126*fold-.14*y,y-.19*y**15+.047*fold*(1-y*y)];
  });
  const root=shape(10,8,y=>[.87+.49*y,y]);
  return {fruit,nuts,bun,root};
}
