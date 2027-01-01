"use strict";
// Scene objects stay outside the static batches so reactions can be replayed.
const outingSpots=[
  ["雪人",-1.63,-.4,"逗逗雪人"],["铁锅",-2.2,2.6,"玩铁锅"],["易拉罐",1.55,-9,"踢罐子"],
  ["积雪树",-2.6,-11,"摇树枝"],["鸡群",2,-16,"追小鸡"],["冰面",8,-44,"敲冰面"],
  ["雪堆",2.7,-23.6,"翻雪堆"],["大钟",-4.12,-34.14,"敲新年钟"]
];
// Cartoon flight profiles shared by the menu, camera and scene animation.
const potChoices=[
  {id:0,name:"摔炮",label:"轻轻弹起",height:.65,time:.82,turns:1,size:.27},
  {id:3,name:"地老鼠",label:"翻过头顶",height:2.1,time:1.36,turns:3,size:.24},
  {id:5,name:"二踢脚",label:"飞过屋檐",height:5.1,time:2.16,turns:5,size:.29}
];
function outingScene(w,fx){
  const {scene,kid,hat,nose}=w.village,T=THREE;
  const root=new T.Group();scene.add(root);
  const geo=[new T.SphereGeometry(1,12,8),new T.CylinderGeometry(1,1,1,20),
    new T.BoxGeometry(),new T.ConeGeometry(1,1,18),new T.TorusGeometry(1,.09,6,24)];
  const mats=new Map();
  function part(parent,k,c,x,y,z,a,b,d){
    if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:32}));
    const m=new T.Mesh(geo[k],mats.get(c));
    parent.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);return m;
  }
  function group(parent,x,y,z){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  const items=outingSpots.map(([,x,z])=>group(root,x,w.groundY(x,z),z));
  const [,pan,can,tree,flock,,pile,bell]=items;
  const red=0xc02c1b,gold=0xffbc39,white=0xe6f3ff;
  // Bake rigid details together. Keep hinges, heads and feet independently posed.
  const matte=new T.MeshPhongMaterial({vertexColors:true,shininess:5,specular:0x161515});
  function bake(g){
    const xyz=[],ns=[],rgb=[],ix=[],v=new T.Vector3(),normal=new T.Matrix3();
    for(const m of g.children.slice()){
      if(!m.isMesh||m.material.map||m.material.vertexColors)continue;
      const shape=m.geometry,base=xyz.length/3;
      m.updateMatrix();normal.getNormalMatrix(m.matrix);
      const {position,normal:n}=shape.attributes;
      for(let j=0;j<position.count;j++){
        v.fromBufferAttribute(position,j).applyMatrix4(m.matrix);
        xyz.push(v.x,v.y,v.z);
        v.fromBufferAttribute(n,j).applyMatrix3(normal).normalize();ns.push(v.x,v.y,v.z);
        const col=m.material.color,k=.84+.14*v.y;
        rgb.push(col.r*k,col.g*k,col.b*k);
      }
      if(shape.index)for(const id of shape.index.array)ix.push(id+base);
      else for(let j=0;j<position.count;j++)ix.push(base+j);
      g.remove(m);
    }
    const b=new T.BufferGeometry();
    for(const [name,arr] of [["position",xyz],["normal",ns],["color",rgb]])
      b.setAttribute(name,new T.Float32BufferAttribute(arr,3));
    b.setIndex(ix);g.add(new T.Mesh(b,matte));
  }
  function texture(draw){
    const a=document.createElement("canvas");a.width=512;a.height=256;
    draw(a.getContext("2d"));return new T.CanvasTexture(a);
  }
  function finish(colors,draw,shine=26){
    const map=texture(c=>{
      const grad=c.createLinearGradient(0,0,512,0);
      colors.forEach((color,j)=>grad.addColorStop(j/(colors.length-1),color));
      c.fillStyle=grad;c.fillRect(0,0,512,256);
      if(draw)draw(c);
      for(let j=0;j<5800;j++){
        c.fillStyle=j%2?"#32160622":"#fff7db22";
        c.fillRect(Math.random()*512,Math.random()*256,Math.random()*7,1);
      }
    });
    return new T.MeshPhongMaterial({map,side:T.DoubleSide,shininess:shine,specular:0x564634});
  }
  function lathe(g,profile,material){
    const m=new T.Mesh(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),material);
    m.rotation.y=Math.PI;g.add(m);return m;
  }
  const metal=finish(["#6d7986","#e8ecdf","#839197","#dae4ea","#67778a","#c9d2d6","#6d7986"]);
  const brass=finish(["#72421a","#f5c669","#855428","#ce9949","#6a401f"]);
  const wood=finish(["#4f2115","#943521","#71311b","#a74f34","#502013"],c=>{
    for(let j=0;j<230;j++){
      c.fillStyle=j%2?"#ffc66b27":"#1d090944";c.fillRect(Math.random()*512,Math.random()*200,2,28+Math.random()*160);
    }
  },4);
  function band(g,r,y,h,mat){return lathe(g,[[r-.008,y],[r,y+.003],[r,y+h],[r-.008,y+h+.004]],mat);}
  function pipe(g,color,r,pts){
    const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
    const m=new T.Mesh(new T.TubeGeometry(path,12,r,7),new T.MeshLambertMaterial({color}));g.add(m);return m;
  }
  const shadeMap=texture(c=>{
    c.scale(2,1);const a=c.createRadialGradient(128,128,0,128,128,128);
    a.addColorStop(0,"#1d162cbb");a.addColorStop(.55,"#24193262");a.addColorStop(1,"#29213700");
    c.fillStyle=a;c.fillRect(0,0,256,256);
  });
  function shadow(parent,x,z,size){
    const m=new T.Mesh(new T.PlaneGeometry(size,size*.84),new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false}));
    m.position.set(x,.022,z);m.rotation.x=-Math.PI/2;parent.add(m);return m;
  }
  for(const j of [1,2,3,4,7]){
    const [,x,z]=outingSpots[j];shadow(root,x,z,[0,1.32,.51,2.4,1.9,0,3,2.4][j]);
  }
  const dent=courtyardPot(pan);
  const wrapCan=finish(["#6c090a","#c12b17","#f65127","#c41f10","#620809"],c=>{
    c.textAlign="center";c.fillStyle="#ffe4a0";c.font="bold 67px serif";
    c.fillText("橘子汽水",256,143);c.font="22px serif";c.fillText("北 方 • 一 九 九 八",256,180);
    for(let y of [26,32,215,222])c.fillRect(0,y,512,3);
    for(let j=0;j<18;j++)c.fillRect(j*29,52+Math.cos(j)*5,8,8);
  });
  lathe(can,[[0,.01],[.094,.01],[.102,.035],[.116,.058],[.116,.35],[.098,.385],[.096,.4],[0,.4]],wrapCan);
  for(const y of [.014,.393])band(can,.105,y,.013,metal);
  lathe(can,[[0,.402],[.1,.402]],metal);
  part(can,0,0x353545,0,.404,-.047,.035,.003,.032);
  part(can,4,0xdae0e1,0,.409,.018,.028,.046,.057).rotation.x=1.57;
  bake(can);
  const trunk=part(tree,1,0x613a22,0,1.56,0,.135,3.12,.135);trunk.material=wood;
  // Irregular snow shelves over individual evergreen boughs.
  for(let j=0;j<6;j++){
    const r=1.06-.143*j;
    for(let k=0;k<11;k++){
      const a=k*2.4+j*.74,b=r*(.88+.1*Math.sin(17*k+j));
      for(const snow of [0,1]){
        const leaf=part(tree,0,snow?0xdce9f7:[0x153e33,0x285446,0x1b463a][k%3],
          Math.sin(a)*b*.54,1.09+j*.39+.085*Math.sin(k*11)+snow*.108,Math.cos(a)*b*.54,
          .24*b+.055,snow?.095:.153,b*(snow?.51:.61));
        leaf.rotation.set(.5+.048*j,a,0,"YXZ");
        if(!snow){
          for(let l=-2;l<=2;l++){
            const dir=a+.105*l,radius=b*(.93+.09*Math.cos(k*7+l));
            const tip=part(tree,3,l%2?0x173c31:0x285744,Math.sin(dir)*radius,
              .829+j*.39+.071*Math.sin(l+k),Math.cos(dir)*radius,.083,.4,.068);
            tip.rotation.set(2.35,dir,0,"YXZ");
          }
        }
      }
    }
  }
  part(tree,3,white,0,3.34,0,.176,.66,.176);bake(tree);
  const birds=[];
  for(let j=0;j<4;j++){
    const g=group(flock,0,0,0);birds.push(g);
    const neck=group(g,0,.344,.125),legs=[];
    g.add(MODELS.sculpt("hen"+j%2));
    neck.add(MODELS.sculpt("beak"+j%2));
    if(!j){
      part(neck,1,red,0,.052,.022,.112,.057,.112);
      part(neck,0,red,.082,.012,.088,.032,.094,.032).rotation.z=.45;
      bake(neck);
    }
    for(const side of [-1,1]){
      const leg=group(g,.065*side,.185,0);legs.push(leg);
      part(leg,1,0xd69325,0,-.08,0,.014,.174,.014);
      for(let k=-1;k<=1;k++)part(leg,0,0xe4952c,k*.019,-.17,.04,.009,.009,.056).rotation.y=k*.48;
      bake(leg);
    }
    shadow(g,0,0,.66);
    g.userData={neck,legs};g.scale.setScalar(j===0?1.12:.82+j*.06);
  }
  // A single wind-shaped bank with small surface ripples and a hollow.
  function packedDrift(parent,scale,phase){
    const bank=new T.PlaneGeometry(3.1,2.1,38,26);
    const points=bank.attributes.position;
    for(let j=0;j<points.count;j++){
      const x=points.getX(j),z=points.getY(j);
      const edge=Math.max(0,1-x*x*.44-z*z*.96);
      const bump=.51+.093*Math.sin(x*3+z+phase)+.04*Math.cos(z*8-x*2)+.018*Math.sin(x*15+z*9);
      points.setZ(j,edge*edge*(1.16*bump+.06*Math.sin(5*x-4*z+phase)));
    }
    bank.computeVertexNormals();
    const mesh=new T.Mesh(bank,w.village.driftMat);
    mesh.rotation.x=-Math.PI/2;mesh.scale.setScalar(scale);mesh.position.y=-.007;
    parent.add(mesh);return mesh;
  }
  const drift=packedDrift(pile,1,0);
  // Keep the village entrance snowman separate from the courtyard quest.
  const buddy=group(pile,0,0,0),snowBody=group(buddy,0,0,0),snowHead=group(buddy,0,0,0);
  const outfit=group(snowHead,0,0,0);
  const snowSkin=finish(["#d6e4f6","#fcfdff","#e1ecf8"],null,2);
  function packedBall(parent,rx,ry,rz){
    const shape=new T.SphereGeometry(1,32,20),p=shape.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const r=1+.018*Math.cos(11*x+8*z)*Math.sin(8*y)+.011*Math.sin(16*y-9*z);
      p.setXYZ(i,x*rx*r,y*ry*r,z*rz*r);
    }
    shape.computeVertexNormals();parent.add(new T.Mesh(shape,snowSkin));
  }
  packedBall(snowBody,.54,.56,.51);
  packedBall(snowHead,.407,.39,.389);
  for(const side of [-1,1]){
    part(outfit,0,0x242131,side*.145,.014,.363,.039,.044,.033);
    part(outfit,0,white,side*.145-.009,.027,.392,.009,.01,.008);
    pipe(outfit,0x694024,.021,[[side*.32,-.69,0],[side*.61,-.55,.02],[side*.82,-.31,.11]]);
    pipe(outfit,0x553721,.014,[[side*.63,-.54,.023],[side*.75,-.47,.058],[side*.9,-.46,.05]]);
  }
  for(let j=-2;j<=2;j++)part(outfit,0,0x402b28,.06*j,-.168+.012*j*j,.354,.018,.018,.018);
  part(outfit,3,0xff7821,0,-.064,.485,.062,.266,.062).rotation.x=1.66;
  const snowCap=group(outfit,0,.196,0);snowCap.rotation.z=-.115;
  part(snowCap,0,0xc32120,0,.092,0,.366,.258,.36);
  part(snowCap,1,0x9e171c,0,.025,0,.379,.122,.375);
  part(snowCap,1,0xffdf9a,0,.053,0,.382,.022,.378);
  part(snowCap,0,0xffeed2,.052,.367,0,.094,.098,.094);
  for(let i=0;i<44;i++){
    const a=i*Math.PI/22;
    part(snowCap,0,0xd33325,.37*Math.sin(a),.013,.37*Math.cos(a),.016,.06,.016);
  }
  bake(snowCap);
  part(outfit,4,0xb82619,0,-.332,0,.364,.354,.74).rotation.x=Math.PI/2;
  for(let j=0;j<3;j++){
    const bead=part(outfit,0,0x372d2a,0,-.54-j*.146,[.441,.49,.51][j],.036,.036,.034);
    bead.rotation.z=j;
  }
  pipe(outfit,red,.063,[[.204,-.34,.29],[.25,-.49,.36],[.27,-.72,.45],[.33,-.85,.458]]);
  bake(outfit);
  let oldStage=-1,formed=-10;
  function buildSnow(t,stage,wave){
    if(stage!==oldStage){formed=oldStage<0?-10:t;oldStage=stage;}
    const f=Math.min(1,(t-formed)/.68),k=f*f*(3-2*f);
    const progress=Math.max(0,stage-1+k);
    drift.position.y=-.012;
    drift.scale.z=1-.71*Math.min(1,progress*.65);
    buddy.visible=stage>0;
    if(!buddy.visible)return;
    const roll=stage===1?k:1;
    snowBody.position.set((roll-1)*.92,.32+.26*roll,.28*(1-roll));
    snowBody.rotation.z=(1-roll)*2.9;snowBody.scale.setScalar(.28+.72*roll);
    snowHead.visible=stage>=2;
    const lift=stage===2?k:1;
    snowHead.position.set(.81*(1-lift),.29+lift+.37*Math.sin(lift*Math.PI),.18*(1-lift));
    snowHead.rotation.z=(lift-1)*2;
    outfit.visible=stage>=3;
    outfit.scale.setScalar(.01+.99*k);
    snowCap.position.y=.196+.36*(1-k);
    buddy.rotation.y=.18*Math.sin(t*2)*wave(6,1.6);
  }

  for(const side of [-1,1]){
    const post=group(bell,side*.75,0,0);
    part(post,1,red,0,1.26,0,.105,2.52,.105).material=wood;
    for(const y of [.27,2.04,2.14])band(post,.119,y,.041,brass);
    part(post,2,0x544f53,0,.14,0,.38,.28,.38);
    part(post,2,red,-side*.235,2.05,0,.104,.68,.133).rotation.z=side*.79;
    bake(post);
  }
  part(bell,2,red,0,2.39,0,2.04,.19,.3).material=wood;
  for(let k=-10;k<=10;k++){
    part(bell,1,0x364155,k*.11,2.55,0,.074,.69,.074).rotation.x=1.57;
    part(bell,0,white,k*.11,2.615,0,.128,.075,.392);
  }
  bake(bell);
  const gong=group(bell,0,2.33,0);
  const bronze=finish(["#57321a","#ad7d37","#654620","#aa7a39","#563315"],c=>{
    c.fillStyle="#ffdc81";c.font="bold 59px serif";c.textAlign="center";
    for(let k=0;k<4;k++)c.fillText("福",k*128,116);
    for(let k=0;k<32;k++){c.save();c.translate(k*16,190);c.rotate(.785);c.strokeStyle="#ecd198";c.strokeRect(-5,-5,10,10);c.restore();}
  });
  part(gong,4,0xae7d38,0,-.159,0,.143,.152,.33);
  lathe(gong,[[0,-.238],[.217,-.255],[.33,-.367],[.378,-.51],[.413,-.97],[.492,-1.17],[.547,-1.23],[.547,-1.297],[.497,-1.297],[.403,-1.132],[.32,-.58],[0,-.45]],bronze);
  for(const [r,y] of [[.362,-.421],[.394,-.56],[.43,-1.002],[.456,-1.09],[.556,-1.28]])band(gong,r,y,.026,brass);
  for(let j=0;j<20;j++)part(gong,0,0xefba58,.38*Math.sin(j*.314),-.626,.38*Math.cos(j*.314),.029,.029,.029);
  part(gong,0,0x62321c,0,-1.29,0,.087,.16,.087);
  pipe(gong,0xab2013,.024,[[0,-1.32,0],[.05,-1.59,.04],[0,-1.85,.012]]);
  part(gong,3,red,0,-1.92,0,.069,.27,.069);bake(gong);
  const lamp=new T.SpotLight(0xffecc5,0,14,.36,.72);
  scene.add(lamp,lamp.target);
  const scraps=group(root,0,0,0);
  const paper=new T.InstancedMesh(geo[2],mats.get(red),96);
  const temp=new T.Object3D();
  for(let j=0;j<96;j++){
    temp.position.set(Math.sin(j*19.88)*2,.017,4-j*.36);
    temp.scale.set(.105,.01,.051);temp.rotation.y=j*2.4;temp.updateMatrix();paper.setMatrixAt(j,temp.matrix);
  }
  scraps.add(paper);
  // Revisit the doorway after the errand to see both strips and the lintel.
  const drifts=[-2.13,-1.63,-1.13].map((x,j)=>{
    const drift=group(root,x,0,.5+.11*Math.sin(j*2));
    packedDrift(drift,.34,j*2.7);
    return drift;
  });
  const paving=group(root,-1.63,.017,.5);
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)
    part(paving,2,(i+j)%2?0x766967:0x847673,j*.324+(i===0?.065:0),0,i*.178,.314,.018,.166);
  bake(paving);
  const broom=group(root,0,0,0);
  for(let k=-10;k<=10;k++){
    part(broom,1,k%2?0xc68c47:0xdcb464,k*.013,.144,0,.014,.31,.025).rotation.z=k*.061;
  }
  part(broom,1,0x932a1f,0,.232,0,.106,.044,.058);
  part(broom,1,0x935427,0,1,0,.031,1.51,.031);
  bake(broom);
  const strips=group(root,-5.12,0,-13);
  ["春回大地千家暖","福到人间万事兴","新春大吉"].forEach((msg,j)=>{
    const pad=document.createElement("canvas");
    pad.width=j===2?512:96;pad.height=j===2?110:672;
    const p=pad.getContext("2d");
    p.fillStyle="#ac140d";p.fillRect(0,0,pad.width,pad.height);
    p.strokeStyle="#ffca6c";p.lineWidth=4;p.strokeRect(6,6,pad.width-12,pad.height-12);
    p.fillStyle="#ffe297";p.textAlign="center";p.font="bold 74px serif";
    if(j===2)p.fillText(msg,256,81);
    else Array.from(msg).forEach((ch,k)=>p.fillText(ch,48,k*94+77));
    const m=new T.Mesh(new T.PlaneGeometry(j===2?1.9:.31,j===2?.4:2.17),
      new T.MeshBasicMaterial({map:new T.CanvasTexture(pad)}));
    m.rotation.y=Math.PI/2;m.position.set(0,j===2?2.76:1.4,j===2?0:j===0?-1.04:1.04);
    strips.add(m);
  });
  // Red paper bought at the fair replaces the old print on the courtyard gate.
  const homeStrips=group(root,0,0,-5.597),homeFu=group(root,0,0,-5.76);
  for(const side of [-1,1]){
    const m=strips.children[side===1?0:1].clone();
    m.rotation.y=0;m.position.set(1.54*side,1.55,0);homeStrips.add(m);
    const pad=document.createElement("canvas");pad.width=pad.height=192;
    const ctx=pad.getContext("2d");ctx.translate(96,96);ctx.rotate(Math.PI/4);
    ctx.fillStyle="#bf1a0f";ctx.fillRect(-65,-65,130,130);ctx.rotate(-Math.PI/4);
    ctx.font="bold 91px serif";ctx.textAlign="center";ctx.fillStyle="#ffe686";ctx.fillText("福",0,31);
    const paper=new T.Mesh(new T.PlaneGeometry(.86,.86),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(pad)}));
    paper.position.set(side*2.99,1.18,0);homeFu.add(paper);
  }
  const dog=group(root,-1.12,0,-14.9),legs=[];
  const head=group(dog,0,.66,.3),tail=group(dog,0,.47,-.285);
  dog.add(MODELS.sculpt("dog"));
  head.add(MODELS.sculpt("pup"));tail.add(MODELS.sculpt("curl"));
  for(const side of [-1,1])for(const end of [-1,1]){
    const leg=MODELS.sculpt("paw");
    leg.position.set(.116*side,.39,end>0?.211:-.22);
    dog.add(leg);legs.push({leg,diagonal:side*end});
  }
  let trot=0,pace=0;
  shadow(dog,0,0,1.21);
  const cart=group(root,10,.32,-46);
  cart.rotation.y=Math.PI/2;
  cart.add(MODELS.sculpt("sled"));
  shadow(cart,0,0,1.87);
  // Padded mittens and sleeves share the handle transform, including on turns.
  const gloves=group(cart,0,1,-.95);
  for(const side of [-1,1]){
    const x=side*.265;
    pipe(gloves,0x8e211f,.089,[[x,-.012,-.073],[side*.33,-.09,-.225],[side*.49,-.17,-.5]]);
    for(let k=0;k<5;k++){
      const ring=part(gloves,4,k===0?0xeac68c:0x691c21,x+side*k*.006,-.012-k*.006,-.068-k*.014,.083,.083,.079);
      ring.rotation.set(-.42,-side*.38,0);
    }
    part(gloves,0,0x76242b,x,.02,-.027,.076,.066,.101);
    part(gloves,0,0x962f32,x,.042,.034,.073,.047,.063);
    part(gloves,0,0x74212a,x,.004,.072,.071,.047,.044);
    part(gloves,0,0xb03d37,x-side*.065,.017,-.006,.029,.042,.068).rotation.y=side*.54;
    for(let j=-2;j<=2;j++){
      part(gloves,0,0xffda98,x+.012*j,.086-.001*j*j,-.025,.005,.004,.005);
      part(gloves,0,0xffda98,x,.086-.001*j*j,-.025+.012*j,.005,.004,.005);
    }
  }
  bake(gloves);gloves.visible=false;
  let seated=false,scared=-90,pawX=-1.12,pawZ=-14.9,pawStep=1;
  const routine=villageRoutine(w);
  function push(t,riding){
    const p=w.pos,a=p.yaw;
    kid.seated=riding;
    cart.visible=p.z< -30;gloves.visible=riding;
    if(!riding){
      if(seated){
        kid.model.userData.hips.forEach(h=>h.rotation.x=0);
        kid.g.children[1].visible=true;dog.scale.setScalar(1);
        dog.position.set(-1.12,0,-14.9);seated=false;
      }
      return;
    }
    seated=true;cart.rotation.y=a+Math.PI;
    const cx=p.x-1.81*Math.sin(a),cz=p.z-1.81*Math.cos(a);
    cart.position.set(Math.max(7.4,cx),.32,Math.min(-41.92,cz));
    function sit(g,x,y,z){
      g.position.set(x,y,z).applyQuaternion(cart.quaternion).add(cart.position);
      g.rotation.y=a;
    }
    sit(kid.g,-.19,.29,.04);kid.x=kid.g.position.x;kid.z=kid.g.position.z;
    kid.model.userData.hips.forEach(h=>h.rotation.x=-1.34);
    kid.g.children[1].visible=false;
    sit(dog,.245,.42,-.07);dog.visible=true;dog.scale.set(.8,.75,.8);
    dog.rotation.y=a+Math.sin(t*2)*.32;
  }
  const rescue=yardRescue(w,root,group,part,bake,pipe,fx);
  const flurry=group(root,-2.6,0,-11);
  for(let i=0;i<15;i++)part(flurry,0,white,Math.sin(i*7)*.84,0,Math.cos(i*7)*.84,.025,.031,.026);
  const home=[kid.x,kid.z], started=items.map(()=>-99);
  // A small game prop tucked under the inverted pot. The lid pivots on its rim.
  const props=new Map();
  let pellet,profile=potChoices[0];
  let distance=0,flee=-99,coverAt=null,flight=-90,tiltAt=-99;
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  return {
    cart,dent,
    trigger(i,t,d){if(i===1)tiltAt=t;started[i]=t;if(i===2)distance=d;if(i===5)w.crackIce(8,-44);},
    cover(t,choice){
      coverAt=t;dent(0);
      if(!props.has(choice.id)){
        const model=choice.id===0?MODELS.snap():MODELS.buildItem(choice.id);
        model.scale.setScalar(choice.size);root.add(model);props.set(choice.id,model);
      }
      pellet=props.get(choice.id);
    },
    flip(t,choice){dent(choice.damage||Math.min(.46,choice.height*.08));profile=choice;coverAt=null;flight=t;if(pellet)pellet.visible=false;},

    rescue,
    scare(t){scared=t;},
    flee(t){flee=t;},
    frame(t,dt,state,clock,task,progress,riding){
      drifts.forEach((g,j)=>g.visible=task===0&&j>=progress);
      paving.visible=state.jobs[0]===state.today||state.pending===0;

      broom.visible=task===0;
      if(broom.visible){
        broom.position.set(drifts[progress].position.x+.14*Math.sin(t*6),.096,.58);
        broom.rotation.set(.98,-.21,-.42+.1*Math.cos(t*6));
      }
      homeStrips.visible=!!state.pantry[20];homeFu.visible=!!state.pantry[21];
      strips.children.forEach((m,j)=>m.visible=task===1?j<progress:!!state.jobs[1]||state.pending===1||j<state.steps[1]);
      birds[0].visible=state.pending!==2;
      routine(t,dt,state,rescue.active());
      const active=clock>=245&&clock<445;
      w.village.people.forEach((n,j)=>{
        if(n!==kid&&active&&clock%36<1.8)n.talkUntil=t+.6;
      });
      const p=w.pos;
      if(!riding){
        const away=Math.max(0,Math.min(1,(t-scared)*1.4,(10-t+scared)/3));
        const meet=Math.hypot(p.x+1.12,p.z+14.9)<4.7&&t-scared>10;
        let x=meet?p.x+1.41*Math.cos(p.yaw)-.92*Math.sin(p.yaw):-1.12-away*2;
        let z=meet?p.z-1.41*Math.sin(p.yaw)-.92*Math.cos(p.yaw):-14.9-away*3;
        if(!meet&&!away){x+=.46*Math.sin(t*.54);z+=.42*Math.cos(t*.77);}
        const vx=x-dog.position.x,vz=z-dog.position.z;
        const k=Math.min(1-Math.exp(-dt*(away?6:2.1)),dt*4/Math.max(.001,Math.hypot(vx,vz)));
        const distance=k*Math.hypot(vx,vz);
        trot+=distance*Math.PI/.34;
        pace+=(Math.min(1,distance/Math.max(dt,.001)/.65)-pace)*Math.min(1,dt*10);
        const facing=pace>.42?Math.atan2(vx,vz):Math.atan2(p.x-dog.position.x,p.z-dog.position.z);
        dog.rotation.y+=wrap(facing-dog.rotation.y)*Math.min(1,dt*9);
        dog.position.x+=(x-dog.position.x)*k;dog.position.z+=(z-dog.position.z)*k;
        const dx=dog.position.x-pawX,dz=dog.position.z-pawZ;
        if(Math.hypot(dx,dz)>.28&&Math.hypot(p.x-pawX,p.z-pawZ)<13){
          const a=Math.atan2(dx,dz);pawStep*=-1;
          w.traces.paw(pawX+.08*pawStep*Math.cos(a),pawZ-.08*pawStep*Math.sin(a),a);
          pawX=dog.position.x;pawZ=dog.position.z;
        }
        dog.userData.rest=(!meet&&!away&&t%22>16);
        w.village.dog=dog.position;
      }
      dog.visible=Math.hypot(p.x-dog.position.x,p.z-dog.position.z)<13;
      if(riding)pace=0;
      for(const {leg,diagonal} of legs){
        leg.rotation.x=diagonal*.42*pace*Math.sin(trot);
        leg.position.y=.39+.051*pace*Math.max(0,-diagonal*Math.cos(trot));
      }
      dog.position.y=t-started[4]<2?Math.abs(Math.sin(t*9))*.14:0;
      head.rotation.z=Math.sin(t*2.4)*.095;
      head.rotation.x=-.22+.091*Math.cos(t*3);
      dog.scale.y+=((dog.userData.rest?.62:1)+.012*Math.sin(t*4)-dog.scale.y)*Math.min(1,dt*4);
      tail.rotation.y=Math.cos(t*11)*.7;
      const wave=(j,span)=>Math.sin(Math.PI*Math.min(1,(t-started[j])/span));
      const up=wave(0,1.65);
      nose.position.y=1.66-1.48*up;nose.position.z=.36+.67*up;nose.rotation.z=up*3;
      const elapsed=t-started[0];
      hat.userData.flight=Math.max(0,Math.min(1,elapsed/1.32,(7-elapsed)/.86));
      hat.rotation.x=up*.64;
      const age=t-flight;
      const u=Math.min(1,age/profile.time),v=Math.min(1,Math.max(0,(age-profile.time)/.52));
      const rock=Math.max(0,1-(t-tiltAt)/.65)*Math.sin((t-tiltAt)*18);
      pan.position.y=.077+.17*(1-u)+4*profile.height*u*(1-u)+Math.min(1.45,profile.height*.68)*v*(1-v)+.08*Math.abs(rock);
      pan.rotation.x=Math.PI*(1+profile.turns*u)+.42*Math.sin(v*Math.PI)+.24*rock;
      pan.rotation.y=2*Math.PI*(u+v);
      if(coverAt!==null){
        const age=t-coverAt, f=Math.min(1,Math.max(0,(age-.42)/.89));
        const sway=Math.sin(Math.PI*f);
        pan.position.x=-2.2+.43*sway;
        pan.position.y=.077+.85*sway+.17*f;
        pan.rotation.x=f*Math.PI;pan.rotation.y=0;
        pellet.position.set(-2.2,.019+.63*Math.max(0,1-age*2),2.6+.62*Math.max(0,1-age*2));
        pellet.visible=true;
      }else if(profile.challenge){
        const q=profile,b=q.landed?Math.max(0,age-q.time):0;
        pan.position.set(-2.2+q.x,.18+q.y+q.hop+.26*Math.abs(Math.sin(12*b))*Math.exp(-4*b),2.6);
        pan.rotation.set(Math.PI+q.angle*(1-Math.min(1,b*3)),q.time*2,q.hop*.55);
      }else pan.position.x=-2.2;
      if(!profile.challenge||coverAt!==null)pan.position.y+=.086;
      const a=Math.min(1,(t-started[2])/1.85);
      const along=distance*(a<.72?a/.72:(1-a)/.28);
      can.position.z=-9-along;
      can.position.x=1.55-.19*along;
      can.position.y=.22*wave(2,1.85)+Math.abs(Math.sin(a*Math.PI*3))*(1-a)*1.85;
      can.rotation.x=a*6*Math.PI;
      const shower=Math.min(t-started[3],(t+6)%29);
      flurry.visible=shower<1.26&&tree.visible;
      if(flurry.visible)flurry.children.forEach((piece,j)=>{
        const age=Math.max(0,shower-.02*j);
        piece.position.y=Math.max(.01,2.43-.055*j-2.94*age*age);
        piece.position.x=Math.sin(j*7)*.84+.21*age;
        piece.visible=piece.position.y>.04;
      });
      tree.rotation.z=wave(3,1.5)*Math.cos(t*18)*.09+.009*Math.sin(t*1.36);
      birds.forEach((g,j)=>{
        const r=(state.scattered?1.17:.6)+wave(4,4)*(1.25+.12*j),b=j*1.57+.3*Math.sin(t+j);
        g.position.set(r*Math.sin(b),Math.abs(Math.sin(t*10+j))*(r-.55)*.1,r*Math.cos(b));
        g.rotation.y=b+.19*Math.sin(t*2+j);
        const run=r>.65;
        g.userData.neck.rotation.x=run?.23:1.04*Math.pow(Math.max(0,Math.sin(t*3+j)),4);
        g.userData.neck.rotation.y=.38*Math.sin(t*2+j*4);
        g.userData.legs.forEach((leg,k)=>leg.rotation.x=run?Math.sin(t*20+k*Math.PI)*.67:0);
      });
      buildSnow(t,state.sculpt||0,wave);
      pile.scale.y=1-wave(6,1.6)*(state.sculpt?.08:.58);
      gong.rotation.z=wave(7,3)*Math.sin((t-started[7])*10)*.35;
      w.village.lampBoost=Math.max(0,Math.min(1,9-(t-started[7])));
      scraps.visible=state.morning&&clock<210;
      lamp.intensity=state.torch?2.7:0;
      if(state.torch){
        lamp.position.set(p.x,w.groundY(p.x,p.z)+1.45,p.z);
        lamp.target.position.set(p.x-6*Math.sin(p.yaw),lamp.position.y+6*Math.tan(p.pitch),p.z-6*Math.cos(p.yaw));
      }
      const running=t-flee<3,follow=state.friend||running;
      const angle=p.yaw-.65-.32*Math.sin(t*.8);
      let x=follow?p.x-2.15*Math.sin(angle):home[0],z=follow?p.z-2.15*Math.cos(angle):home[1];
      if(!follow){
        x+=.62*Math.sin(t*.43);z+=.93*Math.sin(t*.34);
      }
      if(follow&&!running&&task<0&&clock%17>13){
        x=p.x-3.3*Math.sin(angle);z=p.z-3.3*Math.cos(angle);
      }
      if(running){x=p.x-1.9;z=p.z-6;}
      else if(state.friend&&task>=0){
        [x,z]=[[-.54,-.3],[-4.9,-11.66],[.94,-16]][task];
        kid.talkUntil=t+.35;
      }else if(state.friend&&t<state.watchUntil){
        x=p.x-1.32*Math.cos(p.yaw);z=p.z+1.32*Math.sin(p.yaw);
      }
      if(follow&&w.obstacle(x,z)){x=p.x+.64*Math.cos(p.yaw);z=p.z-.64*Math.sin(p.yaw);}
      const dx=x-kid.x,dz=z-kid.z,d=Math.hypot(dx,dz);
      const k=d<.018?0:Math.min(1-Math.exp(-dt*3.2),dt*(running?4.4:3.6)/d);
      kid.x+=dx*k;kid.z+=dz*k;
      kid.g.position.set(kid.x,w.groundY(kid.x,kid.z),kid.z);
      const look=d>.15?Math.atan2(dx,dz):Math.atan2(p.x-kid.x,p.z-kid.z);
      kid.g.rotation.y+=wrap(look-kid.g.rotation.y)*(1-Math.exp(-dt*10));
      kid.watching=state.friend?state.watchUntil:0;
      push(t,riding);
      w.traces.move(p,riding?cart:null,w.night(),w.braking());
      for(const obj of items)obj.visible=Math.hypot(obj.position.x-p.x,obj.position.z-p.z)<18;
    }
  };
}

