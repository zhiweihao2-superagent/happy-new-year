"use strict";
(()=>{
const $=id=>document.getElementById(id),T=THREE,pi=Math.PI,tau=2*pi,
 clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),sin=Math.sin,cos=Math.cos;
const gl=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),
 cam=new T.OrthographicCamera(-1,1,1,-1,.01,3000),fx=$('fx'),ctx=fx.getContext('2d');
$('stage').appendChild(gl.domElement);
cam.position.z=1000;
const tex=new T.TextureLoader().load('intro-night.webp');
tex.mapping=T.EquirectangularReflectionMapping;
const mat=new T.MeshStandardMaterial({color:0xe8efff,metalness:.88,roughness:.24,envMap:tex,envMapIntensity:1.65,side:T.DoubleSide});
const pot=new T.Group();scene.add(pot);
function part(geo,x,y,z,m=mat){
 const a=new T.Mesh(geo,m);a.position.set(x,y,z);pot.add(a);return a;
}
const path=[[.001,.37],[.4,.37],[.55,.38],[.58,.405],[.63,.405],[.66,.37],[.7,.36],[.76,.31],[.8,.24],[.84,.14],[.88,0],[.92,-.16],[.94,-.29],[.97,-.31],[1,-.33],[1,-.36],[.97,-.38],[.94,-.37],[.92,-.33],[.89,-.16],[.85,0],[.81,.14],[.76,.24],[.71,.3],[.64,.33],[.001,.33]];
const body=part(new T.LatheGeometry(path.map(p=>new T.Vector2(...p)),112),0,0,0);
const p=body.geometry.attributes.position,base=p.array.slice();
const dark=new T.MeshStandardMaterial({color:0x748294,metalness:.84,roughness:.38,envMap:tex});
const ears=[];
for(const side of [-1,1]){
 const pts=[[.9,-.29],[1.19,-.3],[1.3,-.24],[1.31,.24],[1.19,.3],[.9,.29]].map(([x,z])=>new T.Vector3(x*side,-.16,z));
 ears.push(part(new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.045,10),0,0,0,dark));
 for(const z of [-.29,.29])part(new T.SphereGeometry(.07,10,8),.88*side,-.16,z);
}
function dent(n){
 for(let i=0;i<p.count;i++){
  const x=base[3*i],y=base[3*i+1],z=base[3*i+2],a=Math.atan2(z,x),r=Math.hypot(x,z);
  const fold=.12*sin(5*a+2*y)+.06*cos(9*a-y)-.29*Math.exp(-10*((x-.32)**2+(z-.8)**2));
  const k=1+n*fold*r;
  p.setXYZ(i,x*k,y+n*(r*.14*sin(4*a)-.32*Math.exp(-5*((x+.25)**2+(z-.1)**2))),z*k);
 }
 p.needsUpdate=true;body.geometry.computeVertexNormals();
 ears[0].rotation.z=.23*n;ears[1].rotation.z=-.36*n;
}
scene.add(new T.HemisphereLight(0xe4f2ff,0xe1b3a5,1.05));
function lamp(x,y,z,color,n){const l=new T.DirectionalLight(color,n);l.position.set(x,y,z);scene.add(l);return l}
lamp(-3,4,2,0xffefe2,1.85);lamp(2,1,-1,0xadcdff,2.1);lamp(.2,-1,1,0xffbd82,.8);
const blast=lamp(0,.2,1,0xffab48,0);
const gun=MODELS.buildItem(9,true);scene.add(gun);
gun.traverse(m=>{if(m.isMesh&&m.material.color){m.material=m.material.clone();m.material.color.multiplyScalar(.47)}});
let W,H,R,mode='setup',x,y,size,ax,ay,selected=0,layout,best=0,previous=null;
const presets=[[[0,-.6,0,0],[.6,.18,1,1],[-.6,.18,-1,2]],[[0,0,2,1],[.55,-.54,2,0],[-.55,.54,2,1]],[[0,-.65,0,2],[-.65,.3,0,2],[.65,.3,0,2]]];
const names=['金龙','春雷','福星'],titles=['迎春阵','风车阵','三星阵'];
let preset=0;
function reset(){layout=presets[preset].map(a=>a.slice());selected=0;label()}
function label(){$('rune').textContent=names[layout[selected][3]]+'炮 ↻';$('loadout').textContent=(preset<0?'自定阵':titles[preset])+' ⇄'}
reset();
function resize(){
 W=innerWidth;H=innerHeight;R=Math.min(W*.405,H*.184);
 cam.left=-W/2;cam.right=W/2;cam.top=H/2;cam.bottom=-H/2;cam.updateProjectionMatrix();
 const scale=Math.min(devicePixelRatio,1.6);gl.setPixelRatio(scale);gl.setSize(W,H);
 fx.width=W*scale;fx.height=H*scale;ctx.setTransform(scale,0,0,scale,0,0);
 ax=W/2;ay=.47*H;
 Object.assign($('shadow').style,{top:(H*.538+R*.25)+'px',width:1.96*R+'px',height:.87*R+'px'});
}
window.addEventListener('resize',resize);resize();
const center=()=>H*.505;
function change(m){
 mode=m;for(const id of ['setup','editor','flight','results'])$(id).hidden=id!==m;
 $('aim').hidden=m!=='flight';gun.visible=m==='flight';pot.visible=m!=='editor';
 $('brand').textContent=m==='flight'?'太平村 · 飞行高度':'太平村 · 新春试炼';
 $('title').textContent=m==='editor'?'自由布阵':m==='results'?peak.toFixed(2)+' 米':'一炮飞多高';
 $('hint').textContent=m==='setup'?'轻点下方点火，看锅飞多高':m==='editor'?'点中福砖后，可切换炮种':'';
 $('record').textContent='本场最佳　'+best.toFixed(2)+' 米';
}
function edit(){change('editor');label()}
$('loadout').onclick=()=>{preset=(preset+1)%3;reset()};
$('edit').onclick=edit;$('back').onclick=edit;
$('left').onclick=()=>rotate(-1);$('right').onclick=()=>rotate(1);
function rotate(n){layout[selected][2]+=n;preset=-1;label()}
$('rune').onclick=()=>{const a=layout[selected];a[3]=(a[3]+1)%3;rotate(0)};
$('reset').onclick=()=>{preset=0;reset()};
$('done').onclick=()=>{dent(0);change('setup')};
let audio;
function sound(freq,dur,volume,sweep=1){
 if(!audio)return;
 const t=audio.currentTime,g=audio.createGain(),o=audio.createOscillator();
 o.type='triangle';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*sweep,t+dur);
 g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(audio.destination);o.start();o.stop(t+dur)
}
let sparks=[];
function burst(X,Y,n){
 for(let i=0;i<n;i++){
  let a=Math.random()*tau,v=R*(.2+Math.random()*2.1);
  sparks.push([X,Y,v*cos(a),v*sin(a),.25+Math.random()*.75,['#fff8cc','#ffac38','#ff4c2f','#82e4ff'][i%4]])
 }
}
function ring(x,y,r,color,fill){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2;ctx.stroke()
}
function board(){
 ctx.save();ctx.translate(W/2,center());ctx.scale(R,R);
 ring(0,0,1,'#ffd789','#371425ee');ctx.lineWidth=.008;
 for(let i=0;i<12;i++){ctx.rotate(pi/6);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,1);ctx.strokeStyle='#ffcc6644';ctx.stroke()}
 for(const r of [.4,.76,.94]){ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke()}
 ctx.restore();
 layout.forEach(([u,v,a,k],i)=>{
  ctx.save();ctx.translate(W/2+R*u,center()+R*v);
  const b=R*.188;ctx.fillStyle='#49191b';ctx.fillRect(-b,-b*.76+6,b*2,b*1.52);
  ctx.fillStyle=['#c63619','#3a6b8d','#974174'][k];ctx.fillRect(-b,-b*.76,b*2,b*1.52);
  ctx.lineWidth=i===selected?4:1;ctx.strokeStyle=i===selected?'#fff3a3':'#d99b5f';ctx.strokeRect(-b,-b*.76,b*2,b*1.52);
  ctx.fillStyle='#fff6c2';ctx.font='bold '+b*.63+'px serif';ctx.textAlign='center';ctx.fillText(names[k],0,b*.22);
  ctx.rotate(a*pi/8);ctx.fillStyle='#ffdf6a';ctx.beginPath();ctx.moveTo(0,-1.53*b);ctx.lineTo(-.32*b,-b);ctx.lineTo(.32*b,-b);ctx.fill();ctx.restore()
 })
}
let tapPending=false,h,v,t,peak,spin,drift,damage,hits,ammo,fireAt,landed,drag=null,shot,bonus,initial,angle,acc=0;
function launch(){
 try{audio=audio||new AudioContext();audio.resume()}catch(_){}
 let power=0,twist=0,side=0;
 layout.forEach(([u,w,a,k],i)=>{
  const dir=a*pi/8,strength=[1.13,1.02,.93][k];
  power+=strength*(.69+.31*cos(dir))*(.85+.15*cos(4*u-3*w+k));
  side+=sin(dir)*.55+u*.32;
  twist+=sin(dir+u*3+w)+[.3,.8,.1][k];
 });
 initial=17+power*8;v=initial;drift=side;spin=2.5+twist;damage=clamp(.09+Math.abs(twist)*.07+power*.055,.14,.55);
 h=t=peak=hits=fireAt=acc=angle=bonus=0;ammo=50;drag=shot=null;tapPending=false;ax=W/2;ay=H*.45;
 change('flight');dent(damage);burst(W/2,H*.58,116);blast.intensity=6;sound(180,.59,.65,.15);sound(970,.24,.14,.18)
}
$('launch').onclick=$('retry').onclick=launch;
function settle(){
 bounceAt=time;landed=t;best=Math.max(best,peak);damage=Math.min(.99,damage+.25+hits*.008);dent(damage);
 burst(x,y+size*.35,55);sound(530,.55,.24,.72);sound(982,.44,.1,.9);
 drag=null;change('results');
 $('stats').innerHTML='<b>滞空 '+landed.toFixed(2)+' 秒　·　翻滚 '+Math.floor(Math.abs(angle)/tau)+' 圈</b><br>连射命中 '+hits+' 次　·　损坏 '+Math.round(damage*100)+'%'+
 (previous==null?'':'<br>比上局 '+(peak>=previous?'+':'')+(peak-previous).toFixed(2)+' 米');
 previous=peak
}
function move(e){
 if(e.pointerId!==drag)return;
 if(mode==='editor'){
  let u=(e.clientX-W/2)/R,w=(e.clientY-center())/R,k=Math.max(1,Math.hypot(u,w)/.77);
  u/=k;w/=k;
  if(layout.some(([a,b],i)=>i!==selected&&Math.hypot(a-u,b-w)<.42))return;
  layout[selected][0]=u;layout[selected][1]=w;rotate(0)
 }else if(mode==='flight'){ax=e.clientX;ay=e.clientY}
}
const surface=$('stage');
surface.onpointerdown=e=>{
 if(mode==='editor'){
  const i=layout.findIndex(([u,w])=>Math.hypot(W/2+R*u-e.clientX,center()+R*w-e.clientY)<.27*R);
  if(i<0)return;selected=i;label()
 }else if(mode!=='flight')return;
 drag=e.pointerId;surface.setPointerCapture(drag);if(mode==='flight'){move(e);tapPending=true}
};
surface.onpointermove=move;
surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=e=>{if(e.pointerId===drag)drag=null};
function position(){
 const rise=Math.min(1,h/25);
 x=W/2+W*.265*rise*sin(t*1.65+drift);y=H*(.538-rise*.107+.046*rise*sin(t*2.64));
 size=R*(.74-.47*rise);
}
function step(dt){
 t+=dt;h+=v*dt-5*dt*dt;v-=10*dt;angle+=spin*dt;peak=Math.max(h,peak);
 position();
 if(h<=0){h=0;settle();return}
 if((drag!==null||tapPending)&&ammo&&t>=fireAt){
  tapPending=false;
  fireAt=t+.115;ammo--;shot=[ax,ay,t];sound(656,.08,.08,.3);
  if(Math.hypot(ax-x,ay-y)<size*1.07){
   hits++;v+=.87;spin+=.08;burst(ax,ay,10);blast.intensity=1.8;
   if(hits%5===0)dent(Math.min(.85,damage+.008*hits))
  }
 }
}
let last=performance.now(),time=0;change('setup');
function draw(now){
 const dt=Math.min(.25,(now-last)/1000);last=now;time+=dt;
 ctx.clearRect(0,0,W,H);blast.intensity*=Math.exp(-12*dt);
 if(mode==='flight'){
  acc+=dt;while(acc>=1/120&&mode==='flight'){acc-=1/120;step(1/120)}
 }
 const flying=mode==='flight',rise=flying?Math.min(1,h/25):0;
 $('village').style.opacity=1-rise;
 $('shadow').style.opacity=mode==='editor'?0:1-Math.min(1,h/6||0);
 if(!flying){x=W/2;y=H*.538;size=R*.74}
 if(mode==='editor')board();
 if(flying){
  $('title').textContent=h.toFixed(2)+' 米';$('record').textContent='最高 '+peak.toFixed(2)+' 米　·　'+t.toFixed(2)+' 秒';
  $('ammo').textContent='加特林　'+ammo+' / 50　·　命中 '+hits;
  $('aim').style.left=ax+'px';$('aim').style.top=ay+'px';$('aim').classList.toggle('on',Math.hypot(ax-x,ay-y)<size*1.07);
  gun.position.set(W*.31,-H*.31,20);gun.scale.setScalar(R*.94);
  gun.rotation.set(-.66,0,Math.atan2(W*.81-ax,H*.81-ay),'ZXY');
  if(shot&&t-shot[2]<.09){
   ctx.strokeStyle='#ffda6e';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W*.81,H*.81);ctx.lineTo(shot[0],shot[1]);ctx.stroke()
  }
  if(Math.floor((t-dt)*1.6)!==Math.floor(t*1.6)&&rise>.8)burst(W*(.18+.64*Math.random()),H*(.22+Math.random()*.42),35)
 }
 pot.rotation.set(flying?.45+angle:.44+.035*sin(time*2),flying?t*2:sin(time*.8)*.37,flying?angle*.33:0);
 pot.position.set(x-W/2,H/2-y,0);pot.scale.setScalar(size);
 if(!flying&&mode!=='editor'){
  const bounce=mode==='results'?(time-bounceAt):10;
  pot.position.y+=R*.24*Math.abs(sin(bounce*13))*Math.exp(-bounce*3);
 }
 gl.render(scene,cam);
 for(const a of sparks){
  a[0]+=a[2]*dt;a[1]+=a[3]*dt;a[3]+=360*dt;a[4]-=dt;
  ctx.globalAlpha=clamp(a[4]*2,0,1);ctx.strokeStyle=a[5];ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(a[0]-a[2]*.034,a[1]-a[3]*.034);ctx.stroke()
 }
 ctx.globalAlpha=1;sparks=sparks.filter(a=>a[4]>0);
 requestAnimationFrame(draw)
}
let bounceAt=0;requestAnimationFrame(draw);
})();
