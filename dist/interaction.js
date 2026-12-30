"use strict";
// Centralise proximity ranking so one gesture never targets two neighbours.
function villageInteractions(w,s,v){
  const jobs=[-1,-1,0,2,-1,1],names=["老周","小虎","刘奶奶","二婶","李叔","孙爷爷"];
  const sites=[[-1.63,-.4],[-5.7,-13],[2,-16]];
  const distance=(x,z)=>Math.hypot(w.pos.x-x,w.pos.z-z);
  function route(i){
    const [x,z]=sites[i],p=w.pos,d=distance(x,z);
    const a=Math.atan2(p.x-x,p.z-z)-p.yaw;
    return {far:d>(i===1?5:3.3),text:"↑↖←↙↓↘→↗"[(Math.round(a*4/Math.PI)+16)%8]+" "+d.toFixed(1)+" 米"};
  }
  function job(i){
    const who=["刘奶奶","孙爷爷","二婶"][i];
    if(v.pending!=null)return [["刘奶奶","孙爷爷","二婶"][v.pending]+"的活儿已完成\n"+(v.greeting==null?"点这里选吉祥话，再拆红包 ›":"点这里拆红包 ›"),"job:"+v.pending];
    if(v.jobs[i]===s.day)return [who+"：今天辛苦啦！红包已领\n点这里看看还有谁需要帮忙 ›","jobs"];
    return [who+" · "+["扫三处积雪","贴上联、下联和横批",v.scattered?"把吓跑的鸡找回来":"找戴红领巾的小鸡"][i]+
      "\n"+(v.steps[i]?"继续帮忙 "+v.steps[i]+"/3":"点这里接任务")+" · 拜年领 "+[8,12,16][i]+" 元 ›","job:"+i];
  }
  function choose(near,focus){
    const p=w.pos;
    let winner=null,best=Infinity;
    function offer(x,z,limit,kind,id){
      const d=distance(x,z),dot=((p.x-x)*Math.sin(p.yaw)+(p.z-z)*Math.cos(p.yaw))/(d||1);
      if(d>limit||dot<.58&&(d>1.1||kind==="door"))return;
      const score=d*(1+5*(1-dot));
      if(score<best){best=score;winner={kind,id,d};}
    }
    const door=w.nearDoor();
    if(w.atDoor(door))return {kind:"door",id:door,d:distance(door.x,door.z)};
    if(near>=0&&near===focus)return {kind:"spot",id:near};
    outingSpots.forEach(([,x,z],i)=>offer(x,z,3.25,"spot",i));
    w.village.people.forEach((n,i)=>{
      if(i!==1||!v.friend)offer(n.x,n.z,3.5,"person",i);
    });
    if(door)offer(door.x,door.z,Infinity,"door",door);
    for(const p of w.woodpiles)offer(p.x,p.z,2.75,"station","wood");
    for(const key of ["brick","stand"]){
      const a=w.spot(key);if(a)offer(a[0],a[2],2.75,"station",key);
    }
    if(w.village.dog)offer(w.village.dog.x,w.village.dog.z,2.55,"dog",0);
    return winner;
  }
  function describe({kind,id}){
    if(kind==="person"){
      if(v.upset[id])return [names[id]+"还在生气，点这里道歉 ›","sorry:"+id];
      if(jobs[id]>=0)return job(jobs[id]);
      if(id===0)return ["老周 · 鞭炮摊\n选一种喜欢的炮，点价格购买 ›","go:stall"];
      if(id===1)return ["小虎：一起去玩吧！\n点这里邀请同行，能一起放烟花、比赛 ›","friend"];
      return ["李叔：过牌坊往右，下雪坡就到冰面\n点这里去河边找冰车 ›","bankSide"];
    }
    if(kind==="door")return [id.name+" · "+({cafe:"进屋玩排雷、翻翻乐",own:"进屋看账单或出门拜年",shop:"进店选商品",stall:"找老周买鞭炮"}[id.kind]||"敲门拜年，选句吉祥话")+" ›","go:enter"];
    if(kind==="station")return id==="wood"?["柴火垛 · 当心起火，会扣压岁钱 ›","go:wood"]:["砖台 · 选好烟花放上去，再划火柴 ›","go:"+id];
    if(kind==="dog")return ["小狗怕炮响 · 去冰面找它和小虎推车 ›","bankSide"];
  }
  return {choose,describe,job,route,names,jobs};
}
