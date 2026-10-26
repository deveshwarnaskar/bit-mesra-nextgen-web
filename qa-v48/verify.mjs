import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v48');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9274;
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






const report={errors,checks:[]};
async function metrics(){return evaluate(()=>({
 actions:[...document.querySelectorAll('#welcome .v9-link')].map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {text:e.textContent,href:e.getAttribute('href'),width:r.width,height:r.height,radius:s.borderRadius,border:s.borderTopWidth,background:s.backgroundImage,colour:s.color};}),
 copy:document.querySelector('#welcome-about>p').textContent,
 images:[...document.querySelectorAll('#welcome img')].map(e=>e.getAttribute('src')),
 other:[...document.querySelectorAll('.v9-site>section')].filter(e=>e.id!=='welcome').map(e=>({id:e.id,height:e.offsetHeight})),
 overflow:document.documentElement.scrollWidth-innerWidth
}));}
try{await connect();await send('Page.enable');await send('Runtime.enable');
 for(const[width,height]of[[1366,850],[1024,768],[390,844],[320,740]]){
  await viewport(width,height);await load('https://bit-mesra-new.vercel.app/');const before=await metrics();
  await load('http://127.0.0.1:3501/');const after=await metrics();assert.equal(after.overflow,0);assert.equal(after.copy,before.copy);assert.deepEqual(after.images,before.images);assert.deepEqual(after.other,before.other);
  assert.equal(after.actions.length,5);assert.deepEqual(after.actions.map(a=>a.href),before.actions.map(a=>a.href));assert(after.actions.every(a=>a.height>=44&&a.radius==='12px'&&a.border==='1px'));
  await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('#welcome-about').scrollIntoView({block:'center',behavior:'instant'});});await pause(900);await screenshot('welcome-buttons-'+width);
  if(width===1366){
   const point=await evaluate(()=>{const r=document.querySelector('#welcome-about .v9-link').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});await until(()=>getComputedStyle(document.querySelector('#welcome-about .v9-link')).backgroundColor==='rgb(255, 240, 241)','hover transition settled');
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:10,y:120});await evaluate(()=>document.querySelector('#welcome-about .v9-link').focus());assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('#welcome-about .v9-link')).outlineWidth),'2px');await screenshot('button-focus');await evaluate(()=>document.activeElement.blur());
   await evaluate(()=>document.querySelector('.v42-pillar-vision').scrollIntoView({block:'center',behavior:'instant'}));await pause(1000);await screenshot('pillar-buttons-1366');
  }else if(width<761){
   await evaluate(()=>document.querySelector('.v24-welcome-switch button:nth-child(2)').click());await pause(450);assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('#welcome-equipped')).visibility),'visible');
   assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('#welcome-equipped .v9-link')).borderRadius),'12px');
  }
  report.checks.push({width,actions:after.actions,overflow:after.overflow,copyUnchanged:true,imagesUnchanged:true,otherSectionDimensionsUnchanged:true});
 }
 await viewport(1366,850);await load('https://bit-mesra-original.vercel.app/');const baseline=await evaluate(()=>{const s=getComputedStyle(document.querySelector('#welcome .v9-link'));return{radius:s.borderRadius,padding:s.padding,background:s.backgroundImage};});await load('http://127.0.0.1:3500/');assert.deepEqual(await evaluate(()=>{const s=getComputedStyle(document.querySelector('#welcome .v9-link'));return{radius:s.borderRadius,padding:s.padding,background:s.backgroundImage};}),baseline);report.originalUnchanged=true;
 assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,widths:report.checks.map(c=>c.width),actions:5,originalUnchanged:true}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
