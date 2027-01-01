(function () {
  "use strict";
  const $ = (id) => document.getElementById(id),
    fx = festivalFX($("effects"));
  const art = {
    home: "M2 11L12 3 22 11 M5 10V21H19V10 M10 21V14H14V21",
    map: "M3 5L9 3 15 5 21 3V19L15 21 9 19 3 21Z M9 3V19 M15 5V21",
    chat:"M4 4H20V17H11L6 21V17H4Z M8 9H16 M8 12H13",
    book:"M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20",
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
    "棒尖呲出细碎金花，拖动手指挥舞",
    "绕着圈儿飞上天",
    "在雪地里来回乱窜",
    "一声长哨，炸开银色光环",
    "地上一声，天上一声",
    "一串挂满红纸的热闹",
    "金银两色交替喷发",
    "七束青蓝色火花铺成扇面",
    "每筒 50 发，按住连放",
    "红菊、紫环和垂柳接连绽放",
    "把你的亲笔祝福写上夜空",
  ];
  const milestones={8:1,9:3,11:5};
  const stampDefs = [
    ["小院第一响", "在自家院子里放一回鞭炮"],
    ["雪人星星帽", "在雪人旁边燃放"],
    ["村口夜空", "到村口放一回烟花"],
    ["砖台稳稳的", "把烟花放在砖台上燃放"],
    ["给爷爷奶奶拜年", "拆开爷爷奶奶的红包"],
    ["给姥姥姥爷拜年", "拆开姥姥姥爷的红包"],
    ["鞭炮摊挑货", "在鞭炮摊买一盒鞭炮"],
    ["祝福写上天", "燃放鸿运满天"],
    ["加特林连发", "用加特林烟花开火"],
    ["柴垛惊魂", "加特林火星碰到柴火垛"],
    ["蓄力远投", "长按蓄满力再投出去"],
    ["金色呲花", "点燃一支仙女棒"],
    ["冰面滑行", "在冻河上滑起来"],
    ["炸冰听脆响", "在冰面上放一回鞭炮"],
  ];
  const labels = {
    snow: "雪人",
    wood: "柴火垛",
    bench: "长椅", jar: "缸口", crate:"木箱",
    brick: "砖台",
    street: "出门拜年",
    home: "回小院",
    first: "爷爷奶奶家",
    second: "姥姥姥爷家",
    store: "鞭炮摊",
    square: "去村口",
    stand: "砖台",
    river: "去河边",
  };
  const make = (key, txt, cls = "choice") =>
    '<button class="' + cls + '" data-cmd="' + key + '">' + txt + "</button>";
  // 第九轮：商店/背包恢复旧商品图（items.webp 图集），手持/地上照此形状做 3D
  const sprite = (i) =>
    '<span class="item" style="background-position:' +
    ((i % 4) * 100) / 3 + "% " + Math.floor(i / 4) * 50 + '%"></span>';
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
    stamps: [false,false,false,false,false,false,false,false,false,false,false,false,false,false],
    commentUnlocked: [false,false,false,false,false,false,false,false,false,false,false,false],

    favor: {}, visitCount: {}, chatCount: {}, kicked: {},
    favorGainToday: {}, greetedAt: {}, warned: {},
    clockT: 30, clockAbs: 0, cafeSpent: 0,
  };
  let outing,midnightWish=null;
  let scene = "home",
    world,
    started = false,
    blocked = false,
    gun = false,
    aim = { x: 0.5, y: 0.37 },
    gunTouch=null,gunButton=null,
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
    burning = false,
    fireFine=0,warning = 0;
  let replay = null,
    strokes = [],
    word = "",
    mode = "draw",
    drawing = false,
    targets = null;
  const host=NewYearHost;
  const platform = window.xhs && window.xhs.miniTool,
    key = "winter-festival-3";
  let saves = Promise.resolve(),
    saveWarn = false;
  function toast(msg) {
    $("game").classList.add("notice");
    $("toast").textContent = msg;
    $("toast").className = "show";
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { $("toast").className = ""; $("game").classList.remove("notice"); }, 2400);
  }
  let storageReady=false;
  function save() {
    const data=JSON.stringify(s);
    if(!host.native)return !!(window.previewStore&&window.previewStore.write(data));
    if(!storageReady||!host.has("setStorage",9460))return false;
    saves=saves.then(()=>platform.setStorage({key,data})).then(r=>{
      if(!r||r.errMsg!=="setStorage:ok")throw Error("save");
      saveWarn=false;return true;
    }).catch(()=>{
      if(!saveWarn)toast("本次进度可能无法保存");
      saveWarn=true;return false;
    });
    return saves;
  }
  async function read() {
    await host.ready;
    if(!host.native)return window.previewStore&&window.previewStore.read();
    if(!host.has("getStorage",9460)||!host.has("setStorage",9460))throw Error("storage");
    const r=await platform.getStorage({key});
    if(!r||r.errMsg!=="getStorage:ok"||r.data===undefined)throw Error("read");
    return r.data;
  }
  const tubeCapacity=50;
  function quantity(i) {
    return (
      s.bag[i] * (i === 0 ? 3 : i === 9 ? tubeCapacity : 1) +
      (i === 0 ? s.left : i === 9 ? s.rounds : 0)
    );
  }
  function count(i) {
    return quantity(i) + (i === 0 ? " 响" : i === 9 ? " 发" : " 盒");
  }
  function locked(i) {
    return !!milestones[i]&&!s.commentUnlocked[i]&&stampCount()<milestones[i];
  }
  function stampCount() {
    return s.stamps.filter(Boolean).length;
  }
  function awardStamp(n) {
    if (!s.stamps[n]) {
      s.stamps[n] = true;
      save();
      toast("盖个章 · " + stampDefs[n][0] + "（" + stampCount() + "/" + stampDefs.length + "）");
      if (started) refresh();
    }
  }
  function day() {
    return s.day < 11
      ? "初" + "一二三四五六七八九十"[s.day - 1]
      : "第" + s.day + "天";
  }
  // Keep the existing save format and calculate the display in whole jiao.
  function fmt(value) {
    const total=Math.round(value*10),yuan=Math.floor(total/10),jiao=total%10;
    return (yuan||!jiao?yuan+"元":"")+(jiao?jiao+"角":"");
  }
  // 拜年/好感度：每户独立。压岁钱=基础×0.5^已拜次数×(1+0.8×好感/100)
  // （DeepSeek 数值片段审查适配）；聊天+好感，拜太多不耐烦，<0.5元赶人
  const hosts = {
    "爷爷奶奶": { base: 68, bg: "in-family0", fam: 0 },
    "姥姥姥爷": { base: 100, bg: "in-family1", fam: 1 },
    "王奶奶": { base: 30, bg: "in-wang" }, "二婶": { base: 36, bg: "in-er" },
    "赵叔": { base: 28, bg: "in-zhao" }, "刘奶奶": { base: 26, bg: "in-liu" },
    "李叔": { base: 32, bg: "in-li" }, "孙爷爷": { base: 34, bg: "in-sun" },
    "周婶": { base: 38, bg: "in-zhou" },
  };
  const favorOf = (h) => s.favor[h] || 0;
  // 第九轮：无限对话，每户每天好感涨幅封顶 18（DeepSeek 片段审查适配）
  function favorGain(idx, gained, cap) {
    cap = cap === undefined ? 18 : cap;
    const base = Math.max(1, 6 - idx);
    return Math.max(0, Math.min(base, cap - gained));
  }
  // 昼夜：白天 240s + 夜晚 360s，30s 黄昏/黎明过渡（DeepSeek 片段审查适配）
  function dayNightState(elapsed) {
    const CYCLE = 600, DAY = 240, FADE = 30;
    const t = ((elapsed % CYCLE) + CYCLE) % CYCLE;
    const sm = (p) => { p = clip(p, 0, 1); return p * p * (3 - 2 * p); };
    let nf;
    if (t < DAY - FADE) nf = 0;
    else if (t < DAY) nf = sm((t - (DAY - FADE)) / FADE);
    else if (t < CYCLE - FADE) nf = 1;
    else nf = 1 - sm((t - (CYCLE - FADE)) / FADE);
    return { t, phase: t < DAY ? "day" : "night", nightFactor: nf,
      cycle: Math.floor(elapsed / CYCLE) };
  }
  let greetedThisVisit = false, midnightCycle = -1, dawnCycle = 0;
  let currentHost = null;
  const visitsOf = (h) => s.visitCount[h] || 0;
  function visitReward(h) {
    const raw = hosts[h].base * Math.pow(0.5, visitsOf(h)) *
      (1 + 0.8 * favorOf(h) / 100);
    return Math.round(raw * 10) / 10;
  }
  const chatLines = {
    "爷爷奶奶": ["「你小时候啊，炮仗都是一根一根拆开玩的。」", "「奶奶给你留了冻梨，在窗台上呢。」", "「明年长高一头，棉袄又得改。」"],
    "姥姥姥爷": ["「开春姥爷带你去河边放风筝。」", "「橘子多吃几个，姥姥这儿管够。」", "「你妈小时候比你还皮呢。」"],
    "王奶奶": ["「这毛衣是给你织的，袖口特意留长了，明年还能穿。」", "「收音机里这出戏，我听了四十年了。」", "「瓜子揣一把，路上慢慢嗑。」"],
    "二婶": ["「丸子多吃几个，出了门可别说我小气。」", "「这红布给你做个新书包面儿。」", "「你二叔去镇上赶集，天黑才回来。」"],
    "赵叔": ["「这车铃铛修好了，明儿骑着去赶集。」", "「相声听完这段再走，逗着呢。」", "「工具别乱动，剪子快着呢。」"],
    "刘奶奶": ["「猫都让你吵醒了，喝完水再去放炮。」", "「雪天路滑，河边冰上更得小心。」", "「这热水里放了红糖，甜吧？」"],
    "李叔": ["「这灯笼挂门口，晚上你来看看亮不亮。」", "「竹篾得先泡水，不然一折就断。」", "「明儿帮我把灯笼挂上房檐。」"],
    "孙爷爷": ["「炮仗我年轻时也爱放，就是别往柴垛边扔。」", "「这盘棋你陪我下完，输了吃糖。」", "「河冻得结实，小时候我们在上头抽冰尜。」"],
    "周婶": ["「馒头揣两个，路上饿了垫垫。」", "「橘子甜得很，拿两个揣兜里。」", "「蒸笼别掀太勤，热气都跑了。」"],
  };
  function greetCooldown(h) {
    // 一次进门只能要一次；出门后过 60 秒（或第二天）再进才能再要
    if (greetedThisVisit && currentHost===h) return -1;
    const at = s.greetedAt[h];
    if (at != null && s.clockAbs - at < 60) return Math.ceil(60 - (s.clockAbs - at));
    return 0;
  }
  function chatButton(h) {
    const label=favorOf(h)>=100?"好感已满":(s.favorGainToday[h]||0)>=18?"今日已满":"好感+";
    return make("chatHost:"+h,"聊聊小时候（"+label+"）");
  }
  function hostSheet(h, line) {
    const kickedToday = s.kicked[h] === s.day;
    const cd = greetCooldown(h);
    open(
      h + "家",
      note(line || "「来啦，快进屋暖暖手。」") +
        small("好感度 ♥ " + favorOf(h) + " · 今天已拜 " + visitsOf(h) +
          " 次" + (kickedToday ? " · 今天被赶出来过，明天再来" :
          cd === -1 ? " · 红包已经给过啦" :
          cd > 0 ? " · 刚给过红包，过会儿再来（约 " + cd + " 秒）" :
          " · 再拜压岁钱约 " + fmt(visitReward(h)))) +
        (kickedToday || cd !== 0 ? "" :
          make("greetHost:" + h, "拜年 · 祝您新年好", "red")) +
        (cd!==0&&s.money>=1 ? make("shop","去鞭炮摊买鞭炮","red") : "") +
        chatButton(h) +
        make("close", "出门", "mini"),
      3,
      hosts[h].bg,
    );
  }
  let fallen=false,landed=false;
  function recovery(){
    const down=world?.fall(now);
    if(down&&!fallen){
      endCharge(true);pressPending=null;resetMove();world.brake();
      landed=false;
    }
    if(down&&!landed&&down.age>=.6){
      landed=true;fx.play("snow",.36,.29);fx.play("thump",.24,.25,105,35);
    }
    if(fallen!==!!down){
      fallen=!!down;
      $("game").classList.toggle("fallen",fallen);
    }
  }
  for(const type of ["pointerdown","click","keydown"])window.addEventListener(type,e=>{
    if(fallen&&$("veil").hidden&&e.target!==$("pause")){
      e.stopImmediatePropagation();e.preventDefault();
    }
  },true);
  function resetMove() {
    buttons = {};
    gunTouch=gunButton=null;
    if (!charge) look = null; // 蓄力中保留拖动转视角（点火 close 不能清 look）
    holding = false;
    stick = null;
    walk = [0, 0];
    $("pad").firstChild.style.transform = "";
    if (!sparkler) reach = null;
  }
  function open(title, body, artwork, bg) {
    if(!$("villageLetter").hidden)hideInvite();
    $("followArrow").hidden=true;
    resetMove();
    // Room 3 belongs exclusively to explicit café screens.
    if(artwork===3&&!bg)artwork=undefined;
    if(bg==="shop"||(world&&bg==="in-cafe"))bg=null;
    const roomId = !bg && artwork <= 3 ? artwork : -1;
    const veil = $("veil");
    veil.classList.toggle("inside", (!!world && roomId >= 0) || !!bg);
    for (const c of Array.from(veil.classList))
      if (c.indexOf("bg-") === 0) veil.classList.remove(c);
    if (bg) veil.classList.add("bg-" + bg);
    veil.style.backgroundImage =
      bg && window.REAL_ASSETS && window.REAL_ASSETS[bg]
        ? "linear-gradient(#1a0e2033,transparent 45%,#1a0e2055),url(" +
          window.REAL_ASSETS[bg] + ")"
        : "";
    if (world) world.room(roomId);
    $("hud").style.visibility = "hidden";
    $("veil").hidden = false;
    $("nyTouch").hidden=$("nyCancel").hidden=$("nyClock").hidden=true;
    $("nyGuide").hidden=$("nyPin").hidden=true;
    for (const id of ["pad", "talk", "buyBtn", "bagBtn", "action", "setDown", "igniteBtn", "crosshair"])
      $(id).hidden = true; // 面板打开时底部入口不压面板
    $("sheet").innerHTML =
      '<button class="close" data-cmd="close" aria-label="关闭">×</button>' + "<h2>" + title + "</h2>" + body;
    $("sheet").scrollTop = 0;
  }
  function close() {
    $("followArrow").hidden=true;
    frost=null;arcade=null;
    pairs=null;
    greetedThisVisit = false; currentHost = null;
    resetMove();
    if (world) world.room(-1);
    wake();
    $("hud").style.visibility = "";
    $("veil").hidden = true;
    refresh();
  }
  function refresh() {
    $("sound").innerHTML = icon(s.sound ? "sound" : "mute");
    $("dailyVisit").classList.toggle("fresh",unvisited()===Object.keys(hosts).length||s.visits.some(n=>n<0));
    $("money").innerHTML = icon("visit") + fmt(s.money);
    $("where").innerHTML =
      icon("map") +
      day() +
      " · " +
      { home: "小院", street: "村街", night: "村口", river: "河边", fair:"大集" }[scene];
    $("arm").hidden =
      !started || (!gun && !sparkler && (!quantity(s.sel) || blocked));
    $("handItem").innerHTML = sprite(s.sel);
    $("aim").hidden = !gun;
    $("action").textContent = gun
      ? "发射 " + quantity(9)
      : quantity(s.sel)
        ? s.sel === 0
          ? "按住投掷"
          : s.sel === 11
            ? "写祝福"
            : s.sel === 9
              ? "点引线"
              : large(s.sel)
                ? "摆放"
                : throwable(s.sel) ? "按住投掷" : "按住点火"
        : "挑鞭炮";
    const sheetOpen = !$("veil").hidden;
    const busy = blocked && !burning; // 燃放中仍可走动/摆下一排/点火
    $("setDown").hidden = busy || sheetOpen || (dual(s.sel) && (motion || charge || sparkler)) ||
      !(dual(s.sel)||throwable(s.sel) || (large(s.sel) && s.sel !== 11)) || !quantity(s.sel);
    const single = large(s.sel) && !$("setDown").hidden;
    $("setDown").classList.toggle("primaryPlace",single);
    $("setDown").textContent = dual(s.sel)?(tossMode?"切回手持":"切换投掷"):"摆地上";
    // Keep the pressed button mounted through ignition and zone changes.
    $("action").hidden = (busy && !charge) || sheetOpen || single;
    if (charge) $("action").textContent = "松手投掷";
    else if(dual(s.sel)&&tossMode&&quantity(s.sel))$("action").textContent="按住投掷";
    else if(s.sel===1&&quantity(1))$("action").textContent="点火";
    $("pad").hidden = !world || sheetOpen;
    $("nav").hidden = true;
    $("talk").hidden = busy || sheetOpen;
    $("buyBtn").hidden = true; // 第十轮底部减负：买鞭炮走说话/背包/鞭炮摊
    $("bagBtn").hidden = busy || sheetOpen;
    $("bagBtn").innerHTML = icon("bag")+"背包 · 买炮";
    $("bagBtn").setAttribute("aria-label","背包和鞭炮摊，当前"+names[s.sel]);
    $("talk").innerHTML=icon("chat")+"说话";
    $("pause").hidden = busy;
    $("tags").hidden = busy || gun;
    $("tip").hidden = busy;
    const unlit = floorItems.filter((o) => o.state === "placed").length;
    $("tip").textContent = unlit
      ? "已摆 " + unlit + " 个 · 自由转视角，准星对准鞭炮点「点火」，挨个点"
      : gun
      ? "滑屏转视角 · 点按单发 · 按住连发"
      : quantity(s.sel)
        ? names[s.sel] +
          " × " +
          quantity(s.sel) +
          "  ·  " +
          (s.sel === 1&&!tossMode
            ? "点燃后滑动画火花"
            : s.sel === 0 || throwable(s.sel)
              ? "按住屏幕点火蓄力，松手投掷 · 拖动看四周"
              : scene === "home"
                ? "摇杆移动，拖动看四周"
                : details[s.sel])
        : "手上没鞭炮啦，点「背包 · 买炮」去鞭炮摊";
    $("nav").innerHTML = [
      ["home", "院子"],
      ["visit", "拜年"],
      ["shop", "鞭炮摊"],
      ["sky", "村口"],
      ["bag", "背包"],
    ]
      .map((a) => make(a[0], icon(a[0]) + a[1], "tab"))
      .join("");
    let list =
      scene === "home"
        ? ["street", "snow", "wood", "brick"]
        : scene === "night"
          ? ["stand", "river"]
          : scene === "river"
            ? ["square"]
            : ["home", "first", "second", "store", "square"];
    $("tags").innerHTML = list.map((k) => make(k, labels[k], "tag")).join("");
    tags();
  }
  function unlockSheet(i) {
    open("年味簿 · "+names[i],
      '<div class="big">'+sprite(i)+'</div>'+
      note("集齐 "+milestones[i]+" 枚不同印章后，老周就会出售这款烟花。")+
      small("还差 "+Math.max(0,milestones[i]-stampCount())+" 枚 · 拜年、买炮、滑冰都能盖章")+
      make("stamps","看看怎么盖章","red")+make("close","回村继续玩","mini"));
  }
  // Keep social invitations outside the movement and ignition controls.
  const invites=new Set(),shownInvites=new Set();
  let inviteAfter=0,inviteEnd=0,showCycle=-1;
  function queueInvite(kind){
    if(host.native&&!shownInvites.has(kind)&&
      (kind!=="draft"||host.supports("comment")))invites.add(kind);
  }
  function hideInvite(){
    $("villageLetter").hidden=true;
    inviteAfter=now+24;
  }
  $("letterDismiss").onclick=hideInvite;
  $("letterAction").onclick=()=>{
    const key=$("letterAction").dataset.action;
    hideInvite();
    cmd(key);
  };
  function tickInvite(idle){
    if(!host.native)return;
    const clock=s.clockT%600,cycle=Math.floor(s.clockT/600);
    if(clock>=420&&clock<465)showCycle=cycle;
    if(showCycle===cycle&&clock>=465){showCycle=-1;queueInvite("support");}
    const box=$("villageLetter");
    if(box.hidden&&(!invites.size||idle<1800||now<inviteAfter))return;
    const safe=$("veil").hidden&&!lesson&&!blocked&&!motion&&!charge&&!burning&&!gun&&
      !holding&&!stick&&!look&&!warning&&!outing.hideHands()&&!$("toast").className&&
      $("nyClock").hidden&&$("lossNote").hidden&&!$("nyGuide").hasAttribute("data-track")&&
      !document.hidden&&!$("game").classList.contains("fallen")&&
      !Object.keys(buttons).some(k=>buttons[k])&&!(clock>=408&&clock<465);
    if(!box.hidden){
      if(!safe||now>=inviteEnd)hideInvite();
      return;
    }
    if(!safe||innerHeight<=610)return;
    const kind=invites.has("support")?"support":invites.has("draft")?"draft":"followGuide";
    const enabled=host.supports("reward");
    const label=kind==="support"?(enabled?"赞赏作者 · 请我吃串糖葫芦":"谢谢陪我看烟花 · 赞赏暂未开放"):
      kind==="draft"?"小时候最爱哪种炮？去评论 ›":"喜欢太平村？关注作者 ›";
    const action=$("letterAction");
    action.textContent=label;
    action.disabled=kind==="support"&&!enabled;
    action.dataset.action=kind==="support"?"club":kind;
    invites.delete(kind);shownInvites.add(kind);
    box.hidden=false;inviteEnd=now+5;
  }
  function dailyLetter(){
    if(!host.native)return;
    const d=new Date(),today=[d.getFullYear(),d.getMonth()+1,d.getDate()].join("-");
    const box=$("welcomeLetter");
    function show(expanded){
      $("followArrow").hidden=!expanded;
      box.hidden=false;
      box.innerHTML=expanded?
        '<button id="foldLetter" aria-label="收起寄语">×</button><b>福 · 给回村的你</b>'+
        '<div>还记得小时候，攥着压岁钱去买炮吗？</div>'+
        '<strong><span class="moreLabel">点右上角「···」</span><span class="meLabel">点顶部作者头像</span>关注作者</strong><div>下回一起赶大集，看新烟花。</div>':
        '<button id="foldLetter">♥ 关注作者 · 看新春寄语</button>';
      $("foldLetter").onclick=()=>show(!expanded);
    }
    show(s.letterDay!==today);
    if(s.letterDay!==today&&storageReady){s.letterDay=today;save();}
  }
  let commentDraft="";
  function draft(){
    return "我在太平村拜了"+(Object.keys(hosts).length-unvisited())+"家，放了"+s.fired+"次烟花爆竹。你小时候最爱放哪种炮？";
  }
  function socialRow(){
    if(!host.native)return "";
    return '<div class="greetings">'+make("followGuide","♥ 关注作者")+
      (host.supports("comment")?make("draft","评论晒战绩"):"")+
      (host.supports("reward")?make("community:reward","赞赏"):"")+"</div>";
  }
  function followGuide(){
    open("一起回村过年",
      note("<span class=moreLabel>① 点右上角「···」更多</span><span class=meLabel>① 点顶部的作者头像</span><br>② 在菜单或作者主页点「关注」")+
      small("下次太平村有新烟花，来看看吧！")+
      (host.supports("reward")?make("community:reward","🧧 赞赏作者","red"):small("赞赏暂未开放。谢谢你来太平村过年！"))+
      (host.supports("comment")?make("draft","聊聊小时候的年味"):"")+
      make("close","继续玩","mini"));
    $("followArrow").hidden=false;
  }
  function springClub(){
    const n=stampCount();
    const rows=Object.keys(milestones).map(key=>{
      const i=Number(key);
      return '<div class="nyRow"><b>'+names[i]+'</b><span>'+
        (locked(i)?"还差 "+(milestones[i]-n)+" 枚印章":"可购买")+'</span></div>';
    }).join("");
    open("太平村 · 新春礼遇",
      (host.native?note("喜欢太平村？关注作者，一起等新烟花！")+socialRow()+
        (host.supports("reward")?"":small("赞赏暂未开放 · 互动自愿，不影响奖励"))+
        (host.supports("share")?make("community:share","分享给小伙伴","choice"):""):
        small("网页试玩版 · 关注和评论请前往小红书"))+
      note("年味簿已盖 "+n+" 枚章")+rows+make("stamps","查看年味簿","red")+
      make("close","继续玩","mini"));
  }
  function stampsPanel() {
    open(
      "年味簿 " + stampCount() + "/" + stampDefs.length,
      '<div class="stampGrid">' +
        stampDefs
          .map(function (d, i) {
            return (
              '<div class="' + (s.stamps[i] ? "got" : "") + '"><b>' +
              (s.stamps[i] ? "福" : "？") + "</b><span>" + d[0] +
              "</span><small>" + d[1] + "</small></div>"
            );
          })
          .join("") +
        "</div>" + make("close", "接着放鞭炮", "red"),
    );
  }
  const options={ambience:1,quality:1,sense:1,steady:false,left:false,quiet:true};
  const gains=[.68,1,1.42];
  let lastInput=now,equipAt=-10,stride=0,pace=0,lagX=0,lagY=0,
    prevYaw=0,prevPitch=0,nextStep=0,footSide=1,wasBraking=false,nextLocal=0,quiet=false;
  let wakePointer=null;
  function wake(e){
    if(e&&e.type==="pointerdown")wakePointer=quiet?e.pointerId:null;
    lastInput=now;
    if(quiet){quiet=false;$("game").classList.remove("quietView");}
  }
  ["pointerdown","pointermove","keydown","wheel"].forEach(k=>window.addEventListener(k,wake,true));
  function configure(){
    const q=options.quality;
    $("game").classList.toggle("southpaw",options.left);
    slow=0;low=q===0;
    if(world)world.settings(q,options.steady);
    fx.quality(q);
    if(gear)gear.quality(q);
    wake();
  }
  function preferences(){
    const row=(key,label,value)=>make("pref:"+key,label+"<b>"+value+" ›</b>","preference");
    open("操作与画面",row("sense","视角灵敏度",["慢","标准","快"][options.sense])+
      row("left","操作布局",options.left?"左手点火":"右手点火")+
      row("steady","镜头晃动",options.steady?"关":"开")+
      row("quiet","空闲时隐藏界面",options.quiet?"开":"关")+
      row("ambience","年味环境音",["关闭","适中","热闹"][options.ambience])+
      row("quality","画质",["流畅",low&&options.quality===1?"均衡 · 已降载":"均衡","精致"][options.quality])+
      small("均衡模式会根据帧率降低画质。轻触空白处唤回界面。")+make("pause","返回菜单","mini"));
  }
  function movement(mv,dt){
    const p=world.pos,v=mv?mv.speed:0;
    const yaw=prevYaw-p.yaw,pitch=prevPitch-p.pitch;
    prevYaw=p.yaw;prevPitch=p.pitch;
    pace+=(Math.min(1,v/3.6)-pace)*(1-Math.exp(-dt*7));
    stride+=dt*v*2.7;
    lagX=clip(lagX*Math.exp(-dt*8)+clip(yaw,-.15,.15)*58,-15,15);
    lagY=clip(lagY*Math.exp(-dt*8)-clip(pitch,-.12,.12)*56,-13,13);
    const brake=mv&&mv.ice&&world.braking();
    if(v>.25&&(now>=nextStep||(brake&&!wasBraking))){
      if(mv.ice){
        nextStep=now+(brake?.29:.34);
        fx.cue(brake?"brake":"glide",brake?.012:.004*Math.min(v/4,1),0,0,.88+Math.random()*.16);
      }else{
        footSide=-footSide;
        nextStep=now+clip(1.06/v,.31,.75);
        fx.cue(footSide<0?"snowL":"snowR",.006*pace,footSide*.13,0,.91+Math.random()*.16);
      }
    }
    wasBraking=brake;
    if(!options.ambience||now<nextLocal)return;
    nextLocal=now+2+Math.random()*2;
    const dog=world.village.dog;
    if(Math.hypot(p.x-5,p.z+26)<4.5){
      const pan=fx.pan(5,-26);
      fx.play("fan",1.6,.016,96,93,pan);fx.play("crack",.048,.03,0,0,pan);
    }else if(Math.hypot(p.x-2,p.z+16)<3){
      fx.play("hen",.135,.036,680,390,fx.pan(2,-16));
    }else if(dog&&Math.hypot(p.x-dog.x,p.z-dog.z)<4&&!$("game").classList.contains("onSled")){
      const pan=fx.pan(dog.x,dog.z);
      fx.play("woof",.19,.06,365,129,pan);fx.play("woof",.15,.051,0,0,pan);
    }
  }
  // The spotlight only observes real controls. It never buys items or grants rewards.
  let lesson=null;
  function startLesson(){
    if(!world)return toast("新手引导需要 3D 村庄");
    if(outing.hideHands()||blocked||motion)return toast("先结束当前互动，再开始引导");
    close();
    lesson={step:"walk",distance:0,oldSnow:s.outing.dug===s.day};
    s.walkthrough="started";
    save();
  }
  function finishLesson(done){
    lesson=null;
    $("coach").hidden=true;
    $("game").classList.remove("learning");
    s.walkthrough=done?"done":"skipped";
    s.outing.tutorial=true;
    save();
    if(done)toast("学会啦！拖动画面挥动仙女棒，点「任务」找更多任务");
  }
  $("skipLesson").onclick=()=>finishLesson(false);
  $("lessonGo").onclick=()=>{
    if(!lesson||blocked)return;
    if(lesson.step==="find"){
      world.brake();
      Object.assign(world.pos,{x:.6,z:-19.3,yaw:-Math.PI/2,pitch:-.08});
      lesson.step="talk";
    }else if(lesson.step==="dig")cmd("ny:spot:6");
  };
  function coachFrame(){
    const visible=!!coachTarget();
    $("coach").hidden=!visible;
    $("game").classList.toggle("learning",visible);
  }
  function coachTarget(){
    const l=lesson;
    if(!l)return;
    const root=$("coach"),box=$("coachCard"),goBtn=$("lessonGo");
    const field=$("veil").hidden;
    const button=k=>$("sheet").querySelector('[data-cmd="'+k+'"]');
    if(!world||blocked||motion||charge||outing.hideHands())return;
    let el,num,hint,shortcut="";
    if(l.step==="walk"&&l.distance>=.65){
      l.step=l.oldSnow?"find":"earn";
    }
    if((l.step==="earn"||l.step==="dig")&&s.outing.dug===s.day)l.step="find";
    if(!field){
      if(l.step==="earn"&&button("ny:spot:6")){
        num=2;el=button("ny:spot:6");hint="点「翻雪堆」，到村口找零钱";
      }else if(l.step==="shop"&&button("use:1")){
        num=4;el=button("use:1");hint="点「现在就玩」，拿起仙女棒";
      }else if(l.step==="shop"&&button("buy:1")){
        num=4;el=button("buy:1");hint="用 2 元买一盒仙女棒";
      }else if(l.step==="shop"&&s.money<prices[1]&&button("item:1")){
        num=4;el=button("bag");hint="余额不够，先打开背包看看";
      }else if(l.step==="shop"&&button("pick:1")){
        num=4;el=button("pick:1");hint="选一根已有的仙女棒";
      }else if(l.step==="shop"&&button("item:1")){
        num=4;el=button("item:1");hint="在老周的摊上选仙女棒";
      }else if(l.step==="supply"&&button("pick:1")){
        num=4;el=button("pick:1");hint="今天已经翻过雪堆，先用背包里的仙女棒";
      }else return;
    }else if(l.step==="walk"){
      num=1;el=$("pad");hint="按住摇杆往前推，走两步试试";
    }else if(l.step==="earn"){
      num=2;el=$("earn");hint="点「任务」赚报酬，点「拜年」每天领红包";
    }else if(l.step==="dig"){
      num=2;el=$("nyTouch");hint="点「翻雪堆」捡 2 元，别的物件也能这样玩";
      if(el.hidden||el.textContent!=="翻雪堆")shortcut="回到雪堆旁";
    }else if(l.step==="find"){
      num=3;hint=l.oldSnow?"去村街找卖鞭炮的老周":"捡到 2 元了！去村街找老周";
      shortcut="去找老周 ›";
    }else if(l.step==="talk"){
      num=3;el=$("nyGuide");hint="靠近摊主，点亮起的提示跟老周买炮";
      if(el.hidden||!["ny:go:stall","ny:go:enter"].includes(el.dataset.cmd)||
         (el.dataset.cmd==="ny:go:enter"&&currentDoor?.kind!=="stall")){
        l.step="find";return;
      }
    }else if(l.step==="shop"||l.step==="supply"){
      if(s.money>=prices[1]){l.step="find";return;}
      if(!quantity(1)){finishLesson(false);toast("先点「任务」赚零钱，再从菜单练习");return;}
      l.step="supply";num=4;el=$("bagBtn");hint="余额不够，点背包用已有的仙女棒";
    }else if(l.step==="light"&&s.sel===1&&quantity(1)){
      num=5;el=$("action");hint="点一下「点火」，等左手点亮仙女棒";
    }else return;
    root.hidden=false;
    $("game").classList.toggle("lessonTalk",l.step==="talk");
    goBtn.hidden=!shortcut;
    if(shortcut){
      if(goBtn.textContent!==shortcut)goBtn.textContent=shortcut;
      el=goBtn;
    }
    const label="初进村　"+num+" / 5";
    if($("coachTitle").textContent!==label)$("coachTitle").textContent=label;
    if($("coachHint").textContent!==hint)$("coachHint").textContent=hint;
    if(!field&&l.target!==el)el.scrollIntoView({block:"nearest"});
    l.target=el;
    const r=el.getBoundingClientRect(),ring=$("coachRing");
    ring.style.cssText="left:"+(r.left-4)+"px;top:"+(r.top-4)+"px;width:"+(r.width+8)+"px;height:"+(r.height+8)+"px;border-radius:"+(el.id==="pad"?"50%":"16px");
    box.style.top=Math.max(6,Math.min(innerHeight-box.offsetHeight-6,
      r.top>box.offsetHeight+30?r.top-box.offsetHeight-18:r.bottom+18))+"px";
    return true;
  }
  function unvisited(){
    return Object.keys(hosts).filter(h=>!visitsOf(h)).length;
  }
  function earningLink(){
    return make("ny:jobs","赚钱任务 · 固定报酬 ›","red")+
      make("visit","每日拜年 · "+(s.visits.some(n=>n<0)?"有红包待拆":unvisited()?"还有 "+unvisited()+" 家没拜":"已拜遍，明天再来")+" ›");
  }
  function fairLink(){
    return scene==="fair"?make("street","离开大集 · 回村街"):make("fair","赶大集 · 年货街");
  }
  function pauseMenu() {
    open(
      "村里菜单",
      make("club","新春礼遇 · 年味簿奖励","red")+socialRow()+
      make("ny:potSetup","小院飞锅挑战 · 自选组合","choice")+fairLink()+earningLink()+'<div class="quickMenu">'+
        make("ny:home",icon("book")+"年味手册")+
        make("stamps",icon("sky")+"年味簿 "+stampCount()+"/"+stampDefs.length)+
        make("bag",icon("bag")+"我的背包")+
        make("pauseSound",icon(s.sound?"sound":"mute")+(s.sound?"关闭声音":"打开声音"))+
      "</div>"+
      (world?make("lesson","重温新手引导","choice"):"")+
      make("preferences","操作与画面设置","choice")+
      make("close","继续玩","red"),
    );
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
    river: [0.5, 0.3],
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
      node.hidden = !q.visible || q.d > 15 || y < 150 || y > h - 218;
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
    scene = place==="fair"?"night":place;
    placed = "";
    floorItem = null;
    floorItems = []; burnQueue = []; burnActive = false; targetedId = null;
    if (world) { world.brake(); world.clearPlaced(); world.clearAim(); world.clearFlying(); }
    fx.stop();
    resetMove();
    if (world)
      Object.assign(world.pos, {
        x: 0,
        z: place==="fair"?world.fair.gateZ:place === "home" ? 5.8 : place === "street" ? -8
          : place === "river" ? -35.6 : -23.4,
        yaw: place==="fair"?Math.PI/2:0,
        pitch: place==="fair"?.12:place === "night" ? 0.26 : -0.042,
      });
    $("illustration").className = place === "night" ? "dark" : "";
    close();
  }
  let currentDoor = null,
    speechUntil = 0;
  // 第十轮：地上鞭炮队列（摆一排挨个点火）+ 商店上下文（鞭炮摊）
  let floorItems = [], floorSeq = 0, targetedId = null,
    burnQueue = [], burnActive = false, shopKind = "stall";
  function enterHouse(d) {
    if (!d || blocked) return;
    greetedThisVisit = false; currentHost = d.host || null;
    fx.play("", 0.22, 0.08, 300, 520);
    if (d.kind === "family0") return family(0);
    if (d.kind === "family1") return family(1);
    if (d.kind === "stall") return grid(true);
    if (d.kind === "cafe") return cafeSheet();
    if (d.kind === "own")
      return open(
        "自家屋里",
        note("灶台上温着饺子，炕头叠着新棉袄，窗花是昨晚刚贴的。") +
          make("bill", "看看今日收获") +
          make("ny:pantry","看看家里办的年货") +
          make("ny:bank","保管压岁钱") +
          make("visit", "出门拜年", "red") +
          make("close", "出门回小院", "mini"),
        3,
        "home",
      );
    const homes = {
      "王奶奶": ["in-wang", "「快进来，炕上暖和，抓把瓜子再走。」",
        "王奶奶坐在炕上织红毛衣，收音机里放着戏，炕桌上摆着橘子和瓜子。"],
      "二婶": ["in-er", "「哟，稀客！刚炸的丸子，趁热吃一个。」",
        "二婶端着一盘刚炸的丸子，缝纫机上还搭着红布，屋里全是香味。"],
      "赵叔": ["in-zhao", "「进来坐，电视正放相声呢。」",
        "赵叔在工作台边修自行车，工具挂了一墙，电视里正放相声。"],
      "刘奶奶": ["in-liu", "「雪天路滑，喝碗热水再去放炮。」",
        "刘奶奶坐在炕上倒热水，狸花猫蜷在她脚边打盹。"],
      "李叔": ["in-li", "「屋里坐，看看我新糊的灯笼。」",
        "李叔提着刚糊好的红灯笼，桌上摊着竹篾和红纸。"],
      "孙爷爷": ["in-sun", "「来得正好，陪我下盘棋再走。」",
        "孙爷爷坐在小桌边摆象棋，茶壶冒着热气，书架上全是旧书。"],
      "周婶": ["in-zhou", "「快进屋，橘子甜得很，拿两个揣兜里。」",
        "周婶掀开蒸笼，白胖的馒头冒着热气，旁边是一筐橘子。"],
    };
    const home = homes[d.host] || ["home", "「快进屋暖暖手。」", ""];
    hostSheet(d.host, home[1] + "</p><p>" + home[2]);
  }
  let pairs=null;
  function startPairs(){
    const cards=Array.from("春福喜财春福喜财");
    for(let i=cards.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    pairs={cards,found:[],up:[],moves:0};
    drawPairs("点两张牌，找出相同的字。");
  }
  function drawPairs(line){
    const {cards,found,up,moves}=pairs;
    open("局域网 · 新春翻翻乐",'<div class="crt">04 号机　'+found.length/2+'/4 对　已翻 '+moves+' 轮<div class="tiles">'+
      cards.map((ch,i)=>found.includes(i)?'<span>'+ch+'</span>':make("flip:"+i,up.includes(i)?ch:"？",up.includes(i)?"lit":"back")).join("")+
      '</div>'+line+'</div>'+make("pairs","重新洗牌","mini")+make("lobby","回网吧","mini"),3,"in-cafe");
  }
  function flipCard(i){
    const g=pairs;
    if(!g||!g.cards[i]||g.found.includes(i)||g.up.includes(i))return;
    if(g.up.length===2)g.up=[];
    g.up.push(i);
    if(g.up.length===1)return drawPairs("再翻一张，找它的另一半。");
    g.moves++;
    if(g.cards[g.up[0]]!==g.cards[i])return drawPairs("记住位置，点另一张继续。");
    g.found.push(...g.up);g.up=[];fx.play("",.25,.12,520,960);
    if(g.found.length<8)return drawPairs("配对成功！继续翻牌。");
    pairs=null;
    const reward=s.pairsDay!==s.day;
    if(reward){
      s.pairsDay=s.day;s.money=Math.round((s.money+2)*10)/10;s.earned=Math.round((s.earned+2)*10)/10;
      outing.record(2);save();refresh();
    }
    open("四对集齐！",note("用了 "+g.moves+" 轮。"+(reward?"老板送你 2 元压岁钱！":"今天已领过奖，明天再来。"))+
      make("ny:jobs","看看还有哪些任务","red")+make("pairs","再来一局")+make("lobby","回网吧"),3,"in-cafe");
  }
  let arcade=null;
  function nearCell(a,b,n){
    return Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1;
  }
  function moveCell(g,i){
    const b=g.board;
    if(g.light){
      for(let k=0;k<16;k++)if(k===i||nearCell(i,k,4))b[k]^=1;
    }else{
      const hole=b.indexOf(0);
      if(!nearCell(i,hole,3))return false;
      [b[i],b[hole]]=[0,b[i]];
    }
    return true;
  }
  function solved(g){
    return g.board.every((v,i)=>v===(g.light?1:(i+1)%9));
  }
  function startRetro(type){
    const light=type==="light";
    // 从完成状态反向走合法步，保证每局有解。
    do{
      arcade={light,type,moves:0,board:light?Array(16).fill(1):[1,2,3,4,5,6,7,8,0]};
      let last=-1;
      for(let step=0;step<(light?4:12);step++){
        const hole=arcade.board.indexOf(0);
        const options=arcade.board.map((_,i)=>i).filter(i=>i!==last&&(light||nearCell(i,hole,3)));
        const i=options[Math.floor(Math.random()*options.length)];
        moveCell(arcade,i);
        last=light?i:hole;
      }
    }while(solved(arcade));
    drawRetro();
  }
  function playRetro(i){
    if(!arcade||solved(arcade)||!Number.isInteger(i)||i<0||i>=arcade.board.length)return;
    if(moveCell(arcade,i)){arcade.moves++;drawRetro();}
  }
  function drawRetro(){
    const g=arcade, win=solved(g);
    const board=g.board.map((v,i)=>g.light
      ?make("cell:"+i,v?"●":"○",v?"on":"off")
      :v?make("cell:"+i,v,"num"):"<span></span>").join("");
    const tip=g.light?"点一下切换自己和上下左右的灯，全部点亮。":"点空格旁的数字，按 1 至 8 排好，右下留空。";
    open(g.light?"点灯阵":"数字华容道",
      '<div class="retro"><b>04 号机　单机游戏　'+g.moves+' 步</b>'+
      '<div class="monitor">'+(win?"恭喜过关！":tip)+'</div>'+
      '<div class="keys '+(g.light?"four":"")+'">'+board+'</div></div>'+
      make("retro:"+g.type,win?"再来一局":"换一局","mini")+make("lobby","回网吧","mini"),3,"in-cafe");
  }
  // 雪巷排雷：上下两端之间凿通一条路，可消耗灯油照出一格。
  let frost=null;
  function neighbors(g,i,cross=false){
    const cells=[];
    for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
      const u=i%g.n+x,v=Math.floor(i/g.n)+y;
      if((x||y)&&(!cross||!x||!y)&&u>=0&&v>=0&&u<g.n&&v<g.n)cells.push(v*g.n+u);
    }
    return cells;
  }
  function pathToHome(g,pass){
    const q=[0],prev=new Map([[0,-1]]);
    for(const i of q){
      if(i===g.end){
        const route=[];
        for(let k=i;k!==-1;k=prev.get(k))route.push(k);
        return route;
      }
      for(const k of neighbors(g,i,true))if(pass(k)&&!prev.has(k)){
        prev.set(k,i);q.push(k);
      }
    }
    return null;
  }
  function newFrost(level){
    const [n,total,oil]=[[6,6,3],[8,13,2],[9,19,1]][level];
    const g=frost={n,total,oil,level,end:n*n-1,flags:new Set(),seen:new Set(),mode:"dig",seconds:0};
    const pool=Array.from({length:g.end},(_,i)=>i).filter(i=>i&&i!==1&&i!==n);
    do{
      for(let i=pool.length-1;i;i--){
        const j=Math.floor(Math.random()*(i+1));
        [pool[i],pool[j]]=[pool[j],pool[i]];
      }
      g.mines=new Set(pool.slice(0,total));
    }while(!pathToHome(g,i=>!g.mines.has(i)));
    g.count=Array.from({length:n*n},(_,i)=>neighbors(g,i).filter(k=>g.mines.has(k)).length);
    g.seen.add(0);
    g.seen.add(g.end);
    drawFrost(g);
  }
  function frostStep(i,right=false){
    const g=frost;
    if(!g||g.result||!Number.isInteger(i)||i<0||i>g.end)return;
    const mode=right?"flag":g.mode;
    if(mode==="flag"&&!g.seen.has(i)){
      if(!g.flags.delete(i))g.flags.add(i);
    }else if(!g.flags.has(i)){
      const queue=[i];
      if(mode==="lamp"){
        if(!g.oil||g.seen.has(i))return;
        g.oil--;g.mode="dig";
        if(g.mines.has(i))g.flags.add(i);
      }else if(g.seen.has(i)){
        const around=neighbors(g,i);
        if(around.filter(k=>g.flags.has(k)).length!==g.count[i])return;
        queue.push(...around);
      }
      for(const k of queue){
        if(g.seen.has(k)||g.flags.has(k))continue;
        if(g.mines.has(k)){g.hit=k;g.result="踩雷了，换条路试试";break;}
        g.seen.add(k);
        if(!g.count[k])queue.push(...neighbors(g,k));
      }
      if(!g.result){
        g.route=pathToHome(g,k=>g.seen.has(k));
        if(g.route)g.result="赶上年夜饭了！用时 "+g.seconds+" 秒";
      }
    }
    if(!g.start)g.start=performance.now();
    drawFrost(g);
  }
  function drawFrost(g){
    const cells=g.count.map((v,i)=>{
      const open=g.seen.has(i),mine=g.result&&g.mines.has(i);
      const label=i===0?"起":i===g.end?"家":mine?"✹":open?v||"·":g.flags.has(i)?"⚑":"";
      const style=g.hit===i?"hit":g.route&&g.route.includes(i)?"route":mine?"bomb":open?"snow v"+v:g.flags.has(i)?"mark":"ice";
      return make("dig:"+i,label,style);
    }).join("");
    const tools=["dig","flag","lamp"].map((k,i)=>make("tool:"+k,["探路","插旗","照明 ×"+g.oil][i],g.mode===k?"down":"up")).join("");
    const help=g.mode==="lamp"?"点一格消耗灯油，安全开格或自动插旗。":g.mode==="flag"?"点可疑格插旗，再点取消。点探路继续。":"上下左右连通起点和家。数字是周围八格的雷数。";
    open("雪巷排雷",'<div class="frost"><div class="pcTitle">雪乡电脑室　/　04 号机 <time id="elapsed">'+g.seconds+' 秒</time></div>'+
      '<div class="strip">'+["初级","中级","高手"].map((t,i)=>make("frost:"+i,t,i===g.level?"down":"up")).join("")+'</div>'+
      '<div class="status">'+(g.result||help)+'</div><div class="drift" style="--n:'+g.n+'">'+cells+'</div>'+
      '<div class="strip">'+tools+'</div><footer>雷 '+g.total+'　旗 '+g.flags.size+make("frost:"+g.level,"重开")+make("lobby","桌面")+'</footer></div>',3,"in-cafe");
  }
  $("sheet").addEventListener("contextmenu",e=>{
    const b=e.target.closest('[data-cmd^="dig:"]');
    if(b){e.preventDefault();frostStep(+b.dataset.cmd.split(":")[1],true);}
  });
  function cafeSheet(line) {
    open(
      "黑网吧",
      note(line || "「开机不？一小时两块，包宿十块，天亮再走。」") +
        small("昏暗屋里大头显示器排排坐，烟雾缭绕 · 压岁钱还剩 " +
          fmt(s.money)) +
        '<div class="desk"><div class="pcTitle">雪乡电脑室　04 号机 · 免费游戏</div><div class="launch">'+
        make("frost:0","<i>⚑</i>雪巷排雷")+make("retro:light","<i>☼</i>点灯阵")+
        make("retro:slide","<i>▦</i>数字华容道")+make("pairs","<i>福</i>翻翻乐")+
        '</div><footer>▣　开始　 │　翻翻乐 · '+(s.pairsDay===s.day?"今日已领奖":"配齐四对得 2 元")+'</footer></div>'+
        make("cafe:1", "开 1 小时 · 2 元") +
        make("cafe:3", "开 3 小时 · 5 元") +
        make("cafe:all", "包宿 · 10 元（到天亮）", "red") +
        make("close", "先不玩了", "mini"),
      3,
      "in-cafe",
    );
  }
  function talkSheet() {
    if(outing&&outing.talk())return;
    const hello = world && !currentDoor && now >= speechUntil && world.greetNeighbor();
    if (hello) {
      $("speech").textContent = hello;
      $("speech").hidden = false;
      speechUntil = now + 3;
      return;
    }
    // 对话式：去哪、拜年、购物都从对话里选，底部不再堆栏
    const door = currentDoor;
    open(
      door ? door.name + "门口" : "想去哪儿？",
      note(door ? "「谁呀？进来坐坐吧。」" :
        scene === "river" ? "河冻得结实，能滑冰，鞭炮还能炸冰面。" :
        "村街尽头上坡就是河边，冻河上能滑冰。") +
        (door ? make("enter", "推门进屋", "red") : "") +
        make("ny:home","年味手册 · 一起过年") +
        fairLink()+make("stallGo", "去鞭炮摊挑炮") +
        make("bag", "翻翻背包") +
        make("home", "回自家院子") +
        make("street", "逛村街") +
        make("sky", "去村口放烟花") +
        make("cafeGo", "去黑网吧") +
        make("river", "去河边滑冰") +
        make("close", "先玩着", "mini"),
    );
  }
  function map() {
    open(
      "村里地图",
      fairLink()+earningLink()+
      make("home", "自家院子") +
        make("street", "老街 · 出门逛逛") +
        make("ny:home","年味手册 · 一起过年") +
        make("shop", "鞭炮摊") +
        make("sky", "村口放烟花") +
        make("bill", "今日收获") +
        small(
          world
            ? "拖动摇杆走路，滑动画面转身。电脑也可用 WASD 和方向键。"
            : "插画模式 · 点击地点切换场景",
        ),
    );
  }
  function visitOrder(h){
    return s.visits[hosts[h].fam]<0?-1:visitsOf(h);
  }
  function visitHint(h){
    const i=hosts[h].fam;
    if(i!=null&&s.visits[i]<0)return "有红包待拆";
    if(outing.angry(h))return "先去道歉";
    if(visitReward(h)<.5||s.kicked[h]===s.day)return "今天先去别家";
    const cd=greetCooldown(h);
    if(cd>0)return cd+" 秒后再拜";
    return (visitsOf(h)?"今天已拜 "+visitsOf(h)+" 次":"今天还没拜")+" · "+(i!=null&&!s.visits[i]?"至少 ":"预计 ")+fmt(visitReward(h));
  }
  function visits() {
    greetedThisVisit = false; currentHost = null;
    open(
      "每日拜年 · 已拜 "+(Object.keys(hosts).length-unvisited())+"/"+Object.keys(hosts).length+" 家",
      note("每天都能拜年！游戏里天亮后，所有人家重新发红包。")+
      small("压岁钱另算。先聊天涨好感，红包更大。同一天反复拜，红包会变小。") +
        Object.keys(hosts).sort((a,b)=>visitOrder(a)-visitOrder(b))
          .map((h) =>
            make("host:" + h,
              h + "家　♥" + favorOf(h) + small(visitHint(h))))
          .join("") +
        make("street", "逛逛村街", "mini") +
        make("bill", "回家吃饺子", "red"),
    );
  }
  function family(i,line) {
    const h=i?"姥姥姥爷":"爷爷奶奶";
    if(currentHost!==h){currentHost=h;greetedThisVisit=false;}
    if (s.visits[i] > 0)
      return hostSheet(i ? "姥姥姥爷" : "爷爷奶奶",
        i ? "「又来啦？橘子还多着呢。」" : "「又来啦？炕上暖和，再坐会儿。」");
    if (s.visits[i] < 0) return unwrap(i);
    open(
      i ? "姥姥姥爷家" : "爷爷奶奶家",
      note(line || (i ? "「快来吃橘子，甜得很！」" : "「哎哟，快进屋暖暖手！」")) +
        small("好感度 ♥ "+favorOf(h)+" · 红包至少 "+fmt(visitReward(h))) +
        chatButton(h) +
        ["祝您身体健康！", "福如东海，寿比南山！", "恭喜发财，红包拿来！"]
          .map((v, j) => make("greet:" + i + ":" + j, v))
          .join("") +
        make("close", "先出门逛逛", "mini"),
      i,
      "in-family" + i,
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
      "in-family" + i,
    );
  }
  function bill() {
    open(
      "今日收获",
      socialRow()+earningLink()+note("今日收入　＋" + fmt(s.earned)) +
        note("今日花销　−" + fmt(s.spent)) +
        note("闯祸扣款　−" + fmt(s.fine)) +
        (s.outing?.lastDamage?make("ny:receipt","查看最近一笔摊位赔偿","mini"):"")+
        note("燃放 " + s.fired + " 次　·　还剩 " + fmt(s.money)) +
        make("tomorrow", "吃饺子，过一天", "red") +
        make("close", "继续玩", "mini"),
    );
  }
  function grid(shop) {
    if(shop&&lesson?.step==="talk")lesson.step="shop";
    let list = "";
    names.forEach((n, i) => {
      if (shop || quantity(i))
        list += make(
          (shop ? "item:" : "pick:") + i,
          sprite(i) + n + (locked(i) ? small("集 "+milestones[i]+" 枚章") : small(shop ? prices[i] + " 元" : count(i))),
          !shop && i === s.sel ? "selected" : "tile",
        );
    });
    open(
      shop ? "鞭炮摊 · 老周" : "我的背包",
      small(
        shop ? "「十二样都有，慢慢挑！」压岁钱还剩 " + fmt(s.money)
          : "点选一件，直接拿在手里",
      ) +
        (!shop ? make("shop","去鞭炮摊买鞭炮","red")
          : s.money<prices[0] ? make("visit","去拜年领压岁钱","red") : "")+
        (list ? '<div class="grid">' + list + "</div>" : note("背包空了，去鞭炮摊看看吧。")) +
        (!shop?make("ny:basket","年货篮","mini"):"")+make("ny:goods","零食和玩具","mini")+
        (shop
          ? make("bag", "打开背包", "mini") +
            make("close", "离开摊子", "mini")
          : "") +
        (replay && !shop ? make("replay", "回看上次祝福", "mini") : ""),
      shop ? 2 : undefined,
      shop ? "shop" : undefined,
    );
  }
  function item(i, buy) {
    const rest = s.money - prices[i],
      needNight =
        [2, 4, 5, 7, 8, 10, 11].indexOf(i) >= 0;
    let action = locked(i)
      ? make("unlock:" + i, "查看盖章奖励", "red")
      : buy
      ? rest < 0
        ? make("visit", "还差 " + fmt(-rest)+"，去拜年", "red")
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
            (buy && rest >= 0 ? " · 买后剩 " + fmt(rest) : ""),
        ) +
        action +
        make(buy ? shopKind : "bag", "返回", "mini"),
      buy ? 2 : undefined,
      buy ? "shop" : undefined,
    );
  }
  function equip(i) {
    if (locked(i)) return unlockSheet(i);
    if (!quantity(i)) return grid(false);
    placed = "";
    s.sel = i;tossMode=false;equipAt=now;
    if(i===1&&lesson&&["shop","supply"].includes(lesson.step))lesson.step="light";
    gun = false;
    save();
    if (
      scene !== "night" && scene !== "river" &&
      (i === 11)
    )
      go("night");
    else close();
    if (i === 9) prepare();
    else if (i === 11) write();
  }
  function use(i, batch=false) {
    if (locked(i) || !quantity(i)) return false;
    if (i === 0 || i === 9) {
      let k = i === 0 ? "left" : "rounds";
      if (!s[k]) {
        s.bag[i]--;
        s[k] = i === 0 ? 3 : tubeCapacity;
      }
      s[k]--;
    } else s.bag[i]--;
    s.fired++;
    if(batch)return true;
    queueInvite(large(i)?"support":"draft");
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
        make("wish", "燃放一盒", "red")+
        (s.clockT%600<410?make("countWish","预约零点燃放一盒","mini"):""),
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
  if(document.fonts)document.fonts.load("64px FairBrush").catch(()=>{});
  const wrappers = new Image();
  wrappers.src = "assets/items.webp";
  const hands = $("hands"),
    pen = hands.getContext("2d");
  let litAt = 0,
    charge = null,
    chargeDoneAt = -9,
    lastPower = 0.35,
    motion = null,
    floorItem = null,
    reach = null;
  const large = i => [8,10,11].includes(i);
  const dual = i => i===1||i===9;
  let tossMode=false;
  let gear = null;
  const throwable = i => (i>=2&&i<=7)||(dual(i)&&tossMode);
  const handThrow = (i) => i === 0 || throwable(i);
  $("setDown").onclick = () => {
    if ((blocked && !burning) ||
      !(dual(s.sel)||throwable(s.sel) || (large(s.sel) && s.sel !== 11)) ||
      !quantity(s.sel)) return;
    if(dual(s.sel)){
      if(motion||charge||sparkler)return;
      tossMode=!tossMode;gun=false;resetMove();refresh();
      if(!tossMode&&s.sel===9)prepare();
      else if(tossMode)toast(s.sel===9?"松手扔出整筒，落地连发剩余弹药":"松手扔出，落地继续呲花");
      return;
    }
    beginMotion(s.sel, null, true); // 摆地上不点火，可摆一排
  };
  $("igniteBtn").onclick = () => igniteTarget();
  // 世界锚点：放下的/投掷落地的鞭炮钉在世界坐标，放在哪里就在哪里
  function forwardVec() {
    return world
      ? [-Math.sin(world.pos.yaw), -Math.cos(world.pos.yaw)]
      : [0, -1];
  }
  function landing(x,z){
    const r=world.river;
    const fair=world.fair;
    if(fair.inside(world.pos.x,world.pos.z)||x<fair.gateX&&Math.abs(z-fair.gateZ)<2){
      x=clip(x,fair.point(0,-4.25).x,5.25);
      const side=x< -16?8.45:x< -9?5.75:x<fair.gateX-.5?3.83:x<fair.gateX+.55?1.6:4.35;
      z=clip(z,fair.gateZ-side,fair.gateZ+side);
    }
    else if(world.pos.z<=r.south){
      z=clip(z,r.north+.25,r.south);
      x=clip(x,z<=-52.2?r.west+.25:-6,r.east-.25);
    }else{
      x=clip(x,-6,14.8);z=clip(z,-51.8,6.6);
    }
    return {x,y:world.groundY(x,z),z};
  }
  function anchorAhead(dist) {
    if (!world) return null;
    const f = forwardVec();
    return landing(world.pos.x+f[0]*dist,world.pos.z+f[1]*dist);
  }
  // 抛物线参数：蓄力力度决定落点距离（2–10 米，与距离预估一致）
  const GRAV = 9.8;
  function flightParams(power) {
    if (!world) return null;
    const eye = world.eye();
    const f = forwardVec();
    const range = 2 + power * 8;
    const land=landing(eye.x+f[0]*range,eye.z+f[1]*range);
    // Stop an aimed throw at the first counter instead of landing behind the vendor.
    const fair=world.fair;
    if(fair.crowd?.visible&&fair.inside(eye.x,eye.z)){
      const hit=world.shotHit(.5,.5);
      if(hit.kind==="stall"){
        const point=world.rayPoint(.5,.5,hit.distance);
        const d=Math.hypot(point[0]-eye.x,point[2]-eye.z);
        if(d<=range){
          land.x=point[0];land.z=point[2];land.target=fair.stalls[hit.index].name;
          land.y=[5,8].includes(hit.index)?.38:1.04;
        }
      }
    }
    const from = [eye.x + f[0] * 0.35, eye.y - 0.22, eye.z + f[1] * 0.35];
    const dist = Math.hypot(land.x - from[0], land.z - from[2]);
    const T = 0.8 + power * 0.5;
    const vh = dist / T;
    const vel = [
      ((land.x - from[0]) / (dist || 1)) * vh,
      (land.y + 0.5 * GRAV * T * T - from[1]) / T,
      ((land.z - from[2]) / (dist || 1)) * vh,
    ];
    return { from, vel, T, land, range:Math.hypot(land.x-eye.x,land.z-eye.z) };
  }
  function anchorForStation() {
    if (!world) return null;
    if (placed) {
      const sp = world.spot(placed);
      if (sp)
        return {
          x: sp[0],
          y: placed === "brick" || placed === "stand" ? .676 : 0,
          z: sp[2],
        };
    }
    return world.placementTop() || anchorAhead(2.3);
  }
  function dropAt(i, anchor) {
    if (anchor && world) {
      world.placeItem(i, anchor.x, anchor.y, anchor.z);
      floorItem = { anchor: anchor, i: i };
    }
  }
  function placeFloor(i, anchor) {
    if (anchor && floorItems.some(o=>Math.hypot(o.anchor.x-anchor.x,o.anchor.y-anchor.y,o.anchor.z-anchor.z)<.32)){
      toast("这里已经摆了一盒，换个位置吧");
      refresh();
      return null;
    }
    if (!anchor || !use(i)) return null; // 摆下即扣库存，点火不再扣
    const obj = { id: "f" + (++floorSeq), i: i, anchor: anchor,
      state: "placed", fuseAt: 0 };
    floorItems.push(obj);
    if (world) world.placeItem(i, anchor.x, anchor.y, anchor.z, obj.id);
    toast(anchor.surface==="wood"?"当心柴垛起火！闯祸会扣最多 10 元压岁钱":(anchor.surface ? "已摆在"+labels[anchor.surface]+"上" : "摆好了")+" · 对准鞭炮点火");
    refresh();
    return obj;
  }
  function igniteTarget() {
    const obj = floorItems.find((o) => o.id === targetedId &&
      o.state === "placed");
    if (!obj) return false;
    obj.state = "lit";
    obj.fuseAt = now + 0.9; // 每根引线各自计时
    if (world) world.setPlacedLit(obj.id, true);
    fx.cue("fuse",.31);
    toast(names[obj.i] + "引线点着了，快退开！");
    refresh();
    return true;
  }
  function burnFloor(obj) {
    if (burnActive||blocked) { obj.state="queued";burnQueue.push(obj);return; }
    burnActive = true;
    obj.state = "burning";
    floorItem = obj;
    burn(obj.i, null, true, obj); // 已扣库存，free 燃放
  }
  function beginMotion(i, points, putDown = false, power) {
    if ((blocked && !burning) || !quantity(i)) return;
    const fixed = putDown || !!placed || large(i);
    blocked = true;
    // A hand throw starts in the world. Closing a sheet here resets WASD and the stick.
    if (!fixed && handThrow(i) && $("veil").hidden) refresh();
    else close();
    motion = {
      i,
      points,
      fixed,
      start: now,
      stage: fixed ? "lower" : i === 0 ? "throw" : "light",
      power: power == null ? 0.35 : power,
    };
    if (fixed) {
      motion.anchor = anchorForStation();
      motion.target = motion.anchor
        ? world.projectPoint(motion.anchor.x, motion.anchor.y + 0.35, motion.anchor.z)
        : placed
          ? locate(placed)
          : null;
      if (!motion.target || !motion.target.visible)
        motion.target = { x: 0.5, y: 0.72 };
    }
  }
  function strike(power) {
    if (motion && motion.stage === "ready") {
      motion.stage = "cast";
      motion.power = power == null ? 0.35 : power;
      motion.flight = motion.flight||flightParams(motion.power);
      motion.start = now;
      if (world) world.clearAim();
      $("action").hidden = true;
      $("fuse").hidden = true;
      return;
    }
    if (!motion || motion.stage !== "wait") return;
    motion.stage = "light";
    motion.start = now;
    $("action").hidden = true;
    fx.cue("fuse",.31);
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
    const sway=options.steady?0:pace;
    const bob=options.steady?0:Math.sin(now*2.5)*2+Math.sin(stride)*5*sway+lagY;
    const side=options.steady?0:Math.sin(stride*.5)*6*sway+lagX;
    const lower=world?Math.max(0,-world.pos.pitch-.18)*33:0;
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
            ? k((t - 0.36) * 8)
            : m && m.stage === "cast"
              ? k((t - 0.17) * 6)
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
    function drawLeftIncense() {
      if (gun) return;
      const lx=W*.204+(side*.64)*U,
        ly=H*.729+(bob*.68+lower)*U;
      glove(lx, ly, true, () =>
        line(0, 0, -52, -47, 4, "#ffd895"),
      );
      const ex = lx + 40 * U,
        ey = ly - 101 * U,
        r = 13 * U,
        g = c.createRadialGradient(ex, ey, 1, ex, ey, r * 2);
      g.addColorStop(0, "#ffdf6bcc");
      g.addColorStop(1, "#ff691000");
      oval(ex, ey, r * 2, r * 2, g);
      oval(ex, ey, 3.2 * U, 3.2 * U, "#ffb03a");
      for (let j = 0; j < 4; j++)
        line(ex, ey - j * 7 * U, ex + Math.sin(now * 3 + j * 2) * 6 * U,
          ey - (j + 1) * 8 * U, 1.4, "#ffffff55");
    }
    if (floorItem && !motion && !quantity(i)) {
      drawLeftIncense();
      return;
    }
    if (!m && blocked && !sparkler) {
      drawLeftIncense();
      return;
    }
    if (!m && !gun && !sparkler && !quantity(i)) {
      drawLeftIncense(); // 库存 0：右手不出现，手上为空
      return;
    }
    if (i!==0 && !sparkler && !(m && m.stage === "light")) drawLeftIncense();
    let x = W * .67 + side*U,
      y = H * .745 + (bob+lower+(!m?110*(1-k((now-equipAt)/.38)):0))*U,
      scale = 1;
    if (gun) {
      x = W * (0.64 + 0.16 * aim.x);
      y = H * 0.69 + 69 * U + Math.max(0, nextShot - now) * 52;
    }
    if (sparkler) {
      const blend = k((now - litAt) * 3);
      x +=
        ((reach ? reach[0] * W : W * 0.51 + Math.sin(now * 1.7) * 8 * U) +
          42 * U -
          x) *
        blend;
      y +=
        ((reach ? reach[1] * H : H * 0.49 + Math.cos(now * 2.1) * 5 * U) +
          134 * U -
          y) *
        blend;
      const f=clip((now-litAt)/5,0,1);
      if(gear)gear.burn(f);
      fx.finger([(x-(42-21*f)*U)/W,(y-(134-78*f)*U)/H]);
    }
    if (m && m.fixed) {
      if (m.anchor && world) {
        const pr = world.projectPoint(m.anchor.x, m.anchor.y + 0.35, m.anchor.z);
        m.target = {
          x: clip(pr.x, 0.06, 0.94),
          y: clip(pr.y, 0.12, 0.9),
          visible: pr.visible,
        };
      }
      const p = m.stage === "lower" ? k(t / 0.55) : 1;
      x += (m.target.x * W - x) * p;
      y += (m.target.y * H - y) * p;
      scale = 1 - 0.34 * p;
      if (m.stage === "lower" || !m.anchor) {
        oval(x, y + 12 * U, 36 * U * p, 6 * U * p, "#24152166");
        device(x, y, scale);
      }
      // wait/light 阶段鞭炮已是世界锚定的 3D 模型，不再屏幕绘制
      if (m.stage === "lower") {
        glove(x + k((t - 0.55) * 4) * W, y, false, () => {});
        if (t > 0.8) {
          if (placed || i===11 || !world) { // 文字烟花保留手写数据，现场划火柴
            m.stage = "wait";
            dropAt(i, m.anchor);
            $("action").hidden = false;
            $("action").textContent = "划火柴";
          } else { // 第十轮：摆地上不点火，自由视角挨个点
            const anchor = m.anchor;
            motion = null;
            blocked = burnActive;
            placeFloor(i, anchor);
          }
        }
      }
    } else if (m && m.stage === "throw") {
      if (!m.flight) m.flight = flightParams(m.power || 0.35);
      let p = k((t - 0.15) / 0.21),
        q = clip((t - 0.36) / (m.flight ? m.flight.T : 0.44), 0, 1);
      if (t >= 0.36 && !m.flying && m.flight && world) {
        m.flying = true;
        world.flyItem(0, m.flight.from, m.flight.vel, GRAV, m.flight.T);
      }
      x += U * (35 * Math.sin(k(t / 0.36) * Math.PI) - 53 * p);
      y += U * (40 * Math.sin(k(t / 0.36) * Math.PI) - 114 * p);
      glove(x + q * W, y + q * H * 0.36, false, () => {
        if (!q) device(0, 0, 1);
      });
      if (q === 1) {
        lastPower = m.power || 0.35;
        const land0 = m.flight ? m.flight.land
          : anchorAhead(2 + lastPower * 8);
        dropAt(0, land0);
        $("charge").dataset.dropped =
          land0.x.toFixed(2) + "," + land0.z.toFixed(2);
        motion = null;
        blocked = false;
        burn(0);
      }
      return;
    } else {
      const flightT = m && m.flight ? m.flight.T : 0.55;
      let thrown = m && m.stage === "cast" ? k((t - 0.17) / flightT) : 0;
      if (m && m.stage === "cast") {
        x -= U * 43 * k(t / 0.17);
        y -= U * 88 * k(t / 0.17);
        if (t >= 0.17 && !m.flying && m.flight && world) {
          m.flying = true;
          world.flyItem(i, m.flight.from, m.flight.vel, GRAV, m.flight.T);
        }
        if (thrown === 1) {
          lastPower = m.power || 0.35;
          const land = m.flight ? m.flight.land
            : anchorAhead(2 + lastPower * 8);
          dropAt(i, land);
          $("charge").dataset.dropped =
            land.x.toFixed(2) + "," + land.z.toFixed(2);
          motion = null;
          blocked = false;
          burn(i);
          return;
        }
      }
      glove(x + thrown * W, y, false, () => {
        if (!thrown && (m || sparkler || gun || quantity(i))) device(0, 0, 1);
      });
      // 飞行中的鞭炮是世界坐标 3D 模型沿抛物线飞，不再屏幕绘制
    }
    if (m && m.stage === "ready") {
      const [a,b] = gear?.tip || [x-28*U,y-83*U];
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
      if (t > 4.2) {
        const p = charge ? chargePower() : 0.35;
        charge = null;
        showCharge();
        strike(p);
      }
      return;
    }
    if (!m || m.stage !== "light") return;
    const [a,b] = gear?.tip || [x-(i===1?42:28)*U*scale,y-(i===1?134:83)*U*scale];
    const p = k(t / 0.67) - k((t - 0.86) / 0.43);
    const tx = -60 * U + (a + 60 * U) * p,
      ty = b + (1 - p) * 145 * U;
    glove(tx - 40 * U, ty + 101 * U, true, () =>
      line(0, 0, 40, -101, 4, "#ffd895"),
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
    if (t > (m.pressHeld ? 0.71 : 1.27) && !m.fixed && throwable(i)) {
      m.stage = "ready";
      m.start = now;
      $("action").hidden = false;
      $("action").textContent = "松手投掷";
      if (m.pendingPower != null) {
        const p = m.pendingPower;
        m.pendingPower = null;
        strike(p);
      }
      return;
    }
    if (t > (m.fixed || i === 1 || i === 9 ? 1.31 : 1.61)) {
      motion = null;
      blocked = false;
      if (i === 9) {
        gun = true;
        setAim(0.5, 0.5);
        refresh();
      } else {
        if (m.fixed && !floorItem) floorItem = m.target;
        burn(i, m.points);
      }
    }
  }
  function anchorIceCheck(i) {
    if (!world || i === 1 || !floorItem || !floorItem.anchor) return false;
    if (world.crackIce(floorItem.anchor.x, floorItem.anchor.z)) {
      awardStamp(13);
      toast("冰面炸裂啦，听个脆响！");
      return true;
    }
    return false;
  }
  function burn(i, points, free = false, floorObj = null) {
    const tube=i===9&&floorItem?.anchor?(s.rounds||tubeCapacity):0;
    if (blocked || (!free && !use(i))) return;
    if(tube){s.rounds=0;save();}
    let origin = placed ? locate(placed) : null,
      station = placed || (floorObj && floorObj.anchor.surface) || "";
    placed = "";
    litAt = now;
    sparkler = i === 1 && !station && !floorItem?.anchor;
    $("handItem").hidden = sparkler;
    if (station === "snow") bounce = i === 6 ? 5 : 1;
    if (station && origin) {
      origin.y += station === "snow" ? 0.035 : 0.023;
    }
    if (!origin || !origin.visible)
      origin = { x: i === 0 ? 0.47 : 0.5, y: i === 1 ? 0.62 : 0.7 };
    if (!station && [0, 2, 3, 4].indexOf(i) >= 0)
      origin.y = clip(origin.y - lastPower * 0.14, 0.2, 0.85);
    if (scene === "home") awardStamp(0);
    if (station === "snow") awardStamp(1);
    if (scene === "night") awardStamp(2);
    if (station === "brick" || station === "stand") awardStamp(3);
    if (i === 11) awardStamp(7);
    if (sparkler) awardStamp(11);
    if(sparkler&&lesson?.step==="light")finishLesson(true);
    if (sparkler) {
      let side = Math.min(innerWidth * 0.46, innerHeight * 0.35);
      origin = {
        x: 1 - (side * 0.84) / innerWidth,
        y: 1 - (side * 0.84) / innerHeight,
      };
    }
    blocked = true;
    burning = true; // 响的时候人可以走动，炮钉在原地不动
    const thrown = !station && !floorObj && handThrow(i) && $("veil").hidden;
    if (thrown) refresh();
    else close();
    if (anchorIceCheck(i)) {}
    if (i === 11) {
      replay = points;
      if (world) {
        world.pos.pitch = 0.44;
        world.pos.yaw = 0;
      }
    }
    if (floorItem && floorItem.anchor && world) {
      // 爆炸以鞭炮的世界坐标为准
      const pr = world.projectPoint(
        floorItem.anchor.x,
        floorItem.anchor.y + 0.35,
        floorItem.anchor.z,
      );
      origin = { x: clip(pr.x, 0.03, 0.97), y: clip(pr.y, 0.05, 0.95) };
    } else if (floorItem)
      origin = {
        x: floorItem.x,
        y:
          floorItem.y -
          (45 * Math.min(innerWidth / 390, innerHeight / 720)) / innerHeight,
      };
    // 特效世界锚点：鞭炮所在世界位置，转视角时特效留在原地
    let anchor = null;
    if (world && !sparkler) {
      if (floorItem && floorItem.anchor)
        anchor = [floorItem.anchor.x, floorItem.anchor.y + 0.3,
          floorItem.anchor.z];
      else if (station && world.spot(station)) {
        const sp = world.spot(station);
        anchor = [sp[0], sp[1] - 1.2, sp[2]];
      } else {
        const a = anchorAhead(2.3);
        if (a) anchor = [a.x, 0.3, a.z];
      }
    }
    if (world && world.react && i !== 1 && !free) {
      const npc = world.react(anchor?{x:anchor[0],z:anchor[2]}:null);
      if (npc) {
        $("speech").textContent = npc.name + "：「" + npc.line + "」";
        $("speech").hidden = false;
        speechUntil = now + 2.6;
      }
    }
    if(!free||floorObj){
      outing.fire(i,anchor,station);
      if(i!==1&&world&&anchor){
        const pile=world.woodAt(anchor);
        if(pile)startIncident(pile,origin);
      }
    }
    fx.fire(
      i,
      origin.x,
      origin.y,
      points,
      () => {
        if (floorObj) {
          floorItems = floorItems.filter((o) => o !== floorObj);
          if (world) world.clearPlaced(floorObj.id);
          burnActive = false;
        }
        blocked = burnActive||!!warning;
        burning = burnActive;
        if (floorItem === floorObj || !floorObj) floorItem = null;
        if (!floorObj && world) world.clearPlaced("legacy");
        reach = null;
        sparkler = false;
        $("handItem").hidden = false;
        if (!thrown) resetMove();
        refresh();
        if(warning)return;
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
      anchor,
      world ? world.pos.yaw : 0, tube,
    );
  }
  function prepare() {
    let i = s.sel;
    if (locked(i)) return unlockSheet(i);
    if (!quantity(i)) return grid(false);
    if (
      (scene === "street" && large(i)) ||
      (scene === "home" && large(i))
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
    if (world) return world.hit(aim.x, aim.y);
    if (scene !== "home") return "";
    if (aim.x > 0.79 && aim.y > 0.39 && aim.y < 0.59) return "wood";
    if (Math.hypot(aim.x - 0.45, aim.y - 0.44) < 0.09) return "snow";
    return "";
  }
  function startIncident(pile,origin){
    if(warning||outing.rescuing())return;
    fireFine=Math.min(10,s.money);
    s.money-=fireFine;s.fine+=fireFine;
    s.wood=true;s.lastPile=pile.id;
    outing.trouble("扫雪的刘奶奶");
    if(gun)awardStamp(9);
    gun=false;blocked=true;burning=false;resetMove();
    warning=now+10;
    outing.rescue(pile);
    fx.accident(origin.x,origin.y,world?[pile.x,pile.y+pile.h*.64,pile.z]:null);
    toast("刘奶奶：柴垛着火了！快退开，喊大人！");
    save();refresh();
  }
  function shoot() {
    if (!gun || blocked || !$("veil").hidden || now < nextShot) return;
    if (!use(9)) {
      gun = false;
      refresh();
      return;
    }
    const impact=world?.shotHit(aim.x,aim.y);
    const response=outing.shot(impact?.kind==="person"?impact.index:-1);
    if(response){
      $("speech").textContent=response;$("speech").hidden=false;speechUntil=now+2.6;
    }
    nextShot = now + 0.25;
    awardStamp(8);
    const target = impact?impact.kind:hit();

    if (world && world.rayPoint) {
      const [mx,my]=gear?.muzzle || [.72,.69];
      fx.shot(aim.x, aim.y, world.rayPoint(mx,my,Math.min(1.3,impact.distance*.65)),
        world.rayPoint(aim.x, aim.y, impact.distance));
    } else fx.shot(aim.x, aim.y);
    if(target==="wood")startIncident(world?world.woodpiles[impact.index]:{id:0},aim);
    else if (target === "snow") {bounce=1;outing.snow();}
    if (!quantity(9)) {
      gun = false;
      holding = false;
      if (!blocked) toast("放完啦");
    }
    refresh();
  }
  function nextDay() {
    s.day++;
    midnightWish=null;outing.dawn();
    s.visits = [0, 0];
    s.visitCount = {}; s.chatCount = {}; s.kicked = {};
    s.favorGainToday = {}; s.greetedAt = {}; s.warned = {};
    for (const h in s.favor) s.favor[h] = Math.max(0, s.favor[h] - 10);
    s.cafeHours=0;
    s.wood = false;
    s.earned = s.spent = s.fine = s.fired = 0;
    greetedThisVisit = false;
    save();
  }
  function advanceClock(sec) {
    s.clockT += sec; s.clockAbs += sec;
    const st = dayNightState(s.clockT);
    if (world) world.setNight(st.nightFactor);
    // 半夜妈妈喊吃饺子（每夜一次，不强制）
    if (st.phase === "night" && st.t >= 465 && midnightCycle !== st.cycle) {
      midnightCycle = st.cycle;
      toast("妈妈喊：半夜啦，回家吃饺子！（不吃也行）");
      const sp = $("speech");
      sp.textContent = "妈妈：半夜啦，回家吃饺子！";
      sp.hidden = false; speechUntil = now + 5;
    }
    // 天亮自动过一天（红包冷却/好感上限随之刷新）
    if (st.cycle > dawnCycle) {
      dawnCycle = st.cycle;
      if (started) { nextDay(); refresh(); toast(day() + "天亮啦，点「拜年」再领红包！"); }
    }
  }
  function cmd(key) {
    if (outing&&outing.inPot()&&key!=="sound")return;
    if (key === "sound") {
      s.sound = !s.sound;
      fx.sound(s.sound);
      save();
      $("sound").innerHTML = icon(s.sound ? "sound" : "mute");
      return;
    }
    let [name, arg, extra] = key.split(":"),
      _i = +arg;
    // 燃放中（blocked 但 burning）仍可开背包换下一盒，手上立即替换
    if (!started || (blocked && !(burning &&
        ["bag", "pick", "use", "close", "shop", "stall", "item"].includes(name)))) return;
    let i = _i;
    if (gun) {
      gun = false;holding=false;gunTouch=gunButton=null;
      refresh();
    }
    if(name==="lesson")return startLesson();
    if (name==="ny"){
      if(arg==="potSetup"&&scene!=="home"&&!motion&&!charge&&!outing.hideHands())go("home");
      if(motion||charge)return;
      if(lesson?.step==="earn"&&key==="ny:spot:6")lesson.step="dig";
      return outing.handle(arg,extra);
    }
    if (name==="countWish" && targets && targets.length && quantity(11) && !locked(11)){
      if(s.clockT%600>=410)return toast("已经到零点附近了，明晚再约吧");
      const wish=targets;
      placed="";floorItem=null;
      close();
      outing.handle("eve");
      midnightWish=wish;
      toast("已约好零点烟花 · 燃放时扣一盒");
      return;
    }
    if (name === "close") {
      placed = "";
      close();
      return;
    }
    if (name === "talk") return talkSheet();
    if (
      name === "home" ||
      name === "street" ||
      name === "sky" ||
      name === "square" ||
      name === "river"
    )
      return go(name === "sky" || name === "square" ? "night" : name);
    if (name === "host") {
      if (currentHost !== arg) { greetedThisVisit = false; currentHost = arg; }
      const fam = hosts[arg] && hosts[arg].fam;
      if (fam != null && s.visits[fam] <= 0) return family(fam);
      return hostSheet(arg);
    }
    if (name === "chatHost") {
      if(!hosts[arg])return;
      if(currentHost!==arg){currentHost=arg;greetedThisVisit=false;}
      const n = s.chatCount[arg] || 0;
      const gained = s.favorGainToday[arg] || 0;
      const gain = Math.min(100-favorOf(arg),favorGain(n, gained));
      s.chatCount[arg] = n + 1;
      s.favorGainToday[arg] = gained + gain;
      s.favor[arg] = Math.min(100, favorOf(arg) + gain);
      save();
      const lines = chatLines[arg] || ["「小时候啊……」"];
      const message=lines[n%lines.length]+"</p><p>"+(gain>0
        ?"好感度 ♥+"+gain+"（现在 "+favorOf(arg)+"）"
        :favorOf(arg)>=100?"好感度已满 ♥100":"今天已增加 18 点好感，明天再聊吧");
      const fam=hosts[arg].fam;
      if(fam!=null&&s.visits[fam]<=0)return family(fam,message);
      return hostSheet(arg,message);
    }
    if ((name==="greetHost"||name==="greetForce")&&outing.angry(arg))return hostSheet(arg,"先到街上当面道个歉吧，别再吓人了。");
    if ((name === "greetHost" || name === "greetForce") && greetCooldown(arg) !== 0)
      return hostSheet(arg, "「红包已经给过啦，过会儿再来。」");
    if (name === "greetHost" && favorOf(arg) < 30 && !s.warned[arg]) {
      s.warned[arg] = true; save();
      return open(
        arg + "家",
        note("好感度还低（♥" + favorOf(arg) + "），现在要红包金额少（约 " +
          fmt(visitReward(arg))+"）。先聊聊天涨好感，红包会更大。") +
          make("chatHost:" + arg, "先聊天涨好感", "red") +
          make("greetForce:" + arg, "就要现在要") +
          make("close", "出门", "mini"),
        3, hosts[arg].bg,
      );
    }
    if (name === "greetHost" || name === "greetForce") {
      greetedThisVisit = true;
      s.greetedAt[arg] = s.clockAbs;
      const amount = visitReward(arg);
      const count = visitsOf(arg);
      s.visitCount[arg] = count + 1;
      if (amount < 0.5) { // 拜太多次：赶人
        s.kicked[arg] = s.day;
        s.favor[arg] = Math.max(0, favorOf(arg) - 25);
        save();
        return open(
          "被赶出来啦",
          note("「你这孩子，今天都来几趟了！红包早发完啦，快去别家吧！」") +
            small(arg + "好感度 -25 · 明天再来，先聊天再拜年") +
            make("visit", "去别家串门", "red") +
            make("close", "出门", "mini"),
          3, hosts[arg].bg,
        );
      }
      s.money = Math.round((s.money + amount) * 10) / 10;
      outing.record(amount);
      s.earned = Math.round((s.earned + amount) * 10) / 10;
      save(); refresh();
      fx.cue("coin",.18);fx.cue("coin",.14,.2,.085,1.24);
      const mood = count === 0 ? "「好孩子，快上炕暖暖手！」"
        : count <= 2 ? "「又来拜年啦？嘴真甜。」"
        : count <= 4 ? "「……你咋又来了，橘子在桌上自己拿。」"
        : "「哎哟，我这红包都快见底了。」";
      return hostSheet(arg, mood + "</p><p>收到压岁钱 " + fmt(amount)+"（第 " + (count + 1) + " 次，越拜越少）");
    }
    if(name==="fair"){
      if(!world)return outing.handle("goods");
      if(motion||charge)return;
      go("fair");return toast("穿过牌楼，走近摊位就能买年货");
    }
    if (name === "stallGo") {
      go("street");
      if (world) Object.assign(world.pos, { x: 0.2, z: -19.3, yaw: -Math.PI / 2, pitch: -0.08 });
      return toast("鞭炮摊在东边，老周守着摊子");
    }
    if(name==="frost"&&[0,1,2].includes(i))return newFrost(i);
    if(name==="dig")return frostStep(i);
    if(name==="tool"&&frost&&!frost.result&&["dig","flag","lamp"].includes(arg)){
      frost.mode=arg==="lamp"&&!frost.oil?"dig":arg;
      return drawFrost(frost);
    }
    if(name==="retro")return startRetro(arg);
    if(name==="cell")return playRetro(i);
    if(name==="pairs")return startPairs();
    if(name==="flip")return flipCard(i);
    if(name==="lobby"){frost=null;arcade=null;pairs=null;return cafeSheet();}
    if (name === "cafeGo") {
      go("street");
      if (world) Object.assign(world.pos, { x: 2, z: -26, yaw: -Math.PI / 2, pitch: .18 });
      return toast("挂着电脑维修牌的木门，推门进去");
    }
    if (name === "cafe") {
      const price = arg === "all" ? 10 : arg === "3" ? 5 : 2;
      if (s.money < price)
        return cafeSheet("「钱不够啊，先去拜年攒压岁钱吧。」");
      s.money = Math.round((s.money - price) * 10) / 10;
      s.spent += price; s.cafeSpent += price;
      s.cafeHours=(s.cafeHours||0)+(arg==="3"?3:arg==="all"?8:1);
      if (arg === "all") {
        // 包宿到天亮：过一天，时钟拨到清晨
        nextDay();
        s.clockT = Math.floor(s.clockT / 600) * 600 + 30;
        dawnCycle = Math.floor(s.clockT / 600);
        save(); refresh();
        return cafeSheet("「包宿啦！打了一宿游戏，天亮了，眼睛都花了。」</p><p>" +
          day() + "清晨 · 扣了 " + price + " 元，今天又能拜年领红包了！");
      }
      advanceClock(arg === "3" ? 150 : 50);
      if(s.cafeHours>=3){
        save();refresh();
        return open("门外有人喊你",note((s.outing.friend?"小虎：快，你妈来了！":"妈妈：找了你一下午！")+" 今天已玩 "+s.cafeHours+" 小时，这次扣了 "+price+" 元。")+
          make("ny:bank","跟妈妈商量保管压岁钱","red")+make("close","出门回村"),3,"in-cafe");
      }
      save(); refresh();
      return cafeSheet("「开机！」大头显示器嗡嗡响，玩了 " + arg +
        " 小时。</p><p>扣了 " + price + " 元 · 还剩 " + fmt(s.money));
    }
    if (name === "map") return map();
    if (name === "stamps") return stampsPanel();
    if(name==="preferences")return preferences();
    if(name==="pref"&&Object.prototype.hasOwnProperty.call(options,arg)){
      const old=options[arg];
      options[arg]=typeof old==="boolean"?!old:(old+1)%3;
      s.options=options;configure();save();return preferences();
    }
    if (name === "pause") return pauseMenu();
    if (name === "pauseSound") {
      s.sound = !s.sound;
      fx.sound(s.sound);
      save();
      return pauseMenu();
    }
    if(name==="club")return springClub();
    if(name==="followGuide")return followGuide();
    if(name==="draft"){
      commentDraft=draft();
      return open("晒晒今天的年味",note(commentDraft)+
      small("先保存进度，再离开游戏。你可以在评论区修改或取消发送。")+
      make("community:comment","去评论区编辑","red")+make("close","先不发","mini"));
    }
    if(name==="community")return host.invoke(arg,save,toast,commentDraft);
    if(name==="unlock"&&milestones[i])return unlockSheet(i);
    if (name === "enter") return enterHouse(currentDoor);
    if (name === "chat") return cmd("chatHost:" + arg);
    if (name === "visit") return visits();
    if (name === "first" || name === "second" || name === "family")
      return family(name === "family" ? i : Number(name === "second"));
    if (name === "bill") return bill();
    if (name === "greet" && !s.visits[i]) {
      const h = i ? "姥姥姥爷" : "爷爷奶奶";
      s.visits[i] = -(visitReward(h) +
        (i ? [0, 20, 38] : [0, 20, 40])[Math.floor(Math.random() * 3)]);
      s.visitCount[h] = visitsOf(h) + 1;
      s["g" + i] = +extra;
      save();
      unwrap(i);
    }
    if (name === "claim" && s.visits[i] < 0) {
      const h=i?"姥姥姥爷":"爷爷奶奶";
      currentHost=h;greetedThisVisit=true;s.greetedAt[h]=s.clockAbs;
      let amount = -s.visits[i];
      s.visits[i] = amount;
      s.money = Math.round((s.money+amount)*10)/10;
      outing.record(amount);
      s.earned = Math.round((s.earned+amount)*10)/10;
      awardStamp(i ? 5 : 4);
      save();
      refresh();
      fx.cue("coin",.18);fx.cue("coin",.14,.2,.085,1.24);
      open(
        "新年快乐",
        note("收到 " + fmt(amount)+"压岁钱") + socialRow()+
          make("shop","去鞭炮摊买鞭炮","red") +
          chatButton(h) + make("visit","继续串门","mini") +
          make("bill", "看一眼账本", "mini") +
          (s.visits.every(a=>a>0)?make("ny:bank","妈妈：钱给我保管吧？","mini"):""),
        i,
      );
    }
    if (name === "tomorrow") {
      nextDay();
      s.clockT = Math.floor(s.clockT / 600) * 600 + 630; // 吃完饺子到次日清晨
      dawnCycle = Math.floor(s.clockT / 600);
      save();
      go("home");
      toast("新的一天，点「拜年」再领红包！");
    }
    if (name === "shop" || name === "store") grid(true);
    if (name === "stall") grid(true);
    if (name === "bag") grid(false);
    if (name === "item" || name === "equip") item(i, name === "item");
    if (name === "buy" && locked(i)) return unlockSheet(i);
    if (name === "buy" && s.money >= prices[i]) {
      awardStamp(6);
      s.money -= prices[i];
      s.spent += prices[i];
      outing.purchase(i,prices[i]);
      s.bag[i]++;
      save();
      refresh();
      fx.cue("coin",.18);
      open(
        "装进背包啦",
        '<div class="big">' +
          sprite(i) +
          "</div>" +
          note(names[i] + " · 余款 " + fmt(s.money)) +
          make("use:" + i, "现在就玩", "red") +
          ([0,2,3,5,6,9].includes(i)&&!lesson?make("ny:potSetup","去小院飞锅","choice"):"")+make(shopKind, "接着挑", "mini"),
        2,
        "shop",
      );
    }
    if (name === "use" || name === "pick") equip(i); // 背包挑好直接拿手上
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
    if (name === "wood") {
      if(world){
        const p=world.pos;
        const distance=a=>Math.hypot(a.x-p.x,a.z-p.z);
        const site=world.woodpiles.reduce((a,b)=>distance(a)<distance(b)?a:b);
        const dx=site.x-p.x,dz=site.z-p.z;
        p.yaw=Math.atan2(-dx,-dz);
        p.pitch=-.16;
      }
      toast("柴垛易着火，去空地放，别让长辈担心");
    }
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
  let veilDown = false;
  $("veil").addEventListener("pointerdown", (e) => {
    veilDown = e.target === $("veil");
  });
  document.addEventListener("click", (e) => {
    let b = e.target.closest("button[data-cmd]");
    if (b) cmd(b.dataset.cmd);
    else if (veilDown && e.target === $("veil")) cmd("close");
    veilDown = false;
  });
  $("sound").dataset.cmd = "sound";
  let wasShot = false,
    pressPending = null;
  // 按住屏幕即点火蓄力：场景区按下先等 160ms 判定——
  // 快速拖动 = 看四周；稳住按住 = 点火+蓄力，拖动瞄准，松手投掷。
  function chargeable() {
    return (
      started &&
      $("veil").hidden &&
      !gun &&
      !locked(s.sel) &&
      quantity(s.sel) > 0 &&
      ((motion && motion.stage === "ready") ||
        (!motion && !blocked && (s.sel === 0 || throwable(s.sel))))
    );
  }
  const CHARGE_TIME = 2.8; // 第八轮：满蓄力 2.8 秒，给玩家反应/转视角瞄准
  function chargePower() {
    return charge ? clip((now - charge.start) / CHARGE_TIME, 0, 1) : 0;
  }
  function showCharge() {
    const p = chargePower(),
      box = $("charge");
    box.hidden = !charge;
    if (charge) {
      box.firstChild.style.width = Math.round(p * 100) + "%";
      box.lastChild.textContent =
        (charge.item === 0 ? "蓄力 " : "引线点着了 · 蓄力 ") +
        "预估 " + (2 + p * 8).toFixed(1) + " 米 · 拖动转视角 · 松手投掷";
    }
  }
  function startCharge(id, backdate) {
    if (!chargeable() || charge) return false;
    const ready = !!(motion && motion.stage === "ready");
    charge = {
      id: id,
      start: backdate == null ? now : backdate,
      ready: ready,
      item: ready ? motion.i : s.sel,
    };
    if (!ready && throwable(s.sel)) {
      // 按下即点火：左手香立刻凑上引线，蓄力与点火同时进行
      beginMotion(s.sel);
      if (motion) motion.pressHeld = true;
      fx.cue("fuse",.26);
    }
    showCharge();
    return true;
  }
  function endCharge(cancel) {
    if (!charge) return;
    const held = now - charge.start,
      item = charge.item;
    let p = chargePower();
    charge = null;
    showCharge();
    if (cancel && item === 0) return;
    if (held < 0.18) p = 0.35;
    const release=flightParams(p);
    if(motion)motion.flight=release;
    chargeDoneAt = now;
    lastPower = p;
    if (p >= 0.8) awardStamp(10);
    if (item === 0) {
      if (!blocked && !gun) {
        beginMotion(0, null, false, p);
        if(motion)motion.flight=release;
      }
    } else if (motion && motion.stage === "ready") strike(p);
    else if (motion) motion.pendingPower = p; // 引线还没烧到，松手力度先记下
  }
  $("action").onpointerdown = (e) => {
    wasShot = gun;
    if (gun) {
      e.currentTarget.setPointerCapture(e.pointerId);
      gunButton=e.pointerId;gunTouch=null;
      actionLook=[e.clientX,e.clientY];setAim(.5,.5);
      holding=true;shoot();
      return;
    }
    if (startCharge(e.pointerId)){actionLook=[e.clientX,e.clientY];e.currentTarget.setPointerCapture(e.pointerId);}
  };
  $("action").onclick = () => {
    if (now - chargeDoneAt < 0.35) return;
    if (motion && (motion.stage === "ready" || motion.stage === "wait"))
      return strike();
    if (!gun && !blocked && now > nextShot && !wasShot && !charge) prepare();
    wasShot = false;
  };
  let actionLook = null;
  $("action").onpointermove = (e) => {
    if (!world || !(gun&&gunButton===e.pointerId || charge&&charge.id===e.pointerId)) return;
    if (actionLook) {
      world.pos.yaw -= (e.clientX - actionLook[0]) * .005*gains[options.sense];
      world.pos.pitch = clip(
        world.pos.pitch - (e.clientY - actionLook[1]) * .003*gains[options.sense], -0.89, 1.15);
    }
    actionLook = [e.clientX, e.clientY];
  };
  $("action").onpointerup = (e) => {
    gunButton=null;actionLook = null;
    holding = false;
    if (charge && charge.id === e.pointerId) endCharge(false);
  };
  $("action").onpointercancel = $("action").onlostpointercapture = (e) => {
    gunButton=null;actionLook=null;holding = false;
    if (charge && charge.id === e.pointerId) {
      actionLook = null;
      endCharge(true);
    }
  };
  function pointStick(e) {
    let r = $("pad").getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2,
      length = Math.hypot(x,y), radius=(r.width-46)*.5,
      speed=clip((length-4)/(radius-4),0,1);
    walk = length ? [x*speed/length,y*speed/length] : [0,0];
    $("pad").firstChild.style.transform =
      "translate(" + walk[0] * radius + "px," + walk[1] * radius + "px)";
  }
  $("pad").onpointerdown = (e) => {
    if (stick != null) return;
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
      (e) => {
        if (stick !== e.pointerId) return;
        stick = null;
        walk = [0, 0];
        $("pad").firstChild.style.transform = "";
      };
  const surface = $("world");
  function aimAt(e) {
    let x = e.clientX / innerWidth,
      y = e.clientY / innerHeight;
    if (gun&&!world) setAim(x,y);
    if (sparkler) reach = [x, y];
  }
  surface.onpointerdown = (e) => {
    if (!started || !$("veil").hidden || (gun&&look)) return;
    surface.setPointerCapture(e.pointerId);
    look = [e.pointerId, e.clientX, e.clientY];
    aimAt(e);
    if(wakePointer===e.pointerId)return;
    if (motion && motion.stage === "wait") {
      // 点一下屏幕划火柴；拖动是转视角看地上的炮，不误点火
      pressPending = { id: e.pointerId, x: e.clientX, y: e.clientY, at: now, waitTap: true };
      return;
    }
    if (gun) {
      if(gunButton===null&&!holding)
        gunTouch={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now()};
      return;
    }
    if(outing.hideHands())return;
    if (chargeable()) {
      if (motion && motion.stage === "ready") startCharge(e.pointerId);
      else
        pressPending = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          at: now,
        };
    } else if (s.sel === 1 && !sparkler && !blocked && quantity(1))
      pressPending = { id: e.pointerId, x: e.clientX, y: e.clientY, at: now, spark: true };
  };
  surface.onpointermove = (e) => {
    if (!look || look[0] !== e.pointerId) return;
    if (
      pressPending &&
      pressPending.id === e.pointerId &&
      Math.hypot(e.clientX - pressPending.x, e.clientY - pressPending.y) > 64
    )
      pressPending = null; // 大幅快速拖动 = 看四周；蓄力中拖动转视角瞄准
    if(gun&&gunTouch&&world){
      if(Math.hypot(e.clientX-gunTouch.x,e.clientY-gunTouch.y)<10)return;
      gunTouch=null;
    }
    if (world && $("veil").hidden) {
      // 往右划往右看、往上划往上看（蓄力瞄准拖动同向）
      world.pos.yaw -= (e.clientX - look[1]) * .005*gains[options.sense];
      world.pos.pitch = clip(
        world.pos.pitch - (e.clientY - look[2]) * .003*gains[options.sense],
        -0.89,
        1.15,
      );
    }
    aimAt(e);
    look[1] = e.clientX;
    look[2] = e.clientY;
  };
  surface.onpointerup = surface.onpointercancel = (e) => {
    if(gun&&look&&look[0]!==e.pointerId)return;
    if(gunTouch&&gunTouch.id===e.pointerId){
      gunTouch=null;
      if(gun&&e.type==="pointerup"){
        setAim(.5,.5);shoot();
      }
    }
    const wasPending =
      pressPending && pressPending.id === e.pointerId && e.type === "pointerup";
    if (wasPending && pressPending.waitTap) {
      if (Math.hypot(e.clientX - pressPending.x, e.clientY - pressPending.y) < 18)
        strike();
    } else if (wasPending && now - pressPending.at < 0.16) {
      // 短按场景：投掷类直接点火快速投出，仙女棒点燃
      if (pressPending.spark) prepare();
      else if (startCharge(e.pointerId, pressPending.at)) endCharge(false);
    }
    pressPending = null;
    if (charge && charge.id === e.pointerId) endCharge(e.type !== "pointerup");
    if(gunButton===null&&!buttons.Space){
      holding=false;
      if(gun&&world)setAim(.5,.5);
    }
    look = null;
    if (!sparkler) reach = null;
  };
  window.onkeydown = (e) => {
    if (e.code === "Space" && !e.repeat && startCharge("key")) {
      e.preventDefault();
      return;
    }
    if (motion && motion.stage === "ready" && e.code === "Space" && !e.repeat)
      return strike();
    buttons[e.code] = true; // 燃放中也能走动（burning 时 step 放行）
    if (!started || !$("veil").hidden || blocked) return;
    if (e.code === "Space" && !e.repeat) {
      if (gun) {
        holding = true;
        shoot();
      } else prepare();
    }
    if (e.code === "KeyB") cmd("bag");
    if (e.code === "KeyF") igniteTarget();
  };
  window.onkeyup = (e) => {
    buttons[e.code] = false;
    if (e.code === "Space") {
      holding = false;
      if (charge && charge.id === "key") endCharge(false);
    }
  };
  window.onblur = resetMove;
  function forwardStep(e) {
    if (!world || blocked || !started || !$("veil").hidden) return;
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
    outing=winterOuting({s,w:world,quantity,locked,count,sprite,fireNames:names,firePrices:prices,open,close,make,save,refresh,toast,fx,fmt,cmd,
      use,busy:()=>blocked||!!motion||!!charge||gun,advance:advanceClock,
      wish:()=>quantity(11)&&!locked(11)?(s.sel=11,placed="",write()):item(11,true)});
    if(s.options)Object.keys(options).forEach(k=>{
      const n=s.options[k];
      if(typeof n===typeof options[k]&&(typeof n==="boolean"||[0,1,2].includes(n)))options[k]=n;
    });
    s.options=options;configure();
    started = true;
    queueInvite("followGuide");
    $("followArrow").hidden=true;
    $("cover").hidden = true;
    $("sound").hidden=true;
    $("hud").hidden = false;
    go("home");
    if(world&&!s.walkthrough&&!s.outing.tutorial&&!s.spent&&!s.earned&&!s.fired&&s.day===1)startLesson();
    fx.cue("crack",.26,.38,0,1.22,true);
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
    if(frost&&frost.start&&!frost.result){
      const seconds=Math.floor((performance.now()-frost.start)/1000);
      if(seconds!==frost.seconds){
        frost.seconds=seconds;
        if($("elapsed"))$("elapsed").textContent=seconds+" 秒";
      }
    }
    if (started){
      if(world)world.timeOfDay(s.clockT);
      fx.ambience(s.clockT,scene,!$("veil").hidden,!!(burning||charge||motion||gun),options.ambience);
      const idle=(now-lastInput)*1000;
      const fade=!lesson&&!world?.fair?.stalls.some(b=>b.mess)&&options.quiet&&$("veil").hidden&&!motion&&!charge&&!gun&&!warning&&
        !outing.hideHands()&&!holding&&!stick&&!look&&!Object.keys(buttons).some(k=>buttons[k])&&
        idle>(burning&&world&&world.pos.pitch>.15?1400:6500);
      if(quiet!==!!fade){quiet=!!fade;$("game").classList.toggle("quietView",quiet);}
      advanceClock(dt);
      outing.tick(now,dt);
      tickInvite(idle);
      recovery();
      if(midnightWish&&s.clockT%600>=420&&!blocked&&!motion&&!charge&&$("veil").hidden){
        const points=midnightWish;midnightWish=null;
        if(quantity(11)&&!locked(11)){gun=false;placed="";floorItem=null;burn(11,points);}
        else toast("鸿运满天没有库存，预约已取消");
      }
    }
    if (world && $("veil").hidden) {
      if (!low&&options.quality===1) {
        slow = dt > 0.041 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 55) {
          world.low();
          fx.low();if(gear)gear.quality(0);
          low = true;
        }
      }
      if(fallen)world.brake();
      else if (outing.inPot()){
        const p=world.pos;
        p.z=Math.min(5.79,p.z+dt*.34);p.pitch+=(outing.potPitch()-p.pitch)*(1-Math.exp(-dt*10));
      }else if (!blocked || burning || (motion && !motion.fixed && handThrow(motion.i))) {
        let right = +!!buttons.KeyD - +!!buttons.KeyA,
          forward = +!!buttons.KeyS - +!!buttons.KeyW;
        const mv = world.step(walk[0] + right, walk[1] + forward,
          Math.min(0.075, dt));
        if(lesson?.step==="walk"&&mv&&(walk[0]||walk[1]||right||forward))lesson.distance+=mv.speed*Math.min(.075,dt);
        movement(mv,dt);
        if (mv && mv.ice && mv.speed > 1.5) awardStamp(12);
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
          world.fair.inside(world.pos.x,world.pos.z)?"fair":world.pos.z < -36.8 ? "river"
          : world.pos.z < -22 ? "night" : world.pos.z < -6 ? "street" : "home";
        if (zone !== scene) {
          scene = zone;
          refresh();
          if(!outing.hideHands())toast(
            {
              fair:"到了太平大集",home: "回到小院",
              night: "到了村口",
              street: "沿街走走，去拜个年",
              river: "到了河边，冰上能滑",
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
    if (
      world &&
      !$("veil").hidden &&
      $("veil").classList.contains("inside") &&
      $("veil").className.indexOf("bg-") < 0
    )
      world.animateRoom(now);
    if (gear) gear.reset(innerWidth, innerHeight,dt);
    if(started&&(warning||outing.hideHands())&&!motion&&!burning){
      pen.clearRect(0,0,hands.width,hands.height);
      if(gear&&!warning)outing.drawGrip(gear);
    }
    else drawHands();
    if(fallen&&$("veil").hidden){
      pen.clearRect(0,0,hands.width,hands.height);
      if(gear){
        gear.reset(innerWidth,innerHeight);
        gear.brace(world.fall(now));
      }
    }
    if (gear) gear.draw();
    bounce = Math.max(0, bounce - dt);
    if(gun&&gunTouch&&performance.now()-gunTouch.at>=180){
      setAim(.5,.5);
      gunTouch=null;holding=true;
    }
    if (holding) shoot();
    if (gun && world) {
      const kind=hit();
      const danger=kind==="wood"||kind==="person"||kind==="stall";
      $("aim").dataset.warning=kind==="wood"?"小心柴垛":kind==="stall"?"小心摊位":"小心村民";
      $("aim").classList.toggle("danger", danger);
    }

    if (warning) {
      let left = warning - now;
      if (left <= 0 && !burnActive) {
        warning = 0;
        blocked = false;
        refresh();
        open(
          "奶奶生气啦",
          note("「烧炕的柴都差点烧光了！以后离柴垛远点！」") +
            small(
              "火已扑灭 · 本次扣了 " + fmt(fireFine)+"压岁钱",
            ) +
            make("sky", "我知道了，去村口", "red") +
            make("close", "先收起来", "mini"),
        );
      }
    }
    if (
      pressPending &&
      now - pressPending.at >= 0.16 &&
      $("veil").hidden
    ) {
      const pending = pressPending;
      pressPending = null;
      if (pending.waitTap) {
        // 长按屏幕不点火，松手点一下才划火柴
      } else if (pending.spark) prepare();
      else startCharge(pending.id, pending.at);
    }
    $("game").classList.toggle("speaking",speechUntil>now);
    if (speechUntil && now > speechUntil) {
      speechUntil = 0;
      $("speech").hidden = true;
    }
    const aiming=world&&started&&$("veil").hidden&&!motion&&!charge&&!gun&&!outing.hideHands();
    const preview=aiming&&!dual(s.sel)&&!$("setDown").hidden;
    const top=aiming&&(preview||floorItems.length)?world.placementTop():null;
    const occupied=top&&floorItems.find(o=>o.state==="placed"&&
      Math.hypot(o.anchor.x-top.x,o.anchor.y-top.y,o.anchor.z-top.z)<.32);
    if(world)world.previewTop(preview&&!occupied?top:null);
    $("crosshair").classList.toggle("support",!!(top&&preview));
    $("game").classList.toggle("onSupport",!!occupied);
    if(preview){
      const label=top?"摆上"+labels[top.surface]:"摆地上";
      if($("setDown").textContent!==label)$("setDown").textContent=label;
    }
    // 第十轮自由视角点火：中心准星拾取地上鞭炮
    if (aiming &&
        floorItems.some((o) => o.state === "placed")) {
      const pick = occupied ? occupied.id : world.pickPlaced();
      const obj = floorItems.find((o) => o.id === pick &&
        o.state === "placed");
      targetedId = obj ? obj.id : null;
      world.highlightPlaced(targetedId);
      $("crosshair").hidden = false;
      $("crosshair").classList.toggle("on", !!obj);
      $("igniteBtn").hidden = !obj;
      if (obj) $("igniteBtn").textContent = "🔥 点火 · " + names[obj.i];
    } else {
      targetedId = null;
      if (world) world.highlightPlaced(null);
      $("crosshair").classList.remove("on");
      $("crosshair").hidden = !(preview||charge||aiming&&handThrow(s.sel)&&quantity(s.sel)&&!blocked);
      $("igniteBtn").hidden = true;
    }
    if(!blocked&&!burnActive&&burnQueue.length&&$("veil").hidden)burnFloor(burnQueue.shift());
    for (const obj of floorItems.slice())
      if (obj.state === "lit" && now >= obj.fuseAt) burnFloor(obj);
    if (gear) gear.setNight(dayNightState(s.clockT).nightFactor);
    const doorBtn = $("door");
    currentDoor =
      started && (!blocked || burning) && $("veil").hidden && world && world.nearDoor
        ? world.nearDoor()
        : null;
    doorBtn.hidden = !currentDoor || (!$("nyGuide").hidden && !lesson) || (world && !world.atDoor(currentDoor) && (currentDoor.x-world.pos.x)*Math.sin(world.pos.yaw)+(currentDoor.z-world.pos.z)*Math.cos(world.pos.yaw)>0);
    if (currentDoor) {
      doorBtn.textContent = currentDoor.kind === "stall"
        ? "逛鞭炮摊 · 老周"
        : "推门进屋 · " + currentDoor.name;
      doorBtn.dataset.cmd = "enter";
    }
    if(started && $("veil").hidden && !motion){
      const playing=outing.hideHands();
      $("game").classList.toggle("nyPlaying",playing);
      $("pause").hidden=blocked||!!charge||outing.inPot();
    }
    if (charge) showCharge();
    $("charge").dataset.charge = charge
      ? JSON.stringify({ p: +chargePower().toFixed(3),
          held: +(now - charge.start).toFixed(3),
          yaw: world ? +world.pos.yaw.toFixed(3) : 0 })
      : "";
    $("charge").dataset.fx = JSON.stringify(fx.stats());
    $("charge").dataset.pos = world
      ? world.pos.x.toFixed(2) + "," + world.pos.z.toFixed(2) : "";
    // 蓄力瞄准：世界坐标抛物线虚线 + 落点圈，力度/方向实时更新
    $("crosshair").classList.toggle("charging",!!charge);
    if(!charge)$("crosshair").classList.remove("risk");
    if (charge && world && handThrow(charge.item)) {
      const fp = flightParams(chargePower());
      if (fp) {
        const danger=!!fp.land.target;
        world.aimTrajectory(fp.from,fp.vel,GRAV,fp.T,danger);
        $("crosshair").classList.toggle("risk",danger);
        $("charge").classList.toggle("risk",danger);
        $("charge").lastChild.textContent=(fp.land.target||"预估落点")+" · "+fp.range.toFixed(1)+" 米 · 松手投掷";
        $("charge").dataset.land =
          fp.land.x.toFixed(2) + "," + fp.land.z.toFixed(2);
      }
    } else if (world && !(motion && motion.stage === "cast"))
      world.clearAim();
    const fuse = $("fuse");
    if(charge)fuse.hidden=true;
    else if (motion && motion.stage === "ready") {
      const left = Math.max(0, 4.2 - (now - motion.start));
      fuse.hidden = false;
      fuse.textContent = charge
        ? "引线在烧 · 预估 " + (2 + chargePower() * 8).toFixed(1) +
          " 米，快松手！"
        : "引线在烧，按住屏幕蓄力 · " + left.toFixed(1) + " 秒";
    } else if (motion && motion.stage === "light" && throwable(motion.i)) {
      fuse.hidden = false;
      fuse.textContent = charge
        ? "左手香点着引线了 · 蓄力中，松手投掷"
        : "引线点着了，按住屏幕蓄力";
    } else fuse.hidden = true;
    if(lesson)coachFrame();
    fx.tick(dt, !world && $("veil").hidden && !blocked);
    frameId = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    resetMove();
    cancelAnimationFrame(frameId);
    if(document.hidden&&started)save();
    if (!document.hidden) {
      host.layout();
      last = performance.now();
      frameId = requestAnimationFrame(frame);
    }
    fx.sound(!document.hidden && s.sound);
  });
  fx.onIce=(x,z)=>world&&world.onIce(x,z);
  fx.floor=(x,z)=>world?world.groundY(x,z):0;
  fx.block=(x,z)=>world&&world.obstacle(x,z);
  fx.blast=(origin,force,item)=>{
    if(!world)return;
    outing?.marketBlast(origin,force,item);
    const hit=world.blast(origin,force);
    if(!hit)return;
    fx.cue("crack",.28,fx.pan(origin[0],origin[2]),0,hit==="陶缸"?1.6:.7);
    for(const obj of floorItems){
      const a=obj.anchor;
      if(!["jar","crate"].includes(a.surface))continue;
      if(world.targets.some(b=>b.broken&&Math.hypot(b.x-a.x,b.z-a.z)<.54)){
        a.y=world.groundY(a.x,a.z);a.surface=null;
        if(obj.state==="placed"||obj.state==="lit")world.placeItem(obj.i,a.x,a.y,a.z,obj.id);
      }
    }
    toast(hit+"炸碎了 · 离开原位，约 30 秒后复原");
  };
  fx.settle=(x,z,a,c)=>{if(world)world.traces.paper(x,z,a,c);};
  fx.pan=(x,z)=>{
    if(!world)return 0;
    const p=world.pos,dx=x-p.x,dz=z-p.z;
    return (dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))/Math.max(1,Math.hypot(dx,dz));
  };
  fx.light = (color, power, at) => {
    if(gear&&world)gear.flash(color,power/(1+(at?Math.hypot(at[0]-world.pos.x,at[2]-world.pos.z):0)*.18));
    if (world) world.light(color, power, at);
  };
  // 世界坐标 -> 屏幕像素投影（特效锚定用），s 为每米像素数
  fx.project = (x, y, z) => {
    if (!world) return null;
    const a = world.projectPoint(x, y, z);
    const b = world.projectPoint(x, y + 1, z);
    const px = a.x * innerWidth, py = a.y * innerHeight;
    const s = Math.abs(b.y - a.y) * innerHeight;
    return { x: px, y: py, s: s > 1 ? s : 60, visible: a.visible };
  };
  const restore = Promise.race([
    read(),
    new Promise((_,reject)=>setTimeout(()=>reject(Error("timeout")),2800)),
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
        else throw Error("invalid save");
        if (!Array.isArray(s.stamps))
          s.stamps = stampDefs.map(() => false);
        while (s.stamps.length < stampDefs.length) s.stamps.push(false);
        if (
          !Array.isArray(s.commentUnlocked) ||
          s.commentUnlocked.length !== 12
        )
          s.commentUnlocked = names.map(() => false);
        delete s.followUnlocked;
        for (const k of ["favor", "visitCount", "chatCount", "kicked",
          "favorGainToday", "greetedAt", "warned"])
          if (!s[k] || typeof s[k] !== "object") s[k] = {};
        // 老玩家已拥有的评论款不回锁
        [8,9,11].forEach((i) => {
          if (quantity(i) > 0) s.commentUnlocked[i] = true;
        });
        if (locked(s.sel)) s.sel = 1;
      }
      if (typeof s.clockT !== "number") s.clockT = 30;
      if (typeof s.clockAbs !== "number") s.clockAbs = 0;
      storageReady=true;
      dawnCycle = Math.floor(s.clockT / 600);
      fx.sound(s.sound);
      refresh();
    })
    .catch(() => {saveWarn=true;toast("无法读取存档，本次仅试玩，不覆盖旧进度");});
  restore.then(dailyLetter);
  window.__ny = { state: () => s, cmd, advanceClock, dayNightState,
    favorGain, greetCooldown,
    floor: () => floorItems.map((o) => ({ id: o.id, i: o.i, state: o.state,
      x: o.anchor.x, y:o.anchor.y, surface:o.anchor.surface, z: o.anchor.z })),
    targeted: () => targetedId, ignite: igniteTarget,
    world: () => world };
  refresh();
  frameId = requestAnimationFrame(frame);
})();
