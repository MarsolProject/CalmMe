// Living-room split unit. Keep the moving parts separate from the static scenery.
let acUnit,acTouch=null
const airCamera=new T.PerspectiveCamera(45,1,.1,70)
const hum=new Audio("aircon.mp3")
hum.loop=true;hum.preload="auto";hum.volume=0
const speeds=["Low","Medium","High"]
function airRemoteActive(){return modal.open&&!!modal.querySelector("#remote")}
function humAllowed(){
 return home()&&S.acPower&&S.acVolume&&!document.hidden&&(!modal.open||airRemoteActive())
}
function startHum(){
 if(humAllowed()&&hum.paused)hum.play().catch(()=>{})
}
addEventListener("pointerdown",startHum)
addEventListener("keydown",startHum)
function quietHum(){hum.volume=0;hum.pause()}
document.addEventListener("visibilitychange",()=>{if(document.hidden)quietHum();else startHum()})
addEventListener("pagehide",quietHum)
function updateHum(dt){
 let wanted=humAllowed()?S.acVolume*.01*[.37,.57,.8][S.acSpeed]:0
 hum.volume=ease(hum.volume,wanted,wanted?3.4:15,dt)
 hum.playbackRate=[.91,1,1.09][S.acSpeed]
 if(!wanted&&hum.volume<.001&&!hum.paused)quietHum()
}
function buildAC(parent){
 const body=group(parent,-11.26,5.52,15.6)
 body.rotation.y=pi/2
 let shell=box(body,0xfff7de,0,0,0,4.8,1.83,.93)
 box(body,0x263e57,0,-.46,.47,4.35,.65,.04)
 box(body,0xd7e7df,0,-.035,.466,4.49,.033,.024)
 for(let j=-4;j<=4;j++)box(body,0x547488,j*.44,-.46,.5,.05,.54,.04)
 const blades=[]
 for(let i=0;i<3;i++){
 let hinge=group(body,0,-.247-i*.215,.535)
 box(hinge,0x9ce1da,0,0,0,4.18,.055,.211)
 blades.push(hinge)
 }
 const canvas=document.createElement("canvas");canvas.width=512;canvas.height=160
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 box(body,0x162f47,.94,.39,.485,2.13,.58,.04)
 mesh(body,new T.PlaneGeometry(1.88,.54),new T.MeshBasicMaterial({map}),.94,.39,.51)
 const lamp=orb(body,new T.MeshBasicMaterial(),-1.89,.4,.47,.071)
 for(let i=0;i<3;i++)box(body,0x24989c,-1.44+i*.16,.38,.472,.079,.13+i*.086,.025)
 let wind=group(body,0,-.43,.64),paths=[]
 // Narrow ribbons with animated highlights bending along the vane angle.
 for(let i=-3;i<=3;i++){
 let geo=new T.BufferGeometry(),indices=[]
 for(let j=0;j<28;j++)indices.push(j*2,j*2+1,j*2+2,j*2+1,j*2+3,j*2+2)
 geo.setIndex(indices);geo.setAttribute("position",new T.BufferAttribute(new Float32Array(29*6),3))
 let m=mesh(wind,geo,new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false}),0,0,0)
 m.frustumCulled=false
 paths.push({i,m})
 }
 acUnit={body,shell,wind,blades,paths,lamp,map,clock:0,opening:S.acPower?1:0}
 airDisplay();updateAC(0);startHum()
}
function airDisplay(){
 let {map,lamp,paths}=acUnit
 let c=map.image.getContext("2d");c.clearRect(0,0,512,160)
 c.fillStyle=S.acPower?"#9dffed":"#cedae8";c.font="bold 124px Segoe UI";c.textBaseline="middle"
 c.fillText(S.acPower?S.acTemp+"°C":"OFF",14,72)
 if(S.acPower)for(let i=0;i<3;i++){
 c.fillStyle=i<=S.acSpeed?"#a5fff3":"#42617c";c.fillRect(350+i*50,100-i*29,32,32+i*29)
 }
 map.needsUpdate=true;lamp.material.color.setHex(S.acPower?0x24cf99:0x859299)
 for(let {m} of paths)m.material.color.setHex(S.acTemp<=20?0x76dcff:S.acTemp<=25?0xb5ffff:0xffefae)
}
function updateAC(dt){
 let a=acUnit,level=S.acSpeed
 if(S.acPower)a.clock+=dt*S.Motion*.012
 let open=S.acPower?1:0
 a.opening=S.Motion?ease(a.opening,open,6,dt):open
 let tilt=.49+(S.acSwing&&S.Motion?.31*Math.sin(a.clock*1.42):0)
 for(let blade of a.blades)blade.rotation.x=pi/2+(tilt-pi/2)*a.opening
 a.wind.visible=a.opening>.03
 if(!a.wind.visible)return
 for(let {m,i} of a.paths){
 let p=m.geometry.attributes.position
 let phase=(a.clock*(.43+.28*level)+(i+3)*.383)%1
 let length=(2.75+level*1.08)*a.opening*(1-.032*Math.abs(i))
 m.material.opacity=(S.Motion?.52*Math.sin(pi*phase):.43)*a.opening
 for(let j=0;j<=28;j++){
 let u=j/28,t=S.Motion?phase*.63+u*.37:u
 let z=t*length
 let width=.046*Math.pow(Math.sin(u*pi),.42)
 let x=i*(.51+t*.28)+.21*Math.sin(6*t+i)
 let y=-z*(.28+tilt*.83)-.32*t*t+.085*Math.sin(t*6+i)
 p.setXYZ(2*j,x-width,y-width*.44,z);p.setXYZ(2*j+1,x+width,y+width*.44,z)
 }
 p.needsUpdate=true
 }
}
function renderAir(dt){
 updateRoom(dt)
 const narrow=innerWidth<=720
 let width=narrow?innerWidth:innerWidth-modal.offsetWidth-innerWidth*.07
 let height=narrow?innerHeight-modal.offsetHeight-12:innerHeight
 let dist=Math.max(6.45,8.2*height/width)
 airCamera.setViewOffset(innerWidth,innerHeight,(innerWidth-width)/2,(innerHeight-height)/2,innerWidth,innerHeight)
 airCamera.fov=49;airCamera.updateProjectionMatrix()
 airCamera.position.set(-10.8+dist,3.15,13.25)
 airCamera.lookAt(-10.5,4.56,15.6)
 renderer.render(scene,airCamera)
}
function changeAC(k,value){
 S[k]=value;save();airDisplay();syncRemote();startHum()
}
function syncRemote(){
 let panel=modal.querySelector("#remote")
 let power=panel.querySelector("#acPower")
 power.textContent=S.acPower?"Turn off":"Turn on";power.classList.toggle("active",!S.acPower)
 panel.querySelector("output").textContent=S.acTemp+"°C"
 for(let b of panel.querySelectorAll("[data-fan]"))b.setAttribute("aria-pressed",Number(b.dataset.fan)===S.acSpeed)
 panel.querySelector("#acSwing").setAttribute("aria-pressed",S.acSwing)
 panel.querySelector("#acSwing").textContent=S.acSwing?"Swing on":"Swing off"
 panel.querySelector("#acSound").textContent=S.acVolume?"Sound "+S.acVolume+"%":"Muted"
 panel.querySelector("#acDown").disabled=S.acTemp<=16
 panel.querySelector("#acUp").disabled=S.acTemp>=30
}
function remoteAC(){
 if(!home())return
 menu("Air conditioner",'<div id="remote"><button id="acPower" onclick="changeAC(\'acPower\',!S.acPower)"></button><div class="temp"><button id="acDown" aria-label="Cooler" onclick="changeAC(\'acTemp\',S.acTemp-1)">−</button><output></output><button id="acUp" aria-label="Warmer" onclick="changeAC(\'acTemp\',S.acTemp+1)">+</button></div><b>Fan speed</b><div class="fans">'+speeds.map((l,i)=>'<button data-fan="'+i+'" onclick="changeAC(\'acSpeed\','+i+')">'+l+'</button>').join("")+'</div><button id="acSwing" onclick="changeAC(\'acSwing\',!S.acSwing)"></button><label><span id="acSound"></span><input type="range" min="0" max="100" value="'+S.acVolume+'" oninput="changeAC(\'acVolume\',+value)"></label></div>')
 syncRemote();startHum()
}
function clickAC(e){
 let down=acTouch;acTouch=null
 if(!down||!home()||modal.open||Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)return
 let bounds=surface.getBoundingClientRect(),ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2((e.clientX-bounds.x)/bounds.width*2-1,1-2*(e.clientY-bounds.y)/bounds.height),camera)
 if(ray.intersectObject(acUnit.shell,false).length)remoteAC()
}
