/* GitHub Pages only. The mini tool uses xhs.miniTool storage. */
window.previewStore = {
  read() {
    try {
      return localStorage.getItem("newyear-v3");
    } catch (e) {
      return null;
    }
  },
  write(data) {
    try {
      localStorage.setItem("newyear-v3", data);
    } catch (e) {
      return false;
    }
    return true;
  },
};

// A disposable Pages walkthrough. The mini tool and regular save are untouched.
if(new URLSearchParams(location.search).get("demo")==="stall"){
  window.previewStore.read=()=>JSON.stringify({
    day:1,clockT:340,clockAbs:340,money:200,walkthrough:"done",sel:1,
    bag:[1,5,0,0,0,0,0,0,0,0,0,0],visits:[0,0],outing:{tutorial:true}
  });
  window.previewStore.write=()=>true;
  const begin=document.getElementById("begin");
  begin.textContent="去老周摊前试玩";
  document.querySelector("#startArea p").textContent="临时试玩 · 200 元压岁钱 · 不写入存档";
  begin.addEventListener("click",()=>{
    function enter(){
      const w=window.__ny.world();
      if(!w){if(!document.getElementById("cover").hidden)requestAnimationFrame(enter);return;}
      Object.assign(w.pos,{x:-1.35,z:-18.45,yaw:-1.41,pitch:-.07});
    }
    requestAnimationFrame(enter);
  },{once:true});
}
