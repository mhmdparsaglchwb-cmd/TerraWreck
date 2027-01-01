import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const $ = (s) => document.querySelector(s);
const canvas = $("#game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9c8d0);
scene.fog = new THREE.Fog(0xb9c8d0, 38, 125);

const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 240);
camera.position.set(10, 9, 13);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

scene.add(new THREE.HemisphereLight(0xe7f3ff, 0x66503b, 2.0));
const sun = new THREE.DirectionalLight(0xffedcf, 3.0);
sun.position.set(-18, 30, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -38; sun.shadow.camera.right = 38;
sun.shadow.camera.top = 38; sun.shadow.camera.bottom = -38;
scene.add(sun);

const mat = (color, roughness=0.8, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const sandMat = mat(0xc39a62);
const rockMat = mat(0x716d66);
const darkMat = mat(0x242b2e, 0.7, 0.2);
const yellowMat = mat(0xe5a51d, 0.48, 0.12);
const glassMat = new THREE.MeshStandardMaterial({color:0x4d7d88, roughness:0.22, metalness:0.25, transparent:true, opacity:0.78});
const groundSize = 90, segments = 100;
const geo = new THREE.PlaneGeometry(groundSize, groundSize, segments, segments);
geo.rotateX(-Math.PI/2);
const pos = geo.attributes.position;
const colors = [];
const baseHeights = new Float32Array(pos.count);
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i), z=pos.getZ(i);
  const h = 0.35*Math.sin(x*.22)*Math.cos(z*.18)+0.18*Math.sin(z*.47+x*.14)+0.08*Math.cos(x*.72-z*.31);
  pos.setY(i,h); baseHeights[i]=h;
  const c = new THREE.Color().setHSL(0.095 + Math.random()*.018, 0.36, 0.43 + Math.random()*.06);
  colors.push(c.r,c.g,c.b);
}
geo.setAttribute("color", new THREE.Float32BufferAttribute(colors,3));
geo.computeVertexNormals();
const terrain = new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));
terrain.receiveShadow=true; terrain.userData.kind="terrain"; scene.add(terrain);

const groundBase = new THREE.Mesh(new THREE.PlaneGeometry(180,180),mat(0x92734f));
groundBase.rotation.x=-Math.PI/2; groundBase.position.y=-1.45; groundBase.receiveShadow=true; scene.add(groundBase);

function box(parent,w,h,d,material,x,y,z){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function cylinder(parent,r1,r2,h,material,x,y,z,rotZ=0){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16),material);m.position.set(x,y,z);m.rotation.z=rotZ;m.castShadow=true;parent.add(m);return m;
}
const machine = new THREE.Group(); scene.add(machine); machine.position.set(0,0.15,0);
const under = new THREE.Group(); machine.add(under);
box(under,2.8,.48,3.8,darkMat,0,.62,0);
for(const side of [-1,1]){
 const track= new THREE.Mesh(new THREE.BoxGeometry(.55,.9,4.25),darkMat);track.position.set(side*1.38,.52,0);track.castShadow=true;under.add(track);
 for(let i=0;i<7;i++){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.62,16),mat(0x3d4445));wheel.rotation.z=Math.PI/2;wheel.position.set(side*1.42,.5,-1.55+i*.52);wheel.castShadow=true;under.add(wheel);}
}
const cab = new THREE.Group(); cab.position.set(0,1.35,-.25); machine.add(cab);
box(cab,1.45,1.2,1.45,yellowMat,0,.35,0);
box(cab,1.18,.74,1.18,glassMat,0,.42,.03);
box(cab,1.5,.16,1.52,darkMat,0,.98,0);
box(cab,1.6,.12,1.2,yellowMat,0,-.28,.95);
const boomPivot = new THREE.Group(); boomPivot.position.set(0,1.85,.2); cab.add(boomPivot);
const boom = box(boomPivot,.48,.55,2.9,yellowMat,0,0,1.35); boom.rotation.x=-.38;
const joint = new THREE.Group(); joint.position.set(0,-.12,2.65); boomPivot.add(joint);
const stick=box(joint,.34,.4,2.15,yellowMat,0,-.08,1.0); stick.rotation.x=.28;
const bucketPivot=new THREE.Group();bucketPivot.position.set(0,-.12,2.0);joint.add(bucketPivot);
box(bucketPivot,.72,.42,.7,darkMat,0,-.12,.25);
const toothMat=mat(0x414547,0.55,0.3);
for(let i=-1;i<=1;i++) box(bucketPivot,.1,.24,.32,toothMat,i*.22,-.35,.55);
const exhaust=cylinder(cab,.12,.12,.7,darkMat,.55,1.2,-.4);
const beacon=new THREE.Mesh(new THREE.SphereGeometry(.13,12,8),mat(0xff8b21,0.3));beacon.position.set(-.5,1.25,-.45);cab.add(beacon);

