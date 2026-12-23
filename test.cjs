const {chromium}=require('playwright');
(async()=>{
let b=await chromium.launch({channel:"msedge",args:["--enable-unsafe-swiftshader"]})
try{
let p=await b.newPage();p.on("console",m=>{if(m.type()=="log")console.log(m.text())});let errors=[];p.on("pageerror",e=>errors.push(e.message))
await p.goto(require("url").pathToFileURL(process.cwd()+"/index.html").href)
await p.waitForTimeout(500)
console.log(await p.evaluate(()=>[bank.innerText,tip.innerText]))
console.log(await p.evaluate(()=>loot.filter(q=>q.z==5).map(({g,t,lock})=>[g.visible,t,lock,g.children.length,g.rotation.y])));if(!await p.evaluate(()=>loot.some(q=>q.g.visible)))throw Error("Invisible coins");await p.screenshot({path:"valley.png"})
await p.evaluate(()=>{S.ride=0;actor();refresh();step(0);renderer.render(scene,camera)});await p.screenshot({path:"truck.png"});await p.evaluate(()=>{S.ride=-1;actor()})
for(let button of ["right","left"]){
 await p.mouse.move(500,300)
 let start=await p.evaluate(()=>yaw)
 await p.mouse.down({button});await p.mouse.move(580,320);await p.mouse.up({button})
 let end=await p.evaluate(()=>yaw)
 await p.mouse.move(500,300)
 if(start===end||end!==await p.evaluate(()=>yaw))throw Error(button+" drag")
}
await p.evaluate(()=>{yaw=0;pitch=.2})
console.log(await p.evaluate(()=>{
function check(v,m){if(!v)throw Error(m)}
check(limits.map((_,i)=>Array.from({length:20},(_,j)=>rarity(j+1)).filter(a=>a==i).length).join()=="10,5,3,1,1","tiers")
let before=S.coins;P.set(8,0,8);step(.02);check(S.coins==before,"miss");resetPos();keys.KeyW=true;for(let i=0;i<32;i++)step(.03);keys={};check(S.coins>=10,"pickup "+S.coins)
let coin=loot.find(q=>q.t>0)
check(coin.t>33,"coin delay")
P.set(48,hill(48,-34),-34);step(.03);check(P.x===48,"outer road")
for(let i=0;i<600;i++)step(.05)
check(!coin.g.visible,"early respawn")
for(let i=0;i<110;i++)step(.05)
check(coin.g.visible,"coin returns")
resetPos()
station();choose(0);equip(0,true);closeMenu();roll=.01;for(let i=0;i<40;i++)step(.03);check(!roll,"flip")
for(let [x,z] of [[18,-12],[-31,1]]){
 P.set(x,hill(x,z+6),z+6);vy=0;keys.KeyW=true
 stopCar();for(let j=0;j<37;j++)step(.03)
 check(P.z<z-5,"tunnel "+x)
}
for(let x of [-20,-19,-18]){
 P.set(x,hill(x,10),10);vy=0;keys.KeyW=true
 stopCar();for(let j=0;j<35;j++)step(.03)
 check(P.y>5.5&&P.z<-2.8,"west ramp "+P.toArray())
}
P.set(7,hill(7,0),0);vy=0
stopCar();for(let j=0;j<39;j++)step(.03)
check(P.y>=4.5&&P.z<-13,"ramp "+P.toArray());keys={}
let ramps=blocks.filter(b=>b.curve)
console.log("ramps",ramps.length,"coins",loot.filter(q=>!q.gem).length)
for(let b of ramps){
 flight.set(0,0,0);yaw=Math.atan2(b.dx,b.dz);stopCar();keys={KeyW:true};vy=0
 P.set(b.x+b.dx*(b.length/2+1),0,b.z+b.dz*(b.length/2+1));P.y=hill(P.x,P.z)
 for(let j=0;j<60&&!flight.lengthSq();j++)step(.025)
 check(vy>4&&flight.lengthSq(),"takeoff "+b.x+" "+b.z+" "+P.toArray())
 let start=P.clone();keys={}
 for(let j=0;j<10;j++)step(.025)
 check(P.y>start.y+.5&&P.distanceTo(start)>3,"airtime")
 for(let j=0;j<120;j++)step(.025)
 check(!vy,"landing")
}
yaw=0;stopCar()
let cash=S.coins;P.set(20,8,7);vy=-3;for(let i=0;i<50;i++)step(.03);check(Math.abs(P.y-hill(20,7))<.01&&S.coins>=cash,"jump")
check(S.stamps.includes("sky")&&S.stamps.includes("quartz"),"hoops and caves")
for(let [x,z] of [[26,19],[22,7],[-46,-37],[9,10],[7,-15]]){
 P.set(x,z==-15?4.6:hill(x,z),z);vy=0;step(.025)
 if(x===26)check(dirty,"mud")
}
check(!dirty&&S.stamps.length==5,"all discoveries "+S.stamps)
for(let k of Object.keys(modes)){
 changeMode(k);check(pads[0].on,"remember first switch")
}
changeMode("Comfort");hatch();rollEgg(false);anim(1.1);anim(.6);anim(.6)
for(let j=0;j<10;j++)rollEgg(true)
check(new Set(S.owned).size==12,"hatch")
book();play();cash=S.coins
for(let n of [4,6,8,10,12,20]){sides.value=n;count.value=3;cast();anim(1);check(exhibit.children[0].targets.length==n,"die "+n)}
check(cash==S.coins,"free")
travel(2);decorate();book(1);inspect(3);closeMenu();step(.03);S.coins=50;travel(1);step(.03);pauseGame();return S.owned.length
}))
await p.reload();console.log(await p.evaluate(()=>[S.world,S.coins,S.owned.length,S.slots]))
if(!await p.evaluate(()=>S.coins===20&&S.world===1&&S.owned.length===12&&S.slots[1]===3))throw Error("reload")
// Start a second, isolated browser context with only fields from the pre-Garage game.
await p.close()
p=await b.newPage();p.on("pageerror",e=>errors.push(e.message))
let legacy={coins:147,owned:[0,2,3,7,10,11,6,5],mode:"Adventure",world:2,open:[0,2,1],ride:10,pet:2,slots:[0,2,11,7],paint:"#ef646d",flowers:true,fan:3,Music:0,Pickup:11,Hatch:18,Motion:75,Camera:45,Speed:55,Reward:7,Price:12,Progress:2}
await p.addInitScript(old=>{if(!sessionStorage.getItem("seeded")){sessionStorage.setItem("seeded","yes");localStorage.setItem("CalmMe.Dante.v1",JSON.stringify(old))}},legacy)
await p.goto(require("url").pathToFileURL(process.cwd()+"/index.html").href)
if(!await p.evaluate(old=>Object.keys(old).every(k=>JSON.stringify(old[k])===JSON.stringify(S[k]))&&localStorage.getItem(key+".beforeGarage")===JSON.stringify(old),legacy))throw Error("save migration")
let click=name=>p.getByRole("button",{name,exact:true}).first().click({timeout:5000})
await p.screenshot({path:"home.png"})
await click("Room");await click("Living room")
await click("Walk")
await p.waitForTimeout(280)
await p.screenshot({path:"living.png"})
await click("Room");await click("Sit on sofa")
if(!await p.evaluate(()=>sitting&&sofaGuest.visible&&!hero.visible))throw Error("sit")
await p.waitForTimeout(300)
await p.screenshot({path:"sofa.png"})
await click("Dice");await click("Back to play");await click("Stand up")
await click("Drive")
await click("Room");await click("Back to lift")
if(!await p.evaluate(()=>!sitting&&hero.visible&&S.ride===10&&S.pet===2&&P.z===2))throw Error("return to lift")
await click("Room");await click("Lift off")
await click("Book");await click("Trucks");await p.getByRole("button",{name:/Lava King/}).click()
await click("☆ Favorite");await click("Customize")
await click("Paint #14baba");await p.locator(".editor select").first().selectOption("1.19")
await p.getByPlaceholder("Lava King").fill("Sea Glass")
await p.waitForTimeout(300);await p.screenshot({path:"garage.png"})
await click("Save & drive")
await click("Garage");await click("Look 2");await click("Paint #ff923f");await click("Save look")
await click("Garage");await click("Look 1 ✓");await click("Save & drive")
await p.reload()
if(!await p.evaluate(()=>S.favorites.includes(10)&&S.looks[10][1].body==="#ff923f"&&S.Lift&&S.coins===147&&S.styles[10].size==="1.19"&&S.styles[10].body==="#14baba"&&S.styles[10].name==="Sea Glass"))throw Error("customization save")
await click("Menu");await click("Worlds");await p.getByRole("button",{name:/Velocity/}).click()
await p.waitForTimeout(500);await p.screenshot({path:"hills.png"})
console.log(await p.evaluate(()=>{
 function check(value,label){if(!value)throw Error(label)}
 check(S.world===1&&hillLoops.length===3,"Velocity Hills")
 check(pads.filter(q=>q.type==="speed").length===9,"boost pads")
 check(pads.filter(q=>q.type==="spring").length===6,"spring pads")
 const drive=S.ride,motion=S.Motion
 let passed=0
 for(let rider of [drive,-1])for(let route of hillLoops)for(let end of [0,1]){
 S.ride=rider;actor();resetPos()
 let d=1-2*end,o=rail(route,end)
 P.set(o.x-13*d*route.dx,0,o.z-13*d*route.dz);P.y=floorAt(P.x,P.z)
 yaw=Math.atan2(-d*route.dx,-d*route.dz);stopCar()
 S.Motion=end?0:motion
 keys={KeyW:true}
 let inverted=false,boosted=false
 for(let k=0;k<600;k++){
 step(1/60)
 if(boost>0)boosted=true
 if(loopRide&&new V(0,1,0).applyQuaternion(hero.quaternion).y<-.97)inverted=true
 if(loopExit)break
 }
 check(boosted&&inverted&&loopExit&&P.distanceTo(rail(route,1-end))<.4,"loop "+route.name+" "+end+" "+rider)
 passed++
 }
 S.Motion=motion;S.ride=drive;actor();keys={}
 for(let pad of pads.filter(p=>p.type==="spring")){
 resetPos();P.set(pad.x,pad.y,pad.z);let max=0
 for(let i=0;i<175;i++){step(1/60);max=Math.max(max,P.y-pad.y)}
 check(max>10&&!vy,"spring "+pad.x)
 if(pad.x===45)check(P.y===8.16,"sky landing")
 }
 for(let c of curtains){
 resetPos();P.set(c.x,0,c.z-3);step(.016)
 check(!c.water.visible,"waterfall entrance")
 }
 resetPos();P.set(-58,0,10);step(.016)
 check(S.hillFinds.length===4,"unlocks "+S.hillFinds)
 // Hold W from the normal spawn, no manual alignment.
 resetPos();keys={KeyW:true}
 for(let i=0;i<260;i++){step(.02);if(loopRide&&loopRide.u>=pi*loopRide.p.r)break}
 check(loopRide?.p===hillLoops[0],"starter route")
 keys={};toast.hidden=true;renderer.render(scene,camera)
 window.frame=()=>{}
 return passed+" complete loop traversals, 6 springs and 4 discoveries passed"
}))
await p.screenshot({path:"loop.png"})
await p.reload()
if(!await p.evaluate(()=>S.hillFinds.length===4&&S.owned.length===8&&S.stamps.length===0))throw Error("hills save")
await p.evaluate(()=>{
 for(let i of [0,1])for(let ride of [-1,0]){
 S.ride=ride;travel(i)
 let {x,y,z}=egg.position
 P.set(x,y,z+7);keys={KeyW:true}
 for(let j=0;j<110;j++)step(.025)
 if(P.z-z<(ride<0?2.4:3.8)||!tip.textContent.includes("egg"))throw Error("egg collision "+i+" "+ride)
 }
 travel(2)
})
await click("Room");await click("Living room");await p.waitForTimeout(250)
let [px,py]=await p.evaluate(()=>{let v=acUnit.body.position.clone().project(camera);return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]})
await p.mouse.click(px,py)
await click("Turn on");await click("High");await click("Cooler")
await p.waitForFunction(()=>hum.currentTime>0&&hum.volume>.1&&acUnit.opening>.95)
await p.screenshot({path:"air-conditioner.png"})
await click("Back to play");await click("Room");await click("Sit on sofa");await click("Air Conditioner")
await click("Swing on");await click("Low");await click("Turn off")
await p.waitForFunction(()=>hum.paused&&!acUnit.wind.visible)
await p.reload()
if(!await p.evaluate(()=>S.acTemp===21&&!S.acPower&&!S.acSwing&&S.acSpeed===0))throw Error("AC settings")
console.log("Egg collisions, A/C click, playback, shutdown and settings passed")
await p.evaluate(()=>{travel(0);equip(0,true)})
await p.keyboard.down("w")
await p.waitForFunction(()=>!engineSound.paused&&engineSound.currentTime>0&&engineSound.volume>.05&&engineSound.playbackRate>1,null,{timeout:10000})
await p.keyboard.up("w")
await click("Walk")
await p.waitForFunction(()=>engineSound.paused)
await click("Menu");await click("Radio")
// Use the two bundled field recordings as playback fixtures.
await p.locator('#musicFiles').setInputFiles(['engine.mp3','aircon.mp3'])
await p.waitForFunction(()=>radio.currentTime>.05&&!radio.paused)
for(let next of [1,0]){
 await p.evaluate(()=>radio.currentTime=radio.duration-.15)
 await p.waitForFunction(i=>radioIndex===i&&radio.currentTime>.05&&!radio.paused,next,{timeout:6000})
}
await click("Pause music")
await p.waitForFunction(()=>radio.paused)
await p.reload()
await p.waitForFunction(()=>radioFiles.length===2)
await p.keyboard.press("m")
await click("Play music");await click("Next track")
await p.waitForFunction(()=>radioIndex===1&&!radio.paused&&radio.currentTime>.05)
await click("Remove");await click("Remove")
await p.waitForFunction(()=>!radioFiles.length&&radio.paused)
console.log("Driving sound, playlist rotation, pause, persistence and removal passed")
if(errors.length)throw Error(errors.join(" / "))
console.log("Save upgrade, customization, favorites and displays passed")
}finally{await b.close()}
})()
