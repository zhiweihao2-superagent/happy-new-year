"use strict";
// Fixed-size coloured quads: scratches, paw prints and paper share a single draw.
function winterTracks(scene,ground,onIce){
  const T=THREE,N=1600,g=new T.BufferGeometry(),rgb=new T.Color();
  const pos=new T.BufferAttribute(new Float32Array(N*18),3);
  const color=new T.BufferAttribute(new Float32Array(N*18),3);
  g.setAttribute("position",pos);g.setAttribute("color",color);
  const material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,
    transparent:true,opacity:.83,polygonOffset:true,polygonOffsetFactor:-1});
  const layer=new T.Mesh(g,material);
  layer.frustumCulled=false;layer.renderOrder=2;scene.add(layer);
  let cursor=0,total=0,last=null,skid=0;
  const corners=[-1,-1,1,-1,1,1,-1,-1,1,1,-1,1];
  function mark(x,z,angle,width,length,tint){
    const c=Math.cos(angle),s=Math.sin(angle),base=cursor*6;
    rgb.set(tint);
    for(let i=0;i<6;i++){
      const a=corners[i*2]*width*.5,b=corners[i*2+1]*length*.5;
      const X=x+a*c+b*s,Z=z+b*c-a*s;
      pos.setXYZ(base+i,X,ground(X,Z)+.018,Z);
      color.setXYZ(base+i,rgb.r,rgb.g,rgb.b);
    }
    cursor=(cursor+1)%N;total=Math.min(N,total+1);
    g.setDrawRange(0,total*6);pos.needsUpdate=color.needsUpdate=true;
  }
  function stroke(x,z,X,Z,w){
    const angle=Math.atan2(X-x,Z-z);
    mark((x+X)/2,(z+Z)/2,angle,w,Math.hypot(x-X,z-Z)+.025,0xd1ebff);
  }
  g.setDrawRange(0,0);
  // A small pool of soot decals follows the underlying snow slope.
  const marks=[],tex=document.createElement("canvas");
  tex.width=tex.height=128;
  const ink=tex.getContext("2d"),soot=ink.createRadialGradient(64,64,1,64,64,60);
  soot.addColorStop(0,"#281e1bed");soot.addColorStop(.36,"#48332799");
  soot.addColorStop(1,"#493c3300");ink.fillStyle=soot;ink.fillRect(0,0,128,128);
  for(let i=0;i<760;i++){
    const a=i*2.4,r=Math.random()*57*(.84+.16*Math.sin(7*a));
    ink.fillStyle=i%4?"#20181c62":"#ba784a7a";
    ink.fillRect(64+Math.sin(a)*r,64+Math.cos(a)*r,1+Math.random()*2,1.6);
  }
  const ash=new T.MeshBasicMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false});
  let next=0;
  function blast(x,z,force){
    if(!onIce(x,z)){
      let m=marks[next];
      if(!m){
        m=new T.Mesh(new T.PlaneGeometry(1,1,6,6),ash);
        m.geometry.rotateX(-Math.PI/2);m.renderOrder=1;scene.add(m);marks.push(m);
      }
      next=(next+1)%36;
      m.visible=true;m.position.set(x,0,z);m.scale.set(force*1.05,1,force*.83);
      m.rotation.y=Math.random()*6;
      const v=m.geometry.attributes.position,c=Math.cos(m.rotation.y),s=Math.sin(m.rotation.y);
      for(let k=0;k<v.count;k++){
        const u=v.getX(k)*m.scale.x,w=v.getZ(k)*m.scale.z;
        v.setY(k,ground(x+c*u+s*w,z-s*u+c*w)+.012);
      }
      v.needsUpdate=true;m.geometry.computeBoundingSphere();
    }
    for(let j=0;j<14*force;j++){
      const a=Math.random()*6.28,r=force*(.08+Math.random()**1.6*.98);
      mark(x+Math.cos(a)*r,z+Math.sin(a)*r,a*4,.018+Math.random()*.025,
        .028+Math.random()*.056,[0xc41d0b,0xe53721,0x92140c,0xffb637,0xff3620][j%5]);
    }
  }
  return {
    blast,
    count:()=>total,
    reset(){marks.forEach(m=>m.visible=false);next=0;total=cursor=0;last=null;g.setDrawRange(0,0);},
    paper(x,z,a,c){mark(x,z,a,.034,.065,c);},
    paw(x,z,a){
      mark(x,z,a,.05,.042,0x8292af);
      for(let j=-1;j<=1;j++)mark(x+.022*j*Math.cos(a)+.038*Math.sin(a),z-.022*j*Math.sin(a)+.038*Math.cos(a),a,.014,.02,0x8193a8);
    },
    move(p,cart,night,brake){
      material.color.setScalar(1-.55*night);
      if(!onIce(p.x,p.z)){last=null;return;}
      const x=cart?cart.position.x:p.x,z=cart?cart.position.z:p.z;
      const d=last?Math.hypot(x-last.x,z-last.z):99;
      if(d<.14)return;
      if(d<.9&&last.cart===!!cart){
        skid+=d;
        for(const side of [-1,1]){
          const offset=side*(cart?.42:.112)+(cart?0:.06*Math.sin(skid*3));
          const X=x+offset*Math.cos(p.yaw),Z=z-offset*Math.sin(p.yaw);
          stroke(last.x+last[side]*Math.cos(last.yaw),last.z-last[side]*Math.sin(last.yaw),X,Z,cart?.026:.015);
          if(brake)for(let k=0;k<3;k++)mark(X+Math.random()*.18-.09,Z+Math.random()*.18-.09,k,.027,.045,0xf3fdff);
        }
      }
      last={x,z,cart:!!cart,yaw:p.yaw,1:cart?.42:.112+.06*Math.sin(skid*3),[-1]:cart?-.42:-.112+.06*Math.sin(skid*3)};
    }
  };
}

