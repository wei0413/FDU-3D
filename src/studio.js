import {campusInfo,campuses,id,shots,shotView,sources,query,allShots} from './campuses.js'
import {icon} from './icons.js'
import * as T from 'three'

const $=id=>document.getElementById(id)
const key='fdu3d-postcards-v1'
const stamp=(id,i)=>id+'-'+i
let stamps=new Set()
try{stamps=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
let delay
function notify(message){
 clearTimeout(delay);$('toast').textContent=message;$('toast').hidden=false
 delay=setTimeout(()=>$('toast').hidden=true,2600)
}
function visit(k){
 const url=new URL(location.href);url.search='';url.hash=''
 url.searchParams.set('campus',k)
 return url
}
function menu(){
 $('campusList').replaceChildren()
 const intro=document.createElement('small')
 intro.textContent='切换校区　·　已收集 '+stamps.size+' / '+allShots.length+' 张明信片'
 $('campusList').append(intro)
 const shortcuts=document.createElement('div')
 shortcuts.className='quickLinks'
 shortcuts.innerHTML='<a href="?start='+id+'">'+icon('home')+' 校区首页</a><a href="?campus='+id+'&tour=1">'+icon('play')+' 精选漫游</a>'
 $('campusList').append(shortcuts)
 for(const [k,c] of Object.entries(campuses)){
  const a=document.createElement('a');a.href=visit(k)
  if(k===id)a.setAttribute('aria-current','page')
  const n=c.shots.filter((_,i)=>stamps.has(stamp(k,i))).length
  a.innerHTML='<strong>'+c.name+'校区</strong><span>'+c.address+'</span><small>'+n+'/'+c.shots.length+'</small>'
  $('campusList').append(a)
 }
}
export function studio({renderer,scene,season,start,stop,light,invalidate,current}){
 const name=campusInfo.name+'校区'
 document.title='复旦大学 · '+name+' | FDU-3D'
 $('campusName').textContent=name
 $('campus').onclick=()=>{
  const open=$('campusList').hidden
  menu();$('campusList').hidden=!open;$('campus').setAttribute('aria-expanded',open)
 }
 document.addEventListener('pointerdown',e=>{
  if(!e.target.closest('#campus,#campusList')){
   $('campusList').hidden=true;$('campus').setAttribute('aria-expanded','false')
  }
 })
 let index=-1,map=false,ratio=0,grid=false,rect,zoom=1
 const buttons=[],pins=[]
 function progress(){
  $('progressLabel').textContent='明信片　'+stamps.size+' / '+allShots.length
  buttons.forEach((b,i)=>{
   b.textContent='0'+(i+1)+(stamps.has(stamp(id,i))?' ✓':'')
   b.classList.toggle('active',i===index)
  })
 }
 function sync(){
  if(index<0)return
  const [title,tag,tip,cam,refs]=shots[index]
  progress()
  $('shotName').textContent=title
  $('tip').textContent=tip
  $('tagsLine').textContent=tag+'　·　建议 '+String(Math.floor(cam[6])).padStart(2,'0')+':'+String(60*(cam[6]%1)).padStart(2,'0')
  $('refs').replaceChildren()
  for(const code of refs){
   const [title,url]=sources[code],a=document.createElement('a')
   a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=title+' ↗';$('refs').append(a)
  }
  $('showMap').innerHTML=icon(map?'camera':'map')+(map?'回到取景':'看站位')
  $('guide').hidden=map
  $('sightline').toggleAttribute('hidden',!map)
  for(const k of ['save','grid','ratio'])$(k).disabled=map
  $('studio').querySelector('.actions').hidden=map
  $('studio').hidden=false;document.body.classList.add('studio')
  $('labels').hidden=false
  pins.forEach((el,i)=>{el.hidden=!map;el.classList.toggle('main',index===i)})
  invalidate()
 }
 let oldTags=false
 function preview(i,plan=false){
  if(index<0)oldTags=$('labels').hidden
  index=i;map=plan;zoom=1
  const pose=shotView(shots[i][3])
  start(pose,plan)
  if(!map){light(pose.time);season(shots[i][5])}
  sync()
 }
 function exit(){
  if(index<0)return
  index=-1;map=false;$('sightline').setAttribute('hidden','');document.body.classList.remove('studio');$('studio').hidden=$('guide').hidden=true
  pins.forEach(p=>p.hidden=true);$('labels').hidden=oldTags;stop()
 }
 shots.forEach(([title],i)=>{
  const button=document.createElement('button');button.onclick=()=>preview(i);button.title=title
  buttons.push(button);$('choices').append(button)
  const pin=document.createElement('button')
  pin.className='marker';pin.hidden=true;pin.innerHTML=icon('camera')+'0'+(i+1);pin.title=title;pin.onclick=()=>preview(i)
  pins.push(pin);$('labels').append(pin)
 })
 function viewport(){
  const panel=$('studio').getBoundingClientRect()
  const bottom=panel.width>innerWidth*.68
  const left=bottom?0:panel.right+14,top=bottom?73:0
  const w=Math.max(90,innerWidth-left),h=Math.max(90,(bottom?panel.top-8:innerHeight)-top)
  return {left,top,w,h}
 }
 function frame(camera){
  const {left,top,w,h}=viewport()
  if(map){
   // Fit positions and sightlines together in the unobscured area of the map.
   const coords=shots.flatMap(s=>[[s[3][0],s[3][1]],[s[3][2],s[3][4]]])
   const xs=coords.map(p=>p[0]),zs=coords.map(p=>p[1])
   const [x1,x2,z1,z2]=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]
   const scale=Math.max((x2-x1+130)/w,(z2-z1+160)/h)
   const x=(x2+x1)/2,z=(z2+z1)/2
   camera.position.set(x+(innerWidth/2-left-w/2)*scale,1400,z+(innerHeight/2-top-h/2)*scale)
   Object.assign(camera,{top:innerHeight*scale/2,bottom:-innerHeight*scale/2,left:-innerWidth*scale/2,right:innerWidth*scale/2})
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   $('sightline').replaceChildren()
   pins.forEach((el,i)=>{
    const [x,z,tx,,tz]=shots[i][3],p=new T.Vector3(x,0,z).project(camera)
    const cx=(p.x+1)*innerWidth/2,cy=(1-p.y)*innerHeight/2
    el.style.left=cx+'px';el.style.top=cy-16+'px'
    if(i===index){
     const dx=(tx-x)/scale,dz=(tz-z)/scale,angle=Math.atan2(dz,dx)*180/Math.PI
     const d=Math.hypot(dx,dz)
     $('sightline').innerHTML=`<g transform="translate(${cx} ${cy}) rotate(${angle})">
       <path d="M0 0 L${d} ${-d*.26} V${d*.26}Z" fill="#177bff44"/>
       <path d="M0 0 H${d}" stroke="#fff" stroke-width="5"/>
       <path d="M0 0 H${d}" stroke="#0c62cf" stroke-dasharray="6 4" stroke-width="3"/>
       <path transform="translate(${d} 0)" d="M8 0 L-9 -8 -6 0 -9 8Z" fill="#0c62cf" stroke="white" stroke-width="2"/></g>`
    }
   })
   return
  }
  const aspect=[w/h,3/4,16/9][ratio]
  const fw=Math.min(w,h*aspect),fh=fw/aspect
  rect={w:fw,h:fh,x:left+(w-fw)/2,y:top+(h-fh)/2}
  Object.assign($('guide').style,{left:rect.x+'px',top:rect.y+'px',width:fw+'px',height:fh+'px'})
  camera.fov=Math.min(106,shots[index][3][5]*zoom*Math.max(1,Math.min(1.85,1.14/aspect)))
  camera.setViewOffset(fw,fh,-rect.x,-rect.y,innerWidth,innerHeight)
 }
 function save(){
  const c=current().clone()
  c.clearViewOffset();c.aspect=rect.w/rect.h;c.updateProjectionMatrix()
  const width=Math.round(1800*Math.min(1,c.aspect)),height=Math.round(width/c.aspect)
  const out=document.createElement('canvas');out.width=width;out.height=height+Math.round(width*.125)
  const ctx=out.getContext('2d'),size=renderer.getSize(new T.Vector2()),pixel=renderer.getPixelRatio()
  try{
   renderer.setPixelRatio(1);renderer.setSize(width,height,false);renderer.render(scene,c)
   ctx.drawImage(renderer.domElement,0,0)
  }finally{
   renderer.setPixelRatio(pixel);renderer.setSize(size.x,size.y,false);invalidate()
  }
  ctx.fillStyle='#fffdf8';ctx.fillRect(0,height,width,out.height-height)
  ctx.translate(0,height);ctx.scale(width/1000,width/1000)
  ctx.fillStyle='#173960';ctx.font='bold 34px "Microsoft YaHei",sans-serif'
  ctx.fillText(shots[index][0],35,57)
  ctx.fillStyle='#64778e';ctx.font='20px "Microsoft YaHei",sans-serif'
  ctx.fillText('复旦大学　/　'+name+'　·　'+$('time').textContent+'　·　三维校园',36,96)
  ctx.textAlign='right';ctx.font='bold 28px Georgia';ctx.fillStyle='#1257af';ctx.fillText('FDU-3D   /   0'+(index+1),962,56)
  ctx.font='15px Arial';ctx.fillStyle='#64778e';ctx.fillText('© OpenStreetMap contributors · openstreetmap.org/copyright',962,96)
  const a=document.createElement('a')
  a.download='FDU-3D-'+name+'-'+shots[index][0]+'.jpg'
  a.href=out.toDataURL('image/jpeg',.95);a.click()
  stamps.add(stamp(id,index))
  try{localStorage.setItem(key,JSON.stringify([...stamps]))}catch{}
  progress();notify(stamps.size===allShots.length?'四校区明信片已集齐！':'已生成明信片 · '+stamps.size+' / '+allShots.length)
 }
 $('photo').onclick=()=>preview(0)
 $('photoExit').onclick=exit
 $('showMap').onclick=()=>preview(index,!map)
 $('resetShot').onclick=()=>preview(index)
 $('grid').onclick=()=>{grid=!grid;$('grid').classList.toggle('on',grid);$('guide').firstElementChild.classList.toggle('grid',grid)}
 $('ratio').onclick=()=>{ratio=(ratio+1)%3;$('ratio').textContent=['原幅','3:4','16:9'][ratio];invalidate()}
 $('save').onclick=save
 $('copy').onclick=async()=>{
  const url=new URL('https://wei0413.github.io/FDU-3D/')
  url.searchParams.set('campus',id);url.searchParams.set('shot',index+1)
  try{await navigator.clipboard.writeText(url.href);notify('已复制推荐机位链接')}
  catch{notify('');const input=document.createElement('input');input.value=url.href;$('toast').append(input);input.select();clearTimeout(delay);delay=setTimeout(()=>$('toast').hidden=true,12000)}
 }
 new ResizeObserver(invalidate).observe($('studio'))
 const direct=Number(query.get('shot'))
 if(Number.isInteger(direct)&&direct>=1&&direct<=shots.length)preview(direct-1)
 return {frame,exit,preview,get active(){return index>=0},get map(){return map},zoom(f){zoom=T.MathUtils.clamp(zoom*f,.42,1.6);invalidate()}}
}
