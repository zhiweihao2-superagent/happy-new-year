// 第九轮样机：代码建真 3D 低模，贴图贴表面（NPC 脸/棉袄前襟裁自原 NPC 图，
// 鞭炮按旧商店图 assets/items.webp 的形状颜色造型）。无纸片、无黑边背衬。
(function () {
  "use strict";
  var T = window.THREE;
  var matCache = {};
  function mat(color, opts) {
    var k = color + JSON.stringify(opts || {});
    if (!matCache[k]) {
      var o = { color: color };
      if (opts) for (var p in opts) o[p] = opts[p];
      matCache[k] = new T.MeshLambertMaterial(o);
    }
    return matCache[k];
  }
  function mesh(parent, geo, material, x, y, z, sx, sy, sz, rx, ry, rz) {
    var m = new T.Mesh(geo, material);
    m.position.set(x || 0, y || 0, z || 0);
    m.scale.set(sx == null ? 1 : sx, sy == null ? 1 : sy, sz == null ? 1 : sz);
    m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }
  var SPH = null, CYL = null, BOX = null, CONE = null;
  function geos() {
    if (!SPH) {
      SPH = new T.SphereGeometry(1, 14, 10);
      CYL = new T.CylinderGeometry(1, 1, 1, 12);
      BOX = new T.BoxGeometry(1, 1, 1);
      CONE = new T.ConeGeometry(1, 1, 14);
    }
  }
  function canvasTex(w, h, draw) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new T.CanvasTexture(c);
    return t;
  }
  // 棉袄面料：底色 + 绗缝横线 + 噪点（可选碎花）
  function coatTex(base, dark, flower) {
    return canvasTex(256, 256, function (c, w, h) {
      c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 5200; i++) {
        c.fillStyle = i % 2 ? "rgba(0,0,0,.10)" : "rgba(255,240,220,.07)";
        c.fillRect(Math.random() * w, Math.random() * h, 2.4, 1.6);
      }
      c.strokeStyle = dark; c.lineWidth = 3;
      for (var y = 34; y < h; y += 42) {
        c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
        c.strokeStyle = "rgba(255,255,255,.10)"; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(0, y + 3); c.lineTo(w, y + 3); c.stroke();
        c.strokeStyle = dark; c.lineWidth = 3;
      }
      if (flower) for (var j = 0; j < 46; j++) {
        var x = Math.random() * w, yy = Math.random() * h;
        c.fillStyle = flower;
        for (var p = 0; p < 5; p++) {
          c.beginPath();
          c.ellipse(x + Math.cos(p * 1.257) * 5, yy + Math.sin(p * 1.257) * 5,
            4.6, 3.2, p * 1.257, 0, 6.29);
          c.fill();
        }
        c.fillStyle = "#e8c46a";
        c.beginPath(); c.arc(x, yy, 2.6, 0, 6.29); c.fill();
      }
    });
  }
  // 从整身 NPC 图裁一块贴到曲面片上（脸/前襟），透明边缘靠 alphaTest
  function cropPatch(texUrl, u0, v0, u1, v1, radius, height, arc) {
    var t = new T.TextureLoader().load(texUrl);
    t.repeat.set(u1 - u0, v1 - v0);
    t.offset.set(u0, 1 - v1);
    var geo = new T.CylinderGeometry(radius, radius, height, 12, 1, true,
      -arc / 2, arc);
    var m = new T.Mesh(geo, new T.MeshBasicMaterial({
      map: t, alphaTest: 0.42, side: T.DoubleSide }));
    return m;
  }

  // ---- NPC 3D：头/颈/棉袄躯干/双臂/双腿/鞋 + 脸与前襟贴图 ----
  // opt: {h 身高, coat, coatDark, flower, pants, skin, hair, hat:'bun'|'cap'|'knit'|'none',
  //       scarf 颜色或 null, build 体宽倍率, tex 整身图纹理(可空), broom 是否拿扫帚}
  function buildNPC(opt) {
    geos();
    var H = opt.h || 1.68, s = H / 1.68, b = opt.build || 1;
    var g = new T.Group();
    var coat = new T.MeshLambertMaterial({
      map: coatTex(opt.coat, opt.coatDark, opt.flower) });
    var pants = mat(opt.pants), skin = mat(opt.skin || 0xb97f5c),
      hairM = mat(opt.hair || 0x3a3230), shoe = mat(0x2c2624);
    // 双腿 + 鞋
    for (var i = -1; i <= 1; i += 2) {
      mesh(g, CYL, pants, i * 0.105 * b, 0.42, 0, 0.088 * b, 0.8, 0.095);
      mesh(g, BOX, shoe, i * 0.105 * b, 0.035, 0.045, 0.13, 0.07, 0.27);
      mesh(g, SPH, shoe, i * 0.105 * b, 0.045, 0.16, 0.065, 0.04, 0.07);
    }
    // 躯干棉袄（上窄下宽、压扁成椭圆截面）
    var torso = mesh(g, new T.CylinderGeometry(0.215, 0.275, 0.74, 18), coat,
      0, 1.13, 0, b, 1, 0.74);
    mesh(g, SPH, coat, 0, 1.47, 0, 0.23 * b, 0.13, 0.17); // 肩
    mesh(g, SPH, coat, 0, 0.78, 0, 0.27 * b, 0.1, 0.2);   // 下摆
    // 盘扣
    for (var k = 0; k < 4; k++)
      mesh(g, SPH, mat(0x241d1a), 0, 1.38 - k * 0.17, 0.185 - k * 0.012,
        0.02, 0.02, 0.014);
    // 口袋
    for (i = -1; i <= 1; i += 2)
      mesh(g, BOX, coat, i * 0.17 * b, 0.92, 0.145, 0.13, 0.12, 0.045,
        0, i * -0.35, 0);
    // 双臂（袖筒 + 手），微微外张下垂
    var arms = [];
    for (i = -1; i <= 1; i += 2) {
      var arm = new T.Group();
      arm.position.set(i * 0.235 * b, 1.44, 0);
      arm.rotation.z = i * 0.16;
      g.add(arm); arms.push(arm);
      mesh(arm, CYL, coat, 0, -0.26, 0, 0.082, 0.54, 0.088);
      mesh(arm, CYL, mat(0x33291f), 0, -0.52, 0, 0.07, 0.07, 0.075); // 袖口
      mesh(arm, SPH, skin, 0, -0.62, 0.01, 0.052, 0.085, 0.04);      // 手
    }
    // 围巾
    if (opt.scarf) {
      var sc = mat(opt.scarf);
      mesh(g, new T.TorusGeometry(0.125, 0.042, 10, 20), sc,
        0, 1.545, 0, 1, 1, 0.9, Math.PI / 2.15, 0, 0);
      mesh(g, BOX, sc, 0.06, 1.34, 0.2, 0.085, 0.28, 0.03, 0.06, 0, 0.05);
      mesh(g, BOX, sc, -0.045, 1.4, 0.205, 0.08, 0.18, 0.03, 0.05, 0, -0.04);
    }
    // 头
    var head = new T.Group();
    head.position.set(0, 1.665, 0);
    g.add(head);
    mesh(head, CYL, skin, 0, -0.13, 0, 0.055, 0.14, 0.055); // 颈
    mesh(head, SPH, skin, 0, 0, 0, 0.112, 0.135, 0.118);    // 头颅
    mesh(head, SPH, skin, 0, -0.045, 0.045, 0.095, 0.09, 0.085); // 下颌
    for (i = -1; i <= 1; i += 2)
      mesh(head, SPH, skin, i * 0.112, -0.01, 0, 0.026, 0.04, 0.032); // 耳
    if (opt.tex) {
      // 真人脸贴到头颅前曲面；前襟贴到躯干前曲面
      var face = cropPatch(opt.tex, 0.29, 0.008, 0.71, 0.148, 0.126, 0.25, 2.25);
      face.position.set(0, 0.005, 0.012); face.rotation.y = -0.72;
      head.add(face);
      var front = cropPatch(opt.tex, 0.08, 0.165, 0.92, 0.58, 0.285, 0.74, 2.65);
      front.position.set(0, 1.13, 0.01);
      front.scale.set(b, 1, 0.78); front.rotation.y = -0.72;
      g.add(front);
    } else {
      for (i = -1; i <= 1; i += 2) {
        mesh(head, SPH, mat(0x2a1c18), i * 0.042, 0.015, 0.108,
          0.013, 0.017, 0.01);
        mesh(head, BOX, hairM, i * 0.044, 0.052, 0.11, 0.04, 0.01, 0.012,
          0, 0, i * -0.12);
      }
      mesh(head, SPH, mat(0xd99a72), 0, -0.028, 0.118, 0.02, 0.032, 0.024);
      mesh(head, BOX, mat(0xa8524a), 0, -0.082, 0.104, 0.045, 0.011, 0.014);
    }
    // 头发 / 帽子
    if (opt.hat === "bun") {
      mesh(head, SPH, hairM, 0, 0.075, -0.045, 0.117, 0.1, 0.11);
      mesh(head, SPH, hairM, 0, 0.135, -0.075, 0.062, 0.058, 0.062);
    } else if (opt.hat === "cap") {
      mesh(head, SPH, hairM, 0, 0.07, -0.045, 0.115, 0.095, 0.11);
      var cap = mat(opt.capColor || 0x3c4148);
      mesh(head, CYL, cap, 0, 0.105, 0, 0.122, 0.085, 0.122);
      mesh(head, SPH, cap, 0, 0.145, 0, 0.12, 0.045, 0.12);
    } else if (opt.hat === "knit") {
      var knit = mat(opt.capColor || 0xe8b62a);
      mesh(head, SPH, knit, 0, 0.05, -0.015, 0.124, 0.11, 0.124);
      mesh(head, CYL, knit, 0, 0.055, 0, 0.126, 0.055, 0.126);
      mesh(head, SPH, knit, 0, 0.16, 0, 0.045, 0.045, 0.045);
    } else {
      mesh(head, SPH, hairM, 0, 0.075, -0.045, 0.115, 0.098, 0.11);
    }
    if (opt.broom) {
      var br = new T.Group();
      br.position.set(0.34, 0, 0.16); br.rotation.z = 0.1;
      g.add(br);
      mesh(br, CYL, mat(0xa87c4e), 0, 0.85, 0, 0.021, 1.5, 0.021);
      mesh(br, CONE, mat(0x9a7c42), 0, 0.15, 0, 0.13, 0.4, 0.07, Math.PI, 0, 0);
      mesh(br, CYL, mat(0x8a6a34), 0, 0.34, 0, 0.055, 0.09, 0.04);
    }
    g.scale.setScalar(s);
    g.userData = { head: head, arms: arms, torso: torso };
    return g;
  }

  // ---- 场景物品 3D ----
  function snowTex() {
    return canvasTex(256, 256, function (c, w, h) {
      c.fillStyle = "#e6edf7"; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 300; i++) {
        c.fillStyle = i % 2 ? "rgba(160,180,215,.20)" : "rgba(255,255,255,.5)";
        c.beginPath();
        c.ellipse(Math.random() * w, Math.random() * h,
          8 + Math.random() * 30, 4 + Math.random() * 10, Math.random() * 3, 0, 6.29);
        c.fill();
      }
    });
  }
  function woodTex(base, dark) {
    return canvasTex(256, 256, function (c, w, h) {
      c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 70; i++) {
        c.strokeStyle = i % 2 ? dark : "rgba(255,225,190,.16)";
        c.lineWidth = 1 + Math.random() * 3;
        c.beginPath();
        var y = Math.random() * h;
        c.moveTo(0, y);
        c.bezierCurveTo(w * .3, y + 6, w * .7, y - 6, w, y);
        c.stroke();
      }
    });
  }
  // Blender export from scripts/sculpt_snow.py, in metres and Y-up.
  function blenderParts(data) {
    const root=new T.Group(), material=new T.MeshLambertMaterial({vertexColors:true});
    function bytes(str){
      const raw=atob(str),b=new Uint8Array(raw.length);
      for(let i=0;i<b.length;i++)b[i]=raw.charCodeAt(i);
      return b.buffer;
    }
    for(const name of Object.keys(data)){
      const packed=new DataView(bytes(data[name][0])),count=packed.byteLength/9;
      const xyz=new Float32Array(count*3),rgb=new Uint8Array(count*3);
      for(let i=0;i<count;i++)for(let k=0;k<3;k++){
        xyz[i*3+k]=packed.getInt16(i*9+2*k,true)/10000;
        rgb[i*3+k]=packed.getUint8(i*9+6+k);
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.BufferAttribute(xyz,3));
      geo.setAttribute("color",new T.BufferAttribute(rgb,3,true));
      geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data[name][1])),1));
      geo.computeVertexNormals();
      const part=new T.Mesh(geo,material);
      root.add(part);root.userData[name]=part;
    }

    return root;
  }
  function buildSnowman() {
    if(window.SNOW_MESH){
      const root=blenderParts(window.SNOW_MESH);
      root.userData.hat.position.y=1.85;
      root.userData.nose.position.set(0,1.66,.36);
      return root;
    }
    geos();
    var g = new T.Group();
    var snowM = new T.MeshLambertMaterial({ map: snowTex() });
    mesh(g, SPH, snowM, 0, 0.52, 0, 0.58, 0.54, 0.56);
    mesh(g, SPH, snowM, 0, 1.18, 0, 0.42, 0.4, 0.4);
    mesh(g, SPH, snowM, 0, 1.68, 0, 0.3, 0.29, 0.29);
    g.userData.nose=mesh(g, CONE, mat(0xe8641c), 0, 1.66, 0.36, 0.055, 0.34, 0.055,
      Math.PI / 2, 0, 0);
    for (var i = -1; i <= 1; i += 2) {
      mesh(g, SPH, mat(0x1d1a20), i * 0.1, 1.78, 0.26, 0.032, 0.04, 0.03);
      // 树枝臂
      var arm = new T.Group();
      arm.position.set(i * 0.38, 1.3, 0); arm.rotation.z = i * -0.85;
      g.add(arm);
      mesh(arm, CYL, mat(0x4a3421), 0, 0.3, 0, 0.028, 0.62, 0.028);
      mesh(arm, CYL, mat(0x4a3421), i * 0.09, 0.55, 0, 0.016, 0.26, 0.016,
        0, 0, i * 0.7);
      mesh(arm, CYL, mat(0x4a3421), i * -0.07, 0.6, 0, 0.014, 0.22, 0.014,
        0, 0, i * -0.6);
    }
    for (var k = 0; k < 3; k++)
      mesh(g, SPH, mat(0x1d1a20), 0, 1.3 - k * 0.17, 0.4 - k * 0.015,
        0.04, 0.04, 0.03);
    for(let j=-2;j<=2;j++)mesh(g,SPH,mat(0x322827),.042*j,1.59+j*j*.009,.289,.013,.013,.013);
    // 围巾 + 帽子
    mesh(g, new T.TorusGeometry(0.27, 0.085, 10, 22), mat(0xb81f24),
      0, 1.47, 0, 1, 1, 0.95, Math.PI / 2.1, 0, 0);
    mesh(g, BOX, mat(0xb81f24), 0.16, 1.22, 0.34, 0.15, 0.42, 0.05, 0.1, 0, 0.08);
    const hat = new T.Group();g.add(hat);g.userData.hat=hat;
    hat.position.y=1.85;
    mesh(hat, CYL, mat(0x2e3440), 0, .12, 0, 0.24, 0.26, 0.24);
    mesh(hat, CYL, mat(0x2e3440), 0, 0, 0, 0.36, 0.035, 0.36);
    mesh(hat, CYL, mat(0xb81f24), 0, .03, 0, 0.25, 0.07, 0.25);
    return g;
  }
  function buildWoodpile(w, h, d) {
    geos();
    var g = new T.Group();
    const rows=Math.max(3,Math.round(h/.21)),count=Math.max(3,Math.round(w/.23));
    const log=sculpt("log"),offset=new T.Object3D();
    const stack=new T.InstancedMesh(log.geometry,log.material,rows*count-Math.floor(rows/2));
    let k=0;
    for(let r=0;r<rows;r++){
      for(let i=0;i<count-r%2;i++){
        offset.position.set(-w/2+(i+.5+.5*(r%2))*w/count,.11+.2*r,.024*Math.sin(k*17));
        offset.rotation.z=k*2.4;
        offset.scale.set(1,1,d/.95);
        offset.updateMatrix();stack.setMatrixAt(k++,offset.matrix);
      }
    }
    stack.frustumCulled=false;
    g.add(stack);
    return g;
  }
  function buildJar() {
    geos();
    var g = new T.Group();
    var clay = new T.MeshLambertMaterial({ map: canvasTex(256, 256, function (c, w, h) {
      c.fillStyle = "#4c3b31"; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 4000; i++) {
        c.fillStyle = i % 2 ? "rgba(0,0,0,.16)" : "rgba(230,205,175,.12)";
        c.fillRect(Math.random() * w, Math.random() * h, 3, 2);
      }
      c.fillStyle = "rgba(235,242,250,.55)";
      c.fillRect(0, 0, w, 26);
    }) });
    var pts = [];
    [[0.01, 0], [0.3, 0], [0.42, 0.14], [0.47, 0.42], [0.43, 0.68],
     [0.33, 0.84], [0.3, 0.92], [0.35, 0.97], [0.35, 1.0]]
      .forEach(function (p) { pts.push(new T.Vector2(p[0], p[1])); });
    mesh(g, new T.LatheGeometry(pts, 20), clay, 0, 0, 0);
    mesh(g, CYL, mat(0x1c2129), 0, 0.965, 0, 0.3, 0.02, 0.3); // 缸口暗水/冰
    return g;
  }
  function buildBench() {
    geos();
    var g = new T.Group();
    var wood = new T.MeshLambertMaterial({ map: woodTex("#7a5636", "rgba(46,28,14,.5)") });
    for (var i = -1; i <= 1; i++)
      mesh(g, BOX, wood, 0, 0.46, i * 0.16, 1.5, 0.05, 0.14);
    for (var s = -1; s <= 1; s += 2) {
      mesh(g, BOX, wood, s * 0.62, 0.22, 0.17, 0.08, 0.46, 0.08, 0.12, 0, 0);
      mesh(g, BOX, wood, s * 0.62, 0.22, -0.17, 0.08, 0.46, 0.08, -0.12, 0, 0);
      mesh(g, BOX, wood, s * 0.62, 0.1, 0, 0.06, 0.05, 0.44);
    }
    return g;
  }
  function buildLantern(r) {
    geos();
    var g = new T.Group();
    var red = new T.MeshLambertMaterial({ map: canvasTex(256, 128, function (c, w, h) {
      c.fillStyle = "#c81e14"; c.fillRect(0, 0, w, h);
      for (var x = 0; x < w; x += 16) {
        c.fillStyle = "rgba(90,8,4,.45)"; c.fillRect(x, 0, 3, h);
        c.fillStyle = "rgba(255,170,90,.28)"; c.fillRect(x + 5, 0, 4, h);
      }
      c.fillStyle = "#f4c95a";
      c.font = "bold 52px serif"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("福", w / 4, h / 2); c.fillText("春", w * 3 / 4, h / 2);
    }), emissive: 0x661106 });
    mesh(g, SPH, red, 0, 0, 0, r, r * 0.82, r);
    mesh(g, CYL, mat(0xd8a83c), 0, r * 0.86, 0, r * 0.42, r * 0.22, r * 0.42);
    mesh(g, CYL, mat(0xd8a83c), 0, -r * 0.86, 0, r * 0.42, r * 0.22, r * 0.42);
    mesh(g, CYL, mat(0x8a2a1a), 0, r * 1.35, 0, 0.012, r * 0.8, 0.012);
    for (var i = 0; i < 7; i++)
      mesh(g, CYL, mat(0xd8a83c), (i - 3) * r * 0.07, -r * 1.3, 0,
        0.008, r * 0.75, 0.008, 0, 0, (i - 3) * 0.06);
    return g;
  }

  // ---- 鞭炮 3D：按旧商店图形状（蓝盒红星/蜜蜂/红筒牡丹/一串红炮/紫盒牡丹等）----
  function labelTex(draw) { return canvasTex(256, 256, draw); }
  function star(c, x, y, r, color) {
    c.fillStyle = color; c.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      var px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  }
  function peony(c, x, y, r, petal, core) {
    for (var i = 0; i < 8; i++) {
      c.fillStyle = petal; c.beginPath();
      c.ellipse(x + Math.cos(i * 0.785) * r * 0.55,
        y + Math.sin(i * 0.785) * r * 0.55, r * 0.52, r * 0.34, i * 0.785, 0, 6.29);
      c.fill();
    }
    c.fillStyle = core; c.beginPath(); c.arc(x, y, r * 0.34, 0, 6.29); c.fill();
  }
  function fuse(g, x, y, z, len) {
    var pts = [new T.Vector3(x, y, z),
      new T.Vector3(x + 0.03, y + len * 0.6, z),
      new T.Vector3(x + 0.1, y + len, z)];
    var tube = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 8, 0.016, 6);
    mesh(g, tube, mat(0xc9a24e), 0, 0, 0);
  }
  // A single folded-paper snap, separate from the shop carton.
  // Decode only the prop in use. Instances share immutable geometry.
  const propMeshes=new Map();
  function sculpt(name){
    if(!propMeshes.has(name)){
      const part=blenderParts({[name]:window.WINTER_PROPS[name]}).userData[name];
      part.name=name;
      propMeshes.set(name,part);
    }
    return propMeshes.get(name).clone();
  }
  function snap(){return sculpt("snap");}
  function buildItem(i,held=false) {
    geos();
    var g = new T.Group();
    var gold = mat(0xd8a83c), red = mat(0xc22218);
    if (i === 0) { // 摔炮：蓝盒红星
      var side = new T.MeshLambertMaterial({ map: labelTex(function (c, w, h) {
        c.fillStyle = "#1d5fa8"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#f6ecd2"; c.fillRect(26, 52, w - 52, h - 96);
        star(c, w / 2, h / 2 + 6, 62, "#d8261a");
        star(c, 34, 30, 15, "#f4c95a"); star(c, w - 34, 30, 15, "#f4c95a");
        c.fillStyle = "#123f73"; c.fillRect(0, h - 34, w, 34);
      }) });
      var top = new T.MeshLambertMaterial({ map: labelTex(function (c, w, h) {
        c.fillStyle = "#2370bd"; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#0f3f6e"; c.lineWidth = 7;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(w, h);
        c.moveTo(w, 0); c.lineTo(0, h); c.stroke();
        star(c, 40, 40, 16, "#f4c95a"); star(c, w - 40, h - 40, 16, "#f4c95a");
      }) });
      var blue = mat(0x1d5fa8);
      var box = new T.Mesh(BOX, [side, side, top, blue, side, side]);
      box.scale.set(0.62, 0.56, 0.62); box.position.y = 0.28;
      g.add(box);
    } else if (i === 1) { // 仙女棒：一束细杆金尖
      for (var k = 0; k < 5; k++) {
        var a = (k - 2) * 0.16;
        var rod = new T.Group();
        rod.rotation.z = a; g.add(rod);rod.add(sculpt("spark"));
        mesh(rod, CYL, mat(0x5a4632), 0, 0.42, 0, 0.013, 0.84, 0.013);
        mesh(rod, CYL, mat(0xb81f24), 0, 0.14, 0, 0.017, 0.16, 0.017);
        mesh(rod, SPH, mat(0xf4c95a, { emissive: 0x8a5a08 }), 0, 0.87, 0,
          0.035, 0.05, 0.035);
      }
    } else if (i === 2) { // 小蜜蜂：黄黑条纹身+翅膀
      var bodyM = new T.MeshLambertMaterial({ map: canvasTex(256, 128, function (c, w, h) {
        c.fillStyle = "#f2b21e"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#2b2118";
        c.fillRect(w * 0.34, 0, w * 0.16, h);
        c.fillRect(w * 0.62, 0, w * 0.15, h);
        c.fillRect(w * 0.88, 0, w * 0.12, h);
        star(c, w * 0.42, h * 0.42, 13, "#f4c95a");
        star(c, w * 0.69, h * 0.6, 11, "#f4c95a");
      }) });
      mesh(g, SPH, bodyM, 0.02, 0.34, 0, 0.34, 0.27, 0.27);
      mesh(g, SPH, mat(0xf2b21e), -0.32, 0.38, 0, 0.19, 0.18, 0.18); // 头
      for (var s = -1; s <= 1; s += 2) {
        mesh(g, SPH, mat(0x1d1a20), -0.44, 0.42, s * 0.09, 0.045, 0.055, 0.04);
        var wing = mesh(g, SPH, mat(0xf6e3b8, { transparent: true, opacity: 0.88 }),
          0.05, 0.62, s * 0.14, 0.24, 0.05, 0.13, s * 0.5, 0, -0.35);
        mesh(g, CYL, mat(0x2b2118), -0.4, 0.58, s * 0.07, 0.012, 0.18, 0.012,
          s * 0.5, 0, 0.5);
        mesh(g, SPH, gold, -0.46, 0.67, s * 0.12, 0.03, 0.03, 0.03);
        mesh(g, CYL, mat(0x2b2118), -0.05, 0.1, s * 0.12, 0.02, 0.16, 0.02,
          s * 0.4, 0, 0.2);
      }
      if(!held)fuse(g, 0.36, 0.3, 0, 0.16);
    } else if (i === 3) { // 地老鼠：紫鼠粉耳金花
      var mouseM = new T.MeshLambertMaterial({ map: canvasTex(256, 128, function (c, w, h) {
        c.fillStyle = "#7d3fae"; c.fillRect(0, 0, w, h);
        peony(c, w * 0.62, h * 0.45, 30, "#f2c14e", "#c97b1e");
        peony(c, w * 0.85, h * 0.7, 18, "#e8a83c", "#a85e14");
      }) });
      mesh(g, SPH, mouseM, 0.06, 0.3, 0, 0.36, 0.27, 0.26);
      mesh(g, CONE, mat(0x8a4ab5), -0.34, 0.28, 0, 0.17, 0.34, 0.16,
        0, 0, Math.PI / 2);
      mesh(g, SPH, mat(0xe87a9a), -0.52, 0.28, 0, 0.035, 0.035, 0.035);
      for (s = -1; s <= 1; s += 2) {
        mesh(g, SPH, mat(0x8a4ab5), -0.2, 0.52, s * 0.13, 0.11, 0.12, 0.045);
        mesh(g, SPH, mat(0xf2a0bc), -0.2, 0.52, s * 0.16, 0.075, 0.085, 0.03);
        mesh(g, SPH, mat(0x1d1a20), -0.38, 0.36, s * 0.11, 0.032, 0.04, 0.03);
        mesh(g, SPH, mat(0xe87a9a), -0.18, 0.05, s * 0.14, 0.09, 0.04, 0.06);
        mesh(g, SPH, mat(0xe87a9a), 0.26, 0.05, s * 0.15, 0.1, 0.04, 0.06);
      }
      var tailPts = [new T.Vector3(0.4, 0.34, 0), new T.Vector3(0.55, 0.5, 0),
        new T.Vector3(0.52, 0.72, 0)];
      mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3(tailPts), 10, 0.022, 6),
        mat(0xb81f24), 0, 0, 0);
      mesh(g, SPH, gold, 0.52, 0.75, 0, 0.035, 0.045, 0.035);
    } else if (i === 4) { // 窜天猴：绿火箭金星
      var rocketM = new T.MeshLambertMaterial({ map: canvasTex(256, 256, function (c, w, h) {
        c.fillStyle = "#1e7a46"; c.fillRect(0, 0, w, h);
        star(c, w / 2, h * 0.4, 42, "#f4c95a");
        c.fillStyle = "#d8a83c"; c.fillRect(0, 8, w, 16); c.fillRect(0, h - 30, w, 18);
      }) });
      var rk = new T.Group(); rk.add(sculpt("rocket"));rk.rotation.z = 0.5; g.add(rk);
      mesh(rk, CYL, mat(0xa87c4e), 0, 0.18, 0, 0.02, 0.5, 0.02);
      mesh(rk, CYL, rocketM, 0, 0.62, 0, 0.14, 0.52, 0.14);
      mesh(rk, CONE, mat(0x2a9a58), 0, 1.02, 0, 0.145, 0.3, 0.145);
      mesh(rk, CYL, gold, 0, 0.88, 0, 0.148, 0.045, 0.148);
      for (k = 0; k < 3; k++) {
        var fa = k * 2.094;
        mesh(rk, BOX, mat(0x1e7a46), Math.cos(fa) * 0.16, 0.42, Math.sin(fa) * 0.16,
          0.03, 0.24, 0.13, 0, -fa, 0.25);
      }
    } else if (i === 5) { // 二踢脚：红筒金牡丹
      var drumM = new T.MeshLambertMaterial({ map: canvasTex(256, 256, function (c, w, h) {
        c.fillStyle = "#c22218"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#d8a83c"; c.fillRect(0, 22, w, 20); c.fillRect(0, h - 42, w, 20);
        peony(c, w / 2, h / 2, 52, "#f2c14e", "#c97b1e");
        peony(c, 8, h / 2, 34, "#e8a83c", "#a85e14");
        peony(c, w - 8, h / 2, 34, "#e8a83c", "#a85e14");
      }) });
      for(const y of [.024,.108,.588,.66])
        mesh(g,CYL,gold,0,y,0,.304,.012,.304);
      mesh(g, CYL, drumM, 0, 0.34, 0, 0.3, 0.68, 0.3);
      mesh(g, CYL, mat(0xa81a12), 0, 0.685, 0, 0.3, 0.025, 0.3);
      fuse(g, 0, 0.69, 0, 0.2);
    } else if (i === 6) { // 一千响：一串红炮中国结
      var tubeM = new T.MeshLambertMaterial({ map: canvasTex(128, 128, function (c, w, h) {
        c.fillStyle = "#a81e14"; c.fillRect(0, 0, w, h);
        star(c, w / 2, h / 2, 26, "#f4c95a");
        c.fillStyle = "#d8a83c"; c.fillRect(0, 0, w, 12); c.fillRect(0, h - 12, w, 12);
      }) });
      mesh(g, CYL, mat(0x8a1a12), 0, 0.52, 0, 0.022, 1.0, 0.022);
      for (k = 0; k < 9; k++) {
        var yy = 0.88 - k * 0.095, sd = k % 2 ? 1 : -1;
        mesh(g, CYL, tubeM, sd * 0.13, yy, (k % 3 - 1) * 0.05,
          0.048, 0.25, 0.048, 0.25, 0, sd * 1.05);
        mesh(g, CYL, tubeM, sd * -0.05, yy - 0.04, sd * 0.09,
          0.048, 0.23, 0.048, -0.9, 0, sd * 0.5);
      }
      // 中国结
      mesh(g, new T.TorusGeometry(0.075, 0.026, 8, 18), red, 0, 1.1, 0);
      mesh(g, new T.TorusGeometry(0.075, 0.026, 8, 18), red, 0, 1.1, 0,
        1, 1, 1, 0, Math.PI / 2, 0);
      mesh(g, CYL, red, 0, 0.06, 0, 0.02, 0.16, 0.02);
    } else if (i === 7) { // 烟花喷泉：蓝锥金喷泉纹
      var coneM = new T.MeshLambertMaterial({ map: canvasTex(256, 256, function (c, w, h) {
        c.fillStyle = "#1d4f9e"; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#f4c95a"; c.lineWidth = 6;
        for (var j = -3; j <= 3; j++) {
          c.beginPath(); c.moveTo(w / 2, h * 0.82);
          c.quadraticCurveTo(w / 2 + j * 26, h * 0.4, w / 2 + j * 38, h * 0.18);
          c.stroke();
        }
        star(c, w * 0.24, h * 0.3, 16, "#f4c95a");
        star(c, w * 0.78, h * 0.36, 13, "#f4c95a");
        c.fillStyle = "#d8a83c"; c.fillRect(0, h - 26, w, 26);
      }) });
      mesh(g, CONE, coneM, 0, 0.42, 0, 0.36, 0.84, 0.36);
      mesh(g, CYL, gold, 0, 0.86, 0, 0.09, 0.07, 0.09);
      fuse(g, 0, 0.89, 0, 0.16);
    } else if (i === 8) { // 孔雀开屏：青蓝扇面
      var fanM = new T.MeshLambertMaterial({ map: canvasTex(256, 256, function (c, w, h) {
        c.fillStyle = "#0e7d86"; c.fillRect(0, 0, w, h);
        for (var j = 0; j < 7; j++) {
          var x = 26 + j * 34;
          c.fillStyle = "#12a3a8";
          c.beginPath(); c.ellipse(x, h * 0.42, 17, 62, (j - 3) * 0.16, 0, 6.29); c.fill();
          c.fillStyle = "#f2c14e";
          c.beginPath(); c.ellipse(x, h * 0.3, 11, 20, (j - 3) * 0.16, 0, 6.29); c.fill();
          c.fillStyle = "#14449e";
          c.beginPath(); c.arc(x, h * 0.3, 6.5, 0, 6.29); c.fill();
        }
      }), side: T.DoubleSide });
      var fan = mesh(g, new T.CylinderGeometry(0.52, 0.52, 0.72, 18, 1, true,
        -1.05, 2.1), fanM, 0, 0.52, -0.52);
      mesh(g, SPH, mat(0x1468a8), 0, 0.34, 0.1, 0.13, 0.2, 0.12);
      mesh(g, CYL, mat(0x1468a8), 0, 0.56, 0.14, 0.045, 0.24, 0.045, 0.25, 0, 0);
      mesh(g, SPH, mat(0x1a86c8), 0, 0.7, 0.18, 0.07, 0.07, 0.07);
      mesh(g, CONE, gold, 0, 0.68, 0.27, 0.025, 0.09, 0.025, Math.PI / 2, 0, 0);
      mesh(g, CYL, mat(0x1d4f9e), 0, 0.09, 0, 0.3, 0.18, 0.24);
      mesh(g, CYL, gold, 0, 0.185, 0, 0.31, 0.035, 0.25);
    } else if (i === 9) { // 加特林：橙黑筒束红绳
      var gatM = new T.MeshLambertMaterial({ map: canvasTex(128, 256, function (c, w, h) {
        c.fillStyle = "#e87a1c"; c.fillRect(0, 0, w, h * 0.55);
        c.fillStyle = "#33241c"; c.fillRect(0, h * 0.55, w, h * 0.45);
        star(c, w / 2, h * 0.3, 30, "#f4c95a");
      }) });
      const spots=[[0,0]];
      for(let k=0;k<6;k++)spots.push([.218*Math.sin(k*Math.PI/3),.218*Math.cos(k*Math.PI/3)]);
      spots.forEach(function (p) {
        mesh(g, CYL, gatM, p[0], 0.42, p[1], 0.105, 0.84, 0.105);
        mesh(g, CYL, mat(0x1c1410), p[0], 0.845, p[1], 0.088, 0.02, 0.088);
      });
      for(const y of [.09,.13,.66,.785])
        mesh(g,CYL,y===.66?mat(0x9b161c):gold,0,y,0,.348,y===.66?.116:.022,.348);
      mesh(g, new T.TorusGeometry(0.34, 0.035, 8, 24), red,
        0, 0.3, 0, 1, 1, 0.82, Math.PI / 2, 0, 0);
      mesh(g, SPH, red, 0, 0.3, 0.3, 0.07, 0.06, 0.05);
      for (s = -1; s <= 1; s += 2)
        mesh(g, CONE, red, s * 0.07, 0.14, 0.3, 0.045, 0.2, 0.045, Math.PI, 0, s * 0.25);
    } else if (i === 10 || i === 11) { // 组合礼花紫盒 / 鸿运满天红六角盒
      var hex = i === 11;
      var boxM = new T.MeshLambertMaterial({ map: labelTex(function (c, w, h) {
        c.fillStyle = hex ? "#b81f24" : "#6d2f96"; c.fillRect(0, 0, w, h);
        c.strokeStyle = "#d8a83c"; c.lineWidth = 7;
        c.strokeRect(14, 14, w - 28, h - 28);
        for(let j=0;j<6;j++){
          star(c,30+j*39,30,6,"#ffe395");
          star(c,30+j*39,h-30,6,"#ffe395");
        }
        if (hex) {
          c.strokeStyle = "#f2c14e"; c.lineWidth = 11;
          c.beginPath(); c.arc(w / 2, h / 2 - 12, 44, 0, 6.29); c.stroke();
          c.beginPath(); c.arc(w / 2, h / 2 - 12, 24, 0, 6.29); c.stroke();
          peony(c, 44, 52, 24, "#f2c14e", "#c97b1e");
          peony(c, w - 44, 52, 24, "#f2c14e", "#c97b1e");
        } else {
          peony(c, w / 2, h / 2, 66, "#e88ac8", "#b84a96");
          peony(c, 42, 46, 26, "#d8a83c", "#a85e14");
          peony(c, w - 42, h - 46, 26, "#d8a83c", "#a85e14");
        }
        c.font="bold 66px serif";
        c.textAlign="center";
        c.fillStyle="#ffdd80";
        c.strokeStyle="#972221";c.lineWidth=7;
        const mark=hex?"\u798f":"\u6625";
        for(const x of [w/2]){
          c.strokeText(mark,x,145);c.fillText(mark,x,145);
        }
      }) });
      var topM = new T.MeshLambertMaterial({ map: labelTex(function (c, w, h) {
        c.fillStyle = hex ? "#a81a20" : "#5d2680"; c.fillRect(0, 0, w, h);
        c.fillStyle = "#241118";
        for (var a = 0; a < 3; a++) for (var bb = 0; bb < 3; bb++) {
          c.beginPath();
          c.arc(52 + a * 76, 52 + bb * 76, 24, 0, 6.29); c.fill();
          c.strokeStyle = "#d8a83c"; c.lineWidth = 5; c.stroke();
        }
      }) });
      var geo = hex ? new T.CylinderGeometry(0.42, 0.42, 0.62, 6) : BOX;
      if(hex){
        // One upright label per side, with a separate UV range per facet.
        const uv=geo.attributes.uv;
        for(let j=0;j<14;j++)uv.setX(j,j%7);
        boxM.map.wrapS=T.RepeatWrapping;
      }
      var bx = new T.Mesh(geo, hex ? boxM : [boxM, boxM, topM, boxM, boxM, boxM]);
      if (!hex) bx.scale.set(0.66, 0.62, 0.66);
      bx.position.y = 0.31;
      if (hex) bx.rotation.y = 0;
      g.add(bx);
      if (hex) {
        var lid = mesh(g, CYL, topM, 0, 0.625, 0, 0.42, 0.02, 0.42);
        lid.geometry = new T.CylinderGeometry(0.42, 0.42, 0.02, 6);
        lid.rotation.y = 0;
      }
      fuse(g, 0.12, 0.63, 0.1, 0.14);
    }
    const detail=[null,null,"bee","mouse",null,"drum","chain","fountain","fan","gatling","spring","fortune"][i];
    if(detail)g.add(sculpt(detail));
    return g;
  }

  // ---- NPC v2 样机：蓬松棉袄车削躯干 + 写实脸贴图 + 肤色手 ----
  function puffyTorso(material) {
    var knots = [[0, 0.285], [0.14, 0.315], [0.36, 0.32], [0.56, 0.295],
      [0.70, 0.235], [0.78, 0.115]];
    function radius(y) {
      var i = 0;
      while (i < knots.length - 2 && y > knots[i + 1][0]) i++;
      var a = knots[i], b = knots[i + 1];
      var t = (y - a[0]) / (b[0] - a[0]);
      t = t * t * (3 - 2 * t);
      return a[1] + (b[1] - a[1]) * t;
    }
    var pts = [], n = 90;
    for (var k = 0; k <= n; k++) {
      var y = 0.78 * k / n;
      var r = radius(y) + Math.sin(y * 46) * 0.0055; // 绗缝蓬松波纹
      pts.push(new T.Vector2(Math.max(r, 0.02), y));
    }
    var geo = new T.LatheGeometry(pts, 36);
    geo.scale(1, 1, 0.76);
    return new T.Mesh(geo, material);
  }
  function buildNPC2(opt) {
    geos();
    var g = new T.Group();
    var coatTexO = new T.TextureLoader().load(opt.coatTex);
    coatTexO.wrapS = coatTexO.wrapT = T.MirroredRepeatWrapping;
    coatTexO.repeat.set(3, 2);
    var coat = new T.MeshLambertMaterial({ map: coatTexO, color: 0xb9bfd2 });
    var coatDark = new T.MeshLambertMaterial({ map: coatTexO, color: 0x8d93a8 });
    var scarfTexO = new T.TextureLoader().load(opt.scarfTex);
    scarfTexO.wrapS = scarfTexO.wrapT = T.MirroredRepeatWrapping;
    scarfTexO.repeat.set(2, 1);
    var scarfM = mat(0x8e1620);
    var skin = mat(0x8f6a4e), pants = mat(0x2b2b33), shoe = mat(0x2a2320);
    var hairM = mat(0x47433c);
    // 腿：大腿+小腿微弯，棉裤蓬松
    for (var i = -1; i <= 1; i += 2) {
      mesh(g, new T.CylinderGeometry(0.085, 0.105, 0.44, 14), pants,
        i * 0.11, 0.58, 0, 1, 1, 1.05);
      mesh(g, SPH, pants, i * 0.11, 0.38, 0.01, 0.088, 0.09, 0.095);
      mesh(g, new T.CylinderGeometry(0.068, 0.082, 0.36, 14), pants,
        i * 0.11, 0.2, 0, 1, 1, 1.05);
      mesh(g, SPH, shoe, i * 0.11, 0.04, 0.05, 0.075, 0.045, 0.14); // 棉鞋
      
    }
    // 躯干
    var torso = puffyTorso(coat);
    torso.position.y = 0.7;
    g.add(torso);
    mesh(g, SPH, coat, 0, 0.76, 0, 0.29, 0.09, 0.22); // 下摆
    // 门襟 + 盘扣（贴合肚子弧度）
    for (var k = 0; k < 5; k++) {
      var y = 1.42 - k * 0.15;
      var r = [0.205, 0.235, 0.245, 0.24, 0.225][k];
      mesh(g, SPH, mat(0x1f1820), 0, y, r, 0.021, 0.021, 0.013);
      mesh(g, BOX, coatDark, 0, y - 0.07, r - 0.008, 0.035, 0.13, 0.012,
        (k - 2) * 0.06, 0, 0);
    }
    // 口袋
    for (i = -1; i <= 1; i += 2)
      mesh(g, SPH, coatDark, i * 0.2, 0.95, 0.15, 0.085, 0.075, 0.04,
        0, i * -0.5, i * 0.15);
    // 手臂：肩球+上臂+肘+前臂微向前，肤色手带手指
    for (i = -1; i <= 1; i += 2) {
      var arm = new T.Group();
      arm.position.set(i * 0.24, 1.4, 0);
      arm.rotation.z = i * 0.22;
      arm.rotation.x = -0.08;
      g.add(arm);
      mesh(arm, SPH, coat, 0, 0.01, 0, 0.105, 0.11, 0.105); // 肩
      mesh(arm, new T.CylinderGeometry(0.078, 0.09, 0.34, 14), coat,
        0, -0.18, 0, 1, 1, 1.05);
      mesh(arm, SPH, coat, 0, -0.35, 0.01, 0.082, 0.085, 0.088); // 肘
      var fore = new T.Group();
      fore.position.set(0, -0.35, 0.01);
      fore.rotation.x = -0.38; // 前臂微向前抬
      arm.add(fore);
      mesh(fore, new T.CylinderGeometry(0.062, 0.078, 0.3, 14), coat,
        0, -0.14, 0, 1, 1, 1.05);
      mesh(fore, new T.CylinderGeometry(0.066, 0.066, 0.06, 14),
        mat(0x3a2c33), 0, -0.3, 0); // 袖口
      var hand = new T.Group();
      hand.position.set(0, -0.36, 0.005);
      fore.add(hand);
      mesh(hand, SPH, skin, 0, -0.035, 0, 0.047, 0.068, 0.03); // 手掌
      for (var f = 0; f < 4; f++)
        mesh(hand, new T.CylinderGeometry(0.011, 0.013, 0.055, 8), skin,
          -0.033 + f * 0.022, -0.105, 0.008, 1, 1, 1, 0.35, 0, (f - 1.5) * 0.07);
      mesh(hand, new T.CylinderGeometry(0.013, 0.015, 0.05, 8), skin,
        i * -0.05, -0.055, 0.015, 1, 1, 1, 0.3, 0, i * 0.7); // 拇指
    }
    // 围巾
    mesh(g, new T.TorusGeometry(0.118, 0.042, 12, 24), scarfM,
      0, 1.52, 0.01, 1, 1, 0.92, Math.PI / 2.12, 0, 0);
    mesh(g, BOX, scarfM, 0.07, 1.3, 0.21, 0.1, 0.34, 0.035, 0.1, 0, 0.06);
    mesh(g, BOX, scarfM, -0.055, 1.36, 0.215, 0.095, 0.22, 0.035, 0.08, 0, -0.05);
    // 头：头颅 + 写实脸曲面贴图 + 灰发髻
    var head = new T.Group();
    head.position.set(0, 1.66, 0);
    g.add(head);
    mesh(head, CYL, skin, 0, -0.14, 0, 0.052, 0.15, 0.052);
    mesh(head, SPH, skin, 0, 0, -0.008, 0.112, 0.132, 0.116);
    for (i = -1; i <= 1; i += 2)
      mesh(head, SPH, skin, i * 0.108, -0.015, -0.005, 0.018, 0.03, 0.024);
    var faceTexO = new T.TextureLoader().load(opt.faceTex);
    var faceGeo = new T.SphereGeometry(0.124, 30, 22,
      Math.PI / 2 - 1.02, 2.04, 0.42, 2.0);
    var face = new T.Mesh(faceGeo, new T.MeshLambertMaterial({
      map: faceTexO, color: 0xd6dae8 }));
    face.scale.set(0.94, 1.16, 0.98);
    face.position.set(0, 0.012, 0.004);
    head.add(face);
    // 头发：后脑+头顶灰发，发髻
    mesh(head, SPH, hairM, 0, 0.045, -0.052, 0.116, 0.125, 0.1);
    mesh(head, SPH, hairM, 0, 0.12, -0.045, 0.104, 0.062, 0.1);
    mesh(head, SPH, hairM, 0, 0.145, -0.105, 0.062, 0.058, 0.062);
    g.scale.setScalar((opt.h || 1.62) / 1.8);
    g.userData = { head: head };
    return g;
  }

  // ---- NPC v3 样机 A：整身照片纹理低模（三视图环绕贴图）----
  // 环绕贴图四等分：侧 | 正 | 侧(镜像) | 背，正面中心 u=0.375
  function wrapTex(url, kind) {
    var t = new T.TextureLoader().load(url);
    t.wrapS = T.RepeatWrapping;
    t.offset.x = kind === "sphere" ? 0.125 : 0.375; // 正面转到 +z
    return t;
  }
  function knitMat() {
    var t = canvasTex(256, 128, function (c, w, h) {
      c.fillStyle = "#a81620"; c.fillRect(0, 0, w, h);
      for (var x = 0; x < w; x += 7) {
        c.fillStyle = "rgba(60,4,8,.5)"; c.fillRect(x, 0, 3, h);
        c.fillStyle = "rgba(255,150,130,.20)"; c.fillRect(x + 4, 0, 2, h);
      }
      for (var y = 0; y < h; y += 9) {
        c.fillStyle = "rgba(60,4,8,.28)"; c.fillRect(0, y, w, 2);
      }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(4, 1);
    return new T.MeshLambertMaterial({ map: t, color: 0xc6ccdf });
  }
  function scarfTailMat() {
    var t = new T.TextureLoader().load("art-source/sample3-scarf-front.webp");
    return new T.MeshLambertMaterial({ map: t, color: 0xc6ccdf,
      side: T.DoubleSide });
  }
  function photoMat(url, kind, tint) {
    return new T.MeshLambertMaterial({
      map: wrapTex(url, kind), color: tint || 0xc6ccdf });
  }
  function profileLathe(knots, material, zScale, ripple) {
    var pts = [], n = 70, y0 = knots[0][0], y1 = knots[knots.length - 1][0];
    for (var k = 0; k <= n; k++) {
      var y = y0 + (y1 - y0) * k / n, i = 0;
      while (i < knots.length - 2 && y > knots[i + 1][0]) i++;
      var a = knots[i], b = knots[i + 1];
      var t = (y - a[0]) / (b[0] - a[0]);
      t = t * t * (3 - 2 * t);
      var r = a[1] + (b[1] - a[1]) * t;
      if (ripple) r += Math.sin(y * ripple[1]) * ripple[0];
      pts.push(new T.Vector2(Math.max(r, 0.015), y));
    }
    var geo = new T.LatheGeometry(pts, 36);
    if (zScale) geo.scale(1, 1, zScale);
    return new T.Mesh(geo, material);
  }
  function buildNPC3A(opt) {
    geos();
    var g = new T.Group();
    var base = opt.base || "art-source/sample3-";
    var coatM = photoMat(base + "coat.webp");
    var pantsM = photoMat(base + "pants.webp");
    var sleeveM = photoMat(base + "sleeve.webp");
    var scarfM = knitMat();
    var headM = photoMat(base + "head.webp", null, 0xd2d7e8);
    var skin = mat(0x9a7355), shoe = mat(0x1f1a17), hairM = mat(0x5a564e);
    // 腿：棉裤照片纹理，裤脚收口；一脚微前（站姿不对称）
    for (var i = -1; i <= 1; i += 2) {
      var leg = profileLathe([[0.055, 0.07], [0.1, 0.078], [0.3, 0.082],
        [0.46, 0.092], [0.62, 0.104], [0.8, 0.108]], pantsM, 0.92, [0.0022, 55]);
      leg.position.set(i * 0.096, 0, i > 0 ? 0.028 : -0.012);
      g.add(leg);
      mesh(g, SPH, shoe, i * 0.096, 0.038, (i > 0 ? 0.028 : -0.012) + 0.055,
        0.068, 0.042, 0.135);
      mesh(g, BOX, shoe, i * 0.096, 0.012, (i > 0 ? 0.028 : -0.012) + 0.05,
        0.125, 0.024, 0.26);
    }
    // 躯干：棉袄照片整身纹理（盘扣/口袋/绗缝都在照片里）
    var torso = profileLathe([[0.68, 0.235], [0.78, 0.25], [0.95, 0.25],
      [1.1, 0.24], [1.24, 0.22], [1.33, 0.185], [1.4, 0.12], [1.43, 0.07]],
      coatM, 0.72, [0.0025, 48]);
    g.add(torso);
    // 手臂：袖子照片纹理，自然下垂贴身，微弯
    for (i = -1; i <= 1; i += 2) {
      var arm = new T.Group();
      arm.position.set(i * 0.215, 1.325, 0);
      arm.rotation.z = i * 0.13;
      arm.rotation.x = i > 0 ? -0.1 : -0.04;
      g.add(arm);
      mesh(arm, SPH, sleeveM, 0, 0.01, 0, 0.072, 0.082, 0.078); // 肩头
      var upper = profileLathe([[-0.36, 0.064], [-0.2, 0.074], [0, 0.084]],
        sleeveM, 0.95);
      arm.add(upper);
      var fore = new T.Group();
      fore.position.set(0, -0.36, 0.008);
      fore.rotation.x = -0.16;
      arm.add(fore);
      fore.add(profileLathe([[-0.3, 0.052], [-0.16, 0.06], [0, 0.066]],
        sleeveM, 0.95));
      // 手：照片手贴片微弯 + 肤色背衬
      mesh(fore, SPH, skin, 0, -0.37, -0.012, 0.034, 0.064, 0.02);
      var handTex = new T.TextureLoader().load(base + "hand.png");
      var hand = new T.Mesh(
        new T.CylinderGeometry(0.048, 0.048, 0.14, 12, 1, true, -0.85, 1.7),
        new T.MeshLambertMaterial({ map: handTex, alphaTest: 0.4,
          side: T.DoubleSide, color: 0xb4bcd2 }));
      hand.position.set(0, -0.375, 0.012);
      
      if (i < 0) hand.scale.x = -1;
      fore.add(hand);
    }
    // 围巾：立体缠绕（环 + 前垂尾，照片纹理）
    var scarf = mesh(g, new T.TorusGeometry(0.1, 0.047, 14, 28), scarfM,
      0, 1.378, 0.008, 1, 1, 0.9, Math.PI / 2.08, 0, 0.04);
    var tail = new T.Mesh(
      new T.CylinderGeometry(0.185, 0.2, 0.3, 16, 1, true, -0.62, 1.24),
scarfTailMat());
    tail.position.set(0.01, 1.27, 0.045);
    tail.scale.set(0.92, 0.78, 0.8);
    g.add(tail);
    // 头：整头照片环绕（正脸/侧脸/后脑发髻）+ 发髻几何
    var head = new T.Group();
    head.position.set(0, 1.56, 0);
    head.rotation.set(0.03, -0.07, 0.045); // 头微倾去玩偶感
    g.add(head);
    mesh(head, CYL, skin, 0, -0.14, 0, 0.048, 0.13, 0.048);
    var skull = profileLathe([[-0.125, 0.045], [-0.1, 0.082], [-0.05, 0.1],
      [0.01, 0.106], [0.06, 0.1], [0.1, 0.078], [0.13, 0.035], [0.142, 0.008]],
      headM, 0.94);
    skull.scale.x = 0.9; head.add(skull);
    mesh(head, SPH, hairM, 0, 0.075, -0.095, 0.055, 0.052, 0.055); // 发髻
    g.rotation.z = 0.012; // 重心微偏
    g.scale.setScalar((opt.h || 1.62) / 1.67);
    g.userData = { head: head };
    return g;
  }

  // ---- NPC v3 样机 B：v2 基础上精修比例/腿/围巾 ----
  function buildNPC3B(opt) {
    geos();
    var g = new T.Group();
    var coatTexO = new T.TextureLoader().load(opt.coatTex);
    coatTexO.wrapS = coatTexO.wrapT = T.MirroredRepeatWrapping;
    coatTexO.repeat.set(3, 2);
    var coat = new T.MeshLambertMaterial({ map: coatTexO, color: 0xaab1c6 });
    var coatDark = new T.MeshLambertMaterial({ map: coatTexO, color: 0x7e8499 });
    var pantsM = photoMat("art-source/sample3-pants.webp", null, 0xb4bacc);
    var scarfM = knitMat();
    var skin = mat(0x8f6a4e), shoe = mat(0x2a2320), hairM = mat(0x4a463f);
    // 腿：照片棉裤纹理 + 裤脚，比例拉长
    for (var i = -1; i <= 1; i += 2) {
      var leg = profileLathe([[0.05, 0.068], [0.1, 0.076], [0.32, 0.08],
        [0.5, 0.09], [0.66, 0.1], [0.82, 0.104]], pantsM, 0.92, [0.002, 55]);
      leg.position.set(i * 0.094, 0, i > 0 ? 0.024 : -0.01);
      g.add(leg);
      mesh(g, SPH, shoe, i * 0.094, 0.036, (i > 0 ? 0.024 : -0.01) + 0.05,
        0.066, 0.04, 0.13);
    }
    // 躯干：肩收窄、下摆收，头身比约 1:6.5
    var torso = profileLathe([[0.7, 0.238], [0.82, 0.256], [0.98, 0.256],
      [1.12, 0.244], [1.25, 0.222], [1.34, 0.182], [1.41, 0.11], [1.44, 0.065]],
      coat, 0.74, [0.004, 46]);
    g.add(torso);
    for (var k = 0; k < 5; k++) {
      var y = 1.34 - k * 0.145;
      var r = [0.185, 0.21, 0.22, 0.215, 0.2][k];
      mesh(g, SPH, mat(0x1f1820), 0, y, r, 0.02, 0.02, 0.012);
    }
    for (i = -1; i <= 1; i += 2)
      mesh(g, SPH, coatDark, i * 0.178, 0.94, 0.125, 0.075, 0.065, 0.02,
        0, i * -0.5, i * 0.15);
    // 手臂贴身下垂，肩宽自然
    for (i = -1; i <= 1; i += 2) {
      var arm = new T.Group();
      arm.position.set(i * 0.208, 1.335, 0);
      arm.rotation.z = i * 0.12;
      arm.rotation.x = i > 0 ? -0.09 : -0.03;
      g.add(arm);
      mesh(arm, SPH, coat, 0, 0.01, 0, 0.078, 0.086, 0.082);
      arm.add(profileLathe([[-0.35, 0.062], [-0.18, 0.072], [0, 0.08]],
        coat, 0.95, [0.002, 50]));
      var fore = new T.Group();
      fore.position.set(0, -0.35, 0.008);
      fore.rotation.x = -0.14;
      arm.add(fore);
      fore.add(profileLathe([[-0.29, 0.05], [-0.15, 0.058], [0, 0.064]],
        coat, 0.95));
      mesh(fore, SPH, skin, 0, -0.36, 0.004, 0.042, 0.072, 0.028);
      for (var f = 0; f < 4; f++)
        mesh(fore, new T.CylinderGeometry(0.01, 0.012, 0.052, 8), skin,
          -0.03 + f * 0.02, -0.44, 0.012, 1, 1, 1, 0.3, 0, (f - 1.5) * 0.06);
    }
    // 围巾立体缠绕：双环 + 垂尾
    mesh(g, new T.TorusGeometry(0.1, 0.052, 14, 28), scarfM,
      0, 1.4, 0.008, 1, 1, 0.9, Math.PI / 2.08, 0, 0.05);
    mesh(g, new T.TorusGeometry(0.108, 0.04, 12, 26), scarfM,
      0.008, 1.362, 0.012, 1, 1, 0.9, Math.PI / 2.02, 0, -0.06);
    var tail = new T.Mesh(
      new T.CylinderGeometry(0.18, 0.195, 0.28, 16, 1, true, -0.6, 1.2),
scarfTailMat());
    tail.position.set(0.012, 1.27, 0.04);
    tail.scale.set(0.92, 0.78, 0.8);
    g.add(tail);
    // 头缩小、脸贴图对齐、头微倾
    var head = new T.Group();
    head.position.set(0, 1.55, 0);
    head.rotation.set(0.03, -0.06, 0.04);
    g.add(head);
    mesh(head, CYL, skin, 0, -0.12, 0, 0.046, 0.13, 0.046);
    mesh(head, SPH, skin, 0, 0, -0.006, 0.1, 0.12, 0.106);
    var faceTexO = new T.TextureLoader().load(opt.faceTex);
    var face = new T.Mesh(
      new T.SphereGeometry(0.112, 30, 22, Math.PI / 2 - 1.0, 2.0, 0.4, 2.05),
      new T.MeshLambertMaterial({ map: faceTexO, color: 0xc9cede }));
    face.scale.set(0.94, 1.14, 0.98);
    face.position.set(0, 0.01, 0.004);
    head.add(face);
    mesh(head, SPH, hairM, 0, 0.045, -0.048, 0.106, 0.114, 0.094);
    mesh(head, SPH, hairM, 0, 0.11, -0.042, 0.096, 0.056, 0.094);
    mesh(head, SPH, hairM, 0, 0.13, -0.098, 0.056, 0.052, 0.056);
    g.rotation.z = 0.012;
    g.scale.setScalar((opt.h || 1.62) / 1.67);
    g.userData = { head: head };
    return g;
  }

  // ---- NPC v4 样机：代码建模上限版（参数化曲面 + 几何小件 + 照片纹理）----
  // 环带曲面：rings=[{y,rx,rz,cz}] 超椭圆截面，绗缝蓬松位移
  function ringSurface(rings, material, seg, puff, uvRep) {
    seg = seg || 40;
    var pos = [], uv = [], idx = [], rows = [];
    // 加密环（Catmull-Rom 插值）
    var dense = [];
    for (var i = 0; i < rings.length - 1; i++) {
      var p0 = rings[Math.max(0, i - 1)], p1 = rings[i],
        p2 = rings[i + 1], p3 = rings[Math.min(rings.length - 1, i + 2)];
      var steps = 5;
      for (var s2 = 0; s2 < steps; s2++) {
        var t = s2 / steps, t2 = t * t, t3 = t2 * t, r = {};
        ["y", "rx", "rz", "cz", "cx"].forEach(function (k) {
          var a = p0[k] || 0, b = p1[k] || 0, c = p2[k] || 0, d = p3[k] || 0;
          r[k] = 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 +
            (-a + 3 * b - 3 * c + d) * t3);
        });
        dense.push(r);
      }
    }
    dense.push(rings[rings.length - 1]);
    dense.forEach(function (r, ri) {
      var row = [];
      for (var j = 0; j <= seg; j++) {
        var a = j / seg * Math.PI * 2;
        var ca = Math.cos(a), sa = Math.sin(a);
        // 超椭圆：前后略平
        var ex = 0.82;
        var px = Math.sign(ca) * Math.pow(Math.abs(ca), ex) * r.rx;
        var pz = Math.sign(sa) * Math.pow(Math.abs(sa), ex) * r.rz;
        var disp = puff ? Math.sin(r.y * 52 + Math.abs(px) * 9) * puff : 0;
        var len = Math.sqrt(px * px + pz * pz) || 1;
        px += px / len * disp; pz += pz / len * disp;
        pos.push((r.cx || 0) + px, r.y, (r.cz || 0) + pz);
        uv.push(j / seg * (uvRep || 3), ri / (dense.length - 1) * (uvRep || 3) * 0.8);
        row.push(pos.length / 3 - 1);
      }
      rows.push(row);
    });
    for (var ri2 = 0; ri2 < rows.length - 1; ri2++)
      for (var j2 = 0; j2 < seg; j2++) {
        var a2 = rows[ri2][j2], b2 = rows[ri2][j2 + 1],
          c2 = rows[ri2 + 1][j2], d2 = rows[ri2 + 1][j2 + 1];
        idx.push(a2, c2, b2, b2, c2, d2);
      }
    var geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new T.Mesh(geo, material);
  }
  // 沿折线渐细管（袖子/裤腿/围巾缠绕/手指）
  function limbTube(pts, radii, material, seg, zFlat) {
    seg = seg || 20;
    var curve = new T.CatmullRomCurve3(pts);
    var pos = [], uv = [], idx = [], rows = [], N = 26;
    var normal = new T.Vector3(1, 0, 0);
    for (var i = 0; i <= N; i++) {
      var t = i / N, p = curve.getPoint(t);
      var tan = curve.getTangent(t).normalize();
      // 平行传输法线，避免管身扭转/尖刺
      normal = normal.clone().sub(tan.clone()
        .multiplyScalar(normal.dot(tan))).normalize();
      if (normal.lengthSq() < 0.5) normal = new T.Vector3(0, 0, 1);
      var bin = new T.Vector3().crossVectors(tan, normal).normalize();
      var fi = t * (radii.length - 1), i0 = Math.floor(fi),
        i1 = Math.min(radii.length - 1, i0 + 1), fr = fi - i0;
      var r = radii[i0] * (1 - fr) + radii[i1] * fr;
      var row = [];
      for (var j = 0; j <= seg; j++) {
        var a = j / seg * Math.PI * 2;
        var off = normal.clone().multiplyScalar(Math.cos(a) * r)
          .add(bin.clone().multiplyScalar(Math.sin(a) * r * (zFlat || 1)));
        pos.push(p.x + off.x, p.y + off.y, p.z + off.z);
        uv.push(j / seg * 2, t * 2.4);
        row.push(pos.length / 3 - 1);
      }
      rows.push(row);
    }
    for (var ri = 0; ri < rows.length - 1; ri++)
      for (var j2 = 0; j2 < seg; j2++) {
        var a2 = rows[ri][j2], b2 = rows[ri][j2 + 1],
          c2 = rows[ri + 1][j2], d2 = rows[ri + 1][j2 + 1];
        idx.push(a2, b2, c2, b2, d2, c2);
      }
    var geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new T.Mesh(geo, material);
  }
  function hairTex() {
    return canvasTex(256, 256, function (c, w, h) {
      c.fillStyle = "#8d8d90"; c.fillRect(0, 0, w, h);
      for (var i = 0; i < 900; i++) {
        var x = Math.random() * w, y = Math.random() * h;
        c.strokeStyle = i % 3 ? "rgba(70,70,76,.55)" : "rgba(215,215,220,.6)";
        c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(x, y);
        c.quadraticCurveTo(x + 4, y + 16, x + 2, y + 34); c.stroke();
      }
    });
  }
  function frogButton(parent, x, y, z, material) {
    // 盘扣：左右祥云环 + 中间布疙瘩
    for (var s = -1; s <= 1; s += 2) {
      var loop = mesh(parent, new T.TorusGeometry(0.021, 0.0062, 8, 20),
        material, x + s * 0.032, y, z, 1.35, 0.72, 0.7);
      mesh(parent, new T.CylinderGeometry(0.0055, 0.0055, 0.03, 8),
        material, x + s * 0.011, y, z, 1, 1, 1, 0, 0, Math.PI / 2);
    }
    mesh(parent, SPH, material, x, y, z + 0.004, 0.0135, 0.0135, 0.011);
  }
  function buildHand4(side, skin, nail) {
    var g = new T.Group();
    // 手掌：掌骨隆起 + 大小鱼际
    mesh(g, SPH, skin, 0, -0.038, 0, 0.036, 0.052, 0.019);
    mesh(g, SPH, skin, side * -0.02, -0.055, 0.008, 0.02, 0.034, 0.016);
    mesh(g, SPH, skin, side * 0.022, -0.05, 0.006, 0.016, 0.03, 0.014);
    var lens = [0.06, 0.068, 0.063, 0.048];
    var xs = [-0.027, -0.009, 0.009, 0.026];
    for (var f = 0; f < 4; f++) {
      var fg = new T.Group();
      fg.position.set(xs[f] * (side > 0 ? 1 : -1), -0.082, 0.002);
      fg.rotation.z = (f - 1.5) * 0.045 * side;
      g.add(fg);
      var segL = [0.42, 0.33, 0.25], y = 0, curl = 0.12 + f * 0.03;
      var parent = fg;
      for (var s2 = 0; s2 < 3; s2++) {
        var joint = new T.Group();
        joint.position.y = y;
        joint.rotation.x = curl + s2 * 0.16;
        parent.add(joint);
        var L = lens[f] * segL[s2], r = 0.0088 - s2 * 0.0016 - (f === 3 ? 0.0012 : 0);
        mesh(joint, new T.CylinderGeometry(r * 0.88, r, L, 10), skin,
          0, -L / 2, 0, 1, 1, 0.88);
        mesh(joint, SPH, skin, 0, 0, 0, r, r * 0.92, r * 0.88);
        if (s2 === 2) {
          mesh(joint, SPH, skin, 0, -L, 0.001, r * 0.86, r * 0.95, r * 0.8);
          mesh(joint, SPH, nail, 0, -L + 0.004, -r * 0.82,
            r * 0.62, 0.0075, 0.0028); // 指甲（手背侧）
        }
        parent = joint; y = -L;
      }
    }
    // 拇指
    var th = new T.Group();
    th.position.set(side * -0.034, -0.045, 0.012);
    th.rotation.z = side * 0.62; th.rotation.x = 0.25;
    g.add(th);
    var tp = th, ty = 0;
    [0.032, 0.027].forEach(function (L, si) {
      var joint = new T.Group();
      joint.position.y = ty; joint.rotation.x = si * 0.3;
      tp.add(joint);
      var r = 0.0105 - si * 0.002;
      mesh(joint, new T.CylinderGeometry(r * 0.88, r, L, 10), skin, 0, -L / 2, 0, 1, 1, 0.9);
      mesh(joint, SPH, skin, 0, 0, 0, r, r, r * 0.9);
      if (si === 1) {
        mesh(joint, SPH, skin, 0, -L, 0, r * 0.85, r * 0.95, r * 0.8);
        mesh(joint, SPH, nail, 0, -L + 0.004, -r * 0.8, r * 0.6, 0.007, 0.0028);
      }
      tp = joint; ty = -L;
    });
    return g;
  }
  function scarfTail4(material) {
    // 垂尾缎带：S 弯 + 微扭 + 圆角下摆
    var W = 14, H = 26, pos = [], uv = [], idx = [];
    for (var iy = 0; iy <= H; iy++) {
      var v = iy / H;
      var width = 0.058 * (1 - v * 0.16);
      var cz = Math.sin(v * 2.6) * 0.016 + v * v * 0.012;
      var cx = Math.sin(v * 1.7) * 0.008;
      for (var ix = 0; ix <= W; ix++) {
        var u = ix / W * 2 - 1;
        var round = Math.pow(Math.abs(u), 4) * 0.045 * Math.pow(v, 6);
        var fold = Math.cos(u * Math.PI * 1.6) * 0.006 * (0.3 + v);
        pos.push(cx + u * width, -v * 0.33 + round, cz + fold + u * v * 0.01);
        uv.push(ix / W, 1 - v);
      }
    }
    for (var y2 = 0; y2 < H; y2++)
      for (var x2 = 0; x2 < W; x2++) {
        var a = y2 * (W + 1) + x2, b = a + 1, c = a + W + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    var geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new T.Mesh(geo, material);
  }
  function faceCanvasTex5(role) {
    // B 方案：代码手绘绘本脸（无照片），五官居中与脸贴片 UV 对齐
    return canvasTex(512, 512, function (c, w, h) {
      var gr = c.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, "#eec39c"); gr.addColorStop(0.55, "#e6b48a");
      gr.addColorStop(1, "#d9a276");
      c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.lineCap = "round";
      c.translate(256, 262); c.scale(1.42, 1.14); c.translate(-256, -262);
      // 腮红
      [-1, 1].forEach(function (s) {
        var rg = c.createRadialGradient(256 + s * 92, 330, 4,
          256 + s * 92, 330, 52);
        rg.addColorStop(0, "rgba(232,130,105,.5)");
        rg.addColorStop(1, "rgba(232,130,105,0)");
        c.fillStyle = rg;
        c.beginPath(); c.arc(256 + s * 92, 330, 52, 0, 7); c.fill();
      });
      // 额头细纹
      c.strokeStyle = "rgba(160,105,70,.45)"; c.lineWidth = 3;
      (role==="npc-a2"||role==="npc-b0"?[]:[118, 146]).forEach(function (y, i) {
        c.beginPath();
        c.moveTo(256 - 78 + i * 14, y);
        c.quadraticCurveTo(256, y - 12, 256 + 78 - i * 14, y);
        c.stroke();
      });
      [-1, 1].forEach(function (s) {
        var ex = 256 + s * 68;
        // 灰白眉毛（柔和弧）
        c.strokeStyle = "rgba(120,118,120,.9)"; c.lineWidth = 11;
        c.beginPath();
        c.moveTo(ex - s * 42, 202);
        c.quadraticCurveTo(ex, 182, ex + s * 44, 198);
        c.stroke();
        // 笑眼：上眼睑弧 + 眼珠 + 眼角纹
        c.strokeStyle = "#4a3226"; c.lineWidth = 6;
        c.beginPath();
        c.moveTo(ex - 36, 248);
        c.quadraticCurveTo(ex, 222, ex + 36, 248);
        c.stroke();
        c.fillStyle = "#38241a";
        c.beginPath(); c.ellipse(ex, 242, 13, 10, 0, 0, 7); c.fill();
        c.fillStyle = "rgba(255,250,240,.9)";
        c.beginPath(); c.arc(ex + 4, 238, 3.4, 0, 7); c.fill();
        c.strokeStyle = "rgba(160,105,70,.5)"; c.lineWidth = 3;
        if(role!=="npc-a2")for (var k = 0; k < 3; k++) {
          c.beginPath();
          c.moveTo(ex + s * 40, 244 + k * 7);
          c.lineTo(ex + s * (58 + k * 3), 240 + k * 10);
          c.stroke();
        }
        if(role==="npc-a2"||role==="npc-b0")return;
        // 法令纹
        c.strokeStyle = "rgba(165,105,68,.55)"; c.lineWidth = 4;
        c.beginPath();
        c.moveTo(256 + s * 34, 322);
        c.quadraticCurveTo(256 + s * 66, 356, 256 + s * 58, 392);
        c.stroke();
      });
      // 鼻子：柔和弧线 + 鼻翼
      c.strokeStyle = "rgba(165,105,68,.75)"; c.lineWidth = 5;
      c.beginPath();
      c.moveTo(262, 268);
      c.quadraticCurveTo(272, 308, 256, 322);
      c.quadraticCurveTo(240, 322, 238, 312);
      c.stroke();
      c.beginPath();
      c.moveTo(274, 312);
      c.quadraticCurveTo(276, 324, 264, 324);
      c.stroke();
      // 微笑嘴
      c.strokeStyle = "#a85a4c"; c.lineWidth = 7;
      c.beginPath();
      c.moveTo(206, 388);
      c.quadraticCurveTo(256, 420, 306, 388);
      c.stroke();
      c.fillStyle = "rgba(196,110,95,.55)";
      c.beginPath();
      c.moveTo(214, 392);
      c.quadraticCurveTo(256, 420, 298, 392);
      c.quadraticCurveTo(256, 406, 214, 392);
      c.fill();
    });
  }
  function buildNPC4(opt) {
    geos();
    opt = opt || {};
    var base = opt.base || "art-source/sample4-";
    var g = new T.Group();
    function pMat(file, tint, rx, ry) {
      var t = opt.village ? (file==="pants.webp" ? coatTex("#383442","#292432") : coatTex(opt.palette[1],opt.palette[2],opt.palette[3])) : new T.TextureLoader().load(base + file);
      t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
      if (rx) t.repeat.set(rx, ry);
      t.anisotropy = 4;
      return new T.MeshLambertMaterial({ map: t, color: tint || 0xb8c0d4 });
    }
    var coatM = pMat("coat.webp", 0xbfc6d8);
    var sleeveM = pMat("sleeve.webp", 0xbfc6d8);
    var pantsM = pMat("pants.webp", 0x939db0, 0.6, 0.6);
    var scarfM = knitMat(); scarfM.color = new T.Color(0xb4bccd);
    scarfM.side = T.DoubleSide;
    var faceMode = opt.faceMode || "photo"; // photo=v4 / gen=v5A生图脸 / code=v5B手绘脸
    if(opt.village && opt.role!=="npc-a0")scarfM=new T.MeshLambertMaterial({color:opt.palette[5],side:T.DoubleSide});
    var skin = mat(faceMode === "photo" ? 0x8a684e : 0xc79a76),
      skinDark = mat(faceMode === "photo" ? 0x75563f : 0xa87e5e),
      nail = mat(0xb08a72), shoeM = mat(0x201b19), soleM = mat(0x241c16);
    var frogM = mat(0x3d2438);
    var hairM = new T.MeshLambertMaterial({ map: hairTex(), color: 0xb9bfce });
    hairM.map.wrapS = hairM.map.wrapT = T.MirroredRepeatWrapping;

    const hips=[];
    // ---- 腿：大腿-膝-小腿曲线棉裤 + 裤脚卷边 ----
    for (var i = -1; i <= 1; i += 2) {
      var fwd = i > 0 ? 0.03 : -0.014; // 一脚微前
      var leg = limbTube([
        new T.Vector3(i * 0.088, 0.84, fwd * 0.3),
        new T.Vector3(i * 0.09, 0.62, fwd * 0.6),
        new T.Vector3(i * 0.09, 0.44, fwd + 0.012),
        new T.Vector3(i * 0.088, 0.24, fwd),
        new T.Vector3(i * 0.087, 0.09, fwd)],
        [0.104, 0.098, 0.084, 0.076, 0.07], pantsM, 16, 0.94);
      const hip=new T.Group();hip.position.y=.78;g.add(hip);hips.push(hip);
      leg.position.y=-.78;hip.add(leg);
      mesh(hip,new T.TorusGeometry(.068,.013,10,24),pantsM,
        i*.087,.095-.78,fwd,1,.94,1,Math.PI/2,0,0);
      var shoe=new T.Group();
      shoe.position.set(i*.087,-.78,fwd+.018);
      shoe.rotation.y=i*.09;
      hip.add(shoe);
      if(opt.village) mesh(shoe,CYL,shoeM,0,.089,-.014,.068,.108,.073);
      mesh(shoe, SPH, soleM, 0, 0.014, 0.035, 0.062, 0.016, 0.135);
      mesh(shoe, SPH, shoeM, 0, 0.042, 0.028, 0.058, 0.04, 0.122);
      mesh(shoe, SPH, shoeM, 0, 0.055, -0.055, 0.052, 0.045, 0.055);
      mesh(shoe, new T.TorusGeometry(0.045, 0.0035, 6, 20), mat(0x55483e),
        0, 0.052, 0.085, 1, 0.75, 1, 0.5, 0, 0); // 鞋头明线
    }
    // ---- 躯干：肩-胸-腹-臀曲线，肚子微前凸 ----
    var torso = ringSurface([
      { y: 0.7, rx: 0.228, rz: 0.168, cz: 0.004 },
      { y: 0.78, rx: 0.248, rz: 0.182, cz: 0.008 },
      { y: 0.92, rx: 0.252, rz: 0.19, cz: 0.014 },
      { y: 1.04, rx: 0.242, rz: 0.188, cz: 0.016 },
      { y: 1.15, rx: 0.228, rz: 0.176, cz: 0.012 },
      { y: 1.24, rx: 0.21, rz: 0.16, cz: 0.006 },
      { y: 1.31, rx: 0.178, rz: 0.138, cz: 0.0 },
      { y: 1.36, rx: 0.125, rz: 0.105, cz: -0.004 },
      { y: 1.385, rx: 0.07, rz: 0.062, cz: -0.006 }],
      coatM, 34, 0.0022, 5);
    g.add(torso);
    // 下摆包边
    mesh(g, new T.TorusGeometry(0.232, 0.011, 10, 40), coatM,
      0, 0.705, 0.004, 1, 0.74, 1, Math.PI / 2, 0, 0);
    // 门襟压线（贴合腹弧的细管）
    var placketPts = [];
    [[0.72, 0.176], [0.86, 0.198], [1.0, 0.2], [1.14, 0.188], [1.26, 0.166],
     [1.34, 0.132]].forEach(function (p) {
      placketPts.push(new T.Vector3(0.004, p[0], p[1]));
    });
    g.add(limbTube(placketPts, [0.006, 0.006, 0.006, 0.006, 0.006, 0.006],
      frogM, 8));
    // 盘扣 x4（几何环+疙瘩）
    [[1.245, 0.172], [1.1, 0.198], [0.955, 0.202], [0.815, 0.194]]
      .forEach(function (p) { frogButton(g, 0.004, p[0], p[1], frogM); });
    // 斜插口袋：袋口压线 + 微凸袋身
    for (i = -1; i <= 1; i += 2) {
      var pocket = new T.Group();
      pocket.position.set(i * 0.152, 0.9, 0.148);
      pocket.rotation.set(-0.12, i * -0.52, i * 0.5);
      g.add(pocket);
      mesh(pocket, SPH, coatM, 0, -0.045, -0.006, 0.082, 0.075, 0.028);
      mesh(pocket, new T.CylinderGeometry(0.007, 0.007, 0.15, 8), frogM,
        0, 0.012, 0.012, 1, 1, 1, 0, 0, Math.PI / 2);
      mesh(pocket, new T.CylinderGeometry(0.004, 0.004, 0.14, 8), frogM,
        0, -0.012, 0.014, 1, 1, 1, 0, 0, Math.PI / 2);
    }
    // ---- 手臂：肩-上臂-肘-前臂曲线袖 + 罗纹袖口 + 手 ----
    var arms = [];
    for (i = -1; i <= 1; i += 2) {
      var arm = new T.Group();
      arm.position.set(i * 0.178, 1.3, 0.002);
      arm.rotation.z = i * 0.1;
      g.add(arm); arms.push(arm);
      if(opt.role==="npc-a0")
        mesh(arm, SPH, sleeveM, i*.014, .011, 0, .081, .063, .078);
      else mesh(arm, SPH, sleeveM, i * 0.004, -0.01, 0, 0.058, 0.066, 0.062);
      var bend = i > 0 ? 0.055 : 0.03;
      arm.add(limbTube([
        new T.Vector3(i * 0.014, 0.02, 0),
        new T.Vector3(i * 0.026, -0.16, 0.006),
        new T.Vector3(i * 0.03, -0.3, 0.018),
        new T.Vector3(i * 0.026, -0.44, bend),
        new T.Vector3(i * 0.02, -0.545, bend + 0.022)],
        [0.08, 0.076, 0.068, 0.06, 0.054], sleeveM, 16, 0.96));
      // 罗纹袖口
      var cuff = mesh(arm, new T.CylinderGeometry(0.056, 0.058, 0.055, 22),
        sleeveM, i * 0.02, -0.552, bend + 0.024, 1, 1, 0.96, -0.18, 0, 0);
      mesh(arm, new T.TorusGeometry(0.055, 0.007, 8, 22), frogM,
        i * 0.02, -0.578, bend + 0.029, 1, 0.96, 1, Math.PI / 2 - 0.18, 0, 0);
      var hand = opt.village ? new T.Group() : buildHand4(i, skin, nail);
      if(opt.village){
        mesh(arm,SPH,sleeveM,i*.004,-.01,0,.079,.083,.076);
        mesh(hand,SPH,scarfM,0,-.05,0,.047,.068,.044);
        mesh(hand,SPH,scarfM,-i*.032,-.04,.026,.021,.039,.022,.37,0,-i*.46);
        mesh(hand,CYL,frogM,0,-.004,0,.05,.032,.05);
      }
      hand.position.set(i * 0.02, -0.578, bend + 0.03);
      hand.rotation.set(0.1, i * -0.25, i * 0.06);
      arm.add(hand);
    }
    // ---- 围巾：螺旋双圈缠绕 + 垂尾缎带 + 流苏 ----
    var scarfPts = [];
    for (var k = 0; k <= 40; k++) {
      var a = k / 40 * Math.PI * 4.15 + 0.6;
      var rr = 0.104 - k / 40 * 0.008;
      scarfPts.push(new T.Vector3(Math.cos(a) * rr,
        1.372 + k / 40 * 0.052 + Math.sin(a * 2) * 0.004,
        0.006 + Math.sin(a) * rr * 0.88));
    }
    g.add(limbTube(scarfPts,
      [0.04, 0.044, 0.046, 0.044, 0.04], scarfM, 14, 0.92));
    var tail = scarfTail4(scarfM);
    tail.position.set(0.045, 1.4, 0.142); tail.scale.set(0.68, 1.12, 1);
    tail.rotation.set(0.1, -0.12, 0.07);
    g.add(tail);
    for (k = 0; k < 7; k++)
      mesh(g, new T.CylinderGeometry(0.0028, 0.0022, 0.022, 6), scarfM,
        0.045 + (k - 3) * 0.014, 1.052, 0.152, 1, 1, 1,
        0.12, 0, (k - 3) * 0.05); // 流苏
    var tail2 = scarfTail4(scarfM);
    tail2.position.set(-0.055, 1.385, 0.118);
    tail2.rotation.set(0.14, 0.18, -0.1);
    tail2.scale.set(0.88, 0.62, 1);
    g.add(tail2);
    // ---- 头：颅形 + 羽化脸贴图 + 耳 + 灰发/发髻 ----
    var head = new T.Group();
    head.position.set(0, 1.535, 0.004);
    head.rotation.set(0.025, -0.06, 0.035);
    g.add(head);
    mesh(head, new T.CylinderGeometry(0.045, 0.052, 0.13, 16), skinDark,
      0, -0.125, -0.004); // 脖子
    if(opt.village && opt.role==="npc-a0" && window.LIU_MESH){
      const liu=blenderParts(window.LIU_MESH);
      head.add(liu);
      head.userData.expression=liu.userData;
      liu.userData.blink.visible=false;
    }else{
    mesh(head, SPH, skin, 0, -0.085, 0.018, 0.062, 0.05, 0.055); // 下颌/双下巴
    var skull = ringSurface([
      { y: -0.115, rx: 0.048, rz: 0.05, cz: 0.012 },
      { y: -0.085, rx: 0.078, rz: 0.08, cz: 0.008 },
      { y: -0.04, rx: 0.096, rz: 0.098, cz: 0.002 },
      { y: 0.01, rx: 0.102, rz: 0.104, cz: -0.002 },
      { y: 0.06, rx: 0.098, rz: 0.102, cz: -0.006 },
      { y: 0.1, rx: 0.082, rz: 0.088, cz: -0.008 },
      { y: 0.13, rx: 0.052, rz: 0.058, cz: -0.008 },
      { y: 0.148, rx: 0.012, rz: 0.014, cz: -0.008 }],
      skin, 36, 0, 1);
    skull.scale.x = 0.9; head.add(skull);
    // 脸：羽化 alpha 贴片（v4 照片 / v5A 生图绘本脸 / v5B 代码手绘脸）
    var faceTex = faceMode === "code" ? faceCanvasTex5(opt.role)
      : new T.TextureLoader().load(faceMode === "gen"
        ? "art-source/sample5-face.png" : base + "face.png");
    // 脸贴片与颅形同 profile 外扩 4mm，避免球面贴片钻进颅内
    var fprof = [[-0.1, 0.062, 0.064, 0.01], [-0.07, 0.086, 0.088, 0.006],
      [-0.03, 0.1, 0.102, 0.001], [0.02, 0.106, 0.108, -0.002],
      [0.06, 0.102, 0.106, -0.005], [0.095, 0.088, 0.094, -0.007],
      [0.12, 0.062, 0.068, -0.008]];
    var fpos = [], fuv = [], fidx = [], FSEG = 28;
    fprof.forEach(function (r, ri) {
      for (var j = 0; j <= FSEG; j++) {
        var th = (j / FSEG - 0.5) * 1.72;
        var sx = Math.sin(th), cz2 = Math.cos(th);
        fpos.push(Math.sign(sx) * Math.pow(Math.abs(sx), 0.82) * r[1], r[0],
          r[3] + Math.sign(cz2) * Math.pow(Math.abs(cz2), 0.82) * r[2]);
        fuv.push(j / FSEG, ri / (fprof.length - 1));
      }
    });
    for (var ri2 = 0; ri2 < fprof.length - 1; ri2++)
      for (var j2 = 0; j2 < FSEG; j2++) {
        var a = ri2 * (FSEG + 1) + j2, b = a + 1, c = a + FSEG + 1, d = c + 1;
        fidx.push(a, b, c, b, d, c);
      }
    var fgeo = new T.BufferGeometry();
    fgeo.setAttribute("position", new T.Float32BufferAttribute(fpos, 3));
    fgeo.setAttribute("uv", new T.Float32BufferAttribute(fuv, 2));
    fgeo.setIndex(fidx); fgeo.computeVertexNormals();
    var face = new T.Mesh(fgeo, new T.MeshLambertMaterial({
      map: faceTex, transparent: true, color: 0xe2e7f2, depthWrite: false,
      side: T.DoubleSide }));
    head.add(face);
    for (i = -1; i <= 1; i += 2) {
      mesh(head, SPH, skin, i * 0.096, -0.02, -0.006, 0.013, 0.026, 0.02); // 耳（收小贴头）
      mesh(head, SPH, skinDark, i * 0.103, -0.018, -0.002, 0.006, 0.015, 0.011);
    }
    // 头发：后脑+头顶发盖（发丝纹理）+ 发髻扭结；v5 去掉两鬓耳罩片，
    // 发盖后移上提，侧面与脸贴片羽化衔接
    if (faceMode === "photo") {
      mesh(head, SPH, hairM, 0, 0.068, -0.048, 0.104, 0.104, 0.096);
      mesh(head, SPH, hairM, 0, 0.116, -0.026, 0.092, 0.054, 0.09);
      for (i = -1; i <= 1; i += 2)
        mesh(head, SPH, hairM, i * 0.088, 0.028, -0.028, 0.034, 0.082, 0.07);
      mesh(head, SPH, hairM, 0, 0.005, -0.062, 0.092, 0.095, 0.07);
    } else {
      mesh(head, SPH, hairM, 0, 0.07, -0.045, 0.102, 0.1, 0.09);
      mesh(head, SPH, hairM, 0, 0.112, -0.024, 0.088, 0.052, 0.084);
      mesh(head, SPH, hairM, 0, 0.02, -0.078, 0.088, 0.088, 0.06);
      // 鬓角小束（贴头薄片，不再耳罩）
      for (i = -1; i <= 1; i += 2)
        mesh(head, SPH, hairM, i * 0.087, 0.05, -0.03, 0.02, 0.07, 0.05);
    }
    if(opt.village && opt.role!=="npc-a0" && opt.role!=="npc-b0")hairM.color.set(opt.role==="npc-b1"?0xc8c5c1:0x413536);
    if(!opt.village||opt.role==="npc-a0"||opt.role==="npc-b0"){
    var bun = mesh(head, SPH, hairM, 0, 0.112, -0.118, 0.058, 0.054, 0.052);
    mesh(head, new T.TorusGeometry(0.042, 0.014, 10, 22), hairM,
      0, 0.1, -0.118, 1, 1, 1, 0.5, 0.3, 0.4); // 发髻扭纹
    mesh(head, new T.CylinderGeometry(0.0035, 0.0035, 0.11, 8), mat(0x2c2622),
      0.01, 0.105, -0.125, 1, 1, 1, Math.PI / 2.3, 0, 1.25); // 发簪
    }
    }
    g.rotation.z = 0.01;
    g.scale.setScalar((opt.h || 1.62) / 1.62);
    if(opt.village && opt.role!=="npc-a0"){
      tail.position.set(.083,1.38,.162);tail.scale.y=.83;
      tail2.position.set(-.072,1.38,.15);tail2.rotation.x=-.25;
    }
    var t0 = Math.random() * 6;
    g.userData = { hips, head: head, arms: arms, torso: torso,
      tick: function (t) {
        var b = Math.sin(t * 1.5 + t0);
        torso.scale.set(1 + b * 0.006, 1, 1 + b * 0.009); // 呼吸
        head.rotation.z = 0.035 + Math.sin(t * 0.6 + t0) * 0.012;
        head.position.y = 1.535 + b * 0.0022;
        arms[0].rotation.x = Math.sin(t * 0.9 + t0) * 0.02;
        arms[1].rotation.x = Math.sin(t * 0.9 + t0 + 0.7) * 0.02;
        tail.rotation.x = (opt.village && opt.role!=="npc-a0"?-.21:.1) + Math.sin(t * 1.1 + t0) * 0.03;
      } };
    return g;
  }

  // 刘奶奶手掌与扫帚共用握点。扫帚根部贴地，脚不跟随摄像机。
  const neighbors = {
    "npc-a0": ["扫雪的刘奶奶","#842841","#601d38","#e69c82",0xb51d24,0x942533,"新年好呀！刚扫出一条道，走这边，小心滑。"],
    "npc-a1": ["鞭炮摊老周","#235350","#193839",null,0x232937,0xa93c22,"过年好！摊上十二样，慢慢挑。"],
    "npc-a2": ["邻居小虎","#d95522","#ac3217",null,0xf5ae32,0x278298,"看我拿仙女棒画个圈！你会写福字吗？"],
    "npc-b0": ["二婶","#6b397e","#40224f","#e8acaa",0x31252a,0xe58549,"冻坏了吧？回屋吃口热饺子！"],
    "npc-b1": ["孙爷爷","#5d6756","#37443a",null,0x483634,0x643027,"新年好，等雪停了，陪爷爷下盘棋？"],
    "npc-b2": ["桥边李叔","#365d66","#173543",null,0x375066,0xc08a37,"桥上结霜了，从这边慢慢走。"]
  };
  function dressNeighbor(head,role,rig) {
    const cap=mat(neighbors[role][4]), gold=mat(0xffce72);
    const child=role==="npc-a2", aunt=role==="npc-b0", elder=role==="npc-b1";
    if(role==="npc-a1"&&rig.tailored){
      for(const sleeve of rig.arms){
        sleeve.position.x*=1.16;
        sleeve.children[0].scale.set(1.15,1,1.14);
      }
      rig.torso.children[2].position.y=-.036;
      // Move the lips, moustache and cheek surface together as he flinches.
      const face=head.userData.face,src=face.geometry.attributes.position;
      const flinch=src.clone(),smile=src.clone();
      for(let j=0;j<src.count;j++){
        const x=Math.abs(src.getX(j)),y=src.getY(j);
        if(src.getZ(j)<.062)continue;
        const corner=Math.exp(-(((x-.037)/.021)**2+((y+.044)/.019)**2));
        const lower=Math.exp(-((x/.032)**2+((y+.060)/.017)**2));
        flinch.setY(j,y-.021*corner+.009*lower);
        smile.setY(j,y+.005*corner-.006*lower);
      }
      face.geometry.morphAttributes.position=[flinch,smile];
      face.updateMorphTargets();
    }
    if(!rig.tailored){
    head.scale.setScalar(child?1.38:1.09);
    if (aunt) {
      for(let s of [-1,1]){
        mesh(head,SPH,cap,s*.091,.027,-.04,.033,.092,.083);
        mesh(head,SPH,gold,s*.108,-.044,0,.008,.011,.008);
      }
      mesh(head,SPH,mat(0xe33435),.062,.115,.035,.023,.022,.022);
    } else {
      mesh(head,SPH,cap,0,.105,-.019,.125,.094,.144);
      mesh(head,CYL,cap,0,.083,-.006,.125,.05,.131);
      if(child){
        for(let s of [-1,1]){
          mesh(head,SPH,cap,s*.087,.17,-.012,.04,.043,.027);
          mesh(head,SPH,mat(0x713523),s*.087,.174,.007,.024,.028,.012);
          mesh(head,SPH,cap,s*.111,.013,-.007,.029,.063,.069);
        }
        mesh(head,SPH,mat(0xfff0cf),0,.113,.116,.036,.03,.013);
        mesh(head,SPH,mat(0x332321),0,.118,.129,.012,.008,.005);
      } else if(role==="npc-b2"){
        for(let s of [-1,1])mesh(head,SPH,cap,s*.108,.01,-.018,.026,.09,.08);
        mesh(head,CYL,gold,0,.072,-.006,.127,.008,.133);
      } else {
        mesh(head,SPH,cap,0,.063,.101,.113,.012,.079);
      }
    }
    if(elder||role==="npc-a1"){
      for(let s of [-1,1])mesh(head,SPH,mat(elder?0xbfb7ac:0x422a23),s*.021,-.036,.106,.027,.008,.008,0,0,-s*.28);
      if(elder){
        mesh(head,SPH,mat(0xc6bdb3),0,-.088,.075,.06,.045,.024);
        for(let s of [-1,1])mesh(head,new T.TorusGeometry(.031,.0025,6,24),mat(0x382924),s*.039,.019,.113,1,.8,1,0,s*.28,0);
        mesh(head,BOX,mat(0x382924),0,.02,.12,.02,.004,.004);
      }
    }
    }
    const hand=rig.arms[1];
    if(child){
      const wand=new T.Group();hand.add(wand);wand.position.set(.021,-.63,.084);
      mesh(wand,CYL,mat(0x575047),0,-.195,0,.004,.39,.004);
      const sparks=new T.Group();wand.add(sparks);sparks.position.y=-.39;
      const shine=new T.MeshBasicMaterial({color:0xffe190});
      mesh(sparks,SPH,shine,0,0,0,.02,.02,.02);
      for(let j=0;j<11;j++){
        const a=2.4*j;
        mesh(sparks,CYL,shine,.061*Math.sin(a),.061*Math.cos(a),0,.002,.04+j*.004,.002,0,0,-a);
      }
      rig.spark=sparks;
    }
    if(aunt){
      const bag=new T.Group();hand.add(bag);bag.position.set(.02,-.65,.09);
      mesh(bag,new T.TorusGeometry(.08,.007,6,20),gold,0,-.08,0,1,1,1);
      mesh(bag,BOX,mat(0xbf2718),0,-.255,0,.25,.282,.12);
      mesh(bag,BOX,gold,0,-.255,.061,.101,.101,.005,0,0,.785);
      rig.bag=bag;
    }
  }

  function tailoredBody(height,asset,palette){
    geos();
    const root=new T.Group(),hips=[],arms=[],pieces=blenderParts(asset.body).userData;
    const head=blenderParts(asset.head);
    head.scale.setScalar(asset.size);
    head.userData.expression={eyes:head.userData.eyes,blink:head.userData.blink};
    head.userData.blink.visible=false;
    head.position.set(0,1.535,.055);
    root.add(head);
    // Cylindrical UVs, with the repeat seam hidden behind the coat.
    const cloth=coatTex(palette[1],palette[2],palette[3]);
    cloth.wrapS=cloth.wrapT=T.RepeatWrapping;
    cloth.anisotropy=4;
    const fabric=new T.MeshLambertMaterial({map:cloth,color:0xd3cadd});
    function dress(part,side){
      const geo=part.geometry.toNonIndexed(),v=geo.attributes.position,uv=[];
      for(let i=0;i<v.count;i+=3){
        let u0;
        for(let j=i;j<i+3;j++){
          const y=v.getY(j),t=Math.max(0,-y/.575);
          const x=v.getX(j)-(side?side*(.011+.02*Math.sin(t*2.6)):0);
          const z=v.getZ(j)-(side?(side>0?.085:.06)*t*t:.015);
          let u=.5+Math.atan2(x,z)/(2*Math.PI);
          if(j===i)u0=u;
          u+=Math.round(u0-u);
          uv.push(u*(side?1:3),y*1.85);
        }
      }
      geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      part.geometry.dispose();part.geometry=geo;part.material=fabric;
    }
    const torso=new T.Group();
    dress(pieces.coat,0);
    torso.add(pieces.coat,pieces.trim,pieces.scarf);
    root.add(torso);
    for(const side of [-1,1]){
      const tag=side<0?"L":"R",arm=new T.Group(),sleeve=pieces["arm"+tag];
      arm.position.set(side*.178,1.30,.017);arm.rotation.z=side*.105;
      dress(sleeve,side);
      const glove=pieces["mitten"+tag];
      glove.position.set(side*.02,-.578,side>0?.085:.06);
      arm.add(sleeve,glove);arms.push(arm);root.add(arm);
      const hip=pieces["leg"+tag];
      hip.position.set(side*.102,.78,0);hips.push(hip);root.add(hip);
    }
    root.scale.setScalar(height/1.62);
    root.userData={hips,arms,head,torso,tailored:true,tick(t){
      const breath=Math.sin(t*1.55);
      torso.scale.z=1+.008*breath;
      head.rotation.z=.025+.012*Math.sin(t*.7);
      head.position.y=1.535+.002*breath;
    }};
    return root;
  }
  // Stable outfits in stall order, then the four shoppers. Never mutate neighbors.
  const marketWear=[
    // quilt, piping, scarf, cap, cut, face width, build, height
    ["#bd3431","#731a25",0xefe2bb,0x8b1730,"pom",.95,.97,1.61],
    ["#326f91","#153155",0xe2932b,0x222d48,"visor",1.08,1.1,1.77],
    ["#245950","#132e35",0x9f2822,0x55392b,"original",1,1,1.72],
    ["#693075","#3c244f",0xeca753,0xb63e54,"muffs",1.07,1.05,1.68],
    ["#b4762a","#6b391f",0x304c46,0x52402b,"flat",1.05,1.14,1.72],
    ["#246a64","#123f42",0xbf4437,0xe4b958,"wrap",.94,.97,1.65],
    ["#6e2736","#401928",0xcbb390,0x24202b,"brim",.93,.94,1.79],
    ["#447499","#294762",0xe8dbc4,0xffedcd,"cook",1.1,1.15,1.6],
    ["#78803a","#424d24",0x812d23,0x9f4027,"rib",1.08,1.09,1.69],
    ["#474054","#302435",0xc59961,0x863634,"fur",.94,1.03,1.81],
    ["#cc5428","#903229",0x366782,0xdca22b,"original",1,1,1.25],
    ["#354977","#202f47",0xbe5335,0x5c6875,"rib",.98,.93,1.64],
    ["#c15779","#752949",0xefe6c2,0xe6c990,"pom",1,.94,1.7],
    ["#864329","#572723",0x216152,0x37574b,"fur",1.04,1.02,1.74]
  ];
  function marketDress(rig,style,id){
    const [,,scarf,cap,cut,width]=style,head=rig.head;
    head.scale.x*=width;
    if(!rig.tailored)return;
    // Taper the jaw below the eyes. Apply the same change to both expression targets.
    const face=head.userData.face.geometry;
    const jaw=[-.09,.07,0,.09,.06,-.13,-.09,.08,-.16,-.1,0,.03,-.05,.04][id];
    for(const p of [face.attributes.position,...(face.morphAttributes.position||[])]){
      for(let j=0;j<p.count;j++){
        const weight=Math.max(0,Math.min(1,-p.getY(j)/.082));
        p.setX(j,p.getX(j)*(1+jaw*weight));
      }
    }
    face.computeVertexNormals();
    // Each sculpt has baked vertex colors. Preserve its seams and folds.
    function dye(part,tint){
      const c=part.geometry.attributes.color.array;
      for(let i=0;i<c.length;i+=3){
        const f=.49+.51*Math.min(1,(c[i]+c[i+1]+c[i+2])/325);
        c[i]=(tint>>16)*f;c[i+1]=((tint>>8)&255)*f;c[i+2]=(tint&255)*f;
      }
    }
    dye(rig.torso.children[2],scarf);
    if(rig.bag&&id<10){rig.bag.parent.remove(rig.bag);rig.bag=null;}
    if(cut==="original")return;
    const cloth=mat(cap),edge=mat(scarf);
    const oval=(m,x,y,z,w,h,d,rz=0)=>mesh(head,SPH,m,x,y,z,w,h,d,0,0,rz);
    const band=(m,y,r,h)=>mesh(head,CYL,m,0,y,-.009,r,h,r*1.07);
    if(id===8){
      const whiskers=mat(0x53403a);
      oval(whiskers,0,-.084,.091,.032,.021,.016);
    }
    if(cut==="muffs"){
      mesh(head,new T.TorusGeometry(.129,.012,6,30,Math.PI),cloth,0,.02,0,1,1.2,1);
      for(const d of [-1,1])oval(cloth,d*.119,.006,0,.029,.059,.057);
    }else{
      head.userData.cap.visible=false;
      oval(cloth,0,.103,-.012,.13,.084,.143);
      band(cloth,.087,.129,.047);
      if(cut==="visor"||cut==="flat"){
        oval(cloth,0,.072,.103,.119,.012,.078);
        oval(cloth,0,.132,cut==="flat"?.02:-.01,.14,.061,.149);
        if(cut==="visor")band(edge,.089,.138,.009);
      }else if(cut==="brim"){
        band(cloth,.067,.166,.012);band(edge,.089,.138,.018);
      }else if(cut==="cook"){
        band(cloth,.113,.131,.09);
        for(let j=-2;j<=2;j++)oval(cloth,j*.048,.175-.007*j*j,0,.06,.053,.136);
      }else if(cut==="fur"||cut==="wrap"){
        const trim=cut==="fur"?mat(0x99785c):cloth;
        oval(trim,0,.104,.1,.124,.046,.041);
        for(const d of [-1,1])oval(trim,d*.112,.018,-.025,.032,.095,.086,d*.13);
        if(cut==="wrap")oval(cloth,0,.158,-.094,.086,.057,.071);
      }else{
        band(edge,.086,.14,.039);
        band(cloth,.08,.142,.008);
        if(cut==="pom")oval(edge,.023,.197,-.025,.044,.042,.043);
      }
    }
    if(id===5||id===6||id===8){
      const frame=mat(0x392a25);
      for(const d of [-1,1])mesh(head,new T.TorusGeometry(.032,.0028,6,24),frame,d*.041,.018,.115,1,.86,1,0,d*.25,0);
      mesh(head,BOX,frame,0,.019,.122,.02,.005,.005);
    }
  }
  function sweeper(height,role="npc-a0",marketId=null) {
    const style=marketWear[marketId];
    const granny=role==="npc-a0", palette=neighbors[role].slice();
    if(style){
      height=style[7];palette[1]=style[0];palette[2]=style[1];
      palette[3]=[0,5,12].includes(marketId)?"#f2b994":null;
    }
    const asset=granny?window.LIU_BODY&&window.LIU_MESH&&{body:window.LIU_BODY,head:window.LIU_MESH,size:1.13}:window.NEIGHBORS&&window.NEIGHBORS[role];
    var g = asset ? tailoredBody(height,asset,palette) : buildNPC4({h:height, faceMode:"code", village:true,role,palette});
    var rig = g.userData, head = rig.head, arm = rig.arms[1];
    g.userData.role=role;
    if(!granny)dressNeighbor(head,role,rig);
    else if(!head.userData.expression){
    head.scale.setScalar(1.13);
    var yarn = knitMat(), trim = mat(0xf1d3a4), frame = mat(0x58351b);
    mesh(head,SPH,yarn,0,.109,-.024,.12,.082,.135);
    mesh(head,new T.CylinderGeometry(.122,.119,.052,36),yarn,
      0,.083,-.009,1,1,1.05);
    mesh(head,new T.TorusGeometry(.119,.004,6,36),trim,
      0,.073,-.009,1,1.05,1,Math.PI/2,0,0);
    mesh(head,SPH,trim,0,.193,-.033,.031,.031,.031);
    for (var side=-1;side<=1;side+=2) {
      mesh(head,new T.TorusGeometry(.033,.0026,6,24),frame,
        side*.039,.023,.104,1,.88,1,0,side*.26,0);
      mesh(head,CYL,frame,side*.084,.023,.049,.002,.104,.002,1.57,side*-.28,0);
    }
    mesh(head,CYL,frame,0,.024,.113,.0025,.018,.0025,0,0,1.57);
    mesh(head,SPH,mat(0xd19c78),0,-.014,.104,.012,.013,.011);
    }
    if(style){
      marketDress(rig,style,marketId);
      g.scale.x*=style[6];g.scale.z*=style[6];
    }
    var broom = new T.Group();
    if(granny){
    g.add(broom);
    mesh(broom,new T.CylinderGeometry(.017,.02,1,12),mat(0x90522b),
      0,.71,0,1,1.02,1);
    var straw = new T.CylinderGeometry(.032,.154,.29,16);
    mesh(broom,straw,mat(0xae773a),0,.145,0,1,1,.36);
    for(var i=-8;i<=8;i++){
      mesh(broom,new T.CylinderGeometry(.006,.009,.29,5),mat(i%2?0xe7bc68:0xcd9645),
        i*.011,.15,.026,1,1,1,0,0,i*.05);
    }
    for(var j=0;j<2;j++)
      mesh(broom,new T.CylinderGeometry(.059+j*.018,.067+j*.018,.021,16),
        mat(0xa72522),0,.232-j*.042,0,1,1,.65);
    }
    var hand = new T.Vector3(), up = new T.Vector3(0,1,0), axis = new T.Vector3();
    // Sweep and reaction use the same mittens. During the flinch solve each
    // elbow from its shoulder and a moving wrist target in body coordinates.
    const parked = new T.Quaternion().setFromEuler(new T.Euler(-.29,0,.14));
    let cover = 0;
    const V = T.Vector3;
    // Keep the occupied hand attached to its prop throughout the recoil.
    const occupied=!!(rig.bag||rig.spark);
    const [speed,release,nod,tilt]=({
      "npc-a0":[3.4,1.85,0,0],
      "npc-a1":[5,2.3,.29,.06],
      "npc-a2":[6,1.6,.38,.34],
      "npc-b0":[4.8,1.9,.26,.28],
      "npc-b1":[3.6,1.4,.36,-.09],
      "npc-b2":[4.6,2.1,.24,-.14]
    })[role];
    const sleeves = rig.arms.slice(0,occupied?1:2).map((rest,index)=>{
      const side = index ? 1 : -1;
      const fabric = rest.children[0].material;
      const raised = new T.Group();
      g.add(raised);
      const upper = mesh(raised,new T.CylinderGeometry(.078,.069,1,24),fabric,0,0,0,1,1,1);
      const lower = mesh(raised,new T.CylinderGeometry(.069,.055,1,24),fabric,0,0,0,1,1,1);
      const joint = mesh(raised,SPH,fabric,0,0,0,.072,.072,.072);
      mesh(raised,SPH,fabric,side*.18,1.3,0,.08,.08,.08);
      const glove = rest.children[rest.children.length-1].clone();
      raised.add(glove);
      const wrist=new V(), elbow=new V(), dir=new V(), bend=new V(), target=new V();
      function segment(part,a,b){
        part.position.lerpVectors(a,b,.5);
        part.scale.y=a.distanceTo(b);
        part.quaternion.setFromUnitVectors(up,dir.subVectors(a,b).normalize());
      }
      return function(p,wave,shield=0,strike=null){
        raised.visible=p>0;
        rest.visible=!raised.visible;
        if(!raised.visible)return;
        rest.updateMatrix();
        const shoulder=rest.position;
        wrist.set(.02*side,-.578,index ? .085 : .06).applyMatrix4(rest.matrix);
        if(!granny){
          target.set(-.34+.09*wave,1.43,.31);
          if(shield){
            // Follow the ear even as the head ducks and tilts.
            dir.set(side*(role==="npc-a1"?.175:rig.tailored?.142:rig.spark ? .177 : .153),-.028,occupied ? .052 : .018).applyMatrix4(head.matrix);
            target.lerp(dir,shield);
          }
        }
        else if(rig.tailored){
          head.updateMatrix();
          target.set(side*.144,-.068,.009).applyMatrix4(head.matrix);
        }else target.set(side*.154,1.425,-.008);
        if(rig.bucket&&index===0)target.copy(rig.bucket);
        if(strike)target.copy(strike);
        wrist.lerp(target,p);
        const arc=Math.sin(p*Math.PI);
        wrist.z+=(granny?.39:.21)*arc;
        wrist.x+=side*.095*arc;
        dir.subVectors(wrist,shoulder);
        const d=dir.length();
        dir.normalize();
        if(!granny)bend.set(side*(.8+.27*shield),-1+.6*shield,1.05*shield);
        else bend.set(side*.54,-.75,.68);
        bend.addScaledVector(dir,-bend.dot(dir)).normalize();
        elbow.lerpVectors(shoulder,wrist,.5).addScaledVector(bend,Math.sqrt(Math.max(0,.29*.29-d*d*.25)));
        joint.position.copy(elbow);
        segment(upper,shoulder,elbow);
        segment(lower,elbow,wrist);
        glove.position.copy(wrist);
        glove.rotation.set(-.25-p*2.74,0,-side*.28*p);
        if(strike)glove.rotation.set(-1.95,-.46,-.65);
      };
    });
    if(style&&sleeves[1]){
      const target=new V();
      rig.swat=(age,contact,height)=>{
        const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
        const raise=ease(age/.29),drive=ease((age-.29)/.15);
        const follow=ease((contact-.045)/.18),recover=ease((contact-.23)/.37);
        const reach=raise*(1-recover);
        target.set(.183-.168*drive-.245*follow,1.59+(height-1.59)*drive-.17*follow,
          .115+.415*drive-.26*follow);
        sleeves[1](reach,0,0,target);
        rig.torso.rotation.y=reach*(.23-.54*drive);
        head.position.z+=reach*(.07*drive-.025);
        head.rotation.x=.09*drive;
        head.rotation.y=0;
        rig.arms[0].rotation.z=-.34*reach;
      };
    }
    var greeting=0, attention=0, last=0, phase=0;
    rig.sweep=function(t,look,talk,startled,rest){
      var dt=Math.min(.1,t-last);last=t;
      attention+=((talk||startled?1:0)-attention)*(1-Math.exp(-6*dt));
      cover=Math.max(0,Math.min(1,cover+dt*(startled ? speed : -release)));
      const pose=cover*cover*(3-2*cover);

      if(head.userData.expression){
        const face=head.userData.expression;
        face.blink.visible=pose>.32||t%4.9<.135;
        face.eyes.visible=!face.blink.visible;
      }
      phase+=dt*2.8*(1-attention)*(1-pose)*(rest?0:1);
      var swing=Math.sin(phase);
      rig.tick(t);
      head.rotation.x=.22*(1-attention)+attention*.064*Math.sin(t*6);
      head.rotation.y=attention*Math.max(-.85,Math.min(.85,look))-.12*(1-attention);
      head.rotation.y*=1-pose;
      head.rotation.x+=pose*.25;
      head.position.y-=pose*.025;
      rig.arms[0].rotation.x=-.13;
      arm.rotation.x=-.52-.09*Math.cos(phase);
      arm.rotation.z=.06+.19*swing;
      if(!granny){
        const wave=Math.sin(t*5),alarm=pose;
        greeting=Math.max(0,Math.min(1,greeting+dt*(talk&&!startled?3.7:-3)));
        head.rotation.x=.055*Math.sin(t*2)*(1-alarm)+alarm*nod;
        head.rotation.z=tilt*alarm;
        head.position.y-=.008*alarm;
        head.updateMatrix();
        rig.arms[0].rotation.x=-.15;
        rig.arms[0].rotation.z=-.12;
        const lift=greeting+(1-greeting)*alarm;
        sleeves[0](rig.bucket?1:lift,wave,lift?alarm/lift:0);
        arm.rotation.x=-.19;
        arm.rotation.z=.14;
        if(role==="npc-a1"){
          // Lean over the counter to greet the player, then duck on a bang.
          if(rig.tailored){
            const blend=head.userData.face.morphTargetInfluences;
            blend[0]=alarm;
            blend[1]=(1-alarm)*greeting*(.55+.45*Math.sin(t*14));
          }
          const lean=(1-alarm)*(.042+.055*greeting);
          head.position.z=.055+lean;
          head.rotation.y*=(1-.32*greeting);
          head.rotation.x+=.075*(1-alarm)+greeting*.11*Math.sin(t*4.6);
          rig.torso.rotation.x=lean*.52;
          arm.rotation.x-=1.08+.1*Math.sin(t*2);
        }
        if(role==="npc-b1")arm.rotation.x-=.52+.1*wave;
        if(role==="npc-b2")arm.rotation.x-=.43+.39*Math.sin(t*1.42);
        if(rig.spark){
          arm.rotation.x=(-1.82-.33*wave)*(1-alarm)-.58*alarm;
          arm.rotation.z=(.35+.31*Math.cos(t*5))*(1-alarm)+.91*alarm;
          rig.spark.rotation.z=t*13;rig.spark.scale.setScalar(.83+.29*Math.sin(t*27));
        }
        if(!occupied)sleeves[1](alarm,wave,1);
        if(rig.bag){arm.rotation.x-=.29*alarm;arm.rotation.z=.42+.12*alarm;rig.bag.rotation.x=-arm.rotation.x;rig.bag.rotation.z=-arm.rotation.z+.08*Math.sin(t*3)}
        return;
      }
      arm.updateMatrix();
      hand.set(.02,-.63,.09).applyMatrix4(arm.matrix);
      broom.position.set(.26+.39*swing,.022,.56+.08*Math.cos(phase));
      axis.subVectors(hand,broom.position);
      broom.quaternion.setFromUnitVectors(up,axis.normalize());
      if(rest){head.rotation.x=-.1+.06*Math.sin(t*2);rig.arms[0].rotation.x=.76+.15*Math.sin(t*6);}
      const park=Math.min(1,pose*1.9);
      broom.position.x+=(.47-broom.position.x)*park;
      broom.quaternion.slerp(parked,park);
      broom.visible=!rig.bucket;
      sleeves.forEach((move,j)=>move(rig.bucket&&j===0?1:pose));
    };
    return g;
  }
  window.MODELS = {
    sculpt,
    sweeper: sweeper, villager:sweeper, neighbors,
    snap,
    buildNPC5: function (opt) { // v5: v4 身体 + 风格化脸（gen/code）
      opt = opt || {}; opt.faceMode = opt.faceMode || "gen";
      return buildNPC4(opt);
    },
    buildNPC4: buildNPC4,
    buildNPC3A: buildNPC3A, buildNPC3B: buildNPC3B,
    buildNPC2: buildNPC2,
    buildNPC: buildNPC, buildSnowman: buildSnowman,
    buildWoodpile: buildWoodpile, buildJar: buildJar,
    buildBench: buildBench, buildLantern: buildLantern,
    buildItem: buildItem,
  };
})();
