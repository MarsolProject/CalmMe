// Engine playback uses an offline field recording. The radio only reads files
// explicitly picked by the player. Audio blobs stay outside the progress save.
const engineSound=new Audio("engine.mp3"),radio=new Audio()
engineSound.loop=true
engineSound.preservesPitch=false
engineSound.volume=radio.volume=0
let audioReady=false,radioFiles=[],radioIndex=0,radioURL="",radioNotice="",radioFailures=0
let pendingPlay=new Set()
function playMedia(media){
 if(!audioReady||!media.paused||pendingPlay.has(media)||media.error)return
 pendingPlay.add(media)
 media.play().catch(error=>{
 if(error.name==="NotAllowedError")audioReady=false
 }).finally(()=>pendingPlay.delete(media))
}
function hushAudio(){
 for(let media of [engineSound,radio]){media.pause();media.volume=0}
}
function enablePlayback(){audioReady=true}
addEventListener("pointerdown",enablePlayback)
addEventListener("keydown",enablePlayback)
addEventListener("blur",hushAudio)
addEventListener("pagehide",hushAudio)
document.addEventListener("visibilitychange",()=>{if(document.hidden)hushAudio()})

function driveAudio(dt){
 if(document.hidden||!document.hasFocus())return
 let inCar=S.ride>=0&&!sitting&&!modal.open
 let speed=loopRide?loopRide.speed:flight.lengthSq()?flight.length():Math.abs(motor.speed)
 let rev=Math.min(speed/21,1.28)
 let level=inCar?S.Engine*.01*(.17+.63*Math.min(1,rev))*(home()?.55:1):0
 engineSound.volume=ease(engineSound.volume,level,level?5:16,dt)
 let pitch=(truck(S.ride)?.83:1.04)+rev*.92
 engineSound.playbackRate=ease(engineSound.playbackRate,pitch,5,dt)
 if(level>0)playMedia(engineSound)
 else if(engineSound.volume<.001)engineSound.pause()

 let listening=!modal.open||modal.querySelector("#radioPanel")||modal.querySelector(".settings")
 let wanted=listening&&S.radioOn&&radioURL?S.Music*.006:0
 let remaining=radio.duration-radio.currentTime
 let fade=Number.isFinite(remaining)?Math.min(1,remaining/1.3):1
 radio.volume=ease(radio.volume,wanted*fade,wanted?2.5:14,dt)
 if(wanted)playMedia(radio)
 else if(radio.volume<.001)radio.pause()
}

function radioStore(action){
 return new Promise((resolve,reject)=>{
 let open=indexedDB.open("DanteLocalRadio",1)
 open.onupgradeneeded=()=>open.result.createObjectStore("playlist")
 open.onerror=()=>reject(open.error)
 open.onsuccess=()=>{
 let db=open.result,tx=db.transaction("playlist",action==="read"?"readonly":"readwrite")
 let store=tx.objectStore("playlist")
 let request=action==="read"?store.get("songs"):store.put(radioFiles,"songs")
 tx.oncomplete=()=>{db.close();resolve(request.result)}
 tx.onabort=()=>{db.close();reject(tx.error)}
 }
 })
}
function changeTrack(index){
 radio.pause();radio.volume=0
 if(radioURL)URL.revokeObjectURL(radioURL)
 radioURL=""
 if(!radioFiles.length){radio.removeAttribute("src");radio.load();radioIndex=0}
 else{
 radioIndex=(index+radioFiles.length)%radioFiles.length
 radioURL=URL.createObjectURL(radioFiles[radioIndex])
 radio.src=radioURL
 }
 renderPlaylist()
}
radio.onended=()=>{radioFailures=0;changeTrack(radioIndex+1)}
radio.onerror=()=>{
 if(!radioURL)return
 radioNotice="Could not play "+radioFiles[radioIndex].name+". Try an MP3 or WAV file."
 if(++radioFailures<radioFiles.length)changeTrack(radioIndex+1)
 else{S.radioOn=false;save();renderPlaylist()}
}
async function rememberPlaylist(){
 try{await radioStore("write");radioNotice=""}
 catch{radioNotice="This browser could not save the playlist. It will work for this session."}
 renderPlaylist()
}
let playlistTouched=false
radioStore("read").then(files=>{
 if(!playlistTouched&&files?.length){radioFiles=files;changeTrack(0)}
}).catch(()=>{radioNotice="Local playlist storage is unavailable.";renderPlaylist()})
async function addSongs(input){
 let files=Array.from(input.files)
 if(!files.length)return
 let first=radioFiles.length
 playlistTouched=true
 radioFiles.push(...files)
 input.value=""
 radioFailures=0;S.radioOn=true
 if(!S.Music)S.Music=20
 save();changeTrack(first);await rememberPlaylist()
}
function dropSong(i){
 playlistTouched=true;radioFailures=0
 radioFiles.splice(i,1)
 if(i===radioIndex)changeTrack(i)
 else if(i<radioIndex)radioIndex--
 renderPlaylist();rememberPlaylist()
}
function radioPlay(i){
 S.radioOn=true;radioFailures=0
 if(!S.Music)S.Music=20
 save();changeTrack(i)
}
function renderPlaylist(){
 let view=modal.querySelector("#tracks")
 if(!view)return
 let active=S.radioOn&&S.Music>0
 modal.querySelector("#radioVolume").value=S.Music
 modal.querySelector("#radioValue").textContent=S.Music+"%"
 view.innerHTML=radioFiles.length?row(B(active?"Pause music":"Play music","toggleRadio()","primary"),B("Next track","radioPlay(radioIndex+1)"))+
 radioFiles.map((file,i)=>'<div class="track">'+B((radioIndex===i?"♪ ":"")+esc(file.name),"radioPlay("+i+")",i===radioIndex?"active":"")+B("Remove","dropSong("+i+")")+"</div>").join(""):"<p>Choose your favorite tracks. They’ll play in order and start again after the last one.</p>"
 modal.querySelector("#radioNote").textContent=radioNotice
}
function toggleRadio(){
 if(!S.Music){S.Music=20;S.radioOn=true}
 else S.radioOn=!S.radioOn
 S.radioOn=!!S.radioOn;save();renderPlaylist()
}
function openRadio(){
 menu("Dante’s radio",'<div id="radioPanel">'+row(B("Add music","document.getElementById(\'musicFiles\').click()","primary"),'<input hidden type="file" accept="audio/*" multiple id="musicFiles" onchange="addSongs(this)">','<label>Music <input id="radioVolume" type="range" min="0" max="100" oninput="S.Music=+value;S.radioOn=!!S.Music;save();renderPlaylist()"> <output id="radioValue"></output></label>')+
 '<div id="tracks"></div><p role="status" id="radioNote"></p><small>Selected files stay in this browser for offline play. Removing a track leaves the original file on your computer.</small></div>',"mainMenu()")
 renderPlaylist()
}

