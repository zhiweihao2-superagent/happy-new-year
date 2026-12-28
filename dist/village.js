"use strict";
// Scene objects stay outside the static batches so reactions can be replayed.
const outingSpots=[
  ["雪人",-1.63,-.4,"逗逗雪人"],["铁锅",-2.2,2.6,"玩铁锅"],["易拉罐",1.55,-9,"踢罐子"],
  ["积雪树",-2.6,-11,"摇树枝"],["鸡群",2,-16,"追小鸡"],["冰面",8,-44,"敲冰面"],
  ["雪堆",2.7,-23.6,"翻雪堆"],["大钟",-2,-31,"敲新年钟"]
];
function outingScene(w){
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
  for(const j of [1,2,3,4,6,7]){
    const [,x,z]=outingSpots[j];shadow(root,x,z,[0,1.32,.51,2.4,1.9,0,3,2.4][j]);
  }
  // Rolled steel rim, enamel basin and inset base.
  const iron=finish(["#394049","#666461","#292832","#535257","#363b41"],c=>{
    for(let j=0;j<2200;j++){
      c.fillStyle=j%2?"#d09f6847":"#160f0d48";
      c.fillRect(Math.random()*512,Math.random()*256,2,2);
    }
  },13);
  lathe(pan,[[0,.019],[.28,.019],[.319,.046],[.427,.213],[.448,.225],[.451,.236],[.439,.244],[.415,.237],[.398,.217],[.299,.065],[.265,.049],[0,.049]],iron);
  band(pan,.436,.234,.013,finish(["#112956","#376390","#102448"]));
  for(const side of [-1,1])pipe(pan,0x586570,.014,[[.4*side,.196,-.105],[.514*side,.217,-.09],[.514*side,.217,.09],[.4*side,.196,.105]]);
  for(const side of [-1,1]){
    part(pan,1,0x6e3519,side*.513,.217,0,.029,.163,.029).rotation.x=1.57;
    for(const sign of [-1,1])part(pan,0,0xbfb5a5,side*.384,.191,sign*.095,.016,.016,.016);
  }
  bake(pan);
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
    const body=j%2?0xbb6328:0xffe8bf,light=j%2?0xf8ad4c:0xfff3d8;
    const neck=group(g,0,.344,.125),legs=[];
    part(g,0,body,0,.272,0,.168,.175,.257).rotation.x=.22;
    part(neck,0,light,0,.052,.023,.103,.162,.101).rotation.x=.32;
    part(neck,0,light,0,.18,.074,.093,.099,.099);
    for(let k=0;k<5;k++){
      part(neck,0,0xc22115,0,.272-.006*Math.abs(2-k),.014+.029*k,.021,.04-.006*Math.abs(k-2),.024);
      part(g,0,k%2?0x344439:0x202a31,(k-2)*.033,.397,-.24,.043,.159,.038).rotation.set(-.69,(2-k)*.16,.09*(k-2));
    }
    part(neck,3,0xe99221,0,.17,.195,.034,.095,.025).rotation.x=1.7;
    part(neck,0,0xbf2416,0,.121,.154,.026,.044,.021);
    if(!j){part(neck,1,red,0,.052,.022,.112,.057,.112);part(neck,0,red,.082,.012,.088,.032,.094,.032).rotation.z=.45;}
    for(const side of [-1,1]){
      part(neck,0,0xee9028,.075*side,.198,.126,.022,.022,.019);
      part(neck,0,0x171419,.084*side,.2,.134,.014,.015,.013);
      part(neck,0,white,.09*side,.205,.144,.004,.004,.004);
      for(let k=0;k<6;k++)part(g,0,k%2?body:light,.135*side,.254+.019*k,-.028*k,.048,.061,.138-k*.007).rotation.x=-.25;
      const leg=group(g,.065*side,.185,0);legs.push(leg);
      part(leg,1,0xd69325,0,-.08,0,.014,.174,.014);
      for(let k=-1;k<=1;k++)part(leg,0,0xe4952c,k*.019,-.17,.04,.009,.009,.056).rotation.y=k*.48;
      bake(leg);
    }
    bake(neck);bake(g);shadow(g,0,0,.66);
    g.userData={neck,legs};g.scale.setScalar(j===0?1.12:.82+j*.06);
  }
  // A single wind-shaped bank with small surface ripples and a hollow.
  const bank=new T.PlaneGeometry(2.86,1.94,38,26);
  const points=bank.attributes.position;
  for(let j=0;j<points.count;j++){
    const x=points.getX(j),z=points.getY(j);
    const edge=Math.max(0,1-x*x*.48-z*z*1.08);
    const bump=.58+.12*Math.sin(x*4+z)+.058*Math.cos(z*9-x*2)+.022*Math.sin(x*17+z*9);
    points.setZ(j,Math.pow(edge,.77)*bump-.015);
  }
  bank.computeVertexNormals();
  const drift=new T.Mesh(bank,finish(["#ccdaef","#f3f9ff","#e3ecfc"],null,3));
  drift.rotation.x=-Math.PI/2;pile.add(drift);
  for(let j=0;j<12;j++)part(pile,0,white,Math.sin(j*7)*1.16,.022,.64*Math.cos(j*7),.053+j*.002,.042,.052);
  bake(pile);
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
  const lanterns=[];
  for(let j=0;j<10;j++){
    const m=part(root,0,red,j%2?2.64:-2.64,3.28,2-j*3.7,.21,.29,.21);
    part(root,1,gold,m.position.x,2.94,m.position.z,.035,.24,.035);
    lanterns.push(m);
  }
  const lampRed=lanterns[0].material.clone();
  lanterns.forEach(l=>l.material=lampRed);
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
    for(let k=-2;k<=2;k++){
      part(drift,0,k%2?0xfffaff:0xe1ebfa,k*.071,.053,.1*Math.cos(k*4),.146,.108-.018*Math.abs(k),.185);
    }
    bake(drift);shadow(drift,0,0,.66);return drift;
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
  const dog=group(root,-1.12,0,-14.9),fur=0xbb6b32;
  const head=group(dog,0,.66,.3);
  part(dog,0,fur,0,.408,0,.203,.228,.424);
  part(dog,0,fur,0,.525,.231,.187,.237,.212);
  part(dog,0,0xffe2b9,0,.448,.32,.147,.213,.15);
  part(head,0,fur,0,.063,.026,.207,.192,.201);
  for(const side of [-1,1]){
    for(const z of [-.243,.223]){
      part(dog,0,fur,.123*side,.279,z,.073,.151,.083);
      part(dog,0,0xe6ab6c,.123*side,.15,z,.048,.146,.048);
      part(dog,0,0xffe4ba,.123*side,.054,z+.025,.065,.047,.089);
    }
    const ear=part(head,3,0x733d20,.138*side,.239,.016,.103,.228,.092);
    ear.rotation.z=-side*.24;
    part(head,3,0xc58065,.142*side,.241,.066,.063,.153,.039).rotation.z=-side*.24;
    part(head,0,0xffdfad,.085*side,.008,.143,.11,.083,.072);
    part(head,0,0x351f13,.089*side,.093,.202,.033,.026,.018).rotation.z=side*.17;
    part(head,0,white,.083*side,.101,.219,.007,.007,.005);
    part(head,0,0xf8c687,.108*side,.145,.168,.04,.014,.016).rotation.z=side*.22;
  }
  part(head,0,0x402522,0,-.023,.215,.085,.061,.071);
  part(head,0,0xfe8c86,0,-.065,.259,.043,.062,.021);
  part(head,0,0xffdeb3,0,.029,.221,.112,.065,.097);
  part(head,0,0x241916,0,.055,.302,.061,.042,.031);
  part(head,0,0xbbabaa,-.014,.074,.328,.021,.008,.007);
  part(dog,1,0x9c130e,0,.561,.261,.183,.067,.19);
  part(dog,0,gold,0,.521,.461,.039,.051,.015);
  const tail=group(dog,0,.47,-.285);
  pipe(tail,fur,.056,[[0,0,0],[0,.14,-.163],[0,.29,-.116],[0,.31,.057]]);
  part(tail,0,0xffe9c0,0,.299,.067,.056,.058,.085);
  bake(dog);bake(head);shadow(dog,0,0,1.21);
  const cart=group(root,10,.32,-46);
  cart.rotation.y=Math.PI/2;
  for(const side of [-1,1]){
    const x=.42*side;
    pipe(cart,0x474851,.028,[[x,.032,-.84],[x,.032,.48],[x,.06,.83],[x,.22,.99],[x,.32,.87]]);
    for(const z of [-.55,.55])part(cart,2,0x88472a,x,.18,z,.085,.3,.086);
    pipe(cart,red,.033,[[x,.26,-.55],[x,.68,-.77],[x,1,-.95]]);
    part(cart,2,0x964828,x,.27,0,.085,.11,1.68);
  }
  part(cart,2,0x64301b,0,1,-.95,.95,.079,.075);
  for(let n=-5;n<=5;n++){
    part(cart,2,n%2?0xc7854a:0xe1ac69,0,.35,n*.148,.99,.06,.14);
    for(const x of [-.42,.42])part(cart,1,0x493326,x,.385,n*.148,.015,.01,.015);
  }
  part(cart,2,red,0,.412,-.28,.89,.06,.61);
  bake(cart);shadow(cart,0,0,1.87);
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
  const rescue=yardRescue(w,root,group,part,bake,pipe);
  const flurry=group(root,-2.6,0,-11);
  for(let i=0;i<15;i++)part(flurry,0,white,Math.sin(i*7)*.84,0,Math.cos(i*7)*.84,.025,.031,.026);
  const home=[kid.x,kid.z], started=items.map(()=>-99);
  // A small game prop tucked under the inverted pot. The lid pivots on its rim.
  const pellet=MODELS.snap();
  pellet.scale.setScalar(.27);root.add(pellet);pellet.visible=false;
  const handle=group(pan,0,0,0);
  pipe(handle,0x241915,.028,[[-.119,.018,0],[-.08,-.049,0],[.08,-.049,0],[.119,.018,0]]);
  bake(handle);
  let distance=0,flee=-99,coverAt=null,flight=-90,tiltAt=-99;
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  return {
    cart,
    trigger(i,t,d){if(i===1)tiltAt=t;started[i]=t;if(i===2)distance=d;if(i===5)w.crackIce(8,-44);},
    cover(t){coverAt=t;},
    flip(t){coverAt=null;flight=t;pellet.visible=false;},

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
        const k=1-Math.exp(-dt*(away?6:2.1));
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
      dog.rotation.y=Math.atan2(p.x-dog.position.x,p.z-dog.position.z);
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
      const u=Math.min(1,age/1.2),v=Math.min(1,Math.max(0,(age-1.2)/.52));
      const rock=Math.max(0,1-(t-tiltAt)/.65)*Math.sin((t-tiltAt)*18);
      pan.position.y=.077+.17*(1-u)+5.9*u*(1-u)+1.21*v*(1-v)+.08*Math.abs(rock);
      pan.rotation.x=Math.PI*(1+3*u)+.42*Math.sin(v*Math.PI)+.24*rock;
      pan.rotation.y=2*Math.PI*(u+v);
      if(coverAt!==null){
        const age=t-coverAt, f=Math.min(1,Math.max(0,(age-.42)/.89));
        const sway=Math.sin(Math.PI*f);
        pan.position.x=-2.2+.43*sway;
        pan.position.y=.077+.85*sway+.17*f;
        pan.rotation.x=f*Math.PI;pan.rotation.y=0;
        pellet.position.set(-2.2,.019+.63*Math.max(0,1-age*2),2.6+.62*Math.max(0,1-age*2));
        pellet.visible=true;
      }else pan.position.x=-2.2;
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
      pile.scale.y=1-wave(6,1.6)*.58;
      gong.rotation.z=wave(7,3)*Math.sin((t-started[7])*10)*.35;
      lanterns[0].material.emissive.setHex(t-started[7]<9?0xff8e26:clock>=210&&clock<570?0x972509:0x180200);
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
      const k=Math.hypot(kid.x-x,kid.z-z)>8?1:1-Math.exp(-dt*3.2);
      kid.x+=(x-kid.x)*k;kid.z+=(z-kid.z)*k;
      const stride=Math.min(1,Math.hypot(x-kid.x,z-kid.z));
      kid.g.position.set(kid.x,w.groundY(kid.x,kid.z)+.054*stride*Math.abs(Math.sin(t*9)),kid.z);
      const look=running?Math.PI:Math.atan2(p.x-kid.x,p.z-kid.z);
      kid.g.rotation.y+=wrap(look-kid.g.rotation.y)*k;
      kid.model.userData.hips.forEach((h,k)=>h.rotation.x=.38*stride*Math.sin(11*t+k*Math.PI));
      kid.watching=state.friend?state.watchUntil:0;
      push(t,riding);
      w.traces.move(p,riding?cart:null,w.night(),w.braking());
      for(const obj of items)obj.visible=Math.hypot(obj.position.x-p.x,obj.position.z-p.z)<18;
    }
  };
}

