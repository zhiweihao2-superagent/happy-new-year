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
  // One tile of interlocking yarn loops, shared by both hands.
  function knitTile(){
    const c=document.createElement("canvas");
    c.width=c.height=256;
    const ctx=c.getContext("2d");
    ctx.fillStyle="#888";ctx.fillRect(0,0,256,256);
    ctx.lineCap="round";
    for(let y=-16;y<=256;y+=16)for(let x=0;x<=256;x+=16){
      for(const side of [-1,1]){
        for(const [dx,w,col] of [[0,8,"#888"],[0,6,"#ddd"],[-1,2,"#fff"]]){
          ctx.strokeStyle=col;ctx.lineWidth=w;
          ctx.beginPath();ctx.moveTo(x+side*2+dx,y+17);
          ctx.quadraticCurveTo(x+side*6+dx,y+11,x+side*5+dx,y+3);
          ctx.stroke();
        }
      }
    }
    let seed=23;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let j=0;j<4800;j++){
      ctx.fillStyle=rand()<.5?"#fff5":"#35192833";
      ctx.fillRect(rand()*256,rand()*256,1,rand()*4);
    }
    const t=new T.CanvasTexture(c);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  const yarn=knitTile();
  function knitted(mesh,x,y){
    const mat=mesh.material;
    if(!mat.map){
      mat.map=yarn.clone();mat.map.repeat.set(x,y);
      mat.map.needsUpdate=true;
      mat.bumpMap=mat.map;mat.bumpScale=.66;
      mat.specular.setHex(0x080405);
      mat.emissive.copy(mat.color).multiplyScalar(.09);
    }
    return mesh;
  }
  // Cotton mittens. The palm sits behind the grip and the thumb wraps over it.
  function hand(left) {
    const root=group(scene), side=left?-1:1;
    const arm=group(root,side*28,-26,-43);
    arm.rotation.z=side*(left ? .54 : .74);
    const red=0xd52b38, wool=0xffebbc, trim=0xffac42;
    const ball=(g,c,x,y,z,w,h,d,r=0)=>piece(g,sphere,c,x,y,z,w,h,d,r);
    if(left){
      // The flame is drawn in screen space at (+40,-101) from the grip.
      rod(root,0,0,32,82,2.2,0x633c2b);
      rod(root,32,82,40,101,2.3,0x9a7561);
      ball(root,0xffad34,40,101,1,3,4,3);
    }
    piece(arm,tube,0x294063,0,-523,0,40,800,40);
    ball(arm,0x39527a,0,-118,0,46,58,44);
    ball(arm,0x30476c,0,-176,0,48,54,45);
    knitted(ball(arm,red,0,-6,0,41,59,37),3,2);
    // Ribbed elastic cuff with rounded hems.
    const profile=[[36,-78],[42,-77],[44,-74],[43,-68],[42,-55],[43,-51],[40,-48],[36,-48]];
    const cuff=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),96);
    const v=cuff.attributes.position;
    for(let n=0;n<v.count;n++){
      const r=1+.022*Math.cos(32*Math.atan2(v.getX(n),v.getZ(n)));
      v.setXYZ(n,v.getX(n)*r,v.getY(n),v.getZ(n)*r);
    }
    cuff.computeVertexNormals();
    knitted(piece(arm,cuff,0xefd6ab,0,0,0,1,1,1),4,.4);
    knitted(piece(arm,tube,0x9c1525,0,-44,0,40,11,40),3,.2);
    piece(arm,tube,trim,0,-43,0,40.5,2,40.5);
    // Embroidered snowflake on the back of the glove.
    for(let j=0;j<6;j++){
      const spoke=group(arm,0,-14,36);
      spoke.rotation.z=j*Math.PI/3;
      ball(spoke,wool,0,8,0,1.6,10,1.6);
      for(const s of [-1,1])ball(spoke,wool,s*2.5,12,0,1.4,4,1.5,-s*.8);
    }
    ball(arm,trim,0,-14,38,4,4,2);
    const fingers=ball(root,0xb51e34,-side*8,left?-19:-9,-48,28,44,26,-side*.28);
    const thumb=ball(root,0xe3353d,side*7,left?-9:14,30,36,18,19,-side*.55);
    knitted(fingers,2,1.6);
    knitted(thumb,1.6,1.3);
    // Thumb gusset joins the curled thumb to the palm.
    knitted(ball(root,red,side*27,left?-21:-1,1,21,27,33,-side*.5),3,2);
    return {root,thumb,fingers};
  }
  const right = hand(false),
    left = hand(true),
    props = [];
  // The same anchor drives the wrist, the exposed prop and the flame.
  // The back of the prop sits behind the thumb; its face clears the knuckles.
  const tip = new T.Vector3();
  function cord(g, points, radius, color) {
    const path = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    piece(g,new T.TubeGeometry(path,18,radius,8),color,0,0,0,1,1,1);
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
      g.userData.ember=piece(g,sphere,0xff8e36,-42,134,-15,2.6,3,3);
      return g;
    }
    const pivot=group(g,-15,32,-12);
    const m=MODELS.buildItem(i,true);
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
    // One tile of interlocking yarn loops, shared by both hands.
  function knitTile(){
    const c=document.createElement("canvas");
    c.width=c.height=256;
    const ctx=c.getContext("2d");
    ctx.fillStyle="#888";ctx.fillRect(0,0,256,256);
    ctx.lineCap="round";
    for(let y=-16;y<=256;y+=16)for(let x=0;x<=256;x+=16){
      for(const side of [-1,1]){
        for(const [dx,w,col] of [[0,8,"#888"],[0,6,"#ddd"],[-1,2,"#fff"]]){
          ctx.strokeStyle=col;ctx.lineWidth=w;
          ctx.beginPath();ctx.moveTo(x+side*2+dx,y+17);
          ctx.quadraticCurveTo(x+side*6+dx,y+11,x+side*5+dx,y+3);
          ctx.stroke();
        }
      }
    }
    let seed=23;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let j=0;j<4800;j++){
      ctx.fillStyle=rand()<.5?"#fff5":"#35192833";
      ctx.fillRect(rand()*256,rand()*256,1,rand()*4);
    }
    const t=new T.CanvasTexture(c);
    t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  const yarn=knitTile();
  function knitted(mesh,x,y){
    const mat=mesh.material;
    if(!mat.map){
      mat.map=yarn.clone();mat.map.repeat.set(x,y);
      mat.map.needsUpdate=true;
      mat.bumpMap=mat.map;mat.bumpScale=.66;
      mat.specular.setHex(0x080405);
      mat.emissive.copy(mat.color).multiplyScalar(.09);
    }
    return mesh;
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
    burn(f){burn=f;},
    flash(color,power){if(power*.26>=lum){bounceTint.set(color);lum=Math.min(.8,power*.26);}},
    reset(W, H,dt=0) {
      burn=0;lum*=Math.exp(-dt*5);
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
      root.scale.setScalar(u*scale);
      // Pivot around the thumb pad, including during the throw follow-through.
      const a=root.rotation.z;
      const dx=l?0:-15+scale*(15*Math.cos(a)+29*Math.sin(a));
      const dy=l?0:29+scale*(15*Math.sin(a)-29*Math.cos(a));
      root.position.set(x+dx*u,-y+(dy-open*26)*u,l?95:0);
      if(!l){
        right.thumb.rotation.z=-.55-open*.75;
        right.thumb.position.x=7+open*20;
        right.fingers.position.y=-9+open*30;
      }
      if (l) {
        fire.position.set(x + 40 * u, -y + 101 * u, 100); // 香头尖端
        fire.intensity = 1.4;
      }
    },
    setNight(k) {
      nightK = Math.max(0, Math.min(1, k));
      sun.intensity = .95-.35*nightK+lum;
      sun.color.setHex(nightK > 0.5 ? 0xffc9a0 : 0xffe3c2).lerp(bounceTint,lum*.6);
    },
    item(i, x, y, u, spin) {
      const o = props[i] || (props[i] = prop(i));
      o.visible = true;
      if(i===1){
        const {coating,ember}=o.userData;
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
