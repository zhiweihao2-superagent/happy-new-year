"use strict";
// Same scene, lighting and camera as the player's courtyard.
function courtyardPot(parent){
 const T=THREE,cos=Math.cos,sin=Math.sin;
const tex=new T.TextureLoader().load('assets/intro-night.webp');
tex.mapping=T.EquirectangularReflectionMapping;
const mat=new T.MeshStandardMaterial({color:0xe8efff,metalness:.88,roughness:.24,envMap:tex,envMapIntensity:1.65,side:T.DoubleSide});
const pot=new T.Group();parent.add(pot);pot.rotation.x=Math.PI;pot.scale.setScalar(.42);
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

 return dent;
}
function potBoard(canvas,stored,onChange){
 const ctx=canvas.getContext("2d"),W=320,H=320,R=138,pi=Math.PI,tau=pi*2,center=()=>160;
 let layout=stored.map(a=>a.slice()),selected=0,drag=null;
 const names=['金龙','春雷','福星'];
 function update(){
  ctx.clearRect(0,0,W,H);board();onChange(layout,names[layout[selected][3]])
 }
function ring(x,y,r,color,fill){
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=.014;ctx.stroke()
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

 function coords(e){
   const r=canvas.getBoundingClientRect();
   return [((e.clientX-r.left)/r.width-.5)*W/R,((e.clientY-r.top)/r.height-.5)*H/R];
 }
 canvas.onpointerdown=e=>{
   const [x,y]=coords(e),i=layout.findIndex(([u,v])=>Math.hypot(u-x,v-y)<.27);
   if(i<0)return;
   selected=i;drag=e.pointerId;canvas.setPointerCapture(drag);update()
 };
 canvas.onpointermove=e=>{
   if(e.pointerId!==drag)return;
   let [u,v]=coords(e);const k=Math.max(1,Math.hypot(u,v)/.77);
   u/=k;v/=k;
   if(layout.some(([x,y],i)=>i!==selected&&Math.hypot(x-u,y-v)<.42))return;
   layout[selected][0]=u;layout[selected][1]=v;update()
 };
 canvas.onlostpointercapture=()=>{drag=null};
 update();
 return n=>{
   const a=layout[selected];
   if(n)a[2]=(a[2]+n+16)%16;
   else a[3]=(a[3]+1)%3;
   update()
 }
}
// A fixed simulation step keeps the same board reproducible across screen refresh rates.
function potRun(layout){
 const pi=Math.PI,sin=Math.sin,cos=Math.cos;
 let power=0,twist=0,side=0;
 layout.forEach(([u,w,a,k],i)=>{
  const dir=a*pi/8,strength=[1.13,1.02,.93][k];
  power+=strength*(.69+.31*cos(dir))*(.85+.15*cos(4*u-3*w+k));
  side+=sin(dir)*.55+u*.32;
  twist+=sin(dir+u*3+w)+[.3,.8,.1][k];
 });

 return {id:3,name:"新春福阵",challenge:true,height:0,time:0,turns:0,
  speed:7+power*4,spin:2.5+twist,drift:side,damage:Math.min(.6,.14+Math.abs(twist)*.07+power*.055),
  x:0,y:0,peak:0,angle:0,ammo:50,hits:0,next:0,steps:0,
  step(elapsed){
   const dt=1/120;
   while(!this.landed&&this.steps+1<=elapsed*120){
    this.time=++this.steps*dt;
    this.y+=this.speed*dt-5*dt*dt;this.speed-=10*dt;
    this.peak=Math.max(this.peak,this.y);
    this.angle+=this.spin*dt;
    this.x=Math.min(1,Math.max(0,this.y)/4)*(.72*Math.sin(this.time*2.4+this.drift)+this.drift*.24);
    if(this.y<=0){this.y=0;this.landed=true;this.damage=Math.min(.98,this.damage+.24+this.hits*.009)}
   }
  }
 };
}
