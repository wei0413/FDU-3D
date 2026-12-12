import {film} from './film.js'
import * as T from 'three'
import {campusInfo as info,isHandan,angleFor,id,shotView} from './campuses.js'
import {studio} from './studio.js'
import {bridgeHeight} from './details.js'
import {icon} from './icons.js'
import {B,A,buildWorld,places,find,inside,blocked,drawBase} from './world.js'
import {lighting} from './light.js'
const $=id=>document.getElementById(id)
const {sin,cos,hypot,PI,abs,atan2}=Math
const clamp=T.MathUtils.clamp,vec=(...v)=>new T.Vector3(...v)
const scene=new T.Scene(),canvas=$('scene')
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
catch(e){$('loading').textContent='当前设备无法启动 WebGL 2，请开启浏览器硬件加速后重新打开。';throw e}
const camera3=new T.PerspectiveCamera(43,1,.65,5200),camera2=new T.OrthographicCamera(-1,1,1,-1,.5,5200)
let camera=camera3
const world=buildWorld(scene)
const {sky,setHour}=lighting(scene,renderer,world)
const scenes={
 '李兆基图书馆':'临日湖而建，面向圆形广场的一侧有高大的拱窗。切换到拍照模式，可以从岸边或广场试拍。',
 '廖凯原法学楼':'从广场另一侧回望法学楼，弧形立面顺着广场展开。',
 '东一号楼':'枫林东苑的历史建筑。面向颜福庆草坪的红砖立面和白色门廊是毕业照的常见背景。',
 '康泉图书馆':'位于枫林西苑，入口的尖顶与楼身中线适合竖幅构图。',
 '彩虹桥':'三星河上的步行拱桥，模型桥位按校区照片与公开步道推定。可在拍照模式切换两岸视角。',
 '计算机楼':'张江图书馆的书库和读者服务中心已迁至这里的 101 室。',
 '光华楼':'东西双塔高 142 米，建于复旦百年校庆之际。走到楼前草坪南端，可以同时望见两座塔楼和中央玻璃连廊。',
 '光华楼前草坪':'沿光华大道走到草坪南侧，抬头就能看见光华楼的双塔。',
 '相辉堂':'原名登辉堂，建于 1947 年。面向草坪的入口是游览复旦源历史建筑群的一个起点。',
 '燕园':'园中有民主广场、假山与池塘。向西可继续游览老校门和相辉堂。',
 '曦园':'园里的圆形荷花池是辨认曦园的好方法。从这里沿日月路向北可到光华大道。',
 '老校门':'位于燕园西侧，穿过这片老建筑群，可走到相辉堂前的草坪。',
 '国旗坪':'位于日月东路和日月西路之间，南面是光华大道。'
}
const popular=info.hot||['光华楼','相辉堂','燕园','曦园','老校门','正大体育馆','复旦大学理科图书馆','旦苑餐厅（本部食堂）','国旗坪','光华楼前草坪']
function category(b){
 if(b.k)return '校园景观'
 if(/食堂|餐厅|浴室|医院|服务|号楼|宾馆|宿舍/.test(b.n))return '校园生活'
 if(/体育|游泳/.test(b.n))return '运动场馆'
 if(/堂|老校门|院$|校史|博物/.test(b.n))return '人文建筑'
 return '教学科研'
}
const mobile=()=>innerWidth<=800
const initial=()=>{
 if(info.view){const [x,z,y,d,a,e]=info.view;return {x,z,y,d:d*(mobile()?1.54:1),a,e}}
 return ({x:mobile()?23:-16,z:mobile()?40:57,y:mobile()?48:29,d:mobile()?525:465,a:mobile()?.53:.75,e:mobile()?.36:.435})}