function winterOuting({s,w,quantity,locked,count,sprite,fireNames,firePrices,open,close,make,save,refresh,toast,fx,fmt,cmd,busy,advance,wish,use}){
  const $=id=>document.getElementById(id),art=$("outingArt"),c=art.getContext("2d");
  const defaults={basket:{},pantry:{},steps:[0,0,0],upset:{},tips:[],owned:[],found:[],scolds:[],jobs:[0,0,0],loot:[0,0,0,0,0,0,0],
    hidden:0,mom:0,received:s.earned||0,spent:0,lit:0,hats:0,trouble:0,record:0};
  const v=s.outing=Object.assign(defaults,s.outing||{});
  const village=w&&w.village?outingScene(w,fx):null;
  const ui=w&&village?villageInteractions(w,s,v):null;
  let context=null,riding=false,returnAt=0;
  v.watchUntil=0;
  function tip(id,msg){
    if(v.tips.includes(id))return;
    v.tips.push(id);save();toast(msg);
  }
  function arrive(i){
    visit([0,7,4][i]);
    if(i===0)w.pos.pitch=-.52;
    if(i===1)Object.assign(w.pos,{x:-1.55,z:-12.02,yaw:Math.atan2(3.57,.98),pitch:.02});
  }
  const skyline=village?skylineShow(w,fx):null;
  const button=(id,text,style)=>make("ny:"+id,text,style||"choice");
  const hint=msg=>"<p>"+msg+"</p>";
  const menu=(title,body)=>open(title,body+button("home","返回年味手册","mini"));
  const add=(key,id)=>{if(!v[key].includes(id))v[key].push(id)};
  const round=n=>Math.round(n*10)/10;
  const pay=n=>{s.money=round(s.money+n);};
  const record=n=>{v.received=round(v.received+n)};
  const purchase=(i,cost)=>{add("owned",i);v.spent=round(v.spent+cost);};
  const commit=()=>{save();refresh()};
  let t=0,near=-1,task=-1,progress=0,match=null,clock=0,burstAt=-10,showUntil=0,
    item=-1,itemAt=0,fxList=[],noteAt=0,activeFrame=false;
  const sculptActions=["滚个大雪球","放上小雪球","装扮雪人","和雪人打招呼"];
  const snowLabel=()=>v.dug===s.day?sculptActions[v.sculpt||0]:"翻雪堆";
  let sculptAt=-10;
  function sculptSnow(){
    if(t-sculptAt<.7||busy()||!village)return;
    sculptAt=t;focus=6;
    if((v.sculpt||0)<3){
      v.sculpt=(v.sculpt||0)+1;
      effect(0,2.7,-23.6,"#eef7ff",12);
      fx.play("",.13,.053,240,107);
      commit();
    }else{
      village.trigger(6,t,0);
      effect(0,2.7,-23.6,"#eef7ff",16);
      toast("小雪人：新年好呀！");
    }
  }
  const goods=["辣条","泡泡糖","玻璃瓶汽水","糖葫芦","竹蜻蜓","手电筒","福袋"];
  const prices=[1,.5,2,3,2,5,5];
  const errands=["奶奶 · 扫院里的雪","爷爷 · 贴一副春联","二婶 · 找回走失的小鸡"];
  const goals=()=>[
    ["村里最靓的仔",v.owned.length,12],["偷偷藏钱",+!!v.saved,1],
    ["全村都认识你",v.scolds.length,5],["雪人克星",+!!v.hats + +!!v.snowBlast,2],
    ["老周的常客",Math.min(v.spent,500),500],["浪漫制造机",+!!v.wish,1],
    ["年味收集者",v.found.length,8]
  ];
  let focus=-1,pot=null,canAt=null,firstStep=!v.tutorial;
  const guide=$("nyGuide"),pin=$("nyPin");
  const clues=[
    "碰一碰雪人，看帽子和鼻子飞起来","选个能盖住的鞭炮，越大飞得越高",
    "瞄准金色区域出脚，挑战最远距离","摇动树枝，当心积雪落下来",
    "轻轻招呼鸡群，留意戴红领巾的那只","敲一敲，看看脚下的冰纹",
    "每天首次翻雪堆，捡到 2 元","敲钟点亮整条街的灯笼"
  ];
  const pad=$("potRelay"),reticle=$("potSight");
  // V98 stored indices into an unrelated list. Never spend stock from those IDs.
  delete v.potCombo;
  const available=id=>!locked(id)&&quantity(id)>0;
  const stocked=()=>potPowers.filter(p=>available(p.id)).map(p=>p.id);
  const batch=()=>stocked().filter(id=>v.potItems.includes(id));
  if(!Array.isArray(v.potItems))v.potItems=[];
  function potSetup(){
    if(!village||busy()||task>=0||match||riding)return toast("先结束当前互动，再去小院吧");
    visit(1);item=-1;
    v.potItems=batch();
    if(!v.potItems.length)v.potItems=stocked().slice(0,1);
    const tiles=potPowers.concat([{id:9,tag:"空中接力"}]);
    open("小院飞锅挑战",hint("点选背包里的炮仗 · 缺货点商品补货")+
      '<div id="potChoices">'+tiles.map(({id,tag,power})=>
        '<button type="button" data-stock="'+id+'">'+sprite(id)+fireNames[id]+
        '<small>'+tag+(power?" +"+power:"")+'</small><small>'+
        (available(id)?count(id):locked(id)?"集 3 枚章":"补货 "+firePrices[id]+" 元")+'</small></button>').join("")+'</div>'+
      '<p id="potEstimate"></p>'+button("launchPot","点火","red")+
      make("shop","去老周摊位","mini")+make("close","留在小院","mini"));
    const picks=Array.from($("potChoices").children);
    function update(){
      const combo=batch(),power=potPower(combo);
      picks.forEach((b,i)=>{
        const id=tiles[i].id;
        b.setAttribute("aria-pressed",String(id===9?available(9)&&!v.skipRelay:combo.includes(id)));
      });
      const sim=potRun(combo,0);sim.step(30);
      const cost=combo.map(id=>fireNames[id]+(id===0?" 1 响":" 1 盒")).join("、");
      $("potEstimate").innerHTML=(power?"威力 "+power+" · 不接力约 "+sim.peak.toFixed(1)+" 米<br>消耗 "+cost:"至少选一种起飞用的炮仗")+
        "<br>"+(available(9)&&!v.skipRelay?"接力按发扣，最多 "+Math.min(50,quantity(9))+" 发":"本局不使用加特林")+" · 落地领压岁钱";
      $("sheet").querySelector('[data-cmd="ny:launchPot"]').disabled=!power;
    }
    picks.forEach((b,i)=>b.onclick=()=>{
      const id=tiles[i].id;
      if(!available(id))return cmd("item:"+id);
      if(id===9)v.skipRelay=!v.skipRelay;
      else if(v.potItems.includes(id))v.potItems=v.potItems.filter(n=>n!==id);
      else v.potItems.push(id);
      update();save();
    });
    update();
  }
  let aimX=.5,aimY=.5,touch=null,tap=false,muzzle=null,dragAim=null;
  const fireKey=$("potFire");
  pad.onpointerdown=e=>{
    if(!pot?.choice.challenge||pot.choice.landed)return;
    if(fireKey.contains(e.target)){
      if(touch!==null||!pot.fired)return;
      touch=e.pointerId;tap=true;
    }else{
      if(dragAim)return;
      dragAim={id:e.pointerId,x:e.clientX,y:e.clientY};
    }
    pad.setPointerCapture(e.pointerId);
  };
  pad.onpointermove=e=>{
    if(!dragAim||dragAim.id!==e.pointerId)return;
    aimX=Math.max(.04,Math.min(.96,aimX+(e.clientX-dragAim.x)/innerWidth));
    aimY=Math.max(.12,Math.min(.89,aimY+(e.clientY-dragAim.y)/innerHeight));
    dragAim.x=e.clientX;dragAim.y=e.clientY;
  };
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
    if(e.pointerId===touch)touch=null;
    if(dragAim&&e.pointerId===dragAim.id)dragAim=null;
  };
  function relay(q){
    if(!q.relay){
      $("potReadout").textContent=q.y.toFixed(1)+" 米 · 最高 "+q.peak.toFixed(1)+" 米";
      return;
    }
    const point=w.projectPoint(-2.2+q.x,.18+q.y+q.hop,2.6);
    const radius=Math.max(24,innerHeight*.26/Math.hypot(3.1,q.y-1.36));
    const hit=point.visible&&Math.hypot((point.x-aimX)*innerWidth,(point.y-aimY)*innerHeight)<radius;
    reticle.hidden=false;reticle.classList.toggle("on",hit);
    reticle.style.left=aimX*100+"%";reticle.style.top=aimY*100+"%";
    if((touch!==null||tap)&&q.time>=q.next&&q.ammo){
      if(!use(9,true)){q.ammo=0;return}
      tap=false;q.next=q.time+.12;q.ammo--;save();
      if(hit){q.bounce();fx.cue("clash",.26,0,0,1.2);}
      const [x,y]=muzzle||[.7,.62];
      fx.shot(aimX,aimY,w.rayPoint(x,y,1.1),hit?[-2.2+q.x,.18+q.y+q.hop,2.6]:w.rayPoint(aimX,aimY,15));
    }
    reticle.classList.toggle("impact",q.time-q.hitAt<.105);
    fireKey.disabled=!q.ammo;fireKey.textContent=q.ammo?"发射 "+q.ammo:"已打完";
    $("potReadout").textContent=q.y.toFixed(1)+" 米 · 加特林 "+q.ammo+" 发 · 命中 "+q.hits;
  }
  function finishPot(q){
    const reward=1+Math.floor((q.peak+.001)/5)+Math.floor(q.hits/5);
    pay(reward);s.earned=round(s.earned+reward);
    const prev=v.lastPot;
    v.lastPot=q.peak;v.potBest=Math.max(v.potBest||0,q.peak);
    pad.hidden=true;$("game").classList.remove("potActive");pot=null;touch=null;tap=false;
    w.pos.pitch=-.39;w.pos.yaw=0;commit();
    open("飞锅 · "+q.peak.toFixed(2)+" 米",hint("压岁钱 +"+reward+" 元 · 余额 "+fmt(s.money))+hint("滞空 "+q.time.toFixed(2)+" 秒 · 翻滚 "+Math.floor(Math.abs(q.angle)/(2*Math.PI))+" 圈")+
      hint("命中 "+q.hits+" 次 · 锅具损坏 "+Math.round(q.damage*100)+"%")+
      hint("最佳 "+v.potBest.toFixed(2)+" 米"+(prev==null?"":" · 比上局 "+(q.peak>=prev?"+":"")+(q.peak-prev).toFixed(2)+" 米"))+
      button("potSetup","选炮再玩","red")+make("shop","去老周摊位","mini")+make("close","继续逛村","choice"));
  }
  function potMenu(){
    menu("小院铁锅",button("potSetup","飞锅挑战 · 自选组合","red")+hint("越大飞得越高！每次用 1 响或 1 盒。烟花和整串炮盖不住。")+
      potChoices.map(c=>{
        const count=c.id===0?s.bag[0]*3+s.left:s.bag[c.id];
        const label=c.name+" · "+c.label;
        return count?button("cover:"+c.id,label+" · 余 "+count+(c.id?" 盒":" 响"),s.sel===c.id?"red":"choice"):
          make("item:"+c.id,label+" · 去买");
      }).join("")+
      button("knock","敲敲锅沿 · 免费")+
      "<small>仅限游戏里的夸张特效，请勿在现实中模仿。</small>");
  }
  function potPitch(){
    if(pot.choice.challenge)return Math.atan2(pot.choice.y-1.37,w.pos.z-2.6)-pot.choice.hop*.085;
    const u=Math.max(0,Math.min(1,(t-pot.start-2.35)/pot.choice.time));
    const height=4*pot.choice.height*u*(1-u);
    return -.24+Math.atan2(height,3.2)*.99;
  }
  function potTick(){
    const age=t-pot.start;
    if(age>=2.35&&!pot.fired){
      pot.fired=true;pot.launch=t;
      village.flip(t,pot.choice);
      fx.potBurst([-2.2,.09,2.6]);
      v.lit++;v.potWins=(v.potWins||0)+1;
      interact(1,true);
      w.village.people.forEach(n=>{if(Math.hypot(n.x+2.2,n.z-2.6)<9)n.reactUntil=t+2;});
    }
    if(pot.choice.challenge){
      const q=pot.choice;
      if(!pot.fired)return;
      const boosts=q.boosts;
      q.step(t-pot.launch);
      if(q.boosts!==boosts){
        const at=[-2.2+q.x,.2+q.y,2.6];
        fx.shot(.5,.5,[at[0],at[1]-.62,at[2]],at);
      }
      if(!q.landed){relay(q);return}
      if(!pot.clang){
        pot.clang=true;village.dent(q.damage);fx.cue("clash",.4);reticle.hidden=true;fireKey.hidden=true;
        $("potReadout").textContent="落地！最高 "+q.peak.toFixed(2)+" 米";
      }
      if(t-pot.launch>q.time+.74)finishPot(q);
      return;
    }
    if(age>2.35+pot.choice.time&&!pot.clang){pot.clang=true;fx.cue("clash",.36,0,0,.56);}
    if(age>3.06+pot.choice.time){
      toast(pot.choice.name+" · "+pot.choice.label+"！铁锅落地啦");
      pot=null;
    }
  }
  function jobAction(){
    if(task===0)return ["扫左边的雪","扫中间的雪","扫右边的雪"][progress];
    if(task===1)return ["贴上联","贴下联","贴横批"][progress];
    return "抱回小鸡";
  }
  function facingFair(){
    return w?.fair&&Math.abs(w.pos.z-w.fair.gateZ)<1.85&&w.pos.x<2&&
      w.pos.x>=w.fair.gateX&&Math.sin(w.pos.yaw)>.88;
  }
  function guideFrame(hidden){
    if(task<0)delete guide.dataset.track;
    guide.hidden=true;pin.hidden=true;
    if(hidden||!w||busy())return;
    function tell(message,key){
      guide.hidden=false;
      if(guide.textContent!==message){
        const lines=message.split("\n");
        guide.textContent=lines[0];
        if(lines.length>1){
          const detail=document.createElement("span");
          detail.textContent="\n"+lines[1];guide.appendChild(detail);
        }
      }
      guide.disabled=!key;
      if(key)guide.dataset.cmd="ny:"+key;else delete guide.dataset.cmd;
    }
    if(pot){
      if(pot.choice.challenge)return;
      const age=t-pot.start;
      tell(age<.45?pot.choice.name+"就位":age<1.32?"铁锅倒扣中":age<2.35?"小虎：快退开！":age<2.35+pot.choice.time?pot.choice.label+"！":"当啷！铁锅落地");
      return;
    }
    if(!ui)return;
    const p=w.pos;
    if(w.fair?.inside(p.x,p.z)){
      delete guide.dataset.track;
      const local=w.fair.local(p);
      const facing=-Math.sin(local.yaw);
      const stall=w.fair.stalls.find(b=>Math.abs(local.z-b.z)<2.45&&
        (Math.abs(facing)>.46?Math.sign(b.x)===Math.sign(facing):Math.abs(local.x-b.x)<2.04));
      const mess=w.fair.stalls.find(b=>b.mess&&Math.hypot(local.x-b.x,local.z-b.mess.z)<3.02);
      if(mess||stall?.mess){
        const b=mess||stall;
        if(b.id===2&&!b.mess.billed)return tell("老周花炮 · 快退开！\n整摊连爆，照价赔 "+fmt(fullPrice));
        const action=b.owner.phase==="pick"?"摊主正在收拾":b.id===2?"炮响完了":b.owner.phase==="warn"?"摊主追上来了！":cries[b.id];
        const status=b.id===2||b.mess.destroyed?b.name:"捡回不赔";
        return tell(status+" · "+action+"\n"+(mess?"点这里帮忙":"再靠近一点")+chores[b.id],mess?"tidy:"+b.id:null);
      }
      if(local.z<.25){
        if(v.openedDay===s.day)return tell("开市大吉 · 今天的彩头已领\n点这里回村街","go:street");
        return tell("开市炮 · 在红福垫上放响炮\n摔炮、二踢脚或一千响 · 点此看玩法","opening");
      }
      if(stall){
        if(stall.id!==2)tell(stall.name+" · 点这里挑一挑\n"+(stall.call||["糖葫芦、汽水、辣条和泡泡糖","竹蜻蜓和手电筒","十二种鞭炮烟花","买个福袋，拆出小惊喜"][stall.id]),"booth:"+stall.id);
        if(stall.id===2){
          tell("老周花炮 · 点这里挑一挑\n别在摊边点火，整摊值 "+fmt(fullPrice),"shop");guide.dataset.cmd="shop";
        }
      }else if(Math.cos(local.yaw)<-.45){
        tell("穿过东侧牌楼就回到村口\n点这里直接回村街 ›","back");guide.dataset.cmd="street";
      }else{
        if(local.z<6&&v.openedDay!==s.day)return tell("前面空地放开市炮 · 领彩头\n点这里看玩法","opening");
        const row=Math.min(4,Math.max(0,Math.floor((29.3-local.z)/6)));
        const first=[4,0,6,2,8][row];
        tell("太平大集 · 靠近摊位买年货\n"+w.fair.stalls[first].name+"　"+w.fair.stalls[first+1].name+" · 查看年货篮","basket");
      }
      return;
    }
    if(task<0&&facingFair()){
      return tell("太平大集 · 从牌楼下走进去\n十个摊位 · 集尾空地放开市炮领彩头");
    }
    if(canAt!==null||match){tell("光点进入金色区域时，点下方按钮");return;}
    // Keep the task action on nyTouch and its progress intact while visiting.
    const entrance=task>=0?w.nearDoor():context?.kind==="door"?context.id:null;
    if(w.atDoor(entrance)){
      delete guide.dataset.track;
      return tell(...ui.describe({kind:"door",id:entrance}));
    }
    if(task>=0){
      const r=ui.route(task),total=[3,3,1][task];
      const next=jobAction();
      const title=["刘奶奶 · 扫院子","孙爷爷 · 贴春联","二婶 · 找小鸡"][task];
      const dest=["雪人脚下","爷爷奶奶家门口","红领巾小鸡"][task];
      tell(title+"　"+progress+"/"+total+"\n"+(r.far?
        r.text+"　"+dest+" · 点此带路 ›":
        "点「"+next+"」"+(progress===total-1?"，再领取任务报酬 "+prizes[task]+" 元":task===0?"，从左往右扫":"，按标记贴到门框上")),
        r.far?"route":"touch");
      guide.dataset.track="yes";
      guide.style.setProperty("--done",progress/total*100+"%");
      const target=task===0?[-2.13+.5*progress,.27,.5]:
        task===1?[-5.12,progress===2?2.96:1.76,-13+[-1.04,1.04,0][progress]]:[2,.99,-15.4];
      const q=w.projectPoint(...target);
      if(q.visible&&q.x>.12&&q.x<.88&&q.y>.29&&q.y*innerHeight<innerHeight-245){
        pin.hidden=false;
        pin.textContent=r.far?dest:["这里","贴这里","抱回小鸡"][task];
        pin.dataset.cmd=r.far?"ny:route":"ny:touch";
        pin.style.left=q.x*innerWidth+"px";pin.style.top=q.y*innerHeight+"px";
      }
      return;
    }
    if(item>=0||t<showUntil)return;
    if(v.pending!=null&&!riding)return tell(...ui.job(v.pending));
    if(riding){
      const angle=Math.atan2(p.x-6.6,p.z+46)-p.yaw;
      const bearing="↑↖←↙↓↘→↗"[(Math.round(angle*4/Math.PI)+16)%8];
      return tell("推摇杆滑行 · 拖动画面转向\n"+bearing+" 回岸 "+Math.round(Math.hypot(p.x-6.6,p.z+46))+" 米　点这里停车 ›","ride");
    }
    if(w.onIce(p.x,p.z)&&Math.hypot(p.x-village.cart.position.x,p.z-village.cart.position.z)<3.2)
      return tell("冰车 · 小虎和小狗等你呢\n点这里让他们上车，一起滑冰 ›","ride");
    if(context&&context.kind!=="spot")return tell(...ui.describe(context));
    if(near<0&&p.z< -41){
      if(w.onIce(p.x,p.z)){
        if(Math.hypot(p.x-6.6,p.z+46)>9)return tell("冰面滑行 · 反推摇杆减速\n点这里回到岸边 ›","bankSide");
        return tell("冰面有惯性 · 松开摇杆还能滑一段\n点这里去推冰车 ›","cart");
      }
      return tell("向右看，沿雪坡下到冰面\n点这里去找冰车 ›","cart");
    }
    if(near<0&&v.scattered&&v.jobs[2]!==s.day)return tell(...ui.job(2));

    if(near<0&&Object.keys(v.upset).length){
      const j=+Object.keys(v.upset)[0];
      return tell("刚才吓到"+ui.names[j]+"了，点这里去道歉 ›","find:"+j);
    }
    if(near<0&&w.targets){
      const b=w.targets.find(b=>{
        const dx=p.x-b.x,dz=p.z-b.z,d=Math.hypot(dx,dz);
        return d<3.6&&(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))>.95*d;
      });
      if(b){
        const name=b.kind==="jar"?"陶缸":"木箱";
        return tell(b.broken?name+"碎了 · 离开原位后会复原":name+" · 试试把摔炮扔到旁边\n也可以对准顶部摆炮，点火后退开");
      }
    }
    if(near<0&&!s.stamps[6]&&t<24){
      tell("去鞭炮摊买鞭炮  ›\n"+(s.money<1?"先给长辈拜年领压岁钱":"有 "+fmt(s.money)+"压岁钱，去挑一盒吧"),"go:shop");
      return;
    }
    if(firstStep&&near<0&&t<24){
      tell("怎么玩？  跟小虎去玩铁锅  ›","intro");return;
    }
    let id=near,range=7.6;
    if(id<0){
      outingSpots.forEach(([,x,z],j)=>{
        const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
        if(d<range&&(-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))>.94*d){id=j;range=d;}
      });
    }
    if(near<0){
      let candidate=-1;
      w.village.people.forEach((n,j)=>{
        if(ui.jobs[j]<0||v.jobs[ui.jobs[j]]===s.day)return;
        const d=Math.hypot(n.x-p.x,n.z-p.z);
        if(d<range&&((p.x-n.x)*Math.sin(p.yaw)+(p.z-n.z)*Math.cos(p.yaw))>.92*d){
          candidate=j;range=d;
        }
      });
      if(candidate>=0){
        const n=w.village.people[candidate],q=w.projectPoint(n.x,1.95,n.z);
        if(q.visible&&q.x>.08&&q.x<.92&&q.y>.31&&q.y<.73){
          pin.hidden=false;pin.style.left=(q.x*innerWidth)+"px";pin.style.top=(q.y*innerHeight)+"px";
          pin.textContent="！"+ui.names[candidate]+" · "+range.toFixed(1)+" 米";
          pin.dataset.cmd="ny:approach:"+candidate;
        }
        return tell(ui.names[candidate]+" · "+["扫积雪","贴春联","找小鸡"][ui.jobs[candidate]]+"\n点这里过去接任务 ›","approach:"+candidate);
      }
    }
    if(id<0){
      const left=remaining();
      if(left&&item<0)return tell("任务报酬还剩 "+left+" 元 ›","jobs");
      return;
    }
    const [label,x,z]=outingSpots[id],d=Math.hypot(x-p.x,z-p.z);
    const q=w.projectPoint(x,w.groundY(x,z)+[2.2,.43,.57,1.65,.92,.34,.89,1.88][id],z);
    if(q.visible&&q.x>.07&&q.x<.93&&q.y>.3&&q.y<.8&&id!==0&&t>noteAt){
      pin.hidden=false;pin.style.left=Math.max(60,Math.min(innerWidth-60,q.x*innerWidth))+"px";
      pin.style.top=Math.min(innerHeight-247,q.y*innerHeight-8)+"px";
      pin.textContent=label+" · "+d.toFixed(1)+" 米";
      pin.dataset.cmd=id===near?"ny:touch":"ny:spot:"+id;
    }

    if(id===6&&near===6&&v.dug===s.day){
      pin.hidden=true;
      const level=v.sculpt||0;
      return tell(level===3?"小雪人堆好啦 · 点我打招呼 ›":"村口堆雪人　"+level+"/3\n点「"+snowLabel()+"」"+["，滚出身体","，搭好脑袋","，戴上帽子和围巾"][level],"touch");
    }
    if(id!==near)tell("前面有"+label+"　走近或点这里前往 ›","spot:"+id);
    else if(near===4&&v.jobs[2]!==s.day)tell(...ui.job(2));
    else if(near===0)tell("雪人 · 帮奶奶扫雪或选烟花 ›\n点下方「逗逗雪人」看帽子飞起来","snowChoices");
    else tell(label+" · "+outingSpots[id][3]+" ›\n"+clues[id],"touch");
  }
  function main(){
    open("年味手册",'<div class="nyIntro">第 '+s.day+' 天 · '+phase()+'　压岁钱 '+fmt(s.money)+'</div>'+
      '<div class="nyList">'+["村里寻宝","小虎作伴","零食玩具","赚钱任务","除夕守岁","隐藏成就","童年成绩单","私房钱盒"].map((n,j)=>
        button(["spots","friend","goods","jobs","time","goals","card","bank"][j],n+
        "<small>"+[v.found.length+" / 8 处",v.friend?"同行中":"邀请小虎","鞭炮摊 · 7 样","剩 "+remaining()+" 元","倒计时 · 烟花",goals().filter(g=>g[1]>=g[2]).length+" / 7 枚","生成纪念图片",fmt(v.hidden)][j]+"</small>","nyTile")).join("")+"</div>"+
      button("intro","怎么玩？看引导","mini")+make("visit","去拜年领红包","red")+make("shop","买鞭炮","mini"));
  }
  function phase(){
    return clock<80?(v.morning?"初一清晨":"除夕早上"):clock<130?"中午":clock<210?"下午":clock<240?"黄昏":clock<410?"除夕夜":clock<420?"守岁倒计时":clock<570?"新年夜":"天快亮了";
  }
  function visit(i){
    if(!w)return toast("请在支持 3D 的浏览器里进村");
    const [,x,z]=outingSpots[i];
    riding=false;w.brake();focus=i;noteAt=0;firstStep=false;
    Object.assign(w.pos,{x,z:z+2.65,pitch:[-.16,-.44,-.44,-.03,-.39,-.47,-.36,-.08][i],yaw:0});
    close();
  }
  function effect(kind,x,z,color,count=18){
    if(!w)return;
    for(let j=0;j<count&&fxList.length<150;j++){
      const angle=j*2.4,r=.42+Math.random()*1.65;
      fxList.push({kind,x,z,y:w.groundY(x,z),born:t,dx:r*Math.cos(angle),dz:r*Math.sin(angle),
        vy:1+Math.random()*3,color,angle});
    }
  }
  function interact(i,blast=false){
    const [,x,z]=outingSpots[i];
    noteAt=t+2.5;focus=-1;
    add("found",i);
    let msg=["帽子飞了，胡萝卜也掉了！",blast?"砰！铁锅腾空了！":"叮！铁锅晃了晃","","树上的雪落下来啦","扑棱棱，小鸡跑了！","冰纹开花了","雪堆里只剩一枚松果","钟声响，全村亮灯"][i];
    let d=0;
    if(i===0){v.hats++;if(blast)v.snowBlast=true;if(v.friend)msg="小虎：哈哈，帽子飞得比你还高！";}
    if(i===3&&w)w.village.people.forEach(n=>{
      if(Math.hypot(n.x-x,n.z-z)<2.5)n.reactUntil=t+1.4;
    });
    if(blast&&village){
      // One nearby secondary response without granting another discovery.
      const linked={2:3,3:2}[i];
      if(linked!==undefined&&Math.hypot(x-outingSpots[linked][1],z-outingSpots[linked][2])<5)
        village.trigger(linked,t,1.3);
    }
    if((i===1&&!blast)||i===7){
      if(i===7)fx.cue("gong",.54,0,0,.74);else fx.play("",.65,.12,677,333);
      if(i!==7)fx.play("",1.1,.06,902,490);
    }
    if(i===2){
      d=round(blast?4.5:1.2+3.1*(1-Math.abs(Math.sin((t-canAt)*3.4+1))));
      v.record=Math.max(v.record,d);msg="飞了 "+d+" 米 · 最远 "+v.record+" 米";
    }

    if(i===4){
      if(blast){v.scattered=true;msg="二婶：自己惹的祸，帮我找回红领巾小鸡！";}
      for(let j=0;j<3;j++)fx.play("",.12,.035,480+j*160,260);
      fx.play("",.24,.075,310,126);
      fx.play("crack",.15,.024);
    }
    const coin=i===6&&v.dug!==s.day;
    if(coin){focus=6;pay(2);s.earned=round(s.earned+2);v.dug=s.day;msg="捡到两块钱！还可以接着堆雪人";}
    if(village)village.trigger(i,t,d);

    effect(i===6&&!coin?0:i,x,z,["#fffaf3","#ffdf84","#ffd35c","#ffffff","#ffe1ae","#96ebff","#ffcf63","#ff8245"][i]);
    toast(msg);commit();
  }
  function trouble(name){
    v.trouble++;add("scolds",name);
    if(v.friend){returnAt=t+12;v.friend=false;fleeAt=t;if(village)village.flee(t);toast("小虎一溜烟跑了，留下你挨批评！");}
    commit();
  }
  function fire(i,anchor,station){
    v.lit++;if(i===11)v.wish=true;
    if(v.friend&&[3,7,10,11].includes(i))v.watchUntil=t+5;
    if(w&&i!==1){
      const a=anchor||[w.pos.x,0,w.pos.z];
      outingSpots.forEach(([,x,z],j)=>{
        if(j===1){
          const choice=potChoices.find(c=>c.id===i);
          if(!pot&&choice&&Math.hypot(x-a[0],z-a[2])<1.8){
            village.flip(t,choice);interact(1,true);
          }
          return;
        }
        if((j===0&&station==="snow")||Math.hypot(x-a[0],z-a[2])<1.8)interact(j,true);
      });
      if(Math.hypot(a[0]+1.12,a[2]+14.9)<3.2)village.scare(t);
      let closeName="";
      w.village.people.forEach((n,j)=>{
        const d=Math.hypot(a[0]-n.x,a[2]-n.z);
        if(d<10)n.talkUntil=t+1.7;
        if(d<5)n.reactUntil=t+2.4;
        if(d<2.45){n.backAt=t;n.away=Math.atan2(n.x-a[0],n.z-a[2]);}
        if(d>=2.45||n===w.village.kid)return;
        v.upset[j]=(v.upset[j]||0)+1;closeName=ui.names[j];
        trouble(n.name);
      });
      if(closeName){
        if(v.tips.includes("sorry"))toast(closeName+"：离人远些，去空地玩！");
        else tip("sorry","吓到"+closeName+"了！走近点「道歉」。有人受伤要停下找大人。");
      }
    }
    if(v.friend&&i===1){v.duet=true;showUntil=0;duet=0;}
    save();
  }
  let fleeAt=-99;
  function unlock(){
    v.duet=true;showUntil=t+4;toast("和小虎一起点亮仙女棒");save();
  }
  // A separate basket keeps older snack and firework inventory indices stable.
  function basket(){
    let rows="";
    fairGoods.forEach((entry,j)=>entry[2].forEach(([name],k)=>{
      const key=j*10+k,n=v.basket[key];
      if(n)rows+='<div class="nyRow"><b>'+name+' × '+n+'</b>'+
        button("takeGood:"+key,j===2?"贴起来":j===4||j===5?"带回家":"尝一口","mini")+"</div>";
    }));
    open("我的年货篮",hint("压岁钱 "+fmt(s.money))+
      (w?.fair?.inside(w.pos.x,w.pos.z)?button("opening","集尾放开市炮 · 看玩法","mini"):"")+
      (rows||hint("还没置办年货，去村口左边的露天大集逛逛。"))+
      (w?.fair?.inside(w.pos.x,w.pos.z)?"":make("fair","去赶集","red"))+make("close","收好","mini"));
  }
  function counter(j){
    const [name,call,stock]=fairGoods[j];
    open(name,hint("「"+call+"」")+hint("压岁钱 "+fmt(s.money))+
      stock.map(([goods,price],k)=>{
        const key=j*10+k;
        return '<div class="nyRow"><b>'+goods+' × '+(v.basket[key]||0)+'</b>'+
          button("trade:"+key,"买一份 · "+fmt(price),"mini")+"</div>";
      }).join("")+button("basket","查看年货篮")+make("close","接着逛","red"));
  }
  function marketAction(key,buy){
    const j=Math.floor(key/10),product=fairGoods[j]?.[2][key%10];
    if(!Number.isInteger(key)||!product)return;
    const [name,price]=product;
    if(buy){
      if(!w?.fair?.inside(w.pos.x,w.pos.z))return;
      const b=w.fair.stalls[j+4],p=w.fair.local(w.pos);
      if(Math.hypot(b.x-p.x,b.z-p.z)>3.98)return;
      if(s.money<price)return toast("压岁钱不够，先去帮忙领红包吧");
      pay(-price);s.spent=round(s.spent+price);v.spent=round(v.spent+price);
      v.basket[key]=(v.basket[key]||0)+1;fx.cue("coin",.18);commit();return counter(j);
    }
    if(!v.basket[key])return;
    if(j===2||j>=4)v.pantry[key]=(v.pantry[key]||0)+1;
    if(j===0||j===1||j===3){item=10+key;itemAt=t;}
    v.basket[key]--;commit();close();
    toast([name+"又甜又脆！",name+"越嚼越香！",name+"贴好啦，过年喽！",
      name+"还冒着热气呢！","把"+name+"送到家里做年夜饭","把"+name+"送到家里做年夜饭"][j]);
  }
  let booth=-1;
  function shop(id=-1){
    booth=id;
    const stock=[[0,1,2,3],[4,5],[],[6]][id];
    const title=stock?w.fair.stalls[id].name:"零食和玩具";
    open(title,hint("兜里 "+fmt(s.money)+" · 购买后可随时使用")+
      goods.map((n,j)=>stock&&!stock.includes(j)?'':'<div class="nyRow"><b>'+n+'</b>'+
      button("buy:"+j,fmt(prices[j]),"mini")+
      (v.loot[j]||j===3&&v.bites?button("use:"+j,j===5?(v.torch?"关灯":"开灯"):j===4?"放飞":j===3&&v.bites?"接着吃":"用 ×"+v.loot[j],"mini"):"")+"</div>").join("")+
      (stock?make("close","接着逛","red"):button("home","返回年味手册","mini")));
  }
  function useGood(i){
    if(!v.loot[i]&&!(i===3&&v.bites))return;
    task=-1;match=null;
    if(i===5)v.torch=!v.torch;
    if(i===3){if(!v.bites){v.bites=5;v.loot[i]--;}}
    else if(i!==4&&i!==5)v.loot[i]--;
    if(i===6){
      const n=Math.floor(Math.random()*8);
      if(n<4)v.loot[n]++;else s.bag[n-4]++;
      commit();return menu("拆开福袋",hint("抽到 "+(n<4?goods[n]:["摔炮","仙女棒","小蜜蜂","地老鼠"][n-4])+" ！")+button("goods","回鞭炮摊"));
    }
    item=i;itemAt=t;close();commit();
    toast(["嘶——好辣！","噗，泡泡越吹越大","呲——开瓶了","点下方按钮，一颗颗吃","竹蜻蜓飞起来啦",v.torch?"手电亮了，转动视角照路":"手电已关闭"][i]);
    fx.play(i===2?"crack":"",.33,.05,210,630);
  }
  const prizes=[8,12,16];
  function paidTasks(){
    return [
      ...["刘奶奶 · 扫雪","孙爷爷 · 贴春联","二婶 · 找小鸡"].map((title,j)=>({
        title,amount:prizes[j],done:v.jobs[j]===s.day,key:"ny:job:"+j,
        detail:v.pending===j?(v.greeting==null?"已完成，去领任务报酬":"红包待拆"):
          (v.steps[j]?"继续 "+v.steps[j]+"/3 · ":"")+["雪人脚下扫完三处","贴上联、下联和横批","抱回戴红领巾的小鸡"][j]
      })),
      {title:"翻雪堆",amount:2,done:v.dug===s.day,key:"ny:spot:6",detail:"到村口，点「翻雪堆」捡零钱"},
      {title:"网吧 · 翻翻乐",amount:2,done:s.pairsDay===s.day,key:"pairs",detail:"免费玩，配齐四对年字"}
    ];
  }
  function remaining(){
    let left=(v.dug===s.day?0:2)+(s.pairsDay===s.day?0:2);
    for(let j=0;j<prizes.length;j++)if(v.jobs[j]!==s.day)left+=prizes[j];
    return left;
  }
  function jobs(){
    const list=paidTasks(),left=remaining();
    const done=list.filter(r=>r.done),todo=list.filter(r=>!r.done);
    if(v.pending!=null)todo.sort((a,b)=>Number(b.key==="ny:job:"+v.pending)-Number(a.key==="ny:job:"+v.pending));
    const rows=todo.map(r=>{
      const wait=v.pending!=null&&r.key.startsWith("ny:job:")&&r.key!=="ny:job:"+v.pending;
      const body='<b>'+r.amount+' 元'+(wait?'':' ›')+'</b>'+r.title+'<small>'+(wait?"先领上个红包，再接这项":r.detail)+'</small>';
      return wait?'<div class="cashRow wait">'+body+'</div>':make(r.key,body,"cashRow");
    }).join("");
    open("今日赚钱任务",
      '<div class="cashSummary">固定奖励 · 已领 '+done.length+'/5　'+(left?"任务剩余 "+left+" 元":"任务已领完")+'</div>'+
      hint("这里只统计任务报酬。每天点顶部「拜年」还能另领压岁钱。")+rows+
      (done.length?'<div class="paidList">已领 · 明天可再做<br>'+done.map(r=>"✓ "+r.title+"　"+r.amount+" 元").join("<br>")+'</div>':"")+
      make("bill","今日收支","mini")+make("pause","村里菜单","mini"));
  }
  function envelope(i){
    open("任务红包",hint(["奶奶：扫得真干净！","爷爷：这春联贴得正！","二婶：小鸡终于回来啦！"][i])+
      button("claim:"+i,"拆","envelope")+hint("任务报酬单独领，不占拜年次数"));
  }
  function bank(){
    menu("妈妈和私房钱盒",hint("妈妈：「压岁钱给我保管好不好？」")+
      hint("身上 "+fmt(s.money)+"　妈妈 "+fmt(v.mom)+"　盒里 "+fmt(v.hidden))+
      (v.lastDamage?button("receipt","查看最近一笔大集赔偿"):"")+
      button("mom","给妈妈保管一半")+button("hide","藏进盒里 · 最多 10 元")+
      button("take","取回盒里的钱")+button("back","向妈妈取回")+button("home","我自己保管"));
  }
  function friends(){
    menu("邻居小虎",hint(v.friend?"「走，去树下找找，雪里可能藏着宝贝！」":"「叫我一声，我就来！」")+
      (v.friend&&v.loot.slice(0,4).some(Boolean)?button("share","分一份零食给小虎"):"")+
      button("join",v.friend?"让小虎回家":"邀请小虎同行","red")+
      (v.friend?button("duo","一起放烟花")+button("spark","一起点仙女棒")+
      button("match:0","雪球投准赛")+button("match:1","比比谁的烟花高")+
      button("tip","让小虎带路"):"")+(v.duet?button("heart","已解锁 · 同心花"):""));
  }
  function card(){
    const a=document.createElement("canvas");a.width=900;a.height=1320;
    const p=a.getContext("2d"),grad=p.createLinearGradient(0,0,0,1320);
    grad.addColorStop(0,"#631729");grad.addColorStop(1,"#bc3923");p.fillStyle=grad;p.fillRect(0,0,900,1320);
    p.strokeStyle="#efbb72";p.lineWidth=3;p.strokeRect(34,34,832,1252);p.strokeRect(44,44,812,1232);
    for(let k=0;k<3;k++)for(let j=0;j<28;j++){
      const x=[122,733,160][k],y=[144,133,1120][k],r=j*6.283/28;
      p.beginPath();p.moveTo(x+Math.cos(r)*23,y+Math.sin(r)*23);
      p.lineTo(x+Math.cos(r)*(j%2?65:92),y+Math.sin(r)*(j%2?65:92));p.stroke();
    }
    const title=v.trouble>=3?"全村最皮的小孩":v.duet?"小虎的好搭档":v.received>=100?"拜年小能手":"年味收藏家";
    function text(str,y,size){p.textAlign="center";p.fillStyle="#ffe6aa";p.font="bold "+size+"px serif";p.fillText(str,450,y,762);}
    text("重返童年过大年",266,80);text("二〇〇八 · 我又回到老家",351,39);
    ["收到红包　"+fmt(v.received),"燃放鞭炮　"+v.lit+" 次","挨过批评　"+v.trouble+" 次","雪人飞帽　"+v.hats+" 次","兜里还剩　"+fmt(s.money)].forEach((line,j)=>text(line,493+j*97,49));
    text("我的童年称号",1024,32);text(title,1130,65);text("大年 · 第 "+s.day+" 天",1220,28);
    const url=a.toDataURL("image/png");
    menu("童年成绩单",'<img class="nyCard" alt="童年成绩单" src="'+url+'"><a class="nySave" download="童年成绩单.png" href="'+url+'">保存图片</a><small>也可长按图片保存，再分享给朋友</small>');
  }
  function handle(action,arg){
    const i=+arg;
    const sizes={buy:7,use:7,job:3,claim:3,bless:2,match:2,spot:8};
    if(sizes[action]&&(!Number.isInteger(i)||i<0||i>=sizes[action]))return;
    if(pot)return;
    switch(action){
      case "snowChoices":{
        const [line,key]=ui.job(0);
        return open("院里的雪人",hint(line.split("\n")[0])+button(key,line.split("\n")[1]||"去拜年","red")+
          make("snow","看看雪人能用的烟花")+make("close","回院子"));
      }
      case "go":return cmd(arg);
      case "route":if(task>=0&&w)return arrive(task);return;
      case "approach":case "find":{
        if(!w||!w.village.people[i]||(action==="find"&&!v.upset[i]))return;
        w.brake();
        const n=w.village.people[i];
        Object.assign(w.pos,{x:n.x,z:n.z+2,yaw:0,pitch:-.1});return;
      }
      case "sorry":
        if(!v.upset[i]||!context||context.kind!=="person"||context.id!==i)return;
        delete v.upset[i];commit();
        return menu(ui.names[i]+"原谅你了",hint("「知道错了就好。去空地玩，离人和柴火远一点。」")+make("sky","去村口","red")+make("close","我记住了"));
      case "bankSide":case "cart":
        riding=false;cmd("river");
        if(village){village.cart.position.set(10,.32,-46);village.cart.rotation.y=Math.PI/2;}
        if(w)Object.assign(w.pos,{x:action==="cart"?7.7:2,z:-46,yaw:-Math.PI/2,pitch:-.32});
        return;
      case "ride":
        if(!w||!w.onIce(w.pos.x,w.pos.z))return;
        riding=!riding;w.brake();w.pos.pitch=-.35;
        return toast(riding?"小虎：出发啦，慢点推！":"冰车停好了，小虎和小狗下车啦");
      case "intro":
        return menu("跟小虎逛村子",hint("① 左下摇杆走路，划动空白处转头。")+
          hint("② 寻找金色标记，点它就能到活动旁边。")+
          hint("③ 点下方红色按钮互动。年味手册里还能接任务、找小虎、去守岁。")+
          button("spot:1","第一站 · 去玩铁锅","red")+button("skip","我先自己逛","mini"));
      case "skip":firstStep=false;v.tutorial=true;commit();return close();
      case "knock":if(near===1){close();interact(1);}return;
      case "potSetup":return potSetup();

      case "launchPot":{
        if(!village||busy())return;
        const combo=batch();
        if(!combo.length||combo.length!==v.potItems.length)return potSetup();
        const choice=potRun(combo,available(9)&&!v.skipRelay?Math.min(50,quantity(9)):0);
        visit(1);item=-1;
        for(const id of combo)use(id,true);
        pot={start:t,choice};village.cover(t,choice);v.tutorial=true;
        touch=dragAim=null;tap=false;aimX=aimY=.5;muzzle=null;pad.hidden=false;$("game").classList.add("potActive");
        reticle.hidden=!choice.relay;reticle.style.left=reticle.style.top="50%";reticle.className="";
        fireKey.hidden=!choice.relay;fireKey.disabled=true;fireKey.textContent="待发";
        $("potReadout").textContent=choice.relay?"拖动瞄准 · 按住右下角发射":combo.map(id=>fireNames[id]).join(" + ");commit();return;
      }
      case "cover":{
        const choice=potChoices.find(c=>c.id===(arg==null?0:i));
        if(!village||near!==1||busy())return;
        if(!choice)return toast("铁锅盖不住，换个小鞭炮吧");
        if(!use(choice.id))return potMenu();
        visit(1);pot={start:t,choice};village.cover(t,choice);v.tutorial=true;commit();return;
      }
      case "home":riding=false;firstStep=false;canAt=null;task=-1;match=null;item=-1;showUntil=0;return main();
      case "spots":return menu("村里寻宝",hint("点卡片前往。到村口先翻雪堆，再滚雪球、装扮雪人。")+
        '<div class="nyList">'+outingSpots.map(([name],j)=>button("spot:"+j,(v.found.includes(j)?"✓ ":"")+(j===6?"雪堆 · 堆雪人":name)+"<small>"+(j===6?snowLabel():outingSpots[j][3])+" ›</small>","nyTile")).join("")+"</div>"+
        hint("易拉罐最远 "+v.record+" 米"));
      case "spot":v.tutorial=true;save();canAt=null;task=-1;match=null;return visit(i);
      case "touch":
        if(match)return compete();
        if(task>=0)return ui&&ui.route(task).far?arrive(task):work();
        if(item===3&&v.bites){v.bites--;itemAt=t;fx.play("crack",.1,.04);if(!v.bites)item=-1;return commit();}
        if(near===6&&v.dug===s.day)return sculptSnow();
        if(near===1)return potMenu();
        if(near===2){
          if(canAt===null){canAt=t;return;}
          interact(near);canAt=null;return;
        }
        if(near>=0)return interact(near);
        return;
      case "tidy":{
        const b=w?.fair?.stalls[i];
        if(!b?.mess||i===2&&!b.mess.billed)return;
        const p=w.fair.local(w.pos);
        if(Math.hypot(p.x-b.x,p.z-b.mess.z)>3.1)return;
        const loss=invoice(billRows(b,b.mess.lost)),saved=b.drops.length-b.mess.destroyed;
        w.fair.tidy(b);fx.cue("coin",.09);
        if(i!==2)return toast("捡回 "+saved+" 件不收费"+(loss?"，损毁照价赔 "+fmt(loss):"，没炸坏东西！"));
        return toast(b.name+"：谢谢你！去集尾空地放吧。");
      }
      case "opening":return open("开市大吉",hint("集尾两盏红灯笼之间有一块红福垫。让摔炮落在垫上，或把二踢脚、一千响摆上去再点火。")+
        hint("每天头一回放响，摊主送一盒仙女棒和一串糖葫芦。")+
        make("bag","挑鞭炮","red")+make("close","继续逛"));
      case "pantry":{
        let list="";
        for(const key of Object.keys(v.pantry)){
          const goods=fairGoods[Math.floor(key/10)]?.[2][key%10];
          if(goods)list+=hint(goods[0]+" × "+v.pantry[key]);
        }
        return open("家里的年货",(list||hint("菜和腊味可以从年货篮送到家里，春联和福字可以贴到院门上。"))+make("close","回到小院"));
      }
      case "basket":return basket();
      case "trade":return marketAction(i,true);
      case "takeGood":return marketAction(i,false);
      case "booth":
        if(!w?.fair?.inside(w.pos.x,w.pos.z))return;
        if(fairGoods[i-4])return counter(i-4);
        if([0,1,3].includes(i))return shop(i);return;
      case "goods":return shop();
      case "buy":
        if(s.money<prices[i])return toast("压岁钱不够，先去帮忙领红包吧");
        if((i===4||i===5)&&v.loot[i])return toast("已经买过了，可以反复使用");
        pay(-prices[i]);s.spent=round(s.spent+prices[i]);v.spent=round(v.spent+prices[i]);v.loot[i]++;
        commit();return shop(w?.fair?.inside(w.pos.x,w.pos.z)?booth:-1);
      case "use":return useGood(i);
      case "jobs":return jobs();
      case "job":
        item=-1;
        if(v.pending!=null)return v.greeting==null?reward(v.pending):envelope(v.pending);
        if(v.jobs[i]===s.day)return toast("今天已经领过了，明天再来吧");
        if(!w)return;
        const npc=[2,5,3][i];
        if(v.upset[npc]){close();return handle("find",npc);}
        task=i;progress=v.steps[i];match=null;canAt=null;firstStep=false;arrive(i);

        if(w&&i===2)Object.assign(w.pos,{x:.35,z:-11.8,yaw:-.37,pitch:-.23});
        return;
      case "bless":
        if(v.pending==null)return;
        v.greeting=i;v.hello=i;commit();return envelope(v.pending);
      case "claim":{
        if(v.pending!==i||v.jobs[i]===s.day||v.greeting==null)return;
        const amount=prizes[i];
        pay(amount);record(amount);s.earned=round(s.earned+amount);v.jobs[i]=s.day;
        v.pending=null;v.greeting=null;commit();fx.play("",.36,.08,550,1150);
        return menu("任务报酬 +"+amount+" 元",hint(["好孩子，过年好！","福气来啦，祝你快快长大！"][v.hello||0])+
          make("chatHost:"+["刘奶奶","孙爷爷","二婶"][i],"留下聊聊 · 涨好感")+hint("小虎：走，去老周那儿买炮！")+make("stall","去鞭炮摊","red")+make("close","我再逛逛","mini")+hint("妈妈：「压岁钱先给妈妈保管？」")+button("bank","看看怎么保管")+button("jobs","再看赚钱任务"));
      }
      case "bank":return bank();
      case "receipt":if(v.lastDamage)return open("大集赔偿明细",receiptText(v.lastDamage)+make("close","知道了","red"));return;
      case "hide":case "mom":{
        if(s.money<=0)return toast("兜里没有零钱啦");
        const n=action==="hide"?Math.min(s.money,10):Math.ceil(s.money*5)/10;
        const k=action==="hide"?"hidden":"mom";
        pay(-n);v[k]=round(v[k]+n);if(k==="hidden")v.saved=true;
        if(k==="mom")tip("mom","妈妈替你保管的钱，可以点「向妈妈取回」");
        commit();return bank();
      }
      case "take":case "back":{
        const k=action==="take"?"hidden":"mom";
        pay(v[k]);v[k]=0;commit();return bank();
      }
      case "friend":return friends();
      case "share":{
        const k=v.loot.slice(0,4).findIndex(x=>x>0);
        if(k<0||!v.friend)return;
        v.loot[k]--;commit();close();return toast("小虎：谢谢你的"+goods[k]+"！走，我带你去找宝贝。");
      }
      case "join":returnAt=0;v.friend=!v.friend;lastHint=t;commit();close();return toast(v.friend?"小虎：走呀，我跟着你！":"小虎回村口了");
      case "tip":if(v.friend)return visit(6);return;
      case "duo":case "spark":case "heart":
        if(!v.friend||action==="heart"&&!v.duet)return;
        close();if(action==="spark")unlock();else showUntil=t+5;
        duet=action==="spark"?1:action==="duo"?2:3;
        if(w)w.pos.pitch=.12;return;
      case "match":
        if(!v.friend)return;
        visit(2);match={type:i,round:0,me:0,other:0,at:t};task=-1;return toast("看准金色区域，点按钮出手！");
      case "time":return menu("一起守岁",hint(phase()+" · 倒数十声，新年到。准备好鸿运满天，就能写下自己的祝福。")+
        button("eve","去村口倒计时","red")+button("later","等到傍晚")+button("dawn","睡到明早")+button("wish","预约文字烟花 · 鸿运满天"));
      case "wish":return wish();
      case "eve":case "later":case "dawn":{
        const goal=action==="eve"?409:action==="later"?222:600;
        if(goal<=clock)return toast("今天已经过了这个时辰，睡一晚再来吧");
        if(w)Object.assign(w.pos,{x:0,z:-23.4,yaw:0,pitch:.34});
        close();advance(goal-clock);commit();return;
      }
      case "goals":return menu("隐藏成就",goals().map(([n,a,b])=>'<div class="nyRow"><b>'+n+'</b><span>'+(a>=b?"已达成":a+" / "+b)+'</span></div>').join("")+
        hint("买齐十二种鞭炮，藏钱，听五位大人批评，互动并在雪人处放炮，鞭炮摊累计消费 500 元，写字放烟花，找齐八处年俗。"));
      case "card":return card();
      case "cancel":canAt=null;task=-1;match=null;item=-1;showUntil=0;return;
    }
  }
  function reward(i){
    menu("领取任务报酬",hint(errands[i]+" · 已完成，选一句吉祥话，再点红包上的「拆」")+button("bless:0","祝您身体健康，万事如意！")+button("bless:1","福星高照，岁岁平安！"));
  }
  function work(){
    if(w){
      const [x,z]=[[-1.63,-.4],[-5.7,-13],[2,-16]][task];
      if(Math.hypot(w.pos.x-x,w.pos.z-z)>(task===1?5:3.3))
        return toast(task===2?"沿街往鞭炮摊走，找戴红领巾的小鸡":"走回任务地点再帮忙吧");
    }
    progress++;v.steps[task]=progress;fx.play("crack",.12,.042);
    if(task===0)effect(0,-1.6,-.4,"#ffffff");
    if(progress<[3,3,1][task])return save();
    v.steps[task]=0;if(task===2)v.scattered=false;
    v.pending=task;task=-1;commit();reward(v.pending);
  }
  const gauge=()=>Math.sin((t-match.at)*3.6+1.25);
  function compete(){
    if(match.end||match.round&&t-match.at<.32)return;
    const limit=match.type?30:10,score=round((1-Math.abs(gauge())*.84)*limit),other=round((.4+Math.random()*.5)*limit);
    match.me=round(match.me+score);match.other=round(match.other+other);match.round++;
    match.at=t;match.score=score;match.rival=other;
    if(match.type){
      fx.festival(false,.32,.62-.015*score);
      fx.festival(false,.68,.62-.015*other);
    }
    toast("你 "+score+(match.type?" 米":" 分")+"　小虎 "+other+(match.type?" 米":" 分"));
    if(match.round===3)match.end=t+1.25;
  }
  let duet=0,lastPhase="",lastHint=-60;
  const cries=[
    "糖葫芦全滚了！帮我捡回来！","竹蜻蜓都飞走啦！快接住！","整摊花炮着了！我得去找你妈！",
    "福袋滚了一地！快捡起来！","苹果梨都滚远了，站住！","一地花生红枣！你给我站住！",
    "春联都吹跑了！帮我压住纸！","包子掉雪里了，快来帮忙！","萝卜滚了一地，搭把手！","我的腊肠！别跑！"
  ];
  const chores=["捡山楂","收竹蜻蜓","扫炮纸","捡福袋","捡水果","收干果","拾春联","收拾蒸笼","捡萝卜","收腊肠"];
  // The eleven three-pack display rows share prices with the village shop.
  const stockCounts=[6,5,4,4,3,3,2,2,1,1,1,1];
  const fireStock=[].concat(...stockCounts.map((qty,i)=>Array(qty).fill(i)));
  const fullPrice=fireStock.reduce((sum,i)=>sum+firePrices[i],0);
  function billRows(b,counts){
    return [].concat(...counts.map((count,i)=>{
      if(!count)return [];
      const [name,unit]=b.id===2?[fireNames[i],firePrices[i]]:b.stock?.[i]||[goods[i],prices[i]];
      return [{name,count,unit}];
    })).filter(Boolean);
  }
  function invoice(rows){
    return rows.reduce((sum,r)=>sum+r.unit*r.count,0);
  }
  function chargeDamage(name,rows){
    const total=invoice(rows),paid=Math.min(total,Math.max(0,Math.floor(s.money)));
    pay(-paid);s.fine=round(s.fine+paid);v.marketPaid=(v.marketPaid||0)+paid;
    v.marketMomPaid=(v.marketMomPaid||0)+total-paid;
    const receipt={name,rows,total,paid};
    v.lastDamage=receipt;
    return receipt;
  }
  function settleMarket(){
    if(!v.marketClaim)return;
    v.marketReceipt=chargeDamage("老周花炮",v.marketClaim);
    delete v.marketClaim;v.trouble++;add("scolds","老周");commit();
  }
  function receiptText(bill){
    return hint(bill.name+" · 损毁合计 "+fmt(bill.total))+
      hint("随身扣款 "+fmt(bill.paid)+" · 妈妈付清 "+fmt(bill.total-bill.paid))+
      bill.rows.map(r=>'<div class="nyRow"><span>'+r.name+"　"+r.count+" × "+fmt(r.unit)+"</span><b>"+fmt(r.unit*r.count)+"</b></div>").join("");
  }
  let lossUntil=0;
  function marketEvent(b,kind,i){
    if(kind==="bill")return settleMarket();
    if(kind==="swish"||kind==="caught"){
      if(!$("veil").hidden)return;
      const p=b.owner.g.position,eye=w.fair.local(w.pos);
      const lateral=(p.x-eye.x)*Math.cos(eye.yaw)-(p.z-eye.z)*Math.sin(eye.yaw);
      const side=lateral>.15?1:-1;
      if(kind==="swish")return fx.play("cloth",.165,.19,0,0,.6*side);
      if(w.fall(t))return;
      const shake=w.swat(t,side);
      if(b.id!==2&&v.lastDamage?.name===b.name&&b.mess.destroyed)lossUntil=t+5;
      fx.play("crack",.078,.44,0,0,.42*side);
      fx.play("cloth",.18,.33,0,0,.3*side);
      fx.play("thud",.14,.22,158,49,.24*side);
      const edge=$("vignette");
      edge.animate?.([{boxShadow:"inset "+(-side*52)+"px 0 92px 20px #a43d1ad9"},
        {boxShadow:"inset 0 0 65px 5px #57270d70",offset:.33},
        {boxShadow:"inset 0 0 0 transparent"}],365);
      if(shake)for(const id of ["gear","hands"])$(id).animate?.([
        {transform:"translate("+side*18+"px,34px) rotate("+side*5+"deg)"},
        {transform:"translate("+(-side*6)+"px,-6px)",offset:.36},
        {transform:"none"}],350);
      NewYearHost.vibrate();
      if(b.id===5){
        toast("哎哟！摊主拍了你一下：「下回别在摊边放炮！」");

      }else toast("哎哟！"+b.name+"摊主拍了你一下：「快回来帮忙！」");
      trouble(b.name+"摊主");
    }
    if(kind==="rocket"&&w.fair.crowd.visible){
      const j=10-Math.floor(i/3),k=i%3;
      const p=w.fair.point(-2.83-(k-1)*.19,b.z+(j-5)*.34);
      fx.marketRocket([p.x,1.25+.11*((j+k)%3),p.z],i);
    }
  }
  function tick(now,dt){
    t=now;clock=s.clockT%600;
    const field=$("veil").hidden;
    if(w?.fair?.incidents)w.fair.incidents(t,dt,w.fair.local(w.pos),marketEvent);
    // A reload can remove the transient market meshes, but not the outstanding claim.
    if(v.marketClaim&&!w?.fair?.stalls[2]?.mess)settleMarket();
    const down=w?.fall(t);
    if((down||!field)&&lossUntil>t)lossUntil+=dt;
    $("lossNote").hidden=!field||!!down||t>=lossUntil;
    if(v.marketReceipt&&!down&&field&&!busy()&&task<0&&!match&&!pot){
      const bill=v.marketReceipt;
      delete v.marketReceipt;save();
      open("老周找到了妈妈",hint("老周：「整摊 33 件花炮都烧了，得照价赔。」")+
        receiptText(bill)+(bill.total>bill.paid?hint("妈妈：「剩下的我已经付清了，下回可别再闯祸了。」"):"")+
        make("close","知道了，下次去空地放","red"));
    }
    if(skyline)skyline(t,clock,!field);
    if(pot)potTick();
    if(riding&&!w.onIce(w.pos.x,w.pos.z))riding=false;
    if(village){
      w.meal(clock>=80&&clock<130);
      v.today=s.day;village.frame(t,dt,v,clock,task,progress,riding);
      village.rescue.frame(t,s.wood&&w.woodpiles[s.lastPile||0]);
    }
    const phaseName=phase();
    if(phaseName!==lastPhase){
      if(lastPhase&&field&&!busy()&&task<0&&!riding){
        const msg={"中午":"炊烟起来啦，妈妈喊你回家吃饺子","下午":"小虎：走，去河边滑冰！","黄昏":"家家户户点灯了，去村口看烟花吧","除夕夜":"远处响起了鞭炮声","天快亮了":"天快亮了，回家看看今天的收获吧"}[phaseName];
        if(msg)toast(msg);
      }
      lastPhase=phaseName;
      if(clock>=420&&clock<440&&v.celebrated!==Math.floor(s.clockT/600)){
        v.celebrated=Math.floor(s.clockT/600);commit();
      }
    }
    const countdown=clock>=410&&clock<420,midnight=clock>=420&&clock<432;
    const banner=$("nyClock");
    banner.hidden=!field||!(countdown||midnight);
    if(!banner.hidden)banner.textContent=countdown?"除夕 · "+Math.ceil(420-clock):"新年快乐 · 岁岁平安";
    if(!field){$("game").classList.remove("guided");guide.hidden=pin.hidden=art.hidden=true;return;}
    art.hidden=false;
    if(returnAt&&t>returnAt){returnAt=0;v.friend=true;commit();toast("小虎：嘿嘿，没事了吧？咱们接着玩！");}
    if(!busy()&&ui&&t>4&&task<0&&!riding&&!match){
      if(!s.money&&s.stamps[6]&&!v.tips.includes("money"))tip("money","压岁钱花光了？找长辈拜年或帮忙吧");
      else if(clock>390&&clock<410)tip("eve","快到零点啦，留一份烟花给新年吧");
      else if(w.onIce(w.pos.x,w.pos.z))tip("ice","松开摇杆还能滑一段，反方向推能减速");
      else if(context&&context.kind==="person")tip("meet","点上方提示接任务，随时能回来继续");
      else if(context&&context.kind==="dog")tip("dog","小狗怕响，离它远一点再玩");
      else if(context&&context.kind==="door"&&context.id.kind==="cafe")tip("cafe","玩得太久，妈妈会来找你！");
    }
    if(v.friend&&!busy()&&task<0&&!riding&&t-lastHint>48){lastHint=t;toast(s.money===0?"小虎：去找长辈拜年吧！":"小虎：去"+outingSpots[(v.found.length+3)%8][0]+"那儿看看吧！");}
    near=-1;
    if(w){
      const p=w.pos;
      let best=3.25;
      outingSpots.forEach(([,x,z],j)=>{
        const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
        if(d<best&&(-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))>.58*d){near=j;best=d;}
      });
    }
    if(match&&match.end&&t>=match.end){
      const m=match;match=null;
      menu(m.me===m.other?"打成平手":m.me>m.other?"你赢啦！":"小虎赢啦！",hint("三局合计 · 你 "+m.me+"　小虎 "+m.other)+button("match:"+m.type,"再来一局"));return;
    }
    if(focus!==near)focus=-1;
    context=ui&&!busy()&&!pot&&!match&&task<0&&!riding&&item<0&&canAt===null?ui.choose(near,focus):null;
    if(context)near=context.kind==="spot"?context.id:-1;
    if(facingFair()||w?.fair?.inside(w.pos.x,w.pos.z)){context=null;near=-1;}
    if(context&&context.kind==="person"){
      const n=w.village.people[context.id];
      n.faceUntil=t+.4;n.talkUntil=t+.45;
    }
    if(near!==2)canAt=null;
    const watching=w&&clock>=432&&clock<465&&Math.hypot(w.pos.x,w.pos.z+23.4)<3&&
      Math.cos(w.pos.yaw)>.85&&w.pos.pitch>.14&&task<0&&!match;
    guideFrame(countdown||midnight||watching);
    $("game").classList.toggle("onSled",riding);
    $("game").classList.toggle("guided",!guide.hidden&&(!!context||task>=0||riding||!!match));
    $("game").classList.toggle("nearActivity",!pin.hidden||!!pot||(near>0&&t<noteAt));
    const touch=$("nyTouch"),job=canAt!==null||task>=0||!!match||item===3&&v.bites;
    $("nyCancel").hidden=!job||busy();
    touch.hidden=riding||!!pot||busy()||(!job&&near<0)||!!(match&&match.end);
    if(!touch.hidden)touch.textContent=canAt!==null?"现在踢！":match?(match.type?"升空":"扔雪球")+" · "+(match.round+1)+"/3":
      task>=0?(ui&&ui.route(task).far?"带我过去":jobAction()):item===3&&v.bites?"吃一颗 · "+v.bites:near===6?snowLabel():outingSpots[near][3];
    // Keep the foreground layer exclusively for player-triggered duets.
    if((duet===2||duet===3)&&t<showUntil&&t-burstAt>.82){
      burstAt=t;
      if(duet===2){
        fx.festival(false,.28,.29);
        fx.festival(false,.72,.22);
      }else fx.festival(duet===3,Math.random()*.56+.22,.18+Math.random()*.24);
    }
    paint();
  }
  function gripPoint(){
    const age=Math.min(3,t-itemAt);
    const u=Math.min(innerWidth/390,innerHeight/720);
    const x=innerWidth*.56,y=innerHeight*.68-(Math.sin(age*1.03)*68+(item===2?51:0))*u;
    return [x,y];
  }
  function drawGrip(gear){
    if(pot?.choice.relay&&pot.fired&&!pot.choice.landed){
      const u=Math.min(innerWidth/390,innerHeight/720),x=innerWidth*(.62+.18*aimX),y=innerHeight*.78;
      gear.hand(x,y,false,u,0,9);gear.item(9,x,y,u,0);muzzle=gear.muzzle;return;
    }
    if(pot||item<10&&![0,2,3].includes(item))return;
    const [x,y]=gripPoint(),u=Math.min(innerWidth/390,innerHeight/720);
    const dry=item>=20&&item<23;
    const offset=item===2?193:item<10?68:dry?48:item===11?44:item===12?66:54;
    gear.snack(item,x,y,u,v.bites,t);
    gear.hand(x+(dry?20:15)*u,y+offset*u,false,u,0,item===2||item>=10&&!dry?7:1);
  }
  function paint(){
    const W=innerWidth,H=innerHeight;
    const age=t-itemAt;
    if(item>=0&&item!==3&&age>3.2)item=-1;
    if(!pot&&canAt===null&&!fxList.length&&item<0&&task<0&&!match&&!(duet===1&&t<showUntil)){
      if(activeFrame)c.clearRect(0,0,W,H);
      activeFrame=false;return;
    }
    if(art.width!==W||art.height!==H){art.width=W;art.height=H;}
    c.clearRect(0,0,W,H);activeFrame=true;
    function oval(x,y,a,b,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,6.29);c.fill();}
    function line(x,y,a,b,width,color){c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
    fxList=fxList.filter(p=>{
      const a=t-p.born;
      if(a>1.65)return false;
      const q=w.projectPoint(p.x+p.dx*a,p.y+Math.max(.04,.35+p.vy*a-3*a*a),p.z+p.dz*a);
      c.globalAlpha=Math.min(1,(1.65-a)*2);
      if(q.visible){
        const x=q.x*W,y=q.y*H;
        if(p.kind===4){
          c.save();c.translate(x,y);c.rotate(p.angle+a*8);
          oval(0,0,2,8,p.color);line(0,-6,0,9,1,"#fff5de");c.restore();
        }else if(p.kind===6&&v.dug===s.day&&p.angle<5){
          const r=3+Math.abs(Math.cos(a*11))*6;
          oval(x,y,r,9,"#b7741f");oval(x,y-1,r*.85,7,"#ffda68");
        }else if(p.kind===5)line(x,y,x+1,y+6,2,p.color);
        else oval(x,y,4,2,p.color);
      }
      if(p.kind===3)oval(W*(.5+.49*Math.sin(p.angle)),H*(a*.68+.13*Math.cos(p.angle)),17,13,"#fff9");
      c.globalAlpha=1;return true;
    });
    if(duet===1&&t<showUntil){
      for(const side of [-1,1]){
        const x=W*(.5+.19*side)+Math.cos(t*4)*27,y=H*.42+Math.sin(t*4)*32;
        line(W*(.5+.4*side),H*.85,x,y,3,"#7c5543");
        fx.duetTip(x,y);
      }
    }
    if(task===1&&!w){
      c.textAlign="center";c.font="bold 18px serif";
      for(let j=0;j<2;j++){
        const x=W*(j?.21:.79);
        c.fillStyle=progress>j?"#b71e14":"#ffedc944";c.fillRect(x-16,H*.34,32,215);
        c.fillStyle="#ffe189";if(progress>j)Array.from(j?"福到人间万事兴":"春回大地千家暖").forEach((ch,k)=>c.fillText(ch,x,H*.34+28+k*28));
      }
    }
    if(pot&&!pot.fired&&t-pot.start>1.29){
      const age=t-pot.start-1.29;
      for(let j=0;j<24;j++){
        const f=(age*1.54+j*.117)%1;
        const q=w.projectPoint(-2.2+(j%2?1:-1)*(.4+f*.23),.06+f*.36,2.6+.13*Math.sin(j));
        if(q.visible)oval(q.x*W,q.y*H,6+14*f,5+9*f,"rgba(224,219,208,"+(.22*(1-f))+")");
      }
    }
    if(match||canAt!==null){
      const y=H*.39;
      line(W*.19,y,W*.81,y,15,"#331c2ad9");line(W*.445,y,W*.555,y,15,"#ffbb36");
      oval(W*(.5+.31*(match?gauge():Math.sin((t-canAt)*3.4+1))),y,7,12,"#fff");
      if(!match)return;
      const f=(t-match.at)/.86;
      if(match.round&&f<1&&!match.type)for(const side of [-1,1]){
        const err=(10-(side<0?match.score:match.rival))*.021;
        oval(W*(.5+side*(.28*(1-f)+err*f)),H*(.7-.23*f-.19*Math.sin(f*Math.PI)),15-10*f,15-10*f,"#fff");
      }
    }
    if(item<0)return;
    const [x,y]=gripPoint(),u=Math.min(W/390,H/720);
    if(item===0){
      for(let j=0;j<6;j++)oval(x+(-20+j*9)*u,y-(85+(age*54+j*6)%53)*u,4*u,7*u,"#fff3");
    }
    if(item===1){
      const r=8+Math.min(1,age*.5)*88;
      if(age<2.4){oval(x,y,r,r,"#ff96c4b3");oval(x-r*.34,y-r*.34,r*.22,r*.13,"#fff9");}
      else for(let j=0;j<16;j++)oval(x+Math.cos(j*7)*age*47,y+Math.sin(j*7)*age*47,5,6,"#ff86ae");
    }
    if(item===2){
      for(let j=0;j<18;j++)oval(x+Math.sin(j*9)*9*u,y+(37-(age*85+j*17)%97)*u,1.6*u,1.6*u,"#fff9");
    }
    if(item===4){
      c.save();c.translate(x+Math.sin(age*3)*51,H*.8-age*H*.27);c.scale(1-age*.16,1-age*.16);
      line(0,0,0,77,5,"#ffe09d");c.rotate(age*28);line(-72,0,72,0,11,"#e95520");oval(0,0,8,8,"#ffe888");c.restore();
    }
  }
  return {remaining,rescue(p){if(village)village.rescue.begin(t,p);},rescuing:()=>village&&village.rescue.active(),talk(){
      if(!context||context.kind!=="person"||task>=0)return false;
      const [line,key]=ui.describe(context);
      open(ui.names[context.id],hint(line.split("\n")[0])+button(key,line.split("\n")[1]||"好，我知道了","red")+make("close","再逛逛"));
      return true;
    },angry(name){return ui&&v.upset[ui.names.indexOf(name)]>=2;},
    marketBlast([x,y,z],force,item){
      const fair=w?.fair;
      if(!fair?.bang||!fair.inside(x,z)||y>2.4)return;
      const p=fair.local({x,z,yaw:0});
      const b=fair.bang(p,y,force,t);
      if(b){
        const m=b.mess;
        if(b.id===2){lossUntil=0;v.marketClaim=billRows(b,stockCounts);commit();}
        const delta=m.lost.map((n,i)=>n-(m.charged[i]||0));
        const rows=billRows(b,delta);
        if(rows.length){
          const bill=chargeDamage(b.name,rows);m.charged=m.lost.slice();
          commit();
          lossUntil=t+5;
          $("lossNote").textContent=b.name+" · "+rows.map(r=>r.name+"×"+r.count).join("、")+
            "\n已扣 "+fmt(bill.paid)+(bill.total>bill.paid?" · 妈妈付清 "+fmt(bill.total-bill.paid):"")+"　明细 ›";
        }else if(!fair.inside(w.pos.x,w.pos.z))toast(b.name+"："+cries[b.id]);
        if(b.id===7)fx.cue("crack",.2);
      }
      if(v.openedDay!==s.day&&y<.7&&Math.abs(p.x)<1.31&&Math.abs(p.z-fair.padZ)<1.31&&
        [0,5,6].includes(item)){
        v.openedDay=s.day;s.bag[1]++;v.loot[3]++;
        effect("paper",x,z,"#ffb631",30);fx.cue("coin",.29);commit();
        toast("开市大吉！收到仙女棒一盒、糖葫芦一串");
      }
    },
    inPot:()=>!!pot,potPitch,handle,tick,drawGrip,purchase,record,fire,trouble,hideHands:()=>riding||!!pot||canAt!==null||item>=0&&item<5||item>=10||!!match||task>=0||duet===1&&t<showUntil,
    dawn(){v.sculpt=0;if(w)w.newSnow();task=-1;v.steps=[0,0,0];v.upset={};v.scattered=false;v.morning=true;v.pending=null;v.greeting=null;},snow(){interact(0,true);},
    shot(index){
      v.lit++;
      const n=w?.village.people[index];
      if(!n){save();return;}
      n.reactUntil=t+2.4;n.talkUntil=t+2;n.faceUntil=t+2;
      // Keep the reaction alive during a burst without stacking reprimands.
      if(t<(n.shotUntil||0)){n.shotUntil=t+2.4;save();return;}
      n.shotUntil=t+2.4;
      n.backAt=t;n.away=Math.atan2(n.x-w.pos.x,n.z-w.pos.z);
      if(n===w.village.kid)village.flee(t);
      else{
        v.upset[index]=(v.upset[index]||0)+1;
        trouble(n.name);
      }
      save();
      return n.name+"：「哎哟！别朝人放，去空地玩！」";
    }};
}

