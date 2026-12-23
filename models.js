const T=THREE,V=T.Vector3,pi=Math.PI,ink=0x20324b,white=0xfffaf0,gold=0xffc524
function group(p,x=0,y=0,z=0){let g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),round=new T.CylinderGeometry(1,1,1,16),cone=new T.ConeGeometry(1,1,7)
function mesh(p,geo,c,x,y,z,a=1,b=a,d=a){
 let m=new T.Mesh(geo,c.isMaterial?c:new T.MeshStandardMaterial({color:c,flatShading:false}))
 p.add(m);m.position.set(x,y,z);m.scale.set(a,b,d);return m
}
function box(p,...args){return rounded(p,...args)}
function orb(p,...args){return mesh(p,ball,...args)}
function shadow(p,r){return orb(p,new T.MeshBasicMaterial({color:ink,transparent:true,opacity:.16}),0,.025,0,r,.02,r*.75)}
function model(p,i,style=S.styles[i]||{}){
 let g=group(p),[,k,c]=items[i]||["","kid",0x2879df]
 if(["car","van","truck"].includes(k))c=style.body||c
 if(+k){die(g,+k,c).position.y=1}
 else if(k=="truck")return pickupTruck(g,c,style)
 else if(["car","van"].includes(k)){
 let h=k=="truck"?.68:.37,y=h*1.65
 box(g,ink,0,y-.28,0,1.8,.45,3)
 box(g,c,0,y,0,2,.62,3.5)
 box(g,0x345f83,0,y+.55,.18,1.72,.65,k=="van"?2.8:1.6)
 box(g,c,0,y+.92,.18,1.85,.16,k=="van"?3:1.8)
 for(let s of [-1,1]){
 orb(g,white,s*.37,y+.62,-.64,.21,.23,.05);orb(g,ink,s*.37,y+.6,-.69,.11,.14,.04);box(g,ink,0,y,-1.76,.75,.14,.08); box(g,white,s*.72,y,-1.76,.42,.23,.06);box(g,0xff5634,s*.72,y,1.76,.42,.22,.06)
 for(let z of [-1,1]){
 for(let j=0;j<14;j++){
 let a=group(g,s,h,z*1.1);a.rotation.x=j*pi/7
 mesh(a,cube,0x354055,0,h,0,.62,.09,.14)
}
for(let j=0;j<6;j++)orb(g,ink,s*1.37,h+Math.cos(j*pi/3)*h*.43,z*1.1+Math.sin(j*pi/3)*h*.43,.038)
for(let [x,r,col] of [[1,h,ink],[1.31,h*.55,white],[1.33,h*.32,c]])mesh(g,round,col,x*s,h,z*1.1,r,x==1?.6:.05,r).rotation.z=pi/2
 }}
 }else if(k=="fan"){
 box(g,c,0,1,0,2.6,1.9,1)
 mesh(g,round,ink,-.35,1,-.53,.8,.1,.8).rotation.x=pi/2
 let f=group(g,-.35,1,-.63);f.name="rotor"
 for(let j=0;j<3;j++){let a=group(f);a.rotation.z=j*2*pi/3;orb(a,white,0,.37,0,.18,.36,.06)}
 for(let j=0;j<5;j++)box(g,ink,.8,.6+j*.2,-.51,.44,.07,.05)
 }else{
 let kid=k=="kid"
 for(let s of [-1,1]){
 box(g,ink,s*.24,.32,0,.36,.62,.48)
 box(g,c,s*.57,1,0,.29,.76,.48)
 if(!kid)mesh(g,cone,c,s*.43,2.4,0,.24,.55,.24)
 if(k=="dragon")orb(g,0xbf74ff,s*.79,1,.32,.38,.63,.15)
 }
 box(g,c,0,1,0,.9,.9,.66);box(g,kid?0xffbe88:c,0,1.88,0,1.27,1.04,1.1)
 for(let s of [-1,1])orb(g,ink,s*.27,1.91,-.56,.075,.13,.05)
 for(let s of [-1,1]){orb(g,white,s*.27+.02,1.96,-.61,.028);orb(g,0xfa847e,s*.42,1.72,-.56,.1,.05,.025)}box(g,ink,0,1.65,-.56,.22,.05,.04)
 if(kid){box(g,gold,0,2.36,0,1.38,.32,1.22);box(g,gold,0,2.26,-.65,1.38,.1,.65);box(g,0xff633d,0,1,.41,.74,.81,.36)}
 }
 return g
}
// A pentagonal antiprism's dual gives ten kite faces.
function die(p,n,c,finish="Solid"){
 let g=group(p),geo,faces=[]
 if(n==10){
 let ring=Array.from({length:10},(_,j)=>new V(Math.cos(j*pi/5),j%2?-.1056:.1056,Math.sin(j*pi/5)))
 let pts=[]
 for(let j=0;j<10;j++){
 let a=new V(0,j%2?1:-1,0),b=ring[(j+9)%10],d=ring[j],e=ring[(j+1)%10]
 for(let v of [a,b,d,a,d,e])pts.push(...v.toArray())
 faces.push(a.clone().add(b).add(d).add(e).multiplyScalar(.25))
 }
 geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(pts,3));geo.computeVertexNormals()
 }else{
 geo=n==6?new T.BoxGeometry(1.38,1.38,1.38).toNonIndexed():new ({4:T.TetrahedronGeometry,8:T.OctahedronGeometry,12:T.DodecahedronGeometry,20:T.IcosahedronGeometry}[n])(1.12)
 let pos=geo.attributes.position
 for(let j=0;j<pos.count;j+=3){
 let a=new V().fromBufferAttribute(pos,j),b=new V().fromBufferAttribute(pos,j+1),d=new V().fromBufferAttribute(pos,j+2)
 let normal=b.sub(a).cross(d.sub(a)).normalize(),v=normal.multiplyScalar(normal.dot(a))
 if(!faces.some(f=>f.distanceTo(v)<.01))faces.push(v)
 }}
 let mat=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:finish=="Pearl"?.17:.8,metalness:finish=="Pearl"?.33:0,flatShading:true})
 if(finish=="Stripe"){let t=document.createElement("canvas");t.width=t.height=64;let x=t.getContext("2d");x.fillStyle="white";x.fillRect(0,0,64,64);x.fillStyle="#aaa";for(let i=0;i<64;i+=16)x.fillRect(0,i,64,6);mat.map=new T.CanvasTexture(t)
 if(!geo.attributes.uv){let uv=[];for(let i=0;i<60;i++)uv.push(0,0,1,0,.5,1);geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2))}}
 mesh(g,geo,mat,0,0,0)
 g.add(new T.LineSegments(new T.EdgesGeometry(geo,5),new T.LineBasicMaterial({color:white})))
 g.targets=faces.map((v,j)=>{
 let t=document.createElement("canvas");t.width=t.height=128;let x=t.getContext("2d");x.textAlign="center";x.font="bold 78px Arial";x.lineWidth=9;x.strokeStyle="#153258";x.strokeText(j+1,64,91);x.fillStyle="white";x.fillText(j+1,64,91)
 let r=n==20||n==10?.62:.93
 let m=mesh(g,new T.PlaneGeometry(r,r),new T.MeshBasicMaterial({map:new T.CanvasTexture(t),transparent:true,depthWrite:false}),...v.clone().multiplyScalar(1.015).toArray())
 m.quaternion.setFromUnitVectors(new V(0,0,1),v.clone().normalize());return m.quaternion.clone().invert()
 })
 return g
}
// Rounded cuboids with a constant bevel radius even on long parts
const shapes=new Map()
function rounded(p,c,x,y,z,w,h=w,d=w){
 let key=[w,h,d].join(),geo=shapes.get(key)
 if(!geo){
 geo=new T.BoxGeometry(1,1,1,7,7,7)
 let a=geo.attributes.position,b=geo.attributes.normal,r=Math.min(.17,w*.24,h*.24,d*.24)
 for(let i=0;i<a.count;i++){
 let v=new V().fromBufferAttribute(a,i),u=v.clone().multiplyScalar(2)
 let core=new V(...[w,h,d].map((size,k)=>Math.sign(u.getComponent(k))*(size/2-r)))
 let norm=new V(...u.toArray().map(q=>Math.sign(q)*Math.max(0,(Math.abs(q)*7-1)/6))).normalize()
 core.addScaledVector(norm,r);a.setXYZ(i,...core.toArray());b.setXYZ(i,...norm.toArray())
 }
 shapes.set(key,geo)}
 let m=mesh(p,geo,c,x,y,z);m.material.flatShading=false;return m
}

