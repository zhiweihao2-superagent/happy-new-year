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
  // 第八轮：手持鞭炮=小卖铺商品图同一张抠图，十字片给体积，换哪种手上就是哪种
  const itemRatio = [0.453, 0.57, 0.747, 0.503, 0.297, 0.701,
    0.563, 0.482, 0.802, 0.763, 0.75, 0.688];
  const itemH = [100, 158, 128, 134, 156, 108, 146, 118, 118, 134, 124, 128];
  const itemTex = {};
  function prop(i) {
    const g = group(scene);
    if (!itemTex[i])
      itemTex[i] = new T.TextureLoader().load(window.REAL_ASSETS["item-" + i]);
    const h = itemH[i], w = h * itemRatio[i];
    const cy = i === 1 ? 55 : h / 2 - 40; // 引线尖端约在 y=83~86，仙女棒尖 134
    const front = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: itemTex[i], alphaTest: 0.4,
        transparent: true, side: T.DoubleSide }),
    );
    front.position.set(4, cy, 0);
    front.rotation.y = -0.14;
    g.add(front);
    const side = new T.Mesh(
      new T.PlaneGeometry(w * 0.6, h),
      new T.MeshBasicMaterial({ map: itemTex[i], alphaTest: 0.4,
        transparent: true, side: T.DoubleSide, color: 0x93a0b4 }),
    );
    side.position.set(4, cy, -3);
    side.rotation.y = Math.PI / 2 - 0.14;
    g.add(side);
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
      o.position.set(x, -y, 0);
      o.scale.setScalar(u);
      o.rotation.z = spin;
    },
    draw() {
      const visible =
        right.root.visible || left.root.visible || props.some((o) => o.visible);
      if (visible || was) renderer.render(scene, eye);
      was = visible;
    },
  };
}
