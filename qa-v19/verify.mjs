import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v19');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9241;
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




const report={layouts:[],arrow:[],errors};
async function click(selector){
 const p=await evaluate(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};},selector);
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});await pause(100);
}
async function layout(name){
 const v=await evaluate(()=>{
  const e=document.querySelector('.v17-hero-notices'),b=e.getBoundingClientRect(),a=document.querySelector('.v9-opening-bottom>.v9-cta').getBoundingClientRect(),hint=document.querySelector('.v9-scroll-hint').getBoundingClientRect(),caption=document.querySelector('.v16-slide.is-current .v16-slide-caption')?.getBoundingClientRect(),eyebrow=document.querySelector('.v9-opening>p').getBoundingClientRect();
  return{width:innerWidth,height:innerHeight,slide:document.querySelector('.v11-opening-slideshow').dataset.slide,bar:b.toJSON(),apply:a.toJSON(),hint:hint.toJSON(),caption:caption?.toJSON(),eyebrow:eyebrow.toJSON(),gap:b.top-a.bottom,background:getComputedStyle(e).backgroundColor,labelBackground:getComputedStyle(e.querySelector('.v17-notice-label')).backgroundColor,overflow:document.documentElement.scrollWidth>innerWidth,href:e.querySelector('.v17-notice-navigation>a').getAttribute('href')};
 });
 report.layouts.push(v);
 assert.equal(v.background,'rgba(0, 0, 0, 0)');assert.equal(v.labelBackground,'rgba(0, 0, 0, 0)');assert(v.gap>=32,'Apply/notice gap '+v.gap+' '+name);
 assert(Math.abs(v.bar.left)<1&&Math.abs(v.bar.right-v.width)<1);assert(v.bar.bottom<=v.height+1);assert(!v.overflow);assert.equal(v.href,'#notice-board');
 assert(v.hint.bottom<=v.bar.top+1);
 if(v.caption)assert(v.caption.bottom+5<=v.eyebrow.top,'caption/eyebrow overlap '+name);
 await screenshot(name);
}
try{
 await connect();await send('Page.enable');await send('Runtime.enable');
 for(const [width,height] of [[1920,1080],[1534,700],[1534,615],[390,844],[320,760]]){
  await viewport(width,height);await load();await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:width/2,y:height-5});
  await layout('jubilee-'+width+'x'+height);
  await click('.v17-slide-next');await pause(950);await layout('convocation-'+width+'x'+height);
  for(let n=0;n<2;n++)await click('.v17-slide-next');await pause(950);await layout('sunset-'+width+'x'+height);
 }
 // The marked control must navigate to the actual board, with all six notices visible.
 await click('.v17-notice-navigation>a');
 await until(()=>location.hash==='#notice-board','notice hash');await pause(1800);
 const nav=await evaluate(()=>{const e=document.querySelector('#notice-board'),r=e.getBoundingClientRect();return{hash:location.hash,target:r.toJSON(),count:e.querySelectorAll('.v9-notice-list>a').length,heading:e.querySelector('h3').textContent,opacity:getComputedStyle(e).opacity,focus:document.activeElement.id};});
 assert.equal(nav.count,6);assert(nav.target.top>=70&&nav.target.top<220,'board hidden below header');assert.equal(nav.opacity,'1');report.arrow.push(nav);await screenshot('notice-board-destination');
 await viewport(1534,700);await load();await click('.v17-notice-navigation>a');await until(()=>location.hash==='#notice-board','desktop notice hash');await pause(1800);
 const desktop=await evaluate(()=>{const e=document.querySelector('#notice-board'),r=e.getBoundingClientRect();return{width:innerWidth,hash:location.hash,target:r.toJSON(),count:e.querySelectorAll('.v9-notice-list>a').length,focus:document.activeElement.id};});assert.equal(desktop.count,6);assert(desktop.target.top>=70&&desktop.target.top<220);report.arrow.push(desktop);await screenshot('notice-board-desktop');
 await viewport(1534,700);await send('Page.navigate',{url:'http://localhost:3500/'});await load();await filmProgress(.9);const pads=await padMeasurement();assert(pads.pads.every(p=>p.error<3&&p.hittable));report.pads=pads;
 assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,viewports:report.layouts.map(v=>[v.width,v.height]),minimumGap:Math.min(...report.layouts.map(v=>v.gap)),transparent:true,arrow:nav,errors}));
}catch(e){report.failure=String(e.stack||e);await screenshot('failure').catch(()=>{});console.error(e);process.exitCode=1;}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
