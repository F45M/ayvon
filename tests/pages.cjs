const {chromium}=require('playwright')
const fs=require('node:fs'),path=require('node:path'),http=require('node:http')
const assert=require('node:assert/strict')
const root=path.resolve(__dirname,'../dist')
const files=fs.readdirSync(root).filter(f=>f.endsWith('.html')).sort()
const xml=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8')
assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname.split('/').pop()).sort(),files)
const mime={css:'text/css',js:'text/javascript',webp:'image/webp',svg:'image/svg+xml',ttf:'font/ttf',html:'text/html'}
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname)
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Content-Type',mime[file.split('.').pop()]||'application/octet-stream')
  fs.createReadStream(file).pipe(res)
})
const issues=[]
function monitor(p){
  p.setDefaultTimeout(4500)
  p.on('pageerror',e=>issues.push([p.url(),e.message]))
  p.on('console',m=>{if(m.type()==='error') issues.push([p.url(),m.text()])})
  p.on('response',r=>{if(!r.ok()) issues.push([r.url(),r.status()])})
}
async function audit(browser,base,width,ru){
  const p=await browser.newPage({viewport:{width,height:844},isMobile:width<700,hasTouch:width<700,reducedMotion:'reduce'})
  monitor(p)
  await p.goto(base+'sitemap.html')
  if(ru){
    await p.click('.globe')
    await p.click('header [data-lang="1"]')
  }
  const links=await p.locator('main a').evaluateAll(nodes=>Array.from(new Set(nodes.map(a=>a.getAttribute('href')))).sort())
  assert.deepEqual(links,files.filter(f=>f!=='sitemap.html'))
  for(const file of files){
    await p.goto(base+file)
    const result=await p.evaluate(async()=>{
      await document.fonts.ready
      const all=sel=>Array.from(document.querySelectorAll(sel))
      window.scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'})
      return {
        sticky:document.querySelector('header').getBoundingClientRect().top===0 && !!document.elementFromPoint(2,2).closest('header'),
        lang:document.documentElement.lang,
        footer:document.querySelector('.footnote').innerText.replace(/\s+/g,' '),
        underlined:all('a,button').filter(el=>getComputedStyle(el).textDecorationLine.includes('underline')).length,
        overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
        titles:all('h1').length,
        upright:all('h1,h2,h3,h1 *,h2 *,h3 *').every(el=>getComputedStyle(el).fontStyle==='normal'),
        badImages:all('img').filter(el=>!el.naturalWidth).length,
        clipped:all('h1,.line,#categories,header .wrap,.tools,.gallery,.info,.buy,.plate').filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className||el.nodeName),
        links:all('a').map(a=>a.getAttribute('href'))
      }
    })
    assert.equal(result.lang,ru?'ru':'uz-Latn')
    assert.equal(result.footer,ru?'© 2026 AYVON Карта сайта':'© 2026 AYVON Sayt xaritasi')
    assert.equal(result.underlined,0)
    assert(result.sticky,'Header not visible at footer of '+file)
    assert.equal(result.titles,1)
    assert(result.upright,'Unexpected heading style on '+file)
    assert.equal(result.badImages,0)
    for(const f of result.links)assert(files.includes(f),file+' → '+f)
    if(result.overflow>0||result.clipped.length)issues.push([width,file,result.overflow,result.clipped])
  }
  console.log('Audited',files.length,'pages at',width)
  await p.close()
}
async function desktop(browser,base){
  const p=await browser.newPage({viewport:{width:1366,height:768},colorScheme:'dark'})
  monitor(p)
  await p.goto(base+'menu.html')
  await p.click('.globe')
  await p.click('[data-lang="1"]')
  await p.hover('[data-dish="0"]')
  await p.click('.buy-0 .add')
  await p.click('.buy-0 [data-step="1"]')
  await p.click('.buy-2 .add')
  await p.mouse.move(1,1)
  await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished.catch(()=>{}))))
  const shot=name=>p.screenshot({path:path.resolve(root,'../screenshots/desktop-'+name+'.png')})
  await shot('menu')
  for(const [width,height] of [[1024,768],[1280,720],[1366,768],[1536,864],[1920,1080],[2560,1440]]){
    await p.setViewportSize({width,height})
    assert(await p.evaluate(()=>{
      const rects=sel=>Array.from(document.querySelectorAll(sel),e=>e.getBoundingClientRect())
      const buttons=rects('#dishes .buy')
      const header=rects('header .brand,header nav,.globe,.theme,aside button,header .btn')
      return buttons.length===4 && buttons.every(r=>Math.abs(r.bottom-buttons[0].bottom)<1)
        && header.every((r,i)=>r.width && (!i||r.left>=header[i-1].right) && r.right<=innerWidth)
    }),'Menu alignment at '+width)
  }
  await p.setViewportSize({width:1280,height:720})
  await p.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
  const cart=await p.locator('aside button').boundingBox()
  assert(cart.y>=0 && cart.y+cart.height<100)
  await p.click('aside button')
  await p.click('[data-action=plan]')
  assert(await p.locator('dialog').evaluate(el=>el.scrollHeight<=el.clientHeight+1))
  await p.click('#day')
  await p.locator('dialog').evaluate(el=>el.scrollTop=el.scrollHeight)
  await p.click('dialog .close',{trial:true})
  assert(await p.evaluate(()=>document.querySelector('.close').getBoundingClientRect().top>=document.querySelector('dialog').getBoundingClientRect().top))
  await p.click('.quick-days button:last-child')
  await p.click('[data-time="20:00"]')
  await p.mouse.move(1,1)
  await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
  await shot('booking')
  await p.keyboard.press('Escape')
  await p.locator('aside button:focus').waitFor()
  await p.close()
  console.log('Desktop menu, header, calendar and booking passed')
}
async function motion(browser,base){
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,colorScheme:'dark'})
  monitor(p)
  const sel=s=>p.locator(s)
  await p.goto(base+'index.html')
  assert.equal(await sel('html').getAttribute('data-theme'),'dark')
  await p.waitForTimeout(1200)
  const cdp=await p.context().newCDPSession(p)
  const swipe=async y=>{
    for(const [index,x] of [310,268,202,160,80,0].entries()){
      await p.waitForTimeout(60)
      await cdp.send('Input.dispatchTouchEvent',{type:index===0?'touchStart':x?'touchMove':'touchEnd',touchPoints:x?[{x,y}]:[]})
    }
  }
  await p.tap('.globe')
  assert(await sel('#languages').isVisible())
  await p.tap('h1')
  assert(await sel('#languages').isHidden())
  await swipe(510)
  await p.waitForTimeout(750)
  assert.equal(await sel('.slide').getAttribute('href'),'qozon-kabob.html')
  await p.tap('.theme')
  await p.waitForSelector('html[data-theme="light"]:not(.switching)')
  await p.tap('#welcome a')
  await p.waitForSelector('#menu')
  await p.waitForTimeout(850)
  await p.tap('[data-category="1"]')
  await p.waitForSelector('[data-dish="4"]')
  assert(p.url().endsWith('salatlar.html'))
  await p.goBack()
  await p.waitForSelector('[data-dish="0"]')
  await p.waitForTimeout(720)
  const rect=await sel('#dishes img').first().boundingBox()
  await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2)
  await p.waitForSelector('.plate')
  await p.waitForTimeout(900)
  await swipe(230)
  await p.waitForURL(base+'qozon-kabob.html')
  await p.waitForTimeout(1000)
  await p.tap('.recipe .add')
  await p.goBack()
  await p.waitForSelector('.plate')
  await p.waitForSelector('aside button')
  await p.waitForTimeout(800)
  const cart=await sel('aside button').boundingBox()
  assert(Math.abs(cart.y+cart.height-844)<1)
  await p.tap('.hamburger')
  await p.waitForSelector('dialog[open]')
  assert.deepEqual(await sel('dialog nav a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
    ['index.html','menu.html','branches.html','story.html'])
  assert.equal(await sel('.footnote a').getAttribute('href'),'sitemap.html')
  await p.keyboard.press('Escape')
  await p.waitForSelector('.hamburger:focus')
  console.log('Theme, swipes, picture links, back and keyboard passed')
  await p.close()
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true})
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/'
  try{
    await Promise.all([motion(browser,base),desktop(browser,base)])
    await Promise.all([[320,true],[390,false],[768,true],[1280,true],[1440,false],[1920,true]].map(([width,ru])=>audit(browser,base,width,ru)))
    assert.deepEqual(issues,[])
  }finally{console.log(issues);await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