let view=initial(),mode='orbit',selection=null,tween=null,dirty=true
let person=shotView(info.shots[0][3]),stick=[0,0],pressed=new Set(),paused=false,distance=0
const walking=()=>mode==='walk'||mode==='tour'||mode==='photo'
const change=()=>{dirty=true}
const ray=new T.Raycaster()
function glide(next){
 const start={...view},end={...view,...next}
 end.a=start.a+atan2(sin(end.a-start.a),cos(end.a-start.a))
 tween={start,end,t:performance.now()};change()
}
function size(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,mobile()?1.55:1.75))
 renderer.setSize(innerWidth,innerHeight,false)
 camera3.aspect=innerWidth/innerHeight;change()
}
window.addEventListener('resize',size);size()
function placeCamera(){
 camera=mode==='plan'?camera2:camera3
 camera3.clearViewOffset();camera3.aspect=innerWidth/innerHeight
 if(mode==='plan'){
  const h=view.d*.5,w=h*innerWidth/innerHeight
  Object.assign(camera,{top:h,bottom:-h,left:-w,right:w})
  camera.position.set(view.x,1400,view.z);camera.rotation.set(-PI/2,0,0)
 }else if(walking()){
  camera.fov=72;camera.near=.15
  camera.position.set(person.x,1.8+(id==='zhangjiang'?bridgeHeight(person.x,person.z):0),person.z)
  camera.rotation.set(person.e,person.a,0,'YXZ')
 }else{
  const {x,y,z,a,e,d}=view
  camera.fov=43;camera.near=.7
  camera.position.set(x+sin(a)*cos(e)*d,y+sin(e)*d,z+cos(a)*cos(e)*d)
  camera.lookAt(x,y,z)
 }
 if(world.water)world.water.visible=mode==='photo'
 if(photo.active)photo.frame(camera)
 sky.position.copy(camera.position)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 scene.fog.density=mode==='plan'?0:walking()?.00165:Math.min(.0011,.405/view.d)
 $('north').style.transform='rotate('+ (mode==='plan'?0:walking()?person.a:view.a)+'rad)'
}
const map=$('map').getContext('2d'),atlas=document.createElement('canvas')
atlas.width=atlas.height=1600
const ac=atlas.getContext('2d')
ac.translate(800,680);ac.scale(.72,.72);drawBase(ac,true)
function minimap(){
 if(mobile())return
 const {x,z,a}=walking()?person:view
 map.setTransform(1,0,0,1,0,0);map.fillStyle='#e2ebe6';map.fillRect(0,0,376,250)
 map.save();map.translate(188,125);map.drawImage(atlas,-800-x*.72,-680-z*.72)
 map.rotate(-a)
 const gr=map.createRadialGradient(0,0,4,0,0,108);gr.addColorStop(0,'#1b65fcac');gr.addColorStop(1,'#1b65fc00')
 map.beginPath();map.moveTo(0,0);map.arc(0,0,108,-2.15,-.99);map.fillStyle=gr;map.fill()
 map.beginPath();map.arc(0,0,10,0,2*PI);map.fillStyle='#1660e4';map.fill();map.strokeStyle='white';map.lineWidth=4;map.stroke()
 map.restore()
}
const pins=info.hot||['光华楼','相辉堂','正大体育馆','逸夫科技楼','第四教学楼','文科图书馆','国旗坪','曦园','校医院','旦苑餐厅（本部食堂）','恒隆物理楼','学生活动中心','计算中心','卿云楼','燕园','老校门','同舟大厦','第三教学楼','复旦大学理科图书馆','第一教学楼','智库楼','第二教学楼','立人生物楼','光华楼前草坪','文科楼','第六教学楼','新闻学院教学楼','游泳馆','复旦南区食堂','子彬院','逸夫楼','科学楼','东区艺术馆（杨泳曼楼）','外文楼','第五教学楼','北区食堂（科文时光中心）','邯郸路足球场','微电子学院','袁成英楼','本部浴室','遗传学楼']
const markSet=[...new Set([...pins.map(find).filter(Boolean),...places.filter(b=>!b.n.endsWith('号楼')),...places.filter(b=>b.n.endsWith('号楼'))])]
const towers=world.hits.filter(m=>m.userData.place?.n==='光华楼')
const marks=markSet.map(b=>{
 const el=document.createElement('button')
 el.textContent=b.n.replace('复旦大学','').split('（')[0]
 el.className='marker'
 el.onclick=()=>select(b)
 $('labels').append(el)
 return {b,el}
})
function labels(){
 const rects=[],flat=mode==='plan'
 const limit=mobile()?5:flat?24:8
 for(const {el,b} of marks){
  el.hidden=true
  const chosen=selection===b,primary=selection?chosen:b.n===info.lead
  if(photo.active)continue
  if(selection&&!chosen&&!flat)continue
  if(walking()||(!chosen&&(rects.length>=limit||b.n.endsWith('号楼')&&view.d>360)))continue
  if(!flat&&!chosen&&hypot(b.x-view.x,b.z-view.z)>view.d*.74)continue
  const p=vec(b.x,flat?0:b.h||1,b.z)
  if(!flat&&b.n!=='光华楼'&&!chosen){
   const delta=p.clone().sub(camera.position)
   ray.set(camera.position,delta.normalize())
   const first=ray.intersectObjects(towers,false)[0]
   if(first&&first.distance<p.distanceTo(camera.position))continue
  }
  p.project(camera)
  if(p.z>1||p.z< -1)continue
  const x=(p.x+1)*innerWidth*.5,y=(1-p.y)*innerHeight*.5-(flat?10:23)
  const w=el.textContent.length*7+15+(primary?14:0)
  if(x<w+10||x>innerWidth-w-10||y<47||y>innerHeight-46)continue
  if(y<(mobile()?156:120)&&(x< (mobile()?228:560)+w||x>innerWidth-(mobile()?110:292)-w))continue
  if(y>innerHeight-114&&abs(x-innerWidth/2)<230+w||x>innerWidth-85-w&&y>innerHeight-330||!mobile()&&y>innerHeight-192&&x<216+w)continue
  if(!chosen&&rects.some(([l,t,r])=>abs(l-x)<w+r+25&&abs(t-y)<74))continue
  if(isHandan&&!chosen&&!flat&&b.n!=='光华楼'&&abs(x-innerWidth*.5)<innerWidth*.075&&y<innerHeight*.55&&view.d>330&&!selection)continue
  el.classList.toggle('main',primary)
  if(primary&&!el.firstElementChild)el.insertAdjacentHTML('afterbegin',icon('hall'))
  if(!primary)el.firstElementChild?.remove()
  el.style.left=x+'px';el.style.top=y+'px';el.hidden=false;rects.push([x,y,w])
 }
}
function closePanels(){for(const id of ['environment','results','info'])$(id).hidden=true;$('search').blur()}
function unselect(){selection=null;$('place').hidden=true;change()}
function switchTo(next){
 closePanels();unselect();tween=null;pressed.clear();stick=[0,0];mode=next
 $('dock').hidden=walking();$('playing').hidden=!walking();$('nav').hidden=walking();$('mini').hidden=mode==='plan'
 $('stick').hidden=mode!=='walk'
 $('progress').hidden=$('pause').hidden=mode!=='tour'
 $('mode').textContent=mode==='walk'?'自由步行':'校园导览'
 for(const key of ['plan','orbit'])$(key).classList.toggle('active',mode===key)
 change()
}
function zoom(f){
 if(photo.active){if(!photo.map)photo.zoom(f);return}
 if(walking())return
 tween=null;view.d=clamp(view.d*f,mode==='plan'?110:48,mode==='plan'?4000:1700);change()
}
function pan(dx,dz){
 const a=mode==='plan'?0:view.a,r=view.d/innerHeight*(mode==='plan'?1:.8)
 view.x=clamp(view.x-(cos(a)*dx+sin(a)*dz)*r,-910,710)
 view.z=clamp(view.z-(-sin(a)*dx+cos(a)*dz)*r,-660,1110);change()
}
function aim(b,angle=.334,el=.38){
 const big=b.n==='光华楼',d=big?332:b.n==='相辉堂'?79:Math.max(118,(b.h||15)*3.5,...b.p.map(([x,z])=>hypot(x-b.x,z-b.z)*3.3))
 const offset=innerWidth>950?d*.115:0
 glide({x:b.x-cos(angle)*offset,z:b.z+sin(angle)*offset,y:(big?56:(b.h||6)*.48)-(innerWidth<650?d*.115:0),d:d*(mobile()?1.58:1),a:angle,e:el})
}
function select(b){
 if(photo.active)photo.exit()
 if(walking())switchTo('orbit')
 closePanels();$('search').value='';selection=b;$('place').hidden=false
 $('category').textContent=category(b)+'  ·  '+info.name+'校区'
 $('name').textContent=b.n
 $('desc').textContent=scenes[b.n]||''
 const nearby=info.shots.findIndex(([,,,c])=>hypot(c[2]-b.x,c[4]-b.z)<45 || b.k==='water'&&id==='zhangjiang' || b.n==='日湖'||b.n==='光华楼前草坪')
 $('nearShot').hidden=nearby<0
 $('nearShot').onclick=()=>{if(nearby>=0)photo.preview(nearby)}
 if(mode==='plan')glide({x:b.x,z:b.z,d:Math.min(430,view.d)})
 else aim(b,angleFor(b),.48)
}
function inspect(angle,e){
 const b=selection
 if(mode==='plan'){switchTo('orbit');select(b)}
 aim(b,angle,e)
}
$('front').onclick=()=>inspect(angleFor(selection),.12)
$('side').onclick=()=>inspect(angleFor(selection)+PI/2,.32)
$('roof').onclick=()=>inspect(0,1.55)
$('place').querySelector('.close').onclick=unselect
$('info').querySelector('.close').onclick=closePanels
$('orbit').onclick=()=>{if(mode==='plan'){switchTo('orbit');view.d=Math.min(view.d,850);view.e=.66;view.y=15}else{unselect();glide(initial())}}
$('plan').onclick=$('mini').onclick=()=>{switchTo('plan');const [x,z,h,w]=info.plan;view={...initial(),x,z,d:Math.max(h,Math.min(3850,w*innerHeight/innerWidth)),a:0}}
$('home').onclick=()=>{switchTo('orbit');glide(initial())}
$('north').onclick=()=>glide({a:0})
$('in').onclick=()=>zoom(.8);$('out').onclick=()=>zoom(1.25)
$('tags').onclick=()=>{$('labels').hidden=$('tags').classList.toggle('on')===false}
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
for(const [key,panel] of [['light','environment'],['help','info']])$(key).onclick=()=>{
 const show=$(panel).hidden;closePanels();$(panel).hidden=!show
}
const search=$('search')
function results(){
 const q=search.value.trim().toLowerCase()
 const normalized=n=>n.toLowerCase().replace(/第|学楼/g,'').replace(/[一二三四五六]/g,c=>'一二三四五六'.indexOf(c)+1)
 const list=q?places.filter(b=>b.n.toLowerCase().includes(q)||id==='zhangjiang'&&b.n==='计算机楼'&&'张江图书馆'.includes(q)||(normalized(q)&&normalized(b.n).includes(normalized(q)))||b.n==='光华楼'&&'guanghua'.includes(q)):popular.map(find)
 const out=$('results');out.replaceChildren();out.hidden=false
 const title=document.createElement('small');title.textContent=q?(list.length?'搜索结果':'没有找到相关地点'):'热门地标';out.append(title)
 const seen=new Set()
 for(const b of list){
  if(!b||seen.has(b))continue
  seen.add(b);const btn=document.createElement('button');btn.innerHTML=icon('pin');btn.append(b.n)
  if(places.some(p=>p!==b&&p.n===b.n))btn.append(' · '+(places.filter(p=>p.n===b.n).indexOf(b)+1))
  btn.onclick=()=>select(b);out.append(btn)
 }
}
search.onfocus=()=>{unselect();$('environment').hidden=$('info').hidden=true;results()}
search.oninput=results
search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('results').querySelector('button')?.click()}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#searchBox'))$('results').hidden=true})
function hour(v){
 $('hour').value=v;setHour(+v)
 $('clock').textContent=$('time').textContent=[Math.floor(v),Math.round(v%1*60)].map(x=>String(x).padStart(2,'0')).join(':')
 $('sun').innerHTML=icon(v<6||v>18?'moon':'sun')
 for(let b of $('hours').children)b.classList.toggle('active',b.value==v)
 change()
}
$('hour').oninput=e=>hour(e.target.value)
for(let b of $('hours').children)b.onclick=()=>hour(b.value)
let currentSeason=1
function season(i){
 if(i==null||currentSeason===i)return
 currentSeason=i
 Array.from($('seasons').children).forEach((x,j)=>x.classList.toggle('active',j===i))
 world.season(i);change()
}
Array.from($('seasons').children).forEach((b,i)=>b.onclick=()=>season(i))
hour(15)
function walk(b){
 switchTo('walk')
 if(!b||b.n==='光华楼'){person=shotView(info.shots[0][3]);return}
 if(b.n==='光华楼前草坪'){person=shotView(info.shots[0][3]);return}
 if(b.n==='彩虹桥'){person=shotView(info.shots[1][3]);return}
 if(b.n==='相辉堂'){person={x:-519,z:329,a:.53,e:.10};return}
 for(let i=0;i<16;i++){
  const a=angleFor(b)+i*PI/8
  for(let d=12;d<120;d+=3){
   const x=b.x+sin(a)*d,z=b.z+cos(a)*d
   if(!blocked(x,z)&&!blocked(x-sin(a)*4,z-cos(a)*4)){
    person={x,z,a,e:Math.min(.5,Math.atan((b.h||4)*.34/d))};return
   }
  }
 }
 person=shotView(info.shots[0][3])
}
$('walk').onclick=()=>walk(selection)
$('near').onclick=()=>walk(selection)
$('exit').onclick=()=>switchTo('orbit')
const handanRoute=[[-115,380],[-137,323],[-136,312],[-129,301],[-115,296],[-145,206],[-44,170],[43,139],[51,136],[43,139],[-44,170],[-206,227],[-278,253],[-326,239],[-341,239],[-427,289],[-485,321],[-512,276],[-517,272],[-570,303],[-510,404],[-500,408],[-489,406],[-448,382]]
const route=info.route||handanRoute
const lengths=[0]
for(let i=1;i<route.length;i++)lengths[i]=lengths[i-1]+hypot(route[i][0]-route[i-1][0],route[i][1]-route[i-1][1])
const total=lengths.at(-1)
function at(d){
 const j=lengths.findIndex(l=>l>=d)
 if(j<=0)return j===0?route[0]:route.at(-1)
 return route[j].map((x,i)=>T.MathUtils.lerp(route[j-1][i],x,(d-lengths[j-1])/(lengths[j]-lengths[j-1])))
}
function pause(on){paused=on;$('pause').innerHTML=icon(on?'play':'pause');$('pause').title=on?'继续':'暂停'}
function tourStep(dt,jump=false){
 distance=Math.min(total,distance+dt*9)
 const [x,z]=at(distance),[u,v]=at(distance+14)
 let a=atan2(x-u,z-v),e=.08
 if(isHandan&&abs(distance-lengths[8])<80){a=atan2(x,z);e=.36}
 if(isHandan&&distance>lengths[15]&&distance<lengths[19])a=atan2(x+555,z-270)
 if(isHandan&&distance>total-35)a=atan2(x+433,z-410)
 if(!isHandan&&distance>total-36){const b=find(info.lead);a=atan2(x-b.x,z-b.z)}
 person.x=x;person.z=z
 const t=jump?1:Math.min(1,dt*3)
 person.a+=atan2(sin(a-person.a),cos(a-person.a))*t
 person.e+=(e-person.e)*t
 $('progress').value=distance/total*1000
 if(distance===total)pause(true)
 change()
}
$('tour').onclick=()=>{switchTo('tour');distance=0;pause(false);tourStep(0,true)}
$('pause').onclick=()=>{if(distance>=total)distance=0;pause(!paused)}
$('progress').oninput=e=>{distance=total*e.target.value/1000;tourStep(0,true)}
const pointers=new Map()
let drag=0
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 closePanels();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);tween=null;drag=pointers.size>1?20:0
}
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId)
 if(!old||photo.map)return
 const next=[e.clientX,e.clientY],dx=next[0]-old[0],dy=next[1]-old[1]
 drag+=hypot(dx,dy);pointers.set(e.pointerId,next)
 if(pointers.size===2){
  const other=Array.from(pointers.values()).find(p=>p!==next)
  zoom(hypot(old[0]-other[0],old[1]-other[1])/Math.max(1,hypot(next[0]-other[0],next[1]-other[1])))
  if(!walking())pan(dx*.5,dy*.5)
 }else if(walking()){
  if(mode==='tour')pause(true)
  person.a-=dx*.005;person.e=clamp(person.e-dy*.005,-1.42,1.5)
 }else if(mode==='plan'||e.buttons===2||e.shiftKey)pan(dx,dy)
 else{view.a-=dx*.005;view.e=clamp(view.e+dy*.005,.065,1.55)}
 change()
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(drag>5||photo.active||walking()||e.button!==0)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const hit=ray.intersectObjects(world.hits,false)[0],point=hit?.point||ray.ray.intersectPlane(new T.Plane(vec(0,1,0),0),vec())
 if(!point)return
 const p=[point.x,point.z]
 const b=hit?.object.userData.place||hit?.object.userData.faces?.[hit.faceIndex]||B.find(b=>inside(p,b.p))||A.find(b=>b.n&&inside(p,b.p))
 if(b?.n)select(b.n==='相辉堂'?find(b.n):b);else unselect()
}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY,-150,150)*.0016))}
const joy=$('stick')
joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joy.onpointermove(e)}
joy.onpointermove=e=>{
 if(!joy.hasPointerCapture(e.pointerId))return
 const r=joy.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,d=Math.max(32,hypot(x,z))
 stick=[x/d,z/d];joy.firstElementChild.style.transform='translate('+stick[0]*32+'px,'+stick[1]*32+'px)'
}
joy.onlostpointercapture=()=>{stick=[0,0];joy.firstElementChild.style.transform=''}
window.onkeydown=e=>{
 if(movie){movie.key(e);return}
 if(e.key==='Escape'){
  $('campusList').hidden=true;$('campus').setAttribute('aria-expanded','false');if(photo.active){photo.exit();return}
  closePanels();unselect();if(walking())switchTo('orbit');return
 }
 if(document.activeElement===search||e.ctrlKey||e.metaKey)return
 if(photo.active)return
 if(e.key==='/'){e.preventDefault();search.focus();return}
 if(e.key==='+'||e.key==='=')zoom(.82)
 if(e.key==='-')zoom(1.22)
 pressed.add(e.code)
}
window.onkeyup=e=>pressed.delete(e.code)
window.onblur=()=>{pressed.clear();stick=[0,0];pointers.clear()}
function step(dt){
 if(photo.active)return
 const has=(a,b)=>+(pressed.has(a)||pressed.has(b))
 const x=has('ArrowRight','KeyD')-has('ArrowLeft','KeyA')+stick[0],z=has('ArrowDown','KeyS')-has('ArrowUp','KeyW')+stick[1]
 if(mode==='tour'){if(!paused)tourStep(dt);return}
 if(!x&&!z)return
 tween=null
 if(!walking()){pan(-x*dt*480,-z*dt*480);return}
 const a=person.a,s=dt*(pressed.has('ShiftLeft')?16:6)/Math.max(1,hypot(x,z))
 const u=clamp(person.x+(x*cos(a)+z*sin(a))*s,-970,800),v=clamp(person.z+(z*cos(a)-x*sin(a))*s,-700,1140)
 if(!blocked(u,person.z))person.x=u
 if(!blocked(person.x,v))person.z=v
 change()
}
let priorView,priorHour,priorMode
const photo=studio({renderer,scene,season,light:hour,invalidate:change,current:()=>camera,
 start(pose,plan){
  if(!priorView){priorView={...view};priorMode=mode==='plan'?'plan':'orbit';priorHour=+$('hour').value}
  switchTo(plan?'plan':'photo');person=pose
 },
 stop(){
  switchTo(priorMode);view=priorView;priorView=null;hour(priorHour)
 }
})
let movie=film({camera:camera3,sky,world,hour,season,invalidate:change,finish(pose,shot){
 movie=null
 const [x,y,z,u,v,w]=pose
 view={x:u,y:v,z:w,d:Math.max(90,hypot(x-u,y-v,z-w)*1.8)*(mobile()?1.4:1),a:atan2(x-u,z-w),e:.39}
 if(shot!==null){
  const filmHour=+$('hour').value
  photo.preview(shot)
  if(isHandan)hour(filmHour)
 }
 change()
}})
let last=performance.now()
function frame(now){
 const dt=clamp((now-last)/1000,0,.1);last=now
 if(movie){
  if(movie.playing||dirty){
   movie.frame(now);renderer.render(scene,camera3)
   dirty=false;$('loading').hidden=true
  }
  requestAnimationFrame(frame);return
 }
 step(dt)
 if(tween){
  const {start,end,t}=tween,f=clamp((now-t)/840,0,1)
  for(const k in end)view[k]=T.MathUtils.lerp(start[k],end[k],f*f*(3-2*f))
  if(f===1)tween=null
  change()
 }
 if(dirty){
  placeCamera();renderer.render(scene,camera);labels();minimap()
  dirty=false;$('loading').hidden=true
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