function pickupTruck(root,c,style){
 const g=group(root),size=Number(style.size||1),accent=style.rims||gold
 g.name="chassis"
 g.position.y=(size-1)*.84+Number(style.lift||0)
 root.userData.rest=g.position.y
 const lights=style.lights||"Honey"
 const steel=0xadc4d2,rubber=0x202337
 box(g,ink,0,1.05,0,1.55,.42,3.2)
 box(g,c,0,1.56,0,2.15,.76,3.84)
 box(g,0x213859,0,2.14,-.2,1.94,.96,1.95)
 box(g,c,0,2.64,-.2,2.07,.22,2.09)
 box(g,ink,0,1.94,1.32,1.83,.08,1.08)
 for(let j=-3;j<=3;j++)box(g,0x41516b,j*.23,2,1.31,.1,.05,1)
 box(g,c,0,2,1.84,2.04,.17,.16)
 box(g,ink,0,1.55,-1.93,1.14,.49,.12)
 for(let j=-2;j<=2;j++)box(g,steel,j*.2,1.55,-2,.07,.36,.06)
 if(lights!="Off")for(let j=-1;j<=1;j++){
 mesh(g,round,ink,j*.48,2.92,-.68,.23,.25,.23).rotation.x=pi/2
 orb(g,lights=="Lagoon"?0x34ffb3:lights=="Ice"?0x7bf4ff:lights=="Aurora"?[0xfa85e9,0x83fcff,0xa9fa69][j+1]:0xffe75c,j*.48,2.92,-.82,.18,.18,.06)
 }
 for(let s of [-1,1]){
  box(g,steel,0,1.17,s*1.97,2.23,.23,.27)
 if(style.pipes!="Clean")for(let [r,z,col] of [[.14,1.77,steel],[.099,2.07,ink]])mesh(g,round,col,s*.69,.94,z,r,r==.14?.59:.04,r).rotation.x=pi/2
 box(g,ink,s*.77,1.19,1.97,.19,.29,.33)
 box(g,0xffb022,s*.83,1.49,2.01,.21,.06,.05)
 box(g,c,s*.96,2.19,.68,.18,.89,.24)
 box(g,c,s*.96,2.19,-1.08,.18,.89,.18)
 box(g,c,s*.99,1.96,1.29,.18,.23,1.1)
 box(g,ink,s*1.13,2.22,-.9,.33,.24,.18)
 box(g,0xfff3ad,s*.81,1.59,-1.94,.4,.29,.12)
 box(g,0x930e29,s*.83,1.62,1.94,.35,.46,.14)
 box(g,0xff6245,s*.83,1.67,2.01,.24,.25,.05)
 if(style.pattern!="Plain"){
 for(let j=0;j<(style.pattern=="Sunburst"?4:1);j++)
 box(g,accent,s*1.082,1.66,0,.04,.13,1.96).rotation.x=-.21+j*.14
 for(let z of [-1.48,1.94])box(g,accent,s*.4,z<0?1.946:1.61,z,.21,z<0?.025:.56,z<0?.78:.025)
 }
 if(style.pattern=="Comet")for(let j=0;j<3;j++)box(g,j%2?0x35e6ff:white,s*1.11,1.48+j*.145,0,.04,.09,1.85-j*.35).rotation.x=.17
 if(style.pattern=="Checkers")for(let j=0;j<8;j++)for(let k=0;k<2;k++)
 mesh(g,cube,(k+j)%2?ink:white,s*1.09,1.55+k*.2,j*.2-.7,.04,.2,.2)
 if(style.pattern=="Bubbles")for(let j=0;j<7;j++)orb(g,0xcafcff,s*1.095,1.62+.13*Math.sin(j*4),j*.27-.81,.035,.13,.13)
 if(style.pipes=="Stacks"){
 mesh(g,round,steel,s*.82,2.3,1.2,.12,1.34,.12)
 mesh(g,round,ink,s*.82,2.98,1.2,.09,.02,.09)
 }
 for(let t of [-1,1]){
 mesh(g,round,steel,0,.83,t*1.24,.15,2.45,.15).rotation.z=pi/2
 for(let j=0;j<5;j++)mesh(g,round,gold,s*.8,.94+j*.091,t*.79,.13,.05,.13)
 let wheel=group(root,s*(1.23+(size-1)*.5),.84*size,t*1.24);wheel.name="wheel";wheel.scale.setScalar(size);wheel.rotation.order="YXZ";wheel.userData.rest=.84*size
 for(let [x,r,col,width] of [[0,.77,rubber,.82],[.405,.59,0x111829,.09],[.46,.49,accent,.07],[.5,.36,0xb75a17,.05],[.545,.21,steel,.09]])
 mesh(wheel,round,col,s*x,0,0,r,width,r).rotation.z=pi/2
 for(let j=0;j<8;j++)orb(wheel,steel,s*.54,.29*Math.sin(j*pi/4),.29*Math.cos(j*pi/4),.045)
 for(let j=0;j<16;j++){
 let a=group(wheel);a.rotation.x=j*pi/8
 for(let k of [-1,1])mesh(a,cube,0x30334a,k*.21,.78,0,.46,.13,.163).rotation.y=k*.4
 }
 }}
 if(style.flag=="Summit"||style.flag=="Bloom"){
 mesh(g,round,steel,.84,2.65,1.53,.045,2,.045)
 for(let j=0;j<8;j++)mesh(g,cube,style.flag=="Bloom"?(j%2?white:0xff4697):(j%2?gold:0xff6a38),.84-j*.105,3.39,1.53,.115,.54-j*.055,.07)
 }
 box(g,ink,0,1.55,1.95,.72,.31,.1)
 for(let s of [-1,0,1])orb(g,white,s*.19,1.55,2.01,.055)
 return root
}

