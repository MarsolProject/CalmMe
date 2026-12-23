// Arcade steering in vehicle space. Walk controls remain camera-relative.
const motor={heading:0,speed:0,turn:0,slip:0,look:0,spring:0,rate:0}
const ease=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
function stopCar(angle=yaw){
 Object.assign(motor,{heading:angle,speed:0,turn:0,slip:0,look:0,spring:0,rate:0})
 flight.set(0,0,0)
}
function driveStep(dt,x,z){
 let a=motor,air=flight.lengthSq()>0,stats=truckTypes[S.ride]||["",1,1,1]
 let throttle=-z,drift=S.Drift&&(keys.ShiftLeft||keys.ShiftRight)
 let top=(4+S.Speed*.1)*1.65*stats[2]*(boost?(S.Motion?1.8:1.24):1)
 if(home())top=Math.min(7,top)
 if(!air){
 let target=throttle*top*(throttle<0?.65:1)
 let rate=!throttle?2.5+S.Braking*.08:a.speed*target<0?11:5.6*stats[1]
 a.speed=ease(a.speed,target,rate,dt)
 if(Math.abs(a.speed)<.04)a.speed=0
 a.turn=ease(a.turn,-x,12,dt)
 let steer=a.turn*(a.speed<-.1?-1:1)*(drift?2.7:2.05)
 a.heading+=steer*dt
 a.slip=ease(a.slip,drift?steer*.22:0,drift?4:8,dt)
 let angle=a.heading-a.slip
 P.x-=Math.sin(angle)*a.speed*dt;P.z-=Math.cos(angle)*a.speed*dt
 }else P.addScaledVector(flight,dt)
 a.look=Math.max(0,a.look-dt)
 if(S.Follow&&!drag&&!a.look&&!keys.ArrowLeft&&!keys.ArrowRight&&(x||z||air)){
 let d=a.heading-yaw
 yaw+=Math.atan2(Math.sin(d),Math.cos(d))*(1-Math.exp(-dt*6))
 }
}
function suspension(dt,old,ramp,ground){
 let a=motor,angle=a.heading,c=Math.cos(angle),s=Math.sin(angle),moving=flight.lengthSq()>0
 let delta=(x,z)=>(floorAt(P.x+x,P.z+z)-floorAt(P.x-x,P.z-z))*.5
 let slope=ramp?2*ramp.h*rampLocal(ramp,P).u/ramp.length:0
 let tilt=ramp?Math.atan(slope)*(c*ramp.dz+s*ramp.dx):-Math.atan(delta(s,c))
 let lean=ramp?0:Math.atan(delta(c,-s))
 let motion=S.Motion/100
 hero.rotation.order="YXZ";hero.rotation.y=angle
 hero.rotation.x=ease(hero.rotation.x,vy?(moving?Math.atan2(vy,flight.length())*.66*motion:0):tilt,14,dt)
 if(!roll)hero.rotation.z=ease(hero.rotation.z,(vy?0:lean)-a.turn*a.speed*.006*motion,11,dt)
 a.rate+=(-96*a.spring-13*a.rate)*dt
 a.spring=T.MathUtils.clamp(a.spring+a.rate*dt,-.24,.15)
 let body=hero.getObjectByName("chassis")
 if(!body)return
 body.position.y=hero.userData.rest+a.spring*motion
 let travel=Math.hypot(P.x-old.x,P.z-old.z)*Math.sign(a.speed)
 for(let w of hero.children)if(w.name=="wheel"){
 w.rotation.x-=travel/w.userData.rest
 if(w.position.z<0)w.rotation.y=a.turn*.48
 let {x,z}=w.position
 let y=floorAt(P.x+x*c+z*s,P.z+z*c-x*s)-ground
 let flex=vy||ramp?0:T.MathUtils.clamp(y+z*tilt-x*lean,-.14,.14)
 w.position.y=ease(w.position.y,w.userData.rest+flex,15,dt)
 }
}
function frameCamera(){
 let focus=P.clone()
 focus.y+=home()?2.25:S.world?(S.ride>=0?1.95:1.45):(S.ride>=0?2.73:2.24)
 let reach=home()?Math.min(9.8,S.Distance):S.Distance
 camera.position.copy(focus).addScaledVector(new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)),reach)
 if(home()){
 // Keep the entire line of sight inside the walls.
 let v=camera.position.clone().sub(focus),t=1
 for(let [k,lo,hi] of [["x",-11.4,11.4],["z",-8.9,22.1],["y",.5,7.9]]){
 if(v[k])t=Math.min(t,((v[k]>0?hi:lo)-focus[k])/v[k])
 }
 camera.position.copy(focus).addScaledVector(v,Math.max(.05,t))
 if(t<.43)camera.position.y=Math.max(5.8,camera.position.y)
 if(camera.position.z>18.5)camera.position.y=Math.max(camera.position.y,3.55)
 if(camera.position.z>14&&Math.abs(camera.position.x)>5.2)camera.position.x=T.MathUtils.clamp(camera.position.x,-5.1,5.1)
 }else{
 for(let b of blocks)if(b.base&&Math.abs(P.x-b.x)<5&&Math.abs(P.z-b.z)<10&&P.y<b.base-1){
 camera.position.y=Math.min(b.base-1.25,camera.position.y)
 if(!S.world&&Math.abs(P.z-b.z)<5)camera.position.x=T.MathUtils.clamp(camera.position.x,b.x-2,b.x+2)
 }
 camera.position.y=Math.max(camera.position.y,floorAt(camera.position.x,camera.position.z)+1.6)
 }
 camera.lookAt(focus)
}



