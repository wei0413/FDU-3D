import {build} from 'esbuild'
import {readFileSync as read,writeFileSync} from 'node:fs'
const bundle=await build({entryPoints:['src/entry.js'],loader:{'.webp':'dataurl'},write:false,bundle:true,minify:true,format:'iife',target:'es2020',legalComments:'inline'})
const html=read('src/page.html','utf8').replace('/* CSS */',()=>read('src/style.css','utf8')+'\n'+read('src/studio.css','utf8')+'\n'+read('src/front.css','utf8')+'\n'+read('src/film.css','utf8')).replace('/* APP */',()=>bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
writeFileSync('index.html',html+'\n<!--\n'+read('node_modules/three/LICENSE','utf8')+'\n-->')
