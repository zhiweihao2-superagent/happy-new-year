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
  // 五指毛线手套。左手捏香，右手拇指独立遮挡。
  const handTex = {};
  function hand(left) {
    const root = group(scene);
    const name = left ? "hand-left" : "hand-right";
    if (!handTex[name])
      handTex[name] = new T.TextureLoader().load(left ? "assets/wool-left.webp" : "assets/wool-right.webp");
    // 左手捏香：原点=捏香处；右手握炮：原点=炮筒中心，炮道具叠在手前
    const W = left ? 205 : 252, H = left ? 299 : 237;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(W, H, 32, 32),
      new T.MeshBasicMaterial({ map: handTex[name], alphaTest: 0.35,
        transparent: true }),
    );
    // 右手为空拳（无烘焙炮筒）：拳心对原点，z 在道具前，手指压住道具底部
    mesh.position.set(left ? -W * 0.39 : W * 0.3, left ? -H * 0.19 : -H * 0.3,
      left ? 6 : -9);
    // Extend the outer cuff along the forearm. Keep every finger UV unchanged.
    const pos=mesh.geometry.attributes.position;
    const shading=[];
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),y=pos.getY(j);
      const along=left?-.64*(x+mesh.position.x):x+mesh.position.x;
      const edge=Math.max(0,along-y-mesh.position.y-(left?185:211));
      const extra=edge*edge*.045;
      const shade=.38+.62*Math.exp(-extra/153);
      shading.push(shade,shade,shade);
      pos.setXY(j,x+(left?-.64:1)*extra,y-extra);
    }
    mesh.geometry.setAttribute("color",new T.Float32BufferAttribute(shading,3));
    mesh.material.vertexColors=true;
    root.add(mesh);
    if(left){
      rod(root,0,2,32,82,2.1,0x623623,10);
      rod(root,32,82,40,101,2.1,0x986e52,10);
    }else{
      // A second, depth-separated thumb surface lets the wrapper pass under it.
      const pad=new T.Shape();
      pad.moveTo(-36,21);
      pad.bezierCurveTo(-35,41,-8,35,16,29);
      pad.lineTo(51,3);
      pad.lineTo(42,-32);
      pad.bezierCurveTo(18,-5,-35,-2,-36,21);
      const geo=new T.ShapeGeometry(pad);
      const {position,uv}=geo.attributes;
      for(let j=0;j<position.count;j++)
        uv.setXY(j,.5+(position.getX(j)-mesh.position.x)/W,.5+(position.getY(j)-mesh.position.y)/H);
      geo.setAttribute("color",new T.Float32BufferAttribute(new Float32Array(position.count*3).fill(1),3));
      const thumb=new T.Mesh(geo,mesh.material);
      thumb.position.z=74;
      root.add(thumb);
    }
    return { root, mesh };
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
      const skin=l?left.mesh.material:right.mesh.material;
      skin.color.setRGB(1-.23*nightK, .97-.25*nightK, .94-.14*nightK);
      skin.color.r+=lum*bounceTint.r;skin.color.g+=lum*bounceTint.g;skin.color.b+=lum*bounceTint.b;
      if (l) {
        fire.position.set(x + 40 * u, -y + 101 * u, 100); // 香头尖端
        fire.intensity = 1.4;
      }
    },
    setNight(k) {
      nightK = Math.max(0, Math.min(1, k));
      sun.intensity = .95-.35*nightK+lum;
      sun.color.setHex(nightK > 0.5 ? 0xffc9a0 : 0xffe3c2);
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
