import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {blocked,places,find} from '../src/world.js'
const route=JSON.parse(readFileSync('src/main.js','utf8').split('const handanRoute=')[1].split('\n')[0])
for(let i=1;i<route.length;i++){
 const [x,z]=route[i-1], [u,v]=route[i]
 const samples=Math.ceil(Math.hypot(x-u,z-v)*2)
 for(let j=0;j<=samples;j++){
  assert(!blocked(x+(u-x)*j/samples,z+(v-z)*j/samples),'Obstacle on segment '+i)
 }
}
console.log(places.length,'places',new Set(places.map(b=>b.n)).size,'distinct names')
for(const name of ['相辉堂','光华楼','老校门','燕园','曦园','正大体育馆'])assert(find(name))
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e)})
 page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,600));if(m.type()==='error')errors.push(m.text())})
 await page.goto(pathToFileURL('index.html').href+'?campus=handan')
 await page.waitForSelector('#loading[hidden]',{state:'attached',timeout:25000})
 const shot=async name=>{await page.waitForTimeout(1100);await page.screenshot({path:name+'.jpg',quality:91})}
 const click=id=>page.locator('#'+id).click({timeout:10000})
 await shot('preview')
 console.log(await page.locator('.marker:visible').allTextContents())
 if(process.argv.includes('quick'))process.exitCode=errors.length
 else{
 await page.mouse.click(810,320)
 assert.equal(await page.textContent('#name'),'光华楼')
 await click('home')
 await click('tags');assert.ok(await page.locator('#labels').isHidden());await click('tags')
 await click('plan');await shot('plan')
 await page.fill('#search','相辉堂');await page.press('#search','Enter')
 assert.equal(await page.textContent('#name'),'相辉堂')
 await click('front');await shot('hall')
 await click('home');await page.waitForTimeout(1200);await click('walk');await shot('walk')
 await page.keyboard.down('w');await page.waitForTimeout(500);await page.keyboard.up('w')
 await click('exit');await click('tour');await page.waitForTimeout(1500);await click('pause')
 assert.ok(Number(await page.inputValue('#progress'))>0)
 await click('exit');await click('light')
 await page.getByText('夜晚',{exact:true}).click();await click('light');await shot('night')
 await page.setViewportSize({width:390,height:844});await page.reload();await page.waitForSelector('#loading[hidden]',{state:'attached'});await shot('mobile')
 await page.locator('.marker.main:visible').click({timeout:5000});await shot('mobile-detail')
 await click('near');assert.ok(await page.locator('#stick').isVisible());await click('exit')
 assert.equal(errors.length,0)
 console.log('All checks passed.')
 }
}finally{await browser.close()}
