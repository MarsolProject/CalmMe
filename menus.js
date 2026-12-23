// Shared illustrated controls and navigation
const paths={
 Radio:"M9 17V5L21 2V15M9 17a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0M21 15a3.5 3.5 0 1 1-7 0a3.5 3.5 0 0 1 7 0M9 9L21 6",
 Air:"M2 3H22V13H2ZM5 10H19M7 16Q3 19 7 21M12 16Q8 19 12 21M17 16Q13 19 17 21",
 Exit:"M11 3H4V21H11M9 12H22M16 6L22 12L16 18",
 Home:"M3 11 12 3 21 11 M5 10V21H10V14H14V21H19V10",
 Menu:"M4 6H20M4 12H20M4 18H20",
 Garage:"M2 21V7L12 2 22 7V21M6 21V10H18V21M7 14H17M7 18H17",
 Drive:"M2 16V9H5L8 5H14L17 10H21V16H19M14 16H10M8 10H17M7 14a3 3 0 1 0 .01 0M17 14a3 3 0 1 0 .01 0",
 Walk:"M13 3a1.5 1.5 0 1 0 .01 0M5 12L9 8H13L16 12H20M12 8L10 14L16 17V22M10 14L8 20H4",
 Book:"M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20M6 9H8M16 9H18",
 Hatch:"M4 14C4 9 8 2 12 2S20 9 20 14A8 8 0 0 1 4 14ZM4 13L8 10 12 14 16 10 20 13",
 Dice:"M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3ZM7 7h.5M12 12h.5M17 17h.5M17 7h.5M7 17h.5",
 Worlds:"M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M2 12H22M12 2Q3 12 12 22Q21 12 12 2",
 Hint:"M8 17C8 14 5 14 5 9A7 7 0 0 1 19 9C19 14 16 14 16 17ZM10 21H14",
 Discoveries:"M12 2 15 9 22 9 17 14 19 21 12 17 5 21 7 14 2 9 9 9Z",
 Settings:"M3 6H7M11 6H21M3 12H13M17 12H21M3 18H7M11 18H21M7 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M13 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
 Return:"M4 4V10H10M4 10a8 8 0 1 1 2 8",
 Pause:"M7 4V20M17 4V20",
 Coin:"M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0M12 7 16 12 12 17 8 12Z"
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
const B=(label,fn,cls="")=>'<button class="'+cls+'" onclick="'+fn+'">'+label+'</button>'
const tool=(label,fn,k=label,cls="")=>B(icon(k)+"<span>"+label+"</span>",fn,cls)
const row=(...args)=>'<div class="row">'+args.join("")+'</div>'
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;")
const nameOf=i=>esc(S.styles[i]?.name||items[i][0])
const vehicle=i=>["truck","car","van"].includes(items[i]?.[1])
const truck=i=>items[i]?.[1]=="truck"
const all=()=>items.map((_,i)=>i)
let noteTimer
function notify(msg){
 toast.textContent=msg;toast.hidden=false
 clearTimeout(noteTimer);noteTimer=setTimeout(()=>toast.hidden=true,3500)
}
function leaveButton(source="home"){
 return tool("Leave Garage","exitMaps('"+source+"')","Exit","leave")
}
function exitMaps(source){
 const shop=source==="shop"
 const back=shop?"renderShop()":source==="room"?"decorate()":"closeMenu()"
 let choices=worldsData.map((world,i)=>{
 if(i===2)return ""
 let open=S.open.includes(i),need=world.price-S.coins
 let text=open?"Go! →":need>0?"Need "+need+" more coins":"Unlock for "+world.price+" coins"
 let photo=i===0?"truck.png":"hills.png"
 let go=open?"goOutside("+i+","+shop+")":"exitUnlock("+i+",'"+source+"')"
 return B('<div class="mapPhoto"><img src="'+photo+'" alt=""></div><strong>'+world.name+'</strong><span>'+text+'</span>',go,"destination"+(open?"":" locked"))
 }).join("")
 menu("Where do you want to go?",'<div class="destinations">'+choices+'</div><p id="travelNote" role="status">'+(shop?"Pick a map to save your look and drive there.":"Pick a picture to go there!")+"</p>",back)
}
function exitUnlock(i,source){
 let cost=worldsData[i].price
 if(S.coins<cost){
 document.getElementById("travelNote").textContent="Find "+(cost-S.coins)+" more coins in Monster Truck Valley."
 return
 }
 menu("Unlock "+worldsData[i].name+"?","<p>You have "+S.coins+" coins. This map stays open forever.</p>"+row(B("Go back","exitMaps('"+source+"')"),B("Spend "+cost+" coins & go","goOutside("+i+","+(source==="shop")+")","primary")),"exitMaps('"+source+"')")
}
function goOutside(i,shop){
 if(shop){storeLook();S.ride=S.lastCar=editing}
 travel(i)
}
const airButton=()=>tool("Air Conditioner","remoteAC()","Air","acButton")
function refresh(){
 shortcuts.innerHTML=(home()?leaveButton():tool("Home","travel(2)"))+tool("Menu","mainMenu()")
 if(home()&&sitting){bar.innerHTML=tool("Stand up","standUp()","Walk")+airButton()+tool("Dice","play()")+tool("Room","decorate()","Settings");return}
 bar.innerHTML=tool(S.ride<0?"Drive":"Walk","drive()")+tool("Garage","garage()")+tool("Book","book()")+tool("Hatch","station()")+tool("Dice","play()")+(home()?airButton()+tool("Room","decorate()","Settings"):tool(hint?"Hide hint":"Hint",hint?"hint=false;refresh()":"hints()","Hint",hint?"active":""))
}
function closeMenu(){modal.close();startHum();anim=null;keys={};drag=false}
function menu(title,html,back=""){
 keys={};anim=null;drag=false
 modal.innerHTML='<header><h2 id="heading">'+title+'</h2>'+row(back?B("‹ Back",back):"",B("Back to play","closeMenu()"))+'</header><main>'+html+'</main>'
 if(!modal.open)modal.showModal()
 else modal.querySelector("button").focus({preventScroll:true})
}
function mainMenu(){
 menu("Dante’s Dice Worlds",'<div class="tiles">'+[
 ["Worlds","worlds()"],["Garage","garage()"],["Collection","book()","Book"],
 ["Discoveries","journal()"],["Settings","settings()"],["Return to start","resetPos();closeMenu()","Return"],
 ["Radio","openRadio()"],["Free dice","play()","Dice"],["Pause","pauseGame()"]].map(([l,f,k])=>tool(l,f,k||l,"tile")).join("")+'</div><p>'+S.mode+' mode · '+S.coins+' coins · '+S.owned.length+' of '+items.length+' collected</p>')
}
function pauseGame(){save();menu("Taking a break","<p>"+(saveOK?"Your collection is saved here.":"Saving unavailable. Keep this game open.")+"</p>"+row(B("Menu","mainMenu()"),B("Settings","settings()")))}
function worlds(){
 menu("Choose a world · "+S.coins+" coins",worldsData.map((w,i)=>{
 let owned=S.open.includes(i),diff=w.price-S.coins
 let info=["Ramp jumps, crystal caves and the truck wash","Vertical loops, waterfalls and sky springs","Workshop, lift and collection displays"][i]
 return B(icon(["Drive","Worlds","Garage"][i])+"<div>"+w.name+"<small>"+info+"</small></div>"+(owned?(i==S.world?"Here":"Visit"):diff>0?"Need "+diff+" more coins":"Unlock · "+w.price+" coins"),diff>0&&!owned?"worldHelp("+i+")":"travel("+i+")","route"+(i===S.world?" active":""))
 }).join("")+'<p id="worldNote">Unlocked worlds stay open forever.</p>',"mainMenu()")
}
function worldHelp(i){worldNote.textContent="Collect "+(worldsData[i].price-S.coins)+" more coins. Look for gold pickups or purple gems."}
function settings(family=false){
 let fields=family?{Reward:["Coin value",1,20],Price:["Egg price",0,30],Progress:["Multiplier",1,5],Respawn:["Respawn (sec)",10,120]}:{Engine:["Engine",0,100],Music:["Music",0,100],Pickup:["Pickup sound",0,100],Hatch:["Hatch sound",0,100],Motion:["Motion",0,100],Camera:["Look speed",0,100],Speed:["Travel speed",0,100],Distance:["Camera distance",6,15],Braking:["Braking",0,100]}
 let sliders=Object.entries(fields).map(([k,[label,min,max]])=>'<label>'+label+' <output>'+S[k]+'</output><input type="range" min="'+min+'" max="'+max+'" value="'+S[k]+'" oninput="S.'+k+'=+value;previousElementSibling.value=value;save()"></label>').join("")
 let toggles=["Follow","Drift","ShowTips"].map((k,i)=>B(["Follow camera","Drifting","Control tips"][i]+(S[k]?" on":" off"),"S."+k+"=!S."+k+";save();settings()",S[k]?"active":""))
 menu(family?"Family settings":"Settings",family?row(...Object.keys(modes).map(k=>B(k,"changeMode('"+k+"')",S.mode==k?"active":"")))+
 "<p>Comfort gives free eggs. Discovery adds exploration. Adventure adds a second switch. A starter truck is always free to borrow.</p><div class=settings>"+sliders+"</div><p>Each coin gives "+S.Reward*S.Progress+" credits. Gems give triple. Changes apply immediately.</p>":
 '<div class=settings>'+sliders+'</div>'+row(...toggles,B("Reduced motion","S.Motion=0;save();settings()",!S.Motion?"active":""))+
 row(B("Family settings · "+S.mode,"settings(true)","primary"),B("Controls","controls()"),B("Radio","openRadio()")),family?"settings()":"mainMenu()")
}
function controls(){
 menu("Controls","<p>Walk with WASD. Space jumps. Drag with either mouse button to look around.</p><p>Drive with W, brake or reverse with S. A and D steer. Hold Shift to slide, F to flip. C centers the camera.</p><p>M opens the radio. G opens the garage. E opens eggs. H shows hints. R returns to the start. Escape pauses or closes a menu.</p>","settings()")
}
function changeMode(k){
 if(k!=S.mode){
 let old=P.clone(),angle=yaw,heading=motor.heading
 S.mode=k;save();build();P.copy(old);yaw=angle;stopCar(heading)
 }
 settings(true)
}
function hints(){
 let list=[["coin","Gold pickups"],["gem","Gems"],["sky","Nearest ramp"],["egg","Egg station"],["vault","Switch puzzle"]]
 if(S.world===1)list.splice(2,1,["loop","Loop entrance"],["spring","Springs"],["garden","Sky garden"],["speed","Boosters"],["secret","Waterfall secret"],["grove","Hidden grove"])
 if(!S.world)list.push(["wash","Truck wash"],["quartz","Crystal caves"],["peak","Summit flag"])
 menu("What shall we find?",'<div class="tiles">'+list.map(([k,l])=>B(l,"guide('"+k+"')","tile")).join("")+"</div>"+row(...["Arrow","Dots"].map(k=>B(k,"S.Guide='"+k+"';save();hints()",S.Guide==k?"active":"")))+"<p>Dots point toward the destination. Choose your own route.</p>")
}
function guide(k){hint=k;refresh();closeMenu()}
function journal(){
 let hills='<h3>Velocity Hills · '+S.hillFinds.length+' / 4</h3>'+[["spiral","Loop rider","Complete a loop","Comet stripes","loop"],["falls","Waterfall tunnel","Look behind the water","Lagoon lights","secret"],["garden","Sky garden","Ride the hillside spring","Blossom rims","garden"],["orchard","Secret grove","Find the pink orchard","Bloom pennant","grove"]].map(([id,n,clue,award,k])=>{
 let done=S.hillFinds.includes(id)
 return B(icon(done?"Discoveries":"Hint")+"<div>"+n+"<small>"+clue+" · "+award+"</small></div>"+(done?"Garage":S.world===1?"Hint":S.open.includes(1)?"Visit Hills":"Worlds"),done?"garage()":S.open.includes(1)?"if(S.world!==1)travel(1);guide('"+k+"')":"worlds()","route"+(done?" active":""))
 }).join("")
 let valleyList="<h3>Monster Truck Valley · "+S.stamps.length+" / "+discoveries.length+"</h3>"+discoveries.map(([id,n,clue,award])=>{
 let done=S.stamps.includes(id)
 return B(icon(done?"Discoveries":"Hint")+"<div>"+n+"<small>"+clue+" · "+award+"</small></div>"+(done?"Use in garage":S.world?"Go to Valley":"Hint"),done?"garage()":"travelForHint('"+id+"')","route"+(done?" active":""))
 }).join("")
 menu("Discoveries",(S.world==1?hills+valleyList:valleyList+hills)+"<p>Free to repeat. Keep every reward.</p>","mainMenu()")
}
function travelForHint(id){if(S.world)travel(0);guide(id)}
function decorate(){
 menu("My Hideaway",row(B("Living room","visitLounge()","primary"),airButton(),sitting?B("Stand up","closeMenu();standUp()"):B("Sit on sofa","restOnSofa()"),B("Back to lift","closeMenu();resetPos()"))+row(...[["Door","Display doors"],["Lift","Lift"],["Lamps","Lights"],["flowers","Garden"]].map(([k,l])=>B(l+(S[k]?" on":" off"),"roomToggle('"+k+"')",S[k]?"active":"")))+
 "<h3>Choose a display stand</h3>"+row(...S.slots.map((i,j)=>B((j+1)+" · "+(i<0?"Empty":nameOf(i)),"book("+j+")")))+row(B("Spin stands","spin=3;closeMenu()"),B("Fan × "+S.fan,"S.fan=(S.fan+1)%4;save();decorate()"),buddy?B("Pet buddy","pat=2;closeMenu()"):"",'<label>Trim <input type=color value="'+S.paint+'" onchange="S.paint=value;redrawHome()"></label>')+row(B("Truck workshop","garage()","primary"),leaveButton("room"),B("Roll dice","play()")))
}
function roomToggle(k){
 S[k]=!S[k];save()
 if(k=="flowers")return redrawHome()
 if(k=="Lift"&&S.Lift){standUp();P.set(0,.06,1);yaw=vy=0;stopCar(0)}
 if(k=="Door"&&!S.Door&&P.z<-2)P.z=-1
 closeMenu()
}
function redrawHome(){save();build();decorate()}
function drive(){
 if(S.ride>=0){S.lastCar=S.ride;S.ride=-1;actor();refresh();save();return}
 let i=vehicle(S.lastCar)?S.lastCar:S.owned.find(vehicle)
 if(i==null)return garage(0)
 equip(i,true)
}
function equip(i,car){
 if(car){S.ride=i;S.lastCar=i}else S.pet=S.pet==i?-1:i
 save();actor();refresh();closeMenu()
}

let section="All"
function cards(fn,list){
 return '<div class="grid">'+list.map(i=>{
 let owned=S.owned.includes(i),locked=fn=="inspect"&&!owned
 return B('<img alt="" style="filter:'+(locked?"brightness(.22)":"none")+'" src="'+thumb(i)+'">'+nameOf(i)+'<small>'+(locked?"Find · ":"")+tiers[items[i][3]]+'</small>'+(S.favorites.includes(i)?"<i>★</i>":""),fn+"("+i+")","card")
 }).join("")+"</div>"
}
function book(slot=-1,tab="All"){
 action=slot;section=tab
 let cats={All:i=>true,Trucks:truck,Cars:i=>vehicle(i)&&!truck(i),Friends:i=>["cat","dragon"].includes(items[i][1]),Cooling:i=>items[i][1]=="fan",Dice:i=>!!+items[i][1],Favorites:i=>S.favorites.includes(i)}
 let list=(slot<0?all():S.owned).filter(cats[tab])
 menu(slot<0?"Collection book · "+S.owned.length+" / "+items.length:"Display stand "+(slot+1),
 slot<0?'<div class="tabs">'+Object.keys(cats).map(k=>B(k,"book(-1,'"+k+"')",k==tab?"active":"")).join("")+'</div>'+(list.length?cards("inspect",list):"<p>Choose an item and tap Favorite to keep it here.</p>")+row(B("Discoveries","journal()"),B("Hatch an egg","station()")):B("Clear stand","inspect(-1)")+cards("inspect",list),"")
}
function inspect(i){
 if(action>=0){S.slots[action]=i;S.Door=true;save();build();closeMenu();return}
 let owned=S.owned.includes(i),favorite=S.favorites.includes(i),k=items[i][1]
 let info=owned?(S.found[i]?"Found in "+S.found[i]:"In your collection"):price()>S.coins?"Collect "+(price()-S.coins)+" more coins to choose this item.":"Pick this item for "+price()+" coins or roll an egg."
 let buttons=owned?useButton(i)+(vehicle(i)?B("Customize","garage("+i+")"):"")+B(favorite?"★ Favorite":"☆ Favorite","favorite("+i+")",favorite?"active":"")+B("Display at Home","place("+i+")"):
 (S.coins>=price()?B("Choose · "+price()+" coins","choose("+i+")","primary"):home()?B("Explore","worlds()"):B("Find coins","guide('coin')"))+B("See eggs","station()")
 showItem(i,"<p>"+items[i][0]+" · "+tiers[items[i][3]]+" · "+info+"</p>"+row(buttons,B("Book","book(-1,'"+section+"')")))
}
function useButton(i){
 let k=items[i][1]
 if(vehicle(i))return B("Drive","equip("+i+",true)","primary")
 if(+k)return B("Roll","play("+k+",'"+hex(items[i][2])+"')","primary")
 if(k=="fan")return B("Fan × "+S.fan,"S.fan=(S.fan+1)%4;save();action=-1;inspect("+i+")","primary")
 return B(S.pet==i?"Rest":"Follow me","equip("+i+",false)","primary")
}
function place(i){
 menu("Display "+nameOf(i),row(...S.slots.map((v,j)=>B((j+1)+" · "+(v<0?"Empty":nameOf(v)),"S.slots["+j+"]="+i+";S.Door=true;travel(2)"))),"inspect("+i+")")
}
function favorite(i){
 S.favorites=S.favorites.includes(i)?S.favorites.filter(n=>n!=i):S.favorites.concat(i);save();inspect(i)
}
function station(){
 let list=missing()
 if(!list.length)return menu("All friends found!",row(B("Free dice","play()"),B("Collection","book()"),B("Discoveries","journal()")))
 let ready=S.coins>=price()
 menu("Eggs · "+S.coins+" coins",row(ready?B("Roll for "+price()+" coins","hatch()","primary"):B("Find "+(price()-S.coins)+" more coins",home()?"worlds()":"guide('coin')"))+
 "<p>Every egg is new. "+(ready?"Tap a picture to choose it for "+price()+" coins.":"Tap a picture to preview.")+"</p>"+
 "<small>1–10 Common · 11–15 Uncommon · 16–18 Rare · 19 Epic · 20 Legendary<br>Completed tiers give another missing friend.</small>"+cards(ready?"choose":"peek",list))
}
function peek(i){action=-1;inspect(i)}
function reveal(i){
 showItem(i,row(useButton(i),vehicle(i)?B("Customize","garage("+i+")"):"",B("More eggs","station()"),B("Book","book()")),"Welcome, ")
}
let draft,editing,angleY,zoomView
let draftSlot=0
function garage(i){
 let cars=Array.from(new Set([0,...S.owned.filter(vehicle)]))
 if(!cars.includes(i))i=cars.includes(S.ride)?S.ride:cars.includes(S.lastCar)?S.lastCar:cars[0]
 editing=i;draftSlot=S.lookIndex[i]||0;draft={...S.styles[i]};angleY=2.48;zoomView=1
 renderShop()
}
function changeLook(slot){
 draftSlot=slot
 draft={...(S.looks[editing]?.[slot]||S.styles[editing])}
 renderShop()
}
function renderShop(){
 let i=editing,loan=!S.owned.includes(i)
 let cars=Array.from(new Set([0,...S.owned.filter(vehicle)]))
 let tabs='<div class="tabs">'+cars.map(k=>B(nameOf(k)+(S.owned.includes(k)?"":" · Loan"),"garage("+k+")",i==k?"active":"")).join("")+"</div>"
 let colors=["#f23b4d","#ff923f","#ffd456","#14baba","#247cf4","#8455ed","#f5faff","#28324a"]
 function paint(k,title,base){
 let val=draft[k]||hex(base)
 return "<b>"+title+'</b><div class="swatches">'+colors.map(c=>'<button aria-label="'+title+' '+c+'" class="'+(val==c?"chosen":"")+'" style="background:'+c+'" onclick="tune(\''+k+'\',\''+c+'\');renderShop()"></button>').join("")+'<input aria-label="Custom '+title+'" type=color value="'+val+'" oninput="tune(\''+k+'\',value)" onchange="renderShop()"></div>'
 }
 function select(k,title,opts){
 return "<label>"+title+'<select onchange="tune(\''+k+'\',value)">'+opts.map(([v,l])=>'<option value="'+v+'" '+(draft[k]==v?"selected":"")+'>'+(l||v)+'</option>').join("")+"</select></label>"
 }
 let finds=S.hillFinds,stamps=S.stamps,truckControls=paint("rims","Rims",gold)+
 (finds.includes("garden")?B("Blossom rims","tune('rims','#ff69aa');renderShop()"):"")+
 (stamps.includes("quartz")?B("Amethyst rims","tune('rims','#b472ff');renderShop()"):"")+
 select("size","Tires",[[1,"Trail"],[.87,"Compact"],[1.19,"Giant"]])+
 select("lift","Suspension",[[0,"Standard"],[.16,"Raised"],[.31,"High"]])+
 select("pattern","Design",[["Stripe"],["Plain"],["Checkers"],...(finds.includes("spiral")?[["Comet"]]:[]),...(stamps.includes("sky")?[["Sunburst"]]:[]),...(stamps.includes("wash")?[["Bubbles"]]:[])])+
 select("lights","Roof lights",[["Honey"],["Ice"],...(finds.includes("falls")?[["Lagoon"]]:[]),["Off"],...(stamps.includes("vault")?[["Aurora"]]:[])])+
 select("pipes","Exhaust",[["Twin"],["Stacks"],["Clean"]])+
 (stamps.includes("peak")||finds.includes("orchard")?select("flag","Pennant",[["None"],...(stamps.includes("peak")?[["Summit"]]:[]),...(finds.includes("orchard")?[["Bloom"]]:[])]):"")
 menu("Dante’s garage",tabs+'<div class="work"><div class="viewer"><h3>'+items[i][0]+' · '+(truckTypes[i]?.[0]||"Road car")+'</h3><div id="mount"></div>'+
 '<small>Drag to turn · Scroll to zoom</small>'+row(B("↶","angleY-=.6"),B("↷","angleY+=.6"),B("Factory look","draft={};renderShop()"))+
 '<div class="tabs presets">'+[0,1,2].map(n=>B("Look "+(n+1)+(S.looks[i]?.[n]?" ✓":""),"changeLook("+n+")",draftSlot==n?"active":"")).join("")+"</div>"+
 '</div><div class="editor"><label>Nickname<input maxlength="22" placeholder="'+items[i][0]+'" value="'+esc(draft.name||"")+'" oninput="draft.name=value.trim()"></label>'+paint("body","Paint",items[i][2])+(truck(i)?truckControls:"")+"</div></div>"+
 row(B(loan?"Borrow & drive":"Save & drive","commitStyle(true)","primary"),B("Save look","commitStyle(false)"),B("Discover parts","journal()"),home()?B("Room","decorate()"):B("Home workshop","travel(2)"))+
 "<small>"+(loan?"Free loan. Hatch Big Berry to add it to your book. ":"")+"Save before switching looks or vehicles.</small>")
 modal.querySelector("header .row").insertAdjacentHTML("afterbegin",leaveButton("shop"))
 setup();document.getElementById("mount").append(stage);studioView()
}
function tune(key,value){draft[key]=value;studioView()}
function studioView(){
 dispose(exhibit);exhibit=group(studio)
 let g=model(exhibit,editing,draft);g.position.y=truck(editing)?-1.6:-1.08
 mesh(exhibit,round,0x496682,0,g.position.y-.11,0,2.7,.17,2.7)
 mesh(exhibit,round,gold,0,g.position.y-.21,0,2.67,.08,2.67)
 preview.setSize(660,540,false);lens.aspect=660/540;lens.updateProjectionMatrix()
 anim=()=>{exhibit.rotation.set(.26,angleY,0);lens.position.z=9.7/zoomView}
 orbitPreview()
}
function orbitPreview(){
 stage.onpointerdown=e=>stage.setPointerCapture(e.pointerId)
 stage.onpointermove=e=>{if(e.buttons&1)angleY+=e.movementX*.015}
 stage.onwheel=e=>{e.preventDefault();zoomView=T.MathUtils.clamp(zoomView-e.deltaY*.001,.78,1.6)}
}
function storeLook(){
 S.looks[editing]??={};S.looks[editing][draftSlot]={...draft};S.lookIndex[editing]=draftSlot
 S.styles[editing]={...draft};delete thumbs[editing]
}
function commitStyle(driveNow){
 storeLook();save()
 if(home())build()
 if(driveNow)equip(editing,true)
 else{if(S.ride==editing)actor();closeMenu();notify("Saved · "+(draft.name||items[editing][0]))}
}

