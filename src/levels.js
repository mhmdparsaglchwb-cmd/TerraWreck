export const LEVELS = [
  { name:"THE SUN GATE", site:"GIZA PLATEAU", monument:"SUN GATE", goal:48, color:0xc59b61, accent:0xf0c878, sky:0x9ab4c0, ground:0xb99161, pieces:makeGate() },
  { name:"BROKEN COLOSSUS", site:"VALLEY OF KINGS", monument:"COLOSSUS", goal:62, color:0x938b7c, accent:0xd7c5a1, sky:0x879ca5, ground:0x8e765d, pieces:makeStatue() },
  { name:"THE LOST OBELISK", site:"TEMPLE APPROACH", monument:"OBELISK", goal:54, color:0xc8a16b, accent:0xf1d59b, sky:0xa7b7ba, ground:0xb28b5e, pieces:makeObelisk() },
  { name:"TEMPLE OF ECHOES", site:"KARNAK", monument:"TEMPLE", goal:78, color:0x9d805d, accent:0xd9bd8a, sky:0x8da5a9, ground:0x997b59, pieces:makeTemple() },
  { name:"CROWN PYRAMID", site:"THE GREAT SANDS", monument:"PYRAMID", goal:92, color:0xb68d58, accent:0xe4c38b, sky:0x9eb4bf, ground:0xb28d60, pieces:makePyramid() }
];

function makeGate(){
 const p=[];
 for(let i=0;i<2;i++) for(let j=0;j<3;j++) p.push({x:(i?2.1:-2.1),y:.9+j*1.8,z:0,w:1.25,h:1.7,d:1.25});
 for(let i=0;i<4;i++) p.push({x:-1.55+i*1.03,y:5.05,z:0,w:1.12,h:1.25,d:1.3});
 return p;
}
function makeStatue(){
 const p=[];
 for(let i=0;i<3;i++) p.push({x:0,y:.8+i*1.55,z:0,w:2.2-i*.2,h:1.45,d:1.8});
 p.push({x:0,y:5.4,z:0,w:1.7,h:1.6,d:1.7},{x:-1.25,y:3.5,z:0,w:.65,h:2.2,d:.7},{x:1.25,y:3.5,z:0,w:.65,h:2.2,d:.7});
 return p;
}
function makeObelisk(){
 const p=[];
 for(let i=0;i<5;i++) p.push({x:0,y:.65+i*1.28,z:0,w:1.65-i*.22,h:1.2,d:1.65-i*.22});
 p.push({x:0,y:7.1,z:0,w:.7,h:.9,d:.7});
 return p;
}
function makeTemple(){
 const p=[];
 for(let i=0;i<5;i++) p.push({x:-3.2+i*1.6,y:1.6,z:0,w:.9,h:3.1,d:1.15});
 for(let i=0;i<5;i++) p.push({x:-3.2+i*1.6,y:3.45,z:0,w:1.5,h:.8,d:1.5});
 p.push({x:0,y:4.35,z:0,w:8.4,h:.9,d:1.6});
 return p;
}
function makePyramid(){
 const p=[];
 for(let row=0;row<5;row++){
  const n=5-row;
  for(let i=0;i<n;i++) for(let j=0;j<n;j++) p.push({x:(i-(n-1)/2)*1.45,y:.65+row*1.2,z:(j-(n-1)/2)*1.25,w:1.38,h:1.12,d:1.18});
 }
 return p;
}
