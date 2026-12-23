const worldsData=[
 {name:"Monster Truck Valley",price:0,ground:0x92cd54,road:0xdf9857,style:"rock"},
 {name:"Velocity Hills",price:30,ground:0x89d863,road:0xffdf87,style:"grass"},
 {name:"My Hideaway",price:0,ground:0x94ded4,road:0xffffff,style:"home"}
]
const modes={Comfort:{reach:4,jump:13},Discovery:{reach:2,jump:10},Adventure:{reach:1.6,jump:9}}
const tiers=["Common","Uncommon","Rare","Epic","Legendary"],limits=[10,15,18,19,20]
const rarity=n=>limits.findIndex(v=>n<=v)
const items=[ // name, model, color, tier
 ["Big Berry","truck",0xf04462,0],["Sunny","car",0xffbb20,0],["Mochi","cat",0xffa978,0],["Mint","fan",0x54dfcc,0],
 ["Blue Bolt","truck",0x338aff,1],["Pebble","6",0xfd7544,1],["Scout","van",0x95cf53,1],
 ["Comet","car",0xce70fd,2],["Sprout","dragon",0x57dda0,2],["Glacier","8",0x43c7ff,3],
 ["Lava King","truck",0xff7521,3],["Stardust","20",0xffce26,4]]
const defaults={coins:0,owned:[],mode:"Discovery",world:0,open:[0,2],ride:-1,pet:-1,slots:[-1,-1,-1,-1],paint:"#ff8066",flowers:true,fan:1,
 Music:0,Pickup:20,Hatch:20,Motion:80,Camera:50,Speed:50,Reward:5,Price:10,Progress:1}

const respawnSeconds=35
const garageDefaults={
 Engine:28,radioOn:true,
 acPower:false,acTemp:22,acSpeed:0,acSwing:true,acVolume:30,
 hillFinds:[],styles:{},looks:{},lookIndex:{},favorites:[],stamps:[],switches:{},found:{},lastCar:-1,
 Follow:true,Distance:10,Guide:"Arrow",ShowTips:true,Drift:true,Door:true,Lift:false,Lamps:true,
 Respawn:35,Braking:55,CameraTilt:true
}
const truckTypes={
 0:["All-rounder",1,1,1],
 4:["Quick starter",1.35,1.09,1],
 10:["High jumper",1,1,1.2]
}
const discoveries=[
 ["sky","Sky rider","Launch a truck through a gold hoop","Sunburst stripes"],
 ["quartz","Crystal trail","Drive or walk into a purple crystal cave","Amethyst rims"],
 ["wash","Bubble bay","Go through the blue truck wash","Bubble paint"],
 ["peak","Summit flag","Visit the red flag in the northwest hills","Summit pennant"],
 ["vault","Hidden platform","Collect the gem above the wooden ramp","Aurora lights"]
]




