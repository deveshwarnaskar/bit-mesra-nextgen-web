import{chromium}from'playwright';import fs from'node:fs';import assert from'node:assert/strict';
const dir='C:/Users/DELL/bit-mesra-preview-v11/qa-v13';
const baseline=JSON.parse(fs.readFileSync(dir+'/baseline.json'));
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:1440,height:1000}});const result=[];const errors=[];
p.on('pageerror',e=>errors.push(e.message));
for(const old of baseline){
 await p.goto('http://127.0.0.1:3500'+old.route,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
 const now=await p.evaluate(()=>({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,text:document.querySelector('main').innerText,sections:[...document.querySelectorAll('main section')].map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height,background:getComputedStyle(e).backgroundColor})),media:[...document.querySelectorAll('video source')].map(e=>e.src)}));
 const expected={...old};delete expected.route;expected.sections=expected.sections.map(({className,...x})=>x);
 assert.deepEqual(now,expected,'Content/geometry changed on '+old.route);
 const flows=await p.locator('.v12-aurora').evaluateAll(es=>es.map(e=>({variant:e.dataset.variant,hidden:e.getAttribute('aria-hidden'),pointer:getComputedStyle(e).pointerEvents})));
 assert(flows.length>0);assert(flows.every(x=>x.hidden==='true'&&x.pointer==='none'));
 result.push({route:old.route,baselineUnchanged:true,flows});
 if(old.route!=='/'){
  const target=p.locator('.v13-content-flow').first();await target.scrollIntoViewIfNeeded();await p.waitForTimeout(600);
  await p.screenshot({path:dir+'/'+old.route.replace(/[^a-z0-9]/gi,'-')+'.jpg',quality:82});
 }
}
await p.goto('http://127.0.0.1:3500/',{waitUntil:'networkidle'});
for(const [name,selector]of[['welcome','.v9-welcome'],['research','.v9-research'],['events','.v9-events'],['happenings','.v9-happenings'],['notices','.v9-notice-panel']]){
 const target=p.locator(selector);await target.scrollIntoViewIfNeeded();await p.waitForTimeout(1100);
 await target.screenshot({path:dir+'/home-'+name+'.jpg',quality:85});
}
const active=await p.locator('.v12-aurora').evaluateAll(es=>es.map(e=>({active:e.dataset.active,play:getComputedStyle(e,'::before').animationPlayState})));
assert(active.some(e=>e.active==='false'&&e.play==='paused'));assert(active.some(e=>e.active==='true'&&e.play==='running'));
await p.emulateMedia({reducedMotion:'reduce'});
assert((await p.locator('.v12-aurora').evaluateAll(es=>es.map(e=>getComputedStyle(e,'::before').animationName))).every(x=>x==='none'));
await p.emulateMedia({reducedMotion:'no-preference'});
const responsive=[];
for(const width of[1920,1440,1024,768,390]){
 await p.setViewportSize({width,height:950});
 for(const route of['/','/about','/search?q=admission','/content/node-14']){
  await p.goto('http://127.0.0.1:3500'+route,{waitUntil:'networkidle'});
  const overflow=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);assert(!overflow,route+' overflow '+width);
  responsive.push({width,route,overflow});
 }
 if(width===390){await p.goto('http://127.0.0.1:3500/',{waitUntil:'networkidle'});await p.locator('.v9-events').scrollIntoViewIfNeeded();await p.waitForTimeout(800);await p.screenshot({path:dir+'/mobile-events.jpg',quality:85});}
}
assert.equal(errors.length,0,errors.join('\n'));
fs.writeFileSync(dir+'/verification.json',JSON.stringify({routes:result,responsive,active,reducedMotion:true,pageErrors:errors},null,2));
await b.close();console.log('PASS: eight route baselines, twenty responsive checks, decorative accessibility, offscreen pause and reduced motion.');