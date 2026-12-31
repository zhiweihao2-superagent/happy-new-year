// Camera-space articulated props. All anchor coordinates are in CSS pixels.
function winterGear(canvas) {
  const T = THREE,
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }),
    scene = new T.Scene(),
    eye = new T.OrthographicCamera(0, 1, 0, -1, 1, 3000);
  eye.position.z = 1500;
  scene.add(new T.HemisphereLight(0xffeedc, 0x8193c1, 0.88));
  const sun = new T.DirectionalLight(0xffd69a, 0.83),
    fire = new T.PointLight(0xff9132, 0, 230);
  sun.position.set(-2, 3, 2);
  scene.add(sun, fire);
  const sphere = new T.SphereGeometry(1, 20, 14),
    tube = new T.CylinderGeometry(1, 1, 1, 24),
    mats = new Map();
  const gold = 0xfbbb44,
    ink = 0x281626;
  function group(parent, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function piece(g, geo, color, x, y, z, a, b, d, rz = 0) {
    if (!mats.has(color))
      mats.set(
        color,
        new T.MeshPhongMaterial({
          color,
          shininess: color === gold ? 45 : 6,
          specular: color === gold ? 0xffce76 : 0x161420,
        }),
      );
    const mesh = new T.Mesh(geo, mats.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(a, b, d);
    mesh.rotation.z = rz;
    g.add(mesh);
    return mesh;
  }
  function rod(g, x, y, a, b, r, col, z = 0) {
    return piece(
      g,
      tube,
      col,
      (x + a) / 2,
      (y + b) / 2,
      z,
      r,
      Math.hypot(a - x, b - y),
      r,
      -Math.atan2(a - x, b - y),
    );
  }
  function hand(left) {
    const root=group(scene);
    const map=new T.TextureLoader().load(left?"assets/wool-left.webp":"assets/wool-right.webp");
    const fabric=new T.MeshPhongMaterial({map,bumpMap:map,bumpScale:.38,alphaTest:.34,side:T.DoubleSide,
      emissiveMap:map,shininess:3,specular:0x040303,vertexColors:true});
    function glove(name){
      const m=MODELS.sculpt(name);
      m.geometry=m.geometry.clone();
      const pos=m.geometry.attributes.position,uv=[],color=[];
      const W=left?205:252,H=left?299:237;
      for(let j=0;j<pos.count;j++){
        const x=pos.getX(j)*100,y=pos.getY(j)*100,z=pos.getZ(j)*100;
        uv.push(x/W+(left?.89:.2),y/H+(left?.69:.8));
        const edge=Math.max(0,(left?-.64:1)*x-y-(left?185:211));
        const extra=.045*edge*edge,shade=.36+.57*Math.exp(-extra/153);
        color.push(shade,shade,shade);
        pos.setXYZ(j,x+(left?-.64:1)*extra,y-extra,z);
      }
      m.geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      m.geometry.setAttribute("color",new T.Float32BufferAttribute(color,3));
      m.geometry.computeVertexNormals();m.material=fabric;root.add(m);return m;
    }
    const mesh=glove(left?"left":"right"),thumb=left?null:glove("thumb");
    if(left){
      rod(root,0,2,32,82,2.1,0x623623,10);
      rod(root,32,82,40,101,2.1,0x986e52,10);
    }
    return {root,mesh,thumb};
  }
  const right = hand(false),
    left = hand(true),
    props = [];
  // The same anchor drives the wrist, the exposed prop and the flame.
  // The back of the prop sits behind the thumb; its face clears the knuckles.
  const tip = new T.Vector3();
  function cord(g, points, radius, color) {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const frames=path.computeFrenetFrames(54,false);
    for(let strand=0;strand<3;strand++){
      const thread=frames.normals.map((normal,k)=>{
        const a=k*.68+strand*2*Math.PI/3;
        return path.getPointAt(k/54).addScaledVector(normal,.51*radius*Math.cos(a))
          .addScaledVector(frames.binormals[k],.51*radius*Math.sin(a));
      });
      piece(g,new T.TubeGeometry(new T.CatmullRomCurve3(thread),54,radius*.57,5),
        [color,0xb57b46,0xffe4af][strand],0,0,0,1,1,1);
    }
  }
  // Shared paper relief in label UV space. Keep the shop materials untouched.
  const paper=document.createElement("canvas");paper.width=paper.height=128;
  const ctx=paper.getContext("2d");
  for(let x=0;x<128;x++){
    ctx.fillStyle="hsl(0,0%,"+(50+10*Math.sin(x*.88)+7*Math.sin(x*2.45))+"%)";
    ctx.fillRect(x,0,1,128);
    for(let j=0;j<68;j++){
      ctx.fillStyle=j%2?"#0003":"#fff4";
      ctx.fillRect(x,(x*73+j*43+x*j*11)%128,1,2);
    }
  }
  const relief=new T.CanvasTexture(paper);
  const finishes=new Map();
  function finish(m){
    if(!m.isMeshLambertMaterial||m.transparent)return m;
    if(finishes.has(m))return finishes.get(m);
    const foil=!m.map&&m.color.r>.55&&m.color.g>.29&&m.color.b<.19;
    const f=new T.MeshPhongMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,
      side:m.side,emissive:m.emissive,alphaTest:m.alphaTest,shininess:foil?52:9,
      specular:foil?0xffd37c:0x34221a,bumpMap:relief,bumpScale:foil?.12:.42});
    finishes.set(m,f);return f;
  }
  let fresh;
  function snack(id){
    const g=group(scene),o=group(g,0,0,-13);
    const ball=(c,x,y,z,r,h=r,d=r,a=0)=>piece(o,sphere,c,x,y,z,r,h,d,a);
    const ring=(y,r,h,c)=>piece(o,tube,c,0,y,0,r,h,r);
    if(id===3){
      rod(o,0,-78,0,121,2.1,0xeac282);
      for(let j=0;j<5;j++){
        const berry=group(o,Math.sin(j*4),j*27);
        const red=piece(berry,sphere,j%2?0xd91c0c:0xb50906,0,0,0,14,14.6,14);
        red.material.shininess=64;red.material.specular.setHex(0xffce90);
        piece(berry,sphere,0x631607,0,13,0,4,2,4);
        for(let k=0;k<8;k++){
          const x=10*Math.sin(k*41+j),y=9*Math.cos(k*13+j);
          piece(berry,sphere,0xffda89,x,y,Math.sqrt(196-x*x-y*y),.7,1.6,.6,k);
        }
      }
    }else if(id===2){
      o.scale.set(1.23,1.32,1.23);
      const profile=[[0,-169],[22,-169],[26,-163],[26,-145],[24,-133],[25,-81],[24,-68],[13,-48],[10,-22],[10,-6],[12,-5],[12,0],[8,0],[8,-5]];
      const glass=piece(o,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),40),0x96dbb5,0,0,0,1,1,1);
      glass.material.transparent=true;glass.material.opacity=.32;glass.material.shininess=80;
      glass.material.specular.setHex(0xffffff);glass.material.depthWrite=false;
      piece(o,new T.CylinderGeometry(10,23,24,32),0xf58a09,0,-57,0,1,1,1);
      ring(-116,23,95,0xea7107);
      ring(-104,25.6,43,0xb9140b);
      for(const y of [-125,-83])ring(y,26,3,gold);
      for(const y of [-156,-148,-76,-7])ring(y,y===-7?11:25.7,2,0x91b99b);
      const label=document.createElement("canvas");label.width=256;label.height=160;
      const c=label.getContext("2d");c.fillStyle="#ffe9a4";c.font="bold 98px serif";c.textAlign="center";c.fillText("汽水",128,119);
      const face=new T.Mesh(new T.CylinderGeometry(26,26,33,24,1,true,-.98,1.96),
        new T.MeshBasicMaterial({map:new T.CanvasTexture(label),transparent:true}));
      face.position.y=-104;o.add(face);
    }else if(id===0){
      o.scale.set(.86,1.2,.86);
      for(let i=-2;i<=2;i++){
        const stick=group(o,i*7,10,i%2*2);stick.rotation.z=i*.06;
        piece(stick,tube,i%2?0xd64708:0xff7c16,0,0,0,4,136+i*5,4);
        for(let k=0;k<18;k++)piece(stick,sphere,k%2?0xffc36e:0x9f1a08,2*Math.sin(k*18+i),k*6-41,3.6,1,1.7,.7,k);
      }
    }else{
      fresh??=marketShapes(T,3);
      const key=id-10,k=key%10,fruit=key<3,dry=key>=10&&key<13;
      const color=fruit?[0xd92212,0xff8710,0xe9c745][k]:dry?[0x981c13,0xe3ab69,0x99562b][k]:k?0xffcd66:0xffe5c0;
      const geo=fruit?fresh.fruit[k]:dry?fresh.nuts[k]:k?sphere:fresh.bun;
      // At u=1 the mitten spans about 110 CSS pixels (roughly 10 cm).
      const r=fruit?[42,29,40][k]:dry?[12,9,18][k]:44;
      const h=fruit?[43,26,53][k]:dry?[18,21,18][k]:34;
      const body=piece(o,geo,color,0,0,0,r,h,r);
      body.material.shininess=fruit?38:7;
      body.material.specular.setHex(fruit?0x905437:0x14100b);
      if(geo!==sphere){
        const colors=[];
        for(const a of geo.userData.bakedShade)colors.push(a,a,a);
        geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));body.material.vertexColors=true;
      }
      if(fruit){
        const top=h*[.72,.88,1][k];
        rod(o,0,top-4,-5,top+15,2.3,0x593017);
        ball(0x548323,10,top+9,2,17,5,7,.35);
        rod(o,-3,top+5,22,top+14,.65,0xb2c557,8);
      }
      o.rotation.x=dry?.12:.35;
      if(dry)o.rotation.z=.44;
    }
    return g;
  }
  function prop(i) {
    const g=group(scene);
    if(i===0){
      const pellet=MODELS.snap();
      pellet.scale.setScalar(42);
      pellet.position.set(-23,27,0);
      pellet.rotation.z=.33;
      g.add(pellet);
      return g;
    }
    if(i===1){
      rod(g,-12,21,-42,134,1.65,0x51463b,-16);
      g.userData.coating=rod(g,-21,56,-42,134,2.7,0x80796b,-16);
      rod(g,-20,55,-22,63,2.8,gold,-16);
      for(let j=0;j<14;j++){
        const f=j/14;
        piece(g,sphere,j%2?0x61584d:0xc4b089,-21-21*f+1.3*Math.sin(j*5),56+78*f,-13,1,1.6,.7);
      }
      const grip=MODELS.sculpt("spark");
      grip.position.set(-9,10,-16);grip.rotation.z=.26;grip.scale.setScalar(116);g.add(grip);
      g.userData.ember=piece(g,sphere,0xff8e36,-42,134,-15,2.6,3,3);
      return g;
    }
    const pivot=group(g,-15,32,-12);
    const m=MODELS.buildItem(i,true);
    m.traverse(part=>{
      if(part.isMesh&&part.geometry.attributes.uv)
        part.material=Array.isArray(part.material)?part.material.map(finish):finish(part.material);
    });
    pivot.add(m);
    const size=[0,0,99,94,107,112,96,122,124,144,132,120][i];
    m.scale.setScalar(size);
    m.rotation.y=-.25;
    if(i===2||i===3){
      m.rotation.y=Math.PI-.22;
      m.position.set(-4,-15,0);
    }else if(i===4){
      m.rotation.z=-.21;
      m.position.y=-9;
    }else if(i===9){
      pivot.rotation.z=.35;
      g.userData.muzzle=new T.Vector3(0,123,0).applyEuler(pivot.rotation).add(pivot.position);
      m.rotation.x=-.44;
      m.position.y=2;
      rod(pivot,0,-35,0,11,11,ink,-24);
      rod(pivot,0,4,0,9,14,gold);
    }else{
      pivot.position.set(i===6?-17:-37,i===6?12:7,0);
      m.rotation.x=.22;
      if([5,7,11].includes(i))m.rotation.y=Math.PI+.23;
      pivot.rotation.z=.09;
      if(i===8)m.rotation.y=-.12;
    }
    // Cotton wick and its singed end, in the same space as the live particles.
    const wick={
      2:[[-52,48],[-63,59],[-69,74]],
      3:[[-66,88],[-78,99],[-82,113]],
      4:[[-32,67],[-48,65],[-63,76]],
      9:[[-44,57],[-61,60],[-72,75]]
    }[i];
    if(wick){
      const pts=wick.map(([x,y])=>[x,y,0]);
      cord(g,pts,2.1,0xffcc78);
      const [x,y]=wick[2];
      piece(g,sphere,ink,x,y,0,2.4,3,2.4);
      g.userData.tip=new T.Vector3(x,y,0);
    }
    return g;
  }
  let nightK = 0.25,lum=0,burn=0,density=1.5;
  const bounceTint=new T.Color();
  let w,
    h,
    was = false;
  return {
    quality(q){density=[1,1.35,1.65][q];w=0;},
    burn(f){burn=f;this.litTip=true;},
    flash(color,power){if(power*.26>=lum){bounceTint.set(color);lum=Math.min(.8,power*.26);}},
    reset(W, H,dt=0) {
      this.litTip=false;burn=0;lum*=Math.exp(-dt*5);
      if (W !== w || H !== h) {
        w = W;
        h = H;
        renderer.setPixelRatio(Math.min(density, devicePixelRatio));
        renderer.setSize(w, h, false);
        eye.right = w;
        eye.bottom = -h;
        eye.updateProjectionMatrix();
      }
      right.root.visible = left.root.visible = false;
      this.tip=this.muzzle=null;
      fire.intensity = 0;
      props.forEach((o) => (o.visible = false));
    },
    hand(x, y, l, u, open, id) {
      const { root } = l ? left : right;
      root.visible = true;
      const heavy = [5,6,7,8,10,11].includes(id);
      const pinch = id===0 || id===2 || id===3;
      const angle = l ? 0 : heavy ? -.33 : pinch ? -.15 : id===9 ? .16 : -.05;
      const scale = l ? 1 : pinch ? .84 : heavy ? .94 : .91;
      root.rotation.z=angle+open*.52;
      if(!l){
        right.thumb.position.set(0,open*9,heavy?28:id===9?17:pinch?5:-13);
        right.thumb.rotation.z=-.32*open;
      }
      root.scale.setScalar(u*scale);
      // Pivot around the thumb pad, including during the throw follow-through.
      const a=root.rotation.z;
      const dx=l?0:-15+scale*(15*Math.cos(a)+29*Math.sin(a));
      const dy=l?0:29+scale*(15*Math.sin(a)-29*Math.cos(a));
      root.position.set(x+dx*u,-y+(dy-open*26)*u,l?95:0);
      const skin=l?left.mesh.material:right.mesh.material;
      skin.color.setRGB(1-.23*nightK, .97-.25*nightK, .94-.14*nightK);
      // The wool already contains fibre shadows. Soften direct light without
      // losing the moving reflection from a lit fuse.
      skin.emissive.copy(skin.color).multiplyScalar(.64);
      skin.color.multiplyScalar(.30);
      skin.color.r+=lum*bounceTint.r*.4;skin.color.g+=lum*bounceTint.g*.4;skin.color.b+=lum*bounceTint.b*.4;
      if (l) {
        fire.position.set(x + 40 * u, -y + 101 * u, 100); // 香头尖端
        fire.distance=230;fire.intensity = 1.4;
      }
    },
    setNight(k) {
      nightK = Math.max(0, Math.min(1, k));
      sun.intensity = .95-.35*nightK+lum;
      sun.color.setHex(nightK > 0.5 ? 0xffc9a0 : 0xffe3c2);
    },
    snack(id,x,y,u,bites,time){
      const key=100+id,g=props[key]??=snack(id);
      g.visible=true;g.position.set(x,-y,0);g.scale.setScalar(u);
      g.rotation.z=.055+.036*Math.sin(time*2);
      g.rotation.y=.13*Math.sin(time*1.5);
      if(id===3)g.children[0].children.forEach((m,j)=>m.visible=j<=bites);
    },
    item(i, x, y, u, spin) {
      const o = props[i] || (props[i] = prop(i));
      o.visible = true;
      if(i===1){
        const {coating,ember}=o.userData;
        if(this.litTip){
          fire.position.set(x+(-42+21*burn)*u,-y+(134-78*burn)*u,44*u);
          fire.intensity=3.1+.36*Math.sin(burn*293);
          fire.distance=285*u;
        }
        coating.position.set(-31.5+10.5*burn,95-39*burn,-16);
        coating.scale.y=Math.hypot(21,78)*(1-burn);
        ember.position.set(-42+21*burn,134-78*burn,-15);
        for(let j=0;j<14;j++)o.children[3+j].visible=j/14<=1-burn;
      }
      o.position.set(x,-y,0);
      o.scale.setScalar(u);
      o.rotation.z=spin;
      if(o.userData.muzzle){
        const end=o.userData.muzzle;
        this.muzzle=[(x+end.x*u)/w,(y-end.y*u)/h];
      }
      if(o.userData.tip) {
        tip.copy(o.userData.tip).applyEuler(o.rotation).multiplyScalar(u).add(o.position);
        this.tip=[tip.x,-tip.y];
      } else this.tip=null;
    },
    draw() {
      const visible =
        right.root.visible || left.root.visible || props.some((o) => o.visible);
      if (visible || was) renderer.render(scene, eye);
      was = visible;
    },
  };
}
