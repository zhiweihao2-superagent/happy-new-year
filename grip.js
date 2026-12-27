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
    cube = new T.BoxGeometry(),
    mats = new Map();
  const red = 0xc92217,
    gold = 0xfbbb44,
    ink = 0x281626,
    wool = 0x273351;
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
  // 写实手部：生图绿幕抠图立体手（手指关节/指甲/棉袄袖口，夜晚调色）
  const handTex = {};
  function hand(left) {
    const root = group(scene);
    const name = left ? "hand-left" : "hand-right";
    if (!handTex[name])
      handTex[name] = new T.TextureLoader().load(window.REAL_ASSETS[name]);
    // 左手捏香：原点=捏香处；右手握炮：原点=炮筒中心，炮道具叠在手前
    const W = left ? 205 : 252, H = left ? 299 : 237;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(W, H),
      new T.MeshBasicMaterial({ map: handTex[name], alphaTest: 0.35,
        transparent: true }),
    );
    // 右手为空拳（无烘焙炮筒）：拳心对原点，z 在道具前，手指压住道具底部
    mesh.position.set(left ? -W * 0.13 : W * 0.3, left ? -H * 0.16 : -H * 0.3,
      left ? 6 : -9);
    root.add(mesh);
    return { root, mesh, fingers: [] };
  }
  const right = hand(false),
    left = hand(true),
    props = [];
  // 第十轮：拎炮真实感——捏点=原点，绳子绷直受力，绳结压在炮身顶部
  // 接触点用包围盒对齐（修 v15 绳与炮身的距离感），摆动走单摆物理
  function prop(i) {
    const g = group(scene);
    if(i===1){
      rod(g,5,-16,-42,134,1.55,0x574937,-15);
      rod(g,-17,55,-42,134,2.9,0x968767,-15);
      piece(g,sphere,0xf6ca63,-42,134,-15,3,4,3);
      return g;
    }
    const swing = group(g); // 摆动枢轴=手指捏绳处
    const ropeMat = new T.MeshPhongMaterial({ color: 0xb51d14,
      shininess: 18, specular: 0x662211 });
    const ROPE = 30; // 绳长：捏点到炮顶
    const rope = new T.Mesh(new T.CylinderGeometry(2.4, 2.4, ROPE, 7), ropeMat);
    rope.position.set(0, -ROPE / 2, 0);
    swing.add(rope);
    // 绳子第二股：微微分叉到炮身两侧，像提绳
    for (const sx of [-1, 1]) {
      const strand = new T.Mesh(
        new T.CylinderGeometry(1.5, 1.5, ROPE * 0.72, 6), ropeMat);
      strand.position.set(sx * 5.5, -ROPE * 0.66, 0);
      strand.rotation.z = sx * 0.3;
      swing.add(strand);
    }
    const knot = new T.Mesh(new T.SphereGeometry(5.5, 10, 8), ropeMat);
    knot.position.set(0, -ROPE, 0);
    knot.scale.set(1.15, 0.8, 1.15);
    swing.add(knot);
    if (window.MODELS) {
      const m = MODELS.buildItem(i);
      const sc = [72, 80, 76, 76, 66, 76, 62, 72, 72, 72, 76, 76][i];
      m.scale.setScalar(sc);
      m.rotation.y = -0.35;
      swing.add(m);
      // 包围盒对齐：炮身顶部正好顶住绳结，水平中心对准捏点垂线
      const bb = new T.Box3().setFromObject(m);
      m.position.x -= (bb.min.x + bb.max.x) / 2;
      m.position.y += -ROPE - bb.max.y + 3; // 绳结压进炮顶 3px，无悬空
      m.position.z -= (bb.min.z + bb.max.z) / 2;
    }
    g.userData.swing = swing;
    g.userData.pend = { a: 0, v: 0, ax: 0, vx: 0, last: 0 };
    return g;
  }
  let motionSpeed = 0, motionTurn = 0, nightK = 0.85;
  let w,
    h,
    was = false;
  return {
    reset(W, H) {
      if (W !== w || H !== h) {
        w = W;
        h = H;
        renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
        renderer.setSize(w, h, false);
        eye.right = w;
        eye.bottom = -h;
        eye.updateProjectionMatrix();
      }
      right.root.visible = left.root.visible = false;
      fire.intensity = 0;
      props.forEach((o) => (o.visible = false));
    },
    hand(x, y, l, u, open, id) {
      const { root } = l ? left : right;
      root.visible = true;
      const tray = [7,8,10,11].includes(id);
      const wide = id===9 || id===6;
      root.position.set(x+(tray?17:wide?10:0)*u,-y-(tray?39:wide?15:0)*u,l?70:tray?40*u:wide?18*u:0);
      root.scale.set(u, u, u);
      root.rotation.z = (l ? 0.04 : -0.05) + open * 0.38;
      root.position.y -= open * 26 * u;
      if (l) {
        fire.position.set(x + 40 * u, -y + 101 * u, 100); // 香头尖端
        fire.intensity = 1.4;
      }
    },
    setMotion(speed, turn) {
      motionSpeed = speed || 0;
      motionTurn = turn || 0;
    },
    setNight(k) {
      nightK = Math.max(0, Math.min(1, k));
      sun.intensity = 0.95 - 0.35 * nightK;
      sun.color.setHex(nightK > 0.5 ? 0xffc9a0 : 0xffe3c2);
    },
    item(i, x, y, u, spin) {
      const o = props[i] || (props[i] = prop(i));
      o.visible = true;
      if(i===1){
        o.position.set(x,-y,0);
        o.scale.setScalar(u);
        return;
      }
      // 捏点对齐右手手指：手图拳心在原点右侧，绳垂线落在指缝
      o.position.set(x + 20 * u, -y - 34 * u, 6);
      o.scale.setScalar(u * 1.22);
      o.rotation.z = 0;
      // 单摆：重力回复 + 阻尼，走路/转身给激励，重量感摆动
      const pd = o.userData.pend, tNow = performance.now() / 1000;
      const dt = Math.min(0.05, pd.last ? tNow - pd.last : 0.016);
      pd.last = tNow;
      const walkKick = Math.sin(tNow * 10) * motionSpeed * 1.9;
      pd.v += (-26 * Math.sin(pd.a) - 2.6 * pd.v + walkKick +
        motionTurn * 7) * dt;
      pd.a += pd.v * dt;
      pd.vx += (-30 * Math.sin(pd.ax) - 3.1 * pd.vx +
        Math.cos(tNow * 10) * motionSpeed * 1.1) * dt;
      pd.ax += pd.vx * dt;
      if (o.userData.swing) {
        o.userData.swing.rotation.z = spin + pd.a * 0.16 +
          Math.sin(tNow * 2.1 + i) * 0.012;
        o.userData.swing.rotation.x = pd.ax * 0.12;
      }
    },
    draw() {
      const visible =
        right.root.visible || left.root.visible || props.some((o) => o.visible);
      if (visible || was) renderer.render(scene, eye);
      was = visible;
    },
  };
}
