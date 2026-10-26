import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-vercel-20261026');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9271;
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





const report={sourceCommit:'78013756fc53986d76b9e1028de3c31d7f4c4910',errors,checks:[],urls:{original:'https://bit-mesra-original.vercel.app/',new:'https://bit-mesra-new.vercel.app/'}};
async function click(selector){const p=await evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};},selector);for(const type of ['mouseMoved','mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type,...p,...(type==='mouseMoved'?{}:{button:'left',clickCount:1})});await pause(150);}
async function record(variant,width){const m=await evaluate(()=>({url:location.href,title:document.title,new:!!document.querySelector('.v41-site-new'),video:document.querySelectorAll('video').length,pads:document.querySelectorAll('.v10-pad-face').length,announcements:document.querySelectorAll('.v9-announcement').length,overflow:document.documentElement.scrollWidth-innerWidth,heroImageLoaded:!!document.querySelector('.v11-opening-slide.is-current img')?.naturalWidth,brand:new URL(document.querySelector('header .brand').href).host}));assert.equal(m.new,variant==='new');assert(m.title.startsWith(variant==='new'?'New prototype':'Original prototype'));assert.equal(m.overflow,0);assert(m.heroImageLoaded);assert.equal(m.video,variant==='new'?0:1);assert.equal(m.pads,variant==='new'?0:3);assert.equal(m.announcements,variant==='new'?0:1);report.checks.push({variant,width,...m});}
try{
 await connect();await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 ws.addEventListener('message',e=>{const v=JSON.parse(e.data);if(v.method==='Network.responseReceived'&&v.params.response.status>=400){report.networkErrors??=[];report.networkErrors.push({url:v.params.response.url,status:v.params.response.status});}});
 await viewport(1366,750);await load(report.urls.original,true);await until(()=>document.querySelector('.v11-opening-slide.is-current img')?.naturalWidth>0,'original hero image',30000);await record('original',1366);await screenshot('original-live-slideshow');
 await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';const e=document.querySelector('#campus-film'),h=document.querySelector('header').getBoundingClientRect().height;const start=e.getBoundingClientRect().top+scrollY-h,end=e.getBoundingClientRect().top+scrollY+e.offsetHeight-innerHeight;scrollTo({top:start+(end-start)*.98,behavior:'instant'});});await until(()=>!document.querySelector('video').seeking&&document.querySelector('video').currentTime>9.9,'remote campus film seek',30000);await pause(500);await screenshot('original-live-campus');
 report.video=await evaluate(()=>({src:document.querySelector('video').currentSrc,time:document.querySelector('video').currentTime,ready:document.querySelector('video').readyState}));
 for(const[width,height]of[[1366,750],[390,844]]){
  await viewport(width,height);await load(report.urls.new);await until(()=>document.querySelector('.v11-opening-slide.is-current img')?.naturalWidth>0,'new hero image',30000);await record('new',width);await screenshot('new-live-slideshow-'+width);
  const active=await evaluate(()=>Number(document.querySelector('.v11-opening-slideshow').dataset.slide));await click('[aria-label="Next photograph"]');assert.equal(await evaluate(()=>Number(document.querySelector('.v11-opening-slideshow').dataset.slide)),(active+1)%7);
  await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('#welcome').scrollIntoView({block:'start',behavior:'instant'});});await until(()=>document.querySelector('.v42-portrait img').naturalWidth>0,'portrait',30000);await pause(900);await screenshot('new-live-welcome-'+width);
  await evaluate(()=>document.querySelector('.v9-stats').scrollIntoView({block:'center',behavior:'instant'}));await until(()=>document.querySelector('.v9-stats').dataset.counting==='complete','counts');
  const numbers=await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent));assert(numbers.includes('₹30 Cr+'));assert.equal(await evaluate(()=>document.querySelectorAll('.v45-logo-group[aria-label] img').length),24);
  await evaluate(()=>document.querySelector('#programmes').scrollIntoView({block:'start',behavior:'instant'}));await pause(900);await until(()=>[...document.querySelectorAll('.v9-programme-photo img')].every(i=>i.complete&&i.naturalWidth>0),'program images',30000);
  const frames=await evaluate(()=>[...document.querySelectorAll('.v9-programme-photo')].map(e=>{const r=e.getBoundingClientRect();return{width:r.width,height:r.height};}));assert(frames.every(r=>Math.abs(r.width/r.height-2)<.01));assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);report.checks.push({variant:'new',width,numbers,frames});await screenshot('new-live-programmes-'+width);
 }
 assert.equal(errors.length,0);report.warnings=(report.networkErrors||[]).filter(e=>e.status===404&&e.url.endsWith('/favicon.ico'));assert.equal((report.networkErrors||[]).filter(e=>!report.warnings.includes(e)).length,0);report.pass=true;console.log(JSON.stringify({pass:true,urls:report.urls,checks:report.checks,video:report.video}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
