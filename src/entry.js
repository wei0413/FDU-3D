import {campuses,query} from './campuses.js'
import {trails} from './views.js'
import {icon} from './icons.js'
import city from './shanghai.json'
import handan from './covers/handan.webp'
import jiangwan from './covers/jiangwan.webp'
import fenglin from './covers/fenglin.webp'
import zhangjiang from './covers/zhangjiang.webp'

const $=s=>document.getElementById(s)
if(query.has('campus')||query.has('shot')||query.has('tour')){
 $('experience').hidden=false
 import('./main.js').catch(err=>{
  console.error(err)
  $('loading').innerHTML='<div>三维场景未能加载，请检查浏览器是否支持 WebGL 2。<br><a href="?">返回校区首页</a></div>'
 })
}else landing()

function landing(){
 const images={handan,jiangwan,fenglin,zhangjiang}
 // The same local equirectangular projection as the simplified OSM linework.
 const locations={
  handan:[121.50083,31.30196,'杨浦区','光华双塔'],
  jiangwan:[121.50209,31.3387,'杨浦区','日湖倒影'],
  fenglin:[121.44523,31.19785,'徐汇区','红砖白廊'],
  zhangjiang:[121.59381,31.19122,'浦东新区','三星河畔']
 }
 const keys=Object.keys(images)
 const root=$('landing')
 root.innerHTML=`
 <div id="landscapes"></div>
 <div class="mast">
  <div class="signature">${document.querySelector('.logo').outerHTML}<div>复旦大学<span>FUDAN UNIVERSITY</span></div><em>3D 校园漫游</em></div>
  <button id="atlasToggle" aria-controls="atlas">${icon('map')} 校区地图</button>
 </div>
 <div class="feature">
  <div class="headline" aria-live="polite">
   <div id="district"></div>
   <h1 id="school"></h1>
   <div id="stops"></div>
   <div class="go"><a id="watch">${icon('play')} 精选漫游 <span>30 秒</span></a><a id="explore">自由探索 <span>↗</span></a></div>
  </div>
  <div id="scrim" hidden></div>
  <aside id="atlas" aria-label="上海校区方位示意图">
   <div class="atlas-title"><strong>上海</strong>四校区方位示意<button id="fold" title="收起地图">${icon('close')}</button></div>
   <div class="geography">
    <svg viewBox="0 0 320 272" fill="none" aria-hidden="true">
     <path d="${city.road}" stroke="#b9cdd0" stroke-width=".7"/>
     <path d="${city.ring}" stroke="white" stroke-width="2"/>
     <path d="${city.creek}" stroke="#9ac9dd"/>
     <path d="${city.river}" fill="#82bbd7"/>
     <g fill="#627e8d" font-size="11"><text x="53" y="111">静安区</text><text x="207" y="122">杨浦区</text><text x="208" y="174">浦东新区</text><text x="104" y="185">黄浦区</text><text x="38" y="211">徐汇区</text>
     <text x="153" y="163" transform="rotate(-31 153 163)" fill="#286788" letter-spacing="2">黄浦江</text></g>
     <path d="M25 19l-6 20 6-5 6 5z" fill="#254766"/><text x="21" y="15" fill="#254766" font-size="11">N</text>
    </svg>
    ${keys.map(k=>{
     const [lng,lat]=locations[k]
     return `<button data-school="${k}" style="left:${(lng-121.355)*1000/3.2}%;top:${(31.375-lat)*1170/2.72}%"><span>${campuses[k].name}</span></button>`
    }).join('')}
   </div>
  </aside>
 </div>
 <div class="choicesBar"><span>选择校区</span><div></div><span id="count"></span> / 04</div>
 <div class="filmstrip">${keys.map(k=>`<button data-school="${k}"><img alt=""><span>${campuses[k].name}校区<small>${locations[k][3]}</small></span></button>`).join('')}</div>
 <div class="byline">非官方校园模型　·　<a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> © <a href="https://openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors</div>`
 const compact=matchMedia('(max-width: 920px), (max-height: 650px)')
 function map(open){
  $('atlas').hidden=!open
  $('scrim').hidden=!(open&&compact.matches)
  for(const item of root.querySelectorAll('.mast,.headline,.choicesBar,.filmstrip,.byline'))item.inert=open&&compact.matches
  $('atlasToggle').setAttribute('aria-expanded',String(open))
  if(open&&compact.matches)$('fold').focus()
 }
 $('atlasToggle').onclick=()=>map($('atlas').hidden)
 $('fold').onclick=()=>{map(false);$('atlasToggle').focus()}
 compact.onchange=()=>map(!compact.matches)
 map(!compact.matches)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')$('fold').click()})
 root.addEventListener('click',e=>{if(e.target===$('scrim'))$('fold').click()})
 const slides=keys.map(k=>{
  const image=new Image();image.alt='';image.src=images[k]
  $('landscapes').append(image)
  root.querySelector('.filmstrip [data-school="'+k+'"] img').src=images[k]
  return image
 })
 function choose(k){
  const index=keys.indexOf(k)
  slides.forEach((slide,i)=>slide.classList.toggle('chosen',i===index))
  root.querySelectorAll('[data-school]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.school===k)))
  $('district').textContent='上海 · '+locations[k][2]+'　'+campuses[k].address
  $('school').textContent=campuses[k].name+'校区'
  $('stops').innerHTML=k==='handan'?'光华楼':trails[k].map(([label])=>label).join('<span>→</span>')
  $('count').textContent='0'+(index+1)
  $('explore').href='?campus='+k
  $('watch').href='?campus='+k+'&tour=1'
 }
 for(const b of root.querySelectorAll('[data-school]'))b.onclick=()=>{
  const k=b.dataset.school
  choose(k)
  history.replaceState(null,'','?start='+k)
  if(compact.matches&&b.closest('#atlas')){map(false);$('watch').focus({preventScroll:true})}
 }
 choose(keys.includes(query.get('start'))?query.get('start'):'handan')
 root.hidden=false
}
