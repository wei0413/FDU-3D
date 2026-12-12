import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// The featured ponds use an extra reflection pass during close-ups.
export function lotusGarden(batch,ring,inside){
 // A low stone rim follows the mapped shoreline. Keep the middle open for reflections.
 const rocks=[],pads=[],stems=[],petals=[]
 let seed=39
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const color=arr=>arr[Math.floor(random()*arr.length)]
 for(let j=1;j<ring.length;j++){
  const [x,z]=ring[j-1],[u,v]=ring[j],n=Math.ceil(Math.hypot(u-x,v-z)/.54)
  for(let k=0;k<n;k++){
   const t=k/n,r=.33+random()*.25
   rocks.push([x+t*(u-x),0,z+t*(v-z),r,.18+random()*.25,r*.86,color(['#a59785','#928c81','#bbb097']),random()*6])
  }
 }
 for(let j=0;j<640;j++){
  const x=-45+random()*16,z=300+random()*18
  if(!inside([x,z],ring)||Math.abs(x+37.5-(z-308)*.48)<1.7&&z<313||pads.some(([a,,b])=>Math.hypot(a-x,b-z)<.62))continue
  const r=.24+random()*.27
  pads.push([x,.124+random()*.09,z,r,.048,r*.83,color(['#569b4f','#91ba4c','#478457','#77aa54']),random()*6])
  if(random()>.32)continue
  const y=.38+random()*.4
  stems.push([x,y/2,z,.026,y,.026,'#46753b'])
  for(let k=0;k<14;k++){
   const a=k*2.4,h=k<8?.15:.085
   petals.push([x+h*sin(a),y+(k<8?0:.088),z+h*cos(a),.088,k<8?.12:.145,.104,k<8?'#f07698':'#ffd8da',a])
  }
  petals.push([x,y+.19,z,.06,.042,.06,'#ffc842'])
 }
 const mat=new T.MeshLambertMaterial({flatShading:true})
 batch(new T.DodecahedronGeometry(1),mat,rocks,false)
 const flowers=new T.Group()
 flowers.add(batch(new T.CylinderGeometry(1,.84,1,11),mat,pads,false),
  batch(new T.CylinderGeometry(.9,1,1,6),mat,stems,false),
  batch(new T.IcosahedronGeometry(1),mat,petals,false))
 // Keep one parent for seasonal visibility and the same world transform.
 return flowers
}
export function makeWater(scene,area){
 if(!area)return
 const ring=area.p.map(([x,z])=>new T.Vector2(x,-z))
 const surface=new Reflector(new T.ShapeGeometry(new T.Shape(ring)),{
  textureWidth:1024,textureHeight:768,multisample:0,color:0x489bac
 })
 surface.material.fragmentShader=surface.material.fragmentShader.replace(
  'vec4 base = texture2DProj( tDiffuse, vUv );',
  'vec2 uv = vUv.xy / vUv.w; float wave = sin(uv.y*760.+sin(uv.x*130.))*0.0014+sin(uv.y*430.+uv.x*35.)*.0012; vec4 base=texture2D(tDiffuse,uv+vec2(wave,wave*.62));'
 ).replace('blendOverlay( base.rgb, color )','mix(color,base.rgb * vec3(.74,.89,.97),.69)')
 surface.rotation.x=-Math.PI/2;surface.position.y=.08
 surface.visible=false;scene.add(surface)
 return surface
}
const {cos,sin,PI}=Math
export function bridgeHeight(x,z){
 const u=(x+90)*.955-(z+177.5)*.296,v=(x+90)*.296+(z+177.5)*.955
 return Math.abs(v)<2.65&&Math.abs(u)<22?2.3*(1-(u/22)**2):0
}
export function campusDetails(scene,box,glass,id,find){
 const ivory='#ead5ac',trim='#fff0cf',bronze='#8b6241',blue='#31546b'
 function local(x,z,a){
  const at=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
  function block(u,y,v,w,h,d,color,glazed=false){
   const [px,pz]=at(u,v)
   ;(glazed?glass:box)(px,y,pz,w,h,d,color,a)
  }
  function arch(u,y,v,r,width,shade){
   const shape=new T.Shape()
   shape.absarc(0,0,r+width,0,PI,false);shape.absarc(0,0,r,PI,0,true)
   const m=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.45,bevelEnabled:false}),new T.MeshLambertMaterial({color:shade}))
   const [px,pz]=at(u,v);m.position.set(px,y,pz);m.rotation.y=a;m.castShadow=true;scene.add(m)
  }
  return [block,arch]
 }
 if(id==='jiangwan'){
  for(const [x,z,a] of [[56,-34,-1.16],[119,-40,1.54],[-51,-35,1.08]]){
   const [b,arch]=local(x,z,a)
   const width=21
   b(0,11,1,width,22,6,ivory)
   b(0,6.5,4.2,14,13,.5,blue,true)
   for(let j=-13;j<=13;j++){
    const h=Math.sqrt(6.5**2-(j*.48)**2)
    b(j*.48,12+h/2,4.2,.5,h,.5,blue,true)
   }
   for(let i=-3;i<=3;i++){const h=12+Math.sqrt(42-i*i*4);b(i*2,h/2,4.7,.15,h,.25,bronze)}
   for(let i=1;i<4;i++)b(0,i*3.5,4.64,13,.15,.17,bronze)
   for(let r=0;r<3;r++)arch(0,12,4.8,r*.67+6.4,.7,r===1?bronze:trim)
   for(let side of [-1,1]){
    b(7.9*side,6,5,2,12,1.6,trim)
    b(9.9*side,10,4.6,1.9,20,1.5,ivory)
   }
   b(0,21.5,1.5,22,1.1,8,trim)
   for(let i=0;i<7;i++)b(0,1.2-i*.18,6+i*.46,21,.25,.7,'#d5bc9e')
  }
  for(let [x,z] of [[42,-63],[56,4],[-10,-75],[-65,12]]){
   const [b,arch]=local(x,z,x>0?-1.16:1.08)
   b(0,13,0,8,26,8,ivory)
   b(0,25,0,9,1,9,trim);b(0,27,0,6.8,3,6.8,ivory)
   b(0,28.5,0,7.3,.45,7.3,bronze)
   b(0,12,4.1,3.5,18,.3,blue,true);arch(0,20,4.2,1.8,.43,trim)
   for(let i of [-1,1])b(i*2.7,12,4.15,1,23,.55,trim)
  }
  // Paired stone piers mark the water-facing arcade.
  for(let x of [103,86]){
   const [b]=local(x,x===103?24:-108,1.45)
   b(0,12.5,0,7,25,7,ivory);b(0,25,0,7.6,.8,7.6,trim)
   b(0,26.5,0,5.5,3,5.5,ivory)
   for(let j of [-1,1])b(j*1.4,12,3.6,1.2,18,.26,blue,true)
  }
  for(let i=0;i<42;i++){
   const a=i*2*PI/42
   box(16*sin(a),.28,-8+16*cos(a),2.5,.55,.55,ivory,a)
  }
 }else if(id==='fenglin'){
  const [b,arch]=local(203.4,-197.8,-2.77)
  b(0,9,.8,21,18,3.3,'#b26b51')
  b(0,2.6,2.85,20,5.2,1,ivory)
  for(let j of [-1,0,1]){
   b(j*4,1.65,3.4,2.8,3.3,.23,blue)
   arch(j*4,2.9,3.65,1.4,.45,trim)
   b(j*4,9.9,2.6,3.7,8,.52,blue,true)
   b(j*4,9.9,2.94,.16,8,.27,ivory)
  }
  for(let i of [-1,1]){
   b(i*8,9,3,3.4,18,3,trim);b(i*5.9,10.6,3,.6,10,.75,ivory)
   b(i*8,17.5,3,4,1,3.7,ivory)
   for(let j of [-1,0,1])b(i*8,10+3*j,4.6,.56,1.35,.2,bronze)
  }
  b(0,15,3,22,.52,4,trim);b(0,17.8,2.2,26,1,6,trim)
  b(0,18,4.2,.09,8,.09,'#666');b(1.22,21,4.2,2.4,1.5,.08,'#c53728')
  for(let j of [-1,1])for(let i=0;i<10;i++)b(0,17.6+i*.24,j*(.42*i)+2.2,30-i*.15,.46,.63,'#73564a')
  const [k]=local(-41,-5.5,1.956)
  k(0,34,18.4,59,68,1.2,'#b86d51')
  for(let j=-7;j<=7;j++) for(let i=0;i<18;i++){
   if(i<4&&Math.abs(j)<3)continue
   k(j*3.46,2.25+i*3.72,19.2,1.95,2.65,.5,blue,true)
  }
  for(let i=0;i<26;i++)k(0,9+i*.38,19.4,16-i*.6,.42,.72,blue,true)
  k(0,4.5,19.4,16,9,.72,blue,true)
  k(0,43,19.1,1,50,.38,bronze)
 }else if(id==='zhangjiang'){
  const [b]=local(-90,-177.5,.30)
  for(let i=-22;i<=22;i++){
   const y=2.3*(1-(i/22)**2)
   b(i,y-.21,0,1.08,.47,5.2,'#968276')
   for(const j of [-1,1]){
    b(i,y+1,j*2.42,1.09,.13,.17,'#854330')
    b(i,y+.56,j*2.42,1.09,.07,.1,'#56504b')
    b(i,y+.49,j*2.42,.12,1,.12,'#484440')
   }
  }
  for(let i of [-22,22])for(let j of [-1,1]){
   b(i,2,j*3,.18,4,.18,'#3d4849')
   b(i,4,j*3,.17,.16,1.8,'#3d4849')
   for(let t of [-.73,.73])b(i,3.72,j*3+t,.46,.5,.46,trim)
  }
 }
}
