// Append new fields to the existing save. Never overwrite an unreadable profile.
const key="CalmMe.Dante.v1"
let saveOK=true,canWrite=true,prior={},lastSaved=null
try{
 let raw=localStorage.getItem(key)
 if(raw!==null){
 lastSaved=raw;prior=JSON.parse(raw)
 if(!prior||!Array.isArray(prior.owned)||!Array.isArray(prior.open)||!Array.isArray(prior.slots))throw Error("Unknown save")
 if(!Object.hasOwn(prior,"styles")&&!localStorage.getItem(key+".beforeGarage"))localStorage.setItem(key+".beforeGarage",raw)
 }
}catch{canWrite=false}
const S={...defaults,...garageDefaults,...prior}
function save(){
 try{
 if(!canWrite)throw Error("Save protected")
 let next=JSON.stringify(S)
 if(next!==lastSaved){
 if(localStorage.getItem(key)!==lastSaved)throw Error("Profile updated elsewhere")
 localStorage.setItem(key,next);lastSaved=next
 }
 saveOK=true
 }catch{saveOK=false}
 bank.innerHTML="<b>"+icon("Coin")+S.coins+"</b><span>"+(saveOK?worldsData[S.world].name:"Save unavailable")+"</span>"
}
let ctx
function tone(type,f){
 if(document.hidden||!ctx||!S[type])return
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.frequency.value=f
 o.connect(g).connect(ctx.destination);g.gain.value=0;g.gain.linearRampToValueAtTime(S[type]*.00055,t+.04);g.gain.exponentialRampToValueAtTime(.00001,t+1);o.start();o.stop(t+1)
}
function audioStart(){ctx??=new AudioContext();ctx.resume()}
addEventListener("pointerdown",audioStart)
const renderer=new T.WebGLRenderer({antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.1,170)
document.body.append(renderer.domElement)
function light(s){s.add(new T.HemisphereLight(0xfffaff,0xffdfcf,1.85));let sun=new T.DirectionalLight(0xfff5df,2);sun.position.set(6,10,4);s.add(sun)}
light(scene)
const sun=scene.children[1]
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.position.set(-42,68,34);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-81,right:81,top:81,bottom:-81,near:.5,far:170})
sun.shadow.camera.updateProjectionMatrix()
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.045;sun.shadow.bias=-.00018
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize=resize;resize()
function dispose(g){g.traverse(m=>{if(m.isInstancedMesh)m.dispose();if(m.geometry&&![cube,round,cone,ball,...shapes.values()].includes(m.geometry))m.geometry.dispose();if(m.material){m.material.map?.dispose();m.material.dispose()}});g.removeFromParent()}
let land,hero,buddy,yaw=0,pitch=.2,vy=0,keys={},loot,blocks,pads,egg,active=false,hint=false,boost=0,roll=0,stuck=0,anim,action
const P=new V(),dist=(x,z)=>Math.hypot(P.x-x,P.z-z),home=()=>S.world==2
function travel(i){
 standUp()
 if(!S.open.includes(i)){if(S.coins<worldsData[i].price)return;S.coins-=worldsData[i].price;S.open.push(i)}
 S.world=i;hint=false;closeMenu();build();save()
}
function actor(){
 standUp()
 clearRide()
 stopCar();mud=[];dirty=false;roll=0
 if(hero)dispose(hero);if(buddy)dispose(buddy)
 hero=model(scene,S.ride);hero.traverse(m=>{if(m.isMesh)m.castShadow=m.receiveShadow=true});
 buddy=S.pet>=0?model(scene,S.pet):null
 if(buddy)buddy.scale.setScalar(.6)
}
function build(){
 if(land)dispose(land)
 clearRide();mills=[];curtains=[];streams=[]
 land=group(scene);loot=[];blocks=[];pads=[];active=false;boost=vy=yaw=roll=stuck=0;P.set(0,0,home()?2:S.world===1?20:9);pitch=.2;actor()
 let w=worldsData[S.world],green=w.style=="grass",cozy=home(),R=cozy?16:39
 scene.background=new T.Color(cozy?0xffdfc8:green?0x89e6ff:0x99dcff);scene.fog=new T.Fog(scene.background,43,99)
 renderer.shadowMap.enabled=true
 scene.children[0].intensity=S.world===0?1.25:1.85
 sun.intensity=S.world===0?2.36:2
 if(S.world===0){valley(prize);readyMap();return}
 if(cozy)mesh(land,round,w.ground,0,-1,0,R+15,2,R+15)
 function tree(x,z,h){
 let g=group(land,x,0,z);shadow(g,1.6)
 mesh(g,round,0x995638,0,h*.4,0,.28,h*.8,.28)
 for(let j=-1;j<=1;j++)orb(g,[0x149974,0x71c856,0x37b382][j+1],j*.85,h-Math.abs(j),0,1.24,1.85,1.2)
 for(let j=-1;j<=1;j++)orb(g,0xff8460,j,h-.8,-1,.24)
 }
 function prize(x,z,y=0,gem=false,lock=false){
 let g=group(land,x,y+1,z)
 if(gem)mesh(g,new T.OctahedronGeometry(.78),0x8b51ed,0,0,0,1,1.32,1)
 else{mesh(g,new T.TorusGeometry(.54,.13,9,24),gold,0,0,0)
 if(!green){mesh(g,round,0xffda46,0,0,0,.49,.14,.49).rotation.x=pi/2;box(g,0xf99024,0,0,.09,.36,.36,.08).rotation.z=pi/4}}
 loot.push({x,z,y,g,gem,lock,t:0})
 }
 if(green){velocityHills(prize);P.y=hillsHeight(P.x,P.z);readyMap();return}
 garageRoom(tree)
 batchScenery(lounge)
 land.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.receiveShadow=true;m.castShadow=m.scale.x<25}})
 readyMap()
}
// Batch repeated scenery to reduce draw calls. Leave moving props independent.
function batchScenery(root=land){
 if(home()&&root===land)return
 let skip=new Set([...loot.map(q=>q.g),...pads.map(p=>p.m)])
 let batches=new Map()
 land.updateMatrixWorld(true)
 function visit(m){
 if(m===acUnit?.body||loungeLamps.includes(m)||mills.includes(m)||curtains.some(c=>c.water===m)||skip.has(m)||streams.some(a=>a.m===m))return
 if(m.isMesh&&!m.material.transparent&&!m.material.map){
 let id=m.geometry.uuid+m.material.type+m.material.color.getHexString()
 if(!batches.has(id))batches.set(id,[])
 batches.get(id).push(m)
 }
 m.children.forEach(visit)
 }
 visit(root)
 for(let arr of batches.values()){
 if(arr.length<4)continue
 let inst=new T.InstancedMesh(arr[0].geometry,arr[0].material,arr.length)
 arr.forEach((m,i)=>{inst.setMatrixAt(i,m.matrixWorld);m.removeFromParent()})
 land.add(inst)
 }
}
function resetPos(){
 standUp()
 clearRide();
 P.set(0,0,home()?2:S.world===1?20:9);yaw=vy=roll=boost=stuck=0;P.y=floorAt(P.x,P.z);pitch=.2;stopCar(0)
 hero.rotation.set(0,0,0)
}
modal.oncancel=e=>{e.preventDefault();closeMenu()}
const preview=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),lens=new T.PerspectiveCamera(36,2,.1,50),studio=new T.Scene()
light(studio);lens.position.z=6
const stage=preview.domElement;stage.id="stage"
let thumbs={}
function thumb(i){
 if(!thumbs[i]){
 if(exhibit)exhibit.visible=false
 preview.setSize(260,202,false);lens.aspect=180/140;lens.updateProjectionMatrix()
 let g=group(studio);model(g,i).position.y=truck(i)?-1.56:-1.1;g.rotation.set(.28,2.55,0)
 lens.position.z=truck(i)?9.6:vehicle(i)?8.6:5.7;preview.render(studio,lens);thumbs[i]=stage.toDataURL();dispose(g)
 if(exhibit)exhibit.visible=true
 }
 return thumbs[i]
}
const price=()=>S.mode=="Comfort"?0:S.Price
function hex(c){return "#"+c.toString(16).padStart(6,"0")}
let exhibit
function setup(){
 if(exhibit)dispose(exhibit)
 exhibit=group(studio);preview.setSize(800,400,false);lens.aspect=2;lens.updateProjectionMatrix();lens.position.z=6
 modal.querySelector("main").prepend(stage);stage.onclick=stage.onpointerdown=stage.onpointermove=stage.onwheel=null
}
function showItem(i,controls,title=""){
 menu(title+nameOf(i),controls);setup()
 let g=model(exhibit,i);g.position.y=truck(i)?-1.58:-1.12
 angleY=2.55;zoomView=1;orbitPreview()
 stage.onclick=()=>angleY+=.24
 anim=dt=>{
 lens.position.z=(truck(i)?8.7:7)/zoomView
 angleY+=dt*S.Motion*.003;exhibit.rotation.set(.21,angleY,0);rotor(g,dt)
 }
}
const missing=()=>items.map((_,i)=>i).filter(i=>!S.owned.includes(i))
function choose(i){if(S.coins>=price())award(i)}
const random=n=>Math.floor(Math.random()*n)
function award(i){
 if(!missing().includes(i)||S.coins<price())return
 S.coins-=price();S.owned.push(i);S.found[i]=worldsData[S.world].name;save();reveal(i)
}
function hatch(){
 menu("Tap the D20",row(B("Roll","stage.click()","primary"),B("Skip animation","rollEgg(true)")));setup()
 let d=die(exhibit,20,0x7254de);d.quaternion.copy(d.targets[0]);stage.onclick=()=>rollEgg(false)
}
function rollEgg(skip){
 let n=random(20)+1,list=missing(),pool=list.filter(i=>items[i][3]==rarity(n))
 if(!pool.length)pool=list
 let i=pool[random(pool.length)]
 if(i==null||S.coins<price())return
 S.coins-=price();S.owned.push(i);S.found[i]=worldsData[S.world].name;save()
 if(skip||!S.Motion)return reveal(i)
 menu("Rolling…",B("Skip","reveal("+i+")"));setup()
 let d=die(exhibit,20,0x7254de),t=0
 anim=dt=>{
 t+=dt;tumble(d,t,n)
 if(t>1)modal.querySelector("h2").textContent=n+" · "+tiers[rarity(n)]
 if(t>1.55){d.visible=false
 if(exhibit.children.length==1)for(let s of [-1,1]){let a=orb(exhibit,white,0,0,0,.93,1.25,.93,1);a.geometry=new T.SphereGeometry(1,24,14,0,2*pi,s<0?0:pi/2,pi/2)}
 exhibit.children[1].position.y=(t-1.55)*2;exhibit.children[2].position.y=-(t-1.55)*2}
 if(t>2.2)reveal(i)}
}
function tumble(d,t,n){
 let u=Math.min(1,t),a=(1-u)**2*S.Motion*.01
 d.quaternion.copy(d.targets[n-1]).premultiply(new T.Quaternion().setFromEuler(new T.Euler(a*9,a*6,a*3)))
 d.position.y=Math.abs(Math.sin(u*3*pi))*a*.86
}
function play(n=20,c="#3284dc"){
 menu("Free dice · tap to roll",'<div class=row><select aria-label="Die shape" id=sides>'+[4,6,8,10,12,20].map(v=>'<option '+(v==n?"selected":"")+' value='+v+'>D'+v+'</option>').join("")+'</select><select id=count>'+[1,2,3,4,5,6].map(v=>'<option value='+v+'>'+v+' dice</option>').join("")+'</select><input type=color id=dye value="'+c+'"><select id=finish><option>Solid</option><option>Stripe</option><option>Pearl</option></select>'+B("Roll","cast()")+B("Reset","cast(true)")+"</div>");cast(true)
}
function cast(reset=false){
 setup();stage.onclick=()=>cast()
 let num=+count.value,n=+sides.value,t=reset||!S.Motion?1:0,results=[]
 lens.position.z=6*Math.max(1,num/2.75)
 for(let j=0;j<num;j++){
 let d=die(exhibit,n,dye.value,finish.value);d.position.x=(j-(num-1)/2)*2.45
 results.push(reset?1:random(n)+1)
 }
 modal.querySelector("h2").textContent="Free dice"
 anim=dt=>{t+=dt;exhibit.children.forEach((d,j)=>tumble(d,t,results[j]))
 if(t>=1){if(!reset)modal.querySelector("h2").textContent=results.join(" + ")+" = "+results.reduce((a,b)=>a+b);anim=null}}
}
let drag=false,spin=0,pat=0
onkeydown=e=>{
 if(e.code=="Escape"&&!modal.open){e.preventDefault();pauseGame();return}
 if(modal.open)return
 if(e.target.tagName=="BUTTON"&&e.code=="Space"){e.preventDefault();e.target.blur()}
 audioStart();keys[e.code]=true
 if(sitting&&["KeyW","KeyA","KeyS","KeyD","Space"].includes(e.code))standUp()
 if(e.code=="Space"){e.preventDefault();if(!vy&&!loopRide)vy=modes[S.mode].jump}
 if(e.repeat)return
 if(e.code=="KeyT"&&home())remoteAC()
 if(e.code=="KeyM")openRadio()
 if(e.code=="KeyG")garage()
 if(e.code=="KeyH"&&!home())hints()
 if(e.code=="KeyC"){yaw=motor.heading;motor.look=0;pitch=.2}
 if(e.code=="KeyE")station()
 if(e.code=="KeyR")resetPos()
 if(e.code=="KeyF"&&!loopRide&&S.ride>=0&&!roll)roll=.01
}
onkeyup=e=>keys[e.code]=false
const surface=renderer.domElement
surface.oncontextmenu=e=>e.preventDefault()
surface.onpointerdown=e=>{
 if(e.button!==0&&e.button!==2)return
 e.preventDefault()
 acTouch=e.button===0&&home()?{x:e.clientX,y:e.clientY}:null
 drag=true;motor.look=2
 surface.setPointerCapture(e.pointerId)
}
surface.addEventListener('pointerup',clickAC)
surface.onpointerup=surface.onpointercancel=surface.onlostpointercapture=()=>drag=false
onpointermove=e=>{if(drag&&(e.buttons&3)&&!modal.open){motor.look=2;yaw-=e.movementX*(S.Camera+10)*.00009;pitch=T.MathUtils.clamp(pitch+e.movementY*.004,.08,1.15)}}
onblur=()=>{if(!modal.open)pauseGame();save()}
onpagehide=save
function rotor(g,dt){let f=g.getObjectByName("rotor");if(f)f.rotation.z+=S.fan*dt*S.Motion*.02}
const flight=new V()
function rampLocal(b,p){
 let x=p.x-b.x,z=p.z-b.z
 return {side:Math.abs(x*b.dz-z*b.dx),u:.5-(x*b.dx+z*b.dz)/b.length}
}
// Sweep back to the edge of the egg stand, retaining tangential motion.
function eggCollision(old){
 const {x,y,z}=egg.position
 const radius=(S.world===0?1.8:2)+(S.ride<0?.61:truck(S.ride)?2.04:1.72)
 const top=y+(S.world===0?3.16:3.71)
 let d=dist(x,z)
 if(d>=radius)return
 if(P.y>=top-.05)return d<1.25?top:0
 let dx=P.x-x,dz=P.z-z
 if(d<.001){dx=old.x-x;dz=old.z-z;d=Math.hypot(dx,dz)}
 if(!d){dx=0;dz=1;d=1}
 P.x=x+radius*dx/d;P.z=z+radius*dz/d
}
function step(dt){
 if(sitting&&home()){sofaView(dt);return}
 if(S.world===1){
 hillsMotion(dt)
 if(loopRide){rideLoop(dt);return}
 }
 if(!vy||S.world||S.ride<0)flight.set(0,0,0)
 let m=modes[S.mode],x=(+!!keys.KeyD)-!!keys.KeyA,z=(+!!keys.KeyS)-!!keys.KeyW
 yaw+=((+!!keys.ArrowLeft)-!!keys.ArrowRight)*dt*(.4+S.Camera*.024)
 let move=new V(x,0,z).normalize().applyAxisAngle(new V(0,1,0),yaw),old=P.clone(),ground=0
 boost=Math.max(0,boost-dt)
 if(home())updateRoom(dt)
 if(skyJump){
 skyJump.t+=dt;let u=T.MathUtils.smoothstep(skyJump.t,0,1.54)
 P.x=skyJump.x+(45-skyJump.x)*u;P.z=skyJump.z+(43-skyJump.z)*u
 }else if(S.ride>=0)driveStep(dt,x,z)
 else P.addScaledVector(move,dt*(4+S.Speed*.1)*(boost?(S.Motion?1.8:1.24):1))
 let limit=home()?8:S.world===0?56:80
 P.x=T.MathUtils.clamp(P.x,-limit,limit);P.z=T.MathUtils.clamp(P.z,home()?(S.Door?-7:-2):-limit,home()?19.12:limit)
 if(home())loungeBounds()
 else ground=eggCollision(old)||0
 let onRamp=null
 for(let b of blocks){
 if(b.curve){
 let {side,u}=rampLocal(b,P)
 if(side>b.width/2||u<0)continue
 let prev=rampLocal(b,old)
 if(u>1){
 if(!vy&&prev.u<=1&&prev.u>.85&&prev.side<=b.width/2&&items[S.ride]?.[1]=="truck"){
 let speed=(u-prev.u)*b.length/dt
 if(speed>1){
 flight.copy(P).sub(old).multiplyScalar(1/dt)
 P.y=b.bottom+b.h
 vy=Math.min(16,speed*2*b.h/b.length*truckTypes[S.ride][3])
 }}
 continue
 }
 let top=b.bottom+b.h*u*u
 if(P.y<top-1.35){P.copy(old);continue}
 if(top>=ground){ground=top;onRamp=b}
 continue
 }
 if(Math.abs(P.x-b.x)>b.width/2||Math.abs(P.z-b.z)>b.length/2)continue
 if(b.base&&P.y+1.3<b.base)continue
 let h=b.ramp?b.h*(.5-(P.z-b.z)/b.length)**(b.curve?2:1):b.h
 if(P.y<h-(b.curve?.82:.54)){P.copy(old);continue}
 ground=Math.max(ground,h)
 }
  ground=Math.max(ground,floorAt(P.x,P.z))
 if(S.world===1){
 let deckDist=dist(skyDeck.x,skyDeck.z)
 if(P.y>=7.95&&vy<=0&&deckDist<8)ground=8.16
 tryLoop(old)
 if(loopRide){rideLoop(dt);return}
 }
 if(home()&&dist(0,1)<3.3)ground=liftDeck.position.y
 if(!vy&&P.y-ground<.32)P.y=ground
 vy-=23*dt;P.y+=vy*dt
 if(P.y<=ground){skyJump=null;if(vy<-4)motor.rate=Math.max(-4,vy*.22);P.y=ground;vy=0;flight.set(0,0,0)}
 stuck=S.ride>=0&&z&&old.distanceTo(P)<.001?stuck+dt:0
 if(stuck>1.4&&!home()&&dist(egg.position.x,egg.position.z)>4.3)resetPos()
 if(roll){roll+=dt;hero.rotation.z=S.Motion?roll*2*pi:0;if(roll>=1){roll=hero.rotation.z=0}}
  hero.position.copy(P)
 if(!S.world){
 for(let a of streams){a.t=(a.t+dt*S.Motion*.005)%1;a.m.position.y=a.y+a.h*(1-a.t*a.t)}
 }
 if(S.ride>=0)suspension(dt,old,onRamp,ground)
 else if(x||z)hero.rotation.y=Math.atan2(-move.x,-move.z)
 if(buddy){buddy.position.copy(P);buddy.position.x+=2;buddy.rotation.y=hero.rotation.y;buddy.position.y+=pat>0?Math.abs(Math.sin(pat*6))*.55:0;pat-=dt}
 activities()
 for(let p of pads)if(dist(p.x,p.z)<(p.type=="speed"?2.85:2.1)&&P.y<(p.y||0)+1.5){
 if(p.type=="switch"&&!p.on){lightSwitch(p);S.switches[switchKey(p)]=true;save();notify("Switch on  ·  "+pads.filter(v=>v.on).length+" / "+pads.filter(v=>v.type=="switch").length)}
 if(p.type=="speed")boost=1.6
 if(p.type=="spring"&&!vy&&!p.held){vy=23;p.held=true
 if(p.x===45&&p.z===53){skyJump={x:P.x,z:P.z,t:0};motor.speed=0;boost=0}}
 }
 for(let p of pads)if(p.held&&dist(p.x,p.z)>2.15)p.held=false
 active=pads.every(p=>p.type!="switch"||p.on)
 for(let q of loot){
 let r=dist(q.x,q.z)
 if(q.t>0)q.t=Math.max(r<m.reach+1?.1:0,q.t-dt)
 q.g.visible=q.t<=0&&(!q.lock||active)
 if(!q.g.visible)continue
 q.g.rotation.y+=dt*S.Motion*.012
 if(r<m.reach&&Math.abs(P.y-q.y)<2){
 if(q.lock&&!S.world)stamp("vault")
 q.t=S.Respawn;q.g.visible=false;S.coins+=S.Reward*S.Progress*(q.gem?3:1);save();tone("Pickup",q.gem?660:440)}
 }
 let msg=guidance()
 if(!msg&&S.ShowTips&&S.world===1&&dist(0,20)<10)msg="Hold W for the first loop   ·   Cyan boost   ·   Pink spring"
 if(!msg&&S.ShowTips&&S.world===1&&dist(45,42)<8&&P.y>=8)msg="Sky garden   ·   Walk or drive off any edge to return"
 if(!msg&&S.ShowTips)msg=home()?(P.z>9?"Room  ·  Sit on the sofa or switch the lights":"Room  ·  Visit the living room"):dist(egg.position.x,egg.position.z)<(S.ride<0?3.4:4.8)?"E · Open an egg":S.ride>=0?"W / S  Drive & brake     ·     A / D  Steer     ·     C  Center     ·     F  Flip":"WASD  Move     ·     Space  Jump     ·     Drag  Look"
 if(tip.textContent!=msg)tip.textContent=msg

 frameCamera()
 if(S.world===1)hillsCamera(dt)
}
build();save()
if(!saveOK)notify("Saving unavailable. Existing save left untouched.")
let last=performance.now()
function frame(now){
 let dt=T.MathUtils.clamp((now-last)/1000,0,.05);last=now
 updateHum(dt);driveAudio(dt)
 if(!modal.open){step(dt);renderer.render(scene,camera)}
 else if(airRemoteActive())renderAir(dt)
 else if(stage.isConnected){anim?.(dt);preview.render(studio,lens)}
 requestAnimationFrame(frame)
}
frame(last)
