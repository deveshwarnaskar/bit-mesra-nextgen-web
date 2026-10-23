import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v44');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9267;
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
async function sectionMetrics(){return evaluate(()=>[...document.querySelectorAll('.v9-site>section')].filter(e=>e.id!=='welcome'&&!e.classList.contains('v9-cinema')).map(e=>({id:e.id,height:e.offsetHeight,links:[...e.querySelectorAll('a')].map(a=>a.getAttribute('href'))})));}
async function sectionShot(selector,name){
 await evaluate(s=>document.querySelector(s).scrollIntoView({block:'start',behavior:'instant'}),selector);await pause(850);
 const clip=await evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:0,y:r.y+scrollY,width:innerWidth,height:r.height,scale:1};},selector);
 const r=await send('Page.captureScreenshot',{format:'jpeg',quality:87,captureBeyondViewport:true,clip});fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(r.data,'base64'));
}
async function orbitMetrics(){return evaluate(()=>{const root=document.querySelector('.v44-orbit'),r=root.getBoundingClientRect();const items=[...root.querySelectorAll('li')];return{
 count:items.length,names:items.map(e=>e.querySelector('img').alt),visible:root.dataset.visible,paused:root.dataset.paused,
 bounds:{x:r.x,y:r.y,width:r.width,height:r.height},items:items.map(e=>{const img=e.querySelector('img'),b=img.getBoundingClientRect(),s=getComputedStyle(e);return{name:img.alt,loaded:img.complete&&img.naturalWidth>0,x:b.x-r.x,y:b.y-r.y,width:b.width,height:b.height,offset:s.offsetDistance,animation:s.animationName,state:s.animationPlayState,rotation:s.offsetRotate};})};});}
try{
 await connect();await send('Page.enable');await send('Runtime.enable');
 for(const[width,height]of[[1534,750],[1366,650],[1024,768],[390,844],[320,740]]){
  await viewport(width,height);await load('http://127.0.0.1:3500/',true);
  const original=await sectionMetrics();assert.equal(await evaluate(()=>document.querySelectorAll('.v44-orbit,.v42-portrait').length),0);
  await load('http://127.0.0.1:3501/');const next=await sectionMetrics();
  for(let i=0;i<next.length;i++){assert.equal(next[i].id,original[i].id);assert.deepEqual(next[i].links,original[i].links);
   if(!['admissions','programmes'].includes(next[i].id))assert.equal(next[i].height,original[i].height);}
  const sizes=Object.fromEntries(['admissions','programmes'].map(id=>{const old=original.find(s=>s.id===id).height,current=next.find(s=>s.id===id).height;return[id,{old,current,increase:current-old,ratio:current/old}];}));
  assert(sizes.programmes.ratio>=1.25,JSON.stringify(sizes));assert(sizes.admissions.ratio>1.05,JSON.stringify(sizes));assert(sizes.programmes.increase>sizes.admissions.increase);
  await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('.v44-orbit').scrollIntoView({block:'center',behavior:'instant'});});
  await until(()=>document.querySelector('.v44-orbit').dataset.visible==='true','orbit visible');await until(()=>[...document.querySelectorAll('.v44-orbit img')].every(i=>i.complete&&i.naturalWidth>0),'local SVG logos');
  const first=await orbitMetrics();assert(first.count>=20);assert.equal(new Set(first.names).size,first.count);
  assert(first.items.every(i=>i.loaded&&i.state==='running'&&i.rotation==='0deg'));await pause(900);const moving=await orbitMetrics();assert.notEqual(moving.items[0].offset,first.items[0].offset);
  for(const i of moving.items)assert(i.x>=-1&&i.y>=-1&&i.x+i.width<=moving.bounds.width+1&&i.y+i.height<=moving.bounds.height+1,'Clipped logo '+JSON.stringify(i));
  const portrait=await evaluate(()=>{const e=document.querySelector('.v42-portrait img'),s=getComputedStyle(e);return{width:e.width,radius:s.borderRadius,mask:s.maskImage,filter:s.filter,opacity:s.opacity};});
  assert.equal(portrait.radius,'0px');assert.equal(portrait.mask,'none');assert.equal(portrait.filter,'none');assert.equal(portrait.opacity,'1');
  await evaluate(()=>document.querySelector('.v44-orbit-toolbar button').click());await pause(100);const paused=await orbitMetrics();assert(paused.items.every(i=>i.state==='paused'));await pause(150);assert.equal((await orbitMetrics()).items[0].offset,paused.items[0].offset);await evaluate(()=>document.querySelector('.v44-orbit-toolbar button').click());
  assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  await sectionShot('#welcome','new-welcome-'+width);await sectionShot('#admissions','new-admissions-'+width);await sectionShot('#programmes','new-programmes-'+width);
  const offscreen=await orbitMetrics();assert.equal(offscreen.visible,'false');assert(offscreen.items.every(i=>i.state==='paused'));
  await evaluate(()=>document.querySelector('.v9-stats').scrollIntoView({block:'center',behavior:'instant'}));await until(()=>document.querySelector('.v9-stats').dataset.counting==='complete','stats');
  report.viewports.push({width,height,sizes,portrait,orbit:moving});
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load('http://127.0.0.1:3501/');
 await evaluate(()=>document.querySelector('.v44-orbit').scrollIntoView({block:'center',behavior:'instant'}));await pause(200);
 const reduced=await orbitMetrics();assert(reduced.items.every(i=>i.animation==='none'));assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v44-orbit-toolbar button')).display),'none');report.reduced=reduced;
 await screenshot('new-orbit-reduced-motion');assert.equal(errors.length,0);report.pass=true;
 console.log(JSON.stringify({pass:true,viewports:report.viewports.map(v=>({width:v.width,logos:v.orbit.count,sizes:v.sizes})),errors}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
