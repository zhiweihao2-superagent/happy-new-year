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
  scene.fog = new T.FogExp2(0xffb48d, 0.038);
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
 vec3 sunset=mix(vec3(1.,.58,.32),vec3(.88,.47,.52),smoothstep(.03,.23,h));
 sunset=mix(sunset,vec3(.155,.195,.42),smoothstep(.13,.68,h));
 vec3 deep=mix(vec3(.28,.27,.5),vec3(.024,.041,.15),smoothstep(0.,.51,h));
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
    ground = new T.MeshLambertMaterial({ map: ice, vertexColors: true }),
    fu = new T.MeshBasicMaterial({ map: sign("福"), vertexColors: true });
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
    opacity: 0.56,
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
  const snow = 0xe5efff,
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
    ball(x, y, z, r, r * 1.13, r, 0xfa2310, 0, 0, 0, lit);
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
    light(x, y, z + 0.04, 6 * r);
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
        brown,
        angle,
        yaw,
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
    beam(0, 1.25, 2.04, 1.45, 2.5, 0.12, 0x65251e);
    for (let i = -1; i <= 1; i++)
      beam(i * 0.66, 1.3, 2.12, 0.04, 2.48, 0.055, 0x331a1d);
    for (let a of [-1, 1]) {
      beam(a * 0.86, 1.38, 2.12, 0.19, 2.38, 0.08, red);
      for (let j = 0; j < 7; j++)
        beam(a * 0.86, 0.47 + j * 0.31, 2.17, 0.09, 0.09, 0.02, gold);
      beam(a * 2.15, 1.65, 2.07, 1.87, 1.64, 0.16, brown);
      beam(a * 2.15, 1.65, 2.165, 1.75, 1.5, 0.06, 0xffb047, lit);
      for (let i = -2; i <= 2; i++)
        beam(a * 2.15 + i * 0.3, 1.65, 2.21, 0.048, 1.5, 0.055, brown);
      for (let i = -2; i <= 2; i++)
        beam(a * 2.15, 1.65 + i * 0.3, 2.22, 1.8, 0.046, 0.05, brown);
      beam(a * 2.15, 0.83, 2.22, 2, 0.1, 0.35, snow);
      lantern(X(a * 1.25, 2.6), 2.57, Z(a * 1.25, 2.6), 0.225);
    }
    put(
      plane,
      X(0, 2.16),
      1.57,
      Z(0, 2.16),
      0.67,
      0.67,
      1,
      white,
      0,
      yaw,
      0.785,
      fu,
    );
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
  for (let x of [-14, -7, 0, 7, 14]) house(x, -43 + rand() * 3, 0);
  for (let i = -14; i <= 14; i++) {
    box(i * 0.63, 0.55, -36.8, 0.17, 1.15, 0.15, brown);
    box(i * 0.63, 1.15, -36.8, 0.18, 0.1, 0.18, snow);
  }
  for (let y of [0.36, 0.93]) box(0, y, -36.85, 18, 0.12, 0.1, brown);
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
    put(cone, x, 0, z, 17, 9 + rand() * 11, 17, 0x625572);
  }
  for (let i = 0; i < 58; i++) {
    let z = rand() * 45 - 37,
      x = (rand() < 0.5 ? -1 : 1) * (10 + rand() * 7);
    for (let j = 0; j < 3; j++) {
      put(cone, x, 2 + j * 1.3, z, 1.9 - j * 0.38, 4, 1.9 - j * 0.38, 0x354352);
      put(cone, x, 2.6 + j * 1.3, z, 1.6 - j * 0.35, 3.4, 1.6 - j * 0.35, snow);
    }
  }
  for (let i = 0; i < 300; i++) {
    let x = rand() * 10 - 5,
      z = rand() * 36 - 30;
    if (i < 125)
      box(x, 0.015, z, 0.055, 0.013, 0.102, i % 2 ? red : gold, 0, rand() * 3);
    else
      ball(
        Math.sign(x) * (4 + rand() * 1.6),
        0,
        z,
        0.6 + rand(),
        0.23 + rand() * 0.26,
        0.66,
        snow,
      );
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
  ball(sx, 0.57, sz, 0.72, 0.74, 0.72, snow);
  ball(sx, 1.52, sz, 0.51, 0.5, 0.51, snow);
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
      cyl(x, y, -1, 0.16, 1.26, 0.16, brown, 1.57);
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
    };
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
  function can(x, z) {
    return (
      Math.abs(x) < 5.45 &&
      z < 7 &&
      z > -35 &&
      !colliders.some((b) => x > b[0] && x < b[1] && z > b[2] && z < b[3])
    );
  }
  function step(dx, dz, dt) {
    const speed = (dt * 3.9) / Math.max(1, Math.hypot(dx, dz)),
      a = Math.cos(pos.yaw),
      b = Math.sin(pos.yaw);
    let x = pos.x + (dx * a + dz * b) * speed,
      z = pos.z + (dz * a - dx * b) * speed;
    if (can(x, pos.z)) pos.x = x;
    if (can(pos.x, z)) pos.z = z;
    if (dx || dz) bob += dt * 10;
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
  function render(time, bounce, seconds) {
    if (
      prev &&
      prev.x === pos.x &&
      prev.z === pos.z &&
      prev.yaw === pos.yaw &&
      prev.pitch === pos.pitch &&
      prev.bob === bob &&
      prev.bounce === bounce &&
      flash.intensity === 0 &&
      kick === 0
    )
      return false;
    prev = Object.assign({ bob, bounce }, pos);
    let night = pos.z < -22;
    if (night !== dark) {
      dark = night;
      sky.material.uniforms.night.value = +night;
      scene.fog.color.set(night ? 0x263466 : 0xffb48d);
      fill.intensity = night ? 0.62 : 0.82;
      fill.color.set(night ? 0x909eda : 0xffebdf);
      sun.intensity = night ? 0.13 : 0.61;
    }
    cam.position.set(pos.x, 1.55 + Math.sin(bob) * 0.028, pos.z);
    cam.rotation.set(pos.pitch + kick, pos.yaw, 0, "YXZ");
    kick *= 0.72;
    sky.position.copy(cam.position);
    hat.position.set(sx, 1.89 + bounce, sz);
    hat.rotation.z = 0.12 + bounce * 3;
    nose.rotation.x = 1.58 + bounce * 0.9;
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
    low() {
      low = true;
      resize();
    },
    light(color, power) {
      flash.position.copy(cam.position);
      flash.position.y += 1.6;
      flash.color.set(color);
      flash.intensity = power;
    },
    recoil() {
      kick = 0.018;
    },
  };
}
