import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v34');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9256;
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
async function load(){await send('Page.navigate',{url:'http://127.0.0.1:3500/'});await until(()=>!!document.querySelector('.v15-cinema')&&document.readyState==='complete','page');await evaluate(()=>document.fonts.ready);await until(()=>document.querySelector('video')?.readyState>=2,'video metadata',30000);await pause(600);}
async function screenshot(name){const r=await send('Page.captureScreenshot',{format:'jpeg',quality:85,captureBeyondViewport:false});fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(r.data,'base64'));}
async function filmProgress(progress){await evaluate(p=>{
 const e=document.querySelector('#campus-film');const h=document.querySelector('header').getBoundingClientRect().height;
 const start=e.getBoundingClientRect().top+scrollY-h;
 const end=e.getBoundingClientRect().top+scrollY+e.offsetHeight-innerHeight;
 document.documentElement.style.scrollBehavior='auto';window.scrollTo({top:start+(end-start)*p,behavior:'instant'});
},progress);await pause(600);await until(()=>!document.querySelector('video').seeking,'seek');await pause(120);}
async function padMeasurement(){return evaluate(()=>{
 const video=document.querySelector('video');const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(video,0,0,960,540);
 const pixels=ctx.getImageData(0,0,960,540).data,seen=new Uint8Array(960*540),queue=new Int32Array(960*540),components=[];
 const blue=i=>{const o=i*4;return pixels[o+2]-pixels[o]>65&&pixels[o+2]-pixels[o+1]>12&&pixels[o+1]-pixels[o]>12;};
 for(let y=365;y<540;y++)for(let x=0;x<960;x++){
  const seed=y*960+x;if(seen[seed]||!blue(seed))continue;
  let read=0,write=1,minX=x,maxX=x,minY=y,maxY=y;queue[0]=seed;seen[seed]=1;
  while(read<write){const i=queue[read++],px=i%960,py=(i/960)|0;minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);
   for(const n of[i-1,i+1,i-960,i+960])if(n>=365*960&&n<960*540&&!seen[n]&&blue(n)){seen[n]=1;queue[write++]=n;}}
  if(write>230&&maxX-minX>25&&maxY-minY>6)components.push({area:write,x:(minX+maxX+1)/2/960,y:(minY+maxY+1)/2/540,width:(maxX-minX+1)/960,height:(maxY-minY+1)/540});
 }
 const pads=components.sort((a,b)=>b.area-a.area).slice(0,3).sort((a,b)=>a.x-b.x);
 const scene=document.querySelector('.v10-pad-scene').getBoundingClientRect();
 const results=[...document.querySelectorAll('.v10-pad-face')].map((button,i)=>{
  const r=button.getBoundingClientRect(),p=pads[i];
  const expected={x:scene.x+p.x*scene.width,y:scene.y+p.y*scene.height,width:p.width*scene.width,height:p.height*scene.height};
  return {label:button.getAttribute('aria-label'),center:{x:r.x+r.width/2,y:r.y+r.height/2},size:{width:r.width,height:r.height},expected,
   error:Math.hypot(r.x+r.width/2-expected.x,r.y+r.height/2-expected.y),
   inViewport:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,
   hittable:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===button};
 });return {time:video.currentTime,progress:document.querySelector('#campus-film').dataset.progress,fit:getComputedStyle(video).objectFit,pads:results};
});}










const report={errors,viewports:[]};const baseline=JSON.parse(fs.readFileSync(path.join(dir,'baseline.json')));
try{await connect();await send('Page.enable');await send('Runtime.enable');
for(const [width,height]of [[1366,650],[1024,768],[390,844]]){
 await viewport(width,height);await load();const old=baseline.viewports.find(v=>v.width===width);
 const m=await evaluate(()=>{const e=document.getElementById('campus-film'),s=document.querySelector('.v9-cinema-stage'),h=document.querySelector('header').offsetHeight;return{width:innerWidth,scrollRange:e.offsetHeight-innerHeight+h,stage:{width:s.offsetWidth,height:s.offsetHeight},sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})),source:document.querySelector('video').currentSrc};});
 assert.equal(m.scrollRange,320);assert.deepEqual(m.stage,{width,height:width===390?Math.max(700,height-72):Math.max(650,height-82)});assert(m.source.endsWith('campus-blueprint-v23.mp4'));
 for(const s of m.sections){const before=old.sections.find(v=>v.id===s.id);assert.equal(s.height,before.height-(s.id==='campus-film'?216:0));}
 await filmProgress(0);assert.equal(await evaluate(()=>document.getElementById('campus-film').dataset.intro),'true');await screenshot('slideshow-'+width);
 m.wheelSteps=[];
 await evaluate(()=>scrollTo({top:0,behavior:'instant'}));await pause(400);
 for(let step=1;step<=3;step++){
  await send('Input.dispatchMouseEvent',{type:'mouseWheel',x:width/2,y:height/2,deltaX:0,deltaY:108});
  await pause(700);await until(()=>!document.querySelector('video').seeking,'wheel seek');await pause(100);
  m.wheelSteps.push(await evaluate(()=>({scroll:scrollY,time:document.querySelector('video').currentTime,progress:Number(document.getElementById('campus-film').dataset.progress)})));
 }
 assert(m.wheelSteps[0].time>1.5&&m.wheelSteps[0].time<4.5);
 assert(m.wheelSteps[1].time>6&&m.wheelSteps[1].time<8.5);
 assert(m.wheelSteps[2].time>9.9);assert(m.wheelSteps[2].progress>=.88);
 await screenshot('after-three-wheel-steps-'+width);
 await filmProgress(.92);m.pads=await padMeasurement();assert(m.pads.pads.every(p=>p.error<3&&p.hittable));await screenshot('campus-finished-'+width);
 await evaluate(()=>{const e=document.getElementById('welcome');document.documentElement.style.scrollBehavior='auto';scrollTo({top:e.getBoundingClientRect().top+scrollY-document.querySelector('header').offsetHeight,behavior:'instant'});});await pause(700);
 const top=await evaluate(()=>({welcome:document.getElementById('welcome').getBoundingClientRect().top,header:document.querySelector('header').offsetHeight}));
 assert(Math.abs(top.welcome-top.header)<=1);await screenshot('welcome-'+width);
 assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);report.viewports.push(m);
}
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();
assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v9-cinema-stage')).position),'relative');assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify(report.viewports.map(v=>({width:v.width,scrollRange:v.scrollRange,wheelSteps:v.wheelSteps}))));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
