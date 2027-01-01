"use strict";
// No browser persistence fallback inside the mini tool. Only the Pages build
// injects previewStore. Release settings are not inferred from SDK presence.
const NewYearHost=(()=>{
  const xhs=window.xhs, api=xhs&&xhs.miniTool;
  const rewardPublished=false;
  let version=0,pending=false,layoutSeq=0;
  function parse(info){
    const raw=info&&info.miniToolEnv&&info.miniToolEnv.buildVersion;
    return /^[1-9]\d{6,}$/.test(String(raw))&&Number.isSafeInteger(Number(raw))?Math.floor(Number(raw)/1000):0;
  }
  function has(method,min){
    return !!(version>=min&&api&&typeof api[method]==="function");
  }
  function limit(promise,ms){
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error("timeout")),ms);
      Promise.resolve(promise).then(r=>{clearTimeout(timer);resolve(r);},e=>{clearTimeout(timer);reject(e);});
    });
  }
  async function layout(){
    if(!has("getWindowInfo",9490))return;
    const seq=++layoutSeq;
    try{
      const info=await limit(api.getWindowInfo(),1500);
      if(seq!==layoutSeq||!info.safeArea)return;
      const buttons=info.menuButtons||{},valid=r=>r&&r.width>0&&r.height>0&&Number.isFinite(r.bottom);
      const rects=valid(buttons.capsule)?[buttons.capsule]:[buttons.back,buttons.me,buttons.share].filter(valid);
      const top=rects.reduce((v,r)=>Math.max(v,r.bottom),info.safeArea.top||0);
      const capsule=valid(buttons.capsule);
      const target=capsule?buttons.capsule:buttons.me;
      const game=document.getElementById("game");
      game.classList.toggle("authorButton",!capsule&&!!valid(target));
      const x=valid(target)&&Number.isFinite(target.left)?target.left+target.width*(capsule ? .25 : .5):innerWidth-78;
      game.style.setProperty("--followX",Math.max(12,Math.min(innerWidth-12,x))+"px");
      const bottom=info.windowHeight-info.safeArea.bottom;
      const style=document.getElementById("game").style;
      if(top>=0&&top<innerHeight/2)style.setProperty("--safeT",top+"px");
      if(bottom>=0&&bottom<innerHeight/2)style.setProperty("--safeB",bottom+"px");
      const edge=info.gestureArea&&info.gestureArea.right;
      style.setProperty("--gesture",edge>0&&edge<innerWidth/3?edge+"px":"0px");
    }catch(e){/* CSS env() remains active */}
  }
  const ready=(async()=>{
    version=parse(xhs&&xhs.launchOptions);
    if(!version&&api&&typeof api.getLaunchOptions==="function"){
      try{version=parse(await limit(api.getLaunchOptions(),900));}catch(e){}
    }
    layout();
  })();
  window.addEventListener("resize",layout);
  function supports(kind){
    if(kind==="comment")return has("interactionOpenApi",9490);
    if(kind==="share")return has("share",9530);
    if(kind==="reward")return rewardPublished&&has("rewardAuthor",9533);
    return false;
  }
  async function invoke(kind,save,notify,content){
    if(pending||!supports(kind))return;
    pending=true;
    try{
      if(kind==="comment"){
        if(!await limit(save(),4000))return notify("进度未保存，暂不离开游戏");
        const r=await limit(api.interactionOpenApi({payload:{action:"post_comment",content},saveToAlbum:false}),12000);
        if(!r||!r.routed)notify("评论区未打开，请稍后再试");
      }else if(kind==="share"){
        await limit(api.share({type:"card"}),30000);
      }else if(kind==="reward"){
        await limit(api.rewardAuthor(),60000);
      }
    }catch(e){
      notify(kind==="share"?"分享未打开，请在小红书全屏中重试":kind==="reward"?"赞赏面板未确认，请以小红书记录为准":"暂时无法打开评论区，进度保留在游戏中");
    }finally{pending=false;}
  }
  function vibrate(){
    if(has("vibrateShort",9500))Promise.resolve().then(()=>api.vibrateShort({type:"heavy"})).catch(()=>{});
    else if(!xhs&&navigator.vibrate)navigator.vibrate([35,24,14]);
  }
  return {native:!!xhs,ready,has,supports,invoke,vibrate,layout};
})();
