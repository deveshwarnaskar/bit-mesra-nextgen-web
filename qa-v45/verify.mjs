import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v45');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9269;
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



const report={errors,viewports:[]};const previous=JSON.parse(fs.readFileSync('qa-v44/verification.json','utf8'));
async function sectionMetrics(){return evaluate(()=>[...document.querySelectorAll('.v9-site>section')].filter(e=>e.id!=='welcome'&&!e.classList.contains('v9-cinema')).map(e=>({id:e.id,height:e.offsetHeight,links:[...e.querySelectorAll('a')].map(a=>a.getAttribute('href'))})));}
async function sectionShot(selector,name){await evaluate(s=>document.querySelector(s).scrollIntoView({block:'start',behavior:'instant'}),selector);await pause(850);
 const clip=await evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:0,y:r.y+scrollY,width:innerWidth,height:r.height,scale:1};},selector);
 const r=await send('Page.captureScreenshot',{format:'jpeg',quality:86,captureBeyondViewport:true,clip});fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(r.data,'base64'));}
async function marqueeMetrics(){return evaluate(()=>{const root=document.querySelector('.v45-logo-window'),track=root.querySelector('.v45-logo-track'),r=root.getBoundingClientRect(),groups=[...root.querySelectorAll('ul')],s=getComputedStyle(track);return{count:groups[0].children.length,duplicates:groups[1].children.length,names:[...groups[0].querySelectorAll('img')].map(i=>i.alt),loaded:[...root.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0),groupWidths:groups.map(g=>g.getBoundingClientRect().width),groupTops:groups.map(g=>g.getBoundingClientRect().y),height:r.height,width:r.width,overflow:getComputedStyle(root).overflowX,visible:root.dataset.visible,state:s.animationPlayState,animation:s.animationName,transform:s.transform,duplicateHidden:groups[1].getAttribute('aria-hidden')==='true'&&groups[1].inert,offset:getComputedStyle(groups[0].children[0]).offsetPath};});}
async function settle(){await evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));}
try{await connect();await send('Page.enable');await send('Runtime.enable');
 for(const[width,height]of[[1534,750],[1366,650],[1024,768],[390,844],[320,740]]){
  await viewport(width,height);await load('http://127.0.0.1:3500/',true);const original=await sectionMetrics();
  assert.equal(await evaluate(()=>document.querySelectorAll('.v45-recruiters,.v42-portrait').length),0);
  await load('http://127.0.0.1:3501/');const next=await sectionMetrics();const prior=previous.viewports.find(v=>v.width===width);
  for(let i=0;i<next.length;i++){assert.equal(next[i].id,original[i].id);assert.deepEqual(next[i].links,original[i].links);if(!['admissions','programmes'].includes(next[i].id))assert.equal(next[i].height,original[i].height);}
  const sizes=Object.fromEntries(['admissions','programmes'].map(id=>{const compact=original.find(s=>s.id===id).height,current=next.find(s=>s.id===id).height,priorHeight=prior.sizes[id].current;return[id,{compact,previous:priorHeight,current,reduction:priorHeight-current}];}));
  for(const item of Object.values(sizes)){assert(item.current>item.compact,JSON.stringify(sizes));assert(item.current<item.previous,JSON.stringify(sizes));}
  assert(sizes.programmes.reduction>sizes.admissions.reduction);
  const photoHeight=await evaluate(()=>document.querySelector('.v9-programme-photo').offsetHeight);assert(photoHeight<=(width<=760?170:270));
  await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('.v45-logo-window').scrollIntoView({block:'center',behavior:'instant'});});
  await until(()=>document.querySelector('.v45-logo-window').dataset.visible==='true','marquee visible');await until(()=>[...document.querySelectorAll('.v45-logo-window img')].every(i=>i.complete&&i.naturalWidth>0),'local logos');
  const first=await marqueeMetrics();assert.equal(first.count,24);assert.equal(first.duplicates,24);assert.equal(new Set(first.names).size,24);assert(first.duplicateHidden);assert(first.loaded);assert.equal(first.offset,'none');assert.equal(first.state,'running');assert(Math.abs(first.groupWidths[0]-first.groupWidths[1])<1);assert.equal(first.groupTops[0],first.groupTops[1]);assert(first.height<100);
  await pause(700);const moved=await marqueeMetrics();assert.notEqual(moved.transform,first.transform);
  await evaluate(()=>document.querySelector('.v45-logo-toolbar button').click());await pause(100);const stopped=await marqueeMetrics();assert.equal(stopped.state,'paused');await pause(100);assert.equal((await marqueeMetrics()).transform,stopped.transform);await evaluate(()=>document.querySelector('.v45-logo-toolbar button').click());
  assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v42-portrait img')).maskImage),'none');
  await sectionShot('.v45-recruiters','new-logo-chain-'+width);await sectionShot('#welcome','new-welcome-'+width);await sectionShot('#admissions','new-admissions-'+width);await sectionShot('#programmes','new-programmes-'+width);
  assert.equal((await marqueeMetrics()).state,'paused');
  report.viewports.push({width,height,sizes,photoHeight,marquee:moved});
 }
 // Compare the visible logos immediately before/after the loop boundary.
 await viewport(1366,650);await load('http://127.0.0.1:3501/');await evaluate(()=>document.querySelector('.v45-logo-window').scrollIntoView({block:'center',behavior:'instant'}));await pause(200);
 const visible=()=>{const root=document.querySelector('.v45-logo-window'),r=root.getBoundingClientRect();return[...root.querySelectorAll('li')].map(e=>{const i=e.querySelector('img'),b=e.getBoundingClientRect();return{id:i.src.split('/').pop(),x:b.x-r.x,right:b.right-r.x};}).filter(e=>e.right>0&&e.x<r.width).sort((a,b)=>a.x-b.x);};
 await evaluate(()=>{const a=document.querySelector('.v45-logo-track').getAnimations()[0];a.pause();a.currentTime=124999;});await settle();const before=await evaluate(visible);
 await evaluate(()=>document.querySelector('.v45-logo-track').getAnimations()[0].currentTime=0);await settle();const after=await evaluate(visible);assert.equal(before.length,after.length);for(let i=0;i<before.length;i++){assert.equal(before[i].id,after[i].id);assert(Math.abs(before[i].x-after[i].x)<1);}report.seam={before,after};
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load('http://127.0.0.1:3501/');await evaluate(()=>document.querySelector('.v45-logo-window').scrollIntoView({block:'center',behavior:'instant'}));await pause(200);
 const reduced=await marqueeMetrics();assert.equal(reduced.animation,'none');assert.equal(reduced.overflow,'auto');assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v45-logo-group[aria-hidden]')).display),'none');report.reduced=reduced;await screenshot('new-chain-reduced-motion');assert.equal(errors.length,0);report.pass=true;
 console.log(JSON.stringify({pass:true,viewports:report.viewports.map(v=>({width:v.width,sizes:v.sizes,photoHeight:v.photoHeight,logos:v.marquee.count})),seam:true,errors}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