function winterOuting({s,w,open,close,make,save,refresh,toast,fx,fmt,cmd,busy,advance,wish,use}){
  const $=id=>document.getElementById(id),art=$("outingArt"),c=art.getContext("2d");
  const defaults={steps:[0,0,0],upset:{},tips:[],owned:[],found:[],scolds:[],jobs:[0,0,0],loot:[0,0,0,0,0,0,0],
    hidden:0,mom:0,received:s.earned||0,spent:0,lit:0,hats:0,trouble:0,record:0};
  const v=s.outing=Object.assign(defaults,s.outing||{});
  const village=w&&w.village?outingScene(w):null;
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
    if(i===1)Object.assign(w.pos,{x:-1.7,z:-13,yaw:Math.PI/2,pitch:0});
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
  const goods=["辣条","泡泡糖","玻璃瓶汽水","糖葫芦","竹蜻蜓","手电筒","福袋"];
  const prices=[1,.5,2,3,2,5,5];
  const errands=["奶奶 · 扫院里的雪","爷爷 · 贴一副春联","二婶 · 找回走失的小鸡"];
  const goals=()=>[
    ["村里最靓的仔",v.owned.length,12],["偷偷藏钱",+!!v.saved,1],
    ["全村都认识你",v.scolds.length,5],["雪人克星",+!!v.hats + +!!v.snowBlast,2],
    ["小卖铺股东",Math.min(v.spent,500),500],["浪漫制造机",+!!v.wish,1],
    ["年味收集者",v.found.length,8]
  ];
  let focus=-1,pot=null,canAt=null,firstStep=!v.tutorial;
  const guide=$("nyGuide"),pin=$("nyPin");
  const clues=[
    "碰一碰雪人，看帽子和鼻子飞起来","挑一响摔炮，看看铁锅能翻多高",
    "瞄准金色区域出脚，挑战最远距离","摇动树枝，当心积雪落下来",
    "轻轻招呼鸡群，留意戴红领巾的那只","敲一敲，看看脚下的冰纹",
    "翻开积雪，每天有一次机会捡到零钱","敲钟点亮整条街的灯笼"
  ];
  function potMenu(){
    const count=s.bag[0]*3+s.left;
    menu("铁锅翻翻乐",hint("小虎：「你猜它能在空中翻几圈？」")+
      hint("选好后会自动演出，背包还剩 "+count+" 响摔炮。")+
      (count?button("cover","扣锅挑战 · 用 1 响摔炮","red"):make("item:0","去买摔炮","red"))+
      button("knock","敲敲锅沿 · 免费")+
      "<small>仅限游戏里的夸张特效，请勿在现实中模仿。</small>");
  }
  function potTick(){
    const age=t-pot.start;
    if(age>=2.35&&!pot.fired){
      pot.fired=true;
      village.flip(t);
      fx.potBurst([-2.2,.09,2.6]);
      v.lit++;v.potWins=(v.potWins||0)+1;
      interact(1,true);
      w.village.people.forEach(n=>{if(Math.hypot(n.x+2.2,n.z-2.6)<9)n.reactUntil=t+2;});
    }
    if(age>3.57&&!pot.clang){pot.clang=true;fx.play("",.48,.1,720,327);}
    if(age>4.26){
      pot=null;
      toast("铁锅落地！去试试踢罐子吧");
    }
  }
  function guideFrame(hidden){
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
      const age=t-pot.start;
      tell(age<.45?"摔炮就位":age<1.32?"铁锅倒扣中":age<2.35?"小虎：快退开！":age<3.55?"翻起来啦！":"当啷！铁锅落地");
      return;
    }
    if(!ui)return;
    const p=w.pos;
    if(canAt!==null||match){tell("光点进入金色区域时，点下方按钮");return;}
    if(task>=0){
      const r=ui.route(task);
      tell(errands[task]+" · "+progress+"/"+[3,3,1][task]+"\n"+
        (r.far?r.text+"　推摇杆靠近，或点这里带路 ›":
        ["点下方扫雪，还剩 "+(3-progress)+" 处","点下方「"+["贴上联","贴下联","贴横批"][progress]+"」","点下方「抱回小鸡」"][task]),r.far?"route":null);
      return;
    }
    if(item>=0||t<showUntil)return;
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
    if(near<0&&v.pending!=null)return tell(...ui.job(v.pending));
    if(near<0&&Object.keys(v.upset).length){
      const j=+Object.keys(v.upset)[0];
      return tell("刚才吓到"+ui.names[j]+"了，点这里去道歉 ›","find:"+j);
    }
    if(near<0&&!s.stamps[6]&&t<24){
      tell("去小卖铺买鞭炮  ›\n"+(s.money<1?"先给长辈拜年领压岁钱":"有 "+s.money+" 元压岁钱，去挑一盒吧"),"go:shop");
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
        return tell(ui.names[candidate]+"在招呼你，走近或点这里过去 ›","approach:"+candidate);
      }
    }
    if(id<0)return;
    const [label,x,z]=outingSpots[id],d=Math.hypot(x-p.x,z-p.z);
    const q=w.projectPoint(x,w.groundY(x,z)+[2.2,.43,.57,1.65,.92,.34,.89,1.88][id],z);
    if(q.visible&&q.x>.07&&q.x<.93&&q.y>.3&&q.y<.8&&id!==0&&t>noteAt){
      pin.hidden=false;pin.style.left=Math.max(60,Math.min(innerWidth-60,q.x*innerWidth))+"px";
      pin.style.top=Math.min(innerHeight-247,q.y*innerHeight-8)+"px";
      pin.textContent=label+" · "+d.toFixed(1)+" 米";
      pin.dataset.cmd=id===near?"ny:touch":"ny:spot:"+id;
    }

    if(id!==near)tell("前面有"+label+"　走近或点这里前往 ›","spot:"+id);
    else if(near===4&&v.jobs[2]!==s.day)tell(...ui.job(2));
    else if(near===0)tell("雪人 · 帮奶奶扫雪或选烟花 ›\n点下方「逗逗雪人」看帽子飞起来","snowChoices");
    else if(near===6&&v.dug===s.day)tell("雪堆 · 今天已翻过，明天再来");
    else tell(label+" · "+outingSpots[id][3]+" ›\n"+clues[id],"touch");
  }
  function main(){
    open("年味手册",'<div class="nyIntro">第 '+s.day+' 天 · '+phase()+'　压岁钱 '+fmt(s.money)+' 元</div>'+
      '<div class="nyList">'+["村里寻宝","小虎作伴","零食玩具","长辈心愿","除夕守岁","隐藏成就","童年成绩单","私房钱盒"].map((n,j)=>
        button(["spots","friend","goods","jobs","time","goals","card","bank"][j],n+
        "<small>"+[v.found.length+" / 8 处",v.friend?"同行中":"邀请小虎","小卖铺 · 7 样",v.jobs.filter(d=>d===s.day).length+" / 3 件","倒计时 · 烟花",goals().filter(g=>g[1]>=g[2]).length+" / 7 枚","生成纪念图片",fmt(v.hidden)+" 元"][j]+"</small>","nyTile")).join("")+"</div>"+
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
      fx.play("",i===7?2.3:.65,.12,i===7?294:677,i===7?289:333);
      fx.play("",1.1,.06,i===7?587:902,i===7?579:490);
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
    if(coin){pay(2);v.dug=s.day;msg="捡到两块钱，快收好！";}
    if(village)village.trigger(i,t,d);
    if(i===1&&blast&&pot===null)village.flip(t);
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
    if(v.friend&&i===1){duet=3;unlock();}
    save();
  }
  let fleeAt=-99;
  function unlock(){
    v.duet=true;showUntil=t+4;toast("双人仙女棒 · 解锁同心花！");save();
  }
  function shop(){
    menu("零食和玩具",hint("兜里 "+fmt(s.money)+" 元 · 购买后可随时使用")+
      goods.map((n,j)=>'<div class="nyRow"><b>'+n+'</b>'+
      button("buy:"+j,prices[j]+" 元","mini")+
      (v.loot[j]||j===3&&v.bites?button("use:"+j,j===5?(v.torch?"关灯":"开灯"):j===4?"放飞":j===3&&v.bites?"接着吃":"用 ×"+v.loot[j],"mini"):"")+"</div>").join(""));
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
      commit();return menu("拆开福袋",hint("抽到 "+(n<4?goods[n]:["摔炮","仙女棒","小蜜蜂","地老鼠"][n-4])+" ！")+button("goods","回小卖铺"));
    }
    item=i;itemAt=t;close();commit();
    toast(["嘶——好辣！","噗，泡泡越吹越大","呲——开瓶了","点下方按钮，一颗颗吃","竹蜻蜓飞起来啦",v.torch?"手电亮了，转动视角照路":"手电已关闭"][i]);
    fx.play(i===2?"crack":"",.33,.05,210,630);
  }
  function jobs(){
    menu("给长辈帮忙",hint("每天能帮三次，干完记得拜年。")+errands.map((n,j)=>
      button("job:"+j,n+(v.jobs[j]===s.day?" · 已领":v.pending===j?" · 拆红包":""))).join("")+button("bank","妈妈和私房钱盒"));
  }
  function envelope(i){
    open("新春红包",hint(["奶奶：扫得真干净！","爷爷：这春联贴得正！","二婶：小鸡终于回来啦！"][i])+
      button("claim:"+i,"拆","envelope")+hint("点开红包，收下长辈的心意"));
  }
  function bank(){
    menu("妈妈和私房钱盒",hint("妈妈：「压岁钱给我保管好不好？」")+
      hint("身上 "+fmt(s.money)+" 元　妈妈 "+fmt(v.mom)+" 元　盒里 "+fmt(v.hidden)+" 元")+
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
    ["收到红包　"+fmt(v.received)+" 元","燃放鞭炮　"+v.lit+" 次","挨过批评　"+v.trouble+" 次","雪人飞帽　"+v.hats+" 次","兜里还剩　"+fmt(s.money)+" 元"].forEach((line,j)=>text(line,493+j*97,49));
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
      case "cover":
        if(!village||near!==1||busy()||!use(0))return;
        visit(1);pot={start:t};village.cover(t);v.tutorial=true;commit();return;
      case "home":riding=false;firstStep=false;canAt=null;task=-1;match=null;item=-1;showUntil=0;return main();
      case "spots":return menu("村里寻宝",hint("点卡片前往，再点画面下方的红色按钮。附近炮响也会触发不同反应。")+
        '<div class="nyList">'+outingSpots.map(([name],j)=>button("spot:"+j,(v.found.includes(j)?"✓ ":"")+name+"<small>"+outingSpots[j][3]+" ›</small>","nyTile")).join("")+"</div>"+
        hint("易拉罐最远 "+v.record+" 米"));
      case "spot":v.tutorial=true;save();canAt=null;task=-1;match=null;return visit(i);
      case "touch":
        if(match)return compete();
        if(task>=0)return work();
        if(item===3&&v.bites){v.bites--;itemAt=t;fx.play("crack",.1,.04);if(!v.bites)item=-1;return commit();}
        if(near===1)return potMenu();
        if(near===2){
          if(canAt===null){canAt=t;return;}
          interact(near);canAt=null;return;
        }
        if(near>=0)return interact(near);
        return;
      case "goods":return shop();
      case "buy":
        if(s.money<prices[i])return toast("压岁钱不够，先去帮忙领红包吧");
        if((i===4||i===5)&&v.loot[i])return toast("已经买过了，可以反复使用");
        pay(-prices[i]);s.spent=round(s.spent+prices[i]);v.spent=round(v.spent+prices[i]);v.loot[i]++;
        commit();return shop();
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
        const amount=[8,12,16][i];
        pay(amount);record(amount);s.earned=round(s.earned+amount);v.jobs[i]=s.day;
        v.pending=null;v.greeting=null;commit();fx.play("",.36,.08,550,1150);
        return menu("收到 "+amount+" 元红包",hint(["好孩子，过年好！","福气来啦，祝你快快长大！"][v.hello||0])+
          hint("小虎：走，去老周那儿买炮！")+make("stall","去鞭炮摊","red")+make("close","我再逛逛","mini")+hint("妈妈：「压岁钱先给妈妈保管？」")+button("bank","看看怎么保管")+button("jobs","接着帮忙"));
      }
      case "bank":return bank();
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
        hint("买齐十二种鞭炮，藏钱，听五位大人批评，互动并在雪人处放炮，小卖铺累计消费 500 元，写字放烟花，找齐八处年俗。"));
      case "card":return card();
      case "cancel":canAt=null;task=-1;match=null;item=-1;showUntil=0;return;
    }
  }
  function reward(i){
    menu("给长辈拜个年",hint(errands[i]+" · 已完成，选一句吉祥话，再点红包上的「拆」")+button("bless:0","祝您身体健康，万事如意！")+button("bless:1","福星高照，岁岁平安！"));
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
  function tick(now,dt){
    t=now;clock=s.clockT%600;
    const field=$("veil").hidden;
    if(skyline)skyline(t,clock,!field);
    if(pot)potTick();
    if(riding&&!w.onIce(w.pos.x,w.pos.z))riding=false;
    if(village){
      w.meal(clock>=80&&clock<130);
      v.today=s.day;village.frame(t,dt,v,clock,task,progress,riding);
      village.rescue.frame(t,s.wood);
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
    if(context&&context.kind==="person"){
      const n=w.village.people[context.id];
      n.faceUntil=t+.4;n.talkUntil=t+.45;
    }
    if(near!==2)canAt=null;
    guideFrame(countdown||midnight);
    $("game").classList.toggle("onSled",riding);
    $("game").classList.toggle("guided",!guide.hidden&&(!!context||task>=0||riding||!!match));
    $("game").classList.toggle("nearActivity",!pin.hidden||!!pot||(near>0&&t<noteAt));
    const touch=$("nyTouch"),job=canAt!==null||task>=0||!!match||item===3&&v.bites;
    $("nyCancel").hidden=!job||busy();
    touch.hidden=riding||!!pot||busy()||(!job&&near<0)||!!(match&&match.end);
    if(!touch.hidden)touch.textContent=canAt!==null?"现在踢！":match?(match.type?"升空":"扔雪球")+" · "+(match.round+1)+"/3":
      task===0?"扫雪 · "+progress+"/3":task===1?["贴上联","贴下联","贴横批"][progress]:
      task===2?(w&&Math.hypot(w.pos.x-2,w.pos.z+16)>3.3?"往小鸡靠近":"抱回小鸡"):item===3&&v.bites?"吃一颗 · "+v.bites:outingSpots[near][3];
    // Keep the foreground layer exclusively for player-triggered duets.
    if(t<showUntil&&t-burstAt>.82){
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
    const x=innerWidth*.56,y=innerHeight*.68-Math.sin(age*1.03)*68;
    return [x,y];
  }
  function drawGrip(gear){
    if(pot||![0,2,3].includes(item))return;
    const [x,y]=gripPoint(),u=Math.min(innerWidth/390,innerHeight/720);
    gear.hand(x+15*u,y+(item===2?148:68)*u,false,u,0,item===2?7:1);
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
        for(let j=0;j<23;j++){
          const r=12+26*Math.sin(t*27+j);
          line(x,y,x+r*Math.sin(j*7),y+r*Math.cos(j*7),1.5,j%2?"#ffb838":"#fff");
        }
      }
    }
    if(task===2&&w){
      const q=w.projectPoint(2,.97,-15.4);
      if(q.visible){
        c.textAlign="center";c.font="bold 15px sans-serif";c.fillStyle="#a11e12";
        c.fillRect(q.x*W-39,q.y*H-21,78,25);c.fillStyle="#fff4c9";
        c.fillText("咯咯哒！",q.x*W,q.y*H-3);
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
    const [x,y]=gripPoint();
    if(item===0){
      for(let j=-2;j<=2;j++){
        line(x+j*6,y,x+j*6+7,y+51,6,j%2?"#ff9736":"#b83313");
        for(let k=0;k<6;k++)oval(x+j*6+k,y+6+k*7,1,2,"#ffe594");
      }
      for(let j=0;j<6;j++)oval(x-20+j*13,y-22-(age*54+j*6)%62,7,11,"#fff6");
    }
    if(item===1){
      const r=8+Math.min(1,age*.5)*88;
      if(age<2.4){oval(x,y,r,r,"#ff96c4b3");oval(x-r*.34,y-r*.34,r*.22,r*.13,"#fff9");}
      else for(let j=0;j<16;j++)oval(x+Math.cos(j*7)*age*47,y+Math.sin(j*7)*age*47,5,6,"#ff86ae");
    }
    if(item===2){
      line(x,y,x,y+54,24,"#b2ffe6ca");line(x,y+51,x,y+154,54,"#cefff3dd");line(x,y+62,x,y+132,43,"#f69318");
      line(x,y+74,x,y+112,51,"#b52812");line(x-18,y+60,x-18,y+125,3,"#fff7");
      c.font="bold 14px serif";c.fillStyle="#fff5bd";c.textAlign="center";c.fillText("汽水",x,y+98);
      for(let j=0;j<18;j++)oval(x+Math.sin(j*9)*16,y+60-(age*85+j*17)%139,3,3,"#fff");
    }
    if(item===3){
      line(x,y+44,x,y-132,4,"#e2ad65");
      for(let j=0;j<v.bites;j++){oval(x,y-j*27,14,15,"#c41d15");oval(x-4,y-j*27-5,6,4,"#fff2af");}
    }
    if(item===4){
      c.save();c.translate(x+Math.sin(age*3)*51,H*.8-age*H*.27);c.scale(1-age*.16,1-age*.16);
      line(0,0,0,77,5,"#ffe09d");c.rotate(age*28);line(-72,0,72,0,11,"#e95520");oval(0,0,8,8,"#ffe888");c.restore();
    }
  }
  return {rescue(){if(village)village.rescue.begin(t);},talk(){
      if(!context||context.kind!=="person"||task>=0)return false;
      const [line,key]=ui.describe(context);
      open(ui.names[context.id],hint(line.split("\n")[0])+button(key,line.split("\n")[1]||"好，我知道了","red")+make("close","再逛逛"));
      return true;
    },angry(name){return ui&&v.upset[ui.names.indexOf(name)]>=2;},
    inPot:()=>!!pot,handle,tick,drawGrip,purchase,record,fire,trouble,hideHands:()=>riding||!!pot||canAt!==null||item>=0&&item<5||!!match||task>=0||duet===1&&t<showUntil,
    dawn(){if(w)w.newSnow();task=-1;v.steps=[0,0,0];v.upset={};v.scattered=false;v.morning=true;v.pending=null;v.greeting=null;},snow(){interact(0,true);},
    shot(){v.lit++;save();}};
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
    const rise=1.04+random()*.61;
    const stars=[],n=kind===2?42:56;
    for(let j=0;j<n;j++){
      const a=j*2.39996,dy=1-2*(j+.5)/n,r=Math.sqrt(1-dy*dy);
      stars.push([r*Math.cos(a),dy,r*Math.sin(a),.78+random()*.22,.75+random()*.42]);
    }
    shells.push({x,z,top:height,kind,stars,rise,born:t+delay,
      drift:random()*3-1.5,radius:3.6+random()*3.2,color:palette[Math.floor(random()*palette.length)]});
    echoes.push([t+delay+rise+range/343,range,x,z]);
  }
  return function(t,clock,pause){
    const mode=clock>=420&&clock<432?3:clock>=240&&clock<570?2:clock>=210&&clock<580?1:0;
    if(pause||mode!==phase){
      phase=mode;next=t+.28;crackle=t+2.1;
      if(pause){shells.length=echoes.length=0;sky.visible=false;return;}
    }
    if(t>=next){
      const busy=mode===3;
      const angle=w.pos.yaw+(random()-.5)*(busy ? .83 : .63);
      const range=76+random()*32,high=range*(.295+random()*.2);
      const kind=Math.floor(random()*3);
      launch(t,angle,range,high,kind,0);
      if(busy||random()<.32)launch(t,angle+.09,range+3,high-4,(kind+1)%3,.34);
      if(busy)launch(t,angle+(angle>w.pos.yaw?-.42:.42),range-9,high+3,2,.19);
      next=t+[17,6,3.1,.88][mode]+random()*[16,4,3,.44][mode];
    }
    if(t>=crackle){
      crackle=t+(mode===3?1.8:5+random()*11);
      for(let k=0;k<5;k++)echoes.push([t+k*.14+random()*.08,0]);
    }
    for(let i=echoes.length-1;i>=0;i--){
      const [due,d,x,z]=echoes[i];if(t<due)continue;
      echoes.splice(i,1);
      if(d){
        const pan=fx.pan(x,z);
        fx.play("distant",.82,3.5/d,0,0,pan);
        fx.play("",.36,1.05/d,94,41,pan);
      }
      else fx.play("distantPop",.16,.018+random()*.017,0,0,Math.sin(due*.67));
    }
    brightness=[.47,.74,.94,.96][mode];
    count=0;
    material.uniforms.scale.value=Math.min(innerHeight,1180)*Math.min(devicePixelRatio,1.45)*.58;
    for(let i=shells.length-1;i>=0;i--){
      const s=shells[i],age=t-s.born,burst=age-s.rise;
      if(age<0)continue;
      if(burst>2.65){shells.splice(i,1);continue;}
      const gold=palette[2];
      for(let j=0;j<22;j++){
        const f=(age-j*.015)/s.rise;
        if(f<0||f>1)continue;
        const y=2+(s.top-2)*f*(1.57-.57*f);
        dot(s.x+s.drift*(1-f)+Math.sin(j*8)*.038,y,s.z,gold,(1-j/22)*.82,j? .35:.72);
      }
      if(burst<0)continue;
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
          const x=s.x+dx*r+.46*a,y=s.top+dy*r-fall,z=s.z+dz*r;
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
