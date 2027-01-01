"use strict";
function buildVillage(host) {
  const T = window.THREE,
    renderer = new T.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: "low-power",
    });
  host.appendChild(renderer.domElement);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(74, 1, 0.045, 170);
  cam.rotation.order = "YXZ";
  const fill = new T.HemisphereLight(0xffebdf, 0xb9bce8, 0.82),
    sun = new T.DirectionalLight(0xffb885, 0.61);
  sun.position.set(-6, 7, -8);
  const flash = new T.PointLight(0xff8833, 0, 14),
    lamp = new T.PointLight(0xff6d18, 1.7, 5);
  lamp.position.set(0, 2, -5);
  const stallLight=new T.PointLight(0xffbe7b,.82,4.6);
  stallLight.position.set(2.72,2.12,-19.3);
  scene.add(fill, sun, flash, lamp,stallLight);
  scene.fog = new T.FogExp2(0xa8989c, 0.022);
  const sky = new T.Mesh(
    new T.SphereGeometry(60, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: { value: 0 } },
      vertexShader:
        "varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir; uniform float night;
 void main(){vec3 d=normalize(dir);float h=max(0.,d.y);
 vec3 day=mix(vec3(.86,.82,.78),vec3(.62,.74,.92),smoothstep(.02,.5,h));
 vec3 sunset=mix(vec3(.62,.50,.46),vec3(.45,.42,.52),smoothstep(.03,.23,h));
 sunset=mix(sunset,vec3(.18,.22,.40),smoothstep(.13,.68,h));
 vec3 deep=mix(vec3(.20,.22,.36),vec3(.035,.05,.13),smoothstep(0.,.51,h));
 vec3 p=mix(day,mix(sunset,deep,smoothstep(.35,1.,night)),smoothstep(0.,.45,night));
 float star=fract(sin(dot(floor(d.xy*460.),vec2(27.1,73.7)))*4312.);
 p+=step(.9985,star)*.6*smoothstep(.2,.65,h);
 gl_FragColor=vec4(p,1.);}`,
    }),
  );
  scene.add(sky);
  let prev = null, worldTime = 0; // 纹理回调可能先于下方声明执行
  let seed = 33;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function canvas(size, draw) {
    let c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size);
    let map = new T.CanvasTexture(c);
    return map;
  }
  const brickMap = canvas(512, (c, n) => {
    c.fillStyle = "#875851";
    c.fillRect(0, 0, n, n);
    for (let y = 0; y < 16; y++)
      for (let x = -1; x < 8; x++) {
        let i = x * 64 + (y % 2) * 32,
          j = y * 32;
        c.fillStyle = ["#a45136", "#994738", "#aa5842", "#9e523c", "#8b4641"][
          Math.floor(rand() * 5)
        ];
        c.fillRect(i, j, 62, 30);
        c.fillStyle = "#edaf8655";
        c.fillRect(i, j, 62, 2);
        c.fillStyle = "#31111655";
        c.fillRect(i, j + 28, 62, 2);
      }
    for (let n = 0; n < 15000; n++) {
      c.fillStyle = rand() < 0.5 ? "#ffdfc91a" : "#33121a29";
      c.fillRect(rand() * 512, rand() * 512, 3, 2);
    }
  });
  const ice = canvas(512, (c, n) => {
    c.fillStyle = "#c7d2ee";
    c.fillRect(0, 0, n, n);
    for (let i = 0; i < 2400; i++) {
      c.fillStyle = rand() < 0.5 ? "#7077a212" : "#ffffff29";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n, rand() * 24, rand() * 6, 0, 0, 6.29);
      c.fill();
    }
  });
  ice.wrapS = ice.wrapT = T.RepeatWrapping;
  ice.repeat.set(9, 9);
  const fade = canvas(128, (c) => {
    let g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "white");
    g.addColorStop(0.4, "#ffffff6a");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });

  // 程序化材质纹理：木纹 / 石面 / 雪面 / 瓦顶，与生图贴图统一夜晚色调
  const woodMap = canvas(256, (c, n) => {
    c.fillStyle = "#6e4630"; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) {
      c.strokeStyle = i % 2 ? "#59351f88" : "#86603f88";
      c.lineWidth = 1 + rand() * 3;
      c.beginPath();
      let y = rand() * n;
      c.moveTo(0, y);
      c.bezierCurveTo(n * 0.3, y + rand() * 8 - 4, n * 0.7, y + rand() * 8 - 4, n, y);
      c.stroke();
    }
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = rand() < 0.5 ? "#2e1a0e22" : "#c99a6a22";
      c.fillRect(rand() * n, rand() * n, 3, 1.5);
    }
  });
  const stoneMap = canvas(256, (c, n) => {
    c.fillStyle = "#7d766f"; c.fillRect(0, 0, n, n);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) {
      c.fillStyle = ["#8a8178", "#756c64", "#948a7e", "#6d645c"][Math.floor(rand() * 4)];
      c.beginPath();
      c.ellipse(x * 86 + 43 + rand() * 8, y * 64 + 32, 40, 29, 0, 0, 6.29);
      c.fill();
    }
    for (let i = 0; i < 9000; i++) {
      c.fillStyle = rand() < 0.5 ? "#3a342e26" : "#e8e2d626";
      c.fillRect(rand() * n, rand() * n, 2.5, 2);
    }
    for (let i = 0; i < 26; i++) { // 雪渍
      c.fillStyle = "#dfe8f455";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n, 12 + rand() * 30, 5 + rand() * 9, rand(), 0, 6.29);
      c.fill();
    }
  });
  const snowMap = canvas(256, (c, n) => {
    c.fillStyle = "#dde6f2"; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 260; i++) {
      c.fillStyle = rand() < 0.5 ? "#b9c6dc33" : "#ffffff40";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n, 8 + rand() * 34, 4 + rand() * 12, rand() * 3, 0, 6.29);
      c.fill();
    }
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = "#ffffff66";
      c.fillRect(rand() * n, rand() * n, 1.4, 1.4);
    }
  });
  const roofMap = canvas(256, (c, n) => {
    c.fillStyle = "#4c3a3c"; c.fillRect(0, 0, n, n);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      c.fillStyle = ["#5a4446", "#463336", "#635052", "#3f3036"][Math.floor(rand() * 4)];
      c.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
      c.fillStyle = "#dfe8f438";
      c.fillRect(x * 32 + 1, y * 32 + 1, 30, 5);
    }
    for (let i = 0; i < 6000; i++) {
      c.fillStyle = rand() < 0.5 ? "#1e141826" : "#cbb8b022";
      c.fillRect(rand() * n, rand() * n, 2.5, 2);
    }
  });
  for (const t of [woodMap, stoneMap, snowMap, roofMap]) {
    t.wrapS = t.wrapT = T.RepeatWrapping;
  }
  // 隔墙/院墙写实材质：小砖+灰浆+风化水渍+雪渍，比例按真实砖尺寸
  const wallMap = canvas(512, (c, n) => {
    c.fillStyle = "#6f5a52"; c.fillRect(0, 0, n, n);
    for (let y = 0; y < 24; y++)
      for (let x = -1; x < 8; x++) {
        let i = x * 64 + (y % 2) * 32, j = y * 21.33;
        c.fillStyle = ["#8a5546", "#7d4c3e", "#935f4c", "#74463a", "#85584a"][
          Math.floor(rand() * 5)];
        c.fillRect(i + 1, j + 1, 62, 19.3);
        c.fillStyle = "#e8c39a33"; c.fillRect(i + 1, j + 1, 62, 2);
        c.fillStyle = "#2a161133"; c.fillRect(i + 1, j + 17, 62, 3);
      }
    for (let i = 0; i < 40; i++) { // 风化水渍
      c.fillStyle = i % 2 ? "#3d2c2640" : "#cbb49a2e";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n, 14 + rand() * 46, 30 + rand() * 80, 0, 0, 6.29);
      c.fill();
    }
    for (let i = 0; i < 22; i++) { // 雪渍
      c.fillStyle = "#e6edf74d";
      c.beginPath();
      c.ellipse(rand() * n, rand() * n * 0.5, 18 + rand() * 42, 5 + rand() * 10, 0, 0, 6.29);
      c.fill();
    }
    for (let i = 0; i < 12000; i++) {
      c.fillStyle = rand() < 0.5 ? "#24141826" : "#f0d8bc22";
      c.fillRect(rand() * n, rand() * n, 2.5, 2);
    }
  });
  // Soot under the eaves and damp mortar at the foot of the wall.
  const masonry=wallMap.image.getContext("2d");
  const wash=masonry.createLinearGradient(0,0,0,512);
  for(const [stop,color] of [[0,"#1c1114a6"],[.19,"#31202700"],[.69,"#22243800"],[1,"#232131a8"]])
    wash.addColorStop(stop,color);
  masonry.fillStyle=wash;masonry.fillRect(0,0,512,512);
  wallMap.wrapS = wallMap.wrapT = T.RepeatWrapping;
  wallMap.repeat.set(2, 1);
  // 生图景物贴图（雪地路面 / 冰河），镜像平铺防接缝
  const tintMats = []; // 随黄昏->夜晚统一压暗的材质 {mat, base:Color, night:倍率}
  const radiance={value:new T.Color(0)},origin={value:flash.position};
  function reflectBurst(shader){
    shader.uniforms.burstColor=radiance;shader.uniforms.burstOrigin=origin;
    shader.vertexShader="varying vec3 surfacePos;\n"+shader.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\n surfacePos=(modelMatrix*vec4(transformed,1.)).xyz;");
    shader.fragmentShader="uniform vec3 burstColor,burstOrigin; varying vec3 surfacePos;\n"+shader.fragmentShader.replace("#include <fog_fragment>",
      "vec3 delta=surfacePos-burstOrigin; gl_FragColor.rgb+=burstColor*(.18+gl_FragColor.rgb)/(1.+.064*dot(delta,delta));\n#include <fog_fragment>");
  }
  // Frozen inclusions below the skating scratches. Use a separate seed so
  // decorative detail never changes the layout of the village.
  const frost=canvas(512,(c,n)=>{
    let seed=6107;
    const sample=()=> (seed=seed*16807%2147483647)/2147483647;
    c.fillStyle="#000";c.fillRect(0,0,n,n);
    for(let i=0;i<52;i++){
      const x=sample()*n,y=sample()*n;
      for(let j=0;j<9;j++){
        c.beginPath();c.arc(x+sample()*24,y+sample()*14,.45+sample()**4*3,0,6.284);
        c.strokeStyle="#ffffff80";c.stroke();c.fillStyle="#fff3";c.fill();
      }
    }
    function fissure(x,y,a,count){
      for(let k=0;k<count;k++){
        c.beginPath();c.moveTo(x,y);a+=sample()*.85-.425;
        x+=Math.cos(a)*11;y+=Math.sin(a)*11;c.lineTo(x,y);
        c.lineWidth=.3+1.4*(1-k/count);c.strokeStyle="#fff9";c.stroke();
        if(count>9&&k%6===2)fissure(x,y,a+(sample()>.5?1:-1),6);
      }
    }
    for(let j=0;j<6;j++)fissure(sample()*n,sample()*n,j,24);
  });
  frost.wrapS=frost.wrapT=T.MirroredRepeatWrapping;
  // Tileable snow relief. Store two slopes, height and loose crystals together.
  const powder=canvas(256,(c,n)=>{
    let seed=671;
    const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
    const field=new Float32Array(n*n),image=c.createImageData(n,n);
    for(let size=4;size<=128;size*=2){
      const grid=Float32Array.from({length:size*size},()=>rnd()-.5);
      const sample=(x,y)=>grid[(y%size)*size+x%size];
      const mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
      for(let i=0;i<field.length;i++){
        const u=(i%n)*size/n,v=(i>>8)*size/n,x=Math.floor(u),y=Math.floor(v);
        field[i]+=Math.pow(4/size,.72)*mix(
          mix(sample(x,y),sample(x+1,y),u-x),
          mix(sample(x,y+1),sample(x+1,y+1),u-x),v-y);
      }
    }
    const value=(x,y)=>field[(y&255)*n+(x&255)];
    for(let i=0;i<field.length;i++){
      const x=i%n,y=i>>8;
      image.data.set([128+860*(value(x-1,y)-value(x+1,y)),
        128+860*(value(x,y-1)-value(x,y+1)),128+field[i]*158,100+rnd()*155],4*i);
    }
    c.putImageData(image,0,0);
  });
  powder.wrapS=powder.wrapT=T.RepeatWrapping;
  const winterNight={value:0};
  function winterSurface(mat,ice,untouched=false){
    mat.customProgramCacheKey=()=>ice?"ice60":"road67";
    mat.onBeforeCompile=shader=>{
      reflectBurst(shader);
      shader.uniforms.detailMap={value:ice?frost:powder};
      shader.uniforms.winterNight=winterNight;
      const finish=ice?`
        float bubbles=texture2D(detailMap,p*.129).r;
        float sky=pow(1.-clamp(eyeDir.y,0.,1.),3.);
        float streak=texture2D(map,p*vec2(.23,.54)).r;
        gl_FragColor.rgb=mix(gl_FragColor.rgb*vec3(.78,.91,1.),vec3(.62,.77,.96),sky*streak*.65);
        gl_FragColor.rgb+=vec3(.64,.82,.98)*bubbles*.47;
      `:`
        vec4 relief=texture2D(detailMap,p*vec2(.43,.57));
        vec4 fine=texture2D(detailMap,vec2(p.y-p.x,p.x+p.y)*1.28);
        float drift=texture2D(detailMap,p*.103).b-.5;
        float fleck=fine.a-.695;
        float heightNoise=relief.b-.5;
        vec2 slope=(relief.rg-.5)*.46+(fine.rg-.5)*.21;
        float offset=p.x-.19*sin(p.y*.46)-.065*sin(p.y*1.05);
        float lane=${untouched?"0.":"1."}*smoothstep(-37.,-31.,p.y)*(1.-smoothstep(-5.,3.,p.y));
        float path=1.-smoothstep(.64,2.5,abs(offset)+drift*.88+heightNoise*.43);
        float compaction=clamp(.08+.66*path*lane+.28*drift+.23*heightNoise,0.,1.);
        float across=abs(offset)-.65+.094*heightNoise+.032*(fine.b-.5);
        float edge=abs(across);
        float tread=.81+.19*smoothstep(-.6,.6,sin(p.y*46.+edge*28.+heightNoise*4.));
        float cover=smoothstep(-.34,.29,heightNoise+.45*drift+.15*(fine.b-.5));
        float rut=(1.-smoothstep(.018,.17,edge))*tread*lane*(.44+.56*cover);
        float ridge=(1.-smoothstep(.01,.093,abs(edge-.15)))*lane*cover;
        slope.x+=sign(across*offset)*ridge*.14;
        float grain=dot(slope,vec2(-.58,.49))+.21*fleck;
        grain+=.065*(fine.b-.5)+.067*drift;
        vec3 chilled=mix(vec3(.84,.895,.945),vec3(.625,.73,.91),winterNight);
        vec3 fresh=chilled*(1.+grain+.095*heightNoise+.073*drift);
        vec3 photo=texture2D(map,p/6.82).rgb;
        float wear=${untouched?"0.":"clamp(compaction*.49+rut*.35-.072*ridge,0.,.85)"};
        vec3 snow=mix(fresh,photo*vec3(.96,.99,1.04)+grain*.5,wear);
        snow*=1.-.121*rut+.014*ridge;
        float sparkle=smoothstep(.944,.999,fine.a)*smoothstep(.45,.96,
          dot(normalize(vec3(slope.x,.32,slope.y)),eyeDir));
        gl_FragColor.rgb=diffuse*snow;
        #ifdef USE_COLOR
          gl_FragColor.rgb*=vColor.rgb;
        #endif
        gl_FragColor.rgb+=vec3(.71,.88,1.)*sparkle*.64;
        float door=abs(abs(p.x)-5.45);
        float dz=min(min(abs(p.y+13.),abs(p.y+21.)),min(abs(p.y-4.),abs(p.y+3.)));
        gl_FragColor.rgb+=vec3(.23,.101,.027)*exp(-.62*door*door-.41*dz*dz);
      `;
      shader.fragmentShader="uniform float winterNight;uniform sampler2D detailMap;\n"+shader.fragmentShader.replace("vec3 delta=surfacePos-burstOrigin;",
        "vec2 p=surfacePos.xz;vec3 eyeDir=normalize(cameraPosition-surfacePos);"+finish+"\nvec3 delta=surfacePos-burstOrigin;");
    };
  }
  function regTint(mat, night) {
    if(mat.isMeshBasicMaterial&&!mat.transparent)mat.onBeforeCompile=reflectBurst;
    tintMats.push({ mat, base: mat.color.clone(), night });
    return mat;
  }
  function realTex(name, rx, ry) {
    const t = new T.TextureLoader().load(window.REAL_ASSETS[name], () => {
      prev = null;
    });
    t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
    t.repeat.set(rx, ry);
    return t;
  }
  function sign(txt, w = 256) {
    return canvas(w, (c, n) => {
      c.fillStyle = "#b22117";
      c.fillRect(0, 0, n, n);
      c.strokeStyle = "#ffba55";
      c.lineWidth = 6;
      c.strokeRect(9, 9, n - 18, n - 18);
      c.fillStyle = "#ffe5a1";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = n * 0.77 + "px Brush,serif";
      c.fillText(txt, n / 2, n * 0.53);
    });
  }
  const solid = new T.MeshLambertMaterial({ vertexColors: true }),
    lit = new T.MeshBasicMaterial({ vertexColors: true }),
    brick = new T.MeshLambertMaterial({ map: brickMap, vertexColors: true }),
    ground = regTint(new T.MeshBasicMaterial({
      map: realTex("ground", 17, 17), vertexColors: true }), 0.52),
    woodMat = new T.MeshLambertMaterial({ map: woodMap, vertexColors: true }),
    stoneMat = new T.MeshLambertMaterial({ map: stoneMap, vertexColors: true }),
    snowMat = new T.MeshLambertMaterial({ map: snowMap, vertexColors: true }),
    roofMat = new T.MeshLambertMaterial({ map: roofMap, vertexColors: true }),
    wallMat = new T.MeshLambertMaterial({ map: wallMap, vertexColors: true }),
    fu = new T.MeshBasicMaterial({ map: sign("福"), vertexColors: true });
  winterSurface(ground,false);
  // Same world-space powder and exposure as the lane. The slope contributes
  // relief, fading to the exact ground colour as the bank levels out.
  const driftMat=regTint(new T.MeshBasicMaterial({map:ground.map}),.52);
  function snowRelief(mat,untouched){
    winterSurface(mat,false,untouched);
    const shadeSnow=mat.onBeforeCompile;
    mat.customProgramCacheKey=()=>untouched?"cap72":"bank69";
    mat.onBeforeCompile=shader=>{
      shadeSnow(shader);
      shader.vertexShader="varying vec3 snowSlope;\n"+shader.vertexShader.replace(
        "#include <project_vertex>","#include <project_vertex>\n snowSlope=normalMatrix*normal;");
      shader.fragmentShader="varying vec3 snowSlope;\n"+shader.fragmentShader.replace(
        "vec3 delta=surfacePos-burstOrigin;",`
        vec3 n=normalize(snowSlope);
        vec3 lightDir=mat3(viewMatrix)*vec3(-.43,.65,-.42);
        float reliefLight=dot(n,lightDir)-.65;
        gl_FragColor.rgb*=clamp(1.+reliefLight*.48,.59,1.105);
        vec3 delta=surfacePos-burstOrigin;`);
    };
  }
  snowRelief(driftMat,false);
  // Rounded, wind-scoured edges. Geometry is baked into a shared static batch.
  const capMat=regTint(new T.MeshBasicMaterial({map:ground.map}),.52);
  snowRelief(capMat,true);
  function cap(x,y,z,w,h,d,pitch=0,yaw=0,roll=0,profile=null,rise=null){
    const nx=Math.max(3,Math.ceil(w*(profile?23:7))), nz=Math.max(3,Math.ceil(d*(profile?14:7)));
    const g=new T.PlaneGeometry(w,d,nx+2,nz+2);
    g.rotateX(-Math.PI/2);
    const p=g.attributes.position,seed=x*13+z*23+y*11;
    const rim=Math.min(.065,h*.55,w*.16,d*.16);
    for(let j=-1,k=0;j<=nz+1;j++)for(let i=-1;i<=nx+1;i++,k++){
      const u=Math.max(-1,Math.min(1,2*i/nx-1)),v=Math.max(-1,Math.min(1,2*j/nz-1));
      const lip=i<0||i>nx||j<0||j>nz;
      const a=u*(w*.5-rim),b=v*(d*.5-rim);
      const n=.51*Math.sin(seed+a*6+b*4)+.29*Math.sin(12*b-15*a)+.2*Math.cos(seed+b*21+a*22);
      const inset=lip?rim*(1+n*.33):0;
      const X=a+u*inset,Z=b+v*inset;
      const top=profile?profile(X,Z):h*(.57+.22*n-.24*(u**6+v**6));
      p.setXYZ(k,X,(lip?-h*(.5+.22*n):top)+(rise?rise(X):0),Z);
    }
    g.computeVertexNormals();
    put(g,x,y,z,1,1,1,white,pitch,yaw,roll,capMat);
  }
  // A tapered height field follows the terrain and sinks below it at its rim.
  function driftLine(x,z,length,width,high,alongZ=false,floor=groundY){
    const nx=Math.max(10,Math.ceil((alongZ?width:length)*8));
    const nz=Math.max(10,Math.ceil((alongZ?length:width)*8));
    const g=new T.PlaneGeometry(alongZ?width:length,alongZ?length:width,nx,nz);
    g.rotateX(-Math.PI/2);
    const p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const X=x+p.getX(i),Z=z+p.getZ(i);
      const a=alongZ?Z:X,b=alongZ?X:Z;
      const u=(alongZ?p.getZ(i):p.getX(i))*2/length;
      const v=(alongZ?p.getX(i):p.getZ(i))*2/width;
      const center=.13*Math.sin(a*1.73+b)+.052*Math.sin(a*5.26);
      const d=(v-center)/(.81+.089*Math.sin(a*2.63));
      const ridge=Math.max(0,1-d*d)**2*Math.min(1,Math.max(0,1-u*u)*length*.52)**2;
      const lump=.79+.16*Math.sin(a*2.34+b)+.11*Math.cos(a*4.2-b*3)+.043*Math.cos(14*b+9*a);
      p.setXYZ(i,X,floor(X,Z)-.009+high*ridge*lump,Z);
    }
    g.computeVertexNormals();
    put(g,0,0,0,1,1,1,white,0,0,0,driftMat);
  }

  // 写实建筑立面：生图砖房正立面贴到每栋房子临街面，各户色调微差
  const facadeTex = new T.TextureLoader().load(window.REAL_ASSETS.facade, () => {
    facadeMats.forEach((mt) => (mt.needsUpdate = true));
    prev = null;
  });
  const facadeMats = [0xffffff, 0xf3e4d2, 0xdfe6f2, 0xf7ecd9, 0xe9d8c8].map(
    (tint) =>
      regTint(new T.MeshBasicMaterial({
        map: facadeTex, color: tint, vertexColors: true }), 0.58),
  );
  let houseCount = 0;
  const shadow = new T.MeshBasicMaterial({
    map: fade,
    transparent: true,
    depthWrite: false,
    color: 0x291337,
    opacity: 0.63,
    vertexColors: true,
  });
  const glow = new T.SpriteMaterial({
    map: fade,
    color: 0xff6b1f,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.42,
  });
  const groups = new Map(),
    cube = new T.BoxGeometry(),
    orb = new T.SphereGeometry(1, 12, 8),
    cylinder = new T.CylinderGeometry(1, 1, 1, 12),
    plane = new T.PlaneGeometry(),
    cone = new T.ConeGeometry(1, 1, 9);
  // 山墙三角棱柱（单位尺寸：x 宽、y 高、z 深，屋脊沿 x）
  const prism = (() => {
    const P = [], N = [], U = [], I = [];
    function quad(a, b, c, d, n) {
      const base = P.length / 3;
      for (const p of [a, b, c, d]) { P.push(...p); N.push(...n); }
      U.push(0, 0, 1, 0, 1, 1, 0, 1);
      I.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    function tri(a, b, c, n) {
      const base = P.length / 3;
      for (const p of [a, b, c]) { P.push(...p); N.push(...n); }
      U.push(0, 0, 1, 0, 0.5, 1);
      I.push(base, base + 1, base + 2);
    }
    const A = [-0.5, 0, -0.5], B = [0.5, 0, -0.5], C = [0.5, 0, 0.5],
      D = [-0.5, 0, 0.5], E = [-0.5, 1, 0], F = [0.5, 1, 0];
    quad(D, C, F, E, [0, 0.45, 0.89]);   // 前坡
    quad(B, A, E, F, [0, 0.45, -0.89]);  // 后坡
    tri(A, D, E, [-1, 0, 0]);            // 左山墙
    tri(C, B, F, [1, 0, 0]);             // 右山墙
    quad(A, B, C, D, [0, -1, 0]);        // 底
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(P, 3));
    g.setAttribute("normal", new T.Float32BufferAttribute(N, 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(U, 2));
    g.setIndex(I);
    return g;
  })();
  const m = new T.Matrix4(),
    v = new T.Vector3();
  function put(
    g,
    x,
    y,
    z,
    a,
    b,
    d,
    color,
    rx = 0,
    ry = 0,
    rz = 0,
    mat = solid,
  ) {
    if(hanger&&!mat.map)mat=mat===lit?lampShell:lampFrame;
    if (!groups.has(mat))
      groups.set(mat, { pos: [], normal: [], uv: [], cols: [], index: [] });
    let bucket = groups.get(mat),
      base = bucket.pos.length / 3;
    let q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ"));
    m.compose(new T.Vector3(x, y, z), q, new T.Vector3(a, b, d));
    let normal = new T.Matrix3().getNormalMatrix(m),
      col = new T.Color(color);
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m);
      bucket.pos.push(v.x, v.y, v.z);
      if(hanger){
        if(!bucket.pivot)bucket.pivot=[];
        bucket.pivot.push(hanger[0],hanger[1],hanger[2]);
      }
      v.fromBufferAttribute(g.attributes.normal, i)
        .applyMatrix3(normal)
        .normalize();
      bucket.normal.push(v.x, v.y, v.z);
      const ao=g.userData.bakedShade?.[i]??1;
      bucket.cols.push(col.r*ao, col.g*ao, col.b*ao);
      bucket.uv.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i));
    }
    for (let i = 0; i < g.index.count; i++)
      bucket.index.push(g.index.getX(i) + base);
  }
  const box = (...args) => put(cube, ...args),
    ball = (...args) => put(orb, ...args),
    cyl = (...args) => put(cylinder, ...args);
  const snow = 0xaebdd4,
    brown = 0x5b2921,
    red = 0xd62013,
    gold = 0xffb52e,
    white = 0xffffff;
  function shade(x, z, w, h) {
    put(plane, x, 0.009, z, w, h, 1, white, -Math.PI / 2, 0, 0, shadow);
  }
  const halos=[];
  function light(x, y, z, r) {
    let s = new T.Sprite(glow);
    s.position.set(x, y, z);
    s.scale.set(r, r, 1);halos.push(s);
    scene.add(s);
  }
  // Batch small stationary props into the village geometry, in local metres.
  const rim = new T.TorusGeometry(.32,.025,7,28);
  function streetProp(name,x,z,h,yaw,base){
    const angle=yaw||0, c=Math.cos(angle),s=Math.sin(angle);
    function part(geo,u,y,v,w,height,d,color,roll=0,pitch=0,material=solid){
      put(geo,x+u*c+v*s,base+y,z+v*c-u*s,w,height,d,color,pitch,angle,roll,material);
    }
    const stick=(a,b,u,y,r,color,v=0)=>part(cylinder,(a+u)/2,(b+y)/2,v,r,
      Math.hypot(a-u,b-y),r,color,-Math.atan2(u-a,y-b));
    if(name==="fence"){
      for(const y of [.29,.79])part(cube,0,y,-.042,2.25,.13,.09,brown);
      for(let j=-5;j<=5;j++){
        let y=h*(.87+.09*Math.cos(j*4));
        part(cube,j*.202,y/2,0,.159,y,.076,j%2?0x7c4936:0x633522);
        cap(x+j*.202*c,base+y+.009,z-j*.202*s,.182,.038+.015*Math.sin(j*8+x+z),.111,0,angle);
      }
    }else if(name==="sign"){
      part(cube,0,.64,0,.112,1.28,.105,brown);
      part(cube,0,1.31,0,.97,.37,.13,0x784531);
      cap(x,base+1.512,z,1,.065,.17,0,angle);
      for(const d of [-1,1])part(orb,d*.436,1.31,.067,.022,.022,.012,gold);
    }else if(name==="bike"){
      const dark=0x25202b,steel=0x9f9b94,paint=0x235950;
      for(const a of [-.55,.55]){
        part(rim,a,.35,0,1,1,1,dark);
        part(rim,a,.35,0,.914,.914,.39,steel);
        for(let k=0;k<9;k++)part(cylinder,a,.35,0,.004,.59,.004,steel,k*.349);
      }
      for(const [a,b,u,y] of [[-.55,.35,-.19,.85],[-.55,.35,0,.31],[0,.31,-.24,.97],[0,.31,.38,.82],[-.19,.85,.38,.82],[.55,.35,.305,1.06]])stick(a,b,u,y,.023,paint);
      part(orb,-.24,.966,0,.15,.049,.099,dark);
      part(cube,.31,1.064,0,.045,.048,.48,steel);
      part(cube,-.57,.747,0,.46,.038,.24,steel);
      cap(x-.57*c,base+.775,z+.57*s,.45,.04,.23,0,angle);
      part(cylinder,0,.31,.037,.111,.05,.111,dark,0,1.57);
      stick(.02,.32,.18,.03,.012,dark,.051);
      part(cube,.55,.938,0,.303,.215,.29,0x795238);
      for(let j=0;j<4;j++)part(cube,.55,.87+j*.045,0,.31,.012,.307,0xc49361);
    }else if(name==="clothes"){
      for(const d of [-1,1])part(cylinder,1.51*d,h/2,0,.047,h,.047,brown);
      part(cube,0,h-.1,0,3.05,.02,.02,brown);
      for(const d of [-1,0,1]){
        let color=[0x314360,0xb42924,0xcd9861][d+1];
        part(cube,d,h-.52,0,.54,.85,.095,color);
        part(cube,d,h-.53,.052,.017,.81,.009,gold);
        for(let k of [-1,1]){
          part(cube,d+k*.33,h-.395,0,.184,.53,.114,color,k*.26);
          part(cube,d+k*.2,h-.1,0,.044,.146,.119,0xc38e4d);
        }
      }
    }else if(name==="sled"){
      for(const d of [-1,1]){
        part(cube,0,.054,d*.28,1.24,.06,.057,0x515363);
        part(cube,.71,.135,d*.28,.28,.058,.055,0x515363,.69);
        for(let k of [-1,1])part(cube,k*.43,.17,d*.28,.074,.255,.076,red);
        part(cube,-.54,.47,d*.28,.061,.45,.06,brown);
      }
      for(let k=-2;k<=2;k++)part(cube,0,.317,k*.142,1.18,.06,.133,k%2?0xb03626:0xd3974c);
      part(cube,-.54,.628,0,.065,.124,.68,red);
    }else if(name==="oranges"){
      part(cylinder,0,.115,0,.31,.228,.31,0x975328);
      for(let j=0;j<5;j++)part(cylinder,0,.038+j*.042,0,.32,.017,.32,0xdaa15b);
      for(let j=0;j<13;j++){
        let u=Math.cos(j*2.4)*(j<9?.226:.105),v=Math.sin(j*2.4)*(j<9?.226:.105),y=j<9?.267:.379;
        part(orb,u,y,v,.086,.082,.086,j%2?0xf37b10:0xffad20);
        part(orb,u+.02,y+.08,v,.042,.012,.024,0x527431,.4);
      }
    }else if(name==="reeds"){
      for(let j=-3;j<=3;j++){
        const y=h*(.67+.21*Math.sin(j*7+z)),a=j*.16;
        stick(j*.08,0,a,y,.009,0xac8e56,j*.076);
        part(orb,a,y,j*.076,.035,.132,.034,0x8b5731,-j*.09);
      }
    }else if(name==="plum"){
      stick(0,0,.14,1.87,.102,brown);
      for(let j=0;j<10;j++){
        const d=j%2?1:-1,u=d*(.59+.48*Math.cos(j*7)),y=1.83+j*.119,v=.41*Math.sin(j*5);
        part(cylinder,.1,1.28+j*.052,v/2,.044,Math.hypot(.58+j*.1,v),.044,brown,0,Math.atan2(v,.58+j*.1));
        stick(.1,1.57+j*.1,u,y,.035,brown,v);
        for(let k=0;k<4;k++){
          let a=u+.24*Math.cos(k*2+j),b=y+.23*Math.sin(k*4+j);
          stick(u,y,a,b,.012,brown,v);
          for(let l=0;l<4;l++)part(orb,a+.07*Math.sin(l*5),b+.06*Math.cos(l*5),v+.04*Math.sin(l),.05,.042,.045,l%2?0xff9688:0xe33243);
        }
      }
    }
  }
  // Use the same dimensions and transforms as the prop builders. Select the
  // nearest visible support in front of the player, then inset from its edge.
  const supports=[],woodpiles=[];
  function woodAt([x,y,z]){
    return woodpiles.find(p=>Math.abs(x-p.x)<=p.rx+.12&&Math.abs(z-p.z)<=p.rz+.12&&
      y>=p.y-.1&&y<=p.y+p.h+.38);
  }
  // Only designated props break. Use the same state for placement, shots and walking.
  const targets=[];
  function fragile(kind,g,r,h,top){
    const {x,z}=g.position;
    block(x,z,2*r,2*r);
    const collider=colliders[colliders.length-1];
    const target={kind,g,x,z,r,h,collider,broken:false,parts:[]};
    if(top)top.target=target;
    collider.target=target;
    targets.push(target);
  }
  function crate(x,z){
    const g=new T.Group();
    g.position.set(x,0,z);scene.add(g);
    const wood=new T.MeshLambertMaterial({map:woodMat.map,emissive:0x371c0c});
    const boards=new T.InstancedMesh(cube,wood,32);
    boards.count=0;g.add(boards);
    function plank(u,y,v,w,h,d,turn=0){
      const p=new T.Object3D();p.position.set(u,y,v);p.scale.set(w,h,d);
      p.rotation.y=turn;p.updateMatrix();boards.setMatrixAt(boards.count++,p.matrix);
    }
    for(const k of [-1,1]){
      for(let j=0;j<4;j++){
        plank(0,.095+j*.17,k*.406,.86,.145,.045);
        plank(k*.404,.095+j*.17,0,.76,.145,.045,Math.PI/2);
      }
      for(const l of [-1,1]){
        plank(l*.335,.36,k*.334,.093,.72,.092);
        plank(l*.364,.35,k*.444,.095,.69,.048);
      }
      const brace=new T.Object3D();
      brace.position.set(0,.36,k*.449);brace.rotation.z=k*.64;
      brace.scale.set(.83,.089,.052);brace.updateMatrix();
      boards.setMatrixAt(boards.count++,brace.matrix);
    }
    for(let j=0;j<4;j++)plank(0,.71,(j-1.5)*.211,.86,.065,.2);
    const frost=new T.Mesh(new T.BoxGeometry(.87,.04,.85,9,1,8),new T.MeshLambertMaterial({color:0xe2eafa}));
    const v=frost.geometry.attributes.position;
    for(let i=0;i<v.count;i++){
      const u=v.getX(i),w=v.getZ(i);
      if(v.getY(i)>0)v.setY(i,.017+.015*Math.sin(u*16+w*3)+.011*Math.cos(w*12-u*4));
    }
    frost.geometry.computeVertexNormals();frost.position.y=.757;g.add(frost);
    shade(x,z,1.32,1.3);
    support("crate",x,z,.4,.4,()=>.778);
    fragile("crate",g,.43,.78,supports[supports.length-1]);
  }
  function fracture(b){
    if(!b.parts.length){
      // Curved terracotta fragments use the jar's own glaze; splinters use its crate's timber.
      const jar=b.kind==="jar",mat=jar?b.g.children[0].children[0].material.clone():b.g.children[0].material;
      mat.side=T.DoubleSide;
      for(let k=0;k<12;k++){
        const geo=jar?new T.LatheGeometry([new T.Vector2(.36,-.11),new T.Vector2(.41,.035),new T.Vector2(.4,.105)],4,0,.37+.26*Math.random()):cube;
        if(jar)geo.center();
        const p=new T.Mesh(geo,mat);
        if(!jar)p.scale.set(.24+.42*Math.random(),.04,.11);
        scene.add(p);b.parts.push(p);
      }
    }
    b.broken=true;b.landed=false;b.at=worldTime;b.g.visible=false;
    b.parts.forEach((p,j)=>{
      const a=j*2.4+Math.random()*.3,d=.38+Math.random()*1.07;
      p.visible=true;p.userData={dx:d*Math.cos(a),dz:d*Math.sin(a),duration:.56+Math.random()*.44,a};
    });
  }
  function repair(b){
    b.parts.forEach(p=>p.visible=false);b.g.visible=true;b.broken=false;
  }
  function debrisTick(){
    for(const b of targets)if(b.broken){
      const age=worldTime-b.at;
      if(age>=30&&Math.hypot(pos.x-b.x,pos.z-b.z)>1.1&&
        !Object.values(placedMeshes).some(g=>Math.hypot(g.position.x-b.x,g.position.z-b.z)<.85)){
        repair(b);continue;
      }
      if(age>1.1&&b.landed)continue;
      for(const p of b.parts){
        const {dx,dz,duration,a}=p.userData,t=Math.min(1,age/duration),f=t*(2-t);
        const x=b.x+dx*f,z=b.z+dz*f;
        p.position.set(x,groundY(x,z)+(b.kind==="jar"?.1:.028)+b.h*.48*(1-t)+3.4*t*(1-t),z);
        p.rotation.set((1-t)*7,a,(1-t)*a+.03*Math.sin(a));
      }
      b.landed=age>=1;
    }
  }
  function blast([x,y,z],force){
    const h=y-groundY(x,z);
    if(h>1.85||h<-.3)return;
    let name="";
    for(const b of targets){
      if(b.broken||Math.hypot(x-b.x,z-b.z,Math.max(0,h-b.h))>b.r+force*.78)continue;
      if((z+6)*(b.z+6)<0&&Math.abs(x)>1.22)continue;
      fracture(b);name=b.kind==="jar"?"陶缸":"木箱";
    }
    if(h<.69||name)traces.blast(x,z,force);
    prev=null;return name;
  }
  function support(kind,x,z,rx,rz,height){
    supports.push({kind,x,z,rx,rz,height});
  }
  function placementTop(){
    const dx=-Math.sin(pos.yaw),dz=-Math.cos(pos.yaw);
    const eye=groundY(pos.x,pos.z)+1.55;
    let best=null,limit=3.4;
    for(const a of supports){
      if(a.target?.broken)continue;
      const u=a.x-pos.x,v=a.z-pos.z,d=u*dx+v*dz;
      if(d<.25||d>limit)continue;
      const x=pos.x+dx*d,z=pos.z+dz*d;
      const side=Math.abs(u*dz-v*dx);
      if(side>Math.abs(dz)*a.rx+Math.abs(dx)*a.rz+.06)continue;
      const px=a.x+Math.max(0,a.rx-.21)*Math.max(-1,Math.min(1,(x-a.x)/a.rx));
      const pz=a.z+Math.max(0,a.rz-.21)*Math.max(-1,Math.min(1,(z-a.z)/a.rz));
      const y=a.height(px-a.x,pz-a.z);
      const angle=Math.atan2(y-eye,d);
      if(pos.pitch>angle+.18||pos.pitch<Math.atan2(y-eye-.55,d)-.15)continue;
      best={x:px,y,z:pz,surface:a.kind};
      limit=d;
    }
    return best;
  }
  let targetRing;
  function previewTop(at){
    if(at&&!targetRing){
      targetRing=new T.Mesh(new T.RingGeometry(.145,.17,32),new T.MeshBasicMaterial({
        color:0xffdc70,side:T.DoubleSide,transparent:true,opacity:.95,depthWrite:false}));
      targetRing.rotation.x=-Math.PI/2;
      scene.add(targetRing);
    }
    if(targetRing){
      targetRing.visible=!!at;
      if(at)targetRing.position.set(at.x,at.y+.018,at.z);
    }
  }
  function prop(name, x, z, height, yaw, baseY = 0) {
    // 第九轮：雪人/柴垛/水缸/长椅换真 3D 模型（models.js），不再薄片
    if (window.MODELS && ["snowman", "wood", "jar", "bench"].includes(name)) {
      const g3 = new T.Group();
      g3.position.set(x, baseY, z);
      let m3, sc;
      if (name === "snowman") { m3 = MODELS.buildSnowman(); sc = height / 1.95; }
      else if (name === "wood") { m3 = MODELS.buildWoodpile(1.9, 1.25, 0.95); sc = height / 1.25; }
      else if (name === "jar") { m3 = MODELS.buildJar(); sc = height / 0.95; }
      else { m3 = MODELS.buildBench(); sc = height / 0.85; }
      if(name==="jar")support("jar",x,z,.31*sc,.31*sc,()=>baseY+.975*sc);
      // The same height function drives the snow mesh and firework placement.
      if(name==="wood"){
        const top=(u,v)=>sc*(1.318-.086*(u/(.86*sc))**8-.035*(v/(.47*sc))**6+
          .017*Math.cos(u*26.45/sc)+.012*Math.sin(v*12/sc+x+u*6));
        cap(x,baseY+1.198*sc,z,1.81*sc,.13*sc,.99*sc,0,0,0,(a,b)=>top(a,b)-1.198*sc);
        woodpiles.push({id:woodpiles.length,x,y:baseY,z,rx:.95*sc,rz:.51*sc,h:1.36*sc});
        support("wood",x,z,.86*sc,.47*sc,(a,b)=>baseY+top(a,b));
      }
      if(name==="bench"){
        const top=(a,b)=>sc*(.032+.009*Math.cos(a*14/sc+z)-.043*(a/((.36+.047*Math.sin(b*17/sc+z))*sc))**6-.012*(b/(.21*sc))**6);
        cap(x,baseY+.485*sc,z+.3*sc*Math.sin(yaw),.83*sc,.042*sc,.44*sc,0,yaw,0,top);
        support("bench",x,z,.23*sc,.75*sc,(u,v)=>{
          const a=-v*Math.sin(yaw)+.3*sc;
          return baseY+.485*sc+(Math.abs(a)<.4*sc?Math.max(0,top(a,u*Math.sin(yaw))):0);
        });
      }
      if(name==="jar"){
        const ring=new T.TorusGeometry(.33,.046,8,40),p=ring.attributes.position;
        for(let i=0;i<p.count;i++){
          const t=Math.atan2(p.getY(i),p.getX(i));
          const k=.76+.32*Math.sin(t*3+x)+.19*Math.cos(t*7+z)+.09*Math.sin(t*15);
          p.setZ(i,p.getZ(i)*k+.018*(k-.7));
        }
        ring.computeVertexNormals();
        const rimSnow=new T.Mesh(ring,new T.MeshLambertMaterial({color:0xe3edfa}));
        rimSnow.rotation.x=-Math.PI/2;
        m3.add(rimSnow);rimSnow.position.y=1;
        fragile("jar",g3,.42*sc,sc,supports[supports.length-1]);
      }
      m3.scale.setScalar(sc);
      if (yaw != null) m3.rotation.y = yaw;
      g3.add(m3);
      const sh3 = new T.Mesh(new T.PlaneGeometry(height * 1.25, height * 0.5),
        new T.MeshBasicMaterial({ map: fade, transparent: true,
          depthWrite: false, color: 0x1d1029, opacity: 0.55 }));
      sh3.rotation.x = -Math.PI / 2; sh3.position.y = 0.015;
      g3.add(sh3);
      scene.add(g3);
      return g3;
    }
    streetProp(name,x,z,height,yaw,baseY);
  }
  // All hanging pieces rotate about their own rope anchor in two shared batches.
  let lampBoost=0;
  const wind={value:0},lampShell=lit.clone(),lampFrame=solid.clone();
  let hanger=null;
  function sway(shader){
    shader.uniforms.breeze=wind;
    shader.vertexShader="attribute vec3 suspension; uniform float breeze;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      vec3 transformed=position;
      float wave=.084*sin(breeze*1.36+suspension.x*.38+suspension.z*.24)+.025*sin(breeze*3.7);
      vec2 rel=position.xy-suspension.xy;
      transformed.xy=suspension.xy+mat2(cos(wave),sin(wave),-sin(wave),cos(wave))*rel;
    `);
  }
  lampShell.onBeforeCompile=lampFrame.onBeforeCompile=sway;
  function lantern(x,y,z,r,hook){
    const cap=y+r*1.23;
    cyl(x,hook,z,.026,.047,.026,0x44251b);
    hanger=[x,hook,z];
    cyl(x,(cap+hook)/2,z,.012,hook-cap,.012,brown);
    ball(x,y,z,r,r*1.18,r,0xf5340c,0,0,0,lit);
    for(let k=-3;k<=3;k++){
      const radius=r*Math.sqrt(1-(k*.25)**2);
      cyl(x,y+r*k*.295,z,radius*1.016,r*.025,radius*1.016,0xbd300f);
    }
    for(const d of [-1,1])cyl(x,y+d*r*1.17,z,r*.45,r*.2,r*.45,gold);
    cyl(x,y-1.76*r,z,.115*r,r,.115*r,red);
    ball(x,y-1.48*r,z,r*.173,r*.153,r*.173,gold);
    light(x,y,z+.04,5.4*r);halos[halos.length-1].userData.sway=[x,z,hook-y];
    for(let j=0;j<3;j++)cyl(x+(j-1)*r*.16,y-1.94*r,z,.039*r,r*.89,.039*r,gold,0,0,(j-1)*.08);
    hanger=null;
  }
  const colliders = [];
  function block(x, z, w, d) {
    colliders.push([
      x - w / 2 - 0.26,
      x + w / 2 + 0.26,
      z - d / 2 - 0.26,
      z + d / 2 + 0.26,
    ]);
  }
  box(0, -0.11, -14, 116, 0.22, 116, white, 0, 0, 0, ground); // 地坪延到背景墙根
  function roof(x, h, z, w, d, yaw) {
    // 第六轮修复：此前 roofMat/snowMat 误传到 rz 参数，屋顶矩阵 NaN 整体消失
    for (let i of [-1, 1]) {
      let t = i * d * 0.25,
        angle = i * 0.45;
      box(
        x + t * Math.sin(yaw),
        h,
        z + t * Math.cos(yaw),
        w,
        0.19,
        d * 0.565,
        white,
        angle,
        yaw,
        0,
        roofMat,
      );
      // 积雪层沿坡面法线偏移，贴合瓦面不穿模
      let ts = t + i * 0.07;
      cap(x+ts*Math.sin(yaw),h+.14,z+ts*Math.cos(yaw),w+.06,.12,d*.55,angle,yaw);
    }
    box(x, h + d * 0.125 + 0.11, z, w + 0.25, 0.23, 0.22, 0x463236, 0, yaw);
    cap(x, h + d * 0.125 + 0.24, z, w + 0.27, 0.1, 0.22, 0, yaw);
  }
  function inscription(parent,text,w,h,x,y,z,back="#8d1917",ink="#ffe0a0"){
    const tile=document.createElement("canvas");
    tile.width=768;tile.height=Math.round(768*h/w);
    const p=tile.getContext("2d"),H=tile.height;
    p.fillStyle=back;p.fillRect(0,0,768,H);
    p.strokeStyle=ink;p.lineWidth=3;p.strokeRect(7,7,754,H-14);
    p.fillStyle=ink;p.font="bold "+Math.floor(Math.min(635/text.length,H*.78))+"px serif";
    p.textAlign="center";p.textBaseline="middle";p.fillText(text,384,H*.535);
    const tex=new T.CanvasTexture(tile);tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
    const panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
    panel.position.set(x,y,z);parent.add(panel);
    return panel;
  }
  function detail(parent,key,x,y,z,scale=1){
    const mesh=MODELS.sculpt(key);
    mesh.position.set(x,y,z);mesh.scale.setScalar(scale);parent.add(mesh);
    return mesh;
  }
  function house(x, z, yaw) {
    const s = Math.sin(yaw),
      c = Math.cos(yaw),
      X = (u, b) => x + u * c + s * b,
      Z = (u, b) => z - u * s + c * b;
    function beam(u, y, b, w, h, d, color, mat) {
      box(X(u, b), y, Z(u, b), w, h, d, color, 0, yaw, 0, mat);
    }
    beam(0, 1.57, 0, 7, 3.14, 4, white, wallMat);
    put(prism, x, 3.1, z, 7, 1.08, 4, white, 0, yaw, 0, wallMat); // 山墙
    roof(x, 3.56, z, 7.8, 5, yaw);
    if (Math.abs(x) < 13)
      block(x, z, Math.abs(c) > 0.5 ? 7 : 4, Math.abs(c) > 0.5 ? 4 : 7);
    beam(0, 0.21, 2.08, 7.1, 0.42, 0.19, 0x54434a);
    beam(0, 2.94, 2.07, 7.4, 0.18, 0.33, brown);
    // 写实立面整面贴图（砖墙、木门、窗花、春联、雪檐都在图里）
    put(
      plane,
      X(0, 2.04),
      1.57,
      Z(0, 2.04),
      7,
      3.14,
      1,
      white,
      0,
      yaw,
      0,
      facadeMats[houseCount++ % facadeMats.length],
    );
    detail(scene,"porch",X(0,2.04),0,Z(0,2.04)).rotation.y=yaw;
    for(const side of [-1,1]){
      // The stone sill ends at y=.956. Keep the back buried under the
      // frame and roll a thin, uneven lip over the outer edge.
      const sill=side*2.17, phase=x*.71+z*1.39+side*2.7;
      const wind=Math.sin(phase)*.022;
      cap(X(sill,2.126),.961,Z(sill,2.126),1.474,.069,.279,0,yaw,0,(a,b)=>{
        const ridge=.052+wind*a+.017*Math.sin(a*6+phase)+.009*Math.cos(15*a-phase+5*b);
        return ridge*(1-.61*(a/.71)**8)*(1-.56*(b/.102)**4)+.005*Math.sin(a*32+phase);
      });
      const win=new T.Sprite(glow.clone());
      win.position.set(X(side*2.07,2.18),1.59,Z(side*2.07,2.18));
      win.scale.set(2.56,1.79,1);win.userData.at=.18+(houseCount*7%11)*.061;
      scene.add(win);halos.push(win);
    }
    for (let a of [-1, 1]){
      const anchor=a*1.25;
      beam(anchor,2.98,2.35,.09,.09,.7,white,woodMat);
      lantern(X(anchor,2.6),2.48,Z(anchor,2.6),.225,2.98);
    }
    shade(x, z, 10, 10);
  }
  for (let side of [-1, 1]) {
    for (let z of [4, -3, -13, -21])
      house(side * 8, z, (-side * Math.PI) / 2);
  }
  // Courtyard gate. Sample uninterrupted masonry from the house atlas at
  // the same brick scale on both sides, including the narrow pillar returns.
  (function courtyardGate(){
    let seed=631;
    const noise=()=> (seed=seed*16807%2147483647)/2147483647;
    const panel=new T.PlaneGeometry(),uv=panel.attributes.uv;
    function bricks(x,y,z,w,h,yaw,tint,flip){
      for(let i=0;i<4;i++){
        const u=(i%2)^flip;
        uv.setXY(i,(3+u*w*66)/480,1-(46+(i>1?h*66:0))/210);
      }
      put(panel,x,y,z,w,h,1,tint,0,yaw,0,facadeMats[0]);
    }
    // Wrap the gate's brickwork around both rear corners. The return
    // overlaps the wing wall at z=7.5 and the rear run at z=9.65.
    function rearWall(x,z,length,yaw){
      const c=Math.cos(yaw),s=Math.sin(yaw);
      const X=(u,v)=>x+c*u+s*v,Z=(u,v)=>z-s*u+c*v;
      const n=Math.ceil(length/.62),w=length/n;
      box(x,.98,z,length,1.96,.42,0x483633,0,yaw);
      for(let j=0;j<n;j++){
        const u=(j+.5)*w-length/2;
        bricks(X(u,.213),1.09,Z(u,.213),w+.001,1.63,yaw,0xe9deda,j%2);
      }
      for(const [y,h,color] of [[.14,.28,0xbdb8b6],[.303,.046,0xe2d6be]])
        box(X(0,.229),y,Z(0,.229),length,h,.1,color,0,yaw,0,stoneMat);
      box(X(0,.221),1.87,Z(0,.221),length,.09,.038,0x382627,0,yaw);
      const count=Math.round(length/.2);
      for(let j=0;j<count;j++){
        const u=length*((j+.5)/count-.5);
        cyl(X(u,.154),1.99,Z(u,.154),.092,.38,.092,0x504849,Math.PI/2+.18,yaw);
        cyl(X(u,.34),1.955,Z(u,.34),.061,.02,.061,0x645a56,Math.PI/2,yaw);
      }
      cap(x,2.093,z,length+.04,.131,.71,0,yaw);
    }
    for(const side of [-1,1]){
      rearWall(side*4.92,9.65,2.98,Math.PI);
      rearWall(side*6.2,8.56,2.22,-side*Math.PI/2);
    }
    // Old red lacquer with long fibres, abrasions and a dark splash zone.
    const lacquer=canvas(512,(c,n)=>{
      const g=c.createLinearGradient(0,0,0,n);
      for(const [y,col] of [[0,"#491e18"],[.14,"#953329"],[.67,"#ad3d2c"],[1,"#522d29"]])g.addColorStop(y,col);
      c.fillStyle=g;c.fillRect(0,0,n,n);
      for(let i=0;i<1800;i++){
        const x=noise()*n,y=noise()*n;
        c.strokeStyle=i%3?"#210d1117":"#ffb36522";c.lineWidth=noise()*4;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+noise()*6,y+36,x,y+noise()*128);c.stroke();
      }
      for(let i=0;i<1400;i++){
        c.fillStyle=i%3?"#e6ae6c55":"#35171866";
        c.fillRect(noise()*n,n*(1-noise()**3),1+noise()*8,noise()*2);
      }
    });
    const paint=new T.MeshLambertMaterial({map:lacquer,vertexColors:true});
    const iron=0x302827,ring=new T.TorusGeometry(.086,.014,6,24);
    const ink=canvas(1024,(c,n)=>{
      c.fillStyle="#b51e14";c.fillRect(0,0,n,n);
      c.textAlign="center";c.textBaseline="middle";c.font="bold 112px serif";
      ["年年如意春常在","岁岁平安福满门"].forEach((line,k)=>{
        const x=k*160;
        c.strokeStyle="#efa24c";c.lineWidth=3;c.strokeRect(x+7,9,146,1006);
        c.fillStyle="#ffda83";
        [...line].forEach((ch,j)=>c.fillText(ch,x+80,(j+.5)*n/line.length));
      });
      c.font="bold 84px serif";
      [..."迎春接福"].forEach((ch,j)=>c.fillText(ch,696+90*j,58));
    });
    const scroll=regTint(new T.MeshBasicMaterial({map:ink,vertexColors:true}),.82);
    function paper(x,y,z,w,h,face,k){
      const horizontal=k===4;
      for(let i=0;i<4;i++)uv.setXY(i,(k*160+i%2*(horizontal?384:160))/1024,1-(i>1?(horizontal?.112:1):0));
      put(panel,x,y,z,w,h,1,white,0,face===1?0:Math.PI,0,scroll);
    }
    const timber=(x,y,z,w,h,d)=>box(x,y,z,w,h,d,0xd2a788,0,0,0,woodMat);
    for(const side of [-1,1]){
      const px=1.54*side;
      block(side*3.8,-6,4.7,.42);
      box(side*3.8,.98,-6,4.7,1.96,.42,0x483633);
      shade(side*3.8,-6,6.8,1.55);
      box(px,1.54,-6,.58,3.08,.76,0x47302a);
      // Vertical end faces around the reveal.
      for(const sign of [-1,1])for(let j=0;j<2;j++)
        bricks(px+sign*.292,1.55,-6+(j-.5)*.38,.38,2.34,sign*Math.PI/2,0xb8aaa4,j);
      for(const face of [-1,1]){
        const yaw=face===1?0:Math.PI;
        for(let j=0;j<7;j++){
          const x=side*(1.83+(j+.5)*.62);
          bricks(x,1.09,-6+face*.212,.621,1.63,yaw,[0xe5dcd7,0xe9deda,0xece5df][j%3],j%2);
          for(const [y,h,color] of [[.14,.28,0xbdb8b6],[.303,.046,0xe2d6be]])
            box(x,y,-6+face*.229,.612,h,.1,color,0,0,0,stoneMat);
        }
        bricks(px,1.56,-6+face*.383,.58,2.38,yaw,0xe7dbcf,0);
        paper(px,1.55,-6+face*.39,.293,2.15,face,side*face>0?0:1);
        box(3.89*side,1.87,-6+face*.22,4.35,.09,.038,0x382627);
        for(let j=0;j<22;j++){
          const x=side*(1.83+(j+.5)*.2);
          cyl(x,1.99,-6+face*.154,.092,.38,.092,0x504849,Math.PI/2+face*.18);
          cyl(x,1.955,-6+face*.34,.061,.02,.061,0x645a56,Math.PI/2);
        }
        cap(side*4.03,2.089,-6+face*.145,4.45,.115,.398,face*.13);
        timber(side*1.82,2.891,-6+face*.855,.76,.142,.127);
        timber(px,2.775,-6+face*.42,.25,.108,.44);
        lantern(side*2.01,2.44,-6+face*.855,.214,2.82);
      }
      box(px,.213,-6,.71,.426,.874,0xc7bdb3,0,0,0,stoneMat);
      box(px,.434,-6,.756,.088,.92,0xe2cbb8,0,0,0,stoneMat);
      shade(px,-6,2.3,2.45);
      // Open leaves fold back towards the street. Keep the centre path clear.
      block(side*1.54,-6,.58,.76);
      block(side*1.195,-6.97,.186,1.18);
      const a=side*.033,cs=Math.cos(a),sn=Math.sin(a);
      function leaf(u,y,v,w,h,d,tint,mat){
        box(side*1.218+cs*u+sn*v,y,-6.42-sn*u+cs*v,w,h,d,tint,0,a,0,mat);
      }
      leaf(0,1.37,-.55,.075,2.59,1.15,0x391919);
      for(let j=0;j<6;j++)
        leaf(0,1.37,-.08-j*.191,.103,.005*noise()+2.57,.185,j%2?white:0xe5cbbb,paint);
      for(const f of [-1,1]){
        for(const v of [-.035,-1.085])leaf(f*.061,1.37,v,.056,2.606,.099,0x853127);
        for(const y of [.33,1.28,2.426]){
          leaf(f*.064,y,-.554,.064,.15,1.179,0x752921);
          leaf(f*.101,y,-.29,.015,.072,.561,iron);
          for(const v of [-.102,-.302,-.506,-1.078]){
            const u=.113*f;
            ball(side*1.218+cs*u+sn*v,y,-6.42-sn*u+cs*v,.019,.026,.026,0xb38a52);
          }
        }
        const v=-.925,u=f*.122;
        leaf(f*.074,1.56,v,.06,.247,.183,iron);
        put(ring,side*1.218+cs*u+sn*v,1.489,-6.42-sn*u+cs*v,1,1,1,0xc09257,0,a+Math.PI/2);
        leaf(f*.112,1.574,v,.092,.046,.057,0xa97540);
      }
      for(const y of [.33,1.28,2.426])cyl(side*1.24,y,-6.402,.065,.236,.065,iron);
    }
    timber(0,2.918,-6,3.9,.385,.74);
    roof(0,3.24,-6,4.6,1.8,0);
    for(const face of [-1,1]){
      timber(0,2.986,-6+face*.833,4.53,.145,.12);
      box(0,2.726,-6+face*.414,1.61,.392,.1,0x491f1b);
      paper(0,2.726,-6+face*.468,1.54,.33,face,4);
      for(let j=-11;j<=11;j++){
        const x=j*.193;
        timber(x,2.946,-6+face*.653,.094,.112,.59);
        cyl(x,3.066,-6+face*.951,.089,.115,.089,0x53484a,Math.PI/2);
        cyl(x,3.066,-6+face*1.012,.06,.018,.06,0x695953,Math.PI/2);
        cyl(x,3.066,-6+face*1.024,.027,.017,.027,0x97867b,Math.PI/2);
      }
      cap(0,3.165,-6+face*.927,4.51,.106,.242,face*.23);
    }
    shade(0,-6,5.3,2.1);
  })();
  house(0, 9.6, Math.PI);
  // 村街尽头栅栏：立体栅栏，中间留门洞上坡去河边
  for (let sd of [-1, 1])
    for (let fx of [3.4, 5.6, 7.8]) prop("fence", sd * fx, -36.8, 1.15, 0);
  for (let sd of [-1, 1]) {
    postLamp(sd*2.92,2.35,-36.8,.24,sd);
    driftLine(sd*5.69,-36.69,7.35,1.94,.58);
  }
  for (let side of [-1, 1]) {
    let x = side * 2.55;
    block(x, -13, 0.12, 0.12);
    prop("sign", x, -13.05, 1.18, 0); // 写实木路牌
    box(x, 1.32, -12.939, 0.66, 0.056, 0.05, gold, 0, 0, 0, lit);
    for (let d of [-1, 1])
      box(
        x + 0.245 * side,
        1.32 + d * 0.077,
        -12.93,
        0.26,
        0.06,
        0.04,
        gold,
        0,
        0,
        -d * side * 0.69,
        lit,
      );
    shade(x, -13, 0.8, 0.8);
  }
  // Snow-capped timber supports with a pair of rope lashings.
  function post(x,z,top){
    const foot=groundY(x,z)-.09;
    cyl(x,(foot+top)/2,z,.078,top-foot,.078,white,0,0,0,woodMat);
    for(const dy of [.12,.18])cyl(x,top-dy,z,.092,.038,.092,0x39211c);
    ball(x,top,z,.095,.046,.095,snow,0,0,0,snowMat);
  }
  function postLamp(x,y,z,r,side){
    const px=x+side*.48,hook=y+r*2.5;
    post(px,z,hook+.15);
    block(px,z,.15,.15);
    box(x+side*.19,hook,z,.72,.087,.09,white,0,0,0,woodMat);
    box(x+side*.32,hook-.17,z,.46,.065,.063,brown,0,0,side*.78);
    lantern(x,y,z,r,hook);
  }
  // Sample the cable at the same knots used by the dangling lights.
  function garland(z,low,sag,spacing,r,drop){
    const edge=4.8, points=[-edge];
    for(let j=-4;j<=4;j++)if(!spacing||j)points.push(j*(spacing||1));
    points.push(edge);
    const height=x=>low+sag*x*x;
    for(const x of [-edge,edge]){
      post(x,z,height(x)+.15);
      block(x,z,.15,.15);
    }
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],steps=Math.ceil((b-a)/.4);
      let x=a;
      for(let k=1;k<=steps;k++){
        const end=a+(b-a)*k/steps,dy=height(end)-height(x);
        box((x+end)/2,(height(x)+height(end))/2,z,Math.hypot(end-x,dy)+.003,.022,.024,0x432920,0,0,Math.atan2(dy,end-x));
        x=end;
      }
      if(b<edge&&(spacing||b%2===0))lantern(b,height(b)-drop,z,r,height(b));
    }
  }
  garland(.3,3.95,.044,1.08,.194,.52);
  for(const z of [-10,-17,-23])garland(z,3.6,.045,0,.22,.45);
  // 第六轮：删掉深色锥体远山（穿模/色块感），远景靠羽化贴图+雾+冬树
  // 冬树立牌（生图抠图）在下方 NPC 段统一创建并朝向玩家
  const treeSpots = [];
  for (let i = 0; i < 30; i++) {
    let z = 8 - rand() * 46,
      x = (rand() < 0.5 ? -1 : 1) * (9.5 + rand() * 6);
    treeSpots.push([x, z, 5.2 + rand() * 3.2, i % 3]);
  }
  treeSpots.push([-25.7, -35.5, 6.4, 0], [6.6, -35.8, 7.1, 1],
    [-7.2, 6.5, 5.8, 2], [7.4, 5.5, 6.2, 0]);
  for(const side of [-1,1]){
    if(side<0)continue;
    for(const z of [-28.94,-31.18,-33.42,-35.66])prop("fence",side*5.94,z,1.16,Math.PI/2);
    driftLine(side*5.83,-32.4,10.34,2.45,.68,true);
    treeSpots.push([side*7.7,-31.28,6.2,1],[side*9.25,-28.7,5.67,2]);
  }
  // Continuous pickets and rails on axis-aligned runs, following the snow.
  function fenceRun(x,z,endX,endZ){
    const dx=endX-x,dz=endZ-z,n=Math.ceil(Math.hypot(dx,dz)/.202);
    const yaw=Math.atan2(-dz,dx),step=Math.hypot(dx,dz)/n;
    for(let i=0;i<=n;i++){
      const X=x+dx*i/n,Z=z+dz*i/n,y=groundY(X,Z);
      const h=1.05+.078*Math.sin(X*11+Z*8);
      box(X,y+h/2-.05,Z,.161,h+.1,.09,i%2?0x7c4936:0x633522,0,yaw);
      cap(X,y+h+.009,Z,.179,.045,.119,0,yaw);
      if(i===n)break;
      const a=X+dx/n,b=Z+dz/n,dy=groundY(a,b)-y;
      for(const v of [.29,.79])
        box((X+a)/2+.047*Math.sin(yaw),y+dy/2+v,(Z+b)/2+.047*Math.cos(yaw),
          Math.hypot(step,dy)+.012,.115,.075,brown,0,yaw,Math.atan2(dy,step));
    }
  }
  // Side yards sit behind the building line, clear of the walking lane.
  function sideYard(side,z,w,gate){
    const x=side*(gate?7.58:8.26),yaw=-side*Math.PI/2;
    const front=x-side*.075;
    const plank=(X,y,Z,d,h,b,color=white,tilt=0)=>
      box(X,y,Z,d,h,b,color,tilt,0,0,woodMat);
    treeSpots.push([side*11.9,z+.32,5.9,1],[side*14.4,z-1.34,7.34,2]);
    const extent=z<-25?2.1:3.1;
    box(side*13.6,.54,z+3.1-extent,.35,1.08,2*extent,white,0,0,0,wallMat);
    cap(side*13.6,1.09,z+3.1-extent,2*extent+.14,.15,.48,0,yaw);
    driftLine(side*12.9,z+3.1-extent,2*extent-.2,2.6,.58,true);
    shade(x,z,3,w+1);
    for(const k of [-1,1]){
      const p=z+k*(w/2-.15);
      box(x,.86,p,.395,1.72,.32,white,0,0,0,wallMat);
      box(x,1.72,p,.47,.105,.416,white,0,0,0,stoneMat);
      cap(x,1.79,p,.5,.12,.46);
      driftLine(x-side*.25,p,1.82,1.15,.34);
    }
    const span=w-.6,n=Math.ceil(span/.173),step=span/n;
    for(let i=0;i<n;i++){
      const p=z-span/2+step*(i+.5),h=gate?1.49:1.08+.095*Math.sin(i*5);
      plank(x,h/2,p,.07,h,step*(gate?.965:.76),i%3?0xf8d8ba:0xcda384);
      if(!gate)cap(x,h+.009,p,.109,.064,step*.91);
    }
    for(const h of [.31,gate?1.24:.79])
      plank(front,h,z,.09,.102,span,0xb99174);
    if(gate){
      for(const k of [-1,1]){
        const p=z+k*span/4;
        plank(front,.769,p,.079,.083,Math.hypot(span/2-.09,.89),0xc69a78,k*Math.atan2(.89,span/2-.09));
        put(plane,x-side*.133,.946,p,.364,.364,1,white,0,yaw,0,fu);
        box(x-side*.13,.72,z+k*.074,.053,.16,.074,0x312629);
      }
      cap(x,1.507,z,span+.05,.091,.117,0,yaw);
      // The last yard has no house to support the ladder. Tie its gatepost
      // into the roadside fence and rest both rails on the new crosspiece.
      const edge=z-w/2, villageEnd=z<-25;
      if(villageEnd){
        fenceRun(-7.59,edge,-5.94,edge);
        fenceRun(-5.94,edge,-5.94,-27.88);
        driftLine(-6.64,edge,2.8,1.12,.285);
      }
      const top=villageEnd?1.44:2.04,foot=-.055;
      const rise=top-foot,run=.56,angle=-Math.atan2(run,rise);
      const contact=edge+(villageEnd?.086:.035);
      if(villageEnd){
        plank(-6.73,1.31,edge,.74,.15,.188);
        for(const dx of [-.32,.32])plank(-6.73+dx,.631,edge,.088,1.42,.13);
        cap(-6.73,1.403,edge,.79,.08,.216);
      }
      const railZ=y=>contact+(top-y)*run/rise;
      for(const k of [-1,1])
        plank(side*(6.73+k*.213),(top+foot)/2,railZ((top+foot)/2),.067,Math.hypot(run,rise),.078,white,angle);
      for(let y=.207;y<top-.07;y+=.294)
        plank(side*6.73,y,railZ(y),.484,.054,.061);
      shade(side*6.73,railZ(0),1.04,.54);
    }else if(span>1){
      const wheel=new T.TorusGeometry(.39,.037,6,24);
      put(wheel,x-side*.2,.417,z+.27,1,1,1,white,0,yaw,0,woodMat);
      for(let j=0;j<6;j++)plank(x-side*.2,.417,z+.27,.042,.755,.029,white,j*Math.PI/6);
      cyl(x-side*.2,.417,z+.27,.078,.195,.078,0x544336,0,0,Math.PI/2);
    }
    driftLine(x-side*.41,z,w+.2,1.52,.21,true);
  }
  for(const sd of [-1,1]){
    sideYard(sd,-8,3,sd===1);
    sideYard(sd,-17,1,false);
  }
  sideYard(-1,-26.03,3.06,true);
  // The two gaps beside the player's house face the courtyard, not the street.
  for(const side of [-1,1]){
    const x=side*4.75;
    treeSpots.push([side*5.23,11.4,6.1,side<0?2:1],[side*7.43,13.5,7.3,0]);
    const beam=(dx,y,z,w,h,d,tilt=0)=>box(x+dx,y,z,w,h,d,white,0,0,tilt,woodMat);
    driftLine(x,9.11,3.8,1.73,.46);
    shade(x,8.09,3.46,2.85);
    for(const k of [-1,1]){
      const px=x+k*1.035;
      box(px,.18,7.85,.259,.36,.27,white,0,0,0,stoneMat);
      beam(k*1.035,1.245,7.85,.146,1.93,.155);
      beam(k*.825,1.957,7.85,.079,.61,.113,k*.77);
      driftLine(px,7.65,1.46,1.25,.267);
    }
    beam(0,2.19,7.85,2.37,.132,.172);
    if(side<0){
      cap(x,2.267,7.85,2.4,.089,.222);
      prop("fence",x,8.48,1.03,0);
      // Tied ears of corn interspersed with strings of dried peppers.
      const cob=new T.CylinderGeometry(.039,.021,.218,10);
      const pepper=new T.CylinderGeometry(.023,.003,.108,6);
      for(let j=-2;j<=2;j++){
        const X=x+j*.325,redPepper=Math.abs(j)===1;
        cyl(X,2.111,7.744,.008,.273,.008,0xb79257);
        cyl(X,2.248,7.85,.008,.226,.008,0xb79257,Math.PI/2);
        const n=redPepper?20:11;
        for(let i=0;i<n;i++){
          const a=i*2.4+j,r=redPepper?.036:.055;
          const u=X+r*Math.sin(a),v=7.744+r*Math.cos(a),y=1.974-i*(redPepper?.033:.049);
          const tint=redPepper?(i%3?0xb9210b:0xe84713):(i%3?0xe59722:0xffc452);
          put(redPepper?pepper:cob,u,y,v,1,1,1,tint,-.39*Math.cos(a),0,.39*Math.sin(a));
          if(!redPepper)for(let k=0;k<6;k++)
            cyl(u+.39*Math.sin(a)*(.032*k-.08),y+.08-.032*k,v+.39*Math.cos(a)*(.032*k-.08),.039-k*.0027,.01,.039-k*.0027,0xffbd46,-.39*Math.cos(a),0,.39*Math.sin(a));
        }
      }
    }else{
      for(const k of [-1,1])beam(k*1.035,1.21,9.07,.13,2.42,.13);
      beam(0,2.37,9.07,2.34,.14,.176);
      box(x,2.392,8.41,2.47,.137,1.86,white,-.147,0,0,roofMat);
      cap(x,2.478,8.41,2.51,.15,1.94,-.147);
      for(let j=-6;j<=6;j++)cyl(x+.185*j,2.267,7.492,.073,.097,.073,0x554442,Math.PI/2);
      prop("bike",x,8.12,1.18,Math.PI-.17);
      lantern(x-.66,1.746,7.82,.148,2.138);
    }
  }
  const banks=[];
  for (let i = 0; i < 300; i++) {
    let x = rand() * 10 - 5,
      z = rand() * 36 - 30;
    if (i < 125)
      box(x, 0.015, z, 0.055, 0.013, 0.102, i % 2 ? red : gold, 0, rand() * 3);
    else {
      // 在路边收集积雪中心，避开摊位和小路。
      const px = Math.sign(x) * (4.35 + rand() * 1.15);
      if((px<0 && Math.abs(z+21)<2.65)||(px>0 && Math.abs(z+26)<2.24))continue;
      if((px<0 && [-28.4,-24.6,-15.6].some(road=>Math.abs(z-road)<1.85)) || (px>0 && Math.abs(z+19.3)<2.25))continue;
      banks.push([px,z,.43+.43*rand(),.97+.63*rand(),1.12+.64*rand()]);
      // Preserve the seed used for trees and scenery further down the street.
      for(let k=3;k<40;k++)rand();
    }
  }
  // Snow swept against the courtyard walls, tapering before the gate.
  for(const side of [-1,1])for(const face of [-1,1]){
    const bank=new T.PlaneGeometry(4.27,1.16,42,14);
    bank.rotateX(-Math.PI/2);
    const p=bank.attributes.position;
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)+2.135,v=p.getZ(i)+.58;
      const width=.81+.15*Math.sin(u*3+side)+.099*Math.cos(u*7+face);
      const h=Math.max(0,1-(v/width)**2)**2*(.32+.09*Math.sin(4*u+face)+.043*Math.cos(u*12-v*5));
      p.setXYZ(i,side*(1.79+u),h*Math.min(1,u*2,(4.27-u)*3)-.018,-6+face*(.185+v));
    }
    if(side*face<0){
      const idx=bank.index.array;
      for(let j=0;j<idx.length;j+=3)[idx[j],idx[j+1]]=[idx[j+1],idx[j]];
    }
    bank.computeVertexNormals();
    put(bank,0,0,0,1,1,1,white,0,0,0,driftMat);
  }
  function smoothAlley(distance){
    const t=Math.max(0,Math.min(1,(distance-.38)/1.22));
    return t*t*(3-2*t);
  }
  const benches=[[-4.6,-11.8],[4.55,-22.8],[-3.9,1.8]];
  const jars=[[4.75,-5.2],[-4.75,-18.4],[4.75,-28.6]];
  // One continuous drift per roadside. Feather at entrances and into the road.
  for(const side of [-1,1]){
    const geo=new T.PlaneGeometry(3.25,39,22,250);
    geo.rotateX(-Math.PI/2);
    const pos=geo.attributes.position;
    const piles=banks.filter(([x])=>x*side>0);
    for(let i=0;i<pos.count;i++){
      const x=side*4.655+pos.getX(i),z=pos.getZ(i)-13.5;
      let h=0;
      for(const [cx,cz,high,w,d] of piles){
        const r=1-((x-cx)/w)**2-((z-cz)/d)**2;
        if(r>0)h=Math.max(h,high*r**1.52);
      }
      const door=Math.min(...[4,-3,-13,-21,...(side>0?[-26]:[])].map(at=>Math.abs(z-at)));
      const edge=Math.min(1,Math.max(0,(door-.82)*1.95),Math.max(0,(Math.abs(x)-3.04)*1.5),
        Math.max(0,19.5-Math.abs(z+13.5)));
      h*=edge*edge*(3-2*edge);
      // Leave a shallow, swept approach to each side yard.
      const alley=Math.min(Math.abs(z+8),side<0?Math.abs(z+26):10);
      h*=.18+.82*smoothAlley(alley);
      if(side<0)h*=Math.max(0,Math.min(1,Math.abs(z+31.95)-1.86));
      // Let snow gather at the feet, keeping seats and jar shoulders exposed.
      for(const [bx,bz] of benches){
        const r=Math.hypot(x-bx,Math.max(0,Math.abs(z-bz)-.88));
        h=Math.min(h,.13+.58*r*r);
      }
      for(const [jx,jz] of jars)
        h=Math.min(h,.16+.35*((x-jx)**2+(z-jz)**2));
      pos.setXYZ(i,x,h*(1+.083*Math.sin(12*x+4*z)+.059*Math.cos(11*z-6*x))-.019,z);
    }
    geo.computeVertexNormals();
    put(geo,0,0,0,1,1,1,white,0,0,0,driftMat);
  }
  // 梅树
  function plum(x, z) {
    block(x, z, 0.58, 0.58);
    shade(x, z, 1.7, 1.2);
    prop("plum", x, z, 3.1, null);
  }
  plum(-2.84, -3.66);
  plum(3.6, -4.8);
  for (const [x, z] of [
    [1.79, -3.75],
    [-1.8, -10.4],
    [2.6, -27.4],
  ]) {
    block(x, z, 0.96, 0.72);
    shade(x, z, 1.66, 1.2);
    for (let a of [-1, 1])
      for (let b of [-1, 1])
        box(
          x + a * 0.36,
          0.23,
          z + b * 0.24,
          0.09,
          0.46,
          0.09,
          brown,
          0,
          0,
          a * 0.1,
        );
    box(x, 0.46, z, 1, 0.09, 0.72, 0xcf9a6a, 0, 0, 0, woodMat);
    prop("oranges", x, z, 0.52, null, 0.5); // 写实橘子筐
  }
  // The snowman's moving pieces stay separate from the static geometry.
  const sx = -1.63,
    sz = -0.4;
  block(sx, sz, 1.23, 1.23);
  shade(sx, sz, 2.7, 2.5);
  const snowFigure=prop("snowman",sx,sz,2.05,null);
  const hat=snowFigure.children[0].userData.hat;
  block(2.9, -1, 1.92, 1.3);
  shade(2.9, -1, 3.4, 2.4);
  prop("wood", 2.9, -1, 1.3, null); // 写实柴垛
  // Share one fired-clay texture instead of modelling every grain as a sphere.
  const clayBlock=MODELS.sculpt("brick");
  const grit=canvas(256,(c,n)=>{
    c.fillStyle="#dfd6cd";c.fillRect(0,0,n,n);
    for(let i=0;i<6400;i++){
      const w=i%19?1.7:5;
      c.fillStyle=i%3?"#40211946":"#fff6dc7a";
      c.fillRect(Math.random()*n,Math.random()*n,w,w*.72);
    }
  });
  grit.wrapS=grit.wrapT=T.RepeatWrapping;
  const clayUV=[],coords=clayBlock.geometry.attributes.position;
  for(let i=0;i<coords.count;i++){
    const z=coords.getZ(i);
    clayUV.push(coords.getX(i)*1.7+z,coords.getY(i)*1.7-z*.6);
  }
  clayBlock.geometry.setAttribute("uv",new T.Float32BufferAttribute(clayUV,2));
  clayBlock.material=new T.MeshLambertMaterial({map:grit,vertexColors:true});
  for (let z of [1.2, -26]) {
    shade(1, z, 2, 1.5);
    block(1, z, 1.05, 0.66);
    support(z>0?"brick":"stand",1,z,.56,.35,()=>.676);
    const stack=clayBlock.clone();
    stack.position.set(1,0,z);scene.add(stack);
    cap(1, 0.639, z, 1.12, 0.074, 0.7, 0, 0);
  }

  // ---- 第二轮细节：年货摊、村口牌坊、生活道具、灯光倒影 ----
  const pool = new T.MeshBasicMaterial({
    map: fade, transparent: true, depthWrite: false,
    color: 0xff8b2a, opacity: 0.25,
    blending: T.AdditiveBlending, vertexColors: true,
  });
  function lightPool(x, z, w, d) {
    put(plane, x, 0.018, z, w, d, 1, white, -Math.PI / 2, 0, 0, pool);
  }
  // 第十轮真实脚印：鞋底凹陷纹理（深坑+ tread 横纹+边缘雪堆高光），左右交替
  const footTex = canvas(128, (c, n) => {
    c.clearRect(0, 0, n, n);
    const sole = (cx, cy, w, h) => {
      const g = c.createRadialGradient(cx, cy, 2, cx, cy, w);
      g.addColorStop(0, "rgba(52,58,78,0.92)");
      g.addColorStop(0.62, "rgba(74,84,108,0.78)");
      g.addColorStop(0.86, "rgba(170,182,205,0.5)");
      g.addColorStop(1, "rgba(230,238,250,0)");
      c.fillStyle = g;
      c.beginPath(); c.ellipse(cx, cy, w, h, 0, 0, 6.29); c.fill();
    };
    sole(64, 42, 30, 40);   // 前掌
    sole(64, 96, 24, 26);   // 后跟
    c.strokeStyle = "rgba(38,44,64,0.8)"; c.lineWidth = 6;
    for (let j = 0; j < 5; j++) { // 鞋底横纹
      c.beginPath();
      c.moveTo(42, 22 + j * 11); c.quadraticCurveTo(64, 28 + j * 11, 86, 22 + j * 11);
      c.stroke();
    }
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(48, 86 + j * 10); c.quadraticCurveTo(64, 91 + j * 10, 80, 86 + j * 10);
      c.stroke();
    }
    c.strokeStyle = "rgba(245,249,255,0.75)"; c.lineWidth = 3; // 坑边雪堆受光
    c.beginPath(); c.ellipse(64, 42, 31, 41, 0, 3.4, 5.6); c.stroke();
    c.beginPath(); c.ellipse(64, 96, 25, 27, 0, 3.4, 5.6); c.stroke();
  });
  const footGeo = new T.PlaneGeometry(0.15, 0.32);
  footGeo.rotateX(-Math.PI / 2);
  const footPool = [];
  let footAt = 0, footSide = 1, footDist = 0, footLast = null, footCount = 0;
  function addFootprint(x, z, hx, hz, side, alpha) {
    let f = footPool[footAt];
    if (!f) {
      f = new T.Mesh(footGeo, new T.MeshBasicMaterial({ map: footTex,
        transparent: true, depthWrite: false, opacity: 0,
        polygonOffset: true, polygonOffsetFactor: -2 }));
      f.renderOrder = 2;
      scene.add(f);
      footPool[footAt] = f;
    }
    footAt = (footAt + 1) % 110;
    const px = -hz * side * 0.13, pz = hx * side * 0.13;
    f.position.set(x + px, groundY(x + px, z + pz) + 0.014, z + pz);
    f.rotation.y = Math.atan2(-hx, -hz) + side * 0.06;
    f.material.opacity = alpha;
    f.userData.born = worldTime;
    f.userData.base = alpha;
    f.visible = true;
    footCount++;
    prev = null;
    return f;
  }
  for(const x of [-2.01,2.01])for(const z of [-6.88,-5.12])lightPool(x,z,1.92,1.86);
  // 每栋房子门前一滩暖光、石阶和门垫
  for (let side of [-1, 1])
    for (let z of [4, -3, -13, -21]) {
      lightPool(side * 5.55, z, 2.6, 3.4);
      box(side * 5.82, 0.045, z, 0.62, 0.05, 1.7, white, 0, 0, side * 0.2, stoneMat); // 门口斜坡石板
      box(side * 5.45, 0.025, z, 0.7, 0.05, 1.25, 0xa52a20);
      // 烟囱（炊烟粒子在下方单独动画）
      box(side * 8.7, 4.65, z - 1.1, 0.52, 1.25, 0.52, white, 0, 0, 0, wallMat);
      cap(side * 8.7, 5.32, z - 1.1, 0.62, 0.12, 0.62, 0, 0);
    }
  // 第十轮鞭炮摊（老周守摊）：摊面摆 12 种鞭炮实物
  (function stall() {
    const x = 3.85, z = -19.3;
    block(x + 0.25, z, 1.7, 2.9);
    shade(x, z, 3.4, 4.0);
    lightPool(x - 1.3, z, 2.8, 3.8);
    // A timber market booth. The front is the negative X edge.
    const beam=(a,b,r)=>{
      const v=new T.Vector3(...b).sub(new T.Vector3(...a));
      const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()),"YXZ");
      cyl(x+(a[0]+b[0])/2,(a[1]+b[1])/2,z+(a[2]+b[2])/2,r,v.length(),r,0xc6aa8c,e.x,e.y,e.z,woodMat);
    };
    // Atlas UVs are assigned to the geometry before the static village batch.
    const atlas=new T.TextureLoader().load("assets/stall.webp",()=>{prev=null;});
    atlas.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const oak=new T.MeshLambertMaterial({map:atlas,vertexColors:true,emissive:0x170804});
    const paper=new T.MeshBasicMaterial({map:atlas,vertexColors:true});
    function patch(src,y,w,h,turn=false){
      const g=src.clone(),uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++){
        const a=uv.getX(i),b=uv.getY(i);
        uv.setXY(i,(2+(turn?b:a)*(w-4))/512,1-(y+2+(turn?a:1-b)*(h-4))/624);
      }
      return g;
    }
    const long=patch(cube,224,256,48),post=patch(cube,224,256,48,true);
    const timber=(dx,y,dz,a,b,d,roll=0)=>put(b>a&&b>d?post:long,x+dx,y,z+dz,a,b,d,white,0,0,roll,oak);
    const panel=(g,dx,y,dz,w,h)=>put(g,x+dx,y,z+dz,w,h,1,white,0,-Math.PI/2,0,paper);
    const roof=new T.BufferGeometry(),[verts,faces]=window.STALL_ROOF;
    roof.setAttribute("position",new T.Float32BufferAttribute(verts.map(n=>n/1000),3));
    roof.setIndex(faces);roof.computeVertexNormals();
    const uv=[];
    for(let j=0;j<verts.length;j+=3)uv.push(verts[j]*.001,verts[j+2]*.001);
    roof.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    put(roof,x+.055,2.73,z,1,1,1,white,0,0,.169,capMat);
    // The eave extends beyond the fascia. Icicles taper to irregular lengths.
    timber(-.96,2.414,0,.105,.114,3.47);
    for(let j=0;j<23;j++){
      const length=.036+.165*Math.pow(.5+.5*Math.cos(3.85*j),3);
      put(cone,x-1.026,2.486-length/2,z-1.65+j*.15+.044*Math.sin(j*8),.016,length,.019,0xe0e9fd,Math.PI,0,.075*Math.sin(j));
    }
    for(let j=-4;j<=4;j++)timber(.047,2.536,j*.395,2.06,.102,.094,.169);
    for(const side of [-1,1]){
      timber(-.699,1.237,side*1.448,.142,2.36,.14);
      timber(.775,1.344,side*1.448,.147,2.674,.14);
      for(const y of [.22,.76,2.32]){
        box(x-.697,y,z+side*1.448,.15,.047,.15,0x432b20);
        ball(x-.775,y,z+side*1.448,.012,.013,.013,0xb37e4d);
      }
      timber(.03,.823,side*1.458,1.43,.09,.127);
      timber(.03,.15,side*1.458,1.43,.11,.127);
      // Festive string attached to the back post with individually angled paper tubes.
      const u=z+side*1.226;
      cyl(x+.38,1.78,u,.008,1.54,.008,brown);
      for(let j=0;j<17;j++){
        const k=j%2?1:-1;
        cyl(x+.38,1.617-j*.034,u+k*.043+.012*Math.sin(j*3.7),.018,.105,.018,j%3?0xd32913:0xff4e17,-k*.97);
        cyl(x+.38,1.593-j*.034,u+k*.077+.012*Math.sin(j*3.7),.019,.012,.019,0xffbd55,-k*.97);
      }
    }
    timber(-.659,.863,0,.134,.114,3.057);
    timber(-.659,.106,0,.134,.118,2.97);
    timber(-.695,.799,0,.069,.018,2.87);
    const goldTube=patch(new T.CylinderGeometry(1,1,1,20),400,64,96);
    const canvasCloth=patch(plane,96,256,128);
    // A counter shadow and warm pools overlap on the snow, below the tabletop.
    const spill=new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false,
      blending:T.AdditiveBlending,color:0xff963a,opacity:.41,vertexColors:true});
    for(const side of [-1,1]){
      put(plane,x-1.21,.024,z+side*.94,2.7,2.44,1,white,-Math.PI/2,0,0,spill);
      shade(x-.685,z+side*1.43,.8,.82);
      driftLine(x-.17,z+side*1.5,2.28,1.07,.22);
    }
    box(x,.871,z,1.32,.108,3,white,0,0,0,woodMat);
    box(x,.443,z,1.14,.796,2.84,0xb69077,0,0,0,woodMat);
    for(let k=-5;k<=5;k++){
      box(x-.594,.44,z+k*.253,.048,.752,.248,k%2?0xa8886f:0xc89c75,0,0,0,woodMat);
    }
    for(const y of [.15,.793])box(x-.627,y,z,.065,.093,2.85,0xb08968,0,0,0,woodMat);
    for(let k=-4;k<=4;k++)timber(-.007+k*.144,.923,0,.141,.015,2.86);
    const apron=new T.PlaneGeometry(2.66,.567,68,4);
    const av=apron.attributes.position;
    for(let i=0;i<av.count;i++){
      const u=av.getX(i);
      av.setZ(i,.019*Math.sin(29*u)+.009*Math.sin(48*u));
      av.setY(i,av.getY(i)-.024*Math.cos(u*4));
    }
    apron.computeVertexNormals();
    panel(patch(apron,96,256,128),-.697,.477,0,2.72/2.66,1.084);
    panel(patch(plane,272,128,128),-.728,.475,0,.412,.391);
    // Snow collects on the roof, the slat ends and the stone post bases.
    for(const side of [-1,1]){
      const dz=side*1.445;
      for(const dx of [-.67,.76]){
        const top=2.545+dx*.172;
        box(x+dx,top/2,z+dz,.109,top,.114,white,0,0,0,woodMat);
        box(x+dx,.109,z+dz,.22,.218,.23,white,0,0,0,stoneMat);

        for(const dy of [.08,.12,.16])cyl(x+dx,top-dy,z+dz,.081,.026,.081,0x92683c);
        beam([dx,top-.41,dz],[dx,top-.067,dz-side*.362],.042);
      }
      for(let k=0;k<6;k++)
        box(x,.177+k*.116,z+dz,.148+1,.109,.06,k%2?0xbca182:0xccac8e,0,0,0,woodMat);
      beam([-.67,1.979,dz],[-.24,2.483,dz],.046);
      beam([.76,2.03,dz],[.295,2.581,dz],.043);
      box(x+.09,2.56,z+dz,1.99,.096,.11,white,0,0,.169,woodMat);
      driftLine(x+.11,z+side*1.56,2.35,.97,.23);
      box(x+.901,.274,z+side*1.043,.485,.513,.647,0xb09077,0,0,0,woodMat);
    }
    for(const dx of [-.755,.12,.898])
      box(x+dx,2.505+.172*dx,z,.115,.146,3.345,white,0,0,0,woodMat);
    box(x+.055,2.633,z,2.076,.096,3.45,0x873124,0,0,.169);
    // Back cloth stops the warm counter light spilling onto the house behind.
    box(x+1.184,1.663,z,.035,1.978,2.86,0x944d3c,0,0,0,woodMat);
    for(let j=-1;j<=1;j++)
      panel(canvasCloth,1.147,1.774,j*.898,.9,1.61);
    box(x+1.154,2.695,z,.097,.123,3.09,white,0,0,0,woodMat);
    for(const s of [-1,1]){
      box(x+1.148,1.36,z+s*1.411,.089,2.72,.088,white,0,0,0,woodMat);
      for(let j=0;j<2;j++){
        const h=1.478+j*.405;
        timber(.99,h,s*.97,.34,.062,.798);
        for(const k of [-1,1])timber(1.015,h+.172,s*.97+k*.384,.26,.355,.038);
        for(let k=-2;k<=2;k++){
          const u=z+s*.97+k*.135;
          put(goldTube,x+.945,h+.173,u,.063,.288,.063,k%2?white:0xffe0be,0,k*.35,0,paper);
          for(const dy of [.065,.26])cyl(x+.945,h+dy,u,.064,.012,.064,0xcd8a38);
        }
      }
      beam([-.75,2.39,s*.56],[-.843,2.22,s*.56],.012);
    }
    timber(-.866,2.174,0,.125,.404,1.79);
    panel(patch(plane,0,512,96),-.933,2.174,0,1.742,.374);
    for(const k of [-1,1])for(const j of [-1,1])
      ball(x-.94,2.174+k*.147,z+j*.818,.009,.012,.012,0xc89649);
    for(const dz of [-1.05,1.05]){
      cyl(x-.763,2.33,z+dz,.011,.166,.011,0x32241a);
      cyl(x-.763,2.226,z+dz,.041,.071,.041,brown);
      ball(x-.763,2.157,z+dz,.055,.069,.055,0xffdb91,0,0,0,lit);
      light(x-.79,2.132,z+dz,.714);
    }
    // 摊面 12 种鞭炮：两排实物模型 + 小价签
    if (window.MODELS) {
      for (let i = 0; i < 12; i++) {
        const row = i < 6 ? 0 : 1, col = i % 6;
        const m = MODELS.buildItem(i);
        m.scale.setScalar(row ? .34 : .365);
        put(plane,x-.34+row*.62,.933+row*.18,z-1.22+col*.49,.45,.39,1,white,-Math.PI/2,0,0,shadow);
        if(row)box(x+.28,1.011,z-1.22+col*.49,.51,.18,.48,white,0,0,0,woodMat);
        m.position.set(x - 0.34 + row * 0.62, 0.93+row*.18, z - 1.22 + col * 0.49);
        m.rotation.y = -Math.PI / 2 + (col % 2 ? 0.14 : -0.1);
        scene.add(m);
        const price=canvas(128,(c,n)=>{
          c.fillStyle="#d5b27b";c.fillRect(0,0,n,n);c.fillStyle="#4c1c0e";
          c.font="bold 54px serif";c.textAlign="center";c.fillText([1,2,3,3,5,6,10,15,30,50,88,168][i]+"元",64,85,116);
        });
        box(x-.61+row*.647,.986+row*.18,z-1.22+col*.49,.03,.135,.229,0xad8054,0,0,-.19,woodMat);
        put(plane,x-.63+row*.647,.986+row*.18,z-1.22+col*.49,.221,.13,1,white,-.19,-Math.PI/2,0,
          new T.MeshBasicMaterial({map:price,vertexColors:true}));
      }
    }
    // Surface ribs, silk shade and coupled tassels pivot from the same hook.
    const silk=new T.MeshBasicMaterial({map:atlas,vertexColors:true});
    silk.onBeforeCompile=sway;
    const profile=[];
    for(let i=0;i<=48;i++){
      const v=(i/48-.5)*2;
      profile.push(new T.Vector2(.183*Math.sqrt(1-.78*v*v)*(.982-.018*Math.cos(i*Math.PI/3)),v*.198));
    }
    const globe=patch(new T.LatheGeometry(profile,32),496,64,128);
    for(const side of [-1,1]){
      const X=x-.852,Z=z+side*1.43,Y=1.918;
      hanger=[X,2.393,Z];
      cyl(X,2.257,Z,.011,.273,.011,brown);
      put(globe,X,Y,Z,1,1,1,white,0,0,0,silk);
      for(let j=-3;j<=3;j++){
        const r=.183*Math.sqrt(1-.78*(j/4)**2);
        cyl(X,Y+j*.0495,Z,r,.004,r,0x972817,0,0,0,lit);
      }
      for(const d of [-1,1]){
        cyl(X,Y+d*.201,Z,.088,.039,.088,0xad6122);
        cyl(X,Y+d*.215,Z,.091,.01,.091,0xffcd65,0,0,0,lit);
      }
      ball(X,1.65,Z,.031,.052,.031,gold);
      for(let i=-3;i<=3;i++)cyl(X,1.536,Z+i*.009,.005,.166,.005,i%2?0xed3716:0xff9c2d,i*.029);
      hanger=null;
      light(X-.042,Y,Z,1.12);
      halos[halos.length-1].userData.sway=[X,Z,2.393-Y];
    }
  })();
  // Three timber bays marking the village entrance. Leave the path to the
  // skating slope and the sightline to the midnight display clear.
  (function paifang(){
    const z=-35.36,paint=0xa24532,trim=0xc49a61,dark=0x58352a,teal=0x47504a;
    const grain=new T.TextureLoader().load("assets/gate-grain.webp",()=>{prev=null;});
    const timber=new T.MeshLambertMaterial({map:grain,vertexColors:true});
    // Rotate the grain along the long axis without duplicating the texture.
    const across=cube.clone(), uv=across.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i));
    function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,mat=timber){
      put(w>h&&mat===timber?across:cube,x,y,z,w,h,d,c,rx,ry,rz,mat);
    }
    const beam=(x,y,w,h,d,c)=>box(x,y,z,w,h,d,c);
    for(const side of [-1,1]){
      for(const outer of [false,true]){
        const x=side*(outer?4.52:2.11),h=outer?2.77:3.69;
        block(x,z,.64,.7);
        shade(x,z,2.3,1.87);
        for(const [y,w,height] of [[.09,.79,.18],[.35,.6,.38],[.57,.69,.09]]){
          box(x,y,z,w,height,w,0xe2e1dc,0,0,0,stoneMat);
        }
        cyl(x,(h+.58)/2,z,.195,h-.58,.195,paint,0,0,0,timber);
        for(const y of [.67,.77,h-.52,h-.41])cyl(x,y,z,.205,.039,.205,trim);
        for(const f of [-1,1]){
          box(x,.49,z+f*.304,.58,.046,.036,0x958d83,0,0,0,stoneMat);
          box(x,.213,z+f*.304,.58,.041,.036,0xcecabf,0,0,0,stoneMat);
          for(let k=0;k<3;k++)
            box(x,h-.32+k*.113,z+f*.16,.5+k*.2,.104,.52+k*.17,k===1?paint:teal);
        }
        driftLine(x,z+.31,1.92,1.17,.215);
        driftLine(x+side*.16,z-.39,1.98,1.34,outer?.24:.16);
        driftLine(x-side*.39,z,1.74,.72,.105,true);
      }
      const x=side*3.31;
      beam(x,2.33,2.41,.32,.31,paint);
      beam(x,2.54,2.55,.07,.48,trim);
      for(const face of [-1,1]){
        box(x,2.33,z+.164*face,1.68,.205,.035,teal);
        for(let j=-2;j<=2;j++)box(x+.305*j,2.33,z+.19*face,.108,.108,.035,trim,0,0,.785);
      }
      lantern(x,1.74,z,.262,2.17);
      lightPool(x,z,2.56,2.2);
      // Decorative braces beneath the main lintel.
      for(const f of [-1,1]){
        box(side*1.72,2.765,z+f*.12,.97,.138,.128,paint,0,0,-side*.79);
        box(side*1.73,2.775,z+f*.185,.91,.034,.021,trim,0,0,-side*.79);
      }
    }
    beam(0,3.23,4.59,.54,.43,paint);
    beam(0,2.935,4.64,.069,.47,trim);
    beam(0,3.56,5.08,.135,.63,teal);
    // Shared baked Ma Shan Zheng strokes keep the same brushwork on every device.
    const boardMap=new T.TextureLoader().load("assets/taiping.webp",()=>{prev=null;});
    boardMap.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    const plaque=regTint(new T.MeshBasicMaterial({map:boardMap,vertexColors:true}),.85);
    for(const face of [-1,1]){
      box(0,3.24,z+face*.249,4.17,.35,.08,teal);
      for(const side of [-1,1])for(let j=0;j<3;j++)
        box(side*(1.2+j*.24),3.24,z+face*.31,.125,.125,.04,trim,0,0,.785);
      box(0,3.246,z+face*.32,2.24,.798,.14,dark);
      put(plane,0,3.246,z+face*.393,2.108,.66,1,white,0,face<0?Math.PI:0,0,plaque);
      for(const side of [-1,1]){
        box(0,3.246+side*.357,z+face*.402,2.23,.059,.081,0x703922);
        box(side*1.085,3.246,z+face*.402,.061,.69,.081,0x703922);
        box(0,3.246+side*.336,z+face*.442,2.135,.015,.013,trim);
        box(side*1.061,3.246,z+face*.442,.015,.67,.013,trim);
      }
    }
    // Cambered roof strips, exposed rafters, round tile ends and snow caps.
    function eaves(cx,h,w,n){
      const step=w/n;
      const curve=a=>.27*(2*a/w)**4;
      cap(cx,h+.36,z,w+.06,.105,.25,0,0,0,null,curve);
      for(const f of [-1,1])
        cap(cx,h+.181,z+f*.39,w+.07,.098,.855,f*.39,0,0,null,curve);
      for(let i=0;i<n;i++){
        const u=(i+.5)*2/n-1,x=cx+u*w*.5;
        const lift=.27*u**4,y=h+lift,roll=Math.atan(2.16*u**3/w);
        box(x,y+.255,z,step*1.28,.16,.2,dark,0,0,roll);
        for(const f of [-1,1]){
          box(x,y+.09,z+f*.36,step*1.23,.14,.82,0x938c91,f*.39,0,roll,roofMat);
          box(x,y-.098,z+f*.46,.102,.11,.55,paint,f*.21,0,roll);
          cyl(x,y-.048,z+f*.778,.09,.127,.09,[0x776f68,0x656468,0x837b72][i%3],Math.PI/2,0,0,stoneMat);
          cyl(x,y-.048,z+f*.847,.061,.016,.061,0x858181,Math.PI/2,0,0,stoneMat);
        }
      }
    }
    eaves(0,3.78,5.84,31);
    for(const side of [-1,1])eaves(side*3.5,2.82,3.08,17);
    shade(0,z,9.4,2.83);
  })();
  // 沿街生活道具：立体模型（柴垛/水缸/长椅/自行车/晾衣绳）
  for (let [x, z] of [[-4.9, -8.6], [4.9, -16.2], [-4.9, -25.8]]) {
    block(x, z, 0.9, 1.5);
    prop("wood", x, z, 1.15, null);
  }
  for (let [x, z] of jars) {
    prop("jar", x, z, 0.98, null);
  }
  for (let [x, z] of benches)
    prop("bench", x, z, 1.02, x < 0 ? Math.PI / 2 : -Math.PI / 2);
  block(-4.72, -14.9, 0.5, 1.7);
  prop("bike", -4.72, -14.9, 1.18, Math.PI / 2);
  prop("clothes", 5.15, -7.5, 2.35, -Math.PI / 2); // 晾衣绳靠东墙
  // 村街脚印：左右交替、沿街向的鞋底凹陷
  for (let i = 0; i < 64; i++) {
    const fz = 4 - i * 0.62, fx = Math.sin(i * 0.31) * 1.55;
    addFootprint(fx, fz, Math.cos(i * 0.31) * 0.3, -1, i % 2 ? 1 : -1, 0.42);
  }
  // ---- 黑网吧：村口东侧、自家这边小路过去（第九轮）----
  (function cafe() {
    const x = 8, z = -26;
    // Last storefront before the village entrance.
    const face=-Math.PI/2;
    box(x,1.5,z,4,3,2.98,white,0,0,0,wallMat);
    block(x,z,4,2.98);
    shade(5.9,z,3.4,3);
    box(5.92,.09,z,.44,.18,2.48,0x655956);
    box(5.92,1.36,z,.13,2.44,2.56,0x302326);
    // Split plank doors, rubbed paint, iron straps and two ring pulls.
    const boards=canvas(768,(c,n)=>{
      let seed=26;
      const random=()=>((seed=seed*16807%2147483647)/2147483647);
      c.fillStyle="#291912";c.fillRect(0,0,n,n);
      for(let i=0;i<12;i++){
        const x=i*64;
        const g=c.createLinearGradient(0,0,0,n);
        g.addColorStop(0,"#39251e");g.addColorStop(.32,["#794634","#66392c","#71402f"][i%3]);
        g.addColorStop(.82,"#593124");g.addColorStop(1,"#957057");
        c.fillStyle=g;c.fillRect(x+2,0,60,n);
        for(let j=0;j<220;j++){
          c.fillStyle=j%3?"#27130926":"#ffcf9129";
          c.fillRect(x+2+random()*58,random()*n,random()*2,random()*130);
        }
        c.fillStyle="#c790624d";c.fillRect(x+2,0,2,n);
      }
      for(const x of [192,576]){
        c.save();c.translate(x,274);c.rotate(Math.PI/4+(random()-.5)*.14);
        c.fillStyle="#ad2619";c.fillRect(-77,-77,154,154);c.rotate(-Math.PI/4);
        c.font="bold 119px serif";c.textAlign="center";c.fillStyle="#321913";c.fillText("福",0,40);c.restore();
      }
    });
    put(plane,5.84,1.35,z,2.29,2.29,1,white,0,face,0,
      regTint(new T.MeshBasicMaterial({map:boards,vertexColors:true}),.91));
    box(5.82,1.35,z,.06,2.31,.026,0x211919);
    const ring=new T.TorusGeometry(.075,.013,6,20);
    for(const side of [-1,1]){
      box(5.81,1.35,z+side*1.16,.14,2.38,.103,0x452c22);
      for(const y of [.52,2.12]){
        box(5.8,y,z+side*.91,.06,.085,.49,0x302b29);
        for(const d of [.72,.96,1.08])box(5.76,y,z+side*d,.026,.028,.028,0x917762);
      }
      box(5.795,1.22,z+side*.13,.09,.16,.108,0x322924);
      put(ring,5.73,1.16,z+side*.13,1,1,1,0xbb9062,0,face,0);
    }
    detail(scene,"meter",5.91,1.73,z+1.349).rotation.y=face;
    box(5.81,2.5,z,.16,.128,2.48,0x492c20);
    box(5.67,2.84,z,.78,.56,2.97,0x47342b);
    cap(5.61,3.15,z,.95,.105,3.07);
    inscription(scene,"电 脑 维 修",1.61,.382,5.26,2.83,z,"#dfc99f","#372418").rotation.y=face;
    for(const side of [-1,1]){
      box(5.252,2.825,z+side*1.127,.05,.146,.412,0x302322);
      box(5.22,2.79,z+side*1.127,.038,.038,.298,0xffd091,0,0,0,lit);
    }
    lightPool(x - 3.4, z, 3, 4);
    // Leave a flat approach to the cafe between the windrows.
    driftLine(4.62,-24.15,2.95,.98,.245);
    driftLine(4.67,-27.59,2.84,1.1,.29);
    prop("bench", 5.0, -24.6, 0.95, -Math.PI / 2);
    prop("jar", 5.1, -27.6, 0.92, null);
  })();
  // ---- 河边：上坡小路 + 一侧封死 + 河边空地 + 冻河 + 羽化远景 ----
  const river={west:6.6,east:38.6,north:-61.2,south:-41.2};
  const panorama=[];
  (function riverbank() {
    // Merge the snowbanks into the approach terrain. Even at a corner
    // there is just one surface; the ice intersects its tapered toe.
    const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
    const mound=t=>Math.max(0,1-t*t)**2;
    function shore(x,z){
      const bend=.14*Math.sin(z*1.86)+.073*Math.sin(z*3.91);
      const ripple=.15*Math.sin(x*1.43)+.081*Math.sin(x*3.26);
      const level=groundY(x,z);
      const under=smooth((x-6.25-bend)/.75)*smooth((-40.65-z)/.75);
      const lip=mound((x-6.22-bend)/1.08)*smooth((-z-39.35)/1.55);
      const entry=smooth((Math.abs(z+46)-1.7)/2.1);
      const west=lip*(.034+entry*(.38+.34*smooth((-z-51)/2)));
      const south=mound((z+40.75+ripple)/1.23)*smooth((x-1.85)/2.3)*.45;
      const north=mound((z+63.25+ripple)/1.52)*smooth((x-4)/2)*.62;
      const east=mound((x-39.92-bend)/1.52)*.89;
      const crest=Math.hypot(west,south,north,east);
      return level-.047*under+crest*(.87+.12*Math.sin(x*3+z)+.09*Math.cos(z*4-x)+.045*Math.sin(x*7+z*8));
    }
    {
      // Finer sampling near the reeds and ramp, coarser under open ice.
      const xs=[],zs=[];
      for(let i=-140;i<=230;i+=i>=10&&i<50?1:2)xs.push(i/5);
      for(let j=-320;j<=-184;j++)zs.push(j/5);
      const NX=xs.length-1,NZ=zs.length-1;
      const posA = [], uvA = [], colA = [], idxA = [];
      for (let j = 0; j <= NZ; j++)
        for (let i = 0; i <= NX; i++) {
          const x=xs[i],z=zs[j],y=shore(x,z);
          // Start at the physical slope, below the lane at the toe. A raised
          // flat apron here used to occlude half the gate shadow and footprints.
          posA.push(x, j===NZ ? -.005 : y, z);
          // 与村街地坪同一张贴图、同一重复密度（116m/17=6.82m 一格）
          uvA.push(x / 6.82, z / 6.82);
          colA.push(1,1,1);
        }
      for (let j = 0; j < NZ; j++)
        for (let i = 0; i < NX; i++) {
          const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
          idxA.push(a, c, b, b, c, d);
        }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(posA, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uvA, 2));
      geo.setAttribute("color", new T.Float32BufferAttribute(colA, 3));
      geo.setIndex(idxA);
      geo.computeVertexNormals();
      const mesh = new T.Mesh(geo, driftMat);
      scene.add(mesh);
      // 冰面在雪坡下延伸，交线随岸边起伏
      const ice = new T.Mesh(new T.PlaneGeometry(40.1, 23.8),
        regTint(new T.MeshBasicMaterial({
          map: realTex("river", 10, 6), side: T.DoubleSide }), 0.95));
      winterSurface(ice.material,true);
      ice.rotation.x = -Math.PI / 2;
      ice.position.set(25.95, .32, -52.1);
      scene.add(ice);
    }
    for(const sd of [-1,1]){
      driftLine(sd*2.62,-38.92,6.3,2.03,.58,true);
      postLamp(sd*2.3,2.5,-40.6,.23,sd);
    }
    for(let j=2;j<=24;j+=6)prop("reeds",river.east+1,-40.95-j*.94,1.2,null,.55);
    for(const z of [-43.1,-48.3]){
      postLamp(6.1,2.56,z,.25,-1);
    }
    // 冰面只保留材质内的细纹。跳过旧白条的随机序列，保持岸边布景位置。
    for(let i=0;i<60*5;i++)rand();
    for (let i = 0; i < 26; i++) // 平台脚印（静态雪痕）
      ball(-1.5 + Math.sin(i * 0.4) * 1.6 + (i % 2 ? 0.18 : -0.18), 1.205,
        -41.2 - i * 0.42, 0.09, 0.006, 0.17, 0x8fa2c4, 0, i % 2 ? 0.15 : -0.15);
    driftLine(-4.48,-40.93,5.28,1.76,.39);
    // Close both ends of the raised landing without crossing the sled route.
    fenceRun(-6.6,-36.8,-6.6,-52.62);
    fenceRun(6.6,-36.8,6.6,-40.73);
    fenceRun(-6.6,-52.62,6.22,-52.62);
    fenceRun(6.22,-52.62,6.22,-63.32);
    for(const side of [-1,1]){
      fenceRun(side*2.84,-36.8,side*2.84,-40.73);
      fenceRun(side*2.84,-40.73,side*6.6,-40.73);
    }
    driftLine(-6.04,-46.98,13.86,2.33,.66,true);
    driftLine(-.24,-52.64,14.23,1.55,.44);
    // 河边空地道具：芦苇、雪橇、柴垛、灯笼杆
    for (let j = 0; j < 7; j++)
      if(j<2||j>4){
        const z=-42.2-j*1.55;
        prop("reeds",6.05,z,1.25,null,shore(6.05,z)-.21);
      }
    for(let i=0;i<14;i++){
      const x=2.5+.28*i;
      ball(x,groundY(x,-46)+.02,-46+(i%2?.11:-.11),.16,.012,.08,0x9daec5);
    }
    prop("wood", 3.6, -49.6, 1.05, null, 1.12);
    for (const [lx, lz] of [[3.2, -42.2], [3.46, -47.5], [3.4, -51]]) {
      postLamp(lx,3.15,lz,.24,-1);
    }
    // 第七轮：背景墙环绕村子一周——8 段圆柱远景（北河/东荒地/南村庄/西村边，
    // 相邻段镜像复用），段间重叠羽化无硬线，顶部羽化融进夜空
    // 圆柱 theta: 0=南(+z) PI/2=东(+x) PI=北(-z) 3PI/2=西(-x)
    const farNames = ["far-east", "far-east", "river-far", "river-far",
      "far-west", "far-west", "far-south", "far-south"]; // 段中心对准四方向
    for (let k = 0; k < 8; k++) {
      const tex = new T.TextureLoader().load(
        window.REAL_ASSETS[farNames[k]],
        () => { prev = null; });
      tex.wrapS = T.MirroredRepeatWrapping;
      if (k % 2) { tex.repeat.x = -1; tex.offset.x = 1; } // 镜像拼接消接缝
      const seg = new T.Mesh(
        new T.CylinderGeometry(50, 50, 21, 20, 1, true,
          k * Math.PI / 4 + Math.PI / 8 - 0.045, Math.PI / 4 + 0.09),
        regTint(new T.MeshBasicMaterial({ map: tex, side: T.BackSide,
          transparent: true, depthWrite: false, fog: false }), 0.92));
      seg.position.set(0, 5.0, -16);
      seg.renderOrder = -1;
      panorama.push(seg);scene.add(seg);
    }
  })();
  crate(-3.25,3.36);crate(-3.75,-21.8);crate(3.45,-32.2);
  function flushBatch(parent){
    for (let entry of groups) {
      let g = new T.BufferGeometry(),
        d = entry[1];
      for (let k of ["position", "normal", "color", "uv"])
        g.setAttribute(
          k,
          new T.Float32BufferAttribute(
            d[{ position: "pos", normal: "normal", color: "cols", uv: "uv" }[k]],
            k === "uv" ? 2 : 3,
          ),
        );
      if(d.pivot)g.setAttribute("suspension",new T.Float32BufferAttribute(d.pivot,3));
      g.setIndex(d.index);
      parent.add(new T.Mesh(g, entry[0]));
    }
    groups.clear();
  }
  flushBatch(scene);
  // The west lane shares the village world. Rotate its local -Z axis to west.
  const gateX=-5.94,gateZ=-31.95,offsetX=gateX-31.7;
  const fair={
    stalls:[],gateX,gateZ,
    inside:(x,z)=>x<gateX&&x>offsetX-5&&Math.abs(z-gateZ)<9,
    local:p=>({x:gateZ-p.z,z:p.x-offsetX,yaw:p.yaw-Math.PI/2}),
    point:(x,z)=>({x:offsetX+z,z:gateZ-x}),
    walkable:(x,z)=>x>offsetX-4.5&&x< -5.36&&
      Math.abs(z-gateZ)<(x>gateX-.51?1.58:x> -9?4:x> -16?5.98:8.65)
  };
  function enterFair(){
    const firstLamp=halos.length;
    const barrier=(x,z,w,d)=>block(offsetX+z,gateZ-x,d,w);
    Object.assign(fair,springFair({flushBatch,T,scene,box,cyl,ball,put,plane,canvas,cap,woodMat,brick,lit,shade,lantern,lightPool,block:barrier}));
    flushBatch(fair.crowd);
    for(const lamp of halos.slice(firstLamp)){
      lamp.userData.fair=true;
      fair.crowd.add(lamp);
    }
    fair.crowd.rotation.y=Math.PI/2;
    fair.crowd.position.set(offsetX,0,gateZ);
  }
  // ---- NPC：守摊、扫雪、玩仙女棒的孩子、村口邻居 ----
  const people = [];
  function person(x,z,tex,height,name,lines){
    const model=MODELS.villager(height,tex);
    const g=new T.Group(),w=height*.42;
    g.position.set(x,0,z);
    g.rotation.y=tex==="npc-a1"?-Math.PI/2:(x>0?-.97:1.11);
    g.add(model);
    scene.add(g);
    const sh = new T.Mesh(
      new T.PlaneGeometry(w * 1.3, w * 0.55),
      new T.MeshBasicMaterial({
        map: fade, transparent: true, depthWrite: false,
        color: 0x1d1029, opacity: 0.78,
      }),
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.012;
    g.add(sh);
    const npc = { g, model, height, talkUntil: -1, greeting:MODELS.neighbors[tex][6], x, z, name, lines,
      reactUntil: -9, lineAt: 0 };
    people.push(npc);
    if(tex!=="npc-a2")block(x, z, 0.62, 0.62);
    return npc;
  }
  const vendor=person(4.62, -19.3, "npc-a1", 1.87, "鞭炮摊老周",
    ["哎哟，吓我一跳！炮往空地上扔啊。", "这响儿脆！摊上再挑一盒不？",
     "小心我的摊子，炸飞了你得买走。"]);
  person(-2.75, -24.6, "npc-a2", 1.28, "邻居小虎",
    ["哇！再放一个，我给你数着！", "吓死我了，哈哈哈！",
     "这个比我家的响！"]);
  person(2.95, -9.1, "npc-a0", 1.6, "扫雪的刘奶奶",
    ["慢点慢点，别崩着雪人。", "哎哟，这炮仗劲儿真大。",
     "放完记得把纸屑扫一扫啊。"]);
  person(-3.55, -15.6, "npc-b0", 1.66, "二婶",
    ["谁家孩子啊，炮都扔我脚边了！", "过年就得热闹，接着放！",
     "小心点，别往人堆里扔。"]);
  person(2.25, -30.7, "npc-b2", 1.72, "村口李叔",
    ["过了牌坊，走雪坡去滑冰！", "这一下，河里的鱼都醒了。",
     "往冰面上扔，听个脆响。"]);
  person(-3.55, -28.4, "npc-b1", 1.68, "孙爷爷",
    ["哎哟，我这盘棋都让你震乱了。", "过年放炮，图个热闹！",
     "慢点跑，雪地滑。"]);
  // 冬树立牌：与 NPC 同样夜晚调色、朝向玩家、带地面影
  const treeBillboards = [];
  const treeTex = {};
  for(let j=0;j<9;j++){
    for(const side of [-1,1])treeSpots.push([-17-j*3.68,gateZ+side*(11.6+2.8*Math.sin(j*7)**2),5+j%4,j%3]);
    if(j%2===0)treeSpots.push([-47-Math.sin(j)*1.45,gateZ+(j-4)*2.45,6+j%3,j%3]);
  }
  for (const [tx, tz, th, kind] of treeSpots) {
    if(tx< -5&&tx> -44&&tz< -24.4&&tz> -41.8)continue;
    const name = "tree-" + kind;
    if (!treeTex[name])
      treeTex[name] = new T.TextureLoader().load(window.REAL_ASSETS[name], () => {
        prev = null;
      });
    const g = new T.Group();
    g.position.set(tx, 0, tz);
    scene.add(g);
    const wdt = th * 0.42;
    const mesh = new T.Mesh(
      new T.PlaneGeometry(wdt, th),
      regTint(new T.MeshBasicMaterial({
        map: treeTex[name], alphaTest: 0.42, side: T.DoubleSide,
      }), 0.55),
    );
    mesh.position.y = th / 2;
    g.add(mesh);
    const tside = new T.Mesh(
      new T.PlaneGeometry(wdt * 0.6, th),
      regTint(new T.MeshBasicMaterial({
        map: treeTex[name], alphaTest: 0.42, side: T.DoubleSide,
        color: 0x8d99ad,
      }), 0.5),
    );
    tside.position.y = th / 2;
    tside.rotation.y = Math.PI / 2;
    g.add(tside);
    treeBillboards.push({ g, x: tx, z: tz });
  }
  // 炊烟与落雪
  const smoke = [];
  const smokeMat = new T.SpriteMaterial({ map: fade, color: 0xdfe6f5,
    transparent: true, depthWrite: false, opacity: 0.32 });
  for (let side of [-1, 1]) for (let z of [4, -3, -13, -21])
    for (let i = 0; i < 2; i++) {
      const sp = new T.Sprite(smokeMat.clone());
      sp.userData = { x: side * 8.7, z: z - 1.1, off: i / 2 + rand() * 0.2 };
      scene.add(sp);
      smoke.push(sp);
    }
  // Independent world-space trajectories. Opposite edges meet outside the fade radius.
  const snowGeo=new T.BufferGeometry(),snowPos=new Float32Array(1800*3);
  let snowSeed=1729;
  for(let i=0;i<snowPos.length;i++){
    snowSeed=snowSeed*16807%2147483647;
    snowPos[i]=snowSeed/2147483647;
  }
  snowGeo.setAttribute("position",new T.BufferAttribute(snowPos,3));
  const snowUniforms={elapsed:{value:0},pixels:{value:800}};
  const snowfall=new T.Points(snowGeo,new T.ShaderMaterial({
    uniforms:snowUniforms,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float elapsed,pixels;
      varying float opacity,blur,angle;
      void main(){
        float t=elapsed,phase=position.z*37.0+position.x*14.0;
        float size=fract(phase*2.76),swing=t*(0.67+position.y)+phase;
        vec2 p=position.xz*28.0;
        p.x+=t*(0.17+size*.07)+.52*sin(t*.46+position.z*2.)+.14*sin(swing);
        p.y+=.29*cos(t*.54+position.x*3.)+.12*cos(swing*.86);
        p=mod(p-cameraPosition.xz+14.,28.)-14.+cameraPosition.xz;
        float h=mod(position.y*14.-t*(.39+.41*size+.13*position.x)+.066*sin(swing),14.);
        float ground=1.2*smoothstep(36.8,41.,-p.y)-.88*smoothstep(3.6,6.6,p.x)*step(41.,-p.y);
        vec3 pt=vec3(p.x,h,p.y);
        float d=distance(pt,cameraPosition);
        vec4 eye=viewMatrix*vec4(pt,1.);
        gl_Position=projectionMatrix*eye;
        float width=(.017+.037*size*size)*pixels*projectionMatrix[1][1]*.5/max(.55,-eye.z);
        blur=1.-smoothstep(.65,2.,d);
        angle=swing*.52;
        gl_PointSize=clamp(width*(1.+blur),1.8,19.);
        opacity=(.52+.24*size+.09*sin(swing))*(1.-smoothstep(8.,13.8,d))
          *smoothstep(.35,1.3,d)*smoothstep(0.,.25,h-ground)*min(1.,width*.74);
      }`,
    fragmentShader:`
      varying float opacity,blur,angle;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        p=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*p;
        p.y*=1.24;
        float r=length(p);
        float a=1.-smoothstep(.36*(1.-blur),1.,r);
        gl_FragColor=vec4(.93,.97,1.,a*opacity);
      }`
  }));
  snowfall.frustumCulled=false;
  scene.add(snowfall);
  // 可进的门：每栋民房 + 自家
  const doors = [
    { id: "own", name: "自家屋里", x: 0, z: 7.3, kind: "own" },
    { id: "wang", name: "王奶奶家", x: -5.7, z: 4, kind: "guest", host: "王奶奶" },
    { id: "er", name: "二婶家", x: 5.7, z: 4, kind: "guest", host: "二婶" },
    { id: "zhao", name: "赵叔家", x: -5.7, z: -3, kind: "guest", host: "赵叔" },
    { id: "liu", name: "刘奶奶家", x: 5.7, z: -3, kind: "guest", host: "刘奶奶" },
    { id: "first", name: "爷爷奶奶家", x: -5.7, z: -13, kind: "family0" },
    { id: "second", name: "姥姥姥爷家", x: 5.7, z: -13, kind: "family1" },
    { id: "li", name: "李叔家", x: 5.7, z: -21, kind: "guest", host: "李叔" },
    { id: "cafe", name: "黑网吧", x: 5.82, z: -26, kind: "cafe" },
    { id: "stall", name: "鞭炮摊", x: 2.55, z: -19.3, kind: "stall" },
  ];
  const pos = { x: 0, z: 5.8, yaw: 0, pitch: -0.045 },
    spots = {
      snow: [sx, 2.8, sz],
      wood: [2.8, 1.63, -1],
      brick: [1, 0.84, 1.2],
      street: [0, 2.15, -6],
      first: [-1.94, 2.36, -13],
      second: [1.94, 2.36, -13],
      store: [3.3, 2.9, -19.3],
      square: [0, 1.85, -26],
      home: [0, 2, -6],
      stand: [1, 0.84, -26],
      river: [0, 3.1, -40.5],
    };
  // 放在地上的鞭炮：与手上同一造型/配色/比例（grip.js prop 同规格），世界锚定
  const placedMeshes = {}; // id -> group（可摆一排）
  let placedHi = null;
  const litSprites = {};
  const cracks = [];
  const splinter=new T.ConeGeometry(.031,.088,5);
  const iceChip=new T.MeshLambertMaterial({color:0xdcebf8});
  function clearCrack(){
    const mark=cracks.shift();
    scene.remove(mark);mark.geometry.dispose();mark.material.map.dispose();mark.material.dispose();
  }
  const ITEM_RED = 0xc92217, ITEM_GOLD = 0xfbbb44, ITEM_INK = 0x281626;
  const itemChars = ["", "", "蜂", "鼠", "★", "喜", "福", "泉", "羽", "炎", "春", "福"];
  const labelTex = {};
  function charLabel(i) {
    if (!labelTex[i])
      labelTex[i] = canvas(128, (c, n) => {
        c.fillStyle = "#c92217"; c.fillRect(0, 0, n, n);
        c.strokeStyle = "#fbbb44"; c.lineWidth = 5;
        c.strokeRect(7, 7, n - 14, n - 14);
        c.fillStyle = "#ffe083";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "bold 72px serif";
        c.fillText(itemChars[i], n / 2, n / 2 + 4);
      });
    return labelTex[i];
  }
  // 第八轮：地上/投掷鞭炮与鞭炮摊、手持同一张商品抠图，十字片给体积
  const itemRatio = [0.453, 0.57, 0.747, 0.503, 0.297, 0.701,
    0.563, 0.482, 0.802, 0.763, 0.75, 0.688];
  const itemH = [0.24, 0.58, 0.44, 0.46, 0.6, 0.38,
    0.54, 0.44, 0.44, 0.48, 0.46, 0.48];
  const itemTex = {};
  function buildItemMesh(i) {
    // 第九轮：地上/投掷与商店旧图同形状的真 3D 模型（models.js buildItem）
    if (window.MODELS) {
      const g = i===0 ? MODELS.snap() : MODELS.buildItem(i);
      g.scale.setScalar([0.42, 0.62, 0.62, 0.62, 0.52, 0.62,
        0.5, 0.58, 0.58, 0.58, 0.62, 0.62][i]);
      const wrap = new T.Group();
      wrap.add(g);
      return wrap;
    }
    return new T.Group();
  }
  function placeItem(i, x, y, z, id) {
    id = id == null ? "legacy" : id;
    clearPlaced(id);
    const g = buildItemMesh(i);
    const sh = new T.Mesh(new T.PlaneGeometry(0.55, 0.3),
      new T.MeshBasicMaterial({ map: fade, transparent: true,
        depthWrite: false, color: 0x1d1029, opacity: 0.62 }));
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.01;
    g.add(sh);
    g.position.set(x, y, z);
    g.rotation.y = Math.atan2(pos.x - x, pos.z - z);
    g.userData.placedId = id;
    g.userData.item = i;
    scene.add(g);
    placedMeshes[id] = g;
    prev = null;
  }
  function highlightPlaced(id) {
    if (!placedHi) {
      placedHi = new T.Mesh(new T.RingGeometry(0.34, 0.44, 36),
        new T.MeshBasicMaterial({ color: 0xffc23e, transparent: true,
          opacity: 0.95, depthWrite: false, side: T.DoubleSide }));
      placedHi.rotation.x = -Math.PI / 2;
      scene.add(placedHi);
    }
    const g = id != null && placedMeshes[id];
    placedHi.visible = !!g;
    if (g) placedHi.position.set(g.position.x,
      g.position.y + 0.035, g.position.z);
    prev = null;
  }
  function setPlacedLit(id, on) {
    if (!on) {
      if (litSprites[id]) { scene.remove(litSprites[id]); delete litSprites[id]; }
      return;
    }
    const g = placedMeshes[id];
    if (!g || litSprites[id]) return;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: fade,
      color: 0xffa02e, transparent: true, depthWrite: false,
      blending: T.AdditiveBlending, opacity: 0.95 }));
    sp.position.set(g.position.x, g.position.y + 0.42, g.position.z);
    sp.scale.set(0.34, 0.34, 1);
    scene.add(sp);
    litSprites[id] = sp;
    prev = null;
  }
  // 中心准星射线拾取地上鞭炮（自由视角对准即选中）
  function pickPlaced() {
    const ids = Object.keys(placedMeshes);
    if (!ids.length) return null;
    cam.position.set(pos.x, groundY(pos.x, pos.z) + 1.55, pos.z);
    cam.rotation.set(pos.pitch, pos.yaw, 0, "YXZ");
    cam.updateMatrixWorld();
    const ray = new T.Raycaster();
    ray.setFromCamera({ x: 0, y: 0 }, cam);
    const groups = ids.map((id) => placedMeshes[id]);
    const hits = ray.intersectObjects(groups, true);
    for (const h of hits) {
      if (h.distance > 7.5) continue;
      let o = h.object;
      while (o && o.userData.placedId == null) o = o.parent;
      if (o) return o.userData.placedId;
    }
    // 小目标兜底：屏幕中心附近最近的一个
    let best = null, bd = 0.11;
    for (const id of ids) {
      const g = placedMeshes[id];
      const d = Math.hypot(g.position.x - pos.x, g.position.z - pos.z);
      if (d > 7.5) continue;
      v.set(g.position.x, g.position.y + 0.25, g.position.z).project(cam);
      if (v.z > 1 || v.z < -1) continue;
      const sd = Math.hypot(v.x, v.y * 1.6);
      if (sd < bd) { bd = sd; best = id; }
    }
    return best;
  }
  // ---- 瞄准抛物线 + 落点圈 + 飞行中的鞭炮（全世界坐标） ----
  let aimDots = null, aimRing = null, flying = null;
  function aimTrajectory(from, vel, gravity, flightT, danger=false) {
    const N = 26;
    const pts = new Float32Array(N * 3);
    for (let k = 0; k < N; k++) {
      const t = flightT * (0.18 + 0.82 * k / (N - 1));
      pts[k * 3] = from[0] + vel[0] * t;
      pts[k * 3 + 2] = from[2] + vel[2] * t;
      pts[k * 3 + 1] = Math.max(groundY(pts[k * 3], pts[k * 3 + 2]) + 0.03,
        from[1] + vel[1] * t - 0.5 * gravity * t * t);
    }
    if (!aimDots) {
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.BufferAttribute(pts, 3));
      const dotTex = canvas(64, (c) => {
        c.fillStyle = "#fff";
        c.beginPath(); c.arc(32, 32, 26, 0, 6.29); c.fill();
        c.strokeStyle = "#7a2c00"; c.lineWidth = 6;
        c.beginPath(); c.arc(32, 32, 23, 0, 6.29); c.stroke();
      });
      aimDots = new T.Points(geo, new T.PointsMaterial({
        color: 0xffc46a, size: 0.07, map: dotTex, transparent: true,
        opacity: 0.95, depthWrite: false, sizeAttenuation: true }));
      scene.add(aimDots);
      aimRing = new T.Mesh(
        new T.RingGeometry(.275,.32,48),
        new T.MeshBasicMaterial({ color: 0xffb52e, transparent: true,
          opacity: 0.9, depthWrite: false, side: T.DoubleSide }));
      aimRing.rotation.x = -Math.PI / 2;
      scene.add(aimRing);
      const dot = new T.Mesh(new T.CircleGeometry(0.09, 20),
        aimRing.material);
      dot.position.z = .005;
      aimRing.add(dot);
    }
    aimDots.geometry.setAttribute("position",
      new T.BufferAttribute(pts, 3));
    aimDots.visible = aimRing.visible = true;
    const lx = pts[(N - 1) * 3], lz = pts[(N - 1) * 3 + 2];
    aimRing.position.set(lx,pts[pts.length-2]+.015,lz);
    aimRing.material.color.setHex(danger?0xff5839:0xffbb33);
    aimDots.material.color.copy(aimRing.material.color);
    aimDots.geometry.computeBoundingSphere();
    prev = null;
    return [lx, lz];
  }
  function clearAim() {
    if (aimDots) aimDots.visible = aimRing.visible = false;
  }
  function flyItem(i, from, vel, gravity, flightT) {
    clearFlying();
    const g = buildItemMesh(i);
    g.scale.setScalar(1.8);
    scene.add(g);
    flying = { g, from, vel, gravity, flightT, start: worldTime };
    prev = null;
  }
  function clearFlying() {
    if (flying) { scene.remove(flying.g); flying = null; prev = null; }
  }
  function clearPlaced(id) {
    if (id != null) {
      if (placedMeshes[id]) {
        scene.remove(placedMeshes[id]);
        delete placedMeshes[id];
      }
      setPlacedLit(id, false);
      if (placedHi) placedHi.visible = false;
      prev = null;
      return;
    }
    for (const k of Object.keys(placedMeshes)) clearPlaced(k);
  }
  let dark = false,
    nightOverride = 0.85,
    bob = 0,
    kick = 0,
    low = false,quality=1,steady=false,brakeTime=0,lean=0,clock=30;
  const traces=winterTracks(scene,groundY,onIce);
  function resize() {
    prev = null;
    const w = host.clientWidth,
      h = host.clientHeight;
    renderer.setPixelRatio(
      Math.min(
        low ? 1 : quality===2?1.8:1.45,
        devicePixelRatio,
        Math.sqrt((low ? 1e6 : quality===2?3e6:2e6) / (w * h)),
      ),
    );
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.fov = Math.min(
      100,
      Math.max(67, (2 * Math.atan(0.525 / cam.aspect) * 180) / Math.PI),
    );
    cam.updateProjectionMatrix();
  }
  resize();
  function groundY(x, z) {
    if (z >= -36.8 || x<=-9) return 0;
    const u=Math.max(0,Math.min(1,(x-3.6)/3));
    const t=Math.min(1,(-36.8-z)/4.2);
    return (1.2-.88*u*u*(3-2*u))*t*t*(3-2*t)*Math.min(1,(x+9)/2.4);
  }
  function onIce(x, z) {
    return x > river.west && x < river.east && z <= river.south && z > river.north;
  }
  function can(x, z) {
    const zone =
      fair.walkable(x,z) ||
      (Math.abs(x) < 5.45 && z < 7 && z > -36.9) || // 村街
      (Math.abs(x) < 2.15 && z <= -36.9 && z > -41.2) || // 上坡
      (x > -6.3 && x <= river.west && z <= river.south && z > -52.2) || onIce(x,z); // 坡顶路+空地+冰面
    return zone &&
      !colliders.some((b) => !b.target?.broken && x > b[0] && x < b[1] && z > b[2] && z < b[3]);
  }
  const vel = { x: 0, z: 0 };
  function step(dx, dz, dt) {
    const a = Math.cos(pos.yaw), b = Math.sin(pos.yaw);
    // 输入转世界方向（DeepSeek 冰面滑行片段审查适配）
    let ix = dx * a + dz * b, iz = dz * a - dx * b;
    const m = Math.hypot(ix, iz), inv = m > 1 ? 1 / m : 1;
    ix *= inv; iz *= inv;
    const ice = onIce(pos.x, pos.z);
    if(ice&&vel.x*ix+vel.z*iz<-.65)brakeTime=worldTime+.18;
    lean+=((ice?(vel.x*a-vel.z*b)*-.009:0)-lean)*(1-Math.exp(-dt*5));
    const k = ice ? .65 : 6, acc = ice ? 3.2 : 24;
    if(pos.x>3.6&&pos.x<6.6&&pos.z< -41&&ix>0)vel.x+=dt*4;
    const damp = Math.exp(-k * dt);
    vel.x = (vel.x + ix * acc * dt) * damp;
    vel.z = (vel.z + iz * acc * dt) * damp;
    if (!ice && !dx && !dz && Math.hypot(vel.x, vel.z) < 0.05)
      vel.x = vel.z = 0;
    const nx = pos.x + vel.x * dt, nz = pos.z + vel.z * dt;
    if (can(nx, pos.z)) pos.x = nx; else vel.x = 0;
    if (can(pos.x, nz)) pos.z = nz; else vel.z = 0;
    // 玩家脚印：每走 0.62m 落一只脚，左右交替，方向随移动
    if (footLast) {
      footDist += Math.hypot(pos.x - footLast[0], pos.z - footLast[1]);
      const sp = Math.hypot(vel.x, vel.z);
      if (footDist >= 0.62 && sp > 0.25 && !onIce(pos.x, pos.z)) {
        footDist = 0;
        footSide = -footSide;
        addFootprint(pos.x, pos.z, vel.x / sp, vel.z / sp, footSide, 0.72);
      }
    }
    footLast = [pos.x, pos.z];
    if (dx || dz || Math.hypot(vel.x, vel.z) > 0.4) bob += dt * 10;
    return { speed: Math.hypot(vel.x, vel.z), ice };
  }
  function project(name) {
    const p = spots[name];
    if (!p) return null;
    v.set(...p).project(cam);
    return {
      x: (v.x + 1) * 0.5,
      y: (1 - v.y) * 0.5,
      visible: v.z < 1 && v.z > 0 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1,
      d: Math.hypot(p[0] - pos.x, p[2] - pos.z),
    };
  }
  // Reuse the village renderer for conversations at the counter and indoors.
  // Counter and computer desks are composed for the visible area above the sheet.
  function businessRoom(n,hall){
    const cafe=n===3;
    const paints=new Map(),cube=new T.BoxGeometry();
    // Rigid goods share a draw per geometry/material pair. Moving actors stay separate.
    function batchStock(){
      hall.updateMatrixWorld(true);
      const groups=new Map();
      hall.traverse(m=>{
        if(!m.isMesh||m.material.transparent||m.children.length)return;
        const key=m.geometry.id+"/"+m.material.id;
        if(!groups.has(key))groups.set(key,[]);
        groups.get(key).push(m);
      });
      for(const list of groups.values()){
        if(list.length<3)continue;
        const first=list[0],batch=new T.InstancedMesh(first.geometry,first.material,list.length);
        batch.frustumCulled=false;
        list.forEach((m,i)=>{
          batch.setMatrixAt(i,m.matrixWorld);
          m.parent.remove(m);
        });
        hall.add(batch);
      }
    }
    function timber(x,y,z,w,h,d,color){
      if(!paints.has(color))paints.set(color,new T.MeshLambertMaterial({color}));
      const m=new T.Mesh(cube,paints.get(color));
      m.position.set(x,y,z);m.scale.set(w,h,d);hall.add(m);
      return m;
    }
    // Reuse the printed textures on several different package shapes.
    const stock=new Map();
    function print(id,paint,lit=false,size=256){
      if(stock.has(id))return stock.get(id);
      const tex=canvas(size,(p,n)=>{p.scale(n/256,n/256);paint(p);});
      tex.anisotropy=4;
      const material=lit?new T.MeshBasicMaterial({map:tex}):new T.MeshLambertMaterial({map:tex});
      stock.set(id,material);return material;
    }
    function fitted(parent,geo,material,x,y,z){
      const m=new T.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m;
    }
    function type(p,text,x,y,h,color){
      p.fillStyle=color;p.font="bold "+h+"px serif";p.textAlign="center";p.textBaseline="middle";
      p.fillText(text,x,y);
    }
    function disc(p,x,y,r,col){
      p.fillStyle=col;p.beginPath();p.arc(x,y,r,0,Math.PI*2);p.fill();
    }
    const grain=print("wood",p=>{
      p.fillStyle=cafe?"#603a24":"#a7592d";p.fillRect(0,0,256,256);
      for(let i=0;i<2200;i++){
        p.fillStyle=i%3?"#33180933":"#ffbd7544";
        p.fillRect(Math.random()*276-20,Math.random()*256,Math.random()*41,.2+Math.random()*.6);
      }
      p.fillStyle="#35180855";for(let j=0;j<4;j++)p.fillRect(0,j*64,256,1.1);
    });
    grain.map.wrapS=T.RepeatWrapping;grain.map.repeat.x=6;
    const shadeTex=canvas(64,p=>{
      const d=p.createRadialGradient(32,32,1,32,32,32);
      d.addColorStop(0,"#140907e8");d.addColorStop(.56,"#15050888");d.addColorStop(1,"#13060600");
      p.fillStyle=d;p.fillRect(0,0,64,64);
    });
    const soft=new T.MeshBasicMaterial({map:shadeTex,transparent:true,depthWrite:false});
    function contact(x,z,w,d){
      fitted(hall,new T.PlaneGeometry(w,d),soft,x,.003,z).rotation.x=-Math.PI/2;
    }
    const labels=[
      ["橘子汽水","#cc351e","#ffda65"],["冰汽水","#096963","#cef3cb"],
      ["麦乳精","#8b201b","#ffcb65"],["奶糖","#23608a","#ffeac2"],
      ["芝麻饼","#cc6221","#ffdb84"],["花生酥","#ae2935","#ffde82"],
      ["脆脆面","#be2212","#ffbf2b"],["瓜子","#18644e","#fff3ba"],
      ["牛肉面","#b42212","#f5d664"],["山楂片","#c63129","#ffdca9"]];
    function wrapper(id){
      return print("pack"+id,p=>{
        const [name,c,g]=labels[id];
        p.fillStyle=c;p.fillRect(0,0,256,256);
        for(let j=0;j<24;j++){
          p.fillStyle="#ffdd9826";p.beginPath();p.moveTo(128,141);
          for(let k=0;k<2;k++){const a=(j+.48*k)*Math.PI/12;p.lineTo(128+220*Math.sin(a),141+220*Math.cos(a));}
          p.fill();
        }
        p.fillStyle=g;for(const y of [7,16,235,244])p.fillRect(0,y,256,4);
        p.save();p.translate(128,57);p.scale(1,.42);disc(p,0,0,62,g);p.restore();
        type(p,"丰年",128,58,32,c);
        const fs=name.length===4?46:54;
        type(p,name,130,119,fs,"#491b18");type(p,name,128,115,fs,"#fff7dc");
        if(id===8||id===6){
          disc(p,128,184,47,"#fff5cd");disc(p,128,184,39,"#a42d12");
          for(let k=0;k<8;k++){
            p.beginPath();p.strokeStyle="#ffcb51";p.lineWidth=3;
            p.moveTo(102,162+k*6);p.bezierCurveTo(127,192+k*5,138,141+k*7,155,166+k*6);p.stroke();
          }
        }else{
          for(let j=0;j<3;j++){
            const x=93+j*35,y=179+(j%2)*17;
            disc(p,x,y,29,"#662818");disc(p,x-2,y-3,27,g);disc(p,x-7,y-9,16,id===0?"#fa8b19":"#fff0ba");
            p.fillStyle="#518131";p.beginPath();p.ellipse(x+12,y-25,17,7,-.52,0,Math.PI*2);p.fill();
          }
        }
      });
    }
    // Front arcs of labels follow the vessel. The back stays glass or painted metal.
    const arcs=new Map();
    function wrap(parent,id,x,y,z,r1,r2,h){
      const key=[r1,r2,h].join("/");
      if(!arcs.has(key))arcs.set(key,new T.CylinderGeometry(r1,r2,h,20,1,true,-1.36,2.72));
      return fitted(parent,arcs.get(key),wrapper(id),x,y,z);
    }
    const enamel=new T.MeshPhongMaterial({color:0xbca379,shininess:42});
    const ceramic=new T.MeshPhongMaterial({color:0xffefd0,shininess:22});
    hall.background=new T.Color(cafe?0x112434:0x582912);
    hall.add(new T.HemisphereLight(cafe?0xa4c7df:0xffe6bf,cafe?0x455078:0xc07555,cafe?.239:.79));
    const light=new T.DirectionalLight(cafe?0xffdbae:0xffdfba,cafe?.132:.68);
    light.position.set(-3,4,3);hall.add(light);
    if(!cafe)timber(0,1,-1.8,19,8,.1,cafe?0x405354:0x88482e);
    timber(0,-.064,.04,16,.128,2.24,cafe?0x563928:0x884525).material=grain;
    timber(0,-1,1.09,16,1.82,.09,0x60301c);
    timber(0,-.035,1.16,16,.024,.015,0xbc8950);
    if(cafe){
      for(let i=-3;i<=3;i++){
        const desk=new T.Group();desk.position.x=i*1.71;hall.add(desk);
        detail(desk,"crt",-.22,0,0);
        const tower=detail(desk,"tower",.6,0,-.17);
        if(i===0||i===-2){
          detail(desk,"phones",.6,0,-.17);
          timber(i*1.71+.786,1.099,.193,.066,.032,.202,0x31303a);
          timber(i*1.71+.786,1.118,.29,.071,.061,.021,0x454456);
          const wire=new T.CatmullRomCurve3([[.58,.676,.264],[.54,.452,.306],[.394,.218,.396],[.44,.014,.485],[.541,.011,.49],[.52,.03,.202]].map(q=>new T.Vector3(...q)));
          fitted(desk,new T.TubeGeometry(wire,32,.007,6),new T.MeshLambertMaterial({color:0x1c171c}),0,0,0);
        }
        const sticker=print("sticker",p=>{
          p.fillStyle="#143d8a";p.fillRect(0,0,256,256);
          p.strokeStyle="#cce3fc";p.lineWidth=8;p.strokeRect(10,10,236,236);
          type(p,"PC",128,104,118,"#f0efdc");type(p,"2000",128,196,55,"#e9e5c4");
        });
        fitted(tower,new T.PlaneGeometry(.092,.098),sticker,.116,.302,.359).rotation.z=-.065;
        inscription(desk,"0"+(i+4),.133,.069,-.212,.205,.295,"#b82714","#fff4ce");
        const keys=print("keys",p=>{
          p.clearRect(0,0,256,256);
          // Nicotine yellowing around the keys, polished finger pads on common keys.
          for(let r=0;r<5;r++)for(let j=0;j<15;j++){
            if(r===4&&j>=3&&j<=9)continue;
            p.fillStyle="#b77a3140";p.fillRect(j*17+1,r*51+3,15,44);
            if([18,32,33,34,48].includes(r*15+j)){
              p.fillStyle="#fff8df69";p.beginPath();p.ellipse(j*17+8,r*51+24,6,16,0,0,6.29);p.fill();
            }
          }
          ["ESC 1 2 3 4 5 6 7 8 9 0 - + ← *","TAB Q W E R T Y U I O P [ ] 7 8","A S D F G H J K L : ' ↵ 4 5 6","Z X C V B N M , . / ↑ 1 2 3 .","C A / _ _ _ _ _ _ _ ← ↓ → 0 ."].forEach((row,r)=>{
            row.split(" ").forEach((k,j)=>{if(k!=="_")type(p,k,j*17+9,r*51+25,k.length>1?7:12,"#26272d");});
          });
        });
        keys.transparent=true;
        fitted(desk,new T.PlaneGeometry(.995,.326),keys,-.216,.113,.637).rotation.x=-Math.PI/2;
        contact(i*1.71-.22,.284,1.49,1.48);contact(i*1.71+.6,.26,.68,1);

        const screen=document.createElement("canvas");screen.width=384;screen.height=288;
        const p=screen.getContext("2d");
        const sky=p.createLinearGradient(0,0,0,288);
        sky.addColorStop(0,"#082663");sky.addColorStop(.62,i%2?"#de786e":"#58b5d5");sky.addColorStop(1,"#0d437a");
        p.fillStyle=sky;p.fillRect(0,0,384,288);
        p.fillStyle="#ffdfa2";p.beginPath();p.arc(290,124,39,0,Math.PI*2);p.fill();
        for(let j=0;j<3;j++){
          p.fillStyle=["#5572a1","#244774","#112d5d"][j];
          for(let k=0;k<96;k++){
            const h=151+j*29+Math.floor(6*Math.sin(k*.117+j*3)+3*Math.cos(k*.29+j))*4;
            p.fillRect(k*4,h,4,288-h);
          }
        }
        p.textAlign="center";p.fillStyle="#ffeaab";p.font="bold 44px serif";p.fillText("新 春 快 乐",192,84);
        p.fillStyle="#d2f9ff";p.font="bold 21px monospace";p.fillText("老街网吧   /   0"+(4+i)+" 号机",192,239);
        p.fillStyle="#09163838";for(let k=0;k<288;k+=4)p.fillRect(0,k,384,1);
        if(i!==0){
          // The neighbouring stations are idle or at a period-style desktop.
          if(i%2){
            p.fillStyle="#15666a";p.fillRect(0,0,384,288);
            for(let j=0;j<4;j++){
              p.fillStyle=["#d8d7c6","#e7af56","#9bbdef","#5cb1be"][j];p.fillRect(16,10+j*53,24,21);
              type(p,["电脑","文件夹","收件箱","网络"][j],28,39+j*53,11,"#f4f5eb");
            }
            p.fillStyle="#d0d2cc";p.fillRect(0,263,384,25);p.fillRect(77,67,242,137);
            p.fillStyle="#0c307e";p.fillRect(81,71,234,23);
            type(p,"欢迎使用",130,82,14,"#ffffff");type(p,"请向柜台领取上机卡",192,138,18,"#141f2e");
            type(p,"开始",24,275,14,"#102536");
          }else{p.fillStyle="#0d1626";p.fillRect(0,0,384,288);type(p,"待机",192,144,20,"#5aa897");}
        }
        for(let y=0;y<288;y+=3){p.fillStyle="#0716341c";p.fillRect(0,y,384,1);}
        const vignette=p.createRadialGradient(192,144,68,192,144,230);
        vignette.addColorStop(0,"#13122c00");vignette.addColorStop(1,"#0b1735be");
        p.fillStyle=vignette;p.fillRect(0,0,384,288);
        p.fillStyle="#bfdfff26";p.beginPath();p.moveTo(18,10);p.lineTo(228,10);p.lineTo(5,132);p.fill();
        const glass=new T.PlaneGeometry(.899,.671,24,16),v=glass.attributes.position;
        for(let j=0;j<v.count;j++)v.setZ(j,.031*(1-(v.getX(j)/.45)**2)*(1-(v.getY(j)/.336)**2));
        const picture=new T.Mesh(glass,new T.MeshBasicMaterial({map:new T.CanvasTexture(screen)}));
        if(i===0)picture.name="screen04";
        else picture.material.color.setHex(0x799595);
        picture.position.set(-.22,.634,.33);desk.add(picture);
        timber(i*1.71+.89,.65,-.35,.038,1.3,1.46,0x28302a);
      }
      for(let j=-3;j<=3;j++){
        const x=j*1.71;
        timber(x+.876,-.74,1.13,.055,1.32,.052,0x321c17);
        timber(x,-.37,1.158,1.35,.406,.04,0x3b251c);
        timber(x,-.37,1.182,1.29,.358,.018,0x503527);
        const loop=new T.CatmullRomCurve3([new T.Vector3(x+.612,.066,.76),new T.Vector3(x+.67,.011,1.15),
          new T.Vector3(x+.533,-.33,1.242),new T.Vector3(x+.316,-.11,1.19)]);
        hall.add(new T.Mesh(new T.TubeGeometry(loop,14,.009,5),paints.get(0x321c17)));
      }
      // A half-open cup on the near corner, with two bamboo chopsticks.
      const cup=new T.Group();cup.position.set(-1.033,.008,.788);hall.add(cup);
      contact(-1.033,.806,.599,.501);
      fitted(cup,new T.CylinderGeometry(.163,.126,.347,32,1,true),new T.MeshPhongMaterial({color:0x911e18,side:T.DoubleSide}),0,.18,0);
      wrap(cup,8,0,.18,0,.165,.128,.341);
      for(const [y,r] of [[.018,.13],[.354,.166]])
        fitted(cup,new T.TorusGeometry(r,.009,6,30),ceramic,0,y,0).rotation.x=Math.PI/2;
      fitted(cup,new T.CylinderGeometry(.155,.155,.01,24),new T.MeshBasicMaterial({color:0x9c481c}),0,.306,0);
      for(const side of [-1,1]){
        const stick=fitted(cup,new T.CylinderGeometry(.01,.007,.556,8),enamel,.069+side*.023,.539,0);
        stick.rotation.z=-.34+side*.047;
      }
      for(let j=-1;j<=1;j++){
        const x=j*1.71;
        for(let k=0;k<3;k++){
          const line=new T.CatmullRomCurve3([[x-.78,1.04,-.74],[x-.632,.313,-.74],[x-.41,.177,-.628],[x+.385,.34+k*.08,-.54]].map(v=>new T.Vector3(...v)));
          fitted(hall,new T.TubeGeometry(line,18,.009,6),paints.get(0x321c17),0,0,0);
        }
      }
      // The rear aisle is behind the real desk and visible through the gaps
      // between partitions. The foreground stays in camera space in the room.
      const aisleMap=new T.TextureLoader().load("assets/in-cafe.webp");
      fitted(hall,new T.PlaneGeometry(4.55,6.06),new T.MeshBasicMaterial({map:aisleMap,color:0xb0b7be}),.45,1.109,-2.92);
      // Painted side walls extend beyond the view on wide screens.
      const plaster=print("plaster",p=>{
        p.fillStyle="#736a52";p.fillRect(0,0,256,256);
        p.fillStyle="#254143";p.fillRect(0,118,256,138);
        for(let i=0;i<4800;i++){
          p.fillStyle=i%2?"#3024171c":"#f4dcbc12";
          p.fillRect(Math.random()*256,Math.random()*256,2,1+Math.random()*12);
        }
      });
      for(const side of [-1,1]){
        const edge=.45+side*2.269;
        timber(edge+side*4,1.18,-2.973,8,7,.154,0x32271c).material=plaster;
        timber(edge,1.28,-2.801,.102,6,.22,0x47342b);
        timber(edge+side*.735,1.51,-2.76,1.06,1.34,.075,0x221e19);
        const notice=inscription(hall,side<0?"爱护机器":"轻声上网",.959,.28,edge+side*.735,1.899,-2.714,"#533128","#c59f6c");
        notice.rotation.z=side*.04;
        for(let k=0;k<6;k++)timber(edge+side*.735,1.611-k*.102,-2.715,.714-.163*(k%3),.014,.012,0x8e8769);
      }
      const mist=new T.Group();hall.add(mist);
      const bloom=(x,y,z,w,h,col,opacity)=>{
        const mat=new T.SpriteMaterial({map:fade,color:col,transparent:true,opacity,
          depthWrite:false,blending:T.AdditiveBlending});
        const spot=new T.Sprite(mat);spot.scale.set(w,h,1);spot.position.set(x,y,z);hall.add(spot);
        return spot;
      };
      const tube=timber(-.33,2.066,-1.62,1.53,.033,.091,0xd6ffeb);
      tube.material=new T.MeshBasicMaterial({color:0xb3dedc});
      timber(-.33,2.116,-1.65,1.67,.055,.128,0x445449);
      for(const side of [-1,1]){
        timber(-.33+side*.69,2.31,-1.65,.009,.389,.009,0x23221f);

      }
      const haze=bloom(-.33,2.02,-1.47,3.63,.946,0x88fff7,.48);
      bloom(-.31,1.86,-1.362,2.77,1.81,0x8dcfd3,.19);
      const glow=new T.PointLight(0x70b8ff,1.06,1.63);
      glow.position.set(-.233,.49,.745);hall.add(glow);
      const amber=new T.PointLight(0xff903d,1.32,3.3);
      amber.position.set(-1.67,1.17,1.474);hall.add(amber);
      bloom(-.22,.643,.421,1.67,1.26,0x488fff,.22);
      bloom(-1.785,1.316,-.5,1.48,1.83,0xff8532,.24);
      for(const x of [-1.93,-.22,1.49]){
        const spill=fitted(hall,new T.PlaneGeometry(1.27,.87),
          new T.MeshBasicMaterial({map:fade,transparent:true,depthWrite:false,
            color:x<0?0x6eacff:0x62ece8,opacity:.32,blending:T.AdditiveBlending}),x,.009,.59);
        spill.rotation.x=-Math.PI/2;
      }
      // A yellowing handwritten rate slip and a pair of old power leads.
      const tag=inscription(hall,"两元一小时",.718,.205,.595,1.228,.1,"#c2a779","#3a2015");
      tag.rotation.z=-.053;
      timber(.584,1.118,.083,.044,.192,.029,0x31281e);
      for(let k=0;k<2;k++){
        const wire=new T.CatmullRomCurve3([[-3.2,2.51,-1.34],[-1.69,2.227+k*.109,-1.365],[-.64,2.251+k*.092,-1.38],[.86,2.13+k*.103,-1.346],[3.36,2.61,-1.38]].map(v=>new T.Vector3(...v)));
        fitted(hall,new T.TubeGeometry(wire,42,.008,6),paints.get(0x321c17),0,0,0);
      }
      const steam=canvas(128,(c,n)=>{
        for(let i=0;i<22;i++){
          const x=62+Math.sin(i*.31)*12,y=113-i*4.7,r=10+i*1.3;
          const gr=c.createRadialGradient(x,y,0,x,y,r);
          gr.addColorStop(0,"#dfebff33");gr.addColorStop(1,"#d7faff00");
          c.fillStyle=gr;c.fillRect(x-r,y-r,2*r,2*r);
        }
      });
      for(let j=0;j<9;j++){
        const puff=new T.Sprite(new T.SpriteMaterial({map:steam,transparent:true,depthWrite:false,opacity:.12}));
        mist.add(puff);
      }
      const screenLight=hall.getObjectByName("screen04").material;
      const sweep=fitted(hall,new T.PlaneGeometry(.84,.072),
        new T.MeshBasicMaterial({color:0xb9e5ff,transparent:true,opacity:.036,
          depthWrite:false,blending:T.AdditiveBlending}),-.22,.634,.365);
      rooms[n].tick=t=>{
        sweep.position.y=.923-(t*.193%1)*.578;
        const strength=.94+.048*Math.sin(t*2.77)+.012*Math.sin(t*5);
        glow.intensity=1.06*strength;
        screenLight.color.setRGB(.89*strength,strength,strength);
        haze.material.opacity=.48+.025*Math.sin(t*1.8);
        mist.children.forEach((p,i)=>{
          if(i<4){
            const f=(t*.372+i*.25)%1;
            p.position.set(-1.047+.085*f*Math.sin(t*1.61+i),.397+f*.654,.803);
            p.scale.set(.145+.332*f,.408+.16*f,1);
            p.material.opacity=.167*Math.sin(f*Math.PI);
          }else{
            p.position.set(-2.1+(i-4)*1.02+.49*Math.sin(.24*t+i),1.401+.172*Math.cos(t*.23+i),-.624);
            p.scale.set(2.28,1.09,1);p.material.opacity=.094;p.material.rotation=.125*t+i;
          }
        });
      };
      batchStock();
      return;
    }
  }
  const rooms = [];
  let indoors = -1;
  function room(n) {
    if (indoors === n) return;
    indoors = n;
    if(rooms[n])rooms[n].frame=null;
    prev = null;
    if (n < 0) return;
    if (rooms[n]) return;
    if(n===2){
      rooms[n]={hall:scene,eye:new T.PerspectiveCamera(62,1,.1,110)};
      return;
    }
    const hall = new T.Scene(),
      eye = new T.PerspectiveCamera(52, 1, 0.1, 30);
    rooms[n] = { hall, eye };
    if(n===3){businessRoom(n,hall);return;}
    hall.background = new T.Color(0x903c26);
    hall.add(new T.HemisphereLight(0xfff6e3, 0xe09273, 0.74));
    const light = new T.DirectionalLight(0xffead3, 0.52);
    light.position.set(-3, 5, 4);
    hall.add(light);
    const box = new T.BoxGeometry(),
      ball = new T.SphereGeometry(0.5, 24, 16);
    function part(parent, x, y, z, w, h, d, color, round = false) {
      const mesh = new T.Mesh(
        round ? ball : box,
        new T.MeshLambertMaterial({ color }),
      );
      mesh.position.set(x, y, z);
      mesh.scale.set(w, h, d);
      parent.add(mesh);
      return mesh;
    }
    const wood = 0x77351e,
      red = 0xd31c15,
      gold = 0xffbe32;
    part(hall, 0, 0, -2, 20, 15, 0.2, 0xf4bb83);
    for (let j = -6; j <= 6; j++)
      part(hall, j * 1.2, 0, -1.8, 0.12, 12, 0.1, wood);
    {
      part(hall, 0, 1, -1.6, 2.3, 2, 0.1, 0x413b66);
      for (let k = -3; k <= 3; k++) {
        part(hall, k * 0.36, 1, -1.5, 0.045, 2, 0.07, wood);
        part(hall, 0, 1 + k * 0.32, -1.5, 2.3, 0.045, 0.07, wood);
      }
      part(hall, 0, 1.32, -1.39, 0.6, 0.6, 0.06, red).rotation.z = 0.785;
    }
    for (let j of [-1, 1]) {
      part(hall, j * 1.07, 1.64, 0.2, 0.55, 0.61, 0.55, red, true);
      part(hall, j * 1.07, 1.31, 0.2, 0.31, 0.08, 0.31, gold);
      part(hall, j * 1.07, 1.13, 0.2, 0.055, 0.34, 0.055, gold);
    }
    const panel = (x, y, z, w, h, map) => {
      const mesh = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map, transparent: true }),
      );
      mesh.position.set(x, y, z);
      hall.add(mesh);
      return mesh;
    };
    {
      panel(0, 1.32, -1.34, 0.59, 0.59, sign("福")).rotation.z = 0.785;
      for (let d of [-1, 1]) {
        for (let a = 0; a < 5; a++)
          panel(
            d * 1.39,
            1.39 - a * 0.35,
            -1.48,
            0.36,
            0.36,
            sign((d < 0 ? "新春迎百福" : "佳节纳千祥")[a]),
          );
      }
    }
    for (let x of [-1.07, 1.07]) {
      for (let j = -2; j <= 2; j++)
        part(
          hall,
          x,
          1.64 + j * 0.095,
          0.2,
          0.56 - j * j * 0.026,
          0.027,
          0.56 - j * j * 0.026,
          0xaf1e0e,
          true,
        );
      part(hall, x, 1.98, 0.2, 0.25, 0.1, 0.25, gold);
      part(hall, x, 2.57, 0.2, 0.022, 1.15, 0.022, red);
      panel(x, 1.64, 0.49, 0.26, 0.26, sign("春"));
    }
    const grain = canvas(512, (c, w) => {
      c.fillStyle = "#812c1b";
      c.fillRect(0, 0, w, w);
      for (let a = 0; a < 470; a++) {
        c.fillStyle = a % 2 ? "#ffba691a" : "#1e091529";
        c.fillRect(
          Math.random() * w,
          Math.random() * w,
          Math.random() * 200,
          1 + Math.random() * 3,
        );
      }
      for (let a = 0; a < 512; a += 64) {
        c.strokeStyle = "#d89140";
        c.lineWidth = 2;
        c.strokeRect(a + 6, 6, 52, 500);
        c.strokeRect(a + 10, 10, 44, 492);
      }
    });
    for (let j = -1; j <= 1; j++) panel(j * 4, -1.34, 1.13, 4, 2, grain);
    panel(0, -0.84, 1.16, 0.65, 0.65, sign("福")).rotation.z =
      0.785;
    for (let side of [-1, 1]) {
      const head = new T.Group(),
        x = side * 0.54,
        hair = 0x978885;
      hall.add(head);
      head.position.set(x, 0.72, 0);
      rooms[n].head = head;
      const face = (...a) => part(head, ...a, true);
      face(0, 0, 0, 0.86, 0.89, 0.79, 0xffc496);
      face(0, 0.18, -0.09, 0.94, 0.73, 0.88, hair);
      if (side === 1) face(0.15, 0.49, -0.18, 0.38, 0.38, 0.38, hair);
      for (let j of [-1, 1]) {
        face(j * 0.42, 0, 0, 0.14, 0.2, 0.14, 0xf9a576);
        face(j * 0.15, 0, 0.373, 0.065, 0.09, 0.047, 0x35171a);
        face(j * 0.154, 0.015, 0.396, 0.02, 0.02, 0.02, 0xffffff);
        face(j * 0.224, -0.095, 0.32, 0.14, 0.075, 0.04, 0xf48162);
        face(j * 0.15, 0.104, 0.368, 0.144, 0.034, 0.04, hair).rotation.z =
          j * 0.09;
        if (side === -1)
          face(j * 0.08, -0.126, 0.38, 0.21, 0.09, 0.066, hair).rotation.z =
            -j * 0.26;
      }
      face(0, -0.067, 0.393, 0.084, 0.077, 0.065, 0xee9064);
      for (let j = -3; j <= 3; j++)
        face(
          j * 0.023,
          -0.186 + j * j * 0.004,
          0.36,
          0.039,
          0.026,
          0.036,
          0x972b25,
        );
      part(
        hall,
        x,
        0.01,
        0,
        0.99,
        1.04,
        0.74,
        side === 1 ? (n ? 0x86426f : red) : 0x254560,
        true,
      );
      part(
        hall,
        x,
        0.33,
        0.04,
        0.85,
        0.18,
        0.72,
        side === 1 ? gold : red,
        true,
      );
      const cloth = side === 1 ? (n ? 0x86426f : red) : 0x254560;
      for (let j of [-1, 1]) {
        part(
          hall,
          x + j * 0.36,
          0.064,
          0.29,
          0.25,
          0.47,
          0.28,
          cloth,
          true,
        ).rotation.z = j * 0.59;
        part(
          hall,
          x + j * 0.29,
          -0.014,
          0.49,
          0.23,
          0.125,
          0.21,
          0xffba85,
          true,
        );
        part(
          hall,
          x + j * 0.34,
          0.021,
          0.397,
          0.22,
          0.102,
          0.2,
          0xbd802e,
          true,
        );
        if (side === -1) {
          const frame = new T.Mesh(
            new T.TorusGeometry(0.131, 0.011, 6, 30),
            new T.MeshBasicMaterial({ color: 0x592f20 }),
          );
          frame.position.set(j * 0.153, -0.009, 0.41);
          head.add(frame);
          part(head, 0, 0, 0.414, 0.064, 0.016, 0.016, 0x592f20);
        }
        if (side === 1) face(0.4 * j, -0.103, 0.14, 0.063, 0.075, 0.067, gold);
      }
      for (let j = 0; j < 3; j++) {
        part(hall, x, 0.21 - j * 0.124, 0.38, 0.192, 0.017, 0.021, 0xfbc362);
        part(hall, x, 0.21 - j * 0.124, 0.396, 0.046, 0.046, 0.04, gold, true);
      }
      // Padded sleeves, frog fasteners and spectacles.
    }
    part(hall, 0, -0.25, 0.66, 14, 0.23, 0.96, wood);
    part(hall, 0, -0.23, 1.15, 14, 0.023, 0.02, gold);
    {
      part(hall, 0, -0.105, 0.81, 0.82, 0.09, 0.39, 0xffe4c1, true);
      for (let j = -1; j <= 1; j++) {
        part(hall, j * 0.21, -0.028, 0.81, 0.215, 0.188, 0.21, 0xff8300, true);
        part(
          hall,
          j * 0.21 + 0.034,
          0.068,
          0.81,
          0.105,
          0.043,
          0.06,
          0x527027,
          true,
        ).rotation.z = 0.33;
      }
    }
  }
  function animateRoom(time) {
    if (indoors < 0 || !rooms[indoors]) return;
    const { hall, eye, head } = rooms[indoors];
    eye.aspect = host.clientWidth / host.clientHeight;
    if(indoors===2){
      const r=rooms[2];
      if(r.frame!=null&&time-r.frame<.5&&r.aspect===eye.aspect)return;
      r.frame=time;r.aspect=eye.aspect;
      eye.position.set(3.2-Math.min(7.6,Math.max(3.8,2.65/eye.aspect)),1.55,-19.3);
      eye.lookAt(4,1.48,-19.3);
      eye.setViewOffset(host.clientWidth,host.clientHeight,0,host.clientHeight*.283,host.clientWidth,host.clientHeight);
      const visible=vendor.g.visible;
      vendor.g.visible=true;
      renderer.render(scene,eye);
      vendor.g.visible=visible;
      return;
    }
    if(indoors===3){
      const r=rooms[indoors];
      if(r.frame!=null&&time-r.frame<.1&&r.aspect===eye.aspect)return;
      r.frame=time;r.aspect=eye.aspect;
      if(r.tick)r.tick(time);
      const depth=Math.max(4.68,3.28/eye.aspect);
      eye.position.set((indoors===3?-1.323:.24)+.092*Math.sin(time*.35),indoors===3?1.53:1.6,depth);
      eye.lookAt(indoors===3?-.057:0,indoors===3?.923:.77,0);
      eye.setViewOffset(host.clientWidth,host.clientHeight,0,host.clientHeight*.283,host.clientWidth,host.clientHeight);
      renderer.render(hall,eye);
      return;
    }
    eye.position.set(
      Math.sin(time) * 0.052,
      0.5,
      Math.max(3.35, 2.92 / eye.aspect),
    );
    eye.setViewOffset(
      host.clientWidth,
      host.clientHeight,
      0,
      host.clientHeight * 0.205,
      host.clientWidth,
      host.clientHeight,
    );
    head.rotation.z = 0.047 * Math.sin(time * 2);
    head.rotation.x = 0.075 * Math.sin(time * 3);
    renderer.render(hall, eye);
  }
  const FOG_DAY = new T.Color(0xa8989c),
    FOG_NIGHT = new T.Color(0x232c4a),
    FILL_DAY = new T.Color(0xf2e2d2),
    FILL_NIGHT = new T.Color(0x8494c4);
  function shouldRender(time, bounce) {
    if (flying || (aimDots && aimDots.visible)) { prev = null; }
    if (prev !== null) {
      const same =
        pos.x === prev.x && pos.z === prev.z && pos.yaw === prev.yaw &&
        pos.pitch === prev.pitch && bob === prev.bob &&
        bounce === prev.bounce && kick === prev.kick &&
        flash.intensity === prev.flash;
      if (same && time - prev.time < 1 / 30) return false;
    }
    if (prev === null) prev = {};
    prev.x = pos.x; prev.z = pos.z; prev.yaw = pos.yaw;
    prev.pitch = pos.pitch; prev.bob = bob; prev.bounce = bounce;
    prev.kick = kick; prev.flash = flash.intensity; prev.time = time;
    return true;
  }
  let mealTime=false,swatTime=-10,swatSide=1;
  function fall(time){
    const age=time-swatTime;
    if(age<0||age>=3.85)return null;
    const ease=(start,span)=>{
      const x=Math.min(1,Math.max(0,(age-start)/span));
      return x*x*(3-2*x);
    };
    // Drop onto the snow, brace, push to one knee, then straighten up.
    const drop=ease(.08,.52),push=ease(1.27,.99),stand=ease(2.37,1.48);
    const depth=drop-.39*push-.61*stand;
    const impact=age<.6?0:Math.sin((age-.6)*20)*Math.exp(-10*(age-.6));
    return {age,depth,drop,push,stand,impact,side:swatSide};
  }
  function render(time, bounce, seconds) {
    worldTime = time;
    const byFair=pos.z< -14&&pos.z> -48&&pos.x<12;
    if(byFair&&!fair.crowd)enterFair();
    if(fair.crowd)fair.crowd.visible=byFair;
    debrisTick();
    if (!shouldRender(time, bounce)) return false;
    if(fair.crowd?.visible)fair.step(time,fair.local(pos));
    let nightFactor = nightOverride; // 第九轮昼夜轮动由 game.js 驱动
    winterNight.value=nightFactor;
    dark = nightFactor > 0.5;
    stallLight.intensity=.47+nightFactor*1.26;
    sky.material.uniforms.night.value = nightFactor;
    scene.fog.color.lerpColors(FOG_DAY, FOG_NIGHT, nightFactor);
    fill.intensity = 0.82 + (0.62 - 0.82) * nightFactor;
    fill.color.lerpColors(FILL_DAY, FILL_NIGHT, nightFactor);
    sun.intensity = 0.61 + (0.13 - 0.61) * nightFactor;
    const warm=Math.max(0,1-Math.abs(clock-206)/53);
    const dawn=Math.max(0,1-clock/75);
    sun.position.set(-9+Math.min(1,clock/220)*18,4+7*Math.max(0,Math.sin(clock/230*Math.PI)),-8);
    sun.color.setRGB(1, .94-warm*.31, .92-warm*.52);
    fill.color.r*=1+.16*warm-.09*dawn;
    scene.fog.density=.022+.012*dawn;
    glow.opacity=.13+.32*nightFactor;wind.value=time;
    const baseLight=.8+.2*nightFactor;
    lampShell.color.setRGB(baseLight+.55*lampBoost,baseLight+1.35*lampBoost,baseLight+.5*lampBoost);
    radiance.value.copy(flash.color).multiplyScalar(Math.min(1.6,flash.intensity*.42));
    for(const halo of halos){
      const {x,z}=halo.position;
      const eye=halo.userData.fair?fair.local(pos):pos;
      halo.visible=(x-eye.x)**2+(z-eye.z)**2<(low?240:840);
      if(halo.visible&&halo.userData.sway){
        const [x0,z0,length]=halo.userData.sway;
        halo.position.x=x0+length*(.084*Math.sin(time*1.36+x0*.38+z0*.24)+.025*Math.sin(time*3.7));
      }
      if(halo.userData.at)halo.material.opacity=.5*Math.max(0,Math.min(1,(nightFactor-halo.userData.at)*6));

    }
    for (const t of tintMats) {
      const k = 1 + (t.night - 1) * nightFactor;
      t.mat.color.setRGB(t.base.r * k*(1+.15*warm-.075*dawn), t.base.g * k, t.base.b * Math.min(1, k * 1.06)*(1-warm*.2));
    }
    for (const tr of treeBillboards)
      tr.g.rotation.y = Math.atan2(pos.x - tr.x, pos.z - tr.z);
    if (aimRing && aimRing.visible) {
      const pulse = 1 + Math.sin(time * 7) * 0.14;
      aimRing.scale.set(pulse, pulse, 1);
    }
    if (flying) {
      const t = Math.min(flying.flightT, time - flying.start);
      flying.g.position.set(
        flying.from[0] + flying.vel[0] * t,
        Math.max(0.05, flying.from[1] + flying.vel[1] * t
          - 0.5 * flying.gravity * t * t),
        flying.from[2] + flying.vel[2] * t);
      flying.g.rotation.x = t * 9;
      flying.g.rotation.y = t * 5;
      if (t >= flying.flightT) clearFlying();
    }
    cam.position.set(pos.x, groundY(pos.x, pos.z) + 1.55 + (steady||onIce(pos.x,pos.z)?0:Math.sin(bob)*.024), pos.z);
    cam.rotation.set(pos.pitch + (steady?0:kick), pos.yaw, steady?0:lean, "YXZ");
    const hitAge=time-swatTime;
    if(!steady&&hitAge>=0&&hitAge<.57){
      const pulse=Math.exp(-8*hitAge)*Math.cos(17*hitAge);
      cam.rotation.y+=swatSide*.097*pulse;
      cam.rotation.z+=swatSide*.061*pulse;
      cam.rotation.x-=.076*pulse;
      cam.position.y-=.052*pulse;
      cam.position.x+=Math.sin(pos.yaw)*.094*pulse;
      cam.position.z+=Math.cos(pos.yaw)*.094*pulse;
    }
    const down=fall(time);
    if(down){
      const {depth,drop,push,stand,impact,side}=down;
      cam.position.y-=1.26*depth-(steady?0:.092*impact);
      const back=.19*depth;
      cam.position.x+=Math.sin(pos.yaw)*back;
      cam.position.z+=Math.cos(pos.yaw)*back;
      cam.rotation.x+=((steady?-.38:-.65)-pos.pitch)*depth;
      if(!steady){
        cam.rotation.z+=side*(.65*drop-.52*push-.13*stand-.09*impact);
        cam.rotation.y+=side*.12*depth;
      }
    }
    kick *= 0.72;
    // Keep the distant painted horizon beyond the whole skating area.
    for(const seg of panorama){
      seg.position.x=pos.x< -8?pos.x+8:Math.max(0,pos.x-10);
      seg.position.z=-16+Math.min(0,pos.z+47);
    }
    sky.position.copy(cam.position);
    const flight=hat.userData.flight||0;
    hat.position.set(.96*flight,1.85+bounce+3.15*flight*(1-flight)-1.63*flight,.48*flight);
    hat.rotation.z=bounce*2.3+flight*4.84;
    for (const npc of people) {
      const reacting = time < npc.reactUntil;
      if(npc.backAt!=null&&npc!==people[1]){
        const a=time-npc.backAt,d=.34*Math.min(1,a*5,Math.max(0,2.4-a));
        npc.g.position.x=npc.x+d*Math.sin(npc.away);npc.g.position.z=npc.z+d*Math.cos(npc.away);
        if(a>=2.4)npc.backAt=null;
      }
      const dx=pos.x-npc.x,dz=pos.z-npc.z;
      npc.g.visible = dx*dx+dz*dz < 23*23 && dx*Math.sin(pos.yaw)+dz*Math.cos(pos.yaw)>-1;
      if (npc.g.visible && (dx*dx+dz*dz<64||reacting||time-(npc.updated||-1)>(low?.19:.09))) {
        npc.updated=time;
        const turn=npc.faceUntil>time&&npc!==people[1];
        if(turn){
          const diff=Math.atan2(dx,dz)-npc.g.rotation.y;
          npc.g.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,seconds*4);
        }
        const angle=Math.atan2(dx,dz)-npc.g.rotation.y;
        npc.model.userData.sweep(time,Math.atan2(Math.sin(angle),Math.cos(angle)),time<npc.talkUntil,reacting,npc.rest);
        if(npc.watching>time)npc.model.userData.head.rotation.x=-.5;
      }
      villageFootsteps(npc,time);
    }
    for (const sp of smoke) {
      const t = (time * 0.07 + sp.userData.off) % 1;
      sp.position.set(sp.userData.x + t * 1.5, 5.45 + t * 2.6, sp.userData.z + t * 0.5);
      const sc = 0.55 + t * 1.9;
      sp.scale.set(sc, sc, 1);
      sp.material.opacity = (mealTime?.58:.3) * (1 - t) * Math.min(1, t * 6);
    }
    for (const f of footPool) {
      if (!f || !f.visible) continue;
      const age = time - f.userData.born;
      if (age > 50) { f.visible = false; continue; }
      f.material.opacity = f.userData.base *
        Math.max(0, 1 - Math.max(0, age - 34) / 16);
    }
    for (const id in litSprites) {
      const sc = 0.3 + Math.abs(Math.sin(time * 17)) * 0.16;
      litSprites[id].scale.set(sc, sc, 1);
    }
    if (placedHi && placedHi.visible) {
      const pulse = 1 + Math.sin(time * 7) * 0.13;
      placedHi.scale.set(pulse, pulse, 1);
    }
    snowUniforms.elapsed.value=time;
    snowUniforms.pixels.value=renderer.domElement.height;
    flash.intensity *= Math.exp(-seconds * 5);
    if (flash.intensity < 0.03) flash.intensity = 0;
    if (kick < 0.0001) kick = 0;
    renderer.render(scene, cam);
    return true;
  }
  // Resolve the closest impact from the same camera ray used for the trail.
  const shotRay=new T.Raycaster(),bounds=new T.Box3(),impact=new T.Vector3();
  function shotHit(x,y){
    shotRay.setFromCamera({x:2*x-1,y:1-2*y},cam);
    let distance=13,kind="",index=-1;
    function test(type,id,x,y,z,w,h,d){
      bounds.min.set(x-w,y,z-d);bounds.max.set(x+w,y+h,z+d);
      if(!shotRay.ray.intersectBox(bounds,impact))return;
      const r=impact.distanceTo(cam.position);
      if(r>=distance||type!=="person"&&r>=10)return;
      // Solid sections of the courtyard wall block the line of sight.
      const dir=shotRay.ray.direction,at=(-6-cam.position.z)/dir.z;
      if(at>0&&at<r&&Math.abs(cam.position.x+dir.x*at)>1.22&&cam.position.y+dir.y*at<2.1)return;
      distance=r;kind=type;index=id;
    }
    if(fair.crowd?.visible){
      for(const b of fair.stalls){
        const p=fair.point(b.x+.54*Math.sign(b.x),b.z);
        test("stall",b.id,p.x,0,p.z,2.01,b.id===5||b.id===8?.68:2.32,.68);
      }
    }
    targets.forEach((b,i)=>{if(!b.broken)test("fragile",i,b.x,0,b.z,b.r,b.h,b.r);});
    for(const p of woodpiles)test("wood",p.id,p.x,p.y,p.z,p.rx,p.h,p.rz);
    test("snow",-1,-1.65,0,-.375,.65,2.3,.625);
    people.forEach((n,j)=>{
      const p=n.g.position;
      test("person",j,p.x,p.y,p.z,n.height*.19,n.height,.26);
    });
    // An unobstructed downward shot ends on the snow, even on the river slope.
    const ray=shotRay.ray;
    for(let d=.15;d<distance;d+=.09){
      ray.at(d,impact);
      if(impact.y<=groundY(impact.x,impact.z)){
        distance=d;kind="ground";index=-1;break;
      }
    }
    return {kind,index,distance};
  }
  function hit(x,y){return shotHit(x,y).kind;}
  return {
    village:{scene,driftMat,people,fade,set lampBoost(v){lampBoost=v;},kid:people[1],hat,nose:snowFigure.children[0].userData.nose},
    pos,
    setNight(k) {
      const v = Math.max(0, Math.min(1, k));
      if (Math.abs(v - nightOverride) > 0.004) prev = null;
      nightOverride = v;
    },
    room,
    animateRoom,
    render,
    project,
    step,
    resize,
    hit,shotHit,woodpiles,woodAt,blast,targets,fair,
    doors,
    spot(name) {
      return spots[name] || null;
    },
    projectPoint(x, y, z) {
      v.set(x, y, z).project(cam);
      const fwd = -Math.sin(pos.yaw) * (x - pos.x)
        - Math.cos(pos.yaw) * (z - pos.z);
      return {
        x: (v.x + 1) * 0.5,
        y: (1 - v.y) * 0.5,
        visible: fwd > 0.15 && v.z < 1 && v.z > -1,
        d: Math.hypot(x - pos.x, z - pos.z),
      };
    },
    eye() {
      return { x: pos.x, y: groundY(pos.x, pos.z) + 1.55, z: pos.z,
        yaw: pos.yaw, pitch: pos.pitch };
    },
    newSnow(){
      while(cracks.length)clearCrack();
      footPool.forEach(f=>f.visible=false);
      traces.reset();
      for(const b of targets)if(b.broken)b.at=worldTime-30;
      debrisTick();
    },
    traces,night:()=>nightOverride,braking:()=>worldTime<brakeTime,
    timeOfDay(value){clock=value%600;},
    settings(q,still){steady=still;quality=q;low=q===0;resize();snowGeo.setDrawRange(0,[650,1250,1800][q]);},
    obstacle(x,z){return colliders.some(b=>!b.target?.broken&&x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]);},
    meal(on){mealTime=on;},river,groundY, onIce, brake(){vel.x=vel.z=0;},
    crackIce(x, z) {
      if (!onIce(x, z)) return false;
      const tex = canvas(256, (c, n) => {
        c.clearRect(0, 0, n, n);
        c.strokeStyle = "rgba(240,248,255,0.95)";
        for (let j = 0; j < 14; j++) {
          const a = (j / 14) * 6.28 + rand() * 0.4;
          c.lineWidth = 2.5 - j % 3 * 0.6;
          c.beginPath(); c.moveTo(128, 128);
          let px = 128, py = 128;
          for (let k = 0; k < 4; k++) {
            px += Math.cos(a + (rand() - 0.5) * 0.5) * 30;
            py += Math.sin(a + (rand() - 0.5) * 0.5) * 30;
            c.lineTo(px, py);
          }
          c.stroke();
        }
        for (let r = 26; r < 120; r += 24) {
          c.lineWidth = 1.4; c.beginPath();
          c.arc(128, 128, r, rand() * 3, rand() * 3 + 3.6); c.stroke();
        }
        const g = c.createRadialGradient(128, 128, 2, 128, 128, 42);
        g.addColorStop(0, "rgba(18,34,58,0.92)");
        g.addColorStop(1, "rgba(18,34,58,0)");
        c.fillStyle = g; c.fillRect(0, 0, n, n);
      });
      const mesh = new T.Mesh(new T.PlaneGeometry(2.3, 2.3),
        new T.MeshBasicMaterial({ map: tex, transparent: true,
          depthWrite: false }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.rotation.z = rand() * 6.28;
      mesh.position.set(x, .345, z);
      scene.add(mesh);
      cracks.push(mesh);
      if(cracks.length>8)clearCrack();
      // 冰屑
      for (let j = 0; j < 16; j++) {
        const chip=new T.Mesh(splinter,iceChip);
        chip.position.set((rand()-.5)*1.45,(rand()-.5)*1.45,.01);
        chip.rotation.set(rand()*3,rand()*3,rand()*3);
        mesh.add(chip);
      }
      prev = null;
      return true;
    },
    rayPoint(nx, ny, dist) {
      const ray = new T.Raycaster();
      ray.setFromCamera({ x: 2 * nx - 1, y: 1 - 2 * ny }, cam);
      const p = ray.ray.at(dist, new T.Vector3());
      return [p.x, Math.max(0.15, p.y), p.z];
    },
    placementTop,previewTop,
    placeItem,
    clearPlaced,
    highlightPlaced,
    setPlacedLit,
    pickPlaced,
    footprints() { return footCount; },
    placedCount() { return Object.keys(placedMeshes).length; },
    aimTrajectory,
    clearAim,
    flyItem,
    clearFlying,
    // Measure across the doorway as well as towards it. At the jamb the
    // vector to the centre points sideways even when looking into the room.
    atDoor(d) {
      if(!d||d.kind==="stall")return false;
      const own=d.kind==="own",side=Math.sign(d.x);
      const depth=own?d.z-pos.z:(d.x-pos.x)*side;
      const across=own?pos.x:pos.z-d.z;
      const facing=own?-Math.cos(pos.yaw):-side*Math.sin(pos.yaw);
      return depth>=0&&depth<=1.55&&Math.abs(across)<=(d.kind==="cafe"?1.28:1.04)&&facing>.24;
    },
    nearDoor() {
      let best = null, bd = Infinity;
      for (const d of doors) {
        const dist = Math.hypot(pos.x - d.x, pos.z - d.z);
        // Keep the original approach distance from the cafe shortcut.
        if (dist < (d.kind==="cafe"?3.95:2.45) && dist < bd) { bd = dist; best = d; }
      }
      return best;
    },
    greetNeighbor() {
      let best=null,range=4;
      for(const npc of people){
        const dx=npc.x-pos.x,dz=npc.z-pos.z,d=Math.hypot(dx,dz);
        if(d<range&&-dx*Math.sin(pos.yaw)-dz*Math.cos(pos.yaw)>.55*d){best=npc;range=d}
      }
      if(!best)return null;
      best.talkUntil=worldTime+3;
      return best.name+"：「"+best.greeting+"」";
    },
    react(source) {
      let best = null, bd = 10;
      for (const npc of people) {
        const dist = Math.hypot((source||pos).x - npc.x, (source||pos).z - npc.z);
        if (dist < bd) { bd = dist; best = npc; }
      }
      if (!best) return null;
      if(bd>5){best.talkUntil=worldTime+1.5;return null;}
      best.reactUntil = worldTime + 2.3;
      const line = best.lines[best.lineAt++ % best.lines.length];
      return { name: best.name, line };
    },
    low() {
      low = true;snowGeo.setDrawRange(0,650);
      resize();
    },
    light(color, power, at) {
      if(power<flash.intensity*.58)return;
      if (at) flash.position.set(at[0], at[1] + 0.4, at[2]);
      else {
        flash.position.copy(cam.position);
        flash.position.y += 1.6;
      }
      flash.color.set(color);
      flash.distance=at&&at[1]>4?26:13;flash.intensity=power;
      prev = null;
    },
    fall,
    swat(time,side){
      swatTime=time;swatSide=side;prev=null;
      return !steady;
    },
    recoil() {
      kick = 0.018;
    },
  };
}
