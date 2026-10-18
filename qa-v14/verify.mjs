import{chromium}from'playwright';import fs from'node:fs';import assert from'node:assert/strict';
const dir='C:/Users/DELL/bit-mesra-preview-v11/qa-v14';const baseline=JSON.parse(fs.readFileSync(dir.replace('14','13')+'/baseline.json'));
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:1440,height:1000}});const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.goto('http://127.0.0.1:3500/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
assert.deepEqual(await p.locator('video source').evaluateAll(es=>es.map(e=>e.src)),baseline[0].media);
const homeSections=await p.locator('main section').evaluateAll(es=>es.map(e=>({id:e.id,height:e.getBoundingClientRect().height,width:e.getBoundingClientRect().width,background:getComputedStyle(e).backgroundColor})));
homeSections.forEach((s,i)=>{assert.equal(s.background,baseline[0].sections[i].background,s.id+' palette');if(!['campuses','events','happenings'].includes(s.id)){assert.equal(s.height,baseline[0].sections[i].height,s.id+' height');assert.equal(s.width,baseline[0].sections[i].width,s.id+' width');}});
await p.locator('#campuses').scrollIntoViewIfNeeded();await p.waitForTimeout(1000);
for(const [index,name]of['Mesra','Patna','Jaipur','Deoghar','Noida','Kolkata'].entries()){
 await p.getByRole('button',{name,exact:true}).click();await p.waitForTimeout(950);
 const selected=p.locator('.v14-campus-postcard[data-selected="true"]');assert.equal(await selected.count(),1);
 assert((await selected.getAttribute('href')).endsWith(index===5?'groups-14':'groups-'+(index+1)));
 assert.equal(await p.locator('.v14-campus-postcard:not([inert])').count(),1);
 assert.equal(await selected.locator('span').evaluate(e=>getComputedStyle(e).color),'rgb(0, 48, 73)');
}
await p.getByRole('button',{name:'Next campus',exact:true}).click();assert.equal(await p.getByRole('button',{name:'Mesra',exact:true}).getAttribute('aria-pressed'),'true');
await p.getByRole('button',{name:'Previous campus',exact:true}).click();assert.equal(await p.getByRole('button',{name:'Kolkata',exact:true}).getAttribute('aria-pressed'),'true');
await p.getByRole('button',{name:'Mesra',exact:true}).click();
await p.locator('#events').scrollIntoViewIfNeeded();await p.waitForTimeout(1200);
const firstTrack=p.locator('.v14-gallery-track').first();await p.getByRole('button',{name:'Next events',exact:true}).click();await p.waitForTimeout(800);assert(await firstTrack.evaluate(e=>e.scrollLeft)>20);
await p.getByRole('button',{name:'Previous events',exact:true}).click();await p.waitForTimeout(800);assert(await firstTrack.evaluate(e=>e.scrollLeft)<3);
await firstTrack.focus();await firstTrack.press('ArrowRight');await p.waitForTimeout(800);assert(await firstTrack.evaluate(e=>e.scrollLeft)>20);
await firstTrack.evaluate(e=>e.scrollLeft=0);const depth=p.locator('.v14-gallery-depth').first();await depth.hover({position:{x:30,y:30}});assert.notEqual(await depth.evaluate(e=>e.style.getPropertyValue('--ry')),'');
const light=p.locator('#events>.v12-aurora');const before=await light.evaluate(e=>({position:getComputedStyle(e,'::before').backgroundPosition,transform:getComputedStyle(e,'::before').transform}));await p.waitForTimeout(1500);const after=await light.evaluate(e=>({position:getComputedStyle(e,'::before').backgroundPosition,transform:getComputedStyle(e,'::before').transform}));assert.notDeepEqual(before,after);
for(const name of['Vlog','Gallery','Blog']){await p.getByRole('tab',{name,exact:true}).click();await p.waitForTimeout(1000);assert.equal(await p.getByRole('tabpanel').getAttribute('aria-labelledby'),'tab-'+name);assert((await p.getByRole('tabpanel').locator('.v14-gallery-entry').count())>0);}
await p.getByRole('tab',{name:'Blog',exact:true}).press('ArrowRight');assert.equal(await p.getByRole('tab',{name:'Vlog',exact:true}).getAttribute('aria-selected'),'true');await p.getByRole('tab',{name:'Blog',exact:true}).click();
const shared=[];for(const id of['events','happenings']){await p.locator('#'+id).scrollIntoViewIfNeeded();await p.waitForTimeout(300);shared.push(await p.locator('#'+id+' .v14-gallery-entry').first().evaluate(e=>getComputedStyle(e).animationName));}assert(shared.every(x=>x==='v14-card-arrive'));
for(const name of['welcome','campuses','events','happenings']){await p.locator('#'+name).scrollIntoViewIfNeeded();await p.waitForTimeout(1500);await p.locator('#'+name).screenshot({path:dir+'/'+name+'-desktop.jpg',quality:85});}
const responsive=[];
for(const width of[1920,1440,1024,768,390]){
 await p.setViewportSize({width,height:950});
 await p.goto('http://127.0.0.1:3500/',{waitUntil:'networkidle'});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'home overflow '+width);
 for(const name of['campuses','events','happenings']){await p.locator('#'+name).scrollIntoViewIfNeeded();await p.waitForTimeout(500);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+' overflow '+width);if(width===390){await p.waitForTimeout(800);await p.locator('#'+name).screenshot({path:dir+'/'+name+'-mobile.jpg',quality:85});}}
 responsive.push({width,overflow:false});
}
await p.getByRole('button',{name:'Next events',exact:true}).click();await p.waitForTimeout(800);assert(await p.locator('.v14-gallery-track').first().evaluate(e=>e.scrollLeft)>20);
await p.emulateMedia({reducedMotion:'reduce'});assert((await p.locator('.v12-aurora').evaluateAll(es=>es.map(e=>getComputedStyle(e,'::before').animationName))).every(n=>n==='none'));assert((await p.locator('.v14-gallery-entry').evaluateAll(es=>es.map(e=>getComputedStyle(e).animationName))).every(n=>n==='none'));
await p.emulateMedia({reducedMotion:'no-preference'});await p.setViewportSize({width:1440,height:1000});
const inner=[];for(const old of baseline.slice(1)){await p.goto('http://127.0.0.1:3500'+old.route,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);const now=await p.evaluate(()=>({height:document.documentElement.scrollHeight,width:document.documentElement.scrollWidth,text:document.querySelector('main').innerText}));assert.deepEqual(now,{height:old.height,width:old.width,text:old.text},old.route+' baseline');inner.push(old.route);}
assert.equal(errors.length,0,errors.join('\n'));fs.writeFileSync(dir+'/verification.json',JSON.stringify({homeSections,responsive,innerPagesUnchanged:inner,videoUnchanged:true,campusSelectors:true,campusWrap:true,sharedCardAnimation:true,galleryArrowsAndKeyboard:true,pointerTilt:true,lightMoves:{before,after},tabs:true,reducedMotion:true,pageErrors:errors},null,2));await b.close();console.log('PASS: campus controls, shared galleries, live lights, tabs, responsive widths, reduced motion and seven inner-page baselines.');