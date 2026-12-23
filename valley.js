// The same surface drives the mesh, suspension, camera and pickup heights.
function hill(x,z){
 let f=(a,b,w,d)=>Math.exp(-(((x-a)/w)**2+((z-b)/d)**2))
 return (1-Math.exp(-(Math.max(0,Math.hypot(x,z-5)-6)**2)/75))*
 (6*f(-46,-37,12,14)+5*f(43,-42,14,10)+7*f(42,39,12,14)+5*f(-26,47,16,9)+5*f(-19,-14,10,11)+4*f(20,-14,10,10)+6*f(26,19,12,9)+4*f(-18,24,12,9)+2.5*f(0,-29,9,7)+.38*Math.sin(.23*x)*Math.cos(.28*z))
}
const floorAt=(x,z)=>S.world===0?hill(x,z):S.world===1?hillsHeight(x,z):0
let streams=[]
function valley(prize){
 let seed=1847,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 scene.background=new T.Color(0x63beff);scene.fog=new T.FogExp2(0xc5e7ff,.011)
 streams=[]
 const routes=[
 [[0,9],[0,1],[-3,-7],[0,-17],[12,-23],[18,-14],[18,-3],[23,6],[30,18],[19,27],[5,23],[0,9]],
 [[0,9],[-9,15],[-20,13],[-30,7],[-31,1],[-30,-5],[-22,-9],[-14,-17],[-3,-7]],
 [[-3,-7],[-9,-6],[-10,5],[-9,15]],
 [[0,1],[8,1],[12,-8],[12,-23]],
 [[-20,13],[-22,27],[-10,32],[5,23]],
 [[-30,-5],[-44,-12],[-49,-33],[-38,-47],[-15,-45],[6,-49],[33,-46],[48,-34],[45,-11],[49,11],[43,36],[27,48],[4,44],[-22,48],[-45,37],[-49,24],[-44,-12]],
 [[30,18],[39,13],[49,11]], [[-10,32],[-8,40],[4,44]], [[12,-23],[29,-19],[45,-11]], [[-22,27],[-33,33],[-45,37]]]
 let canvas=document.createElement("canvas");canvas.width=canvas.height=3072
 let ctx=canvas.getContext("2d");let grass=ctx.createLinearGradient(0,0,1330,3072)
 grass.addColorStop(0,"#50b570");grass.addColorStop(.52,"#91c946");grass.addColorStop(1,"#66b94c")
 ctx.fillStyle=grass;ctx.fillRect(0,0,3072,3072)
 ctx.translate(1536,1536);ctx.scale(24,24);ctx.lineJoin=ctx.lineCap="round"
 let points=[]
 for(let route of routes){
 let path=new T.CatmullRomCurve3(route.map(([x,z])=>new V(x,0,z)))
 let line=path.getSpacedPoints(Math.ceil(path.getLength()*3))
 points.push(...line)
 ctx.beginPath();line.forEach(v=>ctx.lineTo(v.x,v.z))
 for(let [width,color] of [[6.65,"#81993f"],[6.48,"#ffe2a2"],[6.12,"#cd8845"],[5.72,"#ecb66e"]]){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 for(let i=0;i<line.length-1;i++){
 let v=line[i],a=line[i+1];ctx.save();ctx.translate(v.x,v.z);ctx.rotate(Math.atan2(a.z-v.z,a.x-v.x))
 for(let s of [-1,1]){
 ctx.fillStyle="#a763303b";ctx.fillRect(0,s*1.32-.29,.38,.58)
 ctx.fillStyle="#8c542b36";ctx.fillRect(.05,s*1.32-.25,.095,.5)
 ctx.fillStyle=rand()<.5?"#d9a660":"#a8bc46"
 ctx.beginPath();ctx.arc(0,s*(3+rand()*.45),rand()*.16,0,7);ctx.fill()
 }
 ctx.restore()
 }}
 for(let i=0;i<125000;i++){
 ctx.fillStyle=i%2?"#5b461b21":"#fff7a52e"
 ctx.fillRect(rand()*128-64,rand()*128-64,.025+rand()*.15,.025+rand()*.09)
 }
 let texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 let geo=new T.PlaneGeometry(128,128,256,256);geo.rotateX(-pi/2)
 let pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,hill(pos.getX(i),pos.getZ(i)))
 geo.computeVertexNormals()
 mesh(land,geo,new T.MeshStandardMaterial({map:texture}),0,0,0)
 let stone=new T.DodecahedronGeometry(1,0),leaf=new T.IcosahedronGeometry(1,1)
 function rock(x,y,z,w,h,d,color=0x89716a){
 let m=mesh(land,stone,color,x,y,z,w,h,d);m.rotation.y=rand()*.6;return m}
 function pine(x,y,z,h){
 mesh(land,round,0x744129,x,y+h*.27,z,.24,h*.54,.24)
 for(let j=0;j<3;j++)mesh(land,cone,[0x11654a,0x218148,0x54aa46][j],x,y+h*(.48+j*.18),z,h*(.29-j*.048),h*.56,h*(.29-j*.048))
 }
 for(let i=0;i<96;i++){
 let a=i*2*pi/96,r=62/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a))),x=r*Math.sin(a),z=r*Math.cos(a),h=6+rand()*11
 rock(x,0,z,7,h,7,i%2?0x897574:0x746677)
 mesh(land,leaf,0x71ad39,x,h*.83,z,4.9,1.7,4.9)
 pine(x,h*.9,z,4+rand()*4)
 rock(x*1.55,2,z*1.55,15,h*1.8,15,0x7285a8)
 if(i%5==0)for(let j=-2;j<3;j++)orb(land,white,x+j*3,17+i%7,z,4,4-Math.abs(j),3)
 }
 function cliff(x,z,h,w){
 let y=hill(x,z)
 for(let j=-1;j<=1;j++){
 let X=x+j*w*.54,H=h*(1-.18*Math.abs(j))
 rock(X,y+H*.36,z,w*.56,H*.69,w*.6,j?0x826f67:0x998179)
 mesh(land,leaf,0x75bd2c,X,y+H*.92,z,w*.55,H*.145,w*.58)
 pine(X,y+H,z,3+rand()*3)
 }}
 cliff(-14,-26,11,9);cliff(19,-31,12,10);cliff(-35,15,8,7);cliff(32,0,9,7)
 function cascade(x,z,h){
 let y=hill(x,z)
 for(let j=-5;j<=5;j++){
 let X=x+j*.51,H=h+rand()*.55
 let w=orb(land,j%3?0x38bdf7:0xc1fbff,X,y+H/2,z,.56,H*.53,.73)
 w.rotation.x=-.065
 for(let k=0;k<3;k++){
 let m=orb(land,white,X,y,z+.65,.055,.5+rand(),.06)
 streams.push({m,y,h,t:rand()})
 }
 orb(land,0xd9ffff,X,y+.32,z+.5,.85,.48+rand()*.6,.97)
 }
 orb(land,0x2fc6e7,x,y+.04,z+1,5,.28,3)
 }
 cascade(-14,-21,11);cascade(20,-26,11)
 cliff(-6,-35,15,8);cascade(-6,-30,15)
 function arch(x,z){
 let y=hill(x,z)
 for(let j=-1;j<=1;j++){
 for(let i=0;i<=10;i++){
 let a=i*pi/10
 rock(x+5*Math.cos(a),y+.4+5.8*Math.sin(a),z+j*2.6,1.73,2.25,2.25,i%2?0x796459:0x655557)
 }
 }
 mesh(land,leaf,0x70b73b,x,y+7.55,z,6.5,1.1,5)
 pine(x-2,y+8,z,4)
 for(let s of [-1,1]){
 for(let j=0;j<4;j++)mesh(land,cone,0xb776ff,x+s*(2.4+rand()),y+.65,z+j*.55,.52,1.6+rand(),.52).rotation.z=-s*.22
 prize(x,z+s*2,hill(x,z+s*2),true)
 }
 blocks.push({x,z,width:10,length:8,h:y+8.4,base:y+5.4})
 }
 arch(18,-12);arch(-31,1);arch(46,-19)
 for(let [x,z] of [[-46,-37],[43,-42],[42,39],[-26,47]]){
 let y=hill(x,z);flag(x+2,y,z);prize(x,z,y,true)
 }
 function flag(x,y,z){
 mesh(land,round,white,x,y+1.65,z,.07,3.3,.07)
 orb(land,gold,x,y+3.36,z,.14)
 for(let j=0;j<8;j++)mesh(land,cube,j%2?0xff4726:0xf33919,x+j*.21,y+2.8,z+Math.sin(j*.7)*.14,.23,1-j*.105,.09)
 }
 function ramp(x,z,h,l,angle=0){
 let dx=Math.sin(angle),dz=Math.cos(angle),bottom=Math.max(0,hill(x+dx*l/2,z+dz*l/2))
 let b=group(land,x,bottom,z);b.rotation.y=angle
 for(let j=0;j<=24;j++){
 let u=j/24,Y=h*u*u,Z=l*(.5-u)
 let a=group(b,0,Y,Z);a.rotation.x=Math.atan(2*h*u/l)
 mesh(a,cube,j%2?0xad6030:0xc7773f,0,0,0,5.6,.22,l/24/Math.cos(a.rotation.x)-.018)
 for(let s of [-1,1]){
 mesh(a,cube,0x673c25,s*2.7,.13,0,.24,.25,.75)
 if(j%4==0)mesh(b,cube,0x784222,s*2.32,Y/2-.5,Z,.34,Y+1,.34)
 if(j%7==4)mesh(a,cube,gold,s*.69,.15,0,1.75,.05,.46).rotation.y=-s*.55
 }
 
 }
  for(let s of [-1,1]){
 flag(x+s*2.7*dz-dx*l/2,h+bottom,z-l/2*dz-s*2.7*dx)
 for(let j=3;j<6;j++){
 let top=h*((j+1)/6)**2,span=l/6
 mesh(b,cube,0x884723,s*2.3,top/2,l*(.5-(j+.5)/6),.25,.25,Math.hypot(top,span)).rotation.x=Math.atan2(top,span)
 }
 }
 blocks.push({x,z,width:5.7,length:l,h,ramp:true,curve:true,dx,dz,bottom})
 }
 ramp(7,-7,4.6,11);ramp(-19,3,6,12)
 // Each launch faces down an open stretch of the outer circuit.
 ramp(-45,-15,5,12)
 ramp(-20,-46,4,11,-pi/2)
 ramp(16,-48,5,13,-pi/2)
 ramp(48,2,5.5,13,pi)
 ramp(19,47,4.5,12,pi/2)
 ramp(-43,32,5,12)
 ramp(0,41,6,13)
 ramp(34,11,4,10,pi/2)
 for(let j=0;j<5;j++){let x=5+j;rock(x,1,-15,2.2,3.7,2.6)}
 box(land,0x789b33,7,4.25,-15,6,.7,5)
 blocks.push({x:7,z:-15,width:6,length:5,h:4.6})
 prize(7,-15,4.6,true,true)
 for(let [x,z] of S.mode=="Adventure"?[[9,10],[-22,27]]:[[9,10]]){
 let y=hill(x,z),m=mesh(land,round,0x985aff,x,y+.14,z,2,.28,2)
 pads.push({x,z,type:"switch",m,y})
 }
 for(let i=0;i<points.length;i+=48){
 let {x,z}=points[i]
 if(Math.hypot(x,z)>12 && !nearJump(x,z) && !loot.some(q=>Math.hypot(q.x-x,q.z-z)<10))prize(x,z,hill(x,z))
 }
 function nearJump(x,z){return Math.hypot(x-22,z-7)<6||Math.hypot(x+6,z)<3||blocks.some(b=>b.curve&&Math.hypot(x-b.x,z-b.z)<9)}
 for(let z of [5,0])prize(-1.4,z,hill(-1.4,z))
 for(let s of [-1,1]){
 for(let j=0;j<7;j++){
 let z=4+j*1.65,x=s*(4.7+.05*j*j),y=hill(x,z)
 box(land,0x96502b,x,y+.69,z,.28,1.55,.28)
 if(j<6)for(let k of [.48,1.02])mesh(land,cube,0xbf7642,x+s*.05*(j+.5),y+k,z+.83,.16,.23,1.87).rotation.y=s*.06*(j+.5)
 }}
  for(let i=0;i<640;i++){
 let v=points[Math.floor(rand()*points.length)],a=rand()*6.28
 let x=v.x+Math.cos(a)*3.7,z=v.z+Math.sin(a)*3.7
 if(nearJump(x,z)||Math.hypot(x-22,z-7)<6)continue
 if(points.some(p=>(x-p.x)**2+(z-p.z)**2<10.5))continue
 let y=hill(x,z)
 for(let k=-2;k<=2;k++)mesh(land,cone,k%2?0x93cc30:0x58a02a,x+k*.06,y+.19,z,.07,.28+rand()*.44,.07).rotation.z=-k*.32
 if(i%3==0){
 for(let j=0;j<6;j++)mesh(land,leaf,white,x+.12*Math.cos(j*pi/3),y+.45+.12*Math.sin(j*pi/3),z,.11,.11,.07)
 mesh(land,leaf,gold,x,y+.45,z+.07,.1)
 }
 }
 for(let i=0;i<2400;i++){
 let x=rand()*112-56,z=rand()*112-56,y=hill(x,z)
 if(nearJump(x,z))continue
 if(points.some(p=>Math.abs(x-p.x)<3.3&&Math.abs(z-p.z)<3.3))continue
 if(i%17==0&&Math.abs(x)>12){pine(x,y,z,3+rand()*5);continue}
 if(i%9==0)rock(x,y,z,.56,.36,.45)
 for(let j=-1;j<=1;j++)mesh(land,cone,j?0x5aa334:0x99dc36,x+j*.12,y+.19,z,.09,.32+rand()*.48,.1).rotation.z=-j*.55
 if(i%3==0){
 for(let j=0;j<5;j++)mesh(land,leaf,i%2?white:0xffb731,x+.14*Math.cos(j*1.257),y+.45+.12*Math.sin(j*1.257),z,.115,.115,.09)
 mesh(land,leaf,gold,x,y+.45,z+.06,.1)
 }}
 egg=group(land,-6,hill(-6,0),0)
 mesh(egg,round,0x157e89,0,.26,0,1.8,.52,1.8)
 orb(egg,white,0,1.78,0,1.04,1.38,1.04)
 for(let i=0;i<9;i++)orb(egg,i%2?gold:0xf75548,.98*Math.sin(i*.698),1.6+i%2*.52,.98*Math.cos(i*.698),.21)
 let show=model(land,4);show.position.set(14,hill(14,3),3);show.rotation.y=2.36;show.scale.setScalar(1.24)
 valleyActivities()
 batchScenery()
 land.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=m.geometry!==geo}})
}

