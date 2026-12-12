import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {campuses} from '../src/campuses.js'
import {trails} from '../src/views.js'
mkdirSync('.work',{recursive:true})
const live=process.env.FDU_TEST_URL,base=live||pathToFileURL('index.html').href
const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 const capture=async name=>p.screenshot({path:'.work/'+name+'.jpg',quality:91})
 await p.goto(base+'?v=3')
 await p.waitForSelector('#school')
 await p.waitForTimeout(800)
 assert.equal(await p.textContent('#school'),'邯郸校区')
 if(!live)await p.screenshot({path:'cover.jpg',quality:92})
 for(const [k,c] of Object.entries(campuses)){
  await p.click('.geography [data-school="'+k+'"]')
  assert.equal(await p.textContent('#school'),c.name+'校区')
  assert.equal(await p.getAttribute('#watch','href'),'?campus='+k+'&tour=1')
  assert.equal(await p.getAttribute('.filmstrip [aria-pressed=true]','data-school'),k)
 }
 for(const [width,height] of [[320,568],[375,667],[390,844]]){
  await p.setViewportSize({width,height})
  await p.waitForSelector('#atlas',{state:'hidden'})
  assert(await p.locator('#landing').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight))
 }
 await p.click('#atlasToggle')
 await capture('atlas')
 await p.click('.geography [data-school=jiangwan]')
 await p.waitForSelector('#atlas',{state:'hidden'})
 assert.equal(await p.textContent('#school'),'江湾校区')
 await p.click('.filmstrip [data-school=handan]')
 await p.waitForTimeout(700)
 if(!live)await p.screenshot({path:'cover-mobile.jpg',quality:91})
 assert.equal(await p.textContent('#stops'),'光华楼')
 await p.click('#watch')
 for(const [k,shots] of Object.entries(trails)){
  if(k!=='handan'){
   await p.setViewportSize({width:1200,height:760})
   await p.goto(base+'?campus='+k+'&tour=1')
  }
  await p.waitForSelector('#loading[hidden]',{state:'attached'})
  await p.click('#playback')
  if(k==='handan')assert.deepEqual(await p.locator('.chapter').evaluateAll(els=>els.map(e=>e.lastChild.textContent)),['正面仰望','侧面升空','双塔夜景'])
  assert.equal(await p.getAttribute('#playback','title'),'继续')
  for(const [i,[label]] of shots.entries()){
   await p.locator('.chapter').nth(i).click()
   await p.waitForFunction(n=>document.querySelectorAll('.chapter')[n].getAttribute('aria-current')==='true',i)
   assert.equal(await p.textContent('#landmark'),k==='handan'?'光华楼':label)
   await capture('movie-'+k+i)
  }
  await p.click('#playback')
  await p.waitForFunction(()=>parseFloat(document.querySelector('.chapter[aria-current=true]').style.getPropertyValue('--progress'))>0)
  if(k==='handan'){
   await p.click('#shootHere')
   assert.equal(await p.textContent('#shotName'),'光草上的双塔')
   assert.equal(await p.textContent('#time'),'20:00')
   await p.click('#photoExit')
  }else await p.click('#leaveFilm')
  await p.click('#campus')
  await p.click('.quickLinks a:first-child')
  await p.waitForSelector('#landing:visible')
  assert.equal(await p.textContent('#school'),campuses[k].name+'校区')
  console.log(k,'tour, chapters and return OK')
 }
 assert.deepEqual(errors,[])
 console.log('Cover, map and mobile OK')
}finally{await browser.close()}
