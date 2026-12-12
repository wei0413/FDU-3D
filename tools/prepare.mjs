// Input: three Overpass JSON exports with geometry. See README.
import fs from 'node:fs'
const [buildings,roads,areas]=[0,1,2].map(n=>JSON.parse(fs.readFileSync('osm'+n+'.json')).elements)
const round=x=>Math.round(x*10)/10
const pt=p=>[round((p.lon-121.50083)*95200),round((31.30196-p.lat)*110880)]
const bounds=pts=>[0,1].map(i=>pts.map(p=>p[i])).map(a=>round((Math.max(...a)+Math.min(...a))/2))
const B=[],R=[],A=[]
const overrides={'相辉堂':13,'光华楼':142,'老校门':6,'正大体育馆':20,'北区体育馆':18,'子彬院':12,'逸夫科技楼':49,'第四教学楼':20,'复旦大学理科图书馆':20,'文科图书馆':24,'逸夫楼':29,'恒隆物理楼':26,'卿云楼':51,'复旦皇冠假日酒店':80,'同舟大厦':69,'文科楼':54,'第一教学楼':15}
for(const e of buildings){
 const t=e.tags
 if(t.location=='underground'||t.building=='roof'||t.building=='no')continue
 const rings=e.geometry?[e.geometry]:e.members.filter(m=>m.role=='outer'&&m.geometry).map(m=>m.geometry)
 for(let ring of rings){
  const p=ring.map(pt)
  if(p.length<4||String(p[0])!==String(p.at(-1)))continue
  p.pop()
  const [x,z]=bounds(p)
  if(Math.abs(x)>1000||z>1240||z< -820)continue
  let n=t.name||''
  const h=overrides[n]||parseFloat(t.height)||Number(t['building:levels'])*3.65||(/house|hut|garage/.test(t.building)?6:12+e.id%4*3)
  if(/^(天翔花苑|五角场街道|创智|云海|财大|特力|红瓦楼)/.test(n))n=''
  if(/^\d+#$/.test(n))n=(z>450?'南区':x< -600?'北区':x>250?'东区':'本部')+n.slice(0,-1)+'号楼'
  B.push({p,x,z,h:round(h),n})
 }
}
for(const e of roads){
 const t=e.tags,k=t.highway
 if(t.tunnel||/construction|proposed|motorway|trunk/.test(k))continue
 const p=e.geometry.map(pt)
 const w=Number(t.width)||({primary:10,secondary:9,tertiary:8,residential:6,service:t.name?7:4,unclassified:6,pedestrian:5,cycleway:3}[k]||2.4)
 R.push({p,w,n:t.name||''})
}
for(const e of areas){
 const t=e.tags,p=e.geometry.map(pt)
 if(t.building||p.length<4||String(p[0])!==String(p.at(-1))||t.name=='东走马塘')continue
 const [x,z]=bounds(p)
 let k=t.natural||t.leisure||t.landuse
 if(!['track','grass','pitch','garden','park','water','swimming_pool','stadium'].includes(k))continue
 A.push({p,x,z,k,n:t.name||'',s:t.sport||''})
}
fs.writeFileSync('src/campus.json',JSON.stringify({credit:'© OpenStreetMap contributors, ODbL 1.0',B,R,A}))
console.log(B.length,R.length,A.length,B.filter(b=>b.n).length)
