// The lounge shares the workshop's floor, lighting controls and camera.
let lounge,sofaGuest,loungeLamps=[],sitting=false
function eveningView(){
 const c=document.createElement("canvas");c.width=1536;c.height=640
 const ctx=c.getContext("2d"),sky=ctx.createLinearGradient(0,0,0,640)
 for(const [t,color] of [[0,"#334680"],[.34,"#987dc0"],[.6,"#fc9397"],[.8,"#ffce82"],[1,"#fce47a"]])sky.addColorStop(t,color)
 ctx.fillStyle=sky;ctx.fillRect(0,0,1536,640)
 function dot(x,y,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,pi*2);ctx.fill()}
 for(let j=0;j<125;j++){
 let x=(j*947)%1536,y=200+150*Math.sin(j*7.31)
 dot(x,y,1+j%3*.6,"#fffcd9")
 if(j%11==0){ctx.fillRect(x-1,y-10,2,20);ctx.fillRect(x-8,y-1,16,2)}
 }
 for(let i=4;i>0;i--)dot(1024,358,i==1?83:80+i*23,i==1?"#fff9bc":"#ffdc982d")
 for(let j=0;j<6;j++){
 let x=j*290,y=160+(j*87)%160
 for(let k=-3;k<=3;k++){
 ctx.fillStyle="#ffd7d855";ctx.beginPath()
 ctx.ellipse(x+k*28,y,53,28-Math.abs(k)*7,0,0,pi*2);ctx.fill()
 }}
 for(let i=0;i<3;i++){
 ctx.fillStyle=["#986492","#585289","#23496a"][i]
 ctx.beginPath();ctx.moveTo(0,640)
 for(let x=0;x<=1536;x+=2){
 let y=385+i*82+62*Math.cos(x*.007+i*3)+23*Math.sin(x*.016+i*2)
 ctx.lineTo(x,y)
 if(i>0&&x%24==0){
 let h=15+(x*31%45)
 ctx.lineTo(x+10,y-h);ctx.lineTo(x+19,y+3)
 }}
 ctx.lineTo(1536,640);ctx.fill()
 }
 for(let j=0;j<30;j++){
 let x=260+j*33,y=530-24*Math.sin(j*3.2)
 dot(x,y,6,"#ffaf483c");dot(x,y,2,"#fff4a2")
 }
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map})
}
function buildLounge(){
 lounge=group(land);loungeLamps=[]
 const g=lounge,oak=0xba7043,walnut=0x74402d,cream=0xffe6b9,clay=0xe8714e,blue=0x227e85,navy=0x23425c
 const books=[0xe9654d,0x268a94,0xf6b646,0x6383b9,0xf7d4a8,0x48896f]
 const glow=color=>new T.MeshBasicMaterial({color})
 const disk=(p,c,x,y,z,r,h)=>mesh(p,round,c,x,y,z,r,h,r)
 function contact(x,z,w,d){
 orb(g,new T.MeshBasicMaterial({color:0x512417,transparent:true,opacity:.19}),x,.092,z,w,.009,d)
 }
 // Staggered maple planks and paneled walls
 for(let i=0;i<18;i++)for(let j=-3;j<=3;j++)
 mesh(g,cube,[0xd9945e,0xe0a369,0xe7ac73,0xe0a06a][(j*7+i*5+32)%4],j*5+(i%2?2.5:0),.012,10.3+i*.79,4.985,.076,.78)
 box(g,walnut,0,.066,9.94,24,.12,.28)
 box(g,0xf0ba79,0,4.4,24,24.4,9,.5)
 box(g,0xf5d19d,0,8.94,17,24.4,.26,14.6)
 for(let j=0;j<4;j++)box(g,walnut,0,8.53,10+j*4.45,24,.56,.46)
 for(let s of [-1,1]){
 box(g,0xeeb57a,s*12,4.32,17,.46,8.9,14.6)
 box(g,walnut,s*11.62,4.3,10,.58,8.6,.64)
 box(g,0x397a77,s*11.7,1.08,17,.24,2.16,14)
 box(g,cream,s*11.54,2.22,17,.23,.18,14)
 for(let k=0;k<12;k++)box(g,0x26635f,s*11.55,1.1,10.6+k*1.11,.12,2.12,.1)
 box(g,walnut,s*11.67,8.17,17,.4,.48,14)
 }
 // A little wall-mounted cooler and a pair of framed dice.
 buildAC(g)
 for(let i of [-1,1]){
 let frame=group(g,11.59,4.86+i*.33,15.48+i*1.64)
 frame.rotation.y=-pi/2
 box(frame,walnut,0,0,0,2.72,3.17,.19)
 box(frame,cream,0,0,.12,2.52,2.97,.06)
 box(frame,i<0?blue:clay,0,0,.17,2.14,2.55,.05)
 let die=box(frame,0xffc446,0,0,.24,1.47,1.47,.15);die.rotation.z=.22*i
 for(let u of [-1,1])for(let v of [-1,1])orb(frame,white,u*.36-v*.08*i,v*.36+u*.08*i,.33,.133,.133,.035)
 if(i>0)orb(frame,white,0,0,.33,.133,.133,.035)
 }
 // Recessed picture window overlooking the valley at dusk
 box(g,walnut,0,5,23.55,11.5,5.38,.52)
 box(g,cream,0,5,23.22,11.1,5.02,.21)
 mesh(g,new T.PlaneGeometry(10.72,4.66),eveningView(),0,5,23.08).rotation.y=pi
 for(let s of [-1,1])box(g,cream,s*1.94,5,23,.15,4.79,.16)
 box(g,cream,0,6.3,23,10.96,.14,.16)
 box(g,walnut,0,2.53,22.94,12,.27,1)
 box(g,walnut,0,7.81,22.85,12.8,.16,.16)
 for(let s of [-1,1]){
 orb(g,gold,s*6.48,7.8,22.85,.19)
 for(let j=0;j<6;j++)orb(g,j%2?0xbd493a:0xe96847,s*(4.94+j*.247),4.88,22.8-(j%2)*.11,.29,3,.28)
 box(g,gold,s*5.58,4.1,22.45,1.72,.16,.32)
 }
 for(let j=-12;j<=12;j++){
 let y=7.89-.82*Math.cos(j*.26)
 let wire=mesh(g,cube,walnut,j*.49,y,22.17,.54,.035,.035);wire.rotation.z=.43*Math.sin(j*.26)
 if(j%2==0){disk(g,navy,j*.49,y-.08,22.17,.063,.14);let bulb=orb(g,glow(0xffeda6),j*.49,y-.22,22.17,.139,.174,.139);loungeLamps.push(bulb)}
 }
 // Flat woven rug, edged with two rows of stitching.
 for(let [r,y,col] of [[6,.063,navy],[5.78,.069,cream],[5.62,.073,clay],[5.45,.076,cream],[5.22,.081,blue],[4.55,.084,0x359895]]){
 mesh(g,round,col,0,y,16.82,r,.013,r*.69)
 }
 for(let j=0;j<44;j++){
 let a=j*pi/22
 mesh(g,cube,cream,4.91*Math.sin(a),.092,16.82+3.39*Math.cos(a),.22,.01,.22).rotation.y=.785
 }
 function cushion(p,x,y,z,c,ang){
 let a=group(p,x,y,z);a.rotation.set(.15,ang*.4,ang)
 box(a,c,0,0,0,1.23,1.19,.5)
 orb(a,cream,0,0,-.26,.096,.096,.046)
 }
 function sofa(x,z,n,turn,col){
 let p=group(g,x,0,z);p.rotation.y=turn
 let w=n*2.28
 contact(x,z,w*.54+.91,1.72)
 for(let s of [-1,1]){
 for(let d of [-1,1])mesh(p,round,walnut,s*w*.49,.29,d*.98,.16,.5,.16)
 box(p,col,s*(w/2+.32),1.16,0,.72,1.36,2.9)
 box(p,col,s*(w/2+.32),1.78,0,.81,.33,2.88)
 }
 box(p,col,0,.69,0,w+.7,.58,2.74)
 box(p,col,0,1.82,1.22,w+1.1,2.22,.52)
 for(let j=0;j<n;j++){
 let u=(j-(n-1)/2)*2.28
 box(p,col,u,1.09,-.21,2.245,.45,2.35)
 box(p,col,u,2.13,.78,2.245,1.83,.58).rotation.x=.1
 for(let s of [-1,1])orb(p,navy,u+s*.43,2.36,.485,.06,.06,.04)
 }
 if(n==1)cushion(p,0,1.97,-.1,cream,-.12)
 else{
 cushion(p,2.63,1.98,-.03,0xffb333,-.35);cushion(p,-2.61,1.98,.03,S.paint,.32)
 cushion(p,1.79,1.81,-.32,cream,.17)
 for(let j=0;j<9;j++){
 let c=j%3?0xf69a52:cream
 box(p,c,-1.96+j*.16,1.35,-.51,.17,.09,1.87)
 box(p,c,-1.96+j*.16,.91,-1.43,.17,.92,.1)
 }}
 }
 sofa(0,21.06,3,0,0x238683);sofa(-8.48,18.34,1,-.76,0xe98934)
 // Reading corner, record shelves and potted leaves
 function plant(x,z,size){
 let p=group(g,x,0,z);p.scale.setScalar(size)
 disk(p,0xdd6441,0,.58,0,.59,1.04);disk(p,cream,0,1.08,0,.66,.18);disk(p,walnut,0,1.19,0,.55,.06)
 for(let j=0;j<11;j++){
 let a=group(p);a.rotation.y=j*2.4
 orb(a,[0x247658,0x5abb65,0x93c644][j%3],.47,1.78+j%4*.22,0,.29,.83+j%3*.18,.18).rotation.z=-.79+j%4*.15
 }
 }
 if(S.flowers){plant(10.43,18.7,1.23);plant(-10,21.57,1.61);plant(-10.25,11.75,1.04)}
 let shelf=group(g,8.42,0,22.27)
 box(shelf,walnut,0,3,1,4.43,6,.21)
 for(let s of [-1,1])box(shelf,oak,2.13*s,3,0,.22,6.13,2.05)
 for(let j=0;j<=4;j++)box(shelf,oak,0,.34+j*1.45,0,4.55,.18,2.12)
 for(let j of [0,2])for(let k=0;k<10;k++){
 let h=.73+.12*((j+k*13)%4),x=-1.71+k*.37,y=.43+j*1.45
 box(shelf,books[(k+j)%6],x,y+h/2,-.29,.325,h,.92)
 box(shelf,cream,x,y+.19,-.756,.28,.045,.028)
 }
 let toy=model(shelf,0);toy.position.set(0,1.88,-.15);toy.scale.setScalar(.4);toy.rotation.y=.9
 function pipDie(p,x,y,z,c,scale){
 let a=group(p,x,y,z);a.rotation.y=.32;a.scale.setScalar(scale)
 box(a,c,0,0,0,1,1,1)
 for(let u of [-.25,.25])for(let v of [-.25,.25]){
 orb(a,white,u,v,-.501,.084,.084,.025);orb(a,white,.501,u,v,.025,.084,.084)
 }
 orb(a,white,0,0,-.501,.084,.084,.025);orb(a,white,0,.501,0,.11,.025,.11)
 }
 for(let i=-1;i<=1;i++)pipDie(shelf,i*1.2,5.22,-.22,[0x26a7b7,0xf7683e,0x9058b1][i+1],.87)
 // Framed sunrise over a miniature mountain range
 box(g,walnut,-8.42,5.07,23.48,4.3,4.48,.25)
 box(g,cream,-8.42,5.07,23.32,4.04,4.2,.12)
 box(g,0x79cecd,-8.42,5.07,23.22,3.61,3.75,.11)
 orb(g,0xffc440,-8.97,5.94,23.13,.62,.62,.08)
 for(let j=-1;j<=1;j++)mesh(g,cone,[0x20516a,0x227b77,0x218d83][j+1],-8.42+j*.84,4.08,23-.07*j,1,1.72+(j==0?.58:0),.1)
 function lamp(x,z,h){
 disk(g,walnut,x,.16,z,.74,.23);disk(g,navy,x,h*.5,z,.078,h)
 let shade=mesh(g,new T.CylinderGeometry(.65,1.07,1.38,24),0xffcb68,x,h,z)
 loungeLamps.push(mesh(g,shade.geometry,glow(0xffe79e),x,h,z,1.015))
 disk(g,oak,x,h-.69,z,1.09,.08)
 let l=new T.PointLight(0xffb453,12,8,1.65);l.position.set(x,h-.88,z);g.add(l);loungeLamps.push(l)
 }
 lamp(-5.93,20.85,4.36);lamp(6.07,20.48,4.07)
 // A low coffee table off the main route to the couch
 let table=group(g,3.84,0,16.48)
 contact(3.84,16.48,1.96,1.53)
 for(let j=0;j<3;j++)disk(table,walnut,1.06*Math.sin(j*2.094),.54,1.06*Math.cos(j*2.094),.135,.93)
 disk(table,walnut,0,1,0,1.79,.19);disk(table,0xe7a157,0,1.13,0,1.84,.17)
 for(let j=0;j<3;j++)box(table,books[j],.59,1.31+.17*j,.17,1.1,.16,1.36).rotation.y=.15*j
 pipDie(table,-.68,1.57,.47,0xf15e42,.68)
 disk(table,cream,-.51,1.54,-.72,.34,.61);disk(table,walnut,-.51,1.85,-.72,.29,.02)
 mesh(table,new T.TorusGeometry(.2,.06,8,16),cream,-.86,1.58,-.72)
 for(let j=0;j<2;j++){
 let x=-5.38-j*1.91,z=14.65+j*.51
 disk(g,j?clay:0xf8b636,x,.52,z,1.01,.91)
 disk(g,cream,x,.87,z,1.03,.075)
 orb(g,j?clay:0xf8b636,x,.98,z,1.03,.26,1.03)
 }
 sofaGuest=model(land,-1);sofaGuest.visible=false
 sofaGuest.position.set(0,1,20.19)
 for(let leg of sofaGuest.children.slice(0,4).filter(m=>m.position.y<.5)){leg.rotation.x=1.4;leg.position.set(leg.position.x,.51,-.48)}
}