const rockGroup=new THREE.Group();scene.add(rockGroup);
for(let i=0;i<46;i++){
 const x=(Math.random()-.5)*72,z=(Math.random()-.5)*72;
 if(Math.hypot(x,z)<7)continue;
 const r=.25+Math.random()*.7;
 const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(r,0),i%3?rockMat:mat(0x8a765e));
 rock.position.set(x,-.15,z);rock.scale.y=.55+Math.random()*.5;rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;rock.receiveShadow=true;rockGroup.add(rock);
}
const pyramidMat=mat(0xb58a55);
function pyramid(x,z,size){
 const g=new THREE.ConeGeometry(size, size*1.05,4);g.rotateY(Math.PI/4);
 const p=new THREE.Mesh(g,pyramidMat);p.position.set(x,size*.48-.1,z);p.castShadow=true;p.receiveShadow=true;scene.add(p);
}
pyramid(-28,-30,11);pyramid(-41,-20,7);pyramid(-22,-43,5.5);

const dustGeo=new THREE.BufferGeometry();
const dustPositions=new Float32Array(120*3);dustGeo.setAttribute("position",new THREE.BufferAttribute(dustPositions,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xe6c18c,size:.13,transparent:true,opacity:.8}));scene.add(dust);
let dustLife=0;

const state={money:0, dirt:0, stone:0, fuel:100, level:1, speed:0, mining:false, yaw:0, camYaw:Math.PI*.25, camPitch:.5, camDist:15, moveX:0, moveZ:0};
const saved=(()=>{try{return JSON.parse(localStorage.getItem("terrawreck-save")||"{}")}catch{return {}}})();
state.money=saved.money||0;state.dirt=saved.dirt||0;state.stone=saved.stone||0;state.level=saved.level||1;
function updateHud(){
 $("#money").textContent=Math.floor(state.money).toLocaleString();
 $("#dirt").textContent=Math.floor(state.dirt).toLocaleString();
 $("#stone").textContent=Math.floor(state.stone).toLocaleString();
 $("#fuel").textContent=Math.max(0,Math.floor(state.fuel))+"%";
 $("#level").textContent="LEVEL "+state.level;
 $("#upgrade-cost").textContent=(250*state.level).toLocaleString();
 $("#upgrade").disabled=state.money<250*state.level;
}
function save(){localStorage.setItem("terrawreck-save",JSON.stringify({money:state.money,dirt:state.dirt,stone:state.stone,level:state.level}));updateHud()}
updateHud();

