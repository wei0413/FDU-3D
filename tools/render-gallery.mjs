// Render the README films and their stills from the campus models, one frame at a time.
// Run `node tools/render-gallery.mjs` with FFmpeg on PATH, or set FFMPEG to its executable.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {sample,trails} from '../src/views.js'
const ffmpeg=process.env.FFMPEG||'ffmpeg',fps=24
const tour=[
 ['handan',0,1],['handan',1,1],['handan',2,1],
 ['jiangwan',2,1],['jiangwan',0,2],
 ['fenglin',0,2],['fenglin',2,0],
 ['zhangjiang',0,1],['zhangjiang',2,1]
]
const stages={handan:'邯郸',jiangwan:'江湾',fenglin:'枫林',zhangjiang:'张江'}
const scenes=tour.map(([id,index,season])=>{
 const shot=trails[id][index]
 return {id,season,pose:t=>[shot[1],sample(shot,t),id==='handan'?'光华楼':shot[0]]}
})
scenes.push({id:'handan',season:2,pose:t=>{
 const a=1.07-1.4*t,hour=5.5+15*t
 const clock=new Date(Math.round(hour*60)*60000).toISOString().slice(11,16)
 return [hour,[305*Math.sin(a),115+70*t,305*Math.cos(a),0,52,0,42],'光华楼   /   '+clock]
}})
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {buildWorld} from './src/world.js'
 import {lighting} from './src/light.js'
 const w=1280,h=720
 const scene=new T.Scene(),world=buildWorld(scene)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 renderer.setSize(w,h)
 const {sky,setHour}=lighting(scene,renderer,world)
 const camera=new T.PerspectiveCamera(45,w/h,.2,5200)
 const paper=document.createElement('canvas')
 paper.width=w;paper.height=h
 const c=paper.getContext('2d')
 if(world.water)world.water.visible=true
 let prevHour,prevSeason
 window.draw=([hour,[x,y,z,u,v,t,fov],name,school,season,card])=>{
   if(hour!==prevHour){setHour(hour);prevHour=hour}
   if(season!==prevSeason){world.season(season);prevSeason=season}
   camera.fov=fov;camera.updateProjectionMatrix()
   camera.position.set(x,y,z);camera.lookAt(u,v,t)
   sky.position.copy(camera.position);renderer.render(scene,camera)
   c.drawImage(renderer.domElement,0,0)
   if(!card){
    const shade=c.createLinearGradient(0,465,0,h)
    shade.addColorStop(0,'#081d3500');shade.addColorStop(1,'#04162cf0')
    c.fillStyle=shade;c.fillRect(0,465,w,255)
    c.textAlign='left'
    c.fillStyle='#ffda90';c.fillRect(56,577,40,3)
    c.font='600 21px "Microsoft YaHei",sans-serif'
    c.fillText(school+'校区',112,586)
    c.fillStyle='#fff';c.font='700 48px "Songti SC",SimSun,serif'
    c.fillText(name,53,656)
    c.textAlign='right';c.font='bold 27px Georgia';c.fillText('FDU-3D',1224,625)
    c.font='16px Arial';c.fillStyle='#d5e1ed'
    c.fillText('© OpenStreetMap contributors  ·  openstreetmap.org/copyright',1224,658)
   }
   return paper.toDataURL('image/jpeg',.955).split(',')[1]
 }
`},write:false,bundle:true,format:'iife'})
const dir='.work/gallery'
for(const path of [dir,'media'])mkdirSync(path,{recursive:true})
writeFileSync(dir+'/render.html','<!doctype html><meta charset=utf-8><script>'+outputFiles[0].text+'</script>')
const inspect=process.argv.includes('--inspect')
if(!process.argv.includes('--encode')){
 const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
  const p=await b.newPage()
  p.on('pageerror',console.error)
  let campus
  for(const [i,{id,season,pose}] of scenes.entries()){
   if(id!==campus)await p.goto(pathToFileURL(dir+'/render.html').href+'?campus='+id)
   campus=id
   const count=i===tour.length?12*fps:3*fps
   const save=async(t,path,card=false)=>{
    const image=await p.evaluate(args=>window.draw(args),[...pose(t),stages[id],season,card])
    writeFileSync(path+'.jpg',Buffer.from(image,'base64'))
   }
   if(inspect){
    for(const [j,t] of [0,.5,1].entries())await save(t,dir+'/preview'+i+j)
    continue
   }
   const still={0:.16,1:.45,2:.75,4:.24,5:.43,8:.23}
   if(i in still)await save(still[i],'media/'+(['handan','guanghua-sunset','guanghua-night'][i]||id),true)
   for(let j=0;j<count;j++){
    const file=i===tour.length?'day'+j:'tour'+(i*count+j)
    await save(j/(count-1),dir+'/'+file)
   }
   console.log(id,i,new Date().toISOString())
  }
 }finally{await b.close()}
}
if(!inspect){
 const run=args=>execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'})
 for(const name of ['day','tour']){
  run(['-framerate',String(fps),'-i',dir+'/'+name+'%d.jpg','-frames:v',String((name==='day'?12:tour.length*3)*fps),'-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-c:v','libx264','-crf','23','-preset','medium','-movflags','+faststart','media/'+name+'.mp4'])
 }
 run(['-i','media/day.mp4','-vf','fps=8,scale=680:-2:flags=lanczos','-an','-vcodec','libwebp_anim','-q:v','55','-loop','0','media/light.webp'])
}
