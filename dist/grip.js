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
  function hand(left) {
    const root = group(scene),
      arm = group(root, 7, -7, -12);
    arm.rotation.z = 0.61;
    for (let j = 0; j < 10; j++) {
      const w = Math.min(54, 38 + j * 4);
      piece(
        arm,
        sphere,
        j % 2 ? 0x991521 : 0xad1b23,
        0,
        -75 - j * 39,
        0,
        w,
        58,
        w,
      );
      piece(arm, tube, 0x821921, 0, -95 - j * 39, 0, w * 0.96, 2, w * 0.96);
    }
    piece(arm, tube, 0x941a21, 0, -680, 0, 52, 510, 52);
    for (let j = 0; j < 10; j++)
      piece(
        arm,
        tube,
        j === 6 ? gold : ink,
        0,
        -19 - j * 3,
        0,
        28 + j * 0.59,
        3.4,
        28 + j * 0.59,
      );
    piece(root, sphere, wool, 10, 0, -8, 28, 34, 19, 0.32);
    const fingers = [];
    for (let j = 0; j < 4; j++) {
      const joint = group(root, -16 + j * 1.7, 19 - j * 12, 2);
      fingers.push(joint);
      piece(joint, sphere, wool, -3, 0, 4, 10, 7.7, 14);
      piece(joint, sphere, 0x344363, 5, -1, 15, 15 - j, 7.1, 8, -0.1);
      for (let a = 0; a < 4; a++)
        piece(
          joint,
          sphere,
          0x516587,
          1 + a * 3,
          -0.7,
          22,
          0.47,
          4,
          0.65,
          -0.25,
        );
    }
    piece(root, sphere, 0x354262, 15, 10, 27, 11, 23, 11, 0.72);
    piece(root, sphere, 0x414e68, 5, 22, 29, 10, 12, 10, 0.75);
    if (left) rod(root, 0, 0, -52, 47, 1.9, 0xffcc76, 1);
    return { root, fingers };
  }
  const right = hand(false),
    left = hand(true),
    props = [];
  const atlas = new T.TextureLoader().load("assets/items.webp");
  function prop(i) {
    const g = group(scene);
    if (i === 0) {
      piece(g, sphere, 0xffedc2, 0, 28, 0, 10, 13, 10);
      rod(g, 0, 35, -5, 49, 3, 0xe7c489);
      return g;
    }
    if (i === 1) {
      rod(g, 5, -16, -42, 134, 1.45, 0x564136);
      rod(g, -18, 58, -42, 134, 2.8, 0xb4a289);
      return g;
    }
    const rack = [7, 8, 10, 11].includes(i);
    const body = group(g);
    body.rotation.x = 0.18;
    if (rack) {
      piece(body, cube, red, 0, 21, -5, 81, 76, 64);
      body.rotation.y = -0.21;
      for (let j of [-12, 53]) piece(body, cube, gold, 0, j, -5, 82, 3, 65);
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          piece(body, tube, gold, a * 25, 60, b * 20 - 5, 10, 3, 10);
          piece(body, tube, ink, a * 25, 62, b * 20 - 5, 8, 2, 8);
        }
      const tex = atlas.clone();
      tex.repeat.set(0.25, 1 / 3);
      tex.offset.set((i % 4) / 4, (2 - Math.floor(i / 4)) / 3);
      const label = new T.Mesh(
        new T.PlaneGeometry(55, 55),
        new T.MeshBasicMaterial({ map: tex, transparent: true }),
      );
      label.position.set(0, 21, 28);
      body.add(label);
      g.userData.label = tex;
    } else if (i === 6) {
      for (let j = 0; j < 12; j++) {
        const s = j % 2 ? 1 : -1;
        const firecracker = group(body, s * 14, 55 - j * 6, 0);
        firecracker.rotation.z = s * 1.14;
        piece(firecracker, tube, red, 0, 0, 0, 6, 29, 6);
        for (let a of [-11, 11])
          piece(firecracker, tube, gold, 0, a, 0, 6.3, 2, 6.3);
      }
    } else {
      const r = i === 9 ? 23 : i === 5 ? 17 : i === 4 ? 6 : 11;
      piece(body, tube, red, 0, 23, 0, r, 89, r);
      for (let y of [-15, 31, 52, 59])
        piece(body, tube, gold, 0, y, 0, r + 0.4, 2, r + 0.4);
      if (i === 9)
        for (let a = 0; a < 7; a++) {
          let x = a ? Math.cos(a * 1.047) * 14 : 0,
            z = a ? Math.sin(a * 1.047) * 14 : 0;
          piece(body, tube, gold, x, 68, z, 7, 4, 7);
          piece(body, tube, ink, x, 70, z, 5, 1, 5);
        }
      if (i === 2)
        for (let d of [-1, 1])
          piece(body, sphere, 0xffcd4b, d * 16, 42, 0, 13, 6, 3, d * 0.45);
      if (i === 3) { // 地老鼠：与地上模型同款鼠耳+尾巴
        for (let d of [-1, 1])
          piece(body, sphere, 0x8a8f9e, d * 7, 72, 0, 6, 6, 2.4);
        rod(body, 8, -14, 26, -22, 1.4, 0xd9a0a8);
      }
      if (i === 4)
        piece(body, new T.ConeGeometry(11, 18, 12), red, 0, 72, 0, 1, 1, 1);
    }
    rod(g, 0, 55, -9, 80, 1.7, 0x513925);
    rod(g, -9, 80, -28, 83, 1.7, 0xffbe58);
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
      const { root, fingers } = l ? left : right;
      root.visible = true;
      const tray = [7,8,10,11].includes(id);
      const wide = id===9 || id===6;
      root.position.set(x+(tray?17:wide?10:0)*u,-y-(tray?39:wide?15:0)*u,l?70:tray?40*u:wide?18*u:0);
      root.scale.set(l ? -u : u, u, u);
      fingers.forEach((f, j) => (f.rotation.y = open * (1.3 - j * 0.12)));
      if (l) {
        fire.position.set(x + 52 * u, -y + 47 * u, 100);
        fire.intensity = 1.4;
      }
    },
    item(i, x, y, u, spin) {
      const o = props[i] || (props[i] = prop(i));
      o.visible = true;
      o.position.set(x, -y, 0);
      o.scale.setScalar(u);
      o.rotation.z = spin;
      const tex = o.userData.label;
      if (tex && atlas.image && !tex.userDataReady) {
        tex.image = atlas.image;
        tex.needsUpdate = true;
        tex.userDataReady = true;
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
