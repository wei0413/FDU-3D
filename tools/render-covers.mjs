// Bake the four WebP backdrops from the same scene as the interactive tour.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {covers,sample,trails} from '../src/views.js'
const inspect=process.argv.includes('--inspect')
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
 import * as T from 'three'
 import {buildWorld} from './src/world.js'
 import {lighting} from './src/light.js'
 const scene=new T.Scene(),world=buildWorld(scene)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const {sky,setHour}=lighting(scene,renderer,world)
 if(world.water)world.water.visible=true
 window.draw=([hour,[x,y,z,u,v,t,fov],cover,inspect])=>{
   const [w,h]=inspect?[640,400]:[2240,1400]
   renderer.setSize(w,h)
   const camera=new T.PerspectiveCamera(fov,w/h,.2,5200)
   if(cover)camera.setViewOffset(w,h,-w*.052,0,w,h)
   camera.position.set(x,y,z);camera.lookAt(u,v,t)
   setHour(hour);sky.position.copy(camera.position)
   renderer.render(scene,camera)
   return renderer.domElement.toDataURL(inspect?'image/jpeg':'image/webp',.93).split(',')[1]
 }
`},write:false,bundle:true,format:'iife'})
mkdirSync('.work',{recursive:true})
mkdirSync('src/covers',{recursive:true})
writeFileSync('.work/render.html','<!doctype html><meta charset=utf-8><script>'+outputFiles[0].text+'</script>')
const b=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage()
 p.on('pageerror',console.error)
 for(const [id,pose] of Object.entries(covers)){
  await p.goto(pathToFileURL('.work/render.html').href+'?campus='+id)
  const frames=[pose]
  if(inspect)for(const shot of trails[id])for(const t of [0,.5,1])frames.push([shot[1],sample(shot,t)])
  for(const [i,frame] of frames.entries()){
   const img=await p.evaluate(args=>window.draw(args),[...frame,i===0,inspect])
   writeFileSync(inspect?'.work/test'+id+i+'.jpg':'src/covers/'+id+'.webp',Buffer.from(img,'base64'))
  }
  console.log(id)
 }
}finally{await b.close()}
