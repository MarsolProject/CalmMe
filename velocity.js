// Velocity Hills coordinates are shared by the terrain, roads, track triggers and hints.
const hillLoops=[
 {x:0,z:-22,dx:0,dz:-1,r:10,name:"Sunrise spiral",color:0xf24939},
 {x:40,z:-10,dx:1,dz:0,r:13,name:"Tangerine twist",color:0xff6331},
 {x:-28,z:43,dx:-1,dz:0,r:11,name:"Lagoon loop",color:0x167fcb}
]
const grotto={x:-24,z:-37},skyDeck={x:45,z:42},blossom={x:-58,z:10}
let skyJump=null,loopRide=null,loopExit=null,mills=[],curtains=[],loopDelay=0
function clearRide(){
 skyJump=loopRide=loopExit=null;loopDelay=0
}
function hillsHeight(x,z){
 const mound=(a,b,r)=>Math.exp(-((x-a)**2+(z-b)**2)/(r*r))
 let h=12*mound(-45,-51,16)+9*mound(26,-55,16)+12*mound(65,10,17)+
 10*mound(-40,0,13)+8*mound(-62,34,11)+10*mound(11,40,16)+
 11*mound(57,63,16)+5*mound(-12,67,12)+4*mound(-18,14,10)+
 2.1*Math.sin(x*.095)*Math.cos(z*.115)
 let flat=1
 for(let p of hillLoops){
 let a=x-p.x,b=z-p.z,u=a*p.dx+b*p.dz,v=b*p.dx-a*p.dz
 flat=Math.min(flat,T.MathUtils.smoothstep(Math.hypot(Math.max(0,Math.abs(u)-11),Math.max(0,Math.abs(v-4.6)-10)),0,12))
 }
 for(let p of [grotto,skyDeck,blossom,{x:43,z:-37},{x:-34,z:56},{x:45,z:53}])flat=Math.min(flat,T.MathUtils.smoothstep(Math.hypot(x-p.x,z-p.z),9,19))
 return Math.max(-1.9,h)*flat
}

