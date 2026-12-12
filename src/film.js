import {trails,sample} from './views.js'
import {id,campusInfo,query} from './campuses.js'
import {icon} from './icons.js'

const $=id=>document.getElementById(id)
const seconds=10
const photos={handan:[0,0,0],jiangwan:[0,1,2],fenglin:[2,0,1],zhangjiang:[2,1,0]}
export function film({camera,sky,world,hour,season,invalidate,finish}){
 if(query.get('tour')!=='1'||query.has('shot'))return null
 const trail=trails[id],duration=seconds*trail.length
 const panel=$('film')
 $('experience').classList.add('watching')
 panel.hidden=false
 panel.innerHTML=`
 <div id="cut"></div>
 <div class="filmTop"><a href="?start=${id}">←　校区首页</a><button id="leaveFilm">自由探索 ↗</button></div>
 <div class="filmBottom">
  <div class="filmCaption">
   <div><span>${campusInfo.name}校区　/　精选漫游</span><h2 id="landmark" aria-live="polite"></h2></div>
   <button id="shootHere">${icon('camera')} 去拍照</button>
  </div>
  <div class="chapters">
   <button id="playback"></button>
   ${trail.map(([name],i)=>`<button class="chapter"><span>0${i+1}　</span>${name}</button>`).join('')}
  </div>
 </div>`
 const play=$('playback'),tabs=[...panel.querySelectorAll('.chapter')]
 const fades=!matchMedia("(prefers-reduced-motion: reduce)").matches
 let skipFadeUntil=0,playing=true,elapsed=0,last=null,index=-1,pose
 function status(){
  const label=playing?'暂停':elapsed===duration?'重播':'继续'
  play.innerHTML=icon(playing?'pause':'play')
  play.title=label;play.setAttribute('aria-label',label)
 }
 function seek(i){
  elapsed=Math.max(0,Math.min(trail.length-1,i))*seconds
  skipFadeUntil=elapsed+.36
  last=null;status();invalidate()
 }
 function toggle(){
  playing=!playing
  if(playing&&elapsed===duration)seek(0)
  skipFadeUntil=elapsed+.36
  last=null;status();invalidate()
 }
 function leave(shoot){
  $('experience').classList.remove('watching')
  panel.hidden=true
  document.removeEventListener('visibilitychange',onVisibility)
  history.replaceState(null,'','?campus='+id)
  finish(pose,shoot?photos[id][index]:null)
 }
 function onVisibility(){last=null}
 document.addEventListener('visibilitychange',onVisibility)
 play.onclick=toggle
 tabs.forEach((b,i)=>b.onclick=()=>seek(i))
 $('leaveFilm').onclick=()=>leave(false)
 $('shootHere').onclick=()=>leave(true)
 status()
 return {
  key(e){
   if(e.key==='Escape')leave(false)
   else if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(index+(e.key==='ArrowLeft'?-1:1))
  },
  get playing(){return playing},
  frame(now){
   if(playing&&last!==null)elapsed=Math.min(duration,elapsed+(now-last)/1000)
   // Fade only across automatic cuts. A paused or manually chosen frame stays clear.
   const next=elapsed%seconds
   const blend=last!==null&&playing&&fades&&elapsed>skipFadeUntil&&elapsed>1&&elapsed<duration-1
   $('cut').style.opacity=blend?Math.max(0,1-Math.min(next,seconds-next)/.34):0
   last=now
   if(elapsed>=duration){playing=false;status()}
   const i=Math.min(Math.floor(elapsed/seconds),trail.length-1),t=elapsed/seconds-i
   if(index!==i){
    index=i;hour(trail[i][1]);season(campusInfo.shots[photos[id][i]][5]??1)
    $('landmark').textContent=id==='handan'?'光华楼':trail[i][0]
    tabs.forEach((b,j)=>{
     b.setAttribute('aria-current',String(j===i))
     b.style.setProperty('--progress',j<i?'100%':'0%')
    })
   }
   tabs[i].style.setProperty('--progress',100*t+'%')
   pose=sample(trail[i],t)
   const [x,y,z,u,v,w,fov]=pose
   camera.position.set(x,y,z);camera.lookAt(u,v,w)
   camera.near=.2
   camera.fov=Math.min(91,fov*Math.max(1,Math.min(1.55,1.15/camera.aspect)))
   camera.updateProjectionMatrix()
   sky.position.copy(camera.position)
   if(world.water)world.water.visible=true
  }
 }
}
