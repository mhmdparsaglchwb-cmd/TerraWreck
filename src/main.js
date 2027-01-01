import * as THREE from "three";
import { LEVELS } from "./levels.js";

const $ = s => document.querySelector(s);
const canvas = $("#game");
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9ab4c0);
scene.fog = new THREE.Fog(0x9ab4c0, 34, 105);
const camera = new THREE.PerspectiveCamera(48, 1, .1, 180);
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
scene.add(new THREE.HemisphereLight(0xe8f3f4,0x72583e,2.15));
const sun=new THREE.DirectionalLight(0xffe4b4,3.1);sun.position.set(-18,28,14);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-28;sun.shadow.camera.right=28;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-28;scene.add(sun);
const mat=(c,r=.82,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const groundMat=mat(0xb99161), stoneMat=mat(0xc59b61), darkStone=mat(0x856b4d), goldMat=mat(0xe1bd7c,.58,.12);
let ground, monument, debris, decorative, stageIndex=0, parts=[], removed=0, score=0, pulseHeld=false, paused=true, completed=false, soundOn=true;
const saveKey="terrawreck-relic-breakers-v1";
let saved={unlocked:0,stars:[0,0,0,0,0],scores:[0,0,0,0,0]};
try{saved={...saved,...JSON.parse(localStorage.getItem(saveKey)||"{}")}}catch{}
saved.unlocked=Math.max(0,Math.min(4,saved.unlocked||0));
const state={x:0,z:8,yaw:0,moveX:0,moveZ:0,energy:100,camYaw:0,camPitch:.34,camDist:21,hop:0,hopV:0};
const avatar=new THREE.Group();scene.add(avatar);
function block(parent,w,h,d,material,x,y,z){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function buildAvatar(){
 const body=block(avatar,.75,1.05,.5,mat(0x30434a),0,1.0,0);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.34,18,14),mat(0xb98256));head.position.set(0,1.78,0);head.castShadow=true;avatar.add(head);
 const scarf=block(avatar,.83,.18,.58,goldMat,0,1.45,0);
 for(const x of [-.22,.22]){const leg=block(avatar,.22,.65,.25,mat(0x263338),x,.36,0);leg.userData.leg=true}
 avatar.userData.body=body;avatar.userData.scarf=scarf;
}
buildAvatar();
function clearGroup(g){while(g.children.length){const o=g.children.pop();if(o.geometry)o.geometry.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose()}}
function makeTexture(base,accent){
 const c=document.createElement("canvas");c.width=256;c.height=256;const x=c.getContext("2d");x.fillStyle="#"+base.toString(16).padStart(6,"0");x.fillRect(0,0,256,256);
 for(let i=0;i<1700;i++){const v=Math.random();x.fillStyle=v>.5?"rgba(255,239,203,.12)":"rgba(45,31,18,.10)";const s=Math.random()*3+1;x.fillRect(Math.random()*256,Math.random()*256,s,s)}
 x.strokeStyle="#"+accent.toString(16).padStart(6,"0");x.globalAlpha=.16;x.lineWidth=2;for(let y=16;y<256;y+=32){x.beginPath();x.moveTo(0,y);x.lineTo(256,y);x.stroke()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,1);return t;
}
function addDunes(){
 decorative=new THREE.Group();scene.add(decorative);
 const duneMat=mat(0x9b805e);
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=26+(i%3)*3;const m=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),duneMat);m.scale.set(7,1.7,4);m.position.set(Math.cos(a)*r,-.8,Math.sin(a)*r);m.castShadow=true;decorative.add(m)}
 const palmMat=mat(0x4d5740),trunkMat=mat(0x6e4c32);
 for(let i=0;i<7;i++){const x=(i%2?1:-1)*(17+(i%3)*2),z=-13+i*4;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,4,8),trunkMat);trunk.position.set(x,1.7,z);decorative.add(trunk);for(let k=0;k<5;k++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.48,3,5),palmMat);leaf.position.set(x+Math.cos(k*1.25)*1.1,3.5,z+Math.sin(k*1.25)*1.1);leaf.rotation.z=Math.PI/2;leaf.rotation.y=k*1.25;decorative.add(leaf)}}
}
function makeStage(index){
 stageIndex=index;removed=0;score=0;completed=false;parts=[];pulseHeld=false;$("#pulse").classList.remove("active");
 if(monument){scene.remove(monument);clearGroup(monument)}if(debris){scene.remove(debris);clearGroup(debris)}if(ground){scene.remove(ground);ground.geometry.dispose();ground.material.dispose()}if(decorative){scene.remove(decorative);clearGroup(decorative)}
 const level=LEVELS[index];scene.background.setHex(level.sky);scene.fog.color.setHex(level.sky);groundMat.color.setHex(level.ground);
 const g=new THREE.PlaneGeometry(100,100,50,50);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.22*Math.sin(x*.17)*Math.cos(z*.2)+.1*Math.sin(z*.41+x*.13))}
 g.computeVertexNormals();ground=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:makeTexture(level.ground,level.accent),roughness:1}));ground.receiveShadow=true;scene.add(ground);
 addDunes();monument=new THREE.Group();debris=new THREE.Group();scene.add(monument,debris);
 const texture=makeTexture(level.color,level.accent);
 const material=new THREE.MeshStandardMaterial({map:texture,roughness:.9});
 for(let i=0;i<level.pieces.length;i++){
  const d=level.pieces[i],geo=new THREE.BoxGeometry(d.w,d.h,d.d),mesh=new THREE.Mesh(geo,material.clone());
  mesh.material=material.clone();mesh.position.set(d.x,d.y,d.z);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.index=i;monument.add(mesh);parts.push(mesh);
 }
 // Monument plinth and ornamental boundary are scenery, not target pieces.
 const plinth=block(monument,12,.55,7,darkStone,0,-.22,0);plinth.userData.fixed=true;
 for(let i=0;i<8;i++){const pillar=block(monument,.16,.85,.16,goldMat,-5.6+i*1.6,.45,4.3);pillar.userData.fixed=true}
 const total=parts.length;$("#stage-name").textContent=level.name;$("#site-name").textContent=level.site;$("#progress-label").textContent="0%";$("#progress-fill").style.width="0%";
 $("#objective").textContent="USE RESONANCE TO CLEAR THE HIGHLIGHTED RELIC SECTIONS";
 $("#stage-dots").innerHTML=LEVELS.map((l,i)=>'<button class="stage-dot '+(i===index?"active":i<saved.unlocked?"done":"")+'" data-stage="'+i+'" '+(i>saved.unlocked?"disabled":"")+'>'+(i+1)+'</button>').join("");
 $("#stage-dots").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{if(Number(b.dataset.stage)<=saved.unlocked){makeStage(Number(b.dataset.stage));showToast("LANDMARK SELECTED")}}));
 state.x=0;state.z=10;state.yaw=0;state.energy=100;avatar.position.set(0,0,10);avatar.rotation.y=0;updateLevelList();updateProgress();
}
function updateProgress(){const pct=Math.round(removed/parts.length*100);$("#progress-label").textContent=pct+"%";$("#progress-fill").style.width=pct+"%"}
function saveProgress(){try{localStorage.setItem(saveKey,JSON.stringify(saved))}catch{}}
function updateLevelList(){$("#level-list").innerHTML=LEVELS.map((l,i)=>'<button class="level-row" data-level="'+i+'" '+(i>saved.unlocked?"disabled":"")+'><b>0'+(i+1)+'</b><span>'+l.name+'<small>'+l.site+' · '+(saved.stars[i]?"★".repeat(saved.stars[i]):"NOT CLEARED")+'</small></span></button>').join("");$("#level-list").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{makeStage(Number(b.dataset.level));$("#map-screen").classList.add("hidden");$("#hud").classList.remove("hidden");paused=false}))}
function burst(mesh){const pos=mesh.position.clone(),size=mesh.geometry.parameters;monument.remove(mesh);const count=5;for(let i=0;i<count;i++){const shard=new THREE.Mesh(new THREE.BoxGeometry(size.width*.38,size.height*.38,size.depth*.38),mesh.material.clone());shard.position.copy(pos);shard.position.x+=(Math.random()-.5)*size.width*.7;shard.position.y+=(Math.random()-.5)*size.height*.5;shard.position.z+=(Math.random()-.5)*size.depth*.7;shard.castShadow=true;debris.add(shard);const dir=new THREE.Vector3((Math.random()-.5)*2,Math.random()*1.5+.4,(Math.random()-.5)*2);shard.userData.velocity=dir.multiplyScalar(2.4+Math.random()*2);shard.userData.spin=new THREE.Vector3(Math.random()*3,Math.random()*3,Math.random()*3)}}
function activatePulse(){if(paused||completed||state.energy<10)return;state.energy-=10;let target=null,best=8;for(const part of parts){if(!part.parent)continue;const world=part.getWorldPosition(new THREE.Vector3());const d=world.distanceTo(avatar.position.clone().add(new THREE.Vector3(0,1,0)));if(d<best){best=d;target=part}}if(!target){showToast("MOVE CLOSER TO A RELIC SECTION");state.energy=Math.min(100,state.energy+6);return}burst(target);removed++;score+=100+Math.max(0,Math.round((10-best)*10));updateProgress();if(soundOn)playTone(180,.08);if(removed>=parts.length)finishStage()}
function finishStage(){completed=true;paused=true;const stars=score>parts.length*180?3:score>parts.length*120?2:1;saved.stars[stageIndex]=Math.max(saved.stars[stageIndex]||0,stars);saved.scores[stageIndex]=Math.max(saved.scores[stageIndex]||0,score);saved.unlocked=Math.max(saved.unlocked,Math.min(4,stageIndex+1));saveProgress();$("#complete-title").textContent=LEVELS[stageIndex].name;$("#stars").textContent="★".repeat(stars)+"☆".repeat(3-stars);$("#complete-copy").textContent="Landmark cleared. The next site on the ancient route is now available.";$("#score").textContent=String(score).padStart(5,"0");$("#complete").classList.remove("hidden");updateLevelList()}
function playTone(freq,duration){try{const C=window.AudioContext||window.webkitAudioContext;if(!window.audioCtx)window.audioCtx=new C();const o=window.audioCtx.createOscillator(),g=window.audioCtx.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.045,window.audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,window.audioCtx.currentTime+duration);o.connect(g);g.connect(window.audioCtx.destination);o.start();o.stop(window.audioCtx.currentTime+duration)}catch{}}
function showToast(t){$("#toast").textContent=t;$("#toast").classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>$("#toast").classList.remove("show"),1500)}
$("#play").addEventListener("click",()=>{makeStage(0);$("#menu").classList.add("hidden");$("#hud").classList.remove("hidden");paused=false});
$("#pulse").addEventListener("pointerdown",e=>{e.preventDefault();pulseHeld=true;$("#pulse").classList.add("active");activatePulse()});$("#pulse").addEventListener("pointerup",()=>{pulseHeld=false;$("#pulse").classList.remove("active")});$("#pulse").addEventListener("pointercancel",()=>{pulseHeld=false;$("#pulse").classList.remove("active")});
$("#jump").addEventListener("pointerdown",()=>{if(!paused&&state.hop===0)state.hopV=5.2});
$("#pause").addEventListener("click",()=>{paused=true;$("#pause-screen").classList.remove("hidden")});
$("#resume").addEventListener("click",()=>{$("#pause-screen").classList.add("hidden");paused=false});
$("#restart-stage").addEventListener("click",()=>{$("#pause-screen").classList.add("hidden");makeStage(stageIndex);paused=false});
$("#back-menu").addEventListener("click",()=>{$("#pause-screen").classList.add("hidden");$("#hud").classList.add("hidden");$("#menu").classList.remove("hidden");paused=true});
$("#next-stage").addEventListener("click",()=>{$("#complete").classList.add("hidden");const next=Math.min(4,stageIndex+1);makeStage(next);paused=false});
$("#complete-map").addEventListener("click",()=>{$("#complete").classList.add("hidden");$("#map-screen").classList.remove("hidden")});
$("#map-close").addEventListener("click",()=>$("#map-screen").classList.add("hidden"));
$("#full").addEventListener("click",async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{showToast("FULL SCREEN NOT AVAILABLE")}});
$("#sound").addEventListener("click",()=>{soundOn=!soundOn;$("#sound").textContent=soundOn?"♪":"×";showToast(soundOn?"SOUND ON":"SOUND OFF")});
const pad=$("#move-pad"),knob=$("#move-knob");let padId=null;
function movePad(e){const r=pad.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,max=r.width*.31,len=Math.hypot(dx,dy),k=Math.min(1,max/(len||1));state.moveX=dx*k/max;state.moveZ=dy*k/max;knob.style.transform='translate('+state.moveX*max+'px,'+state.moveZ*max+'px)'}
pad.addEventListener("pointerdown",e=>{padId=e.pointerId;pad.setPointerCapture(e.pointerId);movePad(e)});pad.addEventListener("pointermove",e=>{if(e.pointerId===padId)movePad(e)});function releasePad(e){if(e.pointerId===padId){padId=null;state.moveX=state.moveZ=0;knob.style.transform="translate(0,0)"}}pad.addEventListener("pointerup",releasePad);pad.addEventListener("pointercancel",releasePad);
const keys={};addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key.toLowerCase()))e.preventDefault();if(e.key===" "&&!paused)state.hopV=5.2;if(e.key.toLowerCase()==="e")activatePulse();if(e.key==="Escape"&&!paused)$("#pause").click()});addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
let drag=false,lastX=0,lastY=0;canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"){drag=true;lastX=e.clientX;lastY=e.clientY}});addEventListener("pointerup",()=>drag=false);addEventListener("pointermove",e=>{if(drag){state.camYaw-=(e.clientX-lastX)*.006;state.camPitch=THREE.MathUtils.clamp(state.camPitch+(e.clientY-lastY)*.003,.16,.75);lastX=e.clientX;lastY=e.clientY}});canvas.addEventListener("wheel",e=>state.camDist=THREE.MathUtils.clamp(state.camDist+e.deltaY*.012,13,30),{passive:true});
const clock=new THREE.Clock();function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(!paused){const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-state.moveZ;const s=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+state.moveX;const len=Math.hypot(f,s);if(len>.08){const angle=Math.atan2(s,-f)+state.camYaw;state.x+=Math.sin(angle)*dt*5;state.z-=Math.cos(angle)*dt*5;state.yaw=THREE.MathUtils.lerp(state.yaw,angle,.18);avatar.rotation.y=state.yaw;avatar.position.x=state.x;avatar.position.z=state.z}state.hop+=state.hopV*dt;state.hopV-=13*dt;if(state.hop<0){state.hop=0;state.hopV=0}avatar.position.y=state.hop;state.energy=Math.min(100,state.energy+dt*4);for(const shard of [...debris.children]){shard.position.addScaledVector(shard.userData.velocity,dt);shard.userData.velocity.y-=9.8*dt;shard.rotation.x+=shard.userData.spin.x*dt;shard.rotation.y+=shard.userData.spin.y*dt;if(shard.position.y<-.8){debris.remove(shard);shard.geometry.dispose();shard.material.dispose()}}}
 const target=new THREE.Vector3(state.x,.9+state.hop*.3,state.z-1);const cp=Math.cos(state.camPitch),sp=Math.sin(state.camPitch);camera.position.set(target.x+Math.sin(state.camYaw)*state.camDist*cp,target.y+state.camDist*sp,target.z+Math.cos(state.camYaw)*state.camDist*cp);camera.lookAt(target);for(const part of parts){if(part.parent){const d=part.getWorldPosition(new THREE.Vector3()).distanceTo(avatar.position.clone().add(new THREE.Vector3(0,1,0)));part.material.emissive.setHex(d<10?0x68451b:0x000000);part.material.emissiveIntensity=d<10?.42+.16*Math.sin(performance.now()*.004):0}}sun.position.x=state.x-18;sun.position.z=state.z+14;renderer.render(scene,camera)}
function resize(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}new ResizeObserver(resize).observe(canvas);resize();
makeStage(0);animate();$("#loading").classList.add("hidden");