// Local axes along a loop and across it. Separate entrance/exit lanes so the
// descending car never intersects the rising track. Quintic easing levels the joins.
function rail(p,t,side=0,radial=0){
 let a=t*2*pi,r=p.r+radial,u=r*Math.sin(a),v=9.2*t*t*t*(10-15*t+6*t*t)+side
 return new V(p.x+p.dx*u-p.dz*v,p.r-r*Math.cos(a)+.12,p.z+p.dz*u+p.dx*v)
}
function loopTrack(p){
 function ribbon(left,right,r1,r2,c){
 let vertices=[],indices=[]
 for(let i=0;i<=112;i++){
 for(let pos of [rail(p,i/112,left,r1),rail(p,i/112,right,r2)])vertices.push(...pos.toArray())
 let k=i*2
 if(i)indices.push(k-2,k-1,k,k,k-1,k+1)
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute("position",new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals()
 mesh(land,geo,new T.MeshStandardMaterial({color:c,side:T.DoubleSide}),0,0,0)
 }
 ribbon(-3.75,3.75,0,0,p.color);ribbon(-3.75,3.75,.58,.58,p.color===0x167fcb?0x1555a5:0xb63236)
 for(let s of [-1,1]){
 ribbon(s*3.75,s*3.75,-.24,.58,p.color)
 ribbon(s*3.62,s*3.62,-.24,.03,white)
 ribbon(s*3.62,s*3.75,-.24,-.24,white)
 ribbon(s*3.1,s*3.39,-.025,-.025,gold)
 ribbon(s*3.76,s*3.76,.07,.26,gold)
 ribbon(s*3.12,s*3.36,.603,.603,gold)
 ribbon(s*2.87,s*2.99,.602,.602,white)
 }
 for(let i=0;i<16;i++){
 let t=(i+.5)/16,a=t*2*pi
 let g=group(land,...rail(p,t,0,-.045).toArray())
 g.rotation.order="YXZ";g.rotation.y=Math.atan2(-p.dx,-p.dz);g.rotation.x=a
 for(let s of [-1,1])mesh(g,cube,i%4?gold:white,s*.72,0,0,1.86,.068,.43).rotation.y=-s*.59
 }
 for(let i of [0,1]){
 let dir=1-2*i,g=group(land,...rail(p,i).toArray())
 g.rotation.y=Math.atan2(-dir*p.dx,-dir*p.dz)
 mesh(g,cube,p.color,0,-.055,3.5,7.5,.11,7.05)
 for(let s of [-1,1]){
 mesh(g,cube,white,s*3.66,.05,3.5,.18,.23,7)
 mesh(g,cube,gold,s*3.2,.02,3.5,.28,.06,7)
 }
 for(let j=0;j<10;j++)mesh(g,cube,j%2?white:ink,j*.68-3.06,.024,6.59,.68,.045,.54)
 }
}
function tryLoop(old){
 if(loopDelay||vy||P.y>1)return
 for(let p of hillLoops)for(let end of [0,1]){
 let origin=rail(p,end),d=1-2*end
 let along=v=>d*((v.x-origin.x)*p.dx+(v.z-origin.z)*p.dz)
 let side=-(P.x-origin.x)*p.dz+(P.z-origin.z)*p.dx
 let u=along(P),du=u-along(old)
 if(u< -5||u>0||Math.abs(side)>3.65||du<.0001||du<old.distanceTo(P)*.48)continue
 if(S.ride>=0&&motor.speed<0)continue
 loopRide={p,d,end,side,u,speed:Math.max(9,Math.abs(motor.speed)),cam:camera.position.clone(),startLook:P.clone().add(new V(0,2,0)),travel:0}
 roll=vy=boost=0;flight.set(0,0,0)
 motor.heading=Math.atan2(-p.dx*d,-p.dz*d)
 motor.turn=motor.slip=0
 return
 }
}
function trackCamera(run){
 let {p,d}=run
 let center=rail(p,.5);center.y=p.r
 let side=new V(p.dz,0,-p.dx).multiplyScalar(p===hillLoops[0]?d:-1)
 let eye=center.clone().addScaledVector(side,p.r*2.8+9).add(new V(-p.dx*d*8,5,-p.dz*d*8))
 return {eye,center}
}
function rideLoop(dt){
 let run=loopRide,{p,d,end}=run
 let throttle=keys.KeyW?1:keys.KeyS?-1:0
 let pace=(S.Motion?1:.72)*T.MathUtils.clamp(.78+S.Speed*.004,.78,1.18)
 let target=(25+throttle*6-5*P.y/(2*p.r))*pace
 run.speed=ease(run.speed,target,5,dt)
 let delta=dt*run.speed;run.u+=delta;run.travel+=delta
 let t=T.MathUtils.clamp(run.u/(2*pi*p.r),0,1)
 let q=end+d*t
 let up=new V(-p.dx*Math.sin(q*2*pi),Math.cos(q*2*pi),-p.dz*Math.sin(q*2*pi))
 let forward=rail(p,q+.0001).sub(rail(p,q-.0001)).normalize().multiplyScalar(d)
 let right=forward.clone().cross(up).normalize()
 if(run.u<0){
 let v=run.side*T.MathUtils.smoothstep(-run.u,0,5)
 P.copy(rail(p,end,v)).addScaledVector(forward,run.u)
 }else P.copy(rail(p,q))
 hero.position.copy(P)
 hero.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,forward.clone().negate()))
 for(let w of hero.children)if(w.name=="wheel"){w.rotation.y=0;w.rotation.x-=delta/w.userData.rest}
 if(buddy){buddy.position.copy(P).addScaledVector(right,2.3);buddy.quaternion.copy(hero.quaternion)}
 // A level horizon and wide side view keep the road visible while inverted.
 let {eye,center}=trackCamera(run)
 let mix=S.Motion?T.MathUtils.smoothstep(run.travel,0,21):1
 let focus=P.clone().addScaledVector(up,1.3)
 camera.position.lerpVectors(run.cam,eye,mix)
 camera.lookAt(run.startLook.clone().lerp(focus,.55).lerp(center,mix))
 tip.textContent=S.ShowTips?p.name+"   ·   W faster   ·   S slower":""
 if(t>=1){
 P.addScaledVector(forward,.12)
 yaw=motor.heading;pitch=.2;motor.speed=S.ride>=0?Math.min(run.speed,17):0
 motor.look=0;loopDelay=.55;loopRide=null;loopExit={eye,center,time:0}
 if(hint=="loop"){hint=false;refresh()}
 discoverHill("spiral")
 boost=S.Motion?.48:0
 }
}
function hillsCamera(dt){
 if(dist(0,20)<15){
 let weight=(1-T.MathUtils.smoothstep(dist(0,20),0,15))*(1-T.MathUtils.smoothstep(Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw))),0,1.2))
 camera.lookAt(P.x,P.y+(S.ride>=0?1.95:1.45)+weight*1.45,P.z-S.Distance*.2*weight)
 }
 for(let a of curtains)if(dist(a.x,a.z-3)<5.9&&P.y<hillsHeight(a.x,a.z)+5){
 camera.position.set(P.x, P.y+3.8, a.z+6)
 camera.lookAt(P.x,P.y+1.5,P.z)
 return
 }
 if(loopExit){
 let c=loopExit;c.time+=dt
 let t=S.Motion?T.MathUtils.smoothstep(c.time,0,.78):1
 camera.position.lerpVectors(c.eye,camera.position.clone(),t)
 camera.lookAt(c.center.clone().lerp(P.clone().add(new V(0,2,0)),t))
 if(t>=1)loopExit=null
 }
}
function discoverHill(id){
 if(S.hillFinds.includes(id))return
 S.hillFinds.push(id);save()
 notify(({spiral:"Loop rider · Comet stripes",garden:"Sky garden · Blossom rims",falls:"Behind the falls · Lagoon lights",orchard:"Secret grove · Bloom pennant"})[id])
}
function hillsMotion(dt){
 for(let waterfall of curtains)if(dist(waterfall.x,waterfall.z-3)<2.6&&P.y<4+hillsHeight(waterfall.x,waterfall.z))discoverHill("falls")
 if(dist(blossom.x,blossom.z)<2.3)discoverHill("orchard")
 if(dist(skyDeck.x,skyDeck.z)<7.8&&Math.abs(P.y-8.16)<.12)discoverHill("garden")
 loopDelay=Math.max(0,loopDelay-dt)
 let speed=dt*S.Motion*.01
 for(let a of mills)a.rotation.z+=speed*.52
 for(let a of curtains){
 let near=dist(a.x,a.z)<10||Math.hypot(camera.position.x-a.x,camera.position.z-a.z)<6
 a.water.visible=!near||P.z>a.z+1.1
 for(let m of a.slivers)m.position.y=(m.position.y-speed*9+a.height)%a.height
 }
}