// Neighbouring courtyards. No screen-space launches, camera kick or local flash.
function skylineShow(w,fx){
  const T=THREE,capacity=4800,geometry=new T.BufferGeometry();
  const xyz=new T.BufferAttribute(new Float32Array(3*capacity),3);
  const light=new T.BufferAttribute(new Float32Array(4*capacity),4);
  geometry.setAttribute("position",xyz);
  geometry.setAttribute("radiance",light);
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,
    uniforms:{scale:{value:1}},
    vertexShader:`attribute vec4 radiance;uniform float scale;varying vec3 rgb;
    void main(){
      vec4 eye=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*eye;
      gl_PointSize=clamp(radiance.w*scale/max(1.,-eye.z),1.4,108.);
      rgb=radiance.rgb;
    }`,
    fragmentShader:`varying vec3 rgb;
    void main(){
      vec2 p=gl_PointCoord-.5;
      float r=dot(p,p);
      gl_FragColor=vec4(rgb,(exp(-38.*r)+.16*exp(-12.*r))*(1.-smoothstep(.16,.25,r)));
    }`
  });
  const sky=new T.Points(geometry,material);
  sky.name="festivalSky";
  sky.frustumCulled=false;sky.renderOrder=-2;sky.visible=false;
  w.village.scene.add(sky);
  const palette=[[1,.45,.095],[1,.12,.09],[1,.77,.32],[.32,.84,1],[1,.27,.53],[.26,1,.63]];
  const shells=[],echoes=[],random=Math.random;
  let count=0,next=0,phase=-1,crackle=0,brightness=1;
  function dot(x,y,z,color,power,size){
    if(count>=capacity||power<=0)return;
    xyz.setXYZ(count,x,y,z);
    const f=power*brightness;
    light.setXYZW(count++,color[0]*f,color[1]*f,color[2]*f,size);
  }
  function launch(t,angle,range,height,kind,delay){
    // Freeze each launch in world coordinates, even if the player turns away.
    const p=w.pos,x=p.x-Math.sin(angle)*range,z=p.z-Math.cos(angle)*range;
    shellAt(t+delay,x,z,height,kind,range);
  }
  function shellAt(born,x,z,height,kind,range,festival){
    const rise=festival?.92:1.04+random()*.61;
    const stars=[],n=kind===2?42:56;
    for(let j=0;j<n;j++){
      const a=j*2.39996,dy=1-2*(j+.5)/n,r=Math.sqrt(1-dy*dy);
      stars.push([r*Math.cos(a),dy,r*Math.sin(a),.78+random()*.22,.75+random()*.42]);
    }
    shells.push({x,z,top:height,kind,stars,rise,born,festival,
      drift:festival?-x*.65:random()*3-1.5,radius:festival?festival.radius:3.6+random()*3.2,
      color:festival?palette[festival.color]:palette[Math.floor(random()*palette.length)]});
    if(born+rise+range/343>=festivalNow)echoes.push([born+rise+range/343,range,x,z]);
  }
  // Fixed launch site beyond the arch. Times are relative to midnight.
  // Fan volleys alternate with high peonies. Leave the centre dark for the finale.
  const program=[];
  for(let j=0;j<24;j++){
    const at=j*1.49,side=j%2?1:-1;
    const span=3.3+.9*Math.sin(j*1.7);
    for(const sign of [-1,1]){
      program.push([at+(sign===side?0:.18),sign*span,8+1.42*Math.cos(j),
        j%3,(j+(sign>0?2:0))%6,2.55]);
    }
    program.push([at+.63,side*.7,12+1.5*Math.sin(j),j%4===1?2:0,j%2?2:1,4.05]);
    if(j%4===3||j>=20)for(const sign of [-1,1])
      program.push([at+.94,sign*5.45,6.4,1,2,1.82]);
  }
  for(const sign of [-1,1]){
    program.push([36,sign*3.6,10,2,2,3.6],[37,sign*5.1,6.1,0,1,2.15],
      [40,sign*5.3,5.2,2,2,1.95],[41.7,sign*4.6,5.6,0,1,1.74]);
  }
  // Local brush coordinates baked by scripts/sky_letters.py.
  const brushSparks=[
    "QwNNBlMHRQxMDFQNXBC3DsARRhRLFVMWXRRoGXEYdhmvFrgWwhjGFzIiOyFCIE4hVSBeIGkgbx56IaUhrR24H8Eexh4wJjsmQyVqJnEndymXLJ4ppiixJ7glZzNuMXkvjTOTMJ0xpC80Ozg7QTxhO2U4cDh2OYQ7iTqVNztDQUJYRl9CZUFtQXxBg0CORpJGu0c9SkFJT01WTl9KZUtvTnpPgk2MS5VLs0y3S8FLyE/UT9xP41AyWDtXRFVOVlNVYFdoVHFWeVSCVYxUk1SbVadXsVW4VsBWyVXUU91U5lcMYBheIGAoYDBdOV9CXE1cVF1dW4pfk12dXqVdsV+4X8Jgyl3UXttd5F0FaQxnF2YfZylkMGROZlVmWmeKaJNpnGemZLFnume/aMZnBmwNbxRuTXJVcl1yaXJvcXhyjHKVb5pwsnG2cL9wxm4xfDt6QnlKeFR7Xnhod294eniGe4l6lXqaeLF6tnvBecZ5J4IygDyAQX9Ng1WDW4GGgYuAk4OyhLmBwoLGgyqIL4hOi1SLXIxljXCPhYmMipOJsYu3jMCKIpUmlkuUVpNdk2eUcZJ4lYSSjZSRlbGVtpbBlh+eKJ9OnlWbX5xnnXCbd5yCnombsp24nb+dGKgfqCamTqVUpVulaaRyp3mmgqWIo7Gmt6TApRiwIK0or0WyTbBWr1utcLF3rX6ssbC4r7+vILYmtTy6QrhKula3arhxuHi0sbi2t7+3PMBBwEzDU8FhwGbBssC3wsC/RclNy1HIssq3zL/JstG40r3Tsty327LjtuM=",
    "RgVMAlMEQw9MDVYOWg89F0QWSxVTF2gZchl4F4QWixSUFJ4Woxg6IEUdTB5UHl0fZx1xIXcdhB2MH5MgnB2lHTIqOidBKEklYCdlJm8mdycrMjIyODJBL3MyezOAMSE9KDsxODc3cjt6OII6GUUeQihAPkJFQk1GckR4RIJBi0WSRhZJPkxDTkxMVlBcT2ZMbk53ToNOi0uWTppMPlVEVE1VVVZfVGVWcVV6VoJUi1WUVZtUPl5EXE5eXVxlW3Fee1+CYD5mQ2ZMZ3NmemWCZj5wQnFLcXNuenCDb4p0lXOcc6VzsHO6csJyy3LSc9pzMn09eUN5S3lVe2B7Zntxenl5hHmKeJR7nXemea15tnvCecl51HneeuR7DIYWhCCDKYQwgjqDQoJMhFSBXoFlgW+Be4ODgIuAlYCcf6d/r3+4f8F/y3/Tf9qA5IAEig2JFosfjCiKMoo6iEWISohwiniMgI0OlBWSIJBylXqVgpZwm3qcgJxwp3mlgqhxsHiugq9wtnm5gLdxwXjBgMFyynrKf8hy1HnSf9Jx2nndftpz4nfk",
    "fASABDIQew2BDogNKxgyFzkUehiBF4kXKyAyHToddyCDIIkfKiowKDkoeSeDKYsolCudKaQqriwqMjAyNy9hNGgycDB7MYIxijOUMJsvpzGvMLYzKzkyOjc7TD5TPV08aTpuOXo7gDqKO5U4nTqoO648tzkQRRVGKkIxQzhDQ0RLQ1dEXEFmQHNBekOEQ4hDmEWeRKZBrkQITQ1LFEsrTjJMO0pFTktMV0xzS3hNgkyHTZdMnk6lS65NBVcNVhVUHFUpVzJXN1ZNU1JTclR4VYJXl1ecVaVWrFUDXA5fFmAbXipeMl42YHJfe1+AX4xill2dYKZfr2C4YcJhymHUYgVnDWUWaBtoK2gwZzZpYGppam5oemeEaYxnlWibZadnrWi4ZsBpymjSZtpmBXIOcRdvKnEwbjZwRnNMcVZyYHBncHBveW+BcYxwlm+dbaZusHC2b8JvyW7UcdlxBXoNehR3KnoweUR6S3hTeF92aXpue3t3hHuJeimEL4JMf2uEcoR6gYGBiYKRhCuMMYxpjXCMeIqCiY2JlY0plTGUZ5RwkneWhZGLlJOTm5YpnC+bZpxwnnadjZuVnZ2epZ8opTKoYKdnpW6ljqSUpp2npqatqSmuMa9fsWeubayWsZuvpq+wrreyKbkzt1i3X7pltpi2nLmnt7G6t7i/uMi8J8EvwTbDUMJUwl/AoL+ow7C/t8HBw8jD0cMjzCfMMcs2yk7IVMmoyLDJuMjBysvI0szdyuPMItQn1C/TNtJF1ErUstK61MHUydPT09vT5NQj3CnbMNtF2bvZwNvI3NPb2tnk2CnmMOM=",
    "cAd5A4EEYBBoDnEPeQ2BDIoOTxlXGF4VaBZyFXkWgxaLFJEWOyJEIU4fViBgIGUdbxx3G4MbKSoyKTspRCZLJlQlKzIvMm80KjowO2o7cDl3PII9KUEwQzZCakNvQnlEg0KHRSpNMkw3S2lMb0x5TIJOh0wpVDJUNlZqVG9Xe1SBVYdWk1mdWahZrVi4V8JXy1gjXyheMV02XU1iU2JeYWheb193XoJfiVyTX51fpV+wXrdewV/MXtBdGWseaClmMWc5Z0RnTWhWZV1mZ2lvZ3pogGaJZpRknmSnZLFktmTCZMhkGHAecSlvMm86b0JtTGxpcHByd3GCchl5H3gody52aXdweHh7gnshf2qBb4J5g4GDIY0pjS+KaopvjHqMg4qcjaSOr4+4jxeWH5ImlTGVaZVwlXmTgpWgkaeSrZS6k8GTypXRl9qYBqAPnxebH50mni2eZ51wnHefg52wm7acwp3KnNWe3Z7lnwSlDaUVph6lJqRqpG6leqSCp7ijwKTJptOn26bjpgSvDrEXsB6vJ61osHGtea6BscStyq7Srtyv5awFtQ62GLVmuHG5ebeBuNO13LYiwCfBL8Q7xULES8RUxGDAacJvwXvBgr8pxzPJOcpDyUrMV8heymbLcMt6yn/MOtFF0kvVV9Re0mbTcNR600XZS9xV3V7caN5w23bZT+VU5FzkZeJu4Q==",
  ]; // end brushSparks
  const hot=[1,.91,.63],amber=[1,.39,.055],redStar=[1,.12,.025];
  const glyphs=brushSparks.map(encoded=>{
    const bytes=atob(encoded),stars=[];
    for(let i=0;i<bytes.length;i+=2){
      stars.push([(bytes.charCodeAt(i)-117)*.0145,(117-bytes.charCodeAt(i+1))*.0145,random(),random()]);
    }
    return stars;
  });
  function greeting(elapsed){
    if(elapsed<37.4)return;
    glyphs.forEach((stars,j)=>{
      const age=elapsed-38.44-j*.23,x=(j-1.5)*4.03,y=13.1+[0,.52,.48,-.08][j],z=-46;
      for(let k=0;k<24;k++){
        const f=1+age-k*.015;
        if(f>0&&f<1)dot(x*f,2+(y-2)*f,z,palette[2],1-k/24,k?.38:.85);
      }
      if(age<0)return;
      dot(x,y,z,hot,Math.exp(-age*8),9);
      // A broken outer spray overshoots the strokes and rains down.
      for(let i=0;i<42;i++){
        const a=i*2.4+j,reach=3.18+1.18*Math.sin(i*73);
        for(let k=0;k<4;k++){
          const time=age-k*.052;
          if(time<0||time>3.85)continue;
          const r=reach*(1-Math.exp(-time*2.7));
          const power=(1-time/3.85)*(.84+.38*Math.cos(time*13+i))*Math.exp(-k*.54);
          dot(x+Math.cos(a)*r,y+Math.sin(a)*r-.51*time*time,z+Math.cos(i)*r,
            i%3?amber:redStar,power,k?.18:.29);
        }
      }
      for(const [dx,dy,r,q] of stars){
        const fall=Math.max(0,elapsed-42.26-r*1.18);
        const fade=Math.max(0,1-fall/1.37);
        if(!fade)continue;
        const expand=1-Math.exp(-age*(4+q*3))+.014*age;
        const X=x+dx*expand+.023*Math.sin(q*51+age)+fall*(q-.36)*1.9;
        const Y=y+dy*expand+.1*age-.036*age*age-fall*fall*(1+r);
        const Z=z+(r-.5)*.29;
        const flash=Math.pow(Math.max(0,Math.cos(age*(5+q*4)+r*42)),8);
        const glow=(.86+.32*Math.sin(age*7+r*61)+flash*.84)*fade;
        dot(X,Y,Z,q<.18?amber:q<.67?palette[2]:hot,glow,.21+.084*r);
        if(r<.35)dot(X,Y,Z,amber,glow*.24,.64);
        if(age<.79&&q<.46)dot(X-dx*.14,Y-dy*.14,Z,amber,glow*(1-age/.79),.2);
        if(q>.78||fall>0){
          const drift=(age*(.61+r*.38)+r*81)%1;
          dot(X+Math.sin(r*421)*drift*.21,Y-drift*drift*1.42+fall*.48,Z,amber,fade*(1-drift)*.98,.17);
        }
      }
    });
  }
  let festivalNow=0;
  function startFestival(t,elapsed){
    for(let j=0;j<4;j++){
      const delay=38.44+j*.23-elapsed;
      if(delay>=0)echoes.push([t+delay,24,(j-1.5)*3.45,-46]);
    }
    for(const [at,x,height,kind,color,radius] of program){
      if(elapsed>at+3.6)continue;
      const z=-42-Math.abs(x)*.45;
      shellAt(t+at-elapsed,x,z,height+2.8,kind,Math.hypot(w.pos.x-x,w.pos.z-z),{color,radius});
    }
  }
  return function(t,clock,pause){
    festivalNow=t;
    const mode=clock>=420&&clock<465?3:clock>=240&&clock<570?2:clock>=210&&clock<580?1:0;
    if(pause||mode!==phase){
      phase=pause?-1:mode;next=t+.28;crackle=t+2.1;
      if(phase===3)startFestival(t,clock-420);
      if(pause){shells.length=echoes.length=0;sky.visible=false;return;}
    }
    if(mode!==3&&t>=next){
      const angle=w.pos.yaw+(random()-.5)*.63;
      const range=76+random()*32,high=range*(.295+random()*.2);
      const kind=Math.floor(random()*3);
      launch(t,angle,range,high,kind,0);
      if(random()<.32)launch(t,angle+.09,range+3,high-4,(kind+1)%3,.34);
      next=t+[17,6,3.1][mode]+random()*[16,4,3][mode];
    }
    if(t>=crackle){
      crackle=t+(mode===3?1.8:5+random()*11);
      echoes.push([t,0]);
    }
    for(let i=echoes.length-1;i>=0;i--){
      const [due,d,x,z]=echoes[i];if(t<due)continue;
      echoes.splice(i,1);
      if(d){
        const pan=fx.pan(x,z);
        fx.cue("boom",Math.min(.32,17/d),pan,0,.72+random()*.27,true);
      }
      else fx.cue("chain",.12+random()*.1,Math.sin(due*.67),0,1.11+random()*.3,true);
    }
    brightness=[.47,.74,.94,.96][mode];
    count=0;
    material.uniforms.scale.value=Math.min(innerHeight,1180)*Math.min(devicePixelRatio,1.45)*.58;
    if(mode===3)greeting(clock-420);
    for(let i=shells.length-1;i>=0;i--){
      const s=shells[i],age=t-s.born,burst=age-s.rise;
      if(age<0)continue;
      if(burst>2.65){shells.splice(i,1);continue;}
      if(s.festival&&!s.launched){
        s.launched=true;
        if(age<.15)fx.cue("launch",.19,fx.pan(s.x,s.z),0,1);
      }
      const gold=palette[2];
      for(let j=0;j<22;j++){
        const f=(age-j*.015)/s.rise;
        if(f<0||f>1)continue;
        const y=2+(s.top-2)*f*(1.57-.57*f);
        dot(s.x+s.drift*(1-f)+Math.sin(j*8)*.038,y,s.z,gold,(1-j/22)*.82,j? .35:.72);
      }
      if(burst<0)continue;
      if(s.festival&&!s.flashed){
        s.flashed=true;
        if(burst<.15)fx.light(new T.Color(...s.color).getHex(),2.1,[s.x,s.top,s.z]);
      }
      dot(s.x,s.top,s.z,s.color,.36*Math.exp(-burst*4),13);
      dot(s.x,s.top,s.z,gold,1.3*Math.exp(-burst*11),2.8);
      const willow=s.kind===2;
      for(let j=0;j<s.stars.length;j++){
        const [dx,dy,dz,speed,life]=s.stars[j],shell=s.radius*speed;
        const color=j%7===0?gold:s.color;
        const duration=life*(willow?2.18:1.49);
        if(burst>duration+.33)continue;
        for(let k=0;k<(willow?8:4);k++){
          const a=burst-k*(willow ? .048 : .025);
          if(a<=0||a>duration)continue;
          const r=shell*(1-Math.exp(-a*2.7));
          const fall=(willow?2.8:1.6)*a*a;
          const ring=s.festival&&s.kind===1;
          const angle=j*2*Math.PI/s.stars.length;
          const x=s.x+(ring?Math.cos(angle):dx)*r+.46*a,
            y=s.top+(ring?Math.sin(angle):dy)*r-fall,z=s.z+(ring?0:dz*r);
          const fade=Math.min(1,(duration-a)*2)*Math.exp(-k*.42);
          const twinkle=.79+.21*Math.cos(a*31+j);
          dot(x,y,z,color,fade*twinkle,k ? .32 : .58);
          if(!k&&j%3===0)dot(x,y,z,color,fade*.22,1.36);
        }
      }
    }
    sky.visible=count>0;
    geometry.setDrawRange(0,count);
    if(count){xyz.needsUpdate=true;light.needsUpdate=true;}
  };
}
