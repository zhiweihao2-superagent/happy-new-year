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
  // 第九轮：手持鞭炮=商店旧图同形状 3D 模型，红绳拎着垂在手下
  function prop(i) {
    const g = group(scene);
    const swing = group(g); // 摆动枢轴在捏绳处（原点）
    // 红绳：从手指捏点垂到炮身顶部
    const rope = new T.Mesh(
      new T.CylinderGeometry(2.2, 2.2, 34, 6),
      new T.MeshBasicMaterial({ color: 0xc22218 }));
    rope.position.set(2, -17, 0);
    swing.add(rope);
    const knot = new T.Mesh(new T.SphereGeometry(5, 10, 8),
      new T.MeshBasicMaterial({ color: 0xc22218 }));
    knot.position.set(2, -34, 0);
    swing.add(knot);
    if (window.MODELS) {
      const m = MODELS.buildItem(i);
      const sc = [72, 80, 76, 76, 66, 76, 62, 72, 72, 72, 76, 76][i];
      m.scale.setScalar(sc);
      m.position.set(2, -30 - sc * 0.62, 0); // 炮身垂在绳下，入镜可见
      m.rotation.y = -0.35;
      swing.add(m);
    }
    g.userData.swing = swing;
    return g;
  }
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
    item(i, x, y, u, spin) {
      const o = props[i] || (props[i] = prop(i));
      o.visible = true;
      o.position.set(x, -y + 46 * u, 0); // 拎高入镜，不被底部按钮挡
      o.scale.setScalar(u);
      o.rotation.z = 0;
      // 拎着轻摆：走路/呼吸摆动 + 投掷旋转
      if (o.userData.swing)
        o.userData.swing.rotation.z =
          spin + Math.sin(performance.now() / 420 + i) * 0.07;
    },
    draw() {
      const visible =
        right.root.visible || left.root.visible || props.some((o) => o.visible);
      if (visible || was) renderer.render(scene, eye);
      was = visible;
    },
  };
}
