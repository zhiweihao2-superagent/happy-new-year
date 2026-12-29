"use strict";
function festivalFX(canvas) {
  const c = canvas.getContext("2d"),
    tau = Math.PI * 2,
    R = Math.random;
  let sound = true,
    audio, mix,
    noise,
    w,
    h,
    u,
    time = 0,
    particles = [],
    rings = [],
    puffs = [],
    flares = [],
    rockets = [],
    wparticles = [],
    wpuffs = [],
    wflares = [],
    wrings = [],
    wrockets = [],
    wpaper = [],
    active = null,
    max = 260,
    budget = 1, // 粒子预算自适应（DeepSeek 片段审查适配）
    peak = 0;
  let ceiling=1;
  const recycled=[];
  function adaptBudget(dtMs) { // DeepSeek 片段审查采用：更激进降预算
    if (dtMs > 20) budget = Math.max(0.25, budget * 0.8);
    else if (dtMs < 12) budget = Math.min(ceiling, budget + 0.04);
    return budget;
  }
  const emit = (n) => Math.max(2, Math.round(n * budget));
  const gold = "#ffb33f",
    ice = "#bcefff",
    colors = ["#ff4562", gold, "#30f7c1", "#bd80ff", ice, "#ff85b3"];
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    u = Math.min(w, h * 0.8);
    let ratio = Math.min(devicePixelRatio, 1.5, Math.sqrt(1900000 / (w * h)));
    canvas.width = w * ratio;
    canvas.height = h * ratio;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  resize();
  function unlock() {
    try {
      if (!audio) {
        let Audio = window.AudioContext || window.webkitAudioContext;
        audio = new Audio();
        mix=villageAudio(audio);
        noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
        let v = noise.getChannelData(0);
        for (let i = 0; i < v.length; i++) v[i] = R() * 2 - 1;
      }
      if (audio.state === "suspended" && sound) audio.resume();
    } catch (_) {}
  }
  function cue(...args){
    if(sound&&mix&&!document.hidden)mix.cue(...args);
  }
  function play(type, duration = 0.25, volume = 0.12, freq = 0, to = 0, pan=0) {
    if (!sound || !audio || document.hidden) return;
    let t = audio.currentTime,
      source = freq ? audio.createOscillator() : audio.createBufferSource(),
      g = audio.createGain();
    if (freq) {
      source.frequency.value = freq;
      source.frequency.exponentialRampToValueAtTime(to || freq, t + duration);
    } else {
      source.buffer = noise;
      source.loop = true;
    }
    let filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = type === "distant" ? 275 : type === "distantPop" ? 1450 : type === "crack" ? 5500 : 900;
    source.connect(filter);
    filter.connect(g);
    if(pan&&audio.createStereoPanner){
      const stereo=audio.createStereoPanner();stereo.pan.value=Math.max(-1,Math.min(1,pan));
      g.connect(stereo);stereo.connect(mix?mix.dry:audio.destination);
    }else g.connect(mix?mix.dry:audio.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.start();
    source.stop(t + duration + 0.02);
  }
  function boom(big,pan=0) {
    cue(big?"boom":"crack",big?.88:.62,pan,0,.87+R()*.24);
  }
  const maps = {};
  function glow(x, y, r, color, alpha) {
    if (!maps[color]) {
      let img = document.createElement("canvas");
      img.width = img.height = 100;
      let m = img.getContext("2d"),
        g = m.createRadialGradient(50, 50, 0, 50, 50, 50);
      g.addColorStop(0, color);
      g.addColorStop(0.18, color + "a8");
      g.addColorStop(0.56, color + "33");
      g.addColorStop(1, color + "00");
      m.fillStyle = g;
      m.fillRect(0, 0, 100, 100);
      maps[color] = img;
    }
    c.globalAlpha = Math.max(0, Math.min(1, alpha));
    c.drawImage(maps[color], x - r, y - r, r * 2, r * 2);
  }
  function spark(x, y, vx, vy, color, life, g, size = 1.6) {
    if (particles.length >= max) return;
    particles.push({ x, y, vx, vy, color, life, ttl: life, g, size });
  }
  function haze(x, y, n) {
    for (let i = 0; i < n; i++)
      puffs.push({
        x: x + (R() - 0.5) * 32,
        y: y + R() * 10,
        life: 1,
        dx: R() * 29 - 10,
        r: 14 + R() * 48,
      });
  }
  function flash(x, y, col, strength) {
    flares.push({ x, y, col, life: 1, strength });
    if (api.light) api.light(col, strength * 2);
  }

  // ---- 世界坐标特效：粒子钉在鞭炮所在世界位置，转视角留在原地 ----
  function proj(x, y, z) {
    return api.project ? api.project(x, y, z) : null;
  }
  function sparkW(o, vx, vy, vz, color, life, g, size) {
    if (wparticles.length >= max) return;
    const p=recycled.pop()||{};
    p.x=o[0];p.y=o[1];p.z=o[2];p.vx=vx;p.vy=vy;p.vz=vz;p.color=color;
    p.life=p.ttl=life;p.g=g;p.size=size||.012;p.floor=api.floor(o[0],o[2])+.025;
    p.seed=R()*tau;wparticles.push(p);
  }
  function hazeW(o, n) {
    for (let i = 0; i < n; i++)
      wpuffs.push({ x: o[0] + (R() - 0.5) * 0.5, y: o[1] + R() * 0.15,
        z: o[2] + (R() - 0.5) * 0.5, life: 1, dx: R() * 0.4 - 0.15,
        r: 0.25 + R() * 0.7 });
  }
  function flashW(o, col, strength) {
    wflares.push({ x: o[0], y: o[1], z: o[2], col, life: 1, strength });
    if (api.light) api.light(col, strength * 2, o);
  }
  function burstW(o, col, n, shape, opts) {
    opts = opts || {};
    let big = n >= 60;
    n = emit(n);
    if (opts.boom !== false) boom(big,api.pan(o[0],o[2]));
    flashW(o, col, big ? 2 : 0.65);
    if (opts.haze !== false) hazeW(o, big ? 2 : 1);
    if (o[1] < 2.4 && opts.paper !== false) {
      if (opts.haze !== false) hazeW(o, 2);
      const height=o[1]-api.floor(o[0],o[2]);
      if(height<.32 && opts.haze!==false && !api.onIce?.(o[0],o[2])){
        const count=emit(9);
        for(let j=0;j<count&&wpuffs.length<48;j++){
          const a=j*6.283/count+R()*.3,speed=.75+R()*1.5;
          wpuffs.push({x:o[0],y:o[1]+.04,z:o[2],life:1,powder:true,
            dx:Math.cos(a)*speed,dz:Math.sin(a)*speed,r:.09+R()*.19});
        }
      }
      for (let j = 0; j < emit(5) && wpaper.length < 36; j++)
        wpaper.push({ x: o[0], y: o[1], z: o[2],
          vx: R() * 3.4 - 1.7, vy: 1 + R() * 2.6, vz: R() * 3.4 - 1.7,
          age: 0, floor: api.floor(o[0],o[2])+.022,
          angle: R() * 6, color: j % 5 ? "#cc1b0c" : "#ffbc43" });
    }
    if (opts.ring !== false && !big && o[1] < 1)
      wrings.push({ x: o[0], y: o[1], z: o[2], col, life: 1,
        r: big ? 2.6 : 1.1 });
    let speed = big ? 6.2 : 2.6;
    for (let i = 0; i < n; i++) {
      let a = R() * tau, e = Math.acos(2 * R() - 1);
      let v = speed * (shape === "ring" ? 1 : 0.25 + 0.85 * Math.sqrt(R()));
      // A vertical ring faces the viewer at ignition, then stays in world space.
      let dx=Math.sin(e)*Math.cos(a),dy=Math.cos(e),dz=Math.sin(e)*Math.sin(a);
      if(shape==="ring"){
        const angle=tau*i/n, yaw=active?.yaw||0;
        dx=Math.cos(angle)*Math.cos(yaw);
        dy=Math.sin(angle);
        dz=-Math.cos(angle)*Math.sin(yaw);
      }else if(big){
        // Evenly spaced outer stars plus a slower core in a contrasting color.
        const z=1-2*(i+.5)/n, radial=Math.sqrt(1-z*z);
        dx=radial*Math.cos(i*2.39996);
        dy=z;
        dz=radial*Math.sin(i*2.39996);
        v=speed*(.83+R()*.18);
      }else if(o[1]<1){
        dy=Math.abs(dy)*.74;
      }
      const willow=shape==="willow";
      sparkW(o,v*dx,v*dy,v*dz,i%6?col:"#fff1c5",
        (.73+R()*.54)*(willow?2:big?1.2:.54),
        willow?3.9:big?2.2:4.6, .009+R()*.011);
      if(big && i%4===0)
        sparkW(o,-dx*2.2,-dy*2.2,-dz*2.2,"#ffdd8e",.67,1.9,.018);
    }
    if (shape === "peony")
      for (let j = 0; j < 7; j++) {
        let a = (tau * j) / 7;
        wrockets.push({ x: o[0], y: o[1], z: o[2],
          ex: o[0] + Math.cos(a) * 1.6, ey: o[1] + Math.sin(a) * 1.6,
          ez: o[2] + (R() - 0.5) * 0.8, age: 0, span: 0.39,
          col: gold, small: true });
      }
  }
  function launchW(o, e, col, shape, span, small) {
    wrockets.push({ x: o[0], y: o[1], z: o[2], ex: e[0], ey: e[1],
      ez: e[2], age: 0, span: span || 0.75, col, shape, small });
    cue("launch",small?.13:.26,api.pan(o[0],o[2]),0,1/(span||.75));
    hazeW(o, 1);
  }
  function sprayW(o, vx, vy, vz, color, life) {
    sparkW(o, vx, vy, vz, color, life || 0.75, 4.2, 0.008 + R() * 0.01);
  }
  const paper = [];
  function burst(x, y, col, n, shape, opts) {
    opts = opts || {};
    let big = n >= 60;
    n = emit(n);
    if (opts.boom !== false) boom(big);
    flash(x, y, col, big ? 2 : 0.65);
    if (opts.haze !== false) haze(x, y, big ? 2 : 1);
    if (y > h * 0.48 && opts.paper !== false) {
      if (opts.haze !== false) haze(x, y, 2);
      for (let j = 0; j < emit(5) && paper.length < 36; j++)
        paper.push({
          x,
          y,
          vx: R() * 470 - 235,
          vy: -65 - R() * 255,
          age: 0,
          floor: y + R() * 65,
          angle: R() * 6,
          color: j % 5 ? "#cc1b0c" : "#ffbc43",
        });
    }
    if (opts.ring !== false) rings.push({ x, y, col, life: 1 });
    let radius = big ? 0.55 : 0.21;
    for (let i = 0; i < n; i++) {
      let a = (tau * i) / n,
        v = u * radius * (shape === "ring" ? 1 : 0.17 + 0.87 * Math.sqrt(R()));
      spark(
        x,
        y,
        v * Math.cos(a),
        v * Math.sin(a),
        i % 6 ? col : "#fff1c5",
        (0.6 + R() * 0.7) * (shape === "willow" ? 1.9 : big ? 1 : 0.54),
        u * (shape === "willow" ? 0.29 : 0.14),
        1 + R() * 1.65,
      );
    }
    if (shape === "peony")
      for (let j = 0; j < 7; j++) {
        let a = (tau * j) / 7;
        rockets.push({
          x,
          y,
          endX: x + Math.cos(a) * u * 0.205,
          endY: y + Math.sin(a) * u * 0.205,
          age: 0,
          delay: 0,
          span: 0.39,
          col: gold,
          small: true,
        });
      }
  }
  function launch(x, y, X, Y, col, shape, span = 0.75, small = false) {
    rockets.push({ x, y, endX: X, endY: Y, age: 0, span, col, shape, small });
    cue("launch",.22,0,0,1/(span||.75));
    haze(x, y, 2);
  }
  function spray(x, y, angle, speed, color, life = 0.75) {
    spark(
      x,
      y,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed,
      color,
      life,
      u * 1.12,
      1 + R() * 1.6,
    );
  }
  let finger = null;

  function showWorld(s, t, dt) {
    let i = s.id, o = s.anchor, ready = t >= s.next;
    const once = (delay) => { s.next = t + delay; s.beat++; };
    const at = (dx, dy, dz) => [o[0] + dx, o[1] + dy, o[2] + dz];
    if (i === 0 && ready) {
      const impact=at(0,-.24,0);
      burstW(impact,"#ffd890",33,"",{ring:false});
      for(let j=0;j<emit(22);j++){
        const a=j*2.4, v=2+R()*2;
        sparkW(impact,v*Math.cos(a),.4+R(),v*Math.sin(a),"#fff7d2",.16+R()*.2,7,.014);
      }
      once(2);
    }
    if (i === 1) { // 插在雪地里的仙女棒固定在原处
      const a=at(-.08,.44-.035*t,0);
      for (let j = 0; j < dt * 90 * budget; j++) {
        let th = R() * tau, ph = R() * Math.PI;
        sprayW(a, Math.sin(ph) * Math.cos(th) * (0.5 + R()),
          Math.cos(ph) * (0.5 + R()), Math.sin(ph) * Math.sin(th) * (0.5 + R()),
          gold, 0.28 + R() * 0.28);
      }
      let q = proj(a[0], a[1], a[2]);
      if (q && q.visible) { glow(q.x, q.y, 0.16 * q.s, gold, 1);
        glow(q.x, q.y, 0.07 * q.s, "#ffffff", 1); }
      if (ready) { cue("fuse",.12,0,0,1.3); once(0.51); }
    }
    if (i === 2 || i === 3) {
      let a;
      if(i===2){
        const phi=t*10+Math.sin(t*6),r=.15+t*.22;
        a=at(Math.cos(phi)*r,.17+t*.8+.22*Math.abs(Math.sin(t*6)),Math.sin(phi)*r);
      }else{
        if(!s.runner)s.runner={x:o[0],z:o[2],angle:s.yaw||0};
        const m=s.runner;
        m.angle+=dt*(3.3*Math.sin(t*8)+1.5);
        const x=m.x-Math.sin(m.angle)*dt*2.1,z=m.z-Math.cos(m.angle)*dt*2.1;
        if(api.block(x,m.z))m.angle=-m.angle;else m.x=x;
        if(api.block(m.x,z))m.angle=Math.PI-m.angle;else m.z=z;
        a=[m.x,api.floor(m.x,m.z)+.075+.09*Math.abs(Math.sin(t*17)),m.z];
      }
      let q = proj(a[0], a[1], a[2]);
      if (q && q.visible) glow(q.x, q.y, 0.14 * q.s, gold, 1);
      for (let j = 0; j < dt * 80 * budget; j++) {
        let th = R() * tau;
        sprayW(a, Math.cos(th) * (0.7 + R()), R() * 1.2,
          Math.sin(th) * (0.7 + R()), i === 2 ? gold : colors[3], 0.43);
      }
      if (ready) { cue("spin",.15,api.pan(a[0],a[2]),0,i===2?1+t*.18:.64+R()*.12); once(.32); }
      if (t > 2.8 && !s.end) { s.end = true;
        burstW(a, i === 2 ? gold : colors[3], 49); }
    }
    if (i === 4 && ready) { launchW(o, at(0, 7.5, 0), ice, "ring", 1); once(4); }
    if (i === 5 && ready) {
      burstW(o, gold, 36);
      launchW(o, at(0, 6.8, 0), "#ff5637", "peony", 0.81);
      once(4);
    }
    if (i === 6 && ready && t < 3.1) { // 一千响做小：不真做1000响，短促小爆
      let a=at(Math.sin(t*16)*.12,.25-t*.064,.38-t*.25);
      if(ready)api.settle(a[0]+R()*.45-.225,a[2]+R()*.45-.225,t*7,"#d62516");
      const sparse = s.beat % 4 === 0;
      burstW(a, sparse?gold:colors[0], sparse?18:9, "", { boom: false, ring: false,
        paper: sparse, haze: sparse });
      if(sparse){
        for(let j=0;j<emit(9);j++)
          sparkW(a,(R()-.5)*3,1+R()*2,R()-.5,"#ffba49",.49,6,.012);
      }

      once(t < 1.2 ? 0.17 : t < 2.2 ? 0.13 : 0.1);
    }
    if ((i === 7 || i === 8) && t < 4.75) {
      // Schedule each of the seven jets even on the low graphics preset.
      s.carry=(s.carry||0)+dt*(i===8?84:52)*(.8+.68*budget);
      const jets=Math.floor(s.carry);
      s.carry-=jets;
      const yaw=s.yaw||0;
      for (let j=0;j<jets;j++) {
        let k = (s.jet=(s.jet||0)+1)%7;
        let spread = i === 7 ? (R() - 0.5) * 0.5 : (k - 3) * 0.3 + R() * 0.05;
        let v = i===7 ? 3.7+1.35*Math.sin(t*5)+R()*1.8 : 4.3+.7*Math.cos((k-3)*.7)+R()*.5;
        const side=Math.sin(spread)*v*(i===7 ? .55 : .83);
        sprayW(at(0, 0.25, 0),side*Math.cos(yaw),Math.cos(spread)*v,
          -side*Math.sin(yaw)+(R()-.5)*.45,
          i === 7 ? (t % 1 < 0.5 ? gold : ice) : ["#26ffe2", "#a278ff", ice][k % 3],
          1 + R() * 0.25);
      }
      let q = proj(o[0], o[1] + 0.25, o[2]);
      if (q && q.visible) glow(q.x, q.y, 0.3 * q.s, i === 7 ? gold : ice, 0.85);
      if (ready) { if(api.light)api.light(i===7?gold:ice,.72,o); cue("spray",.21,api.pan(o[0],o[2]),0,i===7?.95:1.26); hazeW(o, 1); once(.41); }
    }
    if (i === 10 && ready && s.beat < 6) {
      launchW(o, at(s.beat % 2 ? 2.2 : -2.2, 6.5 + (s.beat % 3), 0),
        [colors[0], colors[3], gold][s.beat % 3],
        ["peony", "ring", "willow"][s.beat % 3]);
      once(1);
    }
    if (i === 11) {
      const yaw = s.yaw || 0;
      const fwd = [-Math.sin(yaw), -Math.cos(yaw)];
      const right = [Math.cos(yaw), -Math.sin(yaw)];
      const center = [o[0] + fwd[0] * 7, o[1] + 7.6, o[2] + fwd[1] * 7];
      if (ready && t < 3.3) {
        launchW(o, [center[0] + right[0] * (s.beat % 2 ? 2.6 : -2.6),
          center[1] - 1 + (s.beat % 3), center[2] + right[1] * (s.beat % 2 ? 2.6 : -2.6)],
          s.beat < 3 ? colors[0] : gold, s.beat < 3 ? "peony" : "willow");
        once(0.49);
      }
      if (t >= 3.1 && s.targets) {
        let progress = Math.min(1, (t - 3.1) / 1.9),
          f = 1 - Math.pow(1 - progress, 3),
          drop = Math.max(0, t - 9);
        for (let j = 0; j < s.targets.length; j++) {
          let p = s.targets[j];
          let lx = (p[0] - 0.5) * 7.6 * f + Math.sin(j * 31) * 1.6 * (1 - f);
          let ly = (0.5 - p[1]) * 4.3 * f + Math.cos(j) * 1.6 * (1 - f)
            - drop * drop * (1 + (j % 5) * 0.3);
          let wx = center[0] + right[0] * lx,
            wz = center[2] + right[1] * lx, wy = center[1] + ly;
          let q = proj(wx, wy, wz);
          if (!q || !q.visible) continue;
          c.globalAlpha = (0.74 + 0.25 * Math.sin(j + t * 7)) * (1 - drop);
          c.fillStyle = j % 4 ? "#fff8cf" : "#ffbe44";
          let sz = Math.max(1.6, 0.035 * q.s);
          c.fillRect(q.x, q.y, sz, sz);
          if (j % 4 === 0) glow(q.x, q.y, 0.09 * q.s, gold, 0.55 * (1 - drop));
        }
        if (t > 5.1 && t < 8.6 && ready) {
          let side = s.beat % 2 ? 1 : -1;
          burstW([center[0] + right[0] * side * 3.4,
            center[1] + (s.beat % 3 ? -1.5 : 2.2),
            center[2] + right[1] * side * 3.4],
            colors[(s.beat + 2) % 5], s.beat % 3 ? 40 : 26,
            s.beat % 3 ? "ring" : "");
          once(0.76);
        }
        if (t >= 5 && t < 9) {
          for (let j = 0; j < dt * 18 * budget; j++) {
            let p = s.targets[Math.floor(R() * s.targets.length)];
            let lx = (p[0] - 0.5) * 7.6;
            sparkW([center[0] + right[0] * lx, center[1] + (0.5 - p[1]) * 4.3,
              center[2] + right[1] * lx],
              0.1 * R() - 0.05, R() * 0.15, 0.1 * R() - 0.05,
              gold, 0.35 + 0.55 * R(), 0.5, 0.008);
          }
        }
      }
    }
  }
  // Each ember leaves the moving tip once, then cools and falls independently.
  const pairedTips=[];
  function fizz(x,y,dt,strength=1){
    const scale=Math.max(.65,Math.min(1.5,u/390));
    const pulse=.78+.22*R();
    const count=Math.floor(Math.min(.065,dt)*budget*strength*270+R());
    for(let j=0;j<count&&particles.length<max;j++){
      const angle=R()*tau,long=R()<.18;
      const speed=scale*(long?210+R()*135:36+R()*125);
      spark(x,y,Math.cos(angle)*speed,Math.sin(angle)*speed-22*scale,
        R()<.36?"#fff6ce":"#ffbf57",long?.23+R()*.12:.08+R()*.14,
        scale*(275+R()*160),scale*(.7+R()*.85));
      const p=particles[particles.length-1];
      p.ember=true;p.split=long&&R()<.55;
    }
    // Fine streaks start at the tip even on frames with large particle steps.
    c.save();
    c.globalAlpha=.94;
    for(let j=0;j<14*strength;j++){
      const a=R()*tau,len=scale*(6+R()**2*27);
      const dx=Math.cos(a)*len,dy=Math.sin(a)*len;
      c.lineWidth=scale*(.55+R()*.65);
      c.strokeStyle=j%3?"#ffd175":"#fffce6";
      c.beginPath();
      c.moveTo(x,y);
      c.lineTo(x+dx,y+dy);
      c.stroke();
      if(len>17*scale){
        c.fillStyle="#fff1b2";
        c.fillRect(x+dx*1.18,y+dy*1.18,1.4*scale,1.4*scale);
      }
    }
    c.restore();
    glow(x,y,43*scale*pulse,"#ff8d26",.46);
    glow(x,y,18*scale*pulse,"#ffe394",.9);
    glow(x,y,7*scale,"#ffffff",1);
  }
  function show(s, t, dt) {
    if (s.anchor && api.project) return showWorld(s, t, dt);
    let i = s.id,
      x = s.x * w,
      y = s.y * h,
      beat = s.beat,
      ready = t >= s.next;
    const once = (delay) => {
      s.next = t + delay;
      s.beat++;
    };
    if (i === 0 && ready) {
      burst(x, y, "#ffe5ab", 44);
      once(2);
    }
    if (i === 1) {
      let a = finger ? finger[0] * w : x - u * 0.2 + Math.sin(t * 3) * u * 0.16,
        b = finger ? finger[1] * h : y - 140 + Math.cos(t * 3) * u * 0.13;
      if (s.station === "snow") {
        a=x-12;b=y-52+4*t;
      }
      if (s.station === "snow") {
        c.strokeStyle = "#564144";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(a, b);
        c.stroke();
      }
      fizz(a,b,dt);
      if (ready) {
        cue("fuse",.12,0,0,1.3);
        once(0.51);
      }
    }
    if (i === 2 || i === 3) {
      let a =
        i === 2
          ? x + Math.cos(t * 10) * u * (0.045 + t * 0.057)
          : x + Math.asin(Math.sin(t * 5)) * u * 0.16;
      let b =
        i === 2
          ? y - h * 0.155 * t + Math.sin(t * 10) * 18
          : y + Math.sin(t * 7) * 19;
      glow(a, b, 22, gold, 1);
      for (let j = 0; j < dt * 80 * budget; j++)
        spray(
          a,
          b,
          i === 2 ? t * 14 + R() : R() * tau,
          60 + R() * 105,
          i === 2 ? gold : colors[3],
          0.43,
        );
      if (ready) {
        cue("spin",.15,0,0,i===2?1+t*.18:.64+R()*.12);
        once(.32);
      }
      if (t > 2.8 && !s.end) {
        s.end = true;
        burst(a, b, i === 2 ? gold : colors[3], 49);
      }
    }
    if (i === 4 && ready) {
      launch(x, y, w * 0.51, h * 0.235, ice, "ring", 1);
      once(4);
    }
    if (i === 5 && ready) {
      burst(x, y, gold, 36);
      launch(x, y, w * 0.5, h * 0.28, "#ff5637", "peony", 0.81);
      once(4);
    }
    if (i === 6 && ready && t < 3.1) {
      let a = x + Math.sin(t * 16) * 20,
        b = y - 50 + t * 11;
      const sparse = beat % 4 === 0;
      burst(a, b, colors[0], 3, "", { boom: false, ring: false,
        paper: sparse, haze: sparse });
      if(sparse){
        for(let j=0;j<emit(9);j++)
          sparkW(a,(R()-.5)*3,1+R()*2,R()-.5,"#ffba49",.49,6,.012);
      }

      once(t < 1.2 ? 0.17 : t < 2.2 ? 0.13 : 0.1);
    }
    if ((i === 7 || i === 8) && t < 4.75) {
      // Schedule each of the seven jets even on the low graphics preset.
      s.carry=(s.carry||0)+dt*(i===8?84:52)*(.8+.68*budget);
      const jets=Math.floor(s.carry);
      s.carry-=jets;
      const yaw=s.yaw||0;
      for (let j=0;j<jets;j++) {
        let k = Math.floor(R() * 7),
          angle =
            -Math.PI * 0.5 +
            (i === 7 ? (R() - 0.5) * 0.45 : (k - 3) * 0.269 + R() * 0.04);
        spray(
          x,
          y,
          angle,
          u * (0.68 + R() * 0.87),
          i === 7
            ? t % 1 < 0.5
              ? gold
              : ice
            : ["#26ffe2", "#a278ff", ice][k % 3],
          1 + R() * 0.25,
        );
      }
      glow(x, y, 48, i === 7 ? gold : ice, 0.85);
      if (ready) {
        cue("spray",.21,0,0,i===7?.95:1.26);
        haze(x, y, 1);
        once(.41);
      }
    }
    if (i === 10 && ready && beat < 6) {
      launch(
        x,
        y,
        w * (beat % 2 ? 0.62 : 0.38),
        h * (0.2 + 0.09 * (beat % 3)),
        [colors[0], colors[3], gold][beat % 3],
        ["peony", "ring", "willow"][beat % 3],
      );
      once(1);
    }
    if (i === 11) {
      if (ready && t < 3.3) {
        launch(
          s.station ? x : w * (beat % 2 ? 0.68 : 0.32),
          s.station ? y : h * 0.76,
          w * (0.3 + R() * 0.4),
          h * (0.19 + R() * 0.22),
          beat < 3 ? colors[0] : gold,
          beat < 3 ? "peony" : "willow",
        );
        once(0.49);
      }
      if (t >= 3.1) {
        let progress = Math.min(1, (t - 3.1) / 1.9),
          f = 1 - Math.pow(1 - progress, 3),
          drop = Math.max(0, t - 9);
        for (let j = 0; j < s.targets.length; j++) {
          let p = s.targets[j],
            a =
              w * 0.5 +
              u * 0.91 * (p[0] - 0.5) * f +
              Math.sin(j * 31) * u * (0.24 * (1 - f) + drop * 0.06);
          let b =
            h * 0.336 +
            u * 0.91 * (p[1] - 0.5) * 0.5625 * f +
            Math.cos(j) * u * 0.24 * (1 - f) +
            drop * drop * (100 + (j % 336));
          c.globalAlpha = (0.74 + 0.25 * Math.sin(j + t * 7)) * (1 - drop);
          c.fillStyle = j % 4 ? "#fff8cf" : "#ffbe44";
          c.fillRect(a, b, Math.max(2, u * 0.005), Math.max(2, u * 0.005));
          if (j % 4 === 0) glow(a, b, 9, gold, 0.55 * (1 - drop));
        }
        if (t > 5.1 && t < 8.6 && ready) {
          let side = beat % 2 ? 1 : -1;
          burst(
            0.5 * w + side * 0.29 * u,
            h * (beat % 3 ? 0.555 : 0.13),
            colors[(beat + 2) % 5],
            beat % 3 ? 40 : 26,
            beat % 3 ? "ring" : "",
          );
          once(0.76);
        }
        if (t >= 5 && t < 9) {
          for (let j = 0; j < dt * 18 * budget; j++) {
            let p = s.targets[Math.floor(R() * s.targets.length)];
            spark(
              0.5 * w + (p[0] - 0.5) * u * 0.91,
              h * 0.336 + (p[1] - 0.5) * u * 0.512,
              18 * R() - 9,
              R() * 20,
              gold,
              0.35 + 0.55 * R(),
              72,
              1,
            );
          }
        }
      }
    }
  }
  function tick(dt, flakes) {
    adaptBudget(dt * 1000);
    const total = particles.length + wparticles.length + paper.length +
      wpaper.length + puffs.length + wpuffs.length;
    if (total > peak) peak = total;
    time += dt;
    c.clearRect(0, 0, w, h);
    if (flakes) {
      c.fillStyle = "white";
      for (let j = 1; j < Math.min(60, w * 0.08); j++) {
        let r = 0.55 + (j % 5) * 0.32;
        c.globalAlpha = 0.3 + r * 0.2;
        c.beginPath();
        c.arc(
          (j * 137.66 + time * 9 + Math.sin(time + j) * 12) % w,
          (j * 43.1 + time * r * 18) % h,
          r,
          0,
          tau,
        );
        c.fill();
      }
    }
    for (let j = paper.length - 1; j >= 0; j--) {
      const p = paper[j];
      p.age += dt;
      if (p.age > 3.5) {
        paper.splice(j, 1);
        continue;
      }
      p.vy += dt * 460;
      p.vx *= Math.exp(-1.8 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > p.floor) {
        p.y = p.floor;
        p.vy *= -0.26;
        p.vx *= 0.68;
      } else p.angle += dt * 9;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.angle);
      c.globalAlpha = Math.min(1, 3.5 - p.age);
      c.fillStyle = p.color;
      c.fillRect(-3, -1, 6, 1 + 3 * Math.abs(Math.cos(p.angle * 2)));
      c.restore();
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      let p = puffs[i];
      p.life -= dt * 0.59;
      p.y -= dt * 32;
      p.x += p.dx * dt;
      glow(p.x, p.y, p.r * (1.8 - p.life), "#ecd7cd", p.life * 0.25);
      if (p.life <= 0) puffs.splice(i, 1);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "lighter";
    for(let j=0;j<pairedTips.length;j+=2)fizz(pairedTips[j],pairedTips[j+1],dt,.67);
    pairedTips.length=0;
    if (active) {
      let s = active,
        t = time - s.start;
      if (t >= s.duration) {
        active = null;
        s.done();
      } else show(s, t, dt);
    }
    for (let i = rockets.length - 1; i >= 0; i--) {
      let r = rockets[i];
      r.age += dt;
      let a = Math.min(1, r.age / r.span),
        x = r.x + (r.endX - r.x) * a,
        y = r.y + (r.endY - r.y) * (1 - Math.pow(1 - a, 1.55));
      glow(x, y, 19, r.col, 1);
      for (let j = 0; j < dt * 30 * budget; j++)
        spark(x + R() * 5, y, R() * 44 - 22, R() * 64, gold, 0.4, 85, 2);
      if (a === 1) {
        rockets.splice(i, 1);
        burst(x, y, r.col, r.small ? 16 : 70, r.shape);
      }
    }
    for (let i = flares.length - 1; i >= 0; i--) {
      let p = flares[i];
      glow(p.x, p.y, u * 0.33 * p.strength, p.col, p.life * 0.56);
      glow(p.x, h * 0.86, w * 0.48, p.col, p.life * 0.24);
      p.life -= dt * 2.7;
      if (p.life <= 0) flares.splice(i, 1);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      let p = rings[i];
      c.strokeStyle = p.col;
      c.globalAlpha = p.life * 0.6;
      c.lineWidth = 1;
      c.beginPath();
      c.arc(p.x, p.y, (1 - p.life) * u * 0.19, 0, tau);
      c.stroke();
      p.life -= dt * 3;
      if (p.life <= 0) rings.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      let p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      let fade = p.ember?Math.min(1,p.life*14):Math.min(1, p.life * 3),
        v = Math.exp(-dt * 1.12);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if(p.split && p.life<p.ttl*.52){
        p.split=false;
        for(let j=-1;j<=1;j++)
          spark(p.x,p.y,.42*p.vx+j*.41*p.vy,.42*p.vy-j*.41*p.vx,"#ffe7a1",.14,173,.9);
      }
      p.vy = p.vy * v + p.g * dt;
      p.vx *= v;
      c.globalAlpha = fade * 0.8;
      c.lineWidth = p.size;
      c.strokeStyle = p.ember&&p.life<p.ttl*.38?"#ff912c":p.color;
      c.beginPath();
      c.moveTo(p.x, p.y);
      const trail=p.ember?.033:.062;
      c.lineTo(p.x-p.vx*trail,p.y-p.vy*trail);
      c.stroke();
      if (i % 5 === 0) glow(p.x, p.y, p.size * 4, p.color, 0.6 * fade);
      c.fillStyle = "#fff6c7";
      c.fillRect(p.x - 1, p.y - 1, 1.8, 1.8);
    }

    // 世界锚定特效绘制：投影到屏幕，大小随距离透视
    // Paper and smoke obscure the background; only light is additive.
    c.globalCompositeOperation="source-over";
    for (let i = wpaper.length - 1; i >= 0; i--) {
      const p = wpaper[i];
      p.age += dt;
      if(p.age>1.5&&p.y<=p.floor+.075||p.age>3.5){
        api.settle(p.x,p.z,p.angle,p.color);wpaper.splice(i,1);continue;
      }
      p.vy -= dt * 3.4;
      p.vx *= Math.exp(-1.8 * dt); p.vz *= Math.exp(-1.8 * dt);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < p.floor) { p.y = p.floor; p.vy *= -0.26; p.vx *= 0.68; p.vz *= 0.68; }
      else {
        p.angle+=dt*(7+3*Math.sin(p.age*8+p.x));
        p.x+=dt*.21*Math.sin(p.angle);
        p.z+=dt*.16*Math.cos(p.angle);
      }
      let q = proj(p.x, p.y, p.z);
      if (!q || !q.visible) continue;
      c.save(); c.translate(q.x, q.y); c.rotate(p.angle);
      c.globalAlpha = Math.min(1, 3.5 - p.age);
      c.fillStyle = p.color;
      let sz = Math.max(1.5, 0.045 * q.s);
      c.fillRect(-sz / 2, -sz / 6, sz, sz / 3 + sz * Math.abs(Math.cos(p.angle * 2)) / 2);
      c.restore();
    }
    for (let i = wpuffs.length - 1; i >= 0; i--) {
      let p = wpuffs[i];
      if(p.powder){
        p.life-=dt*1.85;
        if(p.life<=0){wpuffs.splice(i,1);continue;}
        p.x+=p.dx*dt*p.life;p.z+=p.dz*dt*p.life;
        p.y+=dt*(p.life-.5)*1.42;
        const spot=proj(p.x,p.y,p.z);
        if(spot?.visible)glow(spot.x,spot.y,Math.min(w*.28,p.r*spot.s*(1.6-p.life)),"#daeaff",p.life*.78);
        continue;
      }
      p.life -= dt * 0.59;
      p.y += dt * 0.35;
      p.x += (p.dx+.32*(1-p.life)) * dt;
      let q = proj(p.x, p.y, p.z);
      if(q && q.visible){
        const radius=Math.min(w,p.r*(1.8-p.life)*q.s);
        glow(q.x,q.y,radius,"#b4adb0",p.life*.35);
        glow(q.x+radius*.18,q.y-radius*.27,radius*.68,"#ffead7",p.life*.25);
      }
      if (p.life <= 0) wpuffs.splice(i, 1);
    }
    c.globalCompositeOperation="lighter";
    for (let i = wrockets.length - 1; i >= 0; i--) {
      let r = wrockets[i];
      r.age += dt;
      let a = Math.min(1, r.age / r.span);
      let x = r.x + (r.ex - r.x) * a,
        y = r.y + (r.ey - r.y) * (1 - Math.pow(1 - a, 1.55)),
        z = r.z + (r.ez - r.z) * a;
      let q = proj(x, y, z);
      if (q && q.visible) glow(q.x, q.y, 0.14 * q.s, r.col, 1);
      for (let j = 0; j < dt * 30 * budget; j++)
        sparkW([x, y, z], R() * 0.3 - 0.15, -0.4 - R() * 0.5,
          R() * 0.3 - 0.15, gold, 0.4, 0.6, 0.012);
      if (a === 1) {
        wrockets.splice(i, 1);
        burstW([x, y, z], r.col, r.small ? 16 : 70, r.shape);
      }
    }
    for (let i = wflares.length - 1; i >= 0; i--) {
      let p = wflares[i];
      let q = proj(p.x, p.y, p.z);
      if (q && q.visible) {
        glow(q.x, q.y, 1.5 * p.strength * q.s, p.col, p.life * 0.56);
        let gnd = proj(p.x, 0.05, p.z);
        if (gnd && gnd.visible)
          glow(gnd.x, gnd.y, 2.2 * gnd.s, p.col, p.life * 0.24);
      }
      p.life -= dt * 2.7;
      if (p.life <= 0) wflares.splice(i, 1);
    }
    for (let i = wrings.length - 1; i >= 0; i--) {
      let p = wrings[i];
      let q = proj(p.x, p.y, p.z);
      if (q && q.visible) {
        c.strokeStyle = p.col;
        c.globalAlpha = p.life * 0.6;
        c.lineWidth = 1;
        c.beginPath();
        const radius=(1-p.life)*p.r*q.s;
        c.ellipse(q.x,q.y,radius,radius*.24,0,0,tau);
        c.stroke();
      }
      p.life -= dt * 3;
      if (p.life <= 0) wrings.splice(i, 1);
    }
    for (let i = wparticles.length - 1; i >= 0; i--) {
      let p = wparticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        recycled.push(p);const tail=wparticles.pop();
        if(i<wparticles.length)wparticles[i]=tail;
        continue;
      }
      // Fixed shutter interval avoids 60 Hz trails shrinking to pinpoints.
      const exposure=Math.min(p.ttl-p.life,p.ttl>1.5 ? .195 : p.ttl>=1 ? .135 : .091);
      const ox=p.x-p.vx*(exposure-dt), oy=p.y-p.vy*(exposure-dt), oz=p.z-p.vz*(exposure-dt);
      let drag = Math.exp(-dt * 1.12);
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.vy = p.vy * drag - p.g * dt;
      p.vx *= drag; p.vz *= drag;
      if (p.y < p.floor) { p.y = p.floor; p.vy = Math.abs(p.vy) * 0.35; }
      let a = proj(ox, oy, oz), b = proj(p.x, p.y, p.z);
      if (!a || !b || !a.visible || !b.visible) continue;
      let fade = Math.min(1, p.life * 3);
      const hot=p.life/p.ttl;
      const flicker=hot>.45?1:.72+.28*Math.sin(time*43+p.seed);
      const width=Math.max(.88,Math.min(5,p.size*b.s));
      c.globalAlpha=fade*flicker*.23;
      c.lineWidth=width*2.7;
      c.strokeStyle=p.color;
      c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
      c.globalAlpha=fade*flicker*.94;
      c.lineWidth=width;
      c.strokeStyle = p.color;
      c.beginPath();
      c.moveTo(b.x, b.y);
      c.lineTo(b.x+(a.x-b.x)*.64,b.y+(a.y-b.y)*.64);
      c.stroke();
      if(i%3===0)glow(b.x,b.y,width*5,p.color,.58*fade);
      c.globalAlpha=fade*flicker;
      c.fillStyle = "#fff6c7";
      c.fillRect(b.x - 1, b.y - 1, 1.8, 1.8);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
  function stop() {
    if(mix)mix.clear(true);
    paper.length = 0;
    particles = [];
    puffs = [];
    rockets = [];
    wparticles = []; wpuffs = []; wrockets = []; wflares = [];
    wrings = []; wpaper.length = 0;
    flares = [];
    rings = [];
    active = null;
    finger = null;
  }
  const api = {
    tick,
    resize,
    unlock,
    play,cue,
    ambience(clock,area,inside,busy,level){
      if(sound&&mix&&!document.hidden)mix.scene(clock%600,area,inside,busy,level);
    },
    stop,
    low() {
      ceiling=.45;max = 160;
      budget = Math.min(budget, 0.45);
    },
    stats() {
      return { peak, budget: Math.round(budget * 100) / 100,
        current: particles.length + wparticles.length + paper.length +
          wpaper.length };
    },
    sound(on) {
      sound = on;
      if (audio) {
        if (!on) {if(mix)mix.clear();audio.suspend();}
        else audio.resume();
      }
    },
    duetTip(x,y){pairedTips.push(x,y);},
    finger(p) {
      finger = p;
    },
    potBurst(origin){
      burstW(origin,"#ffaf42",44,"",{ring:false});
      hazeW(origin,3);
    },
    festival(heart,x,y) {
      if(!heart){
        launch(w*x,h*.76,w*x,h*y,colors[Math.floor(R()*6)],R()<.5?"ring":"willow",.56);
        return;
      }
      flash(w*.5,h*.33,"#ff685a",.52);
      for(let j=0;j<64;j++){
        const a=j*tau/64;
        spark(w*.5,h*.33,u*.021*16*Math.pow(Math.sin(a),3),
          -u*.021*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)),
          j%2?"#ff557e":"#ffde86",1.2,26,2.1);
      }
    },
    worldCount() {
      return wparticles.length + wrockets.length + wflares.length;
    },
    anchorPos() {
      return active && active.anchor ? active.anchor.slice() : null;
    },
    floor:()=>0,block:()=>false,settle(){},pan:()=>0,
    quality(q){
      max=[160,260,360][q];ceiling=[.45,.84,1][q];budget=ceiling;
    },
    project: null,
    fire(id, x, y, targets, done, station, anchor, yaw) {
      if(id===6)cue("chain",.84,anchor?api.pan(anchor[0],anchor[2]):0);
      active = {
        id,
        x,
        y,
        station,
        anchor: anchor || null,
        yaw: yaw || 0,
        start: time,
        beat: 0,
        next: 0,
        duration: [0.85, 5, 3.45, 3.4, 2.5, 2.5, 3.6, 5.5, 5.5, 0, 8, 10][id],
        targets,
        done,
      };
    },
    shot(x, y, from, to) {
      cue("crack",.4,(x-.5)*1.3,0,1.36+R()*.23);
      if (from && to && api.project) {
        flashW(from, gold, 0.105);
        for(let j=0;j<emit(13);j++){
          const a=j*2.4;
          sparkW(from,Math.cos(a)*.65,R()*.73,Math.sin(a)*.65,
            j%2?gold:"#fff4cd",.08+R()*.1,1.7,.004);
        }
        launchW(from, to, colors[Math.floor(R() * 5)], "ring", 0.22, true);
        return;
      }
      flash(0.72 * w, 0.69 * h, gold, 0.34);
      launch(
        0.72 * w,
        0.69 * h,
        x * w,
        y * h,
        colors[Math.floor(R() * 5)],
        "ring",
        0.22,
        true,
      );
    },
    accident(x, y, anchor) {
      if (anchor && api.project) {
        for (let j = 0; j < 50; j++) {
          let th = R() * tau;
          sprayW(anchor, Math.cos(th) * (0.8 + R() * 1.4),
            1.2 + R() * 2, Math.sin(th) * (0.8 + R() * 1.4),
            j % 2 ? gold : "#ff4815", 0.5 + R());
        }
        hazeW(anchor, 5);
        flashW(anchor, "#ff5022", 2);
        boom(true);
        return;
      }
      for (let j = 0; j < 50; j++)
        spray(
          x * w + R() * 64 - 32,
          y * h,
          -Math.PI * R(),
          120 + R() * 170,
          j % 2 ? gold : "#ff4815",
          0.5 + R(),
        );
      haze(x * w, y * h, 5);
      flash(x * w, y * h, "#ff5022", 2);
      boom(true);
    },
  };
  return api;
}
