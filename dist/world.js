"use strict";
function buildVillage(host) {
  const T = window.THREE,
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "low-power",
    });
  host.appendChild(renderer.domElement);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(74, 1, 0.045, 88);
  cam.rotation.order = "YXZ";
  const fill = new T.HemisphereLight(0xffebdf, 0xb9bce8, 0.82),
    sun = new T.DirectionalLight(0xffb885, 0.61);
  sun.position.set(-6, 7, -8);
  const flash = new T.PointLight(0xff8833, 0, 14),
    lamp = new T.PointLight(0xff6d18, 1.7, 5);
  lamp.position.set(0, 2, -5);
  scene.add(fill, sun, flash, lamp);
  scene.fog = new T.FogExp2(0xc9a58f, 0.03);
  const sky = new T.Mesh(
    new T.SphereGeometry(60, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: { value: 0 } },
      vertexShader:
        "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir; uniform float night;
 void main(){vec3 d=normalize(dir);float h=max(0.,d.y);
 vec3 sunset=mix(vec3(.82,.55,.38),vec3(.62,.45,.52),smoothstep(.03,.23,h));
 sunset=mix(sunset,vec3(.20,.24,.42),smoothstep(.13,.68,h));
 vec3 deep=mix(vec3(.30,.30,.46),vec3(.035,.05,.13),smoothstep(0.,.51,h));
 vec3 p=mix(sunset,deep,night);
 float star=fract(sin(dot(floor(d.xy*460.),vec2(27.1,73.7)))*4312.);
 p+=step(.9985,star)*.6*smoothstep(.2,.65,h);
 gl_FragColor=vec4(p,1.);}`,
    }),
  );
  scene.add(sky);
  let seed = 33;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function canvas(size, draw) {
    let c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size);
    let map = new T.CanvasTexture(c);
    return map;
  }
  const brickMap = canvas(512, (c, n) => {
    c.fillStyle = "#875851";
    c.fillRect(0, 0, n, n);
    for (let y = 0; y < 16; y++)
      for (let x = -1; x < 8; x++) {
        let i = x * 64 + (y % 2) * 32,
          j = y * 32;
        c.fillStyle = ["#a45136", "#994738", "#aa5842", "#9e523c", "#8b4641"][
          Math.floor(rand() * 5)
        ];
        c.fillRect(i, j, 62, 30);
        c.fillStyle = "#edaf8655";
        c.fillRect(i, j, 62, 2);
        c.fillStyle = "#31111655";
        c.fillRect(i, j + 28, 62, 2);
      }
    for (let n = 0; n < 15000; n++) {
      c.fillStyle = rand() < 0.5 ? "#ffdfc91a" : "#33121a29";
      c.fillRect(rand() * 512, rand() * 512, 3, 2);
    }
  });
  const ice = canvas(512, (c, n) => {
    c.fillStyle = "#c7d2ee";
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 2400; i++) {
      c.fillStyle = rand() < 0.5 ? "#7077a212" : "#ffffff29";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n, rand() * 24, rand() * 6, 0, 0, 6.29);
      c.fill();
    }
  });
  ice.wrapS = ice.wrapT = T.RepeatWrapping;
  ice.repeat.set(9, 9);
  const fade = canvas(128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.4, "#ffffff6a");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

  // 程序化材质纹理：木纹 / 石面 / 雪面 / 瓦顶，与生图贴图统一夜晚色调
  const woodMap = canvas(256, (c, n) => {
    c.fillStyle = "#6e4630"; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = i % 2 ? "#59351f88" : "#86603f88";
      c.lineWidth = 1 + rand() * 3;
      c.beginPath();
      let y = rand() * n;
      c.moveTo(0, y);
      c.bezierCurveTo(n * 0.3, y + rand() * 8 - 4, n * 0.7, y + rand() * 8 - 4, n, y);
      c.stroke();
    }
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = rand() < 0.5 ? "#2e1a0e22" : "#c99a6a22";
      c.fillRect(rand() * n, rand() * n, 3, 1.5);
    }
  });
  const stoneMap = canvas(256, (c, n) => {
    c.fillStyle = "#7d766f"; c.fillRect(0, 0, n, n);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
      c.fillStyle = ["#8a8178", "#756c64", "#948a7e", "#6d645c"][Math.floor(rand() * 4)];
      c.beginPath();
      c.ellipse(x * 86 + 43 + rand() * 8, y * 64 + 32, 40, 29, 0, 0, 6.29);
      c.fill();
    }
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = rand() < 0.5 ? "#3a342e26" : "#e8e2d626";
      c.fillRect(rand() * n, rand() * n, 2.5, 2);
    }
    for (let i = 0; i < 26; i++) { // 雪渍
      c.fillStyle = "#dfe8f455";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n, 12 + rand() * 30, 5 + rand() * 9, rand(), 0, 6.29);
      c.fill();
    }
  });
  const snowMap = canvas(256, (c, n) => {
    c.fillStyle = "#dde6f2"; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = rand() < 0.5 ? "#b9c6dc33" : "#ffffff40";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n, 8 + rand() * 34, 4 + rand() * 12, rand() * 3, 0, 6.29);
      c.fill();
    }
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = "#ffffff66";
      c.fillRect(rand() * n, rand() * n, 1.4, 1.4);
    }
  });
  const roofMap = canvas(256, (c, n) => {
    c.fillStyle = "#4c3a3c"; c.fillRect(0, 0, n, n);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = ["#5a4446", "#463336", "#635052", "#3f3036"][Math.floor(rand() * 4)];
      c.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
      c.fillStyle = "#dfe8f438";
      c.fillRect(x * 32 + 1, y * 32 + 1, 30, 5);
    }
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = rand() < 0.5 ? "#1e141826" : "#cbb8b022";
      c.fillRect(rand() * n, rand() * n, 2.5, 2);
    }
  });
  for (const t of [woodMap, stoneMap, snowMap, roofMap]) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
  }
  // 生图景物贴图（雪地路面 / 冰河），镜像平铺防接缝
  const tintMats = []; // 随黄昏->夜晚统一压暗的材质 {mat, base:Color, night:倍率}
  function regTint(mat, night) {
    tintMats.push({ mat, base: mat.color.clone(), night });
    return mat;
  }
  function realTex(name, rx, ry) {
    const t = new T.TextureLoader().load(window.REAL_ASSETS[name], () => {
      prev = null;
    });
    t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  }
  function sign(txt, w = 256) {
    return canvas(w, (c, n) => {
      c.fillStyle = "#b22117";
      c.fillRect(0, 0, n, n);
      c.strokeStyle = "#ffba55";
      c.lineWidth = 6;
      c.strokeRect(9, 9, n - 18, n - 18);
      c.fillStyle = "#ffe5a1";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = n * 0.77 + "px Brush,serif";
      c.fillText(txt, n / 2, n * 0.53);
    });
  }
  const solid = new T.MeshLambertMaterial({ vertexColors: true }),
    lit = new T.MeshBasicMaterial({ vertexColors: true }),
    brick = new T.MeshLambertMaterial({ map: brickMap, vertexColors: true }),
    ground = regTint(new T.MeshBasicMaterial({
      map: realTex("ground", 13, 13), vertexColors: true }), 0.52),
    riverMat = regTint(new T.MeshBasicMaterial({
      map: realTex("river", 5, 1), vertexColors: true }), 0.6),
    woodMat = new T.MeshLambertMaterial({ map: woodMap, vertexColors: true }),
    stoneMat = new T.MeshLambertMaterial({ map: stoneMap, vertexColors: true }),
    snowMat = new T.MeshLambertMaterial({ map: snowMap, vertexColors: true }),
    roofMat = new T.MeshLambertMaterial({ map: roofMap, vertexColors: true }),
    fu = new T.MeshBasicMaterial({ map: sign("福"), vertexColors: true });
  // 写实建筑立面：生图砖房正立面贴到每栋房子临街面，各户色调微差
  const facadeTex = new T.TextureLoader().load(window.REAL_ASSETS.facade, () => {
    facadeMats.forEach((mt) => (mt.needsUpdate = true));
    prev = null;
  });
  const facadeMats = [0xffffff, 0xf3e4d2, 0xdfe6f2, 0xf7ecd9, 0xe9d8c8].map(
    (tint) =>
      regTint(new T.MeshBasicMaterial({
        map: facadeTex, color: tint, vertexColors: true }), 0.58),
  );
  let houseCount = 0;
  const shadow = new T.MeshBasicMaterial({
    map: fade,
    transparent: true,
    depthWrite: false,
    color: 0x291337,
    opacity: 0.63,
    vertexColors: true,
  });
  const glow = new T.SpriteMaterial({
    map: fade,
    color: 0xff6b1f,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.42,
  });
  const groups = new Map(),
    cube = new T.BoxGeometry(),
    orb = new T.SphereGeometry(1, 12, 8),
    cylinder = new T.CylinderGeometry(1, 1, 1, 12),
    plane = new T.PlaneGeometry(),
    cone = new T.ConeGeometry(1, 1, 9);
  const m = new T.Matrix4(),
    v = new T.Vector3();
  function put(
    g,
    x,
    y,
    z,
    a,
    b,
    d,
    color,
    rx = 0,
    ry = 0,
    rz = 0,
    mat = solid,
  ) {
    if (!groups.has(mat))
      groups.set(mat, { pos: [], normal: [], uv: [], cols: [], index: [] });
    let bucket = groups.get(mat),
      base = bucket.pos.length / 3;
    let q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ"));
    m.compose(new T.Vector3(x, y, z), q, new T.Vector3(a, b, d));
    let normal = new T.Matrix3().getNormalMatrix(m),
      col = new T.Color(color);
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m);
      bucket.pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(g.attributes.normal, i)
        .applyMatrix3(normal)
        .normalize();
      bucket.normal.push(v.x, v.y, v.z);
      bucket.cols.push(col.r, col.g, col.b);
      bucket.uv.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i));
    }
    for (let i = 0; i < g.index.count; i++)
      bucket.index.push(g.index.getX(i) + base);
  }
  const box = (...args) => put(cube, ...args),
    ball = (...args) => put(orb, ...args),
    cyl = (...args) => put(cylinder, ...args);
  const snow = 0xaebdd4,
    brown = 0x5b2921,
    red = 0xd62013,
    gold = 0xffb52e,
    white = 0xffffff;
  function shade(x, z, w, h) {
    put(plane, x, 0.009, z, w, h, 1, white, -Math.PI / 2, 0, 0, shadow);
  }
  function light(x, y, z, r) {
    let s = new T.Sprite(glow);
    s.position.set(x, y, z);
    s.scale.set(r, r, 1);
    scene.add(s);
  }
  function lantern(x, y, z, r) {
    cyl(x, y + r * 1.6, z, 0.012, r * 2, 0.012, brown);
    ball(x, y, z, r, r * 1.13, r, 0xc22e1c, 0, 0, 0, lit);
    for (let j = -3; j <= 3; j++)
      cyl(
        x,
        y + j * 0.24 * r,
        z,
        r * Math.sqrt(1 - j * j * 0.048) + 0.005,
        0.013,
        r * Math.sqrt(1 - j * j * 0.048) + 0.005,
        0xc02313,
      );
    for (let a of [-1, 1])
      cyl(
        x,
        y + a * r * 1.09,
        z,
        r * 0.49,
        0.067,
        r * 0.49,
        gold,
        0,
        0,
        0,
        lit,
      );
    cyl(
      x,
      y - r * 1.65,
      z,
      r * 0.14,
      r * 0.95,
      r * 0.14,
      0xff8b16,
      0,
      0,
      0,
      lit,
    );
    light(x, y, z + 0.04, 4.6 * r);
  }
  const colliders = [];
  function block(x, z, w, d) {
    colliders.push([
      x - w / 2 - 0.26,
      x + w / 2 + 0.26,
      z - d / 2 - 0.26,
      z + d / 2 + 0.26,
    ]);
  }
  box(0, -0.11, -10, 86, 0.22, 94, white, 0, 0, 0, ground);
  function roof(x, h, z, w, d, yaw) {
    for (let i of [-1, 1]) {
      let t = i * d * 0.25,
        angle = i * 0.45;
      box(
        x + t * Math.sin(yaw),
        h,
        z + t * Math.cos(yaw),
        w,
        0.19,
        d * 0.565,
        white,
        angle,
        yaw,
        roofMat,
      );
      box(
        x + t * Math.sin(yaw),
        h + 0.154,
        z + t * Math.cos(yaw),
        w + 0.08,
        0.15,
        d * 0.57,
        snow,
        angle,
        yaw,
        snowMat,
      );
    }
    box(x, h + d * 0.125 + 0.11, z, w + 0.25, 0.23, 0.22, 0x463236, 0, yaw);
    box(x, h + d * 0.125 + 0.24, z, w + 0.27, 0.1, 0.22, snow, 0, yaw);
  }
  function house(x, z, yaw) {
    const s = Math.sin(yaw),
      c = Math.cos(yaw),
      X = (u, b) => x + u * c + s * b,
      Z = (u, b) => z - u * s + c * b;
    function beam(u, y, b, w, h, d, color, mat) {
      box(X(u, b), y, Z(u, b), w, h, d, color, 0, yaw, 0, mat);
    }
    beam(0, 1.57, 0, 7, 3.14, 4, white, brick);
    roof(x, 3.56, z, 7.8, 5, yaw);
    if (Math.abs(x) < 13)
      block(x, z, Math.abs(c) > 0.5 ? 7 : 4, Math.abs(c) > 0.5 ? 4 : 7);
    beam(0, 0.21, 2.08, 7.1, 0.42, 0.19, 0x54434a);
    beam(0, 2.94, 2.07, 7.4, 0.18, 0.33, brown);
    // 写实立面整面贴图（砖墙、木门、窗花、春联、雪檐都在图里）
    put(
      plane,
      X(0, 2.04),
      1.57,
      Z(0, 2.04),
      7,
      3.14,
      1,
      white,
      0,
      yaw,
      0,
      facadeMats[houseCount++ % facadeMats.length],
    );
    for (let a of [-1, 1])
      lantern(X(a * 1.25, 2.6), 2.57, Z(a * 1.25, 2.6), 0.225);
    shade(x, z, 10, 10);
  }
  for (let side of [-1, 1]) {
    for (let z of [4, -3, -13, -21, -31])
      house(side * 8, z, (-side * Math.PI) / 2);
    box(side * 3.8, 1, -6, 4.7, 2, 0.42, white, 0, 0, 0, brick);
    block(side * 3.8, -6, 4.7, 0.42);
    box(side * 3.8, 2.09, -6, 4.78, 0.19, 0.58, snow);
    box(side * 1.52, 1.54, -6, 0.55, 3.08, 0.75, white, 0, 0, 0, brick);
    box(side * 1.52, 1.52, -5.6, 0.26, 2.55, 0.06, red);
    lantern(side * 1.52, 2.6, -5.21, 0.3);
    box(side * 1.21, 1.37, -6.46, 0.17, 2.74, 1.3, 0x8d291d, 0, side * 0.19);
    for (let k = 0; k < 5; k++)
      box(
        side * 1.52,
        0.56 + k * 0.36,
        -5.54,
        0.12,
        0.12,
        0.04,
        gold,
        0,
        0,
        0.78,
      );
  }
  roof(0, 3.24, -6, 4.6, 1.8, 0);
  house(0, 9.6, Math.PI);
  for (let i = -14; i <= 14; i++) {
    if (Math.abs(i * 0.63) < 2.3) continue; // 村街尽头门洞：上坡去河边
    box(i * 0.63, 0.55, -36.8, 0.17, 1.15, 0.15, brown);
    box(i * 0.63, 1.15, -36.8, 0.18, 0.1, 0.18, snow);
  }
  for (let y of [0.36, 0.93]) for (let sd of [-1, 1])
    box(sd * 5.6, y, -36.85, 6.6, 0.12, 0.1, brown);
  for (let sd of [-1, 1]) {
    cyl(sd * 2.35, 1.25, -36.8, 0.09, 2.5, 0.09, brown);
    lantern(sd * 2.35, 2.35, -36.55, 0.24);
    ball(sd * 2.6, 0.12, -36.4, 0.85, 0.34, 0.7, 0xb4c2da, 0, sd, 0, snowMat);
  }
  put(plane, 0, 3.35, -36.75, 1.25, 0.42, 1, white, 0, 0, 0,
    new T.MeshBasicMaterial({ map: sign("河边", 256), vertexColors: true }));
  for (let side of [-1, 1]) {
    let x = side * 1.94;
    cyl(x, 1.07, -13, 0.065, 2.14, 0.065, brown);
    block(x, -13, 0.12, 0.12);
    box(x, 1.74, -13, 1.06, 0.52, 0.094, brown);
    box(x, 2.025, -13, 1.08, 0.08, 0.14, snow);
    box(x, 1.75, -12.939, 0.66, 0.056, 0.05, gold, 0, 0, 0, lit);
    for (let d of [-1, 1])
      box(
        x + 0.245 * side,
        1.75 + d * 0.077,
        -12.93,
        0.26,
        0.06,
        0.04,
        gold,
        0,
        0,
        -d * side * 0.69,
        lit,
      );
    shade(x, -13, 0.8, 0.8);
  }
  for (let i = -14; i <= 14; i++) {
    let x = i * 0.36,
      y = 3.95 + x * x * 0.057;
    box(x, y, 0.3, 0.38, 0.019, 0.023, brown, 0, 0, x * 0.114);
    if (i % 3 === 0 && i !== 0) lantern(x, y - 0.52, 0.3, 0.194);
  }
  for (let z of [-10, -17, -21]) {
    for (let i = -5; i <= 5; i++) {
      let h = 3.6 + 0.045 * i * i;
      box(i, h, z, 1.05, 0.031, 0.032, brown, 0, 0, i * 0.09);
      if (i % 2 === 0) lantern(i, h - 0.45, z, 0.22);
    }
  }
  for (let i = 0; i < 54; i++) {
    let a = i * 2.4,
      r = 46 + rand() * 7,
      x = r * Math.cos(a),
      z = r * Math.sin(a) - 12;
    if (z > -34) put(cone, x, 0, z, 17, 9 + rand() * 11, 17, 0x4b4c63);
  }
  // 冬树立牌（生图抠图）在下方 NPC 段统一创建并朝向玩家
  const treeSpots = [];
  for (let i = 0; i < 30; i++) {
    let z = 8 - rand() * 46,
      x = (rand() < 0.5 ? -1 : 1) * (9.5 + rand() * 6);
    treeSpots.push([x, z, 5.2 + rand() * 3.2, i % 3]);
  }
  treeSpots.push([-6.4, -35.5, 6.4, 0], [6.6, -35.8, 7.1, 1],
    [-7.2, 6.5, 5.8, 2], [7.4, 5.5, 6.2, 0]);
  for (let i = 0; i < 300; i++) {
    let x = rand() * 10 - 5,
      z = rand() * 36 - 30;
    if (i < 125)
      box(x, 0.015, z, 0.055, 0.013, 0.102, i % 2 ? red : gold, 0, rand() * 3);
    else {
      // 墙边雪堆：多瓣不规则堆叠，雪面纹理+蓝灰阴影+脏雪层次，与地面衔接
      const px = Math.sign(x) * (4.35 + rand() * 1.15);
      for (let j = 0; j < 4; j++)
        ball(px + (rand() - 0.5) * 0.85, 0.02 + j * 0.045,
          z + (rand() - 0.5) * 1.15,
          0.55 + rand() * 0.75, 0.17 + rand() * 0.24, 0.55 + rand() * 0.6,
          [0x9fb0cc, 0xb4c2da, 0xa7b8d2, 0xc3cfe2][j % 4],
          0, rand() * 3, 0, snowMat);
      ball(px, 0.3 + rand() * 0.14, z, 0.42 + rand() * 0.4,
        0.2 + rand() * 0.16, 0.45, 0xd7e0ee, 0, rand() * 3, 0, snowMat);
      for (let j = 0; j < 3; j++) // 脏雪/土粒
        ball(px + (rand() - 0.5) * 1.1, 0.05, z + (rand() - 0.5) * 1.3,
          0.16 + rand() * 0.2, 0.05, 0.14, j ? 0x8d94a8 : 0x77685e,
          0, rand() * 3, 0, snowMat);
    }
  }
  for (let i = 0; i < 76; i++)
    ball(
      ((i % 2) - 0.5) * 0.28 + 0.2 * Math.sin(i * 0.28),
      0.004,
      6 - i * 0.52,
      0.092,
      0.006,
      0.17,
      0xb1bad2,
      0,
      i % 2 ? 0.16 : -0.16,
    );
  // Frosted plum branches and a tray of tangerines by the gate.
  function plum(x, z, dir) {
    block(x, z, 0.58, 0.58);
    shade(x, z, 1.7, 1.2);
    cyl(x, 1.22, z, 0.106, 2.44, 0.096, brown, 0, 0, dir * 0.06);
    for (let j = 0; j < 8; j++) {
      const d = j % 2 ? 1 : -1,
        a = 0.44 + (j % 3) * 0.21,
        h = 1.28 + j * 0.17,
        L = 1.1 + 0.43 * Math.sin(j * 5);
      for (let f = 0; f < 3; f++) {
        let t = (L * (f + 0.5)) / 3,
          u = x - dir * h * 0.06 + d * t * Math.sin(a),
          v = h + t * Math.cos(a);
        cyl(
          u,
          v,
          z,
          0.045 - f * 0.012,
          L / 3 + 0.05,
          0.038,
          brown,
          0,
          0,
          -d * a,
        );
        if (f === 0) continue;
        cyl(
          u + 0.1 * d,
          v + 0.14,
          z,
          0.017,
          0.38,
          0.017,
          brown,
          0,
          0,
          -d * 0.61,
        );
        for (let b = 0; b < 5; b++) {
          let dx = 0.08 * d + 0.124 * Math.sin(b * 9 + j),
            dy = 0.17 + 0.085 * Math.cos(b * 4 + f);
          ball(
            u + dx,
            v + dy,
            z + 0.02,
            0.046,
            0.044,
            0.038,
            b % 2 ? 0xdf3541 : 0xff8371,
          );
          ball(u + dx, v + dy + 0.022, z + 0.049, 0.02, 0.013, 0.016, gold);
        }
      }
    }
    for (let j = 0; j < 3; j++)
      ball(x + 0.19 * (j - 1), 0.07, z, 0.27, 0.17, 0.24, snow);
  }
  plum(-2.84, -3.66, 1);
  plum(3.6, -4.8, -1);
  for (const [x, z] of [
    [1.79, -3.75],
    [-1.8, -10.4],
    [2.6, -27.4],
  ]) {
    block(x, z, 0.96, 0.72);
    shade(x, z, 1.66, 1.2);
    for (let a of [-1, 1])
      for (let b of [-1, 1])
        box(
          x + a * 0.36,
          0.23,
          z + b * 0.24,
          0.09,
          0.46,
          0.09,
          brown,
          0,
          0,
          a * 0.1,
        );
    box(x, 0.46, z, 1, 0.09, 0.72, 0xaa4322);
    cyl(x, 0.55, z, 0.35, 0.09, 0.3, 0xd89249);
    for (let k = 0; k < 12; k++) {
      let r = k < 8 ? 0.234 : 0.108,
        X = x + r * Math.sin(k * 0.785),
        Z = z + r * Math.cos(k * 0.785),
        Y = k < 8 ? 0.65 : 0.77;
      ball(X, Y, Z, 0.084, 0.08, 0.084, 0xff790d);
      ball(X + 0.019, Y + 0.077, Z, 0.044, 0.014, 0.025, 0x41723a, 0, 0, 0.31);
    }
  }
  // The snowman's moving pieces stay separate from the static geometry.
  const sx = -1.63,
    sz = -0.4;
  block(sx, sz, 1.23, 1.23);
  shade(sx, sz, 2.7, 2.5);
  ball(sx, 0.57, sz, 0.72, 0.74, 0.72, snow, 0, 0, 0, snowMat);
  ball(sx, 1.52, sz, 0.51, 0.5, 0.51, snow, 0, 0, 0, snowMat);
  cyl(sx, 1.14, sz, 0.5, 0.19, 0.5, red);
  box(sx - 0.22, 0.88, sz + 0.61, 0.2, 0.68, 0.08, red, -0.45);
  for (let j of [-1, 1]) {
    ball(sx + j * 0.162, 1.62, sz + 0.47, 0.045, 0.052, 0.04, 0x23182a);
    cyl(sx + j * 0.79, 0.98, sz, 0.037, 1, 0.037, brown, 0, 0, -j * 0.94);
  }
  for (let j = -2; j <= 2; j++)
    ball(
      sx + j * 0.073,
      1.364 + 0.017 * j * j,
      sz + 0.47,
      0.024,
      0.024,
      0.024,
      brown,
    );
  for (let j = 0; j < 3; j++)
    ball(sx, 0.44 + j * 0.21, sz + 0.709, 0.045, 0.045, 0.045, brown);
  const hat = new T.Group(),
    nose = new T.Mesh(
      new T.ConeGeometry(0.07, 0.39, 10),
      new T.MeshLambertMaterial({ color: 0xff6210 }),
    );
  nose.position.set(sx, 1.52, sz + 0.62);
  nose.rotation.x = 1.56;
  scene.add(nose);
  for (let i = 0; i < 3; i++) {
    let piece = new T.Mesh(
      i === 2
        ? orb
        : new T.CylinderGeometry(
            i ? 0.38 : 0.51,
            i ? 0.43 : 0.51,
            i ? 0.31 : 0.13,
            22,
          ),
      new T.MeshLambertMaterial({ color: i === 1 ? 0xb21f27 : snow }),
    );
    piece.position.y = i * 0.186;
    if (i === 2) piece.scale.setScalar(0.109);
    hat.add(piece);
  }
  scene.add(hat);
  block(2.9, -1, 1.92, 1.3);
  shade(2.9, -1, 3.4, 2.4);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 6 - j; i++) {
      let x = 2.09 + i * 0.324 + j * 0.16,
        y = 0.18 + j * 0.294;
      cyl(x, y, -1, 0.16, 1.26, 0.16, white, 1.57, 0, 0, woodMat);
      cyl(x, y, -0.358, 0.136, 0.03, 0.136, 0xc77b41, 1.57);
      cyl(x, y, -0.339, 0.065, 0.03, 0.065, 0x994821, 1.57);
      ball(x, y + 0.116, -1, 0.163, 0.09, 0.63, snow);
    }
  for (let z of [1.2, -26]) {
    shade(1, z, 2, 1.5);
    block(1, z, 1.05, 0.66);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 2; i++)
        box(
          0.73 + i * 0.54,
          0.096 + j * 0.2,
          z,
          0.53,
          0.185,
          0.66,
          (i + j) % 2 ? 0xbd6145 : 0x984533,
        );
    box(1, 0.639, z, 1.12, 0.074, 0.7, snow);
  }

  // ---- 第二轮细节：年货摊、冰河石桥、生活道具、灯光倒影 ----
  const pool = new T.MeshBasicMaterial({
    map: fade, transparent: true, depthWrite: false,
    color: 0xff8b2a, opacity: 0.25,
    blending: T.AdditiveBlending, vertexColors: true,
  });
  function lightPool(x, z, w, d) {
    put(plane, x, 0.018, z, w, d, 1, white, -Math.PI / 2, 0, 0, pool);
  }
  // 每栋房子门前一滩暖光、石阶和门垫
  for (let side of [-1, 1])
    for (let z of [4, -3, -13, -21, -31]) {
      lightPool(side * 5.55, z, 2.6, 3.4);
      box(side * 5.82, 0.07, z, 0.55, 0.14, 1.7, 0x8b7d78);
      box(side * 5.45, 0.025, z, 0.7, 0.05, 1.25, 0xa52a20);
      // 烟囱（炊烟粒子在下方单独动画）
      box(side * 8.7, 4.65, z - 1.1, 0.52, 1.25, 0.52, white, 0, 0, 0, brick);
      box(side * 8.7, 5.32, z - 1.1, 0.62, 0.12, 0.62, snow);
    }
  // 年货摊（小卖铺对面，NPC 守摊）
  (function stall() {
    const x = 3.85, z = -19.3;
    block(x, z, 1.5, 2.7);
    shade(x, z, 3.2, 3.8);
    lightPool(x - 1.15, z, 2.4, 3.6);
    for (let a of [-1, 1]) for (let b of [-1, 1])
      cyl(x + a * 0.62, 1.05, z + b * 1.28, 0.045, 2.1, 0.045, brown);
    // 条纹棚布
    for (let i = 0; i < 7; i++)
      box(x - 0.12, 2.28 - Math.abs(i - 3) * 0.035, z - 1.35 + i * 0.45,
        1.85, 0.055, 0.47, i % 2 ? 0xf3e3c2 : red, 0, 0, 0.1);
    box(x - 0.25, 0.92, z, 0.95, 0.09, 2.65, 0xd8b490, 0, 0, 0, woodMat); // 柜台面
    box(x - 0.25, 0.45, z, 0.85, 0.85, 2.5, 0xb08a68, 0, 0, 0, woodMat);
    // 货品：橘子筐、糖罐、鞭炮捆、瓜子袋
    for (let j = 0; j < 3; j++) {
      cyl(x - 0.42, 1.03, z - 0.85 + j * 0.8, 0.3, 0.16, 0.3, 0xb07a3e);
      for (let k = 0; k < 7; k++)
        ball(x - 0.42 + Math.sin(k * 2.4) * 0.16, 1.16 + (k === 6 ? 0.11 : 0),
          z - 0.85 + j * 0.8 + Math.cos(k * 2.4) * 0.16,
          0.085, 0.08, 0.085, [0xff790d, 0xe23b2e, 0xf7c948][j]);
    }
    for (let j = 0; j < 5; j++) {
      cyl(x + 0.18, 1.14, z - 1.05 + j * 0.52, 0.13, 0.34, 0.13,
        [0xd62013, 0x227477, 0xffb52e, 0xd62013, 0x7a3b69][j]);
      cyl(x + 0.18, 1.34, z - 1.05 + j * 0.52, 0.14, 0.05, 0.14, gold);
    }
    for (let j = 0; j < 4; j++)
      box(x - 0.05, 0.22 + j * 0.17, z + 1.62, 0.62, 0.16, 0.5,
        [0xa52a20, 0xd62013, 0x7a4a2b, 0xa52a20][j], 0, j * 0.12);
    lantern(x - 0.85, 1.95, z - 1.25, 0.2);
    lantern(x - 0.85, 1.95, z + 1.25, 0.2);
    put(plane, x - 0.79, 1.62, z, 0.62, 0.62, 1, white, 0, -Math.PI / 2, 0,
      new T.MeshBasicMaterial({ map: sign("货"), vertexColors: true }));
  })();
  // 冰河 + 石桥（村口尽头，可走过桥）
  (function river() {
    box(0, 0.015, -32.7, 20, 0.03, 2.5, 0x8fa8c8, 0, 0, 0, riverMat);
    for (let i = 0; i < 46; i++) {
      let x = rand() * 17 - 8.5, z = -32.7 + (rand() - 0.5) * 1.9;
      box(x, 0.045, z, 0.5 + rand() * 1.4, 0.012, 0.045,
        i % 3 ? 0xffb35c : 0xff5a3c, 0, rand() * 0.5 - 0.25, 0, lit);
    }
    for (let side of [-1, 1]) {
      block(side * 5.6, -32.7, 8.8, 2.5);
      for (let i = 0; i < 9; i++)
        cyl(side * (1.6 + i * 0.85), 0.42, -31.62 + (i % 2) * 0.12,
          0.018, 0.85, 0.018, 0x8a7a4a, (rand() - 0.5) * 0.35, 0,
          (rand() - 0.5) * 0.35);
    }
    for (let i = 0; i < 9; i++) {
      let z = -33.85 + i * 0.29, y = 0.16 + Math.sin((i / 8) * Math.PI) * 0.34;
      box(0, y, z, 2.15, 0.13, 0.31, i % 2 ? 0xb8aca2 : 0xcabfb2, 0, 0, 0, stoneMat);
      box(0, y + 0.075, z, 2.2, 0.03, 0.2, snow);
    }
    for (let side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        let z = -33.8 + i * 0.56,
          y = 0.16 + Math.sin((i / 4) * Math.PI) * 0.34;
        cyl(side * 1.02, y + 0.34, z, 0.045, 0.68, 0.045, brown);
        ball(side * 1.02, y + 0.72, z, 0.085, 0.07, 0.085, snow);
      }
      box(side * 1.02, 0.86, -32.7, 0.07, 0.07, 2.5, brown, 0.1, 0, 0);
    }
    lantern(-1.45, 1.65, -31.35, 0.21);
    lantern(1.45, 1.65, -34.05, 0.21);
    lightPool(0, -31.2, 3.4, 1.6);
  })();
  // 沿街生活道具：木柴垛、水缸、板凳、扫帚、自行车、晾衣绳、雪橇
  for (let [x, z, side] of [[-4.9, -8.6, -1], [4.9, -16.2, 1], [-4.9, -25.8, -1]]) {
    block(x, z, 0.9, 1.5);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4 - (j > 2 ? 1 : 0); i++)
        cyl(x, 0.16 + j * 0.27, z - 0.55 + i * 0.34, 0.14, 0.95, 0.14,
          brown, 0, 0, Math.PI / 2);
    ball(x, 1.18, z, 0.55, 0.16, 0.85, snow);
  }
  for (let [x, z] of [[4.75, -5.2], [-4.75, -18.4], [4.75, -28.6]]) {
    block(x, z, 0.8, 0.8);
    cyl(x, 0.42, z, 0.4, 0.84, 0.34, 0x4a3a44);
    cyl(x, 0.86, z, 0.43, 0.07, 0.43, 0x6b5560);
    ball(x, 0.94, z, 0.4, 0.09, 0.4, snow);
  }
  for (let [x, z, yaw] of [[-4.6, -11.8, 0.4], [4.55, -22.8, -0.5], [-3.9, 1.8, 0.9]]) {
    box(x, 0.46, z, 1.25, 0.08, 0.34, 0xd8b490, 0, yaw, 0, woodMat);
    for (let a of [-1, 1])
      box(x + a * 0.48 * Math.cos(yaw), 0.22, z - a * 0.48 * Math.sin(yaw),
        0.09, 0.44, 0.3, brown, 0, yaw);
    box(x, 0.53, z, 1.28, 0.05, 0.3, snow, 0, yaw);
  }
  (function bicycle() {
    const x = -4.72, z = -14.9;
    block(x, z, 0.5, 1.7);
    for (let dz of [-0.62, 0.62]) {
      cyl(x, 0.36, z + dz, 0.36, 0.035, 0.36, 0x2c2733, 0, 0, Math.PI / 2);
      cyl(x, 0.36, z + dz, 0.05, 0.06, 0.05, gold, 0, 0, Math.PI / 2);
    }
    cyl(x, 0.62, z, 0.035, 1.15, 0.035, 0x31556b, Math.PI / 2 - 0.18);
    cyl(x, 0.82, z + 0.58, 0.03, 0.62, 0.03, 0x31556b, 0, 0, Math.PI / 2);
    box(x, 0.86, z - 0.42, 0.3, 0.07, 0.34, brown);
    box(x, 0.72, z + 0.78, 0.44, 0.3, 0.3, 0xb07a3e);
    ball(x, 0.92, z + 0.78, 0.2, 0.09, 0.15, snow);
  })();
  for (let z of [-7.5]) {
    for (let i = 0; i < 12; i++) {
      let x = -5.4 + i * 0.98, y = 3.15 - Math.sin((i / 11) * Math.PI) * 0.4;
      if (i < 11) box(x + 0.49, y - 0.03, z, 1, 0.018, 0.018, brown, 0, 0,
        Math.cos((i / 11) * Math.PI) * 0.14);
      if (i % 2 === 0 && i > 0 && i < 11)
        box(x, y - 0.42, z, 0.52, 0.78, 0.035,
          [0xb23a48, 0x31556b, 0xe8dcc3, 0x7a4a69, 0x3f6b4f][(i / 2) % 5],
          0.06, 0, (i % 4 - 1.5) * 0.05);
    }
  }
  // 更多脚印与雪橇痕
  for (let i = 0; i < 90; i++)
    ball(((i % 2) - 0.5) * 0.3 + Math.sin(i * 0.31) * 1.7, 0.004,
      4 - i * 0.42, 0.09, 0.006, 0.17, 0xaab6d4, 0, i % 2 ? 0.15 : -0.15);
  // ---- 第五轮河边：上坡小路 + 一侧封死 + 河边空地 + 冻河 + 远景贴图 ----
  (function riverbank() {
    // 上坡路面（斜面盒，雪地纹理）
    box(0, 0.42, -38.9, 4.4, 0.24, 5.2, 0xc9d4e6, -0.278, 0, 0, snowMat);
    for (let sd of [-1, 1]) { // 坡道两侧雪堆护栏
      for (let j = 0; j < 5; j++)
        ball(sd * 2.45, 0.25 + j * 0.26, -37.2 - j * 0.95,
          0.62, 0.3, 0.62, j % 2 ? 0xa7b8d2 : 0xbcc9de, 0, j, 0, snowMat);
      lantern(sd * 2.3, 2.15, -40.6, 0.23);
      cyl(sd * 2.3, 1.75, -40.6, 0.05, 1.5, 0.05, brown);
    }
    // 坡顶平台/小路（西侧）与河边空地（东侧）
    box(-2, 0.55, -46.5, 10, 1.3, 11.5, 0xb9c6da, 0, 0, 0, snowMat); // top y=1.2
    box(4.5, 0.5, -46.5, 3.4, 1.24, 11.5, 0xc2cfe0, 0, 0, 0, snowMat); // 空地 top 1.12
    // 冻河冰面（可滑，冰纹贴图）
    box(10.6, 0.46, -46.5, 9.4, 1.12, 11.5, 0x9db4d4, 0, 0, 0, riverMat); // top 1.02
    for (let i = 0; i < 40; i++) // 冰面灯笼反光条
      box(6.4 + rand() * 8.4, 1.035, -51.5 + rand() * 10,
        0.5 + rand() * 1.5, 0.012, 0.05,
        i % 3 ? 0xffb35c : 0xff5a3c, 0, rand() * 0.5 - 0.25, 0, lit);
    // 路西侧封死：木栅栏+雪堆+荒地，挂牌
    for (let i = 0; i < 16; i++) {
      box(-6.6, 1.75, -41.6 - i * 0.68, 0.15, 1.15, 0.17, brown);
      box(-6.6, 2.36, -41.6 - i * 0.68, 0.18, 0.09, 0.2, snow);
    }
    for (let y of [1.55, 2.1]) box(-6.65, y, -46.7, 0.1, 0.12, 10.6, brown);
    for (let j = 0; j < 9; j++)
      ball(-6.05, 1.32, -41.8 - j * 1.2, 0.7, 0.32, 0.75,
        j % 2 ? 0xa7b8d2 : 0xbcc9de, 0, j * 1.3, 0, snowMat);
    put(plane, -6.45, 2.0, -44.5, 1.15, 0.5, 1, white, 0, Math.PI / 2, 0,
      new T.MeshBasicMaterial({ map: sign("封路", 256), vertexColors: true }));
    // 河边空地道具：芦苇、雪橇、柴垛、灯笼杆
    for (let i = 0; i < 26; i++)
      cyl(5.9 + rand() * 0.7, 1.5, -51.6 + rand() * 10.4,
        0.016, 0.8 + rand() * 0.5, 0.016, 0x9a8552,
        (rand() - 0.5) * 0.4, 0, (rand() - 0.5) * 0.4);
    block(4.4, -43.2, 1.1, 0.7);
    box(4.4, 1.32, -43.2, 1.25, 0.07, 0.5, 0xa53a2a, 0, 0.4, 0, woodMat);
    box(4.4, 1.2, -43.2, 1.15, 0.05, 0.42, snow, 0, 0.4);
    for (const [lx, lz] of [[3.2, -42.2], [5.6, -47.5], [3.4, -51]]) {
      cyl(lx, 2.1, lz, 0.05, 1.9, 0.05, brown);
      lantern(lx, 3.15, lz, 0.24);
      lightPool(lx, lz, 2.6, 2.6);
    }
    // 远景贴图：北面整幅 + 西面荒地
    const farTex = new T.TextureLoader().load(window.REAL_ASSETS["river-far"],
      () => { prev = null; });
    const farMat = regTint(new T.MeshBasicMaterial({ map: farTex,
      vertexColors: true }), 0.72);
    put(plane, 3, 6.2, -58, 64, 14, 1, white, 0, 0, 0, farMat);
    put(plane, -13.5, 5.6, -46.5, 30, 11, 1, white, 0, Math.PI / 2, 0, farMat);
    put(plane, 24, 5.6, -46.5, 34, 12, 1, white, 0, -Math.PI / 2, 0, farMat);
  })();
  for (let entry of groups) {
    let g = new T.BufferGeometry(),
      d = entry[1];
    for (let k of ["position", "normal", "color", "uv"])
      g.setAttribute(
        k,
        new T.Float32BufferAttribute(
          d[{ position: "pos", normal: "normal", color: "cols", uv: "uv" }[k]],
          k === "uv" ? 2 : 3,
        ),
      );
    g.setIndex(d.index);
    scene.add(new T.Mesh(g, entry[0]));
  }
  groups.clear();

  // ---- NPC：守摊、扫雪、玩仙女棒的孩子、桥边邻居 ----
  const people = [];
  let worldTime = 0;
  // 写实 NPC：绿幕生图抠图立牌，始终朝向玩家
  const npcTex = {};
  function person(x, z, tex, height, name, lines) {
    if (!npcTex[tex])
      npcTex[tex] = new T.TextureLoader().load(window.REAL_ASSETS[tex], () => {
        prev = null;
      });
    const g = new T.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    const w = height * 0.42;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, height),
      regTint(new T.MeshBasicMaterial({
        map: npcTex[tex],
        alphaTest: 0.45,
        side: T.DoubleSide,
      }), 0.62),
    );
    mesh.position.y = height / 2;
    g.add(mesh);
    const sh = new T.Mesh(
      new T.PlaneGeometry(w * 1.15, w * 0.42),
      new T.MeshBasicMaterial({
        map: fade, transparent: true, depthWrite: false,
        color: 0x1d1029, opacity: 0.68,
      }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.012;
    g.add(sh);
    const npc = { g, mesh, x, z, name, lines, phase: rand() * 6,
      reactUntil: -9, lineAt: 0 };
    people.push(npc);
    block(x, z, 0.62, 0.62);
    return npc;
  }
  person(4.35, -19.3, "npc-a1", 1.74, "年货摊老周",
    ["哎哟，吓我一跳！炮往空地上扔啊。", "这响儿脆！再来一盒不？",
     "小心我的橘子，炸飞了你得买走。"]);
  person(-2.75, -24.6, "npc-a2", 1.28, "邻居小虎",
    ["哇！再放一个，我给你数着！", "吓死我了，哈哈哈！",
     "这个比我家的响！"]);
  person(2.95, -9.1, "npc-a0", 1.6, "扫雪的刘奶奶",
    ["慢点慢点，别崩着雪人。", "哎哟，这炮仗劲儿真大。",
     "放完记得把纸屑扫一扫啊。"]);
  person(-3.55, -15.6, "npc-b0", 1.66, "二婶",
    ["谁家孩子啊，炮都扔我脚边了！", "过年就得热闹，接着放！",
     "小心点，别往人堆里扔。"]);
  person(2.25, -30.7, "npc-b2", 1.72, "桥边李叔",
    ["桥上滑，站稳了再点火！", "这一下，河里的鱼都醒了。",
     "往冰面上扔，听个脆响。"]);
  person(-3.55, -28.4, "npc-b1", 1.68, "孙爷爷",
    ["哎哟，我这盘棋都让你震乱了。", "过年放炮，图个热闹！",
     "慢点跑，雪地滑。"]);
  // 冬树立牌：与 NPC 同样夜晚调色、朝向玩家、带地面影
  const treeBillboards = [];
  const treeTex = {};
  for (const [tx, tz, th, kind] of treeSpots) {
    const name = "tree-" + kind;
    if (!treeTex[name])
      treeTex[name] = new T.TextureLoader().load(window.REAL_ASSETS[name], () => {
        prev = null;
      });
    const g = new T.Group();
    g.position.set(tx, 0, tz);
    scene.add(g);
    const wdt = th * 0.42;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(wdt, th),
      regTint(new T.MeshBasicMaterial({
        map: treeTex[name], alphaTest: 0.42, side: T.DoubleSide,
      }), 0.55),
    );
    mesh.position.y = th / 2;
    g.add(mesh);
    treeBillboards.push({ g, x: tx, z: tz });
  }
  // 炊烟与落雪
  const smoke = [];
  const smokeMat = new T.SpriteMaterial({ map: fade, color: 0xdfe6f5,
    transparent: true, depthWrite: false, opacity: 0.32 });
  for (let side of [-1, 1]) for (let z of [4, -3, -13, -21, -31])
    for (let i = 0; i < 2; i++) {
      const sp = new T.Sprite(smokeMat.clone());
      sp.userData = { x: side * 8.7, z: z - 1.1, off: i / 2 + rand() * 0.2 };
      scene.add(sp);
      smoke.push(sp);
    }
  const snowGeo = new T.BufferGeometry();
  const snowPos = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i++) {
    snowPos[i * 3] = (rand() - 0.5) * 26;
    snowPos[i * 3 + 1] = rand() * 9;
    snowPos[i * 3 + 2] = 8 - rand() * 46;
  }
  snowGeo.setAttribute("position", new T.BufferAttribute(snowPos, 3));
  const snowfall = new T.Points(snowGeo, new T.PointsMaterial({
    color: 0xffffff, size: 0.045, map: fade, transparent: true, opacity: 0.8,
    depthWrite: false }));
  scene.add(snowfall);
  // 可进的门：每栋民房 + 自家
  const doors = [
    { id: "own", name: "自家屋里", x: 0, z: 7.3, kind: "own" },
    { id: "wang", name: "王奶奶家", x: -5.7, z: 4, kind: "guest", host: "王奶奶" },
    { id: "er", name: "二婶家", x: 5.7, z: 4, kind: "guest", host: "二婶" },
    { id: "zhao", name: "赵叔家", x: -5.7, z: -3, kind: "guest", host: "赵叔" },
    { id: "liu", name: "刘奶奶家", x: 5.7, z: -3, kind: "guest", host: "刘奶奶" },
    { id: "first", name: "爷爷奶奶家", x: -5.7, z: -13, kind: "family0" },
    { id: "second", name: "姥姥姥爷家", x: 5.7, z: -13, kind: "family1" },
    { id: "store", name: "小卖铺", x: -5.7, z: -21, kind: "shop" },
    { id: "li", name: "李叔家", x: 5.7, z: -21, kind: "guest", host: "李叔" },
    { id: "sun", name: "孙爷爷家", x: -5.7, z: -31, kind: "guest", host: "孙爷爷" },
    { id: "zhou", name: "周婶家", x: 5.7, z: -31, kind: "guest", host: "周婶" },
  ];
  const pos = { x: 0, z: 5.8, yaw: 0, pitch: -0.045 },
    spots = {
      snow: [sx, 2.8, sz],
      wood: [2.8, 1.63, -1],
      brick: [1, 0.84, 1.2],
      street: [0, 2.15, -6],
      first: [-1.94, 2.36, -13],
      second: [1.94, 2.36, -13],
      store: [-4.3, 2.9, -21],
      square: [0, 1.85, -26],
      home: [0, 2, -6],
      stand: [1, 0.84, -26],
      river: [0, 3.1, -40.5],
    };
  // 放在地上的鞭炮：与手上同一造型/配色/比例（grip.js prop 同规格），世界锚定
  let placedMesh = null;
  const cracks = [];
  const ITEM_RED = 0xc92217, ITEM_GOLD = 0xfbbb44, ITEM_INK = 0x281626;
  const itemChars = ["", "", "蜂", "鼠", "★", "喜", "福", "泉", "羽", "炎", "春", "福"];
  const labelTex = {};
  function charLabel(i) {
    if (!labelTex[i])
      labelTex[i] = canvas(128, (c, n) => {
        c.fillStyle = "#c92217"; c.fillRect(0, 0, n, n);
        c.strokeStyle = "#fbbb44"; c.lineWidth = 5;
        c.strokeRect(7, 7, n - 14, n - 14);
        c.fillStyle = "#ffe083";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "bold 72px serif";
        c.fillText(itemChars[i], n / 2, n / 2 + 4);
      });
    return labelTex[i];
  }
  let atlasTex = null;
  function buildItemMesh(i) {
    const g = new T.Group();
    const mat = (c) => new T.MeshLambertMaterial({ color: c });
    const add = (geo, c, px, py, pz, rz) => {
      const mesh = new T.Mesh(geo, typeof c === "number" ? mat(c) : c);
      mesh.position.set(px, py, pz);
      if (rz) mesh.rotation.z = rz;
      g.add(mesh);
      return mesh;
    };
    const fuse = (fx, fy) => {
      const f = add(new T.CylinderGeometry(0.006, 0.006, 0.13, 6),
        0xdab872, fx - 0.025, fy + 0.05, 0, 0.55);
      return f;
    };
    if (i === 0) { // 摔炮：奶白纸包
      const b = add(new T.SphereGeometry(0.055, 16, 12), 0xffedc2, 0, 0.055, 0);
      b.scale.y = 1.25;
      fuse(0, 0.12);
    } else if (i === 1) { // 仙女棒：细杆斜插雪地
      const rod = add(new T.CylinderGeometry(0.006, 0.006, 0.62, 8),
        0x564136, 0, 0.28, 0, 0.32);
      add(new T.CylinderGeometry(0.011, 0.011, 0.3, 8), 0xb4a289,
        -0.085, 0.47, 0, 0.32);
    } else if ([7, 8, 10, 11].includes(i)) { // 礼花盒：红盒+金箍+包装图，与手上一致
      add(new T.BoxGeometry(0.42, 0.4, 0.34), ITEM_RED, 0, 0.2, 0);
      for (const fy of [0.035, 0.365])
        add(new T.BoxGeometry(0.425, 0.018, 0.345), ITEM_GOLD, 0, fy, 0);
      for (let a = -1; a <= 1; a++)
        for (let b = -1; b <= 1; b++) {
          add(new T.CylinderGeometry(0.045, 0.045, 0.02, 14), ITEM_GOLD,
            a * 0.13, 0.405, b * 0.1);
          add(new T.CylinderGeometry(0.036, 0.036, 0.022, 14), ITEM_INK,
            a * 0.13, 0.408, b * 0.1);
        }
      if (!atlasTex) atlasTex = new T.TextureLoader().load("assets/items.webp",
        () => { prev = null; });
      const tex = atlasTex.clone();
      tex.repeat.set(0.25, 1 / 3);
      tex.offset.set((i % 4) / 4, (2 - Math.floor(i / 4)) / 3);
      tex.needsUpdate = true;
      const label = new T.Mesh(new T.PlaneGeometry(0.3, 0.3),
        new T.MeshBasicMaterial({ map: tex, transparent: true }));
      label.position.set(0, 0.2, 0.172);
      g.add(label);
      fuse(0, 0.42);
    } else if (i === 6) { // 一千响：串炮
      for (let j = 0; j < 12; j++) {
        const sd = j % 2 ? 1 : -1;
        const fc = new T.Group();
        fc.position.set(sd * 0.07, 0.5 - j * 0.038, 0);
        fc.rotation.z = sd * 1.14;
        g.add(fc);
        const body = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.15, 12),
          mat(ITEM_RED));
        fc.add(body);
        for (const fy of [-0.055, 0.055]) {
          const band = new T.Mesh(
            new T.CylinderGeometry(0.032, 0.032, 0.012, 12), mat(ITEM_GOLD));
          band.position.y = fy;
          fc.add(band);
        }
      }
      fuse(0, 0.56);
    } else { // 筒形：小蜜蜂/地老鼠/窜天猴/二踢脚/加特林
      const r = i === 9 ? 0.105 : i === 5 ? 0.08 : i === 4 ? 0.032 : 0.052;
      const h = 0.42;
      add(new T.CylinderGeometry(r, r, h, 20), ITEM_RED, 0, h / 2, 0);
      for (const fy of [0.06, 0.21, 0.36, 0.4])
        add(new T.CylinderGeometry(r + 0.002, r + 0.002, 0.012, 20),
          ITEM_GOLD, 0, fy, 0);
      const label = new T.Mesh(new T.PlaneGeometry(r * 1.5, r * 1.5),
        new T.MeshBasicMaterial({ map: charLabel(i), transparent: true }));
      label.position.set(0, h * 0.58, r + 0.002);
      g.add(label);
      if (i === 9)
        for (let a = 0; a < 7; a++) {
          const px = a ? Math.cos(a * 1.047) * 0.065 : 0;
          const pz = a ? Math.sin(a * 1.047) * 0.065 : 0;
          add(new T.CylinderGeometry(0.032, 0.032, 0.025, 12), ITEM_GOLD,
            px, h + 0.01, pz);
          add(new T.CylinderGeometry(0.024, 0.024, 0.028, 12), ITEM_INK,
            px, h + 0.014, pz);
        }
      if (i === 2)
        for (const d of [-1, 1]) {
          const wing = add(new T.SphereGeometry(0.06, 12, 8), 0xffcd4b,
            d * 0.075, 0.3, 0, d * 0.45);
          wing.scale.set(1, 0.45, 0.22);
        }
      if (i === 3) { // 地老鼠：鼠耳+尾巴
        for (const d of [-1, 1]) {
          const ear = add(new T.SphereGeometry(0.028, 10, 8), 0x8a8f9e,
            d * 0.035, h + 0.015, 0);
          ear.scale.z = 0.4;
        }
        const tail = add(new T.CylinderGeometry(0.006, 0.003, 0.22, 6),
          0xd9a0a8, 0.09, 0.03, 0, 1.35);
      }
      if (i === 4)
        add(new T.ConeGeometry(0.052, 0.1, 14), 0xf32411, 0, h + 0.05, 0);
      fuse(0, h + (i === 4 ? 0.1 : 0.01));
    }
    return g;
  }
  function placeItem(i, x, y, z) {
    clearPlaced();
    const g = buildItemMesh(i);
    const sh = new T.Mesh(new T.PlaneGeometry(0.55, 0.3),
      new T.MeshBasicMaterial({ map: fade, transparent: true,
        depthWrite: false, color: 0x1d1029, opacity: 0.62 }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.01;
    g.add(sh);
    g.position.set(x, y, z);
    g.rotation.y = Math.atan2(pos.x - x, pos.z - z);
    scene.add(g);
    placedMesh = g;
    prev = null;
  }
  // ---- 瞄准抛物线 + 落点圈 + 飞行中的鞭炮（全世界坐标） ----
  let aimDots = null, aimRing = null, flying = null;
  function aimTrajectory(from, vel, gravity, flightT) {
    const N = 26;
    const pts = new Float32Array(N * 3);
    for (let k = 0; k < N; k++) {
      const t = flightT * (0.18 + 0.82 * k / (N - 1));
      pts[k * 3] = from[0] + vel[0] * t;
      pts[k * 3 + 2] = from[2] + vel[2] * t;
      pts[k * 3 + 1] = Math.max(groundY(pts[k * 3], pts[k * 3 + 2]) + 0.03,
        from[1] + vel[1] * t - 0.5 * gravity * t * t);
    }
    if (!aimDots) {
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pts, 3));
      const dotTex = canvas(64, (c) => {
        c.fillStyle = "#fff";
        c.beginPath(); c.arc(32, 32, 26, 0, 6.29); c.fill();
        c.strokeStyle = "#7a2c00"; c.lineWidth = 6;
        c.beginPath(); c.arc(32, 32, 23, 0, 6.29); c.stroke();
      });
      aimDots = new T.Points(geo, new T.PointsMaterial({
        color: 0xffc46a, size: 0.07, map: dotTex, transparent: true,
        opacity: 0.95, depthWrite: false, sizeAttenuation: true }));
      scene.add(aimDots);
      aimRing = new T.Mesh(
        new T.RingGeometry(0.42, 0.6, 36),
        new T.MeshBasicMaterial({ color: 0xffb52e, transparent: true,
          opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
      aimRing.rotation.x = -Math.PI / 2;
      scene.add(aimRing);
      const dot = new T.Mesh(new T.CircleGeometry(0.09, 20),
        aimRing.material);
      dot.rotation.x = -Math.PI / 2;
      dot.position.y = 0.005;
      aimRing.add(dot);
    }
    aimDots.geometry.setAttribute("position",
      new T.BufferAttribute(pts, 3));
    aimDots.visible = aimRing.visible = true;
    const lx = pts[(N - 1) * 3], lz = pts[(N - 1) * 3 + 2];
    aimRing.position.set(lx, groundY(lx, lz) + 0.03, lz);
    prev = null;
    return [lx, lz];
  }
  function clearAim() {
    if (aimDots) aimDots.visible = aimRing.visible = false;
  }
  function flyItem(i, from, vel, gravity, flightT) {
    clearFlying();
    const g = buildItemMesh(i);
    g.scale.setScalar(1.8);
    scene.add(g);
    flying = { g, from, vel, gravity, flightT, start: worldTime };
    prev = null;
  }
  function clearFlying() {
    if (flying) { scene.remove(flying.g); flying = null; prev = null; }
  }
  function clearPlaced() {
    if (placedMesh) {
      scene.remove(placedMesh);
      placedMesh = null;
      prev = null;
    }
  }
  let dark = false,
    bob = 0,
    kick = 0,
    low = false,
    prev = null;
  function resize() {
    prev = null;
    const w = host.clientWidth,
      h = host.clientHeight;
    renderer.setPixelRatio(
      Math.min(
        low ? 1 : 1.45,
        devicePixelRatio,
        Math.sqrt((low ? 1e6 : 2e6) / (w * h)),
      ),
    );
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = Math.min(
      100,
      Math.max(67, (2 * Math.atan(0.525 / cam.aspect) * 180) / Math.PI),
    );
    cam.updateProjectionMatrix();
  }
  resize();
  function groundY(x, z) {
    if (z >= -36.8) return 0;
    if (z > -41) { // 上坡
      const t = (-36.8 - z) / 4.2;
      return 1.2 * t * t * (3 - 2 * t);
    }
    if (x < 3) return 1.2;
    if (x < 6) return 1.2 - (x - 3) / 3 * 0.08; // 河边空地
    if (x < 6.6) return 1.12 - (x - 6) / 0.6 * 0.1; // 下冰面
    return 1.02;
  }
  function onIce(x, z) {
    return x > 6.3 && x < 15.2 && z < -40.9 && z > -52.2;
  }
  function can(x, z) {
    const zone =
      (Math.abs(x) < 5.45 && z < 7 && z > -36.9) || // 村街
      (Math.abs(x) < 2.15 && z <= -36.9 && z > -41.2) || // 上坡
      (x > -6.3 && x < 15.2 && z <= -41.2 && z > -52.2); // 坡顶路+空地+冰面
    return zone &&
      !colliders.some((b) => x > b[0] && x < b[1] && z > b[2] && z < b[3]);
  }
  const vel = { x: 0, z: 0 };
  function step(dx, dz, dt) {
    const a = Math.cos(pos.yaw), b = Math.sin(pos.yaw);
    // 输入转世界方向（DeepSeek 冰面滑行片段审查适配）
    let ix = dx * a + dz * b, iz = dz * a - dx * b;
    const m = Math.hypot(ix, iz), inv = m > 1 ? 1 / m : 1;
    ix *= inv; iz *= inv;
    const ice = onIce(pos.x, pos.z);
    const k = ice ? 0.35 : 6, acc = ice ? 3.2 : 24;
    const damp = Math.exp(-k * dt);
    vel.x = (vel.x + ix * acc * dt) * damp;
    vel.z = (vel.z + iz * acc * dt) * damp;
    if (!ice && !dx && !dz && Math.hypot(vel.x, vel.z) < 0.05)
      vel.x = vel.z = 0;
    const nx = pos.x + vel.x * dt, nz = pos.z + vel.z * dt;
    if (can(nx, pos.z)) pos.x = nx; else vel.x = 0;
    if (can(pos.x, nz)) pos.z = nz; else vel.z = 0;
    if (dx || dz || Math.hypot(vel.x, vel.z) > 0.4) bob += dt * 10;
    return { speed: Math.hypot(vel.x, vel.z), ice };
  }
  function project(name) {
    const p = spots[name];
    if (!p) return null;
    v.set(...p).project(cam);
    return {
      x: (v.x + 1) * 0.5,
      y: (1 - v.y) * 0.5,
      visible: v.z < 1 && v.z > 0 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1,
      d: Math.hypot(p[0] - pos.x, p[2] - pos.z),
    };
  }
  // Reuse the village renderer for conversations at the counter and indoors.
  const rooms = [];
  let indoors = -1;
  function room(n) {
    if (indoors === n) return;
    indoors = n;
    prev = null;
    if (n < 0) return;
    if (rooms[n]) return;
    const hall = new T.Scene(),
      eye = new T.PerspectiveCamera(52, 1, 0.1, 30);
    rooms[n] = { hall, eye };
    hall.background = new T.Color(0x903c26);
    hall.add(new T.HemisphereLight(0xfff6e3, 0xe09273, 0.74));
    const light = new T.DirectionalLight(0xffead3, 0.52);
    light.position.set(-3, 5, 4);
    hall.add(light);
    const box = new T.BoxGeometry(),
      ball = new T.SphereGeometry(0.5, 24, 16);
    function part(parent, x, y, z, w, h, d, color, round = false) {
      const mesh = new T.Mesh(
        round ? ball : box,
        new T.MeshLambertMaterial({ color }),
      );
      mesh.position.set(x, y, z);
      mesh.scale.set(w, h, d);
      parent.add(mesh);
      return mesh;
    }
    const wood = 0x77351e,
      red = 0xd31c15,
      gold = 0xffbe32;
    part(hall, 0, 0, -2, 20, 15, 0.2, 0xf4bb83);
    for (let j = -6; j <= 6; j++)
      part(hall, j * 1.2, 0, -1.8, 0.12, 12, 0.1, wood);
    if (n === 2) {
      for (let j = 0; j < 6; j++) {
        part(hall, 0, j * 0.56 - 0.6, -1.4, 12, 0.08, 0.75, wood);
        for (let k = -14; k <= 14; k++) {
          part(
            hall,
            k * 0.37,
            j * 0.56 - 0.34,
            -1.4,
            0.32,
            0.44,
            0.36,
            [red, gold, 0x227477, 0xbd3121][(k + j + 16) % 4],
          );
          part(
            hall,
            k * 0.37,
            j * 0.56 - 0.34,
            -1.19,
            0.21,
            0.15,
            0.02,
            0xffdf90,
          );
        }
      }
    } else {
      part(hall, 0, 1, -1.6, 2.3, 2, 0.1, 0x413b66);
      for (let k = -3; k <= 3; k++) {
        part(hall, k * 0.36, 1, -1.5, 0.045, 2, 0.07, wood);
        part(hall, 0, 1 + k * 0.32, -1.5, 2.3, 0.045, 0.07, wood);
      }
      part(hall, 0, 1.32, -1.39, 0.6, 0.6, 0.06, red).rotation.z = 0.785;
    }
    for (let j of [-1, 1]) {
      part(hall, j * 1.07, 1.64, 0.2, 0.55, 0.61, 0.55, red, true);
      part(hall, j * 1.07, 1.31, 0.2, 0.31, 0.08, 0.31, gold);
      part(hall, j * 1.07, 1.13, 0.2, 0.055, 0.34, 0.055, gold);
    }
    const panel = (x, y, z, w, h, map) => {
      const mesh = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map, transparent: true }),
      );
      mesh.position.set(x, y, z);
      hall.add(mesh);
      return mesh;
    };
    if (n !== 2) {
      panel(0, 1.32, -1.34, 0.59, 0.59, sign("福")).rotation.z = 0.785;
      for (let d of [-1, 1]) {
        for (let a = 0; a < 5; a++)
          panel(
            d * 1.39,
            1.39 - a * 0.35,
            -1.48,
            0.36,
            0.36,
            sign((d < 0 ? "新春迎百福" : "佳节纳千祥")[a]),
          );
      }
    } else {
      const goods = new T.TextureLoader().load("assets/items.webp", () => {
        for (let j = 0; j < 6; j++)
          for (let k = -6; k <= 6; k++) {
            let tex = goods.clone(),
              id = (j * 13 + k + 6) % 12;
            tex.repeat.set(0.25, 1 / 3);
            tex.offset.set((id % 4) / 4, (2 - Math.floor(id / 4)) / 3);
            tex.needsUpdate = true;
            panel(k * 0.37, j * 0.56 - 0.34, -1.16, 0.34, 0.34, tex);
          }
      });
    }
    for (let x of [-1.07, 1.07]) {
      for (let j = -2; j <= 2; j++)
        part(
          hall,
          x,
          1.64 + j * 0.095,
          0.2,
          0.56 - j * j * 0.026,
          0.027,
          0.56 - j * j * 0.026,
          0xaf1e0e,
          true,
        );
      part(hall, x, 1.98, 0.2, 0.25, 0.1, 0.25, gold);
      part(hall, x, 2.57, 0.2, 0.022, 1.15, 0.022, red);
      panel(x, 1.64, 0.49, 0.26, 0.26, sign(n === 2 ? "旺" : "春"));
    }
    const grain = canvas(512, (c, w) => {
      c.fillStyle = "#812c1b";
      c.fillRect(0, 0, w, w);
      for (let a = 0; a < 470; a++) {
        c.fillStyle = a % 2 ? "#ffba691a" : "#1e091529";
        c.fillRect(
          Math.random() * w,
          Math.random() * w,
          Math.random() * 200,
          1 + Math.random() * 3,
        );
      }
      for (let a = 0; a < 512; a += 64) {
        c.strokeStyle = "#d89140";
        c.lineWidth = 2;
        c.strokeRect(a + 6, 6, 52, 500);
        c.strokeRect(a + 10, 10, 44, 492);
      }
    });
    for (let j = -1; j <= 1; j++) panel(j * 4, -1.34, 1.13, 4, 2, grain);
    panel(0, -0.84, 1.16, 0.65, 0.65, sign(n === 2 ? "财" : "福")).rotation.z =
      0.785;
    for (let side of n === 2 ? [0] : [-1, 1]) {
      const head = new T.Group(),
        x = side * 0.54,
        hair = n === 2 ? 0x392324 : 0x978885;
      hall.add(head);
      head.position.set(x, 0.72, 0);
      rooms[n].head = head;
      const face = (...a) => part(head, ...a, true);
      face(0, 0, 0, 0.86, 0.89, 0.79, 0xffc496);
      face(0, 0.18, -0.09, 0.94, 0.73, 0.88, hair);
      if (side === 1) face(0.15, 0.49, -0.18, 0.38, 0.38, 0.38, hair);
      for (let j of [-1, 1]) {
        face(j * 0.42, 0, 0, 0.14, 0.2, 0.14, 0xf9a576);
        face(j * 0.15, 0, 0.373, 0.065, 0.09, 0.047, 0x35171a);
        face(j * 0.154, 0.015, 0.396, 0.02, 0.02, 0.02, 0xffffff);
        face(j * 0.224, -0.095, 0.32, 0.14, 0.075, 0.04, 0xf48162);
        face(j * 0.15, 0.104, 0.368, 0.144, 0.034, 0.04, hair).rotation.z =
          j * 0.09;
        if (side === -1)
          face(j * 0.08, -0.126, 0.38, 0.21, 0.09, 0.066, hair).rotation.z =
            -j * 0.26;
      }
      face(0, -0.067, 0.393, 0.084, 0.077, 0.065, 0xee9064);
      for (let j = -3; j <= 3; j++)
        face(
          j * 0.023,
          -0.186 + j * j * 0.004,
          0.36,
          0.039,
          0.026,
          0.036,
          0x972b25,
        );
      part(
        hall,
        x,
        0.01,
        0,
        0.99,
        1.04,
        0.74,
        side === 1 ? (n ? 0x86426f : red) : 0x254560,
        true,
      );
      part(
        hall,
        x,
        0.33,
        0.04,
        0.85,
        0.18,
        0.72,
        side === 1 ? gold : red,
        true,
      );
      const cloth = side === 1 ? (n ? 0x86426f : red) : 0x254560;
      for (let j of [-1, 1]) {
        part(
          hall,
          x + j * 0.36,
          0.064,
          0.29,
          0.25,
          0.47,
          0.28,
          cloth,
          true,
        ).rotation.z = j * 0.59;
        part(
          hall,
          x + j * 0.29,
          -0.014,
          0.49,
          0.23,
          0.125,
          0.21,
          0xffba85,
          true,
        );
        part(
          hall,
          x + j * 0.34,
          0.021,
          0.397,
          0.22,
          0.102,
          0.2,
          0xbd802e,
          true,
        );
        if (side === -1) {
          const frame = new T.Mesh(
            new T.TorusGeometry(0.131, 0.011, 6, 30),
            new T.MeshBasicMaterial({ color: 0x592f20 }),
          );
          frame.position.set(j * 0.153, -0.009, 0.41);
          head.add(frame);
          part(head, 0, 0, 0.414, 0.064, 0.016, 0.016, 0x592f20);
        }
        if (side === 1) face(0.4 * j, -0.103, 0.14, 0.063, 0.075, 0.067, gold);
      }
      for (let j = 0; j < 3; j++) {
        part(hall, x, 0.21 - j * 0.124, 0.38, 0.192, 0.017, 0.021, 0xfbc362);
        part(hall, x, 0.21 - j * 0.124, 0.396, 0.046, 0.046, 0.04, gold, true);
      }
      // Padded sleeves, frog fasteners and spectacles.
    }
    part(hall, 0, -0.25, 0.66, 14, 0.23, 0.96, wood);
    part(hall, 0, -0.23, 1.15, 14, 0.023, 0.02, gold);
    if (n === 2) {
      for (let j = -1; j <= 1; j++) {
        part(hall, j * 0.36, 0.015, 0.81, 0.31, 0.3, 0.26, red);
        panel(
          j * 0.36,
          0.015,
          0.95,
          0.26,
          0.26,
          sign(["喜", "福", "春"][j + 1]),
        );
      }
    } else {
      part(hall, 0, -0.105, 0.81, 0.82, 0.09, 0.39, 0xffe4c1, true);
      for (let j = -1; j <= 1; j++) {
        part(hall, j * 0.21, -0.028, 0.81, 0.215, 0.188, 0.21, 0xff8300, true);
        part(
          hall,
          j * 0.21 + 0.034,
          0.068,
          0.81,
          0.105,
          0.043,
          0.06,
          0x527027,
          true,
        ).rotation.z = 0.33;
      }
    }
  }
  function animateRoom(time) {
    if (indoors < 0 || !rooms[indoors]) return;
    const { hall, eye, head } = rooms[indoors];
    eye.aspect = host.clientWidth / host.clientHeight;
    eye.position.set(
      Math.sin(time) * 0.052,
      0.5,
      Math.max(3.35, 2.92 / eye.aspect),
    );
    eye.setViewOffset(
      host.clientWidth,
      host.clientHeight,
      0,
      host.clientHeight * 0.205,
      host.clientWidth,
      host.clientHeight,
    );
    head.rotation.z = 0.047 * Math.sin(time * 2);
    head.rotation.x = 0.075 * Math.sin(time * 3);
    renderer.render(hall, eye);
  }
  const FOG_DAY = new T.Color(0xc9a58f),
    FOG_NIGHT = new T.Color(0x232c4a),
    FILL_DAY = new T.Color(0xf2e2d2),
    FILL_NIGHT = new T.Color(0x8494c4);
  function shouldRender(time, bounce) {
    if (flying || (aimDots && aimDots.visible)) { prev = null; }
    if (prev !== null) {
      const same =
        pos.x === prev.x && pos.z === prev.z && pos.yaw === prev.yaw &&
        pos.pitch === prev.pitch && bob === prev.bob &&
        bounce === prev.bounce && kick === prev.kick &&
        flash.intensity === prev.flash;
      if (same && time - prev.time < 1 / 30) return false;
    }
    if (prev === null) prev = {};
    prev.x = pos.x; prev.z = pos.z; prev.yaw = pos.yaw;
    prev.pitch = pos.pitch; prev.bob = bob; prev.bounce = bounce;
    prev.kick = kick; prev.flash = flash.intensity; prev.time = time;
    return true;
  }
  function render(time, bounce, seconds) {
    worldTime = time;
    if (!shouldRender(time, bounce)) return false;
    let nightFactor = (2 - pos.z) / 26;
    nightFactor = Math.max(0, Math.min(1, nightFactor));
    dark = nightFactor > 0.5;
    sky.material.uniforms.night.value = nightFactor;
    scene.fog.color.lerpColors(FOG_DAY, FOG_NIGHT, nightFactor);
    fill.intensity = 0.82 + (0.62 - 0.82) * nightFactor;
    fill.color.lerpColors(FILL_DAY, FILL_NIGHT, nightFactor);
    sun.intensity = 0.61 + (0.13 - 0.61) * nightFactor;
    for (const t of tintMats) {
      const k = 1 + (t.night - 1) * nightFactor;
      t.mat.color.setRGB(t.base.r * k, t.base.g * k, t.base.b * Math.min(1, k * 1.06));
    }
    for (const tr of treeBillboards)
      tr.g.rotation.y = Math.atan2(pos.x - tr.x, pos.z - tr.z);
    if (aimRing && aimRing.visible) {
      const pulse = 1 + Math.sin(time * 7) * 0.14;
      aimRing.scale.set(pulse, pulse, 1);
    }
    if (flying) {
      const t = Math.min(flying.flightT, time - flying.start);
      flying.g.position.set(
        flying.from[0] + flying.vel[0] * t,
        Math.max(0.05, flying.from[1] + flying.vel[1] * t
          - 0.5 * flying.gravity * t * t),
        flying.from[2] + flying.vel[2] * t);
      flying.g.rotation.x = t * 9;
      flying.g.rotation.y = t * 5;
      if (t >= flying.flightT) clearFlying();
    }
    cam.position.set(pos.x, groundY(pos.x, pos.z) + 1.55 + Math.sin(bob) * 0.028, pos.z);
    cam.rotation.set(pos.pitch + kick, pos.yaw, 0, "YXZ");
    kick *= 0.72;
    sky.position.copy(cam.position);
    hat.position.set(sx, 1.89 + bounce, sz);
    hat.rotation.z = 0.12 + bounce * 3;
    nose.rotation.x = 1.58 + bounce * 0.9;
    for (const npc of people) {
      const reacting = time < npc.reactUntil;
      npc.g.position.y = reacting
        ? Math.abs(Math.sin(time * 13 + npc.phase)) * 0.16
        : Math.sin(time * 1.7 + npc.phase) * 0.012;
      // 立牌始终朝向玩家
      npc.g.rotation.y = Math.atan2(pos.x - npc.x, pos.z - npc.z);
      npc.mesh.rotation.z = reacting
        ? Math.sin(time * 16 + npc.phase) * 0.09
        : Math.sin(time * 1.3 + npc.phase) * 0.012;
    }
    for (const sp of smoke) {
      const t = (time * 0.07 + sp.userData.off) % 1;
      sp.position.set(sp.userData.x + t * 1.5, 5.45 + t * 2.6, sp.userData.z + t * 0.5);
      const sc = 0.55 + t * 1.9;
      sp.scale.set(sc, sc, 1);
      sp.material.opacity = 0.3 * (1 - t) * Math.min(1, t * 6);
    }
    snowfall.position.y = -(time * 0.55 % 9);
    snowfall.position.x = Math.sin(time * 0.35) * 0.7;
    flash.intensity *= Math.exp(-seconds * 5);
    if (flash.intensity < 0.03) flash.intensity = 0;
    if (kick < 0.0001) kick = 0;
    renderer.render(scene, cam);
    return true;
  }
  function hit(x, y) {
    let ray = new T.Raycaster();
    ray.setFromCamera({ x: 2 * x - 1, y: 1 - 2 * y }, cam);
    for (let o of [
      ["wood", 2, -0.01, -1.7, 3.9, 1.42, -0.31],
      ["snow", -2.3, 0, -1, -1, 2.3, 0.25],
    ]) {
      let p = ray.ray.intersectBox(
        new T.Box3(
          new T.Vector3(...o.slice(1, 4)),
          new T.Vector3(...o.slice(4)),
        ),
        new T.Vector3(),
      );
      if (p && p.distanceTo(cam.position) < 10) return o[0];
    }
    return "";
  }
  return {
    pos,
    room,
    animateRoom,
    render,
    project,
    step,
    resize,
    hit,
    doors,
    spot(name) {
      return spots[name] || null;
    },
    projectPoint(x, y, z) {
      v.set(x, y, z).project(cam);
      const fwd = -Math.sin(pos.yaw) * (x - pos.x)
        - Math.cos(pos.yaw) * (z - pos.z);
      return {
        x: (v.x + 1) * 0.5,
        y: (1 - v.y) * 0.5,
        visible: fwd > 0.15 && v.z < 1 && v.z > -1,
        d: Math.hypot(x - pos.x, z - pos.z),
      };
    },
    eye() {
      return { x: pos.x, y: groundY(pos.x, pos.z) + 1.55, z: pos.z,
        yaw: pos.yaw, pitch: pos.pitch };
    },
    groundY, onIce,
    crackIce(x, z) {
      if (!onIce(x, z)) return false;
      const tex = canvas(256, (c, n) => {
        c.clearRect(0, 0, n, n);
        c.strokeStyle = "rgba(240,248,255,0.95)";
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * 6.28 + rand() * 0.4;
          c.lineWidth = 2.5 - j % 3 * 0.6;
          c.beginPath(); c.moveTo(128, 128);
          let px = 128, py = 128;
          for (let k = 0; k < 4; k++) {
            px += Math.cos(a + (rand() - 0.5) * 0.5) * 30;
            py += Math.sin(a + (rand() - 0.5) * 0.5) * 30;
            c.lineTo(px, py);
          }
          c.stroke();
        }
        for (let r = 26; r < 120; r += 24) {
          c.lineWidth = 1.4; c.beginPath();
          c.arc(128, 128, r, rand() * 3, rand() * 3 + 3.6); c.stroke();
        }
        const g = c.createRadialGradient(128, 128, 2, 128, 128, 42);
        g.addColorStop(0, "rgba(18,34,58,0.92)");
        g.addColorStop(1, "rgba(18,34,58,0)");
        c.fillStyle = g; c.fillRect(0, 0, n, n);
      });
      const mesh = new T.Mesh(new T.PlaneGeometry(2.3, 2.3),
        new T.MeshBasicMaterial({ map: tex, transparent: true,
          depthWrite: false }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = rand() * 6.28;
      mesh.position.set(x, 1.045, z);
      scene.add(mesh);
      cracks.push(mesh);
      if (cracks.length > 14) scene.remove(cracks.shift());
      // 冰屑
      for (let j = 0; j < 16; j++) {
        const chip = new T.Mesh(new T.ConeGeometry(0.05, 0.16, 5),
          new T.MeshLambertMaterial({ color: 0xdcebf8 }));
        chip.position.set(x + (rand() - 0.5) * 1.5, 1.08,
          z + (rand() - 0.5) * 1.5);
        chip.rotation.set(rand() * 3, rand() * 3, rand() * 3);
        scene.add(chip); cracks.push(chip);
      }
      prev = null;
      return true;
    },
    rayPoint(nx, ny, dist) {
      const ray = new T.Raycaster();
      ray.setFromCamera({ x: 2 * nx - 1, y: 1 - 2 * ny }, cam);
      const p = ray.ray.at(dist, new T.Vector3());
      return [p.x, Math.max(0.15, p.y), p.z];
    },
    placeItem,
    clearPlaced,
    aimTrajectory,
    clearAim,
    flyItem,
    clearFlying,
    nearDoor() {
      let best = null, bd = 2.45;
      for (const d of doors) {
        const dist = Math.hypot(pos.x - d.x, pos.z - d.z);
        if (dist < bd) { bd = dist; best = d; }
      }
      return best;
    },
    react() {
      let best = null, bd = 10;
      for (const npc of people) {
        const dist = Math.hypot(pos.x - npc.x, pos.z - npc.z);
        if (dist < bd) { bd = dist; best = npc; }
      }
      if (!best) return null;
      best.reactUntil = worldTime + 2.3;
      const line = best.lines[best.lineAt++ % best.lines.length];
      return { name: best.name, line };
    },
    low() {
      low = true;
      resize();
    },
    light(color, power, at) {
      if (at) flash.position.set(at[0], at[1] + 0.4, at[2]);
      else {
        flash.position.copy(cam.position);
        flash.position.y += 1.6;
      }
      flash.color.set(color);
      flash.intensity = power;
      prev = null;
    },
    recoil() {
      kick = 0.018;
    },
  };
}