// Paths join the actual entry and exit of each spiral.
function velocityHills(prize){
 let seed=498,random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 streams=[];mills=[];curtains=[]
 scene.background=new T.Color(0x65caff)
 scene.fog=new T.FogExp2(0xbceaff,.0095)
 let roads=[
 [[0,23],[0,-3],[0,-22]],
 [[9.2,-22],[9.2,-42],[21,-59],[49,-57],[65,-38],[59,-15],[50,-10],[40,-10]],
 [[40,-.8],[54,-.8],[64,14],[62,36],[56,56],[29,68],[11,58],[-6,43],[-28,43]],
 [[-28,33.8],[-56,33.8],[-68,18],[-65,-12],[-55,-39],[-39,-55],[-9,-61],[21,-59]],
 [[40,-10],[23,-10],[14,-8],[0,0],[-17,-9],[-35,-20],[-55,-39]],
 [[9,-42],[-13,-47],[-34,-44],[-47,-32],[-55,-14],[-49,10],[-26,17],[-12,16],[0,12],[19,17],[43,19],[64,14]],
 [[-28,43],[-47,43],[-57,55],[-32,68],[-8,64],[11,58]],
 [[0,9],[0,25],[6,41],[11,58]],
 [[-28,33.8],[-10,34],[12,30],[27,15],[27,2],[40,-.8]]
 ]
 let canvas=document.createElement("canvas");canvas.width=canvas.height=3072
 let ctx=canvas.getContext("2d");ctx.scale(16,16);ctx.translate(96,96)
 let grass=ctx.createLinearGradient(-65,-80,65,80)
 for(let [i,c] of ["#58b754","#a1dc42","#80ce38","#59b956","#98d632"].entries())grass.addColorStop(i*.25,c)
 ctx.fillStyle=grass;ctx.fillRect(-96,-96,192,192)
 for(let i=0;i<32000;i++){
 ctx.fillStyle=i%2?"#ffe75c29":"#37a44529"
 ctx.beginPath();ctx.ellipse(random()*174-87,random()*174-87,.48*random()+.04,.12,random(),0,pi*2);ctx.fill()
 }
 let lines=roads.map(points=>new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)),false,"catmullrom",.41).getSpacedPoints(points.length*35))
 ctx.lineCap=ctx.lineJoin="round"
 for(let [w,c] of [[9.5,"#599e39"],[9.1,"#ffe18a"],[8.6,"#da8844"],[8.25,"#ffd076"],[7.25,"#ffe09b"]]){
 ctx.lineWidth=w;ctx.strokeStyle=c
 for(let line of lines){
 ctx.beginPath();line.forEach(v=>ctx.lineTo(v.x,v.z));ctx.stroke()
 }}
 ctx.setLineDash([1.4,2.8]);ctx.lineWidth=.21;ctx.strokeStyle="#fff8cd"
 for(let line of lines){ctx.beginPath();line.forEach(v=>ctx.lineTo(v.x,v.z));ctx.stroke()}
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 let geo=new T.PlaneGeometry(192,192,288,288);geo.rotateX(-pi/2)
 let pos=geo.attributes.position
 for(let i=0;i<pos.count;i++)pos.setY(i,hillsHeight(pos.getX(i),pos.getZ(i)))
 geo.computeVertexNormals()
 mesh(land,geo,new T.MeshStandardMaterial({map:tex}),0,0,0)
 const crag=new T.CylinderGeometry(.94,1.08,1,10),leaf=new T.IcosahedronGeometry(1,1)
 function mesa(x,z,y,h,r){
 let g=group(land,x,y,z)
 for(let [t,k,c,w] of [[.42,.98,0xb56b43,1],[.28,.13,0xde965c,1.055],[.73,.11,0xefaa65,1],[.89,.13,0x519d36,1.03],[.98,.11,0x95d935,1.09]])
 mesh(g,crag,c,0,h*t,0,r*w,h*k,r*w)
 for(let j=0;j<10;j++){
 let a=j*pi/5
 mesh(g,leaf,j%2?0x74bd33:0x91d437,r*Math.sin(a),h*.96,r*Math.cos(a),r*.38,.56+random()*.6,r*.35)
 }
 return g
 }
 function cherry(x,z,y,h,pink=true){
 let g=group(land,x,y,z)
 mesh(g,round,0x87462f,0,h*.35,0,.14*h,.8*h,.14*h)
 for(let s of [-1,1])mesh(g,round,0x904a30,s*h*.23,h*.68,0,.08*h,.64*h,.08*h).rotation.z=-s*.82
 let colors=pink?[0xff739c,0xf45183,0xffa4c5]:[0x41bc62,0x148369,0x92db42]
 for(let j=0;j<8;j++){
 let a=j*2.4
 mesh(g,leaf,colors[j%3],j<7?Math.cos(a)*h*.42:0,(j<7?.95+.13*(j%3):1.38)*h,j<7?Math.sin(a)*h*.38:0,h*.44,h*.42,h*.44)
 }}
 function mill(x,y,z,angle){
 let g=group(land,x,y,z);g.rotation.y=angle
 mesh(g,new T.CylinderGeometry(1.48,2.52,10,18),0xfff2ca,0,5,0)
 mesh(g,cone,0xe44937,0,11.55,0,2.52,3.7,2.52)
 for(let k=0;k<3;k++)mesh(g,round,k==1?0x008e9e:0xffb83e,0,1+k*3.8,0,2.54-k*.35,.35,2.54-k*.35)
 box(g,0x235175,0,1.55,2.31,1.35,2.9,.45)
 let rotor=group(g,0,8.4,2.45);rotor.rotation.z=.54;mills.push(rotor)
 for(let j=0;j<4;j++){
 let a=group(rotor);a.rotation.z=j*pi/2
 box(a,0x874631,0,3,0,.22,6.3,.23)
 box(a,white,.56,4.15,0,1.16,4.25,.12)
 for(let y of [2.4,4,5.84])mesh(a,cube,y>5?0xf44f43:0xffbc33,.56,y,.09,1.17,.26,.1)
 }
 orb(rotor,0xfc4b29,0,0,.25,.74);orb(rotor,gold,0,0,.89,.32)
 }
 // Layered islands frame the outer road.
 for(let i=0;i<74;i++){
 let a=i*2*pi/74,r=91/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))
 let x=r*Math.sin(a),z=r*Math.cos(a),h=7+random()*20
 mesa(x,z,-3,h,6+random()*4)
 if(i%3==0)cherry(x,z,h-3,4,i%2==0)
 mesh(land,leaf,0x5685b3,x*1.23,0,z*1.23,18,h*1.8,17)
 if(i%6==0)for(let j=-2;j<=2;j++)orb(land,white,x+j*5,25+i%12,z,6,6-Math.abs(j)*1.6,5)
 }
 function falls(x,z,h){
 // The room behind the water runs east-west and opens at both ends.
 let y=hillsHeight(x,z),slivers=[],water=group(land,x,y,z)
 curtains.push({x,z,height:h,slivers,water})
 mesa(x,z-11,y-2,h+2,4.3)
 for(let s of [-1,1]){
 mesa(x+9*s,z-1,y-2,h+1,4.2)
 cherry(x+9*s,z-1,y+h,3.7,s<0)
 }
 box(land,0x342d57,x,y+h*.5-1,z-6.7,14,h+3,1)
 box(land,0x845034,x,y+h*.7,z-3,15,h*.54,7)
 box(land,0x93db37,x,y+h,z-3,16,1,9)
 for(let j=-6;j<=6;j++){
 let u=j*.81
 orb(water,j%3?0x36cbff:0x91efff,u,h*.51,.33,.71,h*.535,.58)
 for(let k=0;k<3;k++){
 let m=orb(water,0xeaffff,u+random()*.38,random()*h,.91,.05,.44+random()*.85,.055)
 slivers.push(m)
 }
 orb(land,0xd9ffff,x+u,y+.41,z+1,.95,.3+random()*.8,1)
 }
 orb(land,0x27cdda,x,y+.06,z+2,7,.24,5.5)
 orb(land,0x80ecfb,x,y+.02,z+2,7.6,.19,6)
 for(let s of [-1,1])for(let i=0;i<3;i++)mesh(land,cone,0xbb77ff,x+s*(2+i),y+.75,z-4,.54,1.6+random(),.54).rotation.z=s*.35
 for(let k=-2;k<=2;k++)mesh(land,leaf,k%2?0x8f63ff:0x48dfff,x+k*1.7,y+4,z-5.8,.43,1.38,.46)
 prize(x,z-3,y,true)
 }
 falls(-24,-37,18);falls(43,-37,16);falls(-34,56,15)
 mill(-24,18.5,-40,.38);mill(-46,hillsHeight(-46,2),2,1.1);mill(59,hillsHeight(59,55),55,-2)
 mill(43,16.5,-40,-.6)
 for(let p of hillLoops)loopTrack(p)
 function pad(x,z,type,angle=0){
 let y=hillsHeight(x,z),g=group(land,x,y,z);g.rotation.y=angle
 let m
 if(type=="speed"){
 m=box(g,0x007497,0,.08,0,5.8,.22,5.4)
 box(g,0x00daed,0,.21,0,5.25,.12,5)
 for(let j=-1;j<=1;j++)for(let s of [-1,1])mesh(g,cube,white,s*.85,.31,j*1.37,2.1,.08,.48).rotation.y=-s*.51
 for(let s of [-1,1])box(g,gold,s*2.69,.25,0,.22,.18,5)
 }else{
 let spring=type=="spring"
 m=mesh(g,round,spring?0xff3674:0x985aff,0,spring?.58:.18,0,2.12,.36,2.12)
 if(spring){
 mesh(g,round,ink,0,.12,0,2.1,.26,2.1)
 mesh(g,round,white,0,.31,0,1.79,.22,1.79)
 for(let j=0;j<10;j++){
 let a=group(g);a.rotation.y=j*pi/5
 mesh(a,cone,gold,0,.76,1,.37,.07,.37)
 }}
 mesh(g,new T.TorusGeometry(1.71,.11,8,32),white,0,spring?.76:.38,0).rotation.x=pi/2
 }
 pads.push({x,z,type,m,y})
 }
 pad(9,10,"switch")
 if(S.mode=="Adventure")pad(-24,11,"switch")
 for(let p of hillLoops)for(let end of [0,1]){
 let v=rail(p,end),s=1-2*end
 pad(v.x-p.dx*s*11,v.z-p.dz*s*11,"speed",Math.atan2(-p.dx*s,-p.dz*s))
 }
 pad(0,1,"speed");pad(-57,34,"speed",-pi/2);pad(21,-59,"speed",-pi/2)
 for(let [x,z] of [[45,53],[-60,-13],[11,36],[-19,-12],[64,24],[-11,62]]){
 pad(x,z,"spring")
 let y=hillsHeight(x,z)
 for(let j=0;j<3;j++)prize(x,z,y+2.5+j*3)
 }
 // South spring lands on a floating flower garden. Walk off any edge to return.
 let roof=group(land,45,8,42)
 mesh(roof,round,0x95db39,0,0,0,3,.32,3)
 for(let j=0;j<32;j++){
 let g=group(roof);g.rotation.y=2*pi*j/32
 mesh(g,cube,0xaa5935,0,-.72,5.1,1.59,1.28,5.7)
 mesh(g,cube,0x95db39,0,0,5.1,1.62,.32,5.75)
 if(j%4==0)mesh(g,cube,gold,0,.04,7.9,1.6,.21,.19)
 }
 cherry(50,42,8,2.6);cherry(40,41,8,2.9)
 for(let j=0;j<20;j++){
 let x=45+6.6*Math.cos(j*pi/10),z=42+6.6*Math.sin(j*pi/10)
 if(Math.abs(x-45)<2)continue
 for(let k=0;k<5;k++)orb(land,white,x+.21*Math.sin(k*1.257),8.5+.21*Math.cos(k*1.257),z,.17)
 orb(land,gold,x,8.5,z+.13,.14)
 }
 prize(45,38,8,true,true)
 // A hollow grove with two concealed approaches.
 for(let j=0;j<14;j++){
 if(j===3||j===10)continue
 let a=2*pi*j/14
 cherry(-58+6*Math.sin(a),10+6*Math.cos(a),0,3.1+random(),j%3!=0)
 }
 prize(-58,10,0,true)
 for(let [x,z] of [[0,5],[0,-6],[9.2,-38],[26,-10],[53,-1],[60,21],[40,62],[-17,43],[-44,34],[-57,-39],[-20,17],[20,17],[11,54],[-5,-60],[46,-57],[-22,66]])prize(x,z,hillsHeight(x,z))
 egg=group(land,-7,hillsHeight(-7,2),2)
 mesh(egg,round,0x19748b,0,.31,0,2,.63,2);mesh(egg,round,gold,0,.63,0,1.88,.16,1.88)
 orb(egg,white,0,2.16,0,1.19,1.55,1.19)
 for(let j=0;j<10;j++)orb(egg,j%2?0xff4876:0x19c7ac,1.09*Math.sin(j*pi/5),1.8+j%2*.66,1.09*Math.cos(j*pi/5),.28)
 // Seeded plantings stay outside the driving lanes, loop envelopes and landing sites.
 let centerlines=lines.flat()
 for(let i=0;i<2050;i++){
 let x=random()*158-79,z=random()*158-79,y=hillsHeight(x,z)
 if(hillLoops.some(p=>Math.hypot(x-p.x,z-p.z)<19)||pads.some(p=>Math.hypot(x-p.x,z-p.z)<6)||curtains.some(p=>Math.hypot(x-p.x,z-p.z)<10)||Math.hypot(x+58,z-10)<8)continue
 if(centerlines.some(v=>Math.abs(v.x-x)<5&&Math.abs(v.z-z)<5))continue
 if(i%17==0&&Math.hypot(x,z)>19&&!(x>-43&&x<48&&z>-35&&z<47)){cherry(x,z,y,2+random()*4,i%3==0);continue}
 for(let k=-1;k<=1;k++)mesh(land,cone,k?0x55ad34:0xa4da29,x+k*.23,y+.31,z,.16,.71+random()*.46,.14).rotation.z=-k*.6
 if(i%3==0){
 for(let k=0;k<6;k++)mesh(land,leaf,i%2?white:0xff6ba3,x+.21*Math.cos(k*pi/3),y+.75+.21*Math.sin(k*pi/3),z,.16)
 mesh(land,leaf,gold,x,y+.75,z,.14)
 }}
 for(let [x,z,h] of [[-14,3,3.8],[16,3,3.6],[20,-27,3.8],[-16,-5,3.8],[-49,23,4.4],[31,-25,5.3]])cherry(x,z,hillsHeight(x,z),h)
 // Flower borders mark the outside of bends without obstructing the road.
 for(let i=0;i<centerlines.length-1;i+=4){
 let p=centerlines[i],q=centerlines[i+1],angle=Math.atan2(q.x-p.x,q.z-p.z)
 let side=(i%8?1:-1)*(5.15+random())
 let x=p.x+side*Math.cos(angle),z=p.z-side*Math.sin(angle),y=hillsHeight(x,z)
 if(centerlines.some(a=>(x-a.x)**2+(z-a.z)**2<23)||hillLoops.some(a=>Math.hypot(a.x-x,a.z-z)<10))continue
 for(let j=-1;j<=1;j++)mesh(land,cone,j?0x498f28:0x90c521,x+j*.11,y+.26,z,.11,.5+random()*.31,.11).rotation.z=-j*.6
 if(i%12==0)continue
 for(let j=0;j<5;j++)mesh(land,leaf,i%20?white:0xff785e,x+.16*Math.cos(j*pi*.4),y+.58+.16*Math.sin(j*pi*.4),z,.12)
 mesh(land,leaf,gold,x,y+.58,z+.05,.115)
 }
 for(let s of [-1,1])for(let i=0;i<5;i++){
 let x=s*5.3,z=11+i*2,y=hillsHeight(x,z)
 if(i==0){mesh(land,round,white,x,y+2.27,z,.077,4.5,.077);orb(land,gold,x,y+4.56,z,.16)
 for(let n=0;n<8;n++)mesh(land,cube,n%2?0xff512b:0xe53133,x+s*(n+.5)*.26,y+3.75,z+.16*Math.sin(n*.72),.3,1.31-n*.15,.08)}
 box(land,0x92562e,x,y+.63,z,.32,1.5,.32)
 box(land,0xffc86b,x,y+1.41,z,.38,.13,.38)
 if(i<4)for(let k of [.5,1.1])mesh(land,cube,0xc58042,x,y+k,z+1,.18,.22,2.16)
 }
 batchScenery()
 land.traverse(m=>{if(m.isMesh){m.receiveShadow=true;m.castShadow=m.geometry!==geo}})
}

