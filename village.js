"use strict";
// Scene objects stay outside the static batches so reactions can be replayed.
const outingSpots=[
  ["雪人",-1.63,-.4,"逗逗雪人"],["铁盆",-2.2,2.6,"弹起铁盆"],["易拉罐",1.55,-9,"踢罐子"],
  ["积雪树",-2.6,-11,"摇树枝"],["鸡群",2,-16,"追小鸡"],["冰面",8,-44,"敲冰面"],
  ["雪堆",2.7,-23.6,"翻雪堆"],["大钟",-2,-31,"敲新年钟"]
];
function outingScene(w){
  const {scene,kid,hat,nose}=w.village,T=THREE;
  const root=new T.Group();scene.add(root);
  const geo=[new T.SphereGeometry(1,12,8),new T.CylinderGeometry(1,1,1,20),
    new T.BoxGeometry(),new T.ConeGeometry(1,1,18),new T.TorusGeometry(1,.09,6,24)];
  const mats=new Map();
  function part(parent,k,c,x,y,z,a,b,d){
    if(!mats.has(c))mats.set(c,new T.MeshPhongMaterial({color:c,shininess:32}));
    const m=new T.Mesh(geo[k],mats.get(c));
    parent.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);return m;
  }
  function group(parent,x,y,z){
    const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
  }
  const items=outingSpots.map(([,x,z])=>group(root,x,w.groundY(x,z),z));
  const [,pan,can,tree,flock,,pile,bell]=items;
  const red=0xc02c1b,gold=0xffbc39,white=0xe6f3ff;
  part(pan,1,0x8793ad,0,.11,0,.43,.2,.43);
  part(pan,1,0x3e495e,0,.213,0,.4,.01,.4);
  part(pan,4,white,0,.22,0,.43,.43,.43).rotation.x=Math.PI/2;
  for(const sign of [-1,1])part(pan,2,red,sign*.49,.17,0,.18,.061,.15);
  part(can,1,red,0,.21,0,.118,.41,.118);
  for(const y of [.03,.39,.17])part(can,1,y===.17?gold:white,0,y,0,.122,.026,.122);
  part(can,0,white,0,.25,.108,.067,.07,.012);
  part(tree,1,0x612e1c,0,.96,0,.14,1.9,.14);
  for(let j=0;j<3;j++){
    const r=1.09-j*.22;
    part(tree,3,0x195044,0,1.57+j*.66,0,r,1.52,r);
    part(tree,3,white,0,1.77+j*.66,0,r*.91,1.39,r*.91);
  }
  const birds=[];
  for(let j=0;j<4;j++){
    const g=group(flock,0,0,0);birds.push(g);
    const feather=j%2?0xffcd66:0xffeed4;
    part(g,0,feather,0,.24,0,.16,.16,.22);
    part(g,0,feather,0,.41,.13,.105,.12,.105);
    part(g,0,red,0,.526,.13,.04,.05,.077);
    part(g,3,gold,0,.395,.26,.048,.115,.048).rotation.x=1.57;
    part(g,3,0x834128,0,.35,-.2,.086,.23,.085).rotation.x=-.78;
    for(const side of [-1,1]){
      part(g,0,0x2b1816,.073*side,.43,.205,.015,.016,.015);
      part(g,1,gold,.06*side,.075,0,.016,.15,.016);
      part(g,0,0xdb9134,.14*side,.24,0,.047,.093,.144);
    }
  }
  for(let j=-1;j<2;j++)part(pile,0,white,j*.47,0,0,.67,j?.41:.7,.6);
  for(const side of [-1,1]){
    part(bell,1,0x752e1b,side*.7,1.2,0,.09,2.4,.09);
    part(bell,1,gold,side*.7,2.14,0,.096,.1,.096);
  }
  part(bell,2,red,0,2.32,0,2,.19,.27);
  const gong=group(bell,0,2.25,0);
  part(gong,1,0x9c5520,0,-.66,0,.43,.92,.43);
  part(gong,0,0xb76d21,0,-.25,0,.43,.28,.43);
  for(const y of [-.25,-.82,-1.1])part(gong,1,gold,0,y,0,.48,.085,.48);
  part(gong,0,gold,0,-1.2,0,.102,.15,.102);
  const lamp=new T.SpotLight(0xffecc5,0,14,.36,.72);
  scene.add(lamp,lamp.target);
  const lanterns=[];
  for(let j=0;j<10;j++){
    const m=part(root,0,red,j%2?2.64:-2.64,3.28,2-j*3.7,.21,.29,.21);
    part(root,1,gold,m.position.x,2.94,m.position.z,.035,.24,.035);
    lanterns.push(m);
  }
  const lampRed=lanterns[0].material.clone();
  lanterns.forEach(l=>l.material=lampRed);
  const scraps=group(root,0,0,0);
  const paper=new T.InstancedMesh(geo[2],mats.get(red),96);
  const temp=new T.Object3D();
  for(let j=0;j<96;j++){
    temp.position.set(Math.sin(j*19.88)*2,.017,4-j*.36);
    temp.scale.set(.105,.01,.051);temp.rotation.y=j*2.4;temp.updateMatrix();paper.setMatrixAt(j,temp.matrix);
  }
  scraps.add(paper);
  // Revisit the doorway after the errand to see both strips and the lintel.
  const strips=group(root,-5.12,0,-13);
  ["春回大地千家暖","福到人间万事兴","新春大吉"].forEach((msg,j)=>{
    const pad=document.createElement("canvas");
    pad.width=j===2?512:96;pad.height=j===2?110:672;
    const p=pad.getContext("2d");
    p.fillStyle="#ac140d";p.fillRect(0,0,pad.width,pad.height);
    p.strokeStyle="#ffca6c";p.lineWidth=4;p.strokeRect(6,6,pad.width-12,pad.height-12);
    p.fillStyle="#ffe297";p.textAlign="center";p.font="bold 74px serif";
    if(j===2)p.fillText(msg,256,81);
    else Array.from(msg).forEach((ch,k)=>p.fillText(ch,48,k*94+77));
    const m=new T.Mesh(new T.PlaneGeometry(j===2?1.9:.31,j===2?.4:2.17),
      new T.MeshBasicMaterial({map:new T.CanvasTexture(pad)}));
    m.rotation.y=Math.PI/2;m.position.set(0,j===2?2.76:1.4,j===2?0:j===0?-1.04:1.04);
    strips.add(m);
  });
  part(birds[0],1,red,0,.329,.13,.12,.052,.12);
  const dog=group(root,-2.1,0,-14.5),fur=0xb66833;
  part(dog,0,fur,0,.4,0,.22,.23,.39);
  part(dog,0,white,0,.42,.24,.16,.19,.17);
  for(const side of [-1,1]){
    for(const z of [-.22,.22])part(dog,1,fur,.12*side,.16,z,.056,.32,.056);
    part(dog,3,fur,.126*side,.86,.28,.091,.24,.093).rotation.z=-side*.21;
  }
  part(dog,0,fur,0,.687,.28,.225,.21,.204);
  part(dog,0,0xffe2b9,0,.62,.432,.151,.101,.117);
  part(dog,0,0x271812,0,.66,.535,.056,.038,.03);
  for(const side of [-1,1])part(dog,0,0x211922,.096*side,.727,.446,.022,.029,.022);
  part(dog,1,red,0,.515,.26,.169,.063,.17);
  const tail=part(dog,4,fur,0,.57,-.344,.13,.137,.56);
  const home=[kid.x,kid.z], started=items.map(()=>-99);
  let distance=0,flee=-99;
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  return {
    trigger(i,t,d){started[i]=t;if(i===2)distance=d;if(i===5)w.crackIce(8,-44);},
    flee(t){flee=t;},
    frame(t,dt,state,clock,task,progress){
      strips.children.forEach((m,j)=>m.visible=!!state.jobs[1]||state.pending===1||(task===1&&j<progress));
      birds[0].visible=state.pending!==2;
      const active=clock>=245&&clock<445;
      w.village.people.forEach((n,j)=>{
        if(n!==kid&&active&&clock%36<1.8)n.talkUntil=t+.6;
      });
      const p=w.pos;
      dog.visible=Math.hypot(p.x+2.1,p.z+14.5)<13;
      dog.rotation.y=Math.atan2(p.x+2.1,p.z+14.5);
      dog.position.y=t-started[4]<2?Math.abs(Math.sin(t*9))*.14:0;
      tail.rotation.y=Math.cos(t*11)*.7;
      const wave=(j,span)=>Math.sin(Math.PI*Math.min(1,(t-started[j])/span));
      const up=wave(0,1.65);
      nose.position.y=1.66-1.48*up;nose.position.z=.36+.67*up;nose.rotation.z=up*3;
      hat.position.y+=up*.94;hat.rotation.x=up*.64;
      pan.position.y=wave(1,1.65)*1.58;
      pan.rotation.x=Math.min(1,(t-started[1])/1.65)*Math.PI*4;
      pan.rotation.y=Math.min(1,(t-started[1])/2.5)*Math.PI*6;
      const a=Math.min(1,(t-started[2])/1.85);
      can.position.z=-9-distance*(a<.72?a/.72:(1-a)/.28);
      can.position.y=.22*wave(2,1.85)+Math.abs(Math.sin(a*Math.PI*3))*(1-a)*1.85;
      can.rotation.x=a*6*Math.PI;
      tree.rotation.z=wave(3,1.5)*Math.cos(t*18)*.09;
      birds.forEach((g,j)=>{
        const r=.6+wave(4,4)*(1.25+.12*j),b=j*1.57+.3*Math.sin(t+j);
        g.position.set(r*Math.sin(b),Math.abs(Math.sin(t*10+j))*(r-.55)*.1,r*Math.cos(b));
        g.rotation.y=b;g.rotation.x=Math.sin(t*4+j)*.18;
      });
      pile.scale.y=1-wave(6,1.6)*.58;
      gong.rotation.z=wave(7,3)*Math.sin((t-started[7])*10)*.35;
      lanterns[0].material.emissive.setHex(t-started[7]<9?0xff8e26:clock>=210&&clock<570?0x972509:0x180200);
      scraps.visible=state.morning&&clock<210;
      lamp.intensity=state.torch?2.7:0;
      if(state.torch){
        lamp.position.set(p.x,w.groundY(p.x,p.z)+1.45,p.z);
        lamp.target.position.set(p.x-6*Math.sin(p.yaw),lamp.position.y+6*Math.tan(p.pitch),p.z-6*Math.cos(p.yaw));
      }
      const running=t-flee<3,follow=state.friend||running;
      const angle=p.yaw-.30;
      let x=follow?p.x-2.15*Math.sin(angle):home[0],z=follow?p.z-2.15*Math.cos(angle):home[1];
      if(running){x=p.x-1.9;z=p.z-6;}
      const k=Math.hypot(kid.x-x,kid.z-z)>8?1:1-Math.exp(-dt*3.2);
      kid.x+=(x-kid.x)*k;kid.z+=(z-kid.z)*k;
      const stride=Math.min(1,Math.hypot(x-kid.x,z-kid.z));
      kid.g.position.set(kid.x,w.groundY(kid.x,kid.z)+.054*stride*Math.abs(Math.sin(t*9)),kid.z);
      const look=running?Math.PI:Math.atan2(p.x-kid.x,p.z-kid.z);
      kid.g.rotation.y+=wrap(look-kid.g.rotation.y)*k;
      for(const obj of items)obj.visible=Math.hypot(obj.position.x-p.x,obj.position.z-p.z)<18;
    }
  };
}

