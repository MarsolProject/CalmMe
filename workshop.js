// Interactive Home props are separate from batched outdoor scenery.
let vents=[],stands=[],shutter,liftDeck,ceiling=[],hoops=[],guideDots=[],mud=[],dirty=false
const wash={x:22,z:7},summit={x:-46,z:-37}
function garageRoom(tree){
 stands=[];ceiling=[];vents=[]
 const wood=0xad6540,dark=0x31475d,teal=0x197f86
 for(let i=-6;i<=6;i++)for(let j=-5;j<7;j++)
 mesh(land,cube,(i+j)%2?0xa6bdc4:0xb6cbd0,i*2,-.036,j*2,1.99,.1,1.99)
 box(land,wood,0,4,-10,25,9,.5)
 for(let s of [-1,1]){
 box(land,0xdea16b,s*12,4,0,.45,9,21)
 box(land,dark,s*12,1,0,.6,2,21)
 box(land,gold,s*11.66,2.52,0,.12,.16,20)
 for(let j=0;j<20;j++)for(let k=0;k<2;k++)mesh(land,cube,(j+k)%2?white:ink,s*11.64,6.6+k*.52,-9+j*.53,.1,.53,.53)
 let vent=group(land,10.85*s,4.65,-4.95)
 vent.rotation.y=-s*pi/2
 mesh(vent,round,ink,0,0,0,1.38,.28,1.38).rotation.x=pi/2
 let fan=group(vent,0,0,.18);vents.push(fan)
 for(let k=0;k<5;k++){let blade=group(fan);blade.rotation.z=k*pi*.4;orb(blade,0xb7d3e3,0,.69,0,.27,.59,.09).rotation.z=.25}
 orb(vent,gold,0,0,.28,.31,.31,.14)
 mesh(vent,new T.TorusGeometry(1.35,.09,8,40),0xffb341,0,0,.14)
 for(let j=-1;j<=1;j++){
 box(land,0x88dffa,s*11.7,4.7,5*j,.15,3,4.4)
 box(land,white,s*11.6,4.7,5*j,.15,3,.13)
 box(land,white,s*11.6,4.7,5*j,.15,.13,4.4)
 }
 for(let i=0;i<6;i++)box(land,wood,s*6,8.6,-9+i*3.6,12.2,.5,.52)
 for(let j=0;j<4;j++)mesh(land,round,ink,s*10,.27+j*.48,5,.82,.46,.82)
 // Cabinets, pull handles and a pegboard
 box(land,S.paint,s*10.3,1,0,2.6,2,5)
 box(land,dark,s*10.3,2.1,0,2.8,.24,5.2)
 for(let j=-1;j<=1;j++)for(let k=0;k<3;k++){
 box(land,ink,s*8.97,.45+k*.56,j*1.55,.11,.46,1.42)
 box(land,white,s*8.89,.52+k*.56,j*1.55,.09,.08,.7)
 }
 
 }
 for(let j=0;j<5;j++)box(land,dark,j*5-10,4,-8.7,.38,8.2,.45)
 for(let j=0;j<4;j++){
 let x=j*5-7.5
 box(land,teal,x,3.1,-9.4,4.8,5.8,.35)
 for(let k=0;k<=j;k++)box(land,gold,x+(k-j*.5)*.39,4.88,-9.08,.23,.66,.1).rotation.z=-.28
 for(let k=0;k<9;k++)box(land,0x246071,x,1+k*.51,-9.18,4.75,.055,.07)
 box(land,dark,x,6.1,-7,5,.48,5)
 let light=box(land,new T.MeshBasicMaterial({color:0xffe99b}),x,5.83,-4.65,4.3,.14,.22)
 ceiling.push(light)
 let g=group(land,x,.48,-6);stands.push(g)
 mesh(g,round,dark,0,-.24,0,2.33,.47,2.33)
 mesh(g,round,gold,0,-.06,0,2.29,.1,2.29)
 mesh(g,round,0x688397,0,0,0,2.14,.08,2.14)
 if(S.slots[j]>=0){let toy=model(g,S.slots[j]);toy.rotation.y=pi-.35;toy.position.y=.05}
 }
 shutter=group(land,0,0,-3.95)
 for(let j=0;j<11;j++){
 mesh(shutter,cube,j%2?0x255371:dark,0,.27+j*.54,0,20,.525,.12)
 if(j==5)for(let k=0;k<4;k++)box(shutter,0x92d7ed,k*5-7.5,3,.08,3.7,.43,.1)
 }
 box(shutter,gold,0,.1,.09,20,.15,.15)
 liftDeck=group(land,0,0,1)
 mesh(liftDeck,round,dark,0,-.51,0,3.3,1,3.3)
 mesh(liftDeck,round,S.paint,0,-.02,0,3.24,.09,3.24)
 for(let i=0;i<24;i++){
 let a=group(liftDeck);a.rotation.y=i*pi/12
 mesh(a,cube,i%2?ink:gold,0,.042,3,.73,.05,.36)
 }
 buildLounge()
 updateRoom(0,true)
}
function updateRoom(dt,instant=false){
 updateAC(dt)
 let k=instant||!S.Motion?1:Math.min(1,dt*6)
 shutter.position.y+=((S.Door?6.2:0)-shutter.position.y)*k
 liftDeck.position.y+=((S.Lift?1.3:.06)-liftDeck.position.y)*k
 spin=Math.max(0,spin-dt)
 for(let fan of vents)fan.rotation.z+=dt*S.fan*S.Motion*.013
 for(let g of stands){rotor(g,dt);g.rotation.y=spin&&S.Motion?(3-spin)*pi*2/3:0}
 for(let m of ceiling)m.visible=S.Lamps
 for(let m of loungeLamps)m.visible=S.Lamps
 scene.children[0].intensity=S.Lamps?1.9:1.08
}
function valleyActivities(){
 hoops=[]
 for(let b of blocks.filter(b=>b.curve)){
 let reach=b.length/2+4
 let x=b.x-b.dx*reach,z=b.z-b.dz*reach,y=b.bottom+b.h+3.3
 let gate=group(land,x,y,z);gate.rotation.y=Math.atan2(b.dx,b.dz)
 mesh(gate,new T.TorusGeometry(3.22,.18,10,48),gold,0,0,0)
 for(let j=0;j<8;j++){
 let a=group(gate);a.rotation.z=j*pi/4
 box(a,white,0,3.22,0,.38,.43,.42)
 }
 hoops.push({x,y,z})
 }
 let w=group(land,wash.x,hill(wash.x,wash.z),wash.z)
 for(let s of [-1,1]){
 box(w,0x1663a3,3.5*s,2,0,.7,5.7,4)
 for(let j=0;j<9;j++)mesh(w,round,j%2?0x18bdcc:0x91f6ff,s*2.86,.38+j*.44,0,.74,.42,.74)
 }
 box(w,0x167cb1,0,5,0,7.8,1.3,4)
 for(let j=-3;j<=3;j++)orb(w,white,j,5+Math.sin(j)*.25,2,.27)
 for(let i=0;i<5;i++){
 let z=17+i*.85
 orb(land,0x935531,26+Math.sin(i),hill(26,z),z,3,.12,1.5)
 }
}
function stamp(id){
 if(S.stamps.includes(id))return
 S.stamps.push(id);save()
 let d=discoveries.find(v=>v[0]==id)
 notify(d[1]+"  •  "+d[3]+" unlocked")
 if(hint===id){hint=false;refresh()}
}
function activities(){
 if(S.world)return
 if(flight.lengthSq()&&hoops.some(q=>dist(q.x,q.z)<1.6&&Math.abs(P.y+1.45-q.y)<2.95))stamp("sky")
 if([[-31,1],[18,-12],[46,-19]].some(([x,z])=>dist(x,z)<3&&P.y<hill(x,z)+4))stamp("quartz")
 if(dist(summit.x,summit.z)<3)stamp("peak")
 if(S.ride>=0){
 if(!dirty&&dist(26,19)<3){
 dirty=true
 for(let s of [-1,1])for(let i=0;i<12;i++){
 let mudspot=orb(hero,0x884e28,s*1.077,1.37+.16*Math.sin(i*3),i*.23-1.24,.07,.07+i%4*.033,.13)
 mud.push(mudspot)
 }}
 if(dist(wash.x,wash.z)<2.6){
 if(dirty){mud.forEach(dispose);mud=[];dirty=false;notify("All clean!")}
 stamp("wash")
 }
 }
}
function switchKey(p){return [S.world,p.x,p.z].join("/")}
function lightSwitch(p){
 p.on=true;p.m.material.color.set(0x54dc84)
}
function readyMap(){
 for(let p of pads)if(S.switches[switchKey(p)])lightSwitch(p)
 guideDots=[]
 for(let i=0;i<9;i++){
 let m=orb(land,new T.MeshBasicMaterial({color:0xa6ffff}),0,0,0,.2,.13,.2)
 m.visible=false;guideDots.push(m)
 }
 refresh()
}
function guidance(){
 for(let g of guideDots)g.visible=false
 if(!hint||home())return ""
 const nearest=list=>list.sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z))[0]
 let target,label
 if(hint=="loop"){
 target=nearest(hillLoops.flatMap(p=>[0,1].map(i=>{
 let v=rail(p,i),d=1-2*i
 return {x:v.x-11*p.dx*d,z:v.z-11*p.dz*d,name:p.name}
 })))
 label=target.name+" entrance"
 }else if(hint=="garden"){target={x:45,z:53};label="Sky garden spring"}
 else if(hint=="spring"||hint=="speed"){
 target=nearest(pads.filter(p=>p.type==hint));label=hint=="speed"?"Cyan boost":"Pink spring"
 }else if(hint=="secret"){target=grotto;label="Look behind the waterfall"}
 else if(hint=="grove"){target=blossom;label="Hidden blossom grove"}
 else if(hint=="vault"){
 target=pads.find(p=>p.type=="switch"&&!p.on)
 label="Touch the violet switch"
 if(!target){target=loot.find(q=>q.lock&&q.g.visible);label=S.world?"Garden gem":"Jump platform gem"
 if(target&&S.world===1&&P.y<7){target={x:45,z:53};label="Sky garden spring"}}
 }else if(hint=="coin"||hint=="gem"){
 target=nearest(loot.filter(q=>q.g.visible&&q.gem==(hint=="gem")))
 label=hint=="gem"?"Purple gem":"Gold pickup"
 }else if(hint=="sky"){
 target=nearest(blocks.filter(b=>b.ramp).map(b=>({x:b.x+(b.dx||0)*b.length/2,z:b.z+(b.dz??1)*b.length/2})))
 label="Ramp entrance"
 }else if(hint=="egg"){target=egg.position;label="Egg station"}
 else if(hint=="wash"){target=wash;label="Bubble bay"}
 else if(hint=="quartz"){target=nearest([{x:-31,z:1},{x:18,z:-12},{x:46,z:-19}]);label="Crystal cave"}
 else if(hint=="peak"){target=summit;label="Summit flag"}
 if(!target)return "More treasures will appear soon"
 let {x,z}=target,r=dist(x,z),a=Math.atan2(x-P.x,P.z-z)+yaw
 if(S.Guide=="Dots")guideDots.forEach((g,i)=>{
 let f=Math.min(1,(i+1)*1.35/Math.max(.01,r)),u=P.x+(x-P.x)*f,v=P.z+(z-P.z)*f
 g.position.set(u,floorAt(u,v)+.55,v);g.visible=f<1
 })
 return ["↑","↗","→","↘","↓","↙","←","↖"][(Math.round(a*4/pi)+16)%8]+"  "+Math.round(r)+" m  ·  "+label
}

