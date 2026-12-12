import * as T from 'three'
import {id,data,shots,campusInfo,isHandan} from './campuses.js'
import {campusDetails,makeWater,lotusGarden} from './details.js'
import {landmarks} from './landmarks.js'
export const {R,A}=data
export const B=data.B.filter(b=>!isHandan||!(Math.hypot(b.x,b.z)<58&&!b.n))
export const places=[...B.filter(b=>b.n!=='相辉堂'||b.z>260),...A.filter(a=>a.n&&!/叶家花园|成嘉|创智/.test(a.n))].filter(b=>b.n)
export const find=n=>places.find(b=>b.n===n)
const {sin,cos,PI,hypot,abs}=Math
let seed=1905
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const pick=a=>a[Math.floor(rand()*a.length)]
const col=c=>new T.Color(c)
const mesh=(g,m)=>new T.Mesh(g,m)
export function inside([x,z],p){
 let ok=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [u,v]=p[i],[s,t]=p[j]
  if((v>z)!=(t>z)&&x<(s-u)*(z-v)/(t-v)+u)ok=!ok
 }
 return ok
}
export function bridgeAt(x,z){
 return R.some(r=>r.bridge&&r.p.some(([u,v],i)=>{
  if(!i)return false
  const [a,b]=r.p[i-1],dx=u-a,dz=v-b
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
  return hypot(x-a-t*dx,z-b-t*dz)<Math.max(r.w/2,2.6)
 }))
}
export const blocked=(x,z)=>B.some(b=>abs(b.x-x)<115&&abs(b.z-z)<115&&inside([x,z],b.p))||A.some(a=>a.k==='water'&&inside([x,z],a.p)&&!bridgeAt(x,z))
function canvas(w,h=w){const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',{willReadFrequently:true})}
function texture(c){
 const t=new T.CanvasTexture(c.canvas)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
const paths=(c,p)=>{c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(x,z):c.moveTo(x,z))}
const fill=(c,p,color)=>{paths(c,p);c.fillStyle=color;c.fill()}
const stroke=(c,p,color,w)=>{paths(c,p);c.lineWidth=w;c.strokeStyle=color;c.stroke()}
const zones=data.zones||[
 [[-763,107],[-594,45],[54,-188],[72,-147],[139,-173],[318,192],[-277,423],[-505,488],[-619,425]],
 [[-691,559],[-367,492],[-95,733],[-169,1200],[-677,1200]],
 [[-975,-306],[-590,-188],[-698,-62],[-653,39],[-946,102]],
 [[197,-170],[467,-156],[532,83],[349,170]],
 [[-211,477],[221,333],[297,426],[-195,686]]]
const campus=(x,z)=>zones.some(p=>inside([x,z],p))
const size=2200
export function drawBase(c,mini=false){
 c.lineJoin=c.lineCap='round'
 c.fillStyle=mini?'#e6ebee':'#b6c3ab';c.fillRect(-1400,-1400,2800,3000)
 zones.forEach(p=>fill(c,p,mini?'#c5e2c1':'#a1c476'))
 for(const a of A){
  const {p,k,s}=a
  fill(c,p,({water:'#61b5c8',park:'#8db865',grass:'#96c858',track:'#cf8467',pitch:s==='soccer'?'#61ad78':'#d38062'})[k]||'#a6be81')
  if(k==='pitch'){
   stroke(c,p,'#fff9df',.22)
   if(p.length===5){
    const mid=(i,j)=>p[i].map((x,l)=>(x+p[j][l])/2)
    stroke(c,[mid(0,1),mid(2,3)],'#fff9df',.23)
    c.beginPath();c.arc(a.x,a.z,s==='soccer'?6:1.8,0,PI*2);c.stroke()
   }
  }
 }
 for(let pass=0;pass<2;pass++)for(const {p,w} of R){
  if(mini&&w<4)continue
  stroke(c,p,mini?'#fafafa':pass?(w>=8?'#9b9ea0':w>=4?'#c5c2b7':'#e8dcc7'):'#efe8d8',w+(pass?0:2))
 }
 if(!mini)for(const {p,w} of R)if(w>=8){
  c.setLineDash([3,4]);stroke(c,p,'#fff3cd',.25);c.setLineDash([])
 }
 if(mini)for(const b of B)fill(c,b.p,campus(b.x,b.z)?'#7f9db2':'#c1cbd0')
}
function ground(scene){
 const c=canvas(4096)
 c.scale(4096/size,4096/size);c.translate(1100,900)
 drawBase(c)
 if(isHandan){
 c.save();c.rotate(-.334);c.fillStyle='#e6dbc6';c.fillRect(-96,-27,192,57)
 c.beginPath();c.ellipse(0,25,58,32,0,0,PI*2);c.fill()
 c.fillStyle='#c2b6a5';c.fillRect(-48,24,96,15)
 for(let i=0;i<7;i++){c.fillStyle='#ffffff18';c.fillRect(-40+i*12,77,6,49)}
 c.restore()
 }else if(id==='jiangwan'){
  c.beginPath();c.arc(0,-8,40,0,PI*2);c.fillStyle='#e7d7be';c.fill();c.strokeStyle='#a79982';c.lineWidth=1;c.stroke()
  c.beginPath();c.arc(0,-8,19,0,PI*2);c.fillStyle='#cabead';c.fill()
 }else if(id==='fenglin'){
  fill(c,[[1,-67],[61,-91],[94,-11],[36,11]],'#98bc5e')
 }
 for(const b of B){
  stroke(c,b.p,'#d6cebc',3)
  for(let k=7;k>0;k-=2)stroke(c,b.p,'#22324219',k)
  fill(c,b.p,'#80867d')
 }
 const mask=canvas(1100)
 mask.scale(.5,.5);mask.translate(1100,900)
 for(const b of B){fill(mask,b.p,'black');stroke(mask,b.p,'black',5)}
 for(const a of A)if(a.k!=='park')fill(mask,a.p,'black')
 for(const r of R)stroke(mask,r.p,'black',r.w+3.5)
 if(isHandan){
 mask.save();mask.rotate(-.334);mask.fillStyle='black';mask.fillRect(-105,-32,210,70);mask.fillRect(-61,30,122,36);mask.fillRect(-46,62,92,84);mask.restore()
 mask.save();mask.translate(-554.5,270.5);mask.rotate(-.529);mask.fillRect(-18,6,36,86);mask.restore()
 }else if(id==='jiangwan'){
  fill(mask,[[105,-100],[162,-70],[160,58],[93,19]],'black')
  mask.beginPath();mask.arc(0,-8,60,0,PI*2);mask.fill()
 }else if(id==='fenglin')fill(mask,[[-15,-62],[60,-92],[101,-5],[14,21]],'black')
 for(const [, , , [x,z,u,,v],,season] of shots)stroke(mask,[[x,z],[u,v]],'black',season===2?6:isHandan?14:23)
 if(!isHandan)stroke(mask,campusInfo.route,'black',6)
 const pixels=mask.getImageData(0,0,1100,1100).data
 const trees=[],bins=new Set()
 function tree(x,z,r){
  let ix=Math.floor((x+1100)/2),iz=Math.floor((z+900)/2),cell=Math.floor(x/6)*1000+Math.floor(z/6)
  if(ix<0||ix>=1100||iz<0||iz>=1100||pixels[(iz*1100+ix)*4+3]||bins.has(cell))return
  bins.add(cell);trees.push([x,z,r,rand()])
  for(const [s,a] of [[1.5,.07],[1,.12],[.6,.19]]){
   c.fillStyle='rgba(31,55,41,'+a+')';c.beginPath();c.arc(x,z,r*s,0,PI*2);c.fill()
  }
 }
 for(const {p,w} of R){
  if(w<3)continue
  for(let i=1;i<p.length;i++){
   const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,d=hypot(dx,dz)
   for(let j=4;j<d;j+=9)for(let side of [-1,1]){
    const off=(w/2+3.7)*side
    tree(x+(dx*j+dz*off)/d,z+(dz*j-dx*off)/d,2.9+rand()*1.9)
   }
  }
 }
 for(let i=0;i<30000;i++){
  const x=rand()*1850-990,z=rand()*1850-730
  if(!campus(x,z)&&rand()>(isHandan?.31:.60))continue
  tree(x,z,2.7+rand()*3.7)
 }
 const tex=texture(c),floor=mesh(new T.PlaneGeometry(size,size),new T.MeshLambertMaterial({map:tex}))
 floor.rotation.x=-PI/2;floor.position.z=200;floor.receiveShadow=true;scene.add(floor)
 return trees
}
function facade(type,night){
 const c=canvas(512,512)
 c.fillStyle=['#ecd9b8','#cb8368','#e1dfd5','#b9c6c7'][type];c.fillRect(0,0,512,512)
 for(let y=0;y<512;y+=128){
  c.fillStyle='#42332535';c.fillRect(0,y,512,8)
  c.fillStyle='#ffffff75';c.fillRect(0,y+122,512,6)
  for(let x=0;x<512;x+=128){
   const a=type===3?4:23,b=128-2*a
   c.fillStyle='#ffefd9';c.fillRect(x+a-5,y+19,b+10,87)
   c.fillStyle='#37485b';c.fillRect(x+a,y+22,b,78)
   c.fillStyle=night&&rand()>.38?pick(['#ffbf63','#ffe09a','#ffeeca']):pick(['#55768a','#688999','#47647a','#7895a5'])
   c.fillRect(x+a+3,y+31,b-6,66)
   c.fillStyle='#d0d0c6';c.fillRect(x+62,y+23,4,77);c.fillRect(x+a,y+47,b,3)
   c.fillStyle='#614f443b';c.fillRect(x+a-5,y+106,b+10,6)
  }
 }
 const t=texture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
export function buildWorld(scene){
 const trees=ground(scene)
 const boxes=[],leaves=[],trunks=[],windows=[],hits=[]
 const unit=new T.Object3D()
 function batch(geo,mat,items,shadow=true){
  const m=new T.InstancedMesh(geo,mat,items.length)
  items.forEach(([x,y,z,w,h,d,color,rot=0],i)=>{
   unit.position.set(x,y,z);unit.rotation.set(0,rot,0);unit.scale.set(w,h,d);unit.updateMatrix()
   m.setMatrixAt(i,unit.matrix);m.setColorAt(i,col(color))
  })
  scene.add(m);m.castShadow=shadow;m.receiveShadow=true;return m
 }
 const box=(...p)=>boxes.push(p)
 const panes=(...p)=>windows.push(p)
 const walls=Array.from({length:4},()=>({v:[],uv:[],index:[]}))
 const mats=walls.map((_,i)=>{
  const maps=[facade(i,false),facade(i,true)]
  const lit=canvas(512)
  lit.drawImage(maps[1].image,0,0)
  const pixels=lit.getImageData(0,0,512,512)
  for(let k=0;k<pixels.data.length;k+=4)if(pixels.data[k]!==255||pixels.data[k+2]>184)pixels.data.fill(0,k,k+3)
  lit.putImageData(pixels,0,0)
  const lightMap=texture(lit);lightMap.wrapS=lightMap.wrapT=T.RepeatWrapping
  const mat=new T.MeshLambertMaterial({map:maps[0],emissiveMap:lightMap,side:T.DoubleSide})
  return {mat,maps}
 })
 const tops={v:[],c:[]}
 for(const b of B){
  const {p,h,x,z,n}=b
  if(n==='光华楼'||n==='老校门')continue
  const historic=isHandan?x< -397&&z>190&&z<480:id==='fenglin'&&/东一号楼|康泉/.test(n)
  const type=historic?1:id==='jiangwan'&&/李兆基|廖凯原/.test(n)?0:id==='zhangjiang'&&n?2:h>40?3:pick([0,0,1,2,2,3])
  const wall=walls[type]
  const roof=col(historic||type===1?pick(['#a3432a','#b25839','#bd6048']):pick(['#d2c8b9','#cfcbc3','#e1d7c9','#b2b6b5']))
  const triangles=T.ShapeUtils.triangulateShape(p.map(([a,d])=>new T.Vector2(a,d)),[])
  for(const tri of triangles)for(const i of tri){
   tops.v.push(p[i][0],h,p[i][1]);tops.c.push(roof.r,roof.g,roof.b)
  }
  for(let i=0;i<p.length;i++){
   const [a,d]=p[i],[u,v]=p[(i+1)%p.length],l=hypot(u-a,v-d)
   if(l<.02)continue
   const w=l<1.6?.025:Math.round(l/3.5)/4,r=Math.max(1,Math.round(h/3.75))/4
   wall.v.push(a,0,d,u,0,v,u,h,v,a,0,d,u,h,v,a,h,d)
   wall.uv.push(0,0,w,0,w,r,0,0,w,r,0,r)
   wall.index.push(b,b)
   if(l>1.5&&hypot(x,z)<730){
    const rot=-Math.atan2(v-d,u-a)
    box((a+u)/2,h,(v+d)/2,l+.35,.75,.55,type===1?'#ead7b6':'#f1e9d9',rot)
    box((a+u)/2,.72,(v+d)/2,l,1.44,.22,'#978a7e',rot)
   }
  }
  if(inside([x,z],p)&&h>8&&n!=='相辉堂'){
   box(x,h+.83,z,5,1.7,4,'#aeaea7',.34)
   box(x,h+1.8,z,5.4,.24,4.4,'#eee7d6',.34)
  }
 }
 function geometry(v,k,a,stride){
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute(k,new T.Float32BufferAttribute(a,stride));g.computeVertexNormals()
  return g
 }
 for(let i=0;i<walls.length;i++){
  const wall=walls[i],m=mesh(geometry(wall.v,'uv',wall.uv,2),mats[i].mat)
  m.castShadow=m.receiveShadow=true;m.userData.faces=wall.index;hits.push(m);scene.add(m)
 }
 const roof=mesh(geometry(tops.v,'color',tops.c,3),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 roof.receiveShadow=true;roof.castShadow=false;scene.add(roof);hits.push(roof)
 if(isHandan)landmarks(scene,box,panes,hits,find)
 else campusDetails(scene,box,panes,id,find)
 // The distant skyline is decorative, beyond the mapped streets.
 for(let i=0;i<1450;i++){
  let x=rand()*3850-1925,z=rand()*3850-1925
  if(abs(x)<(id==='fenglin'?426:840)&&z>(id==='fenglin'?-446:-660)&&z<(id==='fenglin'?435:1100))continue
  const h=14+rand()**3*116
  box(x,h/2,z,17+rand()*34,h,17+rand()*29,pick(['#94a6b1','#adbcc5','#c3c5c1','#bfcccd']),.34)
 }
 box(0,-1,0,6000,1,6000,'#95ae9b')
 for(const [x,z,r,t] of trees){
  const y=r*(1.49+t*.73)+.75
  trunks.push([x,y*.46,z,.4,y,.4,'#745543'])
  leaves.push([x,y,z,r,r*(.93+t*.39),r,t,t*6])
  if(hypot(x,z)<570){
   for(let j=0;j<3;j++){
    const a=t*7+j*2.1
    leaves.push([x+cos(a)*r*.66,y+r*(rand()-.15),z+sin(a)*r*.66,r*.62,r*.77,r*.62,t*.87+.12*rand(),a])
   }
  }
 }
 batch(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes)
 batch(new T.CylinderGeometry(.55,.9,1,5),new T.MeshLambertMaterial(),trunks,false)
 const glass=new T.MeshPhongMaterial({shininess:35,specular:0x8ba5b5})
 batch(new T.BoxGeometry(),glass,windows)
 const canopy=batch(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({flatShading:true}),leaves.map(t=>[...t.slice(0,6),'white',t[7]]))
 function season(i){
  const palettes=[['#88bc5e','#fcaec4','#acd64f','#f9d7db','#699a50','#8ec54c'],['#437b46','#6ca347','#447f44','#92b944','#38704a','#70a933'],['#e2ad36','#cc6036','#acbc3c','#ec862d','#839139','#f2c638'],['#a8b8b8','#78998b','#aabdb6','#78918b','#b9bfb4','#94b0a7']]
  leaves.forEach((p,j)=>canopy.setColorAt(j,col(palettes[i][Math.floor(p[6]*6)]).multiplyScalar(.82+(j%7)*.061)))
  canopy.instanceColor.needsUpdate=true
  if(flowers)flowers.visible=i===0||i===1
 }
 function night(on){
  for(let {mat,maps} of mats){mat.map=maps[+on];mat.emissive.copy(col(on?'#ffbf70':'#000'));mat.emissiveIntensity=on?1.3:0;mat.needsUpdate=true}
  glass.emissive.set(on?'#d49346':'#000000')
 }
 const pond=isHandan&&A.find(a=>a.k==='water'&&inside([-37,306],a.p))
 const flowers=pond&&lotusGarden(batch,pond.p,inside)
 if(flowers)scene.add(flowers)
 const water=makeWater(scene,pond||A.find(a=>a.n==='日湖'||a.n==='三星河'))
 season(1)
 return {season,night,hits,water}
}
