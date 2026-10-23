import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v41');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9264;
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
 '--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}/chrome-profile`,
 '--no-first-run','--no-default-browser-check','--disable-background-networking','--hide-scrollbars','about:blank'
],{windowsHide:true,stdio:'ignore'});
let ws,seq=0;const pending=new Map(),errors=[];
async function connect(){
 for(let n=0;n<100;n++){
  try{const tabs=await(await fetch(`http://127.0.0.1:${port}/json/list`)).json();
   const tab=tabs.find(t=>t.type==='page');if(!tab){await pause(100);continue;}
   ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
   ws.onmessage=e=>{const v=JSON.parse(e.data);if(v.id){const p=pending.get(v.id);pending.delete(v.id);if(v.error)p?.reject(v.error);else p?.resolve(v.result);}
    else if(v.method==='Runtime.exceptionThrown')errors.push(v.params.exceptionDetails.exception?.description||v.params.exceptionDetails.text);};return;
  }catch{await pause(100);}
 }throw Error('Headless Chrome did not start');
}
function send(method,params={}){return new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}));});}
async function evaluate(fn,arg){const expression=typeof fn==='string'?fn:`(${fn.toString()})(${JSON.stringify(arg)})`;
 const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
 if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value;}
async function until(fn,label,limit=15000){const start=Date.now();while(Date.now()-start<limit){if(await evaluate(fn))return;await pause(80);}throw Error('Timed out: '+label);}
async function viewport(width,height){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});}
async function load(url,film=false){await send('Page.navigate',{url});await until(()=>!!document.querySelector('.v9-site')&&document.readyState==='complete','page');await evaluate(()=>document.fonts.ready);await until(()=>document.querySelector('.bit-guide')?.dataset.introAnchor==='true','hydration');if(film)await until(()=>document.querySelector('video')?.readyState>=2,'film',30000);await pause(500);}
async function screenshot(name){const r=await send('Page.captureScreenshot',{format:'jpeg',quality:85,captureBeyondViewport:false});fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(r.data,'base64'));}



