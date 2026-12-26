(function(){
'use strict';
var el=document.getElementById('world'), result={active:false,setNight:function(){},move:function(){},turn:function(){}};
window.world3d=result;
if(!window.THREE)return;
try{
var renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));el.appendChild(renderer.domElement);
var scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(70,1,.1,100);
var skyDay=new THREE.Color(0xb0c7d8),skyNight=new THREE.Color(0x111c38);
scene.background=skyDay;scene.fog=new THREE.Fog(0xb0c7d8,20,48);
var hemi=new THREE.HemisphereLight(0xeaf3ff,0x84645a,.9);scene.add(hemi);
var sun=new THREE.DirectionalLight(0xffc08a,.8);sun.position.set(-4,10,5);scene.add(sun);
function mat(c){return new THREE.MeshLambertMaterial({color:c})}
var snow=mat(0xdce9ef),brick=mat(0x994e3f),roof=mat(0x593b37),wood=mat(0x66443a),gold=mat(0xffbc45),red=mat(0xc62f29),dark=mat(0x2a2529);
function box(x,y,z,w,h,d,m){var a=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);a.position.set(x,y,z);scene.add(a);return a}
function ball(x,y,z,r,m){var a=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);a.position.set(x,y,z);scene.add(a);return a}
box(0,-.2,0,70,.4,70,snow);
function house(x,z){box(x,1.7,z,6,3.4,5,brick);var r=box(x,3.6,z,6.5,.45,5.5,roof);r.rotation.z=.04;box(x,3.88,z,6.6,.14,5.5,snow);box(x,1.5,z+2.53,1.25,2.7,.1,wood);box(x-1.8,1.9,z+2.54,1.2,1,.1,gold);box(x+1.8,1.9,z+2.54,1.2,1,.1,gold);ball(x-2.5,3,z+2.8,.25,red);ball(x+2.5,3,z+2.8,.25,red)}
house(-8,-12);house(1,-19);house(10,-12);house(-14,2);house(14,2);
box(-14,1,-1,1,2,24,brick);box(14,1,-1,1,2,24,brick);
for(var i=0;i<5;i++){box(5+i*.48,.35,-2,.43,.55,2,wood)}
ball(-4,.7,-4,.65,snow);ball(-4,1.55,-4,.48,snow);ball(-4,2.2,-4,.32,snow);box(-4,2.58,-4,.7,.18,.7,dark);box(-4,2.78,-4,.45,.35,.45,dark);ball(-4.13,2.26,-3.72,.045,dark);ball(-3.87,2.26,-3.72,.045,dark);
for(var j=0;j<22;j++){var ang=j*2.399,rad=19+(j%3)*2,x=Math.cos(ang)*rad,z=Math.sin(ang)*rad;box(x,1,z,.35,2,.35,wood);ball(x,2.8,z,1.25,mat(0x687c73))}
var pos={x:0,z:5},yaw=0,keys={},last=performance.now();
camera.position.set(0,1.5,5);camera.rotation.order='YXZ';
var objects={snowman:new THREE.Vector3(-4,1.7,-3.6),wood:new THREE.Vector3(6,1,-1),gate:new THREE.Vector3(0,2,-13),brick:new THREE.Vector3(2,.3,0)};
function render(){var now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;if(!document.hidden){var speed=3*dt,dx=0,dz=0;if(keys.forward)dz-=speed;if(keys.back)dz+=speed;if(keys.left)dx-=speed;if(keys.right)dx+=speed;var nx=pos.x+dx*Math.cos(yaw)+dz*Math.sin(yaw),nz=pos.z-dx*Math.sin(yaw)+dz*Math.cos(yaw);pos.x=Math.max(-12,Math.min(12,nx));pos.z=Math.max(-10,Math.min(10,nz));camera.position.set(pos.x,1.5,pos.z);camera.rotation.y=yaw;renderer.render(scene,camera);Object.keys(objects).forEach(function(k){var node=document.querySelector('[data-place="'+(k==='gate'?'village':k)+'"]');if(!node)return;var p=objects[k].clone().project(camera);var visible=p.z<1&&p.z>-1&&Math.abs(p.x)<.9&&Math.abs(p.y)<.9;node.style.display=visible?'':'none';if(visible){node.style.left=((p.x+1)*50)+'%';node.style.top=((1-p.y)*50)+'%';node.style.right='auto'}})}requestAnimationFrame(render)}
function resize(){var w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
window.addEventListener('resize',resize);resize();render();
result.active=true;result.position=function(){return {x:pos.x,z:pos.z,yaw:yaw}};result.turn=function(n){yaw+=n};result.move=function(d){var step=.8,dx=d==='left'?-step:d==='right'?step:0,dz=d==='forward'?-step:d==='back'?step:0;var nx=Math.max(-12,Math.min(12,pos.x+dx*Math.cos(yaw)+dz*Math.sin(yaw))),nz=Math.max(-10,Math.min(10,pos.z-dx*Math.sin(yaw)+dz*Math.cos(yaw)));var blocked=(nx>4.5&&nx<7.6&&nz>-3.4&&nz<-.4)||(Math.pow(nx+4,2)+Math.pow(nz+4,2)<1.4);if(!blocked){pos.x=nx;pos.z=nz}};
result.setNight=function(n){scene.background=n?skyNight:skyDay;scene.fog.color.copy(scene.background);hemi.intensity=n?.45:.9;sun.intensity=n?.35:.8};
renderer.domElement.addEventListener('webglcontextlost',function(e){e.preventDefault();result.active=false;el.className='failed';});
}catch(e){el.className='failed'}
})();
