import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v43');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9266;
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
async function captureWelcome(name){const clip=await evaluate(()=>{const r=document.querySelector('#welcome').getBoundingClientRect();return{x:r.x,y:r.y+scrollY,width:r.width,height:r.height,scale:1};});const r=await send('Page.captureScreenshot',{format:'jpeg',quality:88,captureBeyondViewport:true,clip});fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(r.data,'base64'));}
try{
 await connect();await send('Page.enable');await send('Runtime.enable');
 for(const[width,height]of[[1534,750],[1366,650],[1100,768],[1024,768],[390,844],[320,740]]){
  await viewport(width,height);await load('http://127.0.0.1:3500/',true);
  const original=await evaluate(()=>({height:document.querySelector('#welcome').offsetHeight,html:document.querySelector('#welcome').innerHTML,photo:!!document.querySelector('.v42-portrait'),film:document.querySelectorAll('video').length,announcements:document.querySelectorAll('.v9-announcement').length}));
  const sections=await sectionMetrics();assert(!original.photo);assert.equal(original.film,1);assert.equal(original.announcements,1);
  await load('http://127.0.0.1:3501/');assert.deepEqual(await sectionMetrics(),sections);
  await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('#welcome').scrollIntoView({behavior:'instant',block:'start'});});await pause(1100);
  await until(()=>document.querySelector('.v42-portrait img').complete&&document.querySelector('.v42-portrait img').naturalWidth>0,'portrait');
  await evaluate(()=>document.querySelector('.v9-stats').scrollIntoView({block:'center',behavior:'instant'}));await until(()=>document.querySelector('.v9-stats').dataset.counting==='complete','count-up');
  const numbers=await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent));assert(numbers.includes('₹30 Cr+'));assert(numbers.includes('50000+'));
  await evaluate(()=>document.querySelector('#welcome').scrollIntoView({block:'start',behavior:'instant'}));await pause(500);
  const m=await evaluate(()=>{const welcome=document.querySelector('#welcome'),img=document.querySelector('.v42-portrait img'),r=img.getBoundingClientRect();return{height:welcome.offsetHeight,overflow:document.documentElement.scrollWidth-innerWidth,photo:{width:r.width,height:r.height,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight},photoStyle:{radius:getComputedStyle(img).borderRadius,mask:getComputedStyle(img).maskImage,filter:getComputedStyle(img).filter},credentials:[...document.querySelectorAll('.v43-credentials>a')].map(e=>({label:e.querySelector('small').textContent,value:e.querySelector('strong').textContent,href:e.href})),recruiters:[...document.querySelectorAll('.v43-recruiters li')].map(e=>e.textContent),name:document.querySelector('.v42-portrait figcaption').textContent,headings:[...document.querySelectorAll('.v42-pillar h3')].map(e=>e.textContent),missionPoints:document.querySelectorAll('.v42-pillar-mission li').length,pillarButtons:document.querySelectorAll('.v42-pillars button,.v42-pillars [role="tab"]').length,video:document.querySelectorAll('video').length,announcements:document.querySelectorAll('.v9-announcement').length,copyVisible:[...document.querySelectorAll('.v42-pillar')].every(e=>getComputedStyle(e).visibility==='visible'&&Number(getComputedStyle(e).opacity)>.99),portraitStatus:performance.getEntriesByType('resource').filter(e=>e.name.includes('prof-indranil-manna')).map(e=>({url:e.name,status:e.responseStatus}))};});
  assert.equal(m.overflow,0);assert(m.photo.width>=(width<=760?169:249));assert.equal(m.photoStyle.radius,'0px');assert(m.photoStyle.mask.includes('linear-gradient'));assert.equal(m.photoStyle.filter,'none');assert.equal(m.credentials.length,4);assert(m.credentials.some(e=>e.label==='NAAC'&&e.value==='Grade A'));assert(m.credentials.some(e=>e.label==='NIRF 2025'));assert.equal(m.recruiters.length,6);assert(!m.recruiters.some(e=>/convocation|jubilee|fest/i.test(e)));assert.equal(m.pillarButtons,0);assert.equal(m.missionPoints,2);assert.equal(m.video,0);assert.equal(m.announcements,0);assert.deepEqual(m.headings,['Our Vision','Our Mission','Our History']);assert(m.name.includes('Prof. Indranil Manna'));assert(Math.abs(m.photo.width/m.photo.height-1274/1200)<.01);assert(m.height>original.height);
  // Reveal each editorial section before full-section capture, as a visitor scrolling would.
  for(const selector of ['.v42-pillar-vision','.v42-pillar-mission','.v42-pillar-history']){await evaluate(s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'}),selector);await pause(850);}
  assert(await evaluate(()=>[...document.querySelectorAll('.v42-pillar')].every(e=>getComputedStyle(e).visibility==='visible'&&Number(getComputedStyle(e).opacity)>.99)));
  await evaluate(()=>document.querySelector('#welcome').scrollIntoView({block:'start',behavior:'instant'}));await pause(200);
  await captureWelcome('new-welcome-'+width);await screenshot('new-welcome-viewport-'+width);
  if(width===390){await evaluate(()=>document.querySelector('.v24-welcome-switch button:nth-child(2)').click());await pause(500);assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('#welcome-equipped')).visibility),'visible');assert.equal(await evaluate(()=>document.querySelectorAll('.v42-pillars button').length),0);await screenshot('new-welcome-equipped-mobile');}
  report.viewports.push({width,viewportHeight:height,originalWelcome:original.height,...m,numbers});
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load('http://127.0.0.1:3501/');
 await evaluate(()=>document.querySelector('#welcome').scrollIntoView({behavior:'instant'}));await pause(200);
 assert(await evaluate(()=>[...document.querySelectorAll('.v42-pillar')].every(e=>Number(getComputedStyle(e).opacity)===1)));assert.equal(await evaluate(()=>document.querySelector('.v9-stats').dataset.counting),'complete');
 await screenshot('new-welcome-reduced-motion');assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,viewports:report.viewports.map(v=>({width:v.width,originalHeight:v.originalWelcome,newHeight:v.height,overflow:v.overflow,portrait:v.photo})),errors}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