function winterOuting({s,w,open,close,make,save,refresh,toast,fx,fmt,cmd,busy,advance,wish}){
  const $=id=>document.getElementById(id),art=$("outingArt"),c=art.getContext("2d");
  const defaults={owned:[],found:[],scolds:[],jobs:[0,0,0],loot:[0,0,0,0,0,0,0],
    hidden:0,mom:0,received:s.earned||0,spent:0,lit:0,hats:0,trouble:0,record:0};
  const v=s.outing=Object.assign(defaults,s.outing||{});
  const village=w&&w.village?outingScene(w):null;
  const button=(id,text,style)=>make("ny:"+id,text,style||"choice");
  const hint=msg=>"<p>"+msg+"</p>";
  const menu=(title,body)=>open(title,body+button("home","返回年味手册","mini"));
  const add=(key,id)=>{if(!v[key].includes(id))v[key].push(id)};
  const round=n=>Math.round(n*10)/10;
  const pay=n=>{s.money=round(s.money+n);};
  const record=n=>{v.received=round(v.received+n)};
  const purchase=(i,cost)=>{add("owned",i);v.spent=round(v.spent+cost);};
  const commit=()=>{save();refresh()};
  let t=0,near=-1,task=-1,progress=0,match=null,clock=0,burstAt=-10,showUntil=0,
    item=-1,itemAt=0,fxList=[],noteAt=0,activeFrame=false;
  const goods=["辣条","泡泡糖","玻璃瓶汽水","糖葫芦","竹蜻蜓","手电筒","福袋"];
  const prices=[1,.5,2,3,2,5,5];
  const errands=["奶奶 · 扫院里的雪","爷爷 · 贴一副春联","二婶 · 找回走失的小鸡"];
  const goals=()=>[
    ["村里最靓的仔",v.owned.length,12],["偷偷藏钱",+!!v.saved,1],
    ["全村都认识你",v.scolds.length,5],["雪人克星",+!!v.hats + +!!v.snowBlast,2],
    ["小卖铺股东",Math.min(v.spent,500),500],["浪漫制造机",+!!v.wish,1],
    ["年味收集者",v.found.length,8]
  ];
  function main(){
    open("年味手册",'<div class="nyIntro">第 '+s.day+' 天 · '+phase()+'　压岁钱 '+fmt(s.money)+' 元</div>'+
      '<div class="nyList">'+["村里寻宝","小虎作伴","零食玩具","长辈心愿","除夕守岁","隐藏成就","童年成绩单","私房钱盒"].map((n,j)=>
        button(["spots","friend","goods","jobs","time","goals","card","bank"][j],n+
        "<small>"+[v.found.length+" / 8 处",v.friend?"同行中":"邀请小虎","小卖铺 · 7 样",v.jobs.filter(d=>d===s.day).length+" / 3 件","倒计时 · 烟花",goals().filter(g=>g[1]>=g[2]).length+" / 7 枚","生成纪念图片",fmt(v.hidden)+" 元"][j]+"</small>","nyTile")).join("")+"</div>"+
      make("visit","去拜年领红包","red")+make("shop","买鞭炮","mini"));
  }
  function phase(){
    return clock<110?(v.morning?"初一清晨":"除夕下午"):clock<210?"下午":clock<240?"黄昏":clock<410?"除夕夜":clock<420?"守岁倒计时":clock<570?"新年夜":"天快亮了";
  }
  function visit(i){
    if(!w)return toast("请在支持 3D 的浏览器里进村");
    const [,x,z]=outingSpots[i];
    Object.assign(w.pos,{x,z:z+2.65,pitch:[-.16,-.44,-.44,-.03,-.39,-.47,-.36,-.08][i],yaw:0});
    close();
  }
  function effect(kind,x,z,color,count=18){
    if(!w)return;
    for(let j=0;j<count&&fxList.length<150;j++){
      const angle=j*2.4,r=.42+Math.random()*1.65;
      fxList.push({kind,x,z,y:w.groundY(x,z),born:t,dx:r*Math.cos(angle),dz:r*Math.sin(angle),
        vy:1+Math.random()*3,color,angle});
    }
  }
  function interact(i,blast=false){
    const [,x,z]=outingSpots[i];
    add("found",i);
    let msg=["帽子飞了，胡萝卜也掉了！","当啷！铁盆转了两圈","","树上的雪落下来啦","扑棱棱，小鸡跑了！","冰纹开花了","雪堆里只剩一枚松果","钟声响，全村亮灯"][i];
    let d=0;
    if(i===0){v.hats++;if(blast)v.snowBlast=true;}
    if(i===1||i===7){
      fx.play("",i===7?2.3:.65,.12,i===7?294:677,i===7?289:333);
      fx.play("",1.1,.06,i===7?587:902,i===7?579:490);
    }
    if(i===2){
      d=round(1.2+Math.random()*2.8+(blast?1:0));
      v.record=Math.max(v.record,d);msg="飞了 "+d+" 米 · 最远 "+v.record+" 米";
    }

    if(i===4){
      for(let j=0;j<3;j++)fx.play("",.12,.035,480+j*160,260);
      fx.play("",.24,.075,310,126);
      fx.play("crack",.15,.024);
    }
    if(i===6&&v.dug!==s.day){pay(2);v.dug=s.day;msg="捡到两块钱，快收好！";}
    if(village)village.trigger(i,t,d);
    effect(i,x,z,["#fffaf3","#ffdf84","#ffd35c","#ffffff","#ffe1ae","#96ebff","#ffcf63","#ff8245"][i]);
    toast(msg);commit();
  }
  function trouble(name){
    v.trouble++;add("scolds",name);
    if(v.friend){v.friend=false;fleeAt=t;if(village)village.flee(t);toast("小虎一溜烟跑了，留下你挨批评！");}
    commit();
  }
  function fire(i,anchor,station){
    v.lit++;if(i===11)v.wish=true;
    if(w&&i!==1){
      const a=anchor||[w.pos.x,0,w.pos.z];
      outingSpots.forEach(([,x,z],j)=>{
        if((j===0&&station==="snow")||Math.hypot(x-a[0],z-a[2])<1.8)interact(j,true);
      });
      const elder=w.village.people.find(n=>n!==w.village.kid&&Math.hypot(a[0]-n.x,a[2]-n.z)<2.45);
      if(elder){
        elder.reactUntil=t+2.4;
        trouble(elder.name);
        toast(elder.name+"：离人远些，去空地上玩！"+(t-fleeAt<2?"小虎跑了":""));
      }
    }
    if(v.friend&&i===1){duet=3;unlock();}
    save();
  }
  let fleeAt=-99;
  function unlock(){
    v.duet=true;showUntil=t+4;toast("双人仙女棒 · 解锁同心花！");save();
  }
  function shop(){
    menu("零食和玩具",hint("兜里 "+fmt(s.money)+" 元 · 购买后可随时使用")+
      goods.map((n,j)=>'<div class="nyRow"><b>'+n+'</b>'+
      button("buy:"+j,prices[j]+" 元","mini")+
      (v.loot[j]||j===3&&v.bites?button("use:"+j,j===5?(v.torch?"关灯":"开灯"):j===4?"放飞":j===3&&v.bites?"接着吃":"用 ×"+v.loot[j],"mini"):"")+"</div>").join(""));
  }
  function useGood(i){
    if(!v.loot[i]&&!(i===3&&v.bites))return;
    task=-1;match=null;
    if(i===5)v.torch=!v.torch;
    if(i===3){if(!v.bites){v.bites=5;v.loot[i]--;}}
    else if(i!==4&&i!==5)v.loot[i]--;
    if(i===6){
      const n=Math.floor(Math.random()*8);
      if(n<4)v.loot[n]++;else s.bag[n-4]++;
      commit();return menu("拆开福袋",hint("抽到 "+(n<4?goods[n]:["摔炮","仙女棒","小蜜蜂","地老鼠"][n-4])+" ！")+button("goods","回小卖铺"));
    }
    item=i;itemAt=t;close();commit();
    toast(["嘶——好辣！","噗，泡泡越吹越大","呲——开瓶了","点下方按钮，一颗颗吃","竹蜻蜓飞起来啦",v.torch?"手电亮了，转动视角照路":"手电已关闭"][i]);
    fx.play(i===2?"crack":"",.33,.05,210,630);
  }
  function jobs(){
    menu("给长辈帮忙",hint("每天能帮三次，干完记得拜年。")+errands.map((n,j)=>
      button("job:"+j,n+(v.jobs[j]===s.day?" · 已领":v.pending===j?" · 拆红包":""))).join("")+button("bank","妈妈和私房钱盒"));
  }
  function envelope(i){
    open("新春红包",hint(["奶奶：扫得真干净！","爷爷：这春联贴得正！","二婶：小鸡终于回来啦！"][i])+
      button("claim:"+i,"拆","envelope")+hint("点开红包，收下长辈的心意"));
  }
  function bank(){
    menu("妈妈和私房钱盒",hint("妈妈：「压岁钱给我保管好不好？」")+
      hint("身上 "+fmt(s.money)+" 元　妈妈 "+fmt(v.mom)+" 元　盒里 "+fmt(v.hidden)+" 元")+
      button("mom","给妈妈保管一半")+button("hide","藏进盒里 · 最多 10 元")+
      button("take","取回盒里的钱")+button("back","向妈妈取回")+button("home","我自己保管"));
  }
  function friends(){
    menu("邻居小虎",hint(v.friend?"「走，去树下找找，雪里可能藏着宝贝！」":"「叫我一声，我就来！」")+
      button("join",v.friend?"让小虎回家":"邀请小虎同行","red")+
      (v.friend?button("duo","一起放烟花")+button("spark","一起点仙女棒")+
      button("match:0","雪球投准赛")+button("match:1","比比谁的烟花高")+
      button("tip","让小虎带路"):"")+(v.duet?button("heart","已解锁 · 同心花"):""));
  }
  function card(){
    const a=document.createElement("canvas");a.width=900;a.height=1320;
    const p=a.getContext("2d"),grad=p.createLinearGradient(0,0,0,1320);
    grad.addColorStop(0,"#631729");grad.addColorStop(1,"#bc3923");p.fillStyle=grad;p.fillRect(0,0,900,1320);
    p.strokeStyle="#efbb72";p.lineWidth=3;p.strokeRect(34,34,832,1252);p.strokeRect(44,44,812,1232);
    for(let k=0;k<3;k++)for(let j=0;j<28;j++){
      const x=[122,733,160][k],y=[144,133,1120][k],r=j*6.283/28;
      p.beginPath();p.moveTo(x+Math.cos(r)*23,y+Math.sin(r)*23);
      p.lineTo(x+Math.cos(r)*(j%2?65:92),y+Math.sin(r)*(j%2?65:92));p.stroke();
    }
    const title=v.trouble>=3?"全村最皮的小孩":v.duet?"小虎的好搭档":v.received>=100?"拜年小能手":"年味收藏家";
    function text(str,y,size){p.textAlign="center";p.fillStyle="#ffe6aa";p.font="bold "+size+"px serif";p.fillText(str,450,y,762);}
    text("重返童年过大年",266,80);text("二〇〇八 · 我又回到老家",351,39);
    ["收到红包　"+fmt(v.received)+" 元","燃放鞭炮　"+v.lit+" 次","挨过批评　"+v.trouble+" 次","雪人飞帽　"+v.hats+" 次","兜里还剩　"+fmt(s.money)+" 元"].forEach((line,j)=>text(line,493+j*97,49));
    text("我的童年称号",1024,32);text(title,1130,65);text("大年 · 第 "+s.day+" 天",1220,28);
    const url=a.toDataURL("image/png");
    menu("童年成绩单",'<img class="nyCard" alt="童年成绩单" src="'+url+'"><a class="nySave" download="童年成绩单.png" href="'+url+'">保存图片</a><small>也可长按图片保存，再分享给朋友</small>');
  }
  function handle(action,arg){
    const i=+arg;
    const sizes={buy:7,use:7,job:3,claim:3,bless:2,match:2,spot:8};
    if(sizes[action]&&(!Number.isInteger(i)||i<0||i>=sizes[action]))return;
    switch(action){
      case "home":task=-1;match=null;item=-1;showUntil=0;return main();
      case "spots":return menu("村里寻宝",hint("走近后点互动，附近的炮响也能触发。")+
        '<div class="nyList">'+outingSpots.map(([name],j)=>button("spot:"+j,(v.found.includes(j)?"✓ ":"")+name,"nyTile")).join("")+"</div>"+
        hint("易拉罐最远 "+v.record+" 米"));
      case "spot":task=-1;match=null;return visit(i);
      case "touch":
        if(match)return compete();
        if(task>=0)return work();
        if(item===3&&v.bites){v.bites--;itemAt=t;fx.play("crack",.1,.04);if(!v.bites)item=-1;return commit();}
        if(near>=0)return interact(near);
        return;
      case "goods":return shop();
      case "buy":
        if(s.money<prices[i])return toast("压岁钱不够，先去帮忙领红包吧");
        if((i===4||i===5)&&v.loot[i])return toast("已经买过了，可以反复使用");
        pay(-prices[i]);s.spent=round(s.spent+prices[i]);v.spent=round(v.spent+prices[i]);v.loot[i]++;
        commit();return shop();
      case "use":return useGood(i);
      case "jobs":return jobs();
      case "job":
        item=-1;
        if(v.pending!=null)return reward(v.pending);
        if(v.jobs[i]===s.day)return toast("今天已经领过了，明天再来吧");
        task=i;progress=0;match=null;visit([0,7,4][i]);
        if(w&&i===1)Object.assign(w.pos,{x:-1.7,z:-13,yaw:Math.PI/2,pitch:0});
        if(w&&i===2)Object.assign(w.pos,{x:.35,z:-11.8,yaw:-.37,pitch:-.23});
        return toast(["点扫帚，把三处积雪扫掉","按顺序贴上联、下联和横批","找戴红领巾的小鸡，靠近后抱起来"][i]);
      case "bless":
        if(v.pending==null)return;
        v.greeting=i;v.hello=i;commit();return envelope(v.pending);
      case "claim":{
        if(v.pending!==i||v.jobs[i]===s.day||v.greeting==null)return;
        const amount=[8,12,16][i];
        pay(amount);record(amount);s.earned=round(s.earned+amount);v.jobs[i]=s.day;
        v.pending=null;v.greeting=null;commit();fx.play("",.36,.08,550,1150);
        return menu("收到 "+amount+" 元红包",hint(["好孩子，过年好！","福气来啦，祝你快快长大！"][v.hello||0])+
          hint("妈妈：「压岁钱先给妈妈保管？」")+button("bank","看看怎么保管")+button("jobs","接着帮忙"));
      }
      case "bank":return bank();
      case "hide":case "mom":{
        if(s.money<=0)return toast("兜里没有零钱啦");
        const n=action==="hide"?Math.min(s.money,10):Math.ceil(s.money*5)/10;
        const k=action==="hide"?"hidden":"mom";
        pay(-n);v[k]=round(v[k]+n);if(k==="hidden")v.saved=true;
        commit();return bank();
      }
      case "take":case "back":{
        const k=action==="take"?"hidden":"mom";
        pay(v[k]);v[k]=0;commit();return bank();
      }
      case "friend":return friends();
      case "join":v.friend=!v.friend;lastHint=t;commit();close();return toast(v.friend?"小虎：走呀，我跟着你！":"小虎回村口了");
      case "tip":if(v.friend)return visit(6);return;
      case "duo":case "spark":case "heart":
        if(!v.friend||action==="heart"&&!v.duet)return;
        close();if(action==="spark")unlock();else showUntil=t+5;
        duet=action==="spark"?1:action==="duo"?2:3;
        if(w)w.pos.pitch=.12;return;
      case "match":
        if(!v.friend)return;
        visit(2);match={type:i,round:0,me:0,other:0,at:t};task=-1;return toast("看准金色区域，点按钮出手！");
      case "time":return menu("一起守岁",hint(phase()+" · 倒数十声，新年到。准备好鸿运满天，就能写下自己的祝福。")+
        button("eve","去村口倒计时","red")+button("later","等到傍晚")+button("dawn","睡到明早")+button("wish","预约文字烟花 · 鸿运满天"));
      case "wish":return wish();
      case "eve":case "later":case "dawn":{
        const goal=action==="eve"?409:action==="later"?222:600;
        if(goal<=clock)return toast("今天已经过了这个时辰，睡一晚再来吧");
        if(w)Object.assign(w.pos,{x:0,z:-23.4,yaw:0,pitch:.34});
        close();advance(goal-clock);commit();return;
      }
      case "goals":return menu("隐藏成就",goals().map(([n,a,b])=>'<div class="nyRow"><b>'+n+'</b><span>'+(a>=b?"已达成":a+" / "+b)+'</span></div>').join("")+
        hint("买齐十二种鞭炮，藏钱，听五位大人批评，互动并在雪人处放炮，小卖铺累计消费 500 元，写字放烟花，找齐八处年俗。"));
      case "card":return card();
      case "cancel":task=-1;match=null;item=-1;showUntil=0;return;
    }
  }
  function reward(i){
    menu("给长辈拜个年",hint(errands[i]+" · 已完成")+button("bless:0","祝您身体健康，万事如意！")+button("bless:1","福星高照，岁岁平安！"));
  }
  function work(){
    if(w){
      const [x,z]=[[-1.63,-.4],[-5.7,-13],[2,-16]][task];
      if(Math.hypot(w.pos.x-x,w.pos.z-z)>(task===1?5:3.3))
        return toast(task===2?"沿街往鞭炮摊走，找戴红领巾的小鸡":"走回任务地点再帮忙吧");
    }
    progress++;fx.play("crack",.12,.042);
    if(task===0)effect(0,-1.6,-.4,"#ffffff");
    if(progress<[3,3,1][task])return;
    v.pending=task;task=-1;commit();reward(v.pending);
  }
  const gauge=()=>Math.sin((t-match.at)*3.6+1.25);
  function compete(){
    if(match.end||match.round&&t-match.at<.32)return;
    const limit=match.type?30:10,score=round((1-Math.abs(gauge())*.84)*limit),other=round((.4+Math.random()*.5)*limit);
    match.me=round(match.me+score);match.other=round(match.other+other);match.round++;
    match.at=t;match.score=score;match.rival=other;
    if(match.type){
      fx.festival(false,.32,.62-.015*score);
      fx.festival(false,.68,.62-.015*other);
    }
    toast("你 "+score+(match.type?" 米":" 分")+"　小虎 "+other+(match.type?" 米":" 分"));
    if(match.round===3)match.end=t+1.25;
  }
  let duet=0,lastPhase="",lastHint=-60;
  function tick(now,dt){
    t=now;clock=s.clockT%600;
    const field=$("veil").hidden;
    if(village)village.frame(t,dt,v,clock,task,progress);
    const phaseName=phase();
    if(phaseName!==lastPhase){
      lastPhase=phaseName;
      if(clock>=420&&clock<440&&v.celebrated!==Math.floor(s.clockT/600)){
        v.celebrated=Math.floor(s.clockT/600);commit();
      }
    }
    const countdown=clock>=410&&clock<420,midnight=clock>=420&&clock<432;
    const banner=$("nyClock");
    banner.hidden=!field||!(countdown||midnight);
    if(!banner.hidden)banner.textContent=countdown?"除夕 · "+Math.ceil(420-clock):"新年快乐 · 岁岁平安";
    if(!field){art.hidden=true;return;}
    art.hidden=false;
    if(v.friend&&!busy()&&t-lastHint>48){lastHint=t;toast("小虎：去"+outingSpots[(v.found.length+3)%8][0]+"那儿看看吧！");}
    near=-1;
    if(w){
      const p=w.pos;
      let best=3.25;
      outingSpots.forEach(([,x,z],j)=>{
        const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
        if(d<best&&(-dx*Math.sin(p.yaw)-dz*Math.cos(p.yaw))>.58*d){near=j;best=d;}
      });
    }
    if(match&&match.end&&t>=match.end){
      const m=match;match=null;
      menu(m.me===m.other?"打成平手":m.me>m.other?"你赢啦！":"小虎赢啦！",hint("三局合计 · 你 "+m.me+"　小虎 "+m.other)+button("match:"+m.type,"再来一局"));return;
    }
    const touch=$("nyTouch"),job=task>=0||!!match||item===3&&v.bites;
    $("nyCancel").hidden=!job||busy();
    touch.hidden=busy()||(!job&&near<0)||!!(match&&match.end);
    if(!touch.hidden)touch.textContent=match?(match.type?"升空":"扔雪球")+" · "+(match.round+1)+"/3":
      task===0?"扫雪 · "+progress+"/3":task===1?["贴上联","贴下联","贴横批"][progress]:
      task===2?(w&&Math.hypot(w.pos.x-2,w.pos.z+16)>3.3?"往小鸡靠近":"抱回小鸡"):item===3&&v.bites?"吃一颗 · "+v.bites:outingSpots[near][3];
    if(w&&clock>=260&&clock<410&&t-burstAt>12&&t>=showUntil){
      burstAt=t;duet=2;showUntil=t+1.6;
    }
    if(midnight||t<showUntil){
      const delay=midnight ? .49 : .82;
      if(t-burstAt>delay){
        burstAt=t;
        if(duet===2&&!midnight){
          fx.festival(false,.28,.29);
          fx.festival(false,.72,.22);
        }else{
        const special=duet===3&&!midnight;
        fx.festival(special,Math.random()*.56+.22,.18+Math.random()*.24);
        }
      }
    }
    paint();
  }
  function gripPoint(){
    const age=Math.min(3,t-itemAt);
    const x=innerWidth*.56,y=innerHeight*.68-Math.sin(age*1.03)*68;
    return [x,y];
  }
  function drawGrip(gear){
    if(![0,2,3].includes(item))return;
    const [x,y]=gripPoint(),u=Math.min(innerWidth/390,innerHeight/720);
    gear.hand(x+15*u,y+(item===2?148:68)*u,false,u,0,item===2?7:1);
  }
  function paint(){
    const W=innerWidth,H=innerHeight;
    const age=t-itemAt;
    if(item>=0&&item!==3&&age>3.2)item=-1;
    if(!fxList.length&&item<0&&task<0&&!match&&!(duet===1&&t<showUntil)){
      if(activeFrame)c.clearRect(0,0,W,H);
      activeFrame=false;return;
    }
    if(art.width!==W||art.height!==H){art.width=W;art.height=H;}
    c.clearRect(0,0,W,H);activeFrame=true;
    function oval(x,y,a,b,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,6.29);c.fill();}
    function line(x,y,a,b,width,color){c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
    fxList=fxList.filter(p=>{
      const a=t-p.born;
      if(a>1.65)return false;
      const q=w.projectPoint(p.x+p.dx*a,p.y+Math.max(.04,.35+p.vy*a-3*a*a),p.z+p.dz*a);
      c.globalAlpha=Math.min(1,(1.65-a)*2);
      if(q.visible)oval(q.x*W,q.y*H,4,2,p.color);
      if(p.kind===3)oval(W*(.5+.49*Math.sin(p.angle)),H*(a*.68+.13*Math.cos(p.angle)),17,13,"#fff9");
      c.globalAlpha=1;return true;
    });
    if(duet===1&&t<showUntil){
      for(const side of [-1,1]){
        const x=W*(.5+.19*side)+Math.cos(t*4)*27,y=H*.42+Math.sin(t*4)*32;
        line(W*(.5+.4*side),H*.85,x,y,3,"#7c5543");
        for(let j=0;j<23;j++){
          const r=12+26*Math.sin(t*27+j);
          line(x,y,x+r*Math.sin(j*7),y+r*Math.cos(j*7),1.5,j%2?"#ffb838":"#fff");
        }
      }
    }
    if(task===2&&w){
      const q=w.projectPoint(2,.97,-15.4);
      if(q.visible){
        c.textAlign="center";c.font="bold 15px sans-serif";c.fillStyle="#a11e12";
        c.fillRect(q.x*W-39,q.y*H-21,78,25);c.fillStyle="#fff4c9";
        c.fillText("咯咯哒！",q.x*W,q.y*H-3);
      }
    }
    if(task===0){
      for(let j=progress;j<3;j++)oval(W*(.25+.22*j),H*.61,43,14,"#f1faff");
      let x=W*(.23+.22*progress)+Math.sin(t*6)*34;
      line(x,H*.62,x+134,H*.94,8,"#af602f");
      for(let j=-6;j<=6;j++)line(x,H*.62,x+j*5,H*.56,4,"#ffca71");
    }
    if(task===1&&!w){
      c.textAlign="center";c.font="bold 18px serif";
      for(let j=0;j<2;j++){
        const x=W*(j?.21:.79);
        c.fillStyle=progress>j?"#b71e14":"#ffedc944";c.fillRect(x-16,H*.34,32,215);
        c.fillStyle="#ffe189";if(progress>j)Array.from(j?"福到人间万事兴":"春回大地千家暖").forEach((ch,k)=>c.fillText(ch,x,H*.34+28+k*28));
      }
    }
    if(match){
      const y=H*.35;
      line(W*.19,y,W*.81,y,15,"#331c2ad9");line(W*.445,y,W*.555,y,15,"#ffbb36");
      oval(W*(.5+.31*gauge()),y,7,12,"#fff");
      const f=(t-match.at)/.86;
      if(match.round&&f<1&&!match.type)for(const side of [-1,1]){
        const err=(10-(side<0?match.score:match.rival))*.021;
        oval(W*(.5+side*(.28*(1-f)+err*f)),H*(.7-.23*f-.19*Math.sin(f*Math.PI)),15-10*f,15-10*f,"#fff");
      }
    }
    if(item<0)return;
    const [x,y]=gripPoint();
    if(item===0){
      for(let j=-2;j<=2;j++){
        line(x+j*6,y,x+j*6+7,y+51,6,j%2?"#ff9736":"#b83313");
        for(let k=0;k<6;k++)oval(x+j*6+k,y+6+k*7,1,2,"#ffe594");
      }
      for(let j=0;j<6;j++)oval(x-20+j*13,y-22-(age*54+j*6)%62,7,11,"#fff6");
    }
    if(item===1){
      const r=8+Math.min(1,age*.5)*88;
      if(age<2.4){oval(x,y,r,r,"#ff96c4b3");oval(x-r*.34,y-r*.34,r*.22,r*.13,"#fff9");}
      else for(let j=0;j<16;j++)oval(x+Math.cos(j*7)*age*47,y+Math.sin(j*7)*age*47,5,6,"#ff86ae");
    }
    if(item===2){
      line(x,y,x,y+54,24,"#b2ffe6ca");line(x,y+51,x,y+154,54,"#cefff3dd");line(x,y+62,x,y+132,43,"#f69318");
      line(x,y+74,x,y+112,51,"#b52812");line(x-18,y+60,x-18,y+125,3,"#fff7");
      c.font="bold 14px serif";c.fillStyle="#fff5bd";c.textAlign="center";c.fillText("汽水",x,y+98);
      for(let j=0;j<18;j++)oval(x+Math.sin(j*9)*16,y+60-(age*85+j*17)%139,3,3,"#fff");
    }
    if(item===3){
      line(x,y+44,x,y-132,4,"#e2ad65");
      for(let j=0;j<v.bites;j++){oval(x,y-j*27,14,15,"#c41d15");oval(x-4,y-j*27-5,6,4,"#fff2af");}
    }
    if(item===4){
      c.save();c.translate(x+Math.sin(age*3)*51,H*.8-age*H*.27);c.scale(1-age*.16,1-age*.16);
      line(0,0,0,77,5,"#ffe09d");c.rotate(age*28);line(-72,0,72,0,11,"#e95520");oval(0,0,8,8,"#ffe888");c.restore();
    }
  }
  return {handle,tick,drawGrip,purchase,record,fire,trouble,hideHands:()=>item>=0&&item<5||!!match||task>=0||duet===1&&t<showUntil,
    dawn(){v.morning=true;v.pending=null;v.greeting=null;},snow(){interact(0,true);},
    shot(){v.lit++;save();}};
}