const report={errors,viewports:[]};
async function click(selector){const p=await evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};},selector);for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,...p,...(type==='mouseMoved'?{}:{button:'left',clickCount:1})});await pause(120);}
async function metrics(){return evaluate(()=>{
 const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
 return{title:document.title,new:!!document.querySelector('.v41-site-new'),video:document.querySelectorAll('video').length,pads:document.querySelectorAll('.v10-pad-face').length,announcement:document.querySelectorAll('.v9-announcement').length,heroNotices:document.querySelectorAll('.v17-hero-notices').length,overflow:document.documentElement.scrollWidth-innerWidth,
 hero:rect('.v9-cinema'),stage:rect('.v9-cinema-stage'),apply:rect('.v9-opening-bottom .v9-cta'),opening:rect('.v9-opening'),robot:rect('.bit-guide-trigger'),welcome:rect('#welcome'),headerBottom:document.querySelector('header').getBoundingClientRect().bottom,
 stagePosition:getComputedStyle(document.querySelector('.v9-cinema-stage')).position,sections:[...document.querySelectorAll('.v9-site>section')].filter(e=>!e.classList.contains('v9-cinema')).map(e=>({id:e.id,height:e.offsetHeight,links:[...e.querySelectorAll('a')].map(a=>a.getAttribute('href'))})),
 filmRequests:performance.getEntriesByType('resource').filter(e=>e.name.includes('campus-blueprint-v23')).map(e=>e.name)};
});}
function sameRect(a,b,label){for(const k of ['x','y','width','height'])assert(Math.abs(a[k]-b[k])<1,label+' '+k+': '+a[k]+' / '+b[k]);}
function robotBounds(m,w,h){assert(m.robot.x>=0&&m.robot.y>=m.headerBottom&&m.robot.right<=w&&m.robot.bottom<=h,JSON.stringify(m.robot));}
async function chat(w,h){await click('.bit-guide-trigger');const r=await evaluate(()=>{const r=document.querySelector('.bit-guide-panel').getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom,header:document.querySelector('header').getBoundingClientRect().bottom};});assert(r.x>=0&&r.y>=r.header&&r.right<=w&&r.bottom<=h,JSON.stringify(r));assert.equal(await evaluate(()=>document.activeElement.id),'bit-guide-input');await click('[aria-label="Close chat"]');}
try{await connect();await send('Page.enable');await send('Runtime.enable');
for(const[width,height]of[[1366,650],[1534,750],[390,844]]){
 await viewport(width,height);await load('http://127.0.0.1:3500/',true);
 const m={width,height,original:await metrics()};assert(!m.original.new);assert.equal(m.original.video,1);assert.equal(m.original.pads,3);assert.equal(m.original.announcement,1);assert(m.original.title.startsWith('Original prototype'));await screenshot('original-slideshow-'+width);
 await evaluate(()=>{const e=document.querySelector('#campus-film'),h=document.querySelector('header').getBoundingClientRect().height;const start=e.getBoundingClientRect().top+scrollY-h,end=e.getBoundingClientRect().top+scrollY+e.offsetHeight-innerHeight;document.documentElement.style.scrollBehavior='auto';scrollTo({top:start+(end-start)*.98,behavior:'instant'});});await pause(900);await until(()=>!document.querySelector('video').seeking&&document.querySelector('video').currentTime>9.9,'original final campus');
 assert.equal(await evaluate(()=>document.querySelector('#campus-film').dataset.reveal),'true');await screenshot('original-campus-'+width);
 await load('http://127.0.0.1:3501/');m.new=await metrics();assert(m.new.title.startsWith('New prototype'));assert(m.new.new);assert.equal(m.new.video,0);assert.equal(m.new.pads,0);assert.equal(m.new.announcement,0);assert.equal(m.new.heroNotices,1);assert.equal(m.new.filmRequests.length,0);assert.equal(m.new.stagePosition,'relative');assert.equal(m.new.overflow,0);
 assert.deepEqual(m.new.sections,m.original.sections);sameRect(m.original.apply,m.new.apply,'Apply');sameRect(m.original.opening,m.new.opening,'opening');sameRect(m.original.stage,m.new.stage,'photo canvas');
 assert(Math.abs(m.new.hero.bottom-height)<1);assert(Math.abs(m.new.welcome.y-m.new.hero.bottom)<1);assert.equal(await evaluate(()=>document.querySelector('.v9-site>section:nth-of-type(2)').id),'welcome');
 robotBounds(m.new,width,height);assert(Math.abs(m.new.apply.y-m.new.robot.bottom-10)<1);await screenshot('new-slideshow-'+width);await chat(width,height);
 const active=await evaluate(()=>Number(document.querySelector('.v11-opening-slideshow').dataset.slide));await click('[aria-label="Next photograph"]');assert.equal(await evaluate(()=>Number(document.querySelector('.v11-opening-slideshow').dataset.slide)),(active+1)%7);await click('[aria-label="Previous photograph"]');assert.equal(await evaluate(()=>Number(document.querySelector('.v11-opening-slideshow').dataset.slide)),active);
 await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';scrollTo({top:108,behavior:'instant'});});await pause(300);m.oneScroll=await metrics();assert(Math.abs(m.new.hero.y-m.oneScroll.hero.y-108)<1);assert(Math.abs(m.new.stage.y-m.oneScroll.stage.y-108)<1);assert.equal(m.oneScroll.video,0);await screenshot('new-one-scroll-'+width);
 await evaluate(()=>document.querySelector('#welcome').scrollIntoView({block:'start',behavior:'instant'}));await pause(800);m.welcome=await metrics();robotBounds(m.welcome,width,height);assert.equal(await evaluate(()=>document.querySelector('#slideshow-hero').dataset.guideIntro),'false');await screenshot('new-welcome-'+width);await chat(width,height);
 await evaluate(()=>{document.querySelector('#research').scrollIntoView({block:'center',behavior:'instant'});document.querySelector('#research-tab-areas').click();});await pause(700);assert.equal(await evaluate(()=>document.querySelector('#research-areas').hidden),false);await evaluate(()=>document.querySelector('#research-tab-grants').click());await pause(250);assert.equal(await evaluate(()=>document.querySelector('#research-grants').hidden),false);
 assert.equal(await evaluate(()=>new URL(document.querySelector('header .brand').href).port),'3501');report.viewports.push(m);
}
for(const [path,isNew]of[['original',false],['new',true]]){await load('http://127.0.0.1:3500/'+path,!isNew);assert.equal((await metrics()).new,isNew);}
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load('http://127.0.0.1:3501/');
report.reduced=await evaluate(()=>({photo:getComputedStyle(document.querySelector('.v11-opening-slide.is-current')).display,opening:getComputedStyle(document.querySelector('.v9-opening')).display,controls:getComputedStyle(document.querySelector('.v17-slide-controls')).display,fallback:!!document.querySelector('.v11-reduced-campus'),video:!!document.querySelector('video')}));assert(!report.reduced.fallback&&!report.reduced.video);assert.notEqual(report.reduced.photo,'none');assert.notEqual(report.reduced.opening,'none');assert.notEqual(report.reduced.controls,'none');await screenshot('new-reduced-motion');
assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,viewports:report.viewports.map(v=>({width:v.width,originalVideos:v.original.video,newVideos:v.new.video,originalWelcome:v.original.welcome.y,newWelcome:v.new.welcome.y,sharedSections:v.new.sections.length})),reduced:report.reduced}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
