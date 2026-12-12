import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdirSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {campuses} from '../src/campuses.js'
import assert from 'node:assert/strict'
mkdirSync('.work',{recursive:true})
for(const key in campuses){
 execFileSync(process.execPath,['--input-type=module','-e',`
 globalThis.location={search:'?campus=${key}'}
 const {campusInfo}=await import('./src/campuses.js')
 const {blocked,find}=await import('./src/world.js')
 const {shots,route=[],lead}=campusInfo
 if(!find(lead))throw Error(lead)
 for(const [name,,,camera] of shots)if(blocked(camera[0],camera[1]))throw Error(name)
 for(let i=1;i<route.length;i++){
  const [x,z]=route[i-1], [u,v]=route[i]
  const steps=Math.ceil(Math.hypot(x-u,z-v)*2)
  for(let j=0;j<=steps;j++){
   if(blocked(x+(u-x)*j/steps,z+(v-z)*j/steps))throw Error('${key} segment '+i)
  }
 }
 `],{stdio:'inherit'})
}
const base=process.env.FDU_TEST_URL||pathToFileURL('index.html').href
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1200,height:760}})
 p.setDefaultTimeout(12000)
 const errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 const snap=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'.work/'+name+'.jpg',quality:86})}
 const click=id=>p.click('#'+id)
 for(const [key,campus] of Object.entries(campuses)){
  await p.goto(base+'?campus='+key)
  await p.waitForSelector('#loading[hidden]',{state:'attached'})
  assert.equal(await p.textContent('#campusName'),campus.name+'校区')
  await snap(key)
  await click('photo')
  for(let i=1;i<=campus.shots.length;i++){
   await click('choices button:nth-child('+i+')')
   await snap(key+i)
   assert.equal(await p.textContent('#shotName'),campus.shots[i-1][0])
  }
  await click('showMap');await snap(key+'-map')
  await click('showMap');await click('grid');await click('ratio')
  const downloaded=p.waitForEvent('download')
  await click('save')
  const dest='.work/'+key+'-card.jpg'
  await (await downloaded).saveAs(dest)
  assert(statSync(dest).size>15000)
  await click('photoExit')
  await click('tour');await p.waitForTimeout(850)
  assert(+await p.inputValue('#progress')>0)
  await click('exit')
  await p.fill('#search',campus.lead);await p.press('#search','Enter')
  assert.equal(await p.textContent('#name'),campus.lead)
  await click('near');await click('exit')
  console.log(key,'OK')
 }
 await p.setViewportSize({width:390,height:844})
 await p.goto(base+'?campus=jiangwan&shot=2')
 await p.waitForSelector('#studio:visible');await snap('phone-shot')
 await click('showMap');await snap('phone-map')
 await click('photoExit');await snap('phone-start');await click('campus')
 await p.click('#campusList a:has-text("枫林")')
 await p.waitForSelector('#loading[hidden]',{state:'attached'})
 assert.equal(await p.textContent('#campusName'),'枫林校区')
 assert.deepEqual(errors,[])
 console.log('Mobile and campus switch OK')
}finally{await browser.close()}