const keys={};
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(e.key.toLowerCase()))e.preventDefault();if(e.key.toLowerCase()==="e")mine(true)});
addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false;if(e.key.toLowerCase()==="e")mine(false)});
const joy=$("#joystick"), knob=$("#knob");let joyPointer=null;
joy.addEventListener("pointerdown",e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);moveJoy(e)});
joy.addEventListener("pointermove",e=>{if(e.pointerId===joyPointer)moveJoy(e)});
function moveJoy(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=r.width*.32,k=Math.min(1,max/(len||1));state.moveX=dx*k/max;state.moveZ=dy*k/max;knob.style.transform=`translate(${state.moveX*max}px,${state.moveZ*max}px)`}
function releaseJoy(e){if(e.pointerId===joyPointer){joyPointer=null;state.moveX=state.moveZ=0;knob.style.transform="translate(0,0)"}}
joy.addEventListener("pointerup",releaseJoy);joy.addEventListener("pointercancel",releaseJoy);
function mine(on){state.mining=on;$("#mine").classList.toggle("active",on)}
$("#mine").addEventListener("pointerdown",e=>{e.preventDefault();mine(true)});
$("#mine").addEventListener("pointerup",()=>mine(false));$("#mine").addEventListener("pointercancel",()=>mine(false));$("#mine").addEventListener("pointerleave",()=>mine(false));
$("#upgrade").addEventListener("click",()=>{const cost=250*state.level;if(state.money>=cost){state.money-=cost;state.level++;save();$("#toast").textContent="POWER UPGRADED · LEVEL "+state.level;$("#toast").classList.add("show");setTimeout(()=>$("#toast").classList.remove("show"),1800)}});
$("#fullscreen").addEventListener("click",async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{$("#toast").textContent="Fullscreen is not available in this browser";$("#toast").classList.add("show")}});
$("#reset").addEventListener("click",()=>{if(confirm("Reset your TerraWreck progress?")){state.money=state.dirt=state.stone=0;state.level=1;save()}});
let dragging=false,lastX=0,lastY=0;
canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){dragging=true;lastX=e.clientX;lastY=e.clientY}});
addEventListener("pointerup",()=>dragging=false);
addEventListener("pointermove",e=>{if(dragging){state.camYaw-=(e.clientX-lastX)*.006;state.camPitch=Math.max(.18,Math.min(1.15,state.camPitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY}});
canvas.addEventListener("wheel",e=>{state.camDist=Math.max(8,Math.min(27,state.camDist+e.deltaY*.012))},{passive:true});

function deform(){
 const p=geo.attributes.position, c=geo.attributes.color;let hits=0;
 const bx=machine.position.x+Math.sin(state.yaw)*3.0,bz=machine.position.z+Math.cos(state.yaw)*3.0;
 for(let i=0;i<p.count;i++){
  const dx=p.getX(i)-bx,dz=p.getZ(i)-bz,d=Math.hypot(dx,dz);
  if(d<2.35){const fall=1-d/2.35,amount=.026*state.level*fall;const before=p.getY(i);const after=Math.max(-2.2,before-amount);p.setY(i,after);if(after<-.72)state.stone+=.004*state.level*fall;hits++;}
 }
 if(hits){p.needsUpdate=true;geo.computeVertexNormals();const gained=hits*.018*state.level;state.dirt+=gained;state.money+=gained*.55;state.fuel-=.012;dustLife=1;for(let i=0;i<dustPositions.length;i+=3){dustPositions[i]=bx+(Math.random()-.5)*3;dustPositions[i+1]=.15+Math.random()*1.1;dustPositions[i+2]=bz+(Math.random()-.5)*3;}dustGeo.attributes.position.needsUpdate=true;}
}
const clock=new THREE.Clock();let hudTick=0,saveClock=0;
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-state.moveZ;
 const strafe=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+state.moveX;
 const moving=Math.hypot(forward,strafe)>.08;
 if(moving&&state.fuel>0){const dir=new THREE.Vector3(strafe,0,forward).normalize();const angle=Math.atan2(dir.x,dir.z)+state.camYaw;const speed=.085*(state.level>1?1+.08*(state.level-1):1);machine.position.x+=Math.sin(angle)*speed*60*dt;machine.position.z+=Math.cos(angle)*speed*60*dt;state.yaw=THREE.MathUtils.lerp(state.yaw,angle,.12);machine.rotation.y=state.yaw;state.fuel=Math.max(0,state.fuel-.025*dt*60)}
 if(state.mining&&state.fuel>0){deform();boomPivot.rotation.x=Math.sin(performance.now()*.006)*.045;bucketPivot.rotation.x=Math.sin(performance.now()*.009)*.08}
 const target=new THREE.Vector3(machine.position.x,machine.position.y+1,machine.position.z);
 const cp=Math.cos(state.camPitch),sp=Math.sin(state.camPitch);
 camera.position.set(target.x+Math.sin(state.camYaw)*state.camDist*cp,target.y+state.camDist*sp,target.z+Math.cos(state.camYaw)*state.camDist*cp);
 camera.lookAt(target);
 dust.material.opacity=dustLife*.65;dustLife=Math.max(0,dustLife-dt*1.4);
 sun.position.x=machine.position.x-18;sun.position.z=machine.position.z+16;
 renderer.render(scene,camera);
 hudTick+=dt;if(hudTick>.25){hudTick=0;updateHud()}saveClock+=dt;if(saveClock>2){saveClock=0;save()}
}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
new ResizeObserver(resize).observe(canvas);resize();animate();
$("#loading").classList.add("gone");