// Short local walks. Leave the lane clear for scripted interactions.
function villageRoutine(w){
  const routes=[
    [[4.62,-19.3],[4.62,-18.6],[4.62,-19.7]],null,null,
    [[-3.55,-15.6],[-2.6,-16.35],[-.38,-16.55],[.48,-16.1]],
    [[2.25,-30.7],[1.55,-31.3],[.5,-32.7],[.58,-34.25]],
    [[-3.55,-28.4],[-3.4,-27.55],[-2.7,-26.8]]
  ];
  return function(t,dt,state,rescue){
    if(rescue)return;
    w.village.people.forEach((n,i)=>{
      if(i===1||n.backAt!=null)return;
      const nearby=Math.hypot(w.pos.x-n.x,w.pos.z-n.z)<3.6;
      const occupied=nearby||n.reactUntil>t||n.talkUntil>t||state.upset[i];
      if(i===2){
        n.rest=!occupied&&((t%18)>14||state.pending===0);
        return;
      }
      const path=routes[i];
      if(!path)return;
      const r=n.walk||(n.walk={next:t+6+i,way:0,dir:1});
      if(!occupied&&t>r.next){
        const [x,z]=path[r.way],dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz);
        if(d<.03){
          if(r.way===0||r.way===path.length-1){
            r.dir=r.way===0?1:-1;r.next=t+4+i;
            n.g.rotation.y=i===3?1.6:i===4?-.56:n.x>0?-1:1;
          }
          r.way+=r.dir;
        }else{
          const f=Math.min(1,dt*(i===5?.44:.78)/d);
          n.x+=dx*f;n.z+=dz*f;
          const a=Math.atan2(dx,dz)-n.g.rotation.y;
          n.g.rotation.y+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*7);
        }
      }
      n.g.position.set(n.x,w.groundY(n.x,n.z),n.z);
    });
  };
}

// Keep the supporting sole in world space. Both the sculpted boots and
// the separate shoes have a sole plane 0.78 model units below the hip.
function villageFootsteps(n,time){
  const rig=n.model.userData,scale=n.model.scale.y;
  const {x,z}=n.g.position,yaw=n.g.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
  let walk=n.gait;
  if(n.seated||!n.g.visible){
    if(walk)rig.hips.forEach(h=>{h.matrixAutoUpdate=true;h.updateMatrix();});
    n.gait=null;
    return;
  }
  if(!walk||Math.hypot(x-walk.x,z-walk.z)>1.4){
    rig.hips.forEach(h=>{h.matrixAutoUpdate=true;h.updateMatrix();});
    walk=n.gait={x,z,time,phase:0,side:0,feet:rig.hips.map((h,i)=>{
      const u=(rig.tailored?h.position.x:(i? .087:-.087))*scale;
      const v=(rig.tailored?0:(i?.048:.004))*scale;
      return {u,v,x:x+c*u+s*v,z:z-s*u+c*v};
    })};
  }
  const dx=x-walk.x,dz=z-walk.z,d=Math.hypot(dx,dz);
  const dt=Math.max(.001,time-walk.time),speed=d/dt/scale;
  walk.x=x;walk.z=z;walk.time=time;
  const length=scale*Math.min(.65,.24+.105*speed);
  const active=d>.0001;
  const foot=walk.feet[walk.side];
  if(!walk.phase&&!active){
    // Turn in place or collect the trailing foot after stopping.
    const off=f=>Math.hypot(f.x-x-c*f.u-s*f.v,f.z-z+s*f.u-c*f.v);
    if(off(foot)<.003){
      if(off(walk.feet[1-walk.side])<.003)return;
      walk.side=1-walk.side;
    }
  }
  const f=walk.feet[walk.side];
  // Advance from the last foot position, even when stopping mid-stride.
  const prev=walk.phase;
  const p=walk.phase=Math.min(1,prev+(active?Math.max(d/length,dt*1.65):dt*6));
  const ease=1-((1-p)/(1-prev))**2*(1+2*p)/(1+2*prev);
  const lead=active?length*.5/d:0;
  f.x+=(x+c*f.u+s*f.v+dx*lead-f.x)*ease;
  f.z+=(z-s*f.u+c*f.v+dz*lead-f.z)*ease;
  if(!prev)walk.height=Math.min(.155,.047+.029*speed);
  const lift=Math.sin(Math.PI*p)*walk.height;
  rig.hips.forEach((h,i)=>{
    const a=walk.feet[i],X=a.x-x,Z=a.z-z;
    // Shear from hip to ankle so the sole remains level through contact.
    h.matrixAutoUpdate=false;
    h.updateMatrix();
    const m=h.matrix.elements;
    m[4]=(a.u-c*X+s*Z)/(.78*scale);
    m[6]=(a.v-s*X-c*Z)/(.78*scale);
    m[5]=1-(i===walk.side?lift:0)/.78;
  });
  if(p===1){walk.side=1-walk.side;walk.phase=0;}
}
