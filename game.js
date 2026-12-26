(function () {
  "use strict";
  const $ = (id) => document.getElementById(id),
    fx = festivalFX($("effects"));
  const art = {
    home: "M2 11L12 3 22 11 M5 10V21H19V10 M10 21V14H14V21",
    map: "M3 5L9 3 15 5 21 3V19L15 21 9 19 3 21Z M9 3V19 M15 5V21",
    bag: "M7 9V6A5 5 0 0 1 17 6V9 M4 9H20L21 21H3Z M9 13Q12 17 15 13",
    visit: "M4 3H20V21H4Z M4 7Q12 14 20 7 M12 10L15 13 12 16 9 13Z",
    shop: "M3 9L5 3H19L21 9Q18 15 15 9Q12 15 9 9Q6 15 3 9Z M5 12V21H19V12 M10 21V16H14V21",
    sky: "M12 8V2 M8 10L3 5 M16 10L21 5 M6 13H1 M18 13H23 M12 13Q15 19 12 23 M8 16L5 19 M16 16L19 19",
    sound: "M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q25 12 19 19",
    mute: "M3 9H7L12 5V19L7 15H3Z M16 9L22 15 M16 15L22 9",
  };
  const icon = (k) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    art[k] +
    '"/></svg>';
  const names = [
      "摔炮",
      "仙女棒",
      "小蜜蜂",
      "地老鼠",
      "窜天猴",
      "二踢脚",
      "一千响",
      "烟花喷泉",
      "孔雀开屏",
      "加特林烟花",
      "组合礼花",
      "鸿运满天",
    ],
    prices = [1, 2, 3, 3, 5, 6, 10, 15, 30, 50, 88, 168];
  const details = [
    "一盒三响，往雪地里摔",
    "拖动手指，用金色火花画画",
    "绕着圈儿飞上天",
    "在雪地里来回乱窜",
    "一声长哨，炸开银色光环",
    "地上一声，天上一声",
    "一串挂满红纸的热闹",
    "金银两色交替喷发",
    "七束青蓝色火花铺成扇面",
    "每筒十二发，按住连放",
    "红菊、紫环和垂柳接连绽放",
    "把你的亲笔祝福写上夜空",
  ];
  const labels = {
    snow: "雪人",
    wood: "柴火垛",
    brick: "砖台",
    street: "出门拜年",
    home: "回小院",
    first: "爷爷奶奶家",
    second: "姥姥姥爷家",
    store: "小卖铺",
    square: "去村口",
    stand: "砖台",
  };
  const make = (key, txt, cls = "choice") =>
    '<button class="' + cls + '" data-cmd="' + key + '">' + txt + "</button>";
  const sprite = (i) =>
    '<span class="item" style="background-position:' +
    ((i % 4) * 100) / 3 +
    "% " +
    Math.floor(i / 4) * 50 +
    '%"></span>';
  const photo = (i) => '<div class="photo p' + i + '"></div>';
  const note = (msg) => "<p>" + msg + "</p>",
    small = (msg) => "<small>" + msg + "</small>";
  const clip = (v, min, max) => Math.max(min, Math.min(max, v));
  let s = {
    money: 0,
    day: 1,
    bag: [1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    visits: [0, 0],
    left: 0,
    rounds: 0,
    wood: false,
    spent: 0,
    earned: 0,
    fine: 0,
    fired: 0,
    sel: 1,
    sound: true,
  };
  let scene = "home",
    world,
    started = false,
    blocked = false,
    gun = false,
    aim = { x: 0.5, y: 0.37 },
    holding = false,
    nextShot = 0,
    now = 0,
    walk = [0, 0],
    buttons = {},
    bounce = 0,
    look = null,
    stick = null,
    placed = "",
    sparkler = false,
    warning = 0;
  let replay = null,
    strokes = [],
    word = "",
    mode = "draw",
    drawing = false,
    targets = null;
  const platform = window.xhs && window.xhs.miniTool,
    key = "winter-festival-3";
  let saves = Promise.resolve(),
    saveWarn = false;
  function toast(msg) {
    $("toast").textContent = msg;
    $("toast").className = "show";
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => ($("toast").className = ""), 2400);
  }
  function save() {
    const data = JSON.stringify(s);
    if (platform && platform.setStorage)
      saves = saves
        .then(() => platform.setStorage({ key, data }))
        .then((r) => {
          if (!r || (r.errMsg && r.errMsg !== "setStorage:ok")) throw Error();
        })
        .catch(() => {
          if (!saveWarn) toast("本次进度可能无法保存");
          saveWarn = true;
        });
    else if (window.previewStore) window.previewStore.write(data);
  }
  function read() {
    if (platform && platform.getStorage)
      return Promise.resolve()
        .then(() => platform.getStorage({ key }))
        .then((r) => r.data);
    return Promise.resolve(window.previewStore && window.previewStore.read());
  }
  function quantity(i) {
    return (
      s.bag[i] * (i === 0 ? 3 : i === 9 ? 12 : 1) +
      (i === 0 ? s.left : i === 9 ? s.rounds : 0)
    );
  }
  function count(i) {
    return quantity(i) + (i === 0 ? " 响" : i === 9 ? " 发" : " 盒");
  }
  function day() {
    return s.day < 11
      ? "初" + "一二三四五六七八九十"[s.day - 1]
      : "第" + s.day + "天";
  }
  function resetMove() {
    buttons = {};
    look = null;
    holding = false;
    stick = null;
    walk = [0, 0];
    $("pad").firstChild.style.transform = "";
    if (!sparkler) reach = null;
  }
  function open(title, body, artwork) {
    resetMove();
    const roomId = artwork < 3 ? artwork : -1;
    $("veil").classList.toggle("inside", !!world && roomId >= 0);
    if (world) world.room(roomId);
    $("hud").style.visibility = roomId >= 0 ? "hidden" : "";
    $("veil").hidden = false;
    $("sheet").innerHTML =
      make("close", "×", "close") + "<h2>" + title + "</h2>" + body;
    $("sheet").scrollTop = 0;
  }
  function close() {
    resetMove();
    if (world) world.room(-1);
    $("hud").style.visibility = "";
    $("veil").hidden = true;
    refresh();
  }
  function refresh() {
    $("sound").innerHTML = icon(s.sound ? "sound" : "mute");
    $("money").innerHTML = icon("visit") + s.money + " 元";
    $("where").innerHTML =
      icon("map") +
      day() +
      " · " +
      { home: "小院", street: "村街", night: "村口" }[scene];
    $("arm").hidden =
      !started || (!gun && !sparkler && (!quantity(s.sel) || blocked));
    $("handItem").innerHTML = sprite(s.sel);
    $("aim").hidden = !gun;
    $("action").textContent = gun
      ? "发射 " + quantity(9)
      : quantity(s.sel)
        ? s.sel === 0
          ? "扔出去"
          : s.sel === 11
            ? "写祝福"
            : s.sel === 9
              ? "点引线"
              : large(s.sel)
                ? "放地上"
                : "左手点火"
        : "挑鞭炮";
    $("setDown").hidden = blocked || !throwable(s.sel) || !quantity(s.sel);
    $("action").hidden = blocked;
    $("pad").hidden = blocked || !world;
    $("nav").hidden = blocked;
    $("tags").hidden = blocked || gun;
    $("tip").hidden = blocked;
    $("tip").textContent = gun
      ? "拖动准星 · 按住连发 · 点背包收起"
      : quantity(s.sel)
        ? names[s.sel] +
          " × " +
          quantity(s.sel) +
          "  ·  " +
          (s.sel === 1
            ? "点燃后滑动画火花"
            : scene === "home"
              ? "摇杆移动，拖动看四周"
              : details[s.sel])
        : "去小卖铺挑一盒喜欢的鞭炮";
    $("nav").innerHTML = [
      ["home", "院子"],
      ["visit", "拜年"],
      ["shop", "小卖铺"],
      ["sky", "村口"],
      ["bag", "背包"],
    ]
      .map((a) => make(a[0], icon(a[0]) + a[1], "tab"))
      .join("");
    let list =
      scene === "home"
        ? ["street", "snow", "wood", "brick"]
        : scene === "night"
          ? ["stand"]
          : ["home", "first", "second", "store", "square"];
    $("tags").innerHTML = list.map((k) => make(k, labels[k], "tag")).join("");
    tags();
  }
  const fallback = {
    street: [0.72, 0.38],
    snow: [0.42, 0.39],
    wood: [0.87, 0.52],
    brick: [0.23, 0.65],
    stand: [0.26, 0.72],
    home: [0.48, 0.6],
    first: [0.24, 0.34],
    second: [0.76, 0.34],
    store: [0.5, 0.46],
    square: [0.5, 0.23],
  };
  function locate(k) {
    if (world) return world.project(k);
    let p = fallback[k];
    return { x: p[0], y: p[1], visible: true, d: 1 };
  }
  function tags() {
    if ($("tags").hidden) return;
    let w = innerWidth,
      h = innerHeight,
      placed = [];
    for (let node of $("tags").children) {
      let q = locate(node.dataset.cmd),
        x = q.x * w,
        y = q.y * h;
      if (node.dataset.cmd === "store") y -= 59;
      node.hidden = !q.visible || q.d > 15 || y < 120 || y > h - 135;
      if (node.hidden) continue;
      x = clip(x, node.offsetWidth / 2 + 5, w - node.offsetWidth / 2 - 5);
      for (let other of placed)
        if (Math.abs(x - other[0]) < 85 && Math.abs(y - other[1]) < 39)
          y = other[1] - 41;
      placed.push([x, y]);
      node.style.left = x + "px";
      node.style.top = y + "px";
    }
  }
  function go(place) {
    if (blocked) return;
    gun = false;
    scene = place;
    placed = "";
    fx.stop();
    resetMove();
    if (world)
      Object.assign(world.pos, {
        x: 0,
        z: place === "home" ? 5.8 : place === "street" ? -8 : -23.4,
        yaw: 0,
        pitch: place === "night" ? 0.26 : -0.042,
      });
    $("illustration").className = place === "night" ? "dark" : "";
    close();
  }
  function map() {
    open(
      "村里地图",
      make("home", "自家院子") +
        make("street", "老街 · 出门逛逛") +
        make("visit", "串门拜年") +
        make("shop", "小卖铺") +
        make("sky", "村口放烟花") +
        make("bill", "今日收获") +
        small(
          world
            ? "拖动摇杆走路，滑动画面转身。电脑也可用 WASD 和方向键。"
            : "插画模式 · 点击地点切换场景",
        ),
      3,
    );
  }
  function visits() {
    open(
      "串门拜年",
      [0, 1]
        .map((i) =>
          make(
            "family:" + i,
            (i ? "姥姥姥爷家" : "爷爷奶奶家") +
              "　" +
              (s.visits[i] > 0
                ? "已拜年"
                : s.visits[i] < 0
                  ? "拆红包"
                  : "去拜年 →"),
          ),
        )
        .join("") +
        (s.visits.every((v) => v > 0)
          ? make("bill", "回家吃饺子", "red")
          : "") +
        make("street", "逛逛村街", "mini"),
      3,
    );
  }
  function family(i) {
    if (s.visits[i] > 0)
      return open(
        "新年快乐",
        note("今天已经来过啦，明天再来吃糖！") +
          make("visit", "继续串门", "red"),
        i,
      );
    if (s.visits[i] < 0) return unwrap(i);
    open(
      i ? "姥姥姥爷家" : "爷爷奶奶家",
      note(i ? "「快来吃橘子，甜得很！」" : "「哎哟，快进屋暖暖手！」") +
        ["祝您身体健康！", "福如东海，寿比南山！", "恭喜发财，红包拿来！"]
          .map((v, j) => make("greet:" + i + ":" + j, v))
          .join(""),
      i,
    );
  }
  function unwrap(i) {
    const replies = [
      [
        "好孩子，快上炕暖暖手。",
        "这小嘴，抹了蜜啦？",
        "就知道你惦记着，早包好啦。",
      ],
      [
        "开春姥爷带你去放风筝。",
        "哈哈，这句背了几天呀？",
        "收好了，别掉雪地里！",
      ],
    ];
    open(
      "压岁红包",
      note("「" + replies[i][s["g" + i] || 0] + "」") +
        make("claim:" + i, "拆", "envelope") +
        small("点红包，收下长辈的心意"),
      i,
    );
  }
  function bill() {
    open(
      "今日收获",
      note("拜年压岁钱　＋" + s.earned + " 元") +
        note("买鞭炮　−" + s.spent + " 元") +
        note("闯祸扣款　−" + s.fine + " 元") +
        note("燃放 " + s.fired + " 次　·　还剩 " + s.money + " 元") +
        (s.visits.every((v) => v > 0)
          ? make("tomorrow", "吃饺子，过一天", "red")
          : make("visit", "继续拜年", "red")) +
        make("close", "继续玩", "mini"),
    );
  }
  function grid(shop) {
    let list = "";
    names.forEach((n, i) => {
      if (shop || quantity(i))
        list += make(
          (shop ? "item:" : "equip:") + i,
          sprite(i) + n + small(shop ? prices[i] + " 元" : count(i)),
          !shop && i === s.sel ? "selected" : "tile",
        );
    });
    open(
      shop ? "小卖铺" : "我的背包",
      small(
        shop
          ? "压岁钱还剩 " + s.money + " 元 · 点商品看详情"
          : "点选一件，拿在手里",
      ) +
        (list
          ? '<div class="grid">' + list + "</div>"
          : note("背包空了，去小卖铺看看吧。")) +
        (shop
          ? make("bag", "打开背包", "mini")
          : make("shop", "逛小卖铺", "red")) +
        (replay && !shop ? make("replay", "回看上次祝福", "mini") : ""),
      shop ? 2 : undefined,
    );
  }
  function item(i, buy) {
    const rest = s.money - prices[i],
      needNight =
        [2, 4, 5, 7, 8, 10, 11].indexOf(i) >= 0 || (i === 9 && s.wood);
    let action = buy
      ? rest < 0
        ? make("visit", "还差 " + -rest + " 元，去拜年", "red")
        : make("buy:" + i, "买一盒 · " + prices[i] + " 元", "red")
      : make("use:" + i, needNight ? "去村口燃放" : "拿在手里", "red");
    open(
      names[i],
      '<div class="big">' +
        sprite(i) +
        "</div>" +
        note(details[i]) +
        small(
          "背包 " +
            count(i) +
            (buy && rest >= 0 ? " · 买后剩 " + rest + " 元" : ""),
        ) +
        action +
        make(buy ? "shop" : "bag", "返回", "mini"),
      buy ? 2 : undefined,
    );
  }
  function equip(i) {
    if (!quantity(i)) return grid(false);
    placed = "";
    s.sel = i;
    gun = false;
    save();
    if (
      scene === "street" ||
      (scene !== "night" &&
        ([2, 4, 5, 7, 8, 10, 11].indexOf(i) >= 0 || (i === 9 && s.wood)))
    )
      go("night");
    else close();
    if (i === 9) prepare();
    else if (i === 11) write();
  }
  function use(i) {
    if (!quantity(i)) return false;
    if (i === 0 || i === 9) {
      let k = i === 0 ? "left" : "rounds";
      if (!s[k]) {
        s.bag[i]--;
        s[k] = i === 0 ? 3 : 12;
      }
      s[k]--;
    } else s.bag[i]--;
    s.fired++;
    save();
    return true;
  }
  function station(k) {
    let snow = k === "snow",
      options = snow ? [1, 6] : scene === "night" ? [3, 7, 11] : [3];
    open(
      labels[k],
      note(
        snow
          ? "给雪人戴一顶星星帽，或让帽子跳起来。"
          : "选好烟花，放在砖台上。",
      ) +
        options
          .map((i) =>
            make(
              "place:" + k + ":" + i,
              names[i] + " · " + (quantity(i) ? count(i) : "去买"),
            ),
          )
          .join("") +
        small("仅限游戏，请勿现实模仿"),
    );
  }
  function write() {
    open(
      "写下祝福",
      make("draw", "亲手写", "mini") +
        make("type", "键盘输入", "mini") +
        (mode === "draw"
          ? '<canvas id="drawing" width="640" height="360"></canvas>' +
            make("undo", "撤一笔", "mini") +
            make("erase", "重写", "mini")
          : '<input id="word" placeholder="最多八个字" maxlength="16">' +
            make("example", "填入「新年快乐」", "mini")) +
        small("一盒鸿运满天 · 可免费回看") +
        make("preview", "看看效果", "red"),
    );
    if (mode === "type") {
      $("word").value = word;
      $("word").oninput = (e) => (word = e.target.value);
      return;
    }
    const pad = $("drawing");
    function point(e) {
      const r = pad.getBoundingClientRect();
      return [
        clip((e.clientX - r.left) / r.width, 0, 1),
        clip((e.clientY - r.top) / r.height, 0, 1),
      ];
    }
    pad.onpointerdown = (e) => {
      if (!e.isPrimary) return;
      drawing = true;
      pad.setPointerCapture(e.pointerId);
      strokes.push([point(e)]);
      paint(pad);
    };
    pad.onpointermove = (e) => {
      if (e.isPrimary && drawing) {
        strokes[strokes.length - 1].push(point(e));
        paint(pad);
      }
    };
    pad.onpointerup = pad.onpointercancel = () => (drawing = false);
    drawing = false;
    paint(pad);
  }
  function paint(pad) {
    const c = pad.getContext("2d");
    c.clearRect(0, 0, 640, 360);
    c.lineWidth = 11;
    c.lineCap = c.lineJoin = "round";
    c.strokeStyle = c.fillStyle = "#a52918";
    if (mode === "draw") {
      strokes.forEach((line) => {
        c.beginPath();
        c.moveTo(line[0][0] * 640, line[0][1] * 360);
        line.forEach((p) => c.lineTo(p[0] * 640, p[1] * 360));
        c.lineTo(
          line[line.length - 1][0] * 640 + 0.01,
          line[line.length - 1][1] * 360,
        );
        c.stroke();
      });
      return;
    }
    let chars = Array.from(word.trim()),
      l = chars.length > 4 ? Math.ceil(chars.length / 2) : chars.length;
    c.font = "bold " + Math.min(218, 590 / l) + "px sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(chars.slice(0, l).join(""), 320, l < chars.length ? 91 : 180);
    if (l < chars.length) c.fillText(chars.slice(l).join(""), 320, 264);
  }
  function preview() {
    if (mode === "type" && (!word.trim() || Array.from(word.trim()).length > 8))
      return toast("请写一到八个字");
    if (mode === "draw" && !strokes.length) return toast("先在纸上写一笔吧");
    open(
      "鸿运满天",
      '<canvas id="drawing" width="640" height="360"></canvas>' +
        make("edit", "再改改", "mini") +
        make("wish", "燃放一盒", "red"),
    );
    paint($("drawing"));
    const d = $("drawing").getContext("2d").getImageData(0, 0, 640, 360).data;
    targets = [];
    for (let y = 1; y < 360; y += 4)
      for (let x = 1; x < 640; x += 4)
        if (d[(y * 640 + x) * 4 + 3] > 65) targets.push([x / 640, y / 360]);
    if (targets.length > 3200)
      targets = Array.from(
        { length: 3200 },
        (_, j) => targets[Math.floor((j * targets.length) / 3200)],
      );
  }
  const wrappers = new Image();
  wrappers.src = "assets/items.webp";
  const hands = $("hands"),
    pen = hands.getContext("2d");
  let litAt = 0,
    motion = null,
    floorItem = null,
    reach = null;
  const large = (i) => [5, 6, 7, 8, 10, 11].includes(i);
  let gear = null;
  const throwable = (i) => [2, 3, 4].includes(i);
  $("setDown").onclick = () => {
    if (blocked || !throwable(s.sel)) return;
    if (scene !== "night") go("night");
    beginMotion(s.sel, null, true);
  };
  function beginMotion(i, points, putDown = false) {
    if (blocked || !quantity(i)) return;
    const fixed = putDown || !!placed || large(i);
    blocked = true;
    close();
    motion = {
      i,
      points,
      fixed,
      start: now,
      stage: fixed ? "lower" : i === 0 ? "throw" : "light",
    };
    if (fixed) {
      motion.target = placed ? locate(placed) : null;
      if (!motion.target || !motion.target.visible)
        motion.target = { x: 0.5, y: 0.72 };
    }
  }
  function strike() {
    if (motion && motion.stage === "ready") {
      motion.stage = "cast";
      motion.start = now;
      $("action").hidden = true;
      return;
    }
    if (!motion || motion.stage !== "wait") return;
    motion.stage = "light";
    motion.start = now;
    $("action").hidden = true;
    fx.play("crack", 0.12, 0.06);
  }
  function drawHands() {
    const W = innerWidth,
      H = innerHeight,
      U = Math.min(W / 390, H / 720),
      c = pen;
    if (hands.width !== W * 2 || hands.height !== H * 2) {
      hands.width = W * 2;
      hands.height = H * 2;
    }
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, W, H);
    if (!started || !$("veil").hidden) return;
    const m = motion,
      i = m ? m.i : s.sel,
      t = m ? now - m.start : 0;
    const bob = Math.sin(now * 2.5) * 2;
    const k = (v) => {
      v = clip(v, 0, 1);
      return v * v * (3 - 2 * v);
    };
    function oval(x, y, w, h, color, angle = 0) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
      c.fill();
    }
    function line(x, y, a, b, width, color) {
      c.strokeStyle = color;
      c.lineCap = "round";
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.stroke();
    }
    function shade(x, w, ...colors) {
      let g = c.createLinearGradient(x, 0, x + w, 0);
      colors.forEach((v, j) => g.addColorStop(j / (colors.length - 1), v));
      return g;
    }
    let grip = null;
    function glove(x, y, left, held) {
      if (gear) {
        const open =
          m && m.stage === "throw"
            ? k((t - 0.28) * 8)
            : m && m.stage === "cast"
              ? k(t * 6)
              : 0;
        gear.hand(x, y, left, U, left ? 0 : open, left ? -1 : i);
        grip = [x, y];
        if (!left) held();
        grip = null;
        return;
      }
      c.save();
      c.translate(x, y);
      c.scale(left ? -U : U, U);
      c.save();
      c.rotate(-0.61);
      line(
        0,
        42,
        0,
        1100,
        94,
        shade(-47, 94, "#5e1220", "#ca2421", "#ff6141", "#af181c", "#440f21"),
      );
      for (let j = 74; j < 900; j += 39) {
        line(-43, j - 8, 43, j + 9, 4, "#69102088");
        line(-42, j - 11, 42, j + 6, 2, "#ffa87866");
      }
      for (let j = 0; j < 10; j++) {
        let y = 90 + j * 39;
        line(-36, y - 7, 36, y + 6, 1, "#ffc18580");
        line(-36, y + 6, 36, y - 7, 1, "#ffc18555");
      }
      for (let j = 0; j < 6; j++)
        line(
          -36,
          24 + j * 4,
          36,
          24 + j * 4,
          5,
          j === 2 ? "#ffce6e" : "#471b30",
        );
      c.restore();
      oval(9, 1, 34, 36, shade(-24, 65, "#11162d", "#485476", "#121528"));
      held();
      for (let f = 0; f < 4; f++) {
        let y = -21 + f * 13;
        oval(
          -9 + f * 2,
          y,
          21 - f,
          8.6,
          shade(-30, 42, "#151831", "#566486", "#19243f"),
          0.17,
        );
        line(-22 + f * 2, y - 4, -7, y - 2, 1, "#d3ccbb66");
        for (let a = 0; a < 7; a++)
          line(
            -23 + a * 4 + f * 2,
            y - 3,
            -21 + a * 4 + f * 2,
            y + 2,
            0.85,
            "#dbe1ff44",
          );
      }
      oval(14, -12, 12, 24, shade(1, 26, "#667499", "#16213c"), -0.78);
      c.restore();
    }
    function device(x, y, size) {
      if (gear) {
        gear.item(
          i,
          grip ? grip[0] : x,
          grip ? grip[1] : y,
          U * size,
          m && ["throw", "cast"].includes(m.stage) ? (1 - size) * 9 : 0,
        );
        return;
      }
      c.save();
      c.translate(x, y);
      c.scale(U * size, U * size);
      if (i === 0) {
        oval(0, -31, 9, 11, "#fff4cd");
        line(0, -39, -5, -49, 4, "#ead3ac");
      } else if (i === 1) {
        line(0, 15, -42, -134, 3, "#45353c");
        line(-18, -64, -42, -134, 5, "#958875");
      } else {
        let w = large(i) ? 76 : i === 9 ? 53 : i === 4 ? 14 : 25;
        c.fillStyle = shade(
          -w / 2,
          w,
          "#6b1117",
          "#ff5f33",
          "#cc1817",
          "#530b24",
        );
        c.fillRect(-w / 2, -69, w, 87);
        for (let j of [-63, -57, -29, 9])
          line(-w / 2, j, w / 2, j, 2, "#ffca52");
        oval(0, -69, w / 2, 6, "#5a1a22");
        if (i === 9 || large(i))
          for (let j = -2; j <= 2; j++)
            oval((j * w) / 5, -69, w / 12, 4, "#170f22");
        if (i === 4) line(0, -72, 0, -82, 19, "#f32411");
        c.fillStyle = "#ffe083";
        c.font = "bold 15px serif";
        c.textAlign = "center";
        c.fillText(
          ["", "", "蜂", "鼠", "★", "喜", "福", "泉", "羽", "炎", "春", "福"][
            i
          ],
          0,
          -37,
        );
        if (large(i) && wrappers.naturalWidth) {
          let w = wrappers.width / 4,
            h = wrappers.height / 3;
          c.fillStyle = "#ffe6a0";
          c.fillRect(-24, -54, 48, 56);
          c.drawImage(
            wrappers,
            (i % 4) * w,
            Math.floor(i / 4) * h,
            w,
            h,
            -22,
            -50,
            44,
            48,
          );
        }
      }
      if (i > 1) {
        line(0, -69, -8, -80, 3, "#392511");
        line(-8, -80, -28, -83, 3, "#dab872");
      }
      c.restore();
    }
    if (floorItem) {
      oval(
        floorItem.x * W,
        floorItem.y * H + 12 * U,
        36 * U,
        6 * U,
        "#24152166",
      );
      device(floorItem.x * W, floorItem.y * H, 0.66);
      return;
    }
    if ((!m && blocked && !sparkler) || (!m && !sparkler && !quantity(i)))
      return;
    let x = W * 0.67,
      y = H * 0.745 + bob * U,
      scale = 1;
    if (gun) {
      x = W * (0.64 + 0.16 * aim.x);
      y = H * 0.69 + 69 * U + Math.max(0, nextShot - now) * 52;
    }
    if (sparkler) {
      const blend = k((now - litAt) * 3);
      x +=
        ((reach ? reach[0] * W : W * 0.51 + Math.sin(now * 3) * 51 * U) +
          42 * U -
          x) *
        blend;
      y +=
        ((reach ? reach[1] * H : H * 0.49 + Math.cos(now * 3) * 40 * U) +
          134 * U -
          y) *
        blend;
      fx.finger([(x - 42 * U) / W, (y - 134 * U) / H]);
    }
    if (m && m.fixed) {
      const p = m.stage === "lower" ? k(t / 0.55) : 1;
      x += (m.target.x * W - x) * p;
      y += (m.target.y * H - y) * p;
      scale = 1 - 0.34 * p;
      oval(x, y + 12 * U, 36 * U * p, 6 * U * p, "#24152166");
      device(x, y, scale);
      if (m.stage === "lower") {
        glove(x + k((t - 0.55) * 4) * W, y, false, () => {});
        if (t > 0.8) {
          m.stage = "wait";
          $("action").hidden = false;
          $("action").textContent = "划火柴";
        }
      }
    } else if (m && m.stage === "throw") {
      let p = k((t - 0.15) / 0.21),
        q = clip((t - 0.36) / 0.44, 0, 1);
      x += U * (35 * Math.sin(k(t / 0.36) * Math.PI) - 53 * p);
      y += U * (40 * Math.sin(k(t / 0.36) * Math.PI) - 114 * p);
      glove(x + q * W, y + q * H * 0.36, false, () => {
        if (!q) device(0, 0, 1);
      });
      if (q)
        device(
          x + (0.47 * W - x) * q,
          y + (0.71 * H - y) * q - 105 * U * Math.sin(q * Math.PI),
          1 - 0.65 * q,
        );
      if (q === 1) {
        motion = null;
        blocked = false;
        burn(0);
      }
      return;
    } else {
      let thrown = m && m.stage === "cast" ? k((t - 0.17) / 0.55) : 0;
      if (m && m.stage === "cast") {
        x -= U * 43 * k(t / 0.17);
        y -= U * 88 * k(t / 0.17);
        if (thrown === 1) {
          motion = null;
          blocked = false;
          burn(i);
          return;
        }
      }
      glove(x + thrown * W, y, false, () => {
        if (!thrown) device(0, 0, 1);
      });
      if (thrown)
        device(
          x + (0.5 * W - x) * thrown,
          y + (0.7 * H - y) * thrown - 98 * U * Math.sin(thrown * Math.PI),
          1 - 0.6 * thrown,
        );
    }
    if (m && m.stage === "ready") {
      const a = x - 28 * U,
        b = y - 83 * U;
      oval(a, b, 5, 5, "#ffad16");
      for (let j = 0; j < 7; j++)
        line(
          a,
          b,
          a + Math.cos(j * 5 + now * 15) * 14,
          b - Math.random() * 18,
          1.5,
          "#fff1aa",
        );
      if (t > 1.4) strike();
      return;
    }
    if (!m || m.stage !== "light") return;
    const a = x - (i === 1 ? 42 : 28) * U * scale,
      b = y - (i === 1 ? 134 : 83) * U * scale;
    const p = k(t / 0.67) - k((t - 0.86) / 0.43);
    const tx = -60 * U + (a + 60 * U) * p,
      ty = b + (1 - p) * 145 * U;
    glove(tx - 52 * U, ty + 47 * U, true, () =>
      line(0, 0, -52, -47, 4, "#ffd895"),
    );
    if (t > 0.17) {
      const r = 24 * U,
        g = c.createRadialGradient(tx, ty, 1, tx, ty, r * 2);
      g.addColorStop(0, "#ffdf6bcc");
      g.addColorStop(1, "#ff691000");
      oval(tx, ty, r * 2, r * 2, g);
      oval(
        tx,
        ty - r * 0.42,
        r * 0.27,
        r * (0.66 + 0.13 * Math.sin(t * 72)),
        "#ff8416",
      );
      oval(tx, ty - r * 0.21, r * 0.15, r * 0.4, "#fffcd8");
    }
    if (t > 0.62 && t < 1.07)
      for (let j = 0; j < 10; j++)
        line(
          a,
          b,
          a + Math.sin(j * 7 + t * 28) * 13,
          b - Math.random() * 19,
          1.6,
          "#fff79a",
        );
    if (t > 1.27 && !m.fixed && throwable(i)) {
      m.stage = "ready";
      m.start = now;
      $("action").hidden = false;
      $("action").textContent = "投掷";
      return;
    }
    if (t > (m.fixed || i === 1 || i === 9 ? 1.31 : 1.61)) {
      motion = null;
      blocked = false;
      if (i === 9) {
        gun = true;
        setAim(0.5, 0.4);
        refresh();
      } else {
        if (m.fixed) floorItem = m.target;
        burn(i, m.points);
      }
    }
  }
  function burn(i, points, free = false) {
    if (blocked || (!free && !use(i))) return;
    let origin = placed ? locate(placed) : null,
      station = placed;
    placed = "";
    litAt = now;
    sparkler = i === 1 && !station;
    $("handItem").hidden = sparkler;
    if (station === "snow") bounce = i === 6 ? 5 : 1;
    if (station && origin) {
      origin.y += station === "snow" ? 0.035 : 0.023;
    }
    if (!origin || !origin.visible)
      origin = { x: i === 0 ? 0.47 : 0.5, y: i === 1 ? 0.62 : 0.7 };
    if (sparkler) {
      let side = Math.min(innerWidth * 0.46, innerHeight * 0.35);
      origin = {
        x: 1 - (side * 0.84) / innerWidth,
        y: 1 - (side * 0.84) / innerHeight,
      };
    }
    blocked = true;
    close();
    if (i === 11) {
      replay = points;
      if (world) {
        world.pos.pitch = 0.44;
        world.pos.yaw = 0;
      }
    }
    if (floorItem)
      origin = {
        x: floorItem.x,
        y:
          floorItem.y -
          (45 * Math.min(innerWidth / 390, innerHeight / 720)) / innerHeight,
      };
    fx.fire(
      i,
      origin.x,
      origin.y,
      points,
      () => {
        blocked = false;
        floorItem = null;
        reach = null;
        sparkler = false;
        $("handItem").hidden = false;
        resetMove();
        refresh();
        if (i === 11 && world) world.pos.pitch = 0.26;
        if (i === 11)
          open(
            "新年快乐",
            note("愿你年年有今日，岁岁有今朝。") +
              make("replay", "免费回看", "red") +
              make("close", "回到村口", "mini"),
          );
        else if (!quantity(i)) toast("放完啦，打开背包换一盒吧");
      },
      station,
    );
  }
  function prepare() {
    let i = s.sel;
    if (!quantity(i)) return grid(false);
    if (i === 9 && scene === "home" && s.wood)
      return open(
        "奶奶的叮嘱",
        note("今天到村口去玩吧。") + make("sky", "去村口", "red"),
      );
    if (
      scene === "street" ||
      (scene === "home" && [2, 4, 5, 7, 8, 10, 11].includes(i))
    )
      go("night");
    placed = "";
    if (i === 11) write();
    else beginMotion(i);
  }
  function setAim(x, y) {
    aim = { x: clip(x, 0.02, 0.98), y: clip(y, 0.1, 0.83) };
    $("aim").style.left = aim.x * 100 + "%";
    $("aim").style.top = aim.y * 100 + "%";
    $("aim").style.borderColor = hit() === "wood" ? "orange" : "#ffffde";
  }
  function hit() {
    if (scene !== "home") return "";
    if (world) return world.hit(aim.x, aim.y);
    if (aim.x > 0.79 && aim.y > 0.39 && aim.y < 0.59) return "wood";
    if (Math.hypot(aim.x - 0.45, aim.y - 0.44) < 0.09) return "snow";
    return "";
  }
  function shoot() {
    if (!gun || blocked || !$("veil").hidden || now < nextShot) return;
    if (!use(9)) {
      gun = false;
      refresh();
      return;
    }
    nextShot = now + 0.25;
    const target = hit();
    if (world) world.recoil();
    $("arm").style.transform = "translateY(9px) rotate(3deg)";
    setTimeout(() => ($("arm").style.transform = ""), 92);
    fx.shot(aim.x, aim.y);
    if (target === "wood" && !s.wood) {
      const fine = Math.min(10, s.money);
      s.money -= fine;
      s.fine += fine;
      s.wood = true;
      save();
      gun = false;
      blocked = true;
      resetMove();
      warning = now + 1.45;
    } else if (target === "snow") bounce = 1;
    if (!quantity(9)) {
      gun = false;
      holding = false;
      if (!blocked) toast("放完啦");
    }
    refresh();
  }
  function cmd(key) {
    if (key === "sound") {
      s.sound = !s.sound;
      fx.sound(s.sound);
      save();
      $("sound").innerHTML = icon(s.sound ? "sound" : "mute");
      return;
    }
    if (blocked || !started) return;
    let [name, arg, extra] = key.split(":"),
      i = +arg;
    if (gun) {
      gun = false;
      refresh();
    }
    if (name === "close") {
      placed = "";
      close();
      return;
    }
    if (
      name === "home" ||
      name === "street" ||
      name === "sky" ||
      name === "square"
    )
      return go(name === "sky" || name === "square" ? "night" : name);
    if (name === "map") return map();
    if (name === "visit") return visits();
    if (name === "first" || name === "second" || name === "family")
      return family(name === "family" ? i : Number(name === "second"));
    if (name === "bill") return bill();
    if (name === "greet" && !s.visits[i]) {
      s.visits[i] = -(
        (i ? 100 : 68) +
        (i ? [0, 20, 38] : [0, 20, 40])[Math.floor(Math.random() * 3)]
      );
      s["g" + i] = +extra;
      save();
      unwrap(i);
    }
    if (name === "claim" && s.visits[i] < 0) {
      let amount = -s.visits[i];
      s.visits[i] = amount;
      s.money += amount;
      s.earned += amount;
      save();
      refresh();
      fx.play("", 0.38, 0.09, 510, 1080);
      open(
        "新年快乐",
        note("收到 " + amount + " 元压岁钱") +
          make(
            s.visits.every((a) => a > 0) ? "shop" : "visit",
            s.visits.every((a) => a > 0) ? "去小卖铺" : "继续串门",
            "red",
          ) +
          make("bill", "看一眼账本", "mini"),
        i,
      );
    }
    if (name === "tomorrow" && s.visits.every((a) => a > 0)) {
      s.day++;
      s.visits = [0, 0];
      s.wood = false;
      s.earned = s.spent = s.fine = s.fired = 0;
      save();
      go("home");
      toast("新的一天，又能去拜年啦");
    }
    if (name === "shop" || name === "store" || name === "bag")
      grid(name !== "bag");
    if (name === "item" || name === "equip") item(i, name === "item");
    if (name === "buy" && s.money >= prices[i]) {
      s.money -= prices[i];
      s.spent += prices[i];
      s.bag[i]++;
      save();
      refresh();
      fx.play("", 0.24, 0.1, 430, 830);
      open(
        "装进背包啦",
        '<div class="big">' +
          sprite(i) +
          "</div>" +
          note(names[i] + " · 余款 " + s.money + " 元") +
          make("use:" + i, "现在就玩", "red") +
          make("shop", "接着挑", "mini"),
        2,
      );
    }
    if (name === "use") equip(i);
    if (name === "snow" || name === "brick" || name === "stand") station(name);
    if (name === "place") {
      i = +extra;
      if (!quantity(i)) return item(i, true);
      s.sel = i;
      placed = arg;
      if (i === 11) return write();
      open(
        labels[arg],
        '<div class="big">' +
          sprite(i) +
          "</div>" +
          note(names[i] + " · " + count(i)) +
          make("confirmPlace:" + i, "放在" + labels[arg] + "上", "red") +
          make("close", "收回背包", "mini"),
      );
    }
    if (name === "confirmPlace" && placed) beginMotion(i);
    if (name === "wood") toast("奶奶说，别碰烧炕的柴！");
    if (name === "type" || name === "draw") {
      mode = name;
      write();
    }
    if (name === "undo") {
      strokes.pop();
      paint($("drawing"));
    }
    if (name === "erase") {
      strokes = [];
      paint($("drawing"));
    }
    if (name === "example") $("word").value = word = "新年快乐";
    if (name === "preview") preview();
    if (name === "edit") write();
    if (name === "wish" && targets && targets.length) beginMotion(11, targets);
    if (name === "replay" && replay) {
      go("night");
      burn(11, replay, true);
    }
  }
  document.addEventListener("pointerdown", () => {
    if (started && s.sound) fx.unlock();
  });
  document.addEventListener("click", (e) => {
    let b = e.target.closest("button[data-cmd]");
    if (b) cmd(b.dataset.cmd);
    else if (e.target === $("veil")) cmd("close");
  });
  $("sound").dataset.cmd = "sound";
  let wasShot = false;
  $("action").onpointerdown = (e) => {
    if (motion) return;
    wasShot = gun;
    if (gun) {
      e.currentTarget.setPointerCapture(e.pointerId);
      holding = true;
      shoot();
    }
  };
  $("action").onclick = () => {
    if (motion) return strike();
    if (!gun && !blocked && now > nextShot && !wasShot) prepare();
    wasShot = false;
  };
  $("action").onpointerup =
    $("action").onpointercancel =
    $("action").onlostpointercapture =
      () => (holding = false);
  function pointStick(e) {
    let r = $("pad").getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2,
      k = Math.max(32, Math.hypot(x, y));
    walk = [x / k, y / k];
    $("pad").firstChild.style.transform =
      "translate(" + walk[0] * 30 + "px," + walk[1] * 30 + "px)";
  }
  $("pad").onpointerdown = (e) => {
    stick = e.pointerId;
    $("pad").setPointerCapture(stick);
    pointStick(e);
  };
  $("pad").onpointermove = (e) => {
    if (stick === e.pointerId) pointStick(e);
  };
  $("pad").onlostpointercapture =
    $("pad").onpointercancel =
    $("pad").onpointerup =
      () => {
        stick = null;
        walk = [0, 0];
        $("pad").firstChild.style.transform = "";
      };
  const surface = $("world");
  function aimAt(e) {
    let x = e.clientX / innerWidth,
      y = e.clientY / innerHeight;
    if (gun) setAim(x, y);
    if (sparkler) reach = [x, y];
  }
  surface.onpointerdown = (e) => {
    if (!started) return;
    look = [e.pointerId, e.clientX, e.clientY];
    surface.setPointerCapture(e.pointerId);
    aimAt(e);
  };
  surface.onpointermove = (e) => {
    if (!look || look[0] !== e.pointerId) return;
    if (!gun && !blocked && world) {
      world.pos.yaw += (e.clientX - look[1]) * 0.005;
      world.pos.pitch = clip(
        world.pos.pitch + (e.clientY - look[2]) * 0.003,
        -0.89,
        1.15,
      );
    }
    aimAt(e);
    look[1] = e.clientX;
    look[2] = e.clientY;
  };
  surface.onpointerup = surface.onpointercancel = () => {
    look = null;
    if (!sparkler) reach = null;
  };
  window.onkeydown = (e) => {
    if (motion && e.code === "Space" && !e.repeat) return strike();
    if (!started || !$("veil").hidden || blocked) return;
    buttons[e.code] = true;
    if (e.code === "Space" && !e.repeat) {
      if (gun) {
        holding = true;
        shoot();
      } else prepare();
    }
    if (e.code === "KeyB") cmd("bag");
  };
  window.onkeyup = (e) => {
    buttons[e.code] = false;
    if (e.code === "Space") holding = false;
  };
  window.onblur = resetMove;
  function forwardStep(e) {
    if (!world || gun || blocked || !started || !$("veil").hidden) return;
    if (
      e.code === "ArrowUp" ||
      e.code === "ArrowDown" ||
      e.code === "ArrowLeft" ||
      e.code === "ArrowRight"
    )
      e.preventDefault();
  }
  window.addEventListener("keydown", forwardStep);
  function fallbackWorld() {
    world = null;
    surface.innerHTML = "";
    refresh();
    toast("当前设备使用插画模式");
  }
  $("begin").onclick = async () => {
    if (started) return;
    $("begin").disabled = true;
    fx.unlock();
    await restore;
    try {
      world = buildVillage(surface);
      try {
        gear = winterGear($("gear"));
      } catch (e) {
        gear = null;
      }
      surface.firstChild.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        fallbackWorld();
      });
    } catch (e) {
      fallbackWorld();
    }
    started = true;
    $("cover").hidden = true;
    $("hud").hidden = false;
    go("home");
    fx.play("", 0.25, 0.1, 360, 720);
  };
  window.onresize = () => {
    if (world) world.resize();
    fx.resize();
  };
  let last = performance.now(),
    frameId = 0,
    slow = 0,
    low = false;
  function frame(t) {
    if (document.hidden) return;
    let dt = clip((t - last) / 1000, 0, 0.12);
    last = t;
    now += dt;
    if (world && $("veil").hidden) {
      if (!low) {
        slow = dt > 0.041 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 55) {
          world.low();
          fx.low();
          low = true;
        }
      }
      if (!blocked) {
        let right = +!!buttons.KeyD - +!!buttons.KeyA,
          forward = +!!buttons.KeyS - +!!buttons.KeyW;
        world.step(walk[0] + right, walk[1] + forward, Math.min(0.075, dt));
        world.pos.yaw +=
          ((buttons.ArrowLeft ? 1 : 0) - (buttons.ArrowRight ? 1 : 0)) *
          dt *
          1.8;
        world.pos.pitch = clip(
          world.pos.pitch +
            ((buttons.ArrowUp ? 1 : 0) - (buttons.ArrowDown ? 1 : 0)) * dt,
          -0.89,
          1.15,
        );
        let zone =
          world.pos.z < -22 ? "night" : world.pos.z < -6 ? "street" : "home";
        if (zone !== scene) {
          scene = zone;
          gun = false;
          holding = false;
          refresh();
          toast(
            {
              home: "回到小院",
              night: "到了村口",
              street: "沿街走走，去拜个年",
            }[scene],
          );
        }
        if (walk[0] || walk[1] || right || forward)
          $("arm").style.transform =
            "translateY(" + Math.sin(now * 10) * 6 + "px)";
      }
      if (world.render(now, Math.abs(Math.sin(bounce * Math.PI)) * 0.59, dt))
        tags();
    }
    if (world && !$("veil").hidden && $("veil").classList.contains("inside"))
      world.animateRoom(now);
    if (gear) gear.reset(innerWidth, innerHeight);
    drawHands();
    if (gear) gear.draw();
    bounce = Math.max(0, bounce - dt);
    if (holding) shoot();
    if (gun && world) {
      let danger = hit() === "wood";
      $("aim").classList.toggle("danger", danger);
    }

    if (warning) {
      let left = warning - now;
      if (left < 1.22 && left > 1.1) {
        fx.accident(aim.x, aim.y);
        warning = now + 1.09;
      }
      if (left <= 0) {
        warning = 0;
        blocked = false;
        refresh();
        open(
          "奶奶生气啦",
          note("「哎哟！那可是咱家烧炕的柴！快去村口玩！」") +
            small(
              "火已扑灭 · 扣了 " + s.fine + " 元压岁钱 · 今天院子里禁用加特林",
            ) +
            make("sky", "我知道了，去村口", "red") +
            make("close", "先收起来", "mini"),
          0,
        );
      }
    }
    fx.tick(dt, $("veil").hidden && !blocked);
    frameId = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    resetMove();
    cancelAnimationFrame(frameId);
    if (!document.hidden) {
      last = performance.now();
      frameId = requestAnimationFrame(frame);
    }
    fx.sound(!document.hidden && s.sound);
  });
  fx.light = (color, power) => {
    if (world) world.light(color, power);
  };
  const restore = Promise.race([
    read(),
    new Promise((resolve) => setTimeout(resolve, 1800)),
  ])
    .then((raw) => {
      if (raw) {
        let old = JSON.parse(raw);
        if (
          old &&
          Array.isArray(old.bag) &&
          old.bag.length === 12 &&
          Array.isArray(old.visits) &&
          old.visits.length === 2 &&
          old.sel >= 0 &&
          old.sel < 12
        )
          s = Object.assign(s, old);
      }
      fx.sound(s.sound);
      refresh();
    })
    .catch(() => toast("旧进度无法读取"));
  refresh();
  frameId = requestAnimationFrame(frame);
})();
