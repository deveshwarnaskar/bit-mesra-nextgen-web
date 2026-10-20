import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v37');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9259;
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












const report={errors,viewports:[]};const prior=JSON.parse(fs.readFileSync('qa-v36/verification.json'));
async function click(selector){const p=await evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};},selector);await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...p,button:'left',clickCount:1});await pause(100);}
async function message(text){const before=await evaluate(()=>document.querySelectorAll('.bit-guide-message').length);await evaluate(()=>document.querySelector('#bit-guide-input').focus());await send('Input.insertText',{text});await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await until(()=>!document.querySelector('.bit-guide-busy'),'reply');await until('document.querySelectorAll(".bit-guide-message").length >= '+(before+2),'message');await pause(200);return evaluate(()=>[...document.querySelectorAll('.bit-guide-message')].at(-1).textContent);}
async function bounds(){return evaluate(()=>{const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};const robot=document.querySelector('.bit-guide-trigger'),panel=document.querySelector('.bit-guide-panel');return{corner:document.querySelector('.bit-guide').dataset.corner,robot:rect(robot),panel:panel?rect(panel):null,headerBottom:document.querySelector('header').getBoundingClientRect().bottom,overflow:document.documentElement.scrollWidth-innerWidth};});}
function assertBounds(v,w,h){assert(v.robot.x>=0&&v.robot.y>=0&&v.robot.right<=w&&v.robot.bottom<=h,JSON.stringify(v));assert(v.robot.width<=76);assert.equal(v.overflow,0);if(v.panel)assert(v.panel.x>=0&&v.panel.y>=v.headerBottom-1&&v.panel.right<=w&&v.panel.bottom<=h,JSON.stringify(v));}
async function dragTo(x,y){const p=await evaluate(()=>{const r=document.querySelector('.bit-guide-trigger').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await send('Input.dispatchMouseEvent',{type:'mousePressed',...p,button:'left',clickCount:1});await pause(100);for(let i=1;i<=8;i++){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x+(x-p.x)*i/8,y:p.y+(y-p.y)*i/8,button:'left',buttons:1});await pause(20);}await send('Input.dispatchMouseEvent',{type:'mouseReleased',x,y,button:'left',clickCount:1});await pause(200);}
try{await connect();await send('Page.enable');await send('Runtime.enable');
for(const [width,height] of [[1366,650],[390,844]]){
 await viewport(width,height);await load();await until(()=>document.querySelector('.bit-guide-trigger img')?.complete&&document.querySelector('.bit-guide-trigger img').naturalWidth>0,'robot');
 const m={width,height};assert.equal(await evaluate(()=>document.querySelectorAll('.bit-guide-panel').length),0);assertBounds(await bounds(),width,height);
 const sections=await evaluate(()=>[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})));
 assert.deepEqual(sections,prior.viewports.find(v=>v.width===width).sections);
 m.alpha=await evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=176;const x=c.getContext('2d');x.drawImage(document.querySelector('.bit-guide-trigger img'),0,0,176,176);return[[0,0],[175,0],[0,175],[175,175]].map(([a,b])=>x.getImageData(a,b,1,1).data[3]);});assert(m.alpha.every(v=>v===0));await screenshot('robot-'+width);
 await click('.bit-guide-trigger');assertBounds(await bounds(),width,height);assert.equal(await evaluate(()=>document.activeElement.id),'bit-guide-input');await screenshot('chat-open-'+width);
 assert((await message('How do I apply for admissions?')).includes('Admissions page'));
 assert((await message('Where is the library?')).includes('Student Life'));
 assert((await message('NAAC')).includes('public pages match'));
 assert((await message('zzzxqvunknown')).includes('couldn’t find'));
 assert((await message('Where is BIT Mesra located?')).includes('835215'));
 assert.equal(await evaluate(()=>[...document.querySelectorAll('.bit-guide-message')].at(-1).querySelector('a').getAttribute('href')),'/#bit-guide-footer');
 await screenshot('chat-replies-'+width);
 m.docks=[];
 for(let i=0;i<4;i++){await click('[aria-label="Move chat to the next corner"]');const b=await bounds();assertBounds(b,width,height);m.docks.push(b);}
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 assert.equal(await evaluate(()=>document.querySelectorAll('.bit-guide-panel').length),0);assert(await evaluate(()=>document.activeElement===document.querySelector('.bit-guide-trigger')));
 m.drags=[];
 for(const [x,y,corner] of [[50,170,'top-left'],[width-50,170,'top-right'],[50,height-50,'bottom-left'],[width-50,height-50,'bottom-right']]){
  await dragTo(x,y);const b=await bounds();assert.equal(b.corner,corner);assert.equal(b.panel,null);assertBounds(b,width,height);m.drags.push(b);
 }
 await screenshot('robot-after-drag-'+width);
 await click('.bit-guide-trigger');assertBounds(await bounds(),width,height);await screenshot('chat-after-drag-'+width);
 report.viewports.push(m);
}
await viewport(390,460);await pause(300);assertBounds(await bounds(),390,460);await screenshot('chat-short-phone');
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();await until(()=>document.querySelector('.bit-guide-trigger img')?.complete,'reduced robot');report.reducedSource=await evaluate(()=>document.querySelector('.bit-guide-trigger img').currentSrc);assert(report.reducedSource.endsWith('bit-robot-poster.png'));
assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:report.pass,viewports:report.viewports.map(v=>({width:v.width,corners:v.drags.map(d=>d.corner),alpha:v.alpha})),reducedSource:report.reducedSource}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
