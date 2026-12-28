// Check actual world-space sole positions, independent of the game camera.
const T=require('../dist/three.min.js'),assert=require('assert');
const step=require('vm').runInNewContext(require('fs').readFileSync(require.resolve('../dist/winter.js'),'utf8')+'\nvillageFootsteps');
for(const tailored of [false,true])for(const speed of [.44,.78,3.6])for(const fps of [24,60]){
  const g=new T.Group(),model=new T.Group(),hips=[new T.Group(),new T.Group()];
  model.userData={tailored,hips};g.add(model);model.add(...hips);
  model.scale.setScalar(tailored?.94:.78);
  hips.forEach((h,i)=>h.position.set(tailored?(i?.102:-.102):0,.78,0));
  const n={g,model},up=[0,0];
  let last;
  for(let k=0;k<4*fps;k++){
    const t=k/fps,a=Math.min(t,3)*.4;
    g.position.set((1-Math.cos(a))*speed/.4,0,Math.sin(a)*speed/.4);
    g.rotation.y=a;
    step(n,t);g.updateMatrixWorld(true);
    last=hips.map((h,i)=>{
      const p=new T.Vector3(tailored?0:(i?.087:-.087),-.78,tailored?0:(i?.048:.004)).applyMatrix4(h.matrixWorld);
      if(p.y>.01)up[i]++;
      if(last&&last[i].y<1e-6&&p.y<1e-6)assert(p.distanceTo(last[i])<1e-6,'support slipped');
      if(t>3.5)assert(Math.abs(p.y)<1e-6,'did not settle');
      return p;
    });
  }
  assert(up.every(count=>count>fps/2));
  n.seated=true;hips.forEach(h=>h.rotation.x=-1.34);step(n,5);
  assert(hips.every(h=>h.matrixAutoUpdate&&h.rotation.x===-1.34));
}
console.log('PASS gait');