function visitLounge(){
 closeMenu();resetPos()
 P.set(0,.08,12);yaw=pi;pitch=.18;stopCar(pi);hero.rotation.y=pi
}
function restOnSofa(){
 closeMenu()
 keys={};vy=roll=0;stopCar(pi)
 sitting=true;hero.visible=false;sofaGuest.visible=true;spin=0
 yaw=pi;pitch=.13;refresh()
}
function standUp(){
 if(!sitting)return
 sitting=false;sofaGuest.visible=false;hero.visible=true
 P.set(0,.08,S.ride<0?18:13);yaw=pi;pitch=.18;stopCar(pi);hero.rotation.y=pi
 refresh()
}
function sofaView(dt){
 updateRoom(dt)
 if(buddy){buddy.position.set(-.96,1.34,20.33);buddy.rotation.y=0}
 camera.position.set(0,3.3,10.6);camera.lookAt(0,3.1,21)
 tip.textContent=S.ShowTips?"Press a movement key to stand up":""
}
function loungeBounds(){
 let car=S.ride>=0
 P.z=Math.min(P.z,car?13.23:19.12)
 if(car||P.z<12)return
 // Slide along the edges of the coffee table, footstools, and chair.
 for(let [x,z,r] of [[3.84,16.48,2.24],[-5.38,14.65,1.43],[-7.29,15.16,1.43],[-8.48,18.34,2.29]]){
 let d=dist(x,z)
 if(d<r){P.x=x+(P.x-x)*r/(d||1);P.z=z+(P.z-z)*r/(d||1)}
 }
}
