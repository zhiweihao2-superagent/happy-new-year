"use strict";
// Same scene, lighting and camera as the player's courtyard.
function courtyardPot(parent){
 const T=THREE,cos=Math.cos,sin=Math.sin;
const tex=new T.TextureLoader().load('assets/intro-night.webp');
tex.mapping=T.EquirectangularReflectionMapping;
// Brushed steel with a silver sky, snow bounce and narrow reflected window strips.
const mat=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{yard:{value:tex}},
 vertexShader:`
 varying vec3 N,V,P;
 void main(){
   vec4 mv=modelViewMatrix*vec4(position,1.);
   V=-mv.xyz; N=normalMatrix*normal; P=position;
   gl_Position=projectionMatrix*mv;
 }`,
 fragmentShader:`
 uniform sampler2D yard;
 varying vec3 N,V,P;
 void main(){
   vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
   vec3 v=normalize(V);
   vec3 r=(vec4(reflect(-v,n),0.)*viewMatrix).xyz;
   float a=atan(r.x,r.z);
   vec3 env=texture2D(yard,vec2(fract(.5+a*.159155),.51+.43*r.y)).rgb;
   float sky=smoothstep(-.13,.26,r.y);
   float snow=1.-smoothstep(-.48,-.05,r.y);
   float strip=pow(abs(cos(a*2.5+.6)),18.);
   float edge=pow(1.-clamp(dot(n,v),0.,1.),3.);
   float grain=mix(P.y,length(P.xz),smoothstep(.35,.7,abs(normalize(P).y)));
   float brush=.017*sin(grain*545.)+.012*sin(grain*938.);
   float grey=.23+sky*.43+snow*.49+strip*.26+.12*sin(a*5.)+brush;
   vec3 silver=vec3(.96,.99,1.04)*grey+env*.19+edge*.19;
   silver+=vec3(1.,.88,.69)*pow(max(dot(r,normalize(vec3(-.5,.65,.4))),0.),38.);
   gl_FragColor=vec4(silver,1.);
 }`
});
const pot=new T.Group();parent.add(pot);pot.rotation.x=Math.PI;pot.scale.setScalar(.42);
function part(geo,x,y,z,m=mat){
 const a=new T.Mesh(geo,m);a.position.set(x,y,z);pot.add(a);return a;
}
const path=[[.001,.37],[.4,.37],[.55,.38],[.58,.405],[.63,.405],[.66,.37],[.7,.36],[.76,.31],[.8,.24],[.84,.14],[.88,0],[.92,-.16],[.94,-.29],[.97,-.31],[1,-.33],[1,-.36],[.97,-.38],[.94,-.37],[.92,-.33],[.89,-.16],[.85,0],[.81,.14],[.76,.24],[.71,.3],[.64,.33],[.001,.33]];
const body=part(new T.LatheGeometry(path.map(p=>new T.Vector2(...p)),112),0,0,0);
const p=body.geometry.attributes.position,base=p.array.slice();
const dark=mat;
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
// IDs match game.js and MODELS.buildItem. Powers are arcade points.
const potPowers=[
 {id:0,power:6,tag:"轻弹"},{id:2,power:10,tag:"旋转"},{id:3,power:12,tag:"左右摆"},
 {id:5,power:20,tag:"二段跳"},{id:6,power:24,tag:"连击"}
];
function potPower(combo){return potPowers.reduce((sum,p)=>sum+(combo.includes(p.id)?p.power:0),0)}
function potRun(combo,ammo){
 const power=potPower(combo),double=combo.includes(5),chain=combo.includes(6);
 const pulses=double?[[.62,4]]:[];
 if(chain)for(let i=0;i<5;i++)pulses.push([.21+i*.16,.8]);
 pulses.sort((a,b)=>a[0]-b[0]);
 return {id:combo[0],boosts:0,relay:ammo>0,name:"组合炮",challenge:true,height:0,time:0,turns:0,
  speed:Math.sqrt(6*power),spin:3+power*.032+(combo.includes(2)?4:0),drift:combo.includes(3)?1.1:.24,damage:.16+power*.005,
  hitAt:-1,hop:0,
  bounce(){
    this.hits++;this.hitAt=this.time;
    // Reverse a falling pot and add a short visible upward kick on every hit.
    this.speed=Math.min(20,Math.max(3.5,this.speed+1.45));
    this.spin+=.17;
  },
  x:0,y:0,peak:0,angle:0,ammo,hits:0,next:0,steps:0,
  step(elapsed){
   const dt=1/120;
   while(!this.landed&&this.steps+1<=elapsed*120){
    this.time=++this.steps*dt;
    while(pulses.length&&this.time>=pulses[0][0]){
      this.speed+=pulses.shift()[1];this.boosts++;
    }
    this.y+=this.speed*dt-5*dt*dt;this.speed-=10*dt;
    this.peak=Math.max(this.peak,this.y);
    this.angle+=this.spin*dt;
    const age=this.time-this.hitAt;
    this.hop=age<.24?Math.sin(Math.PI*age/.24)*.62:0;
    this.x=Math.min(1,Math.max(0,this.y)/4)*this.drift*Math.sin(this.time*2.4);
    if(this.y<=0){this.y=0;this.landed=true;this.damage=Math.min(.98,this.damage+.24+this.hits*.009)}
   }
  }
 };
}
