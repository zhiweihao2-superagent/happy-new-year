"use strict";
function festivalFX(canvas) {
  const c = canvas.getContext("2d"),
    tau = Math.PI * 2,
    R = Math.random;
  let sound = true,
    audio,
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
    active = null,
    max = 720;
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
        noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
        let v = noise.getChannelData(0);
        for (let i = 0; i < v.length; i++) v[i] = R() * 2 - 1;
      }
      if (audio.state === "suspended" && sound) audio.resume();
    } catch (_) {}
  }
  function play(type, duration = 0.25, volume = 0.12, freq = 0, to = 0) {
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
    filter.frequency.value = type === "crack" ? 5500 : 900;
    source.connect(filter);
    filter.connect(g);
    g.connect(audio.destination);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    source.start();
    source.stop(t + duration + 0.02);
  }
  function boom(big) {
    play("crack", 0.13, 0.18);
    play("boom", big ? 0.96 : 0.38, big ? 0.55 : 0.23);
    play("", 0.42, 0.15, big ? 125 : 225, 42);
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
  const paper = [];
  function burst(x, y, col, n, shape) {
    let big = n >= 60;
    boom(big);
    flash(x, y, col, big ? 2 : 0.65);
    haze(x, y, big ? 5 : 2);
    if (y > h * 0.48) {
      haze(x, y, 6);
      for (let j = 0; j < 18 && paper.length < 150; j++)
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
    rings.push({ x, y, col, life: 1 });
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
    play("", span, 0.025, 320, 1320);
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
  function show(s, t, dt) {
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
        a = x + Math.cos(t * 4) * 34;
        b = y - 18 + Math.sin(t * 4) * 9;
      }
      if (s.station === "snow") {
        c.strokeStyle = "#564144";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(a, b);
        c.stroke();
      }
      for (let j = 0; j < dt * 200; j++)
        spray(a, b, R() * tau, 40 + R() * 145, gold, 0.28 + R() * 0.28);
      glow(a, b, 26, gold, 1);
      glow(a, b, 11, "#ffffff", 1);
      if (ready) {
        play("crack", 0.17, 0.033);
        once(0.09);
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
      for (let j = 0; j < dt * 155; j++)
        spray(
          a,
          b,
          i === 2 ? t * 14 + R() : R() * tau,
          60 + R() * 105,
          i === 2 ? gold : colors[3],
          0.43,
        );
      if (ready) {
        play("", 0.18, 0.027, i === 2 ? 365 + t * 180 : 145, 690);
        once(0.16);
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
    if (i === 6 && ready && t < 5.4) {
      let a = x + Math.sin(t * 16) * 20,
        b = y - 50 + t * 11;
      burst(a, b, colors[0], 10);
      for (let j = 0; j < 4; j++)
        spark(a, b, R() * 310 - 155, -R() * 240, "#c72012", 1.3, 365, 4);
      once(t < 1.9 ? 0.19 : t < 3.7 ? 0.115 : 0.064);
    }
    if ((i === 7 || i === 8) && t < 4.75) {
      for (let j = 0; j < dt * 230; j++) {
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
        play("crack", 0.3, 0.047);
        haze(x, y, 1);
        once(0.19);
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
            beat % 3 ? 70 : 42,
            beat % 3 ? "ring" : "",
          );
          once(0.76);
        }
        if (t >= 5 && t < 9) {
          for (let j = 0; j < dt * 70; j++) {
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
    time += dt;
    c.clearRect(0, 0, w, h);
    if (flakes) {
      c.fillStyle = "white";
      for (let j = 1; j < Math.min(120, w * 0.14); j++) {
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
      for (let j = 0; j < dt * 140; j++)
        spark(x + R() * 5, y, R() * 44 - 22, R() * 64, gold, 0.4, 85, 2);
      if (a === 1) {
        rockets.splice(i, 1);
        burst(x, y, r.col, r.small ? 23 : 120, r.shape);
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
      let fade = Math.min(1, p.life * 3),
        v = Math.exp(-dt * 1.12);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy = p.vy * v + p.g * dt;
      p.vx *= v;
      c.globalAlpha = fade * 0.8;
      c.lineWidth = p.size;
      c.strokeStyle = p.color;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - p.vx * 0.062, p.y - p.vy * 0.062);
      c.stroke();
      glow(p.x, p.y, p.size * 4, p.color, 0.6 * fade);
      c.fillStyle = "#fff6c7";
      c.fillRect(p.x - 1, p.y - 1, 1.8, 1.8);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
  function stop() {
    paper.length = 0;
    particles = [];
    puffs = [];
    rockets = [];
    flares = [];
    rings = [];
    active = null;
    finger = null;
  }
  const api = {
    tick,
    resize,
    unlock,
    play,
    stop,
    low() {
      max = 310;
    },
    sound(on) {
      sound = on;
      if (audio) {
        if (!on) audio.suspend();
        else audio.resume();
      }
    },
    finger(p) {
      finger = p;
    },
    fire(id, x, y, targets, done, station) {
      active = {
        id,
        x,
        y,
        station,
        start: time,
        beat: 0,
        next: 0,
        duration: [0.85, 5, 3.45, 3.4, 2.5, 2.5, 6, 5.5, 5.5, 0, 8, 10][id],
        targets,
        done,
      };
    },
    shot(x, y) {
      play("crack", 0.2, 0.16);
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
    accident(x, y) {
      for (let j = 0; j < 120; j++)
        spray(
          x * w + R() * 64 - 32,
          y * h,
          -Math.PI * R(),
          120 + R() * 170,
          j % 2 ? gold : "#ff4815",
          0.5 + R(),
        );
      haze(x * w, y * h, 13);
      flash(x * w, y * h, "#ff5022", 2);
      boom(true);
    },
  };
  return api;
}
