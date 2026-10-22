import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v39');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9261;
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

const report={errors,viewports:[]};
try{await connect();await send('Page.enable');await send('Runtime.enable');await load();
for(const [width,height]of[[1920,1080],[1534,750],[1366,650],[1024,768],[760,800],[390,844],[320,700]]){
 await viewport(width,height);await pause(200);
 await evaluate(()=>document.querySelector('#campuses').scrollIntoView({block:'center',behavior:'instant'}));
 await until(()=>[...document.querySelectorAll('.v39-campus-frame img')].every(i=>i.complete&&i.naturalWidth>0),'campus photographs');
 await pause(800);
 const m=await evaluate(()=>{
  const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
  const section=document.querySelector('#campuses');
  return{width:innerWidth,height:innerHeight,section:rect(section),background:getComputedStyle(section).backgroundAttachment,overflow:document.documentElement.scrollWidth-innerWidth,buttons:section.querySelectorAll('button').length,
   frames:[...section.querySelectorAll('.v39-campus-frame')].map(e=>({name:e.getAttribute('aria-label'),text:e.innerText,href:e.getAttribute('href'),src:e.querySelector('img').getAttribute('src'),rect:rect(e),nameRect:rect(e.querySelector('.v39-campus-name')),visible:!e.inert&&e.getAttribute('aria-hidden')!=='true',hittable:e.contains(document.elementFromPoint(e.getBoundingClientRect().x+e.clientWidth/2,e.getBoundingClientRect().y+e.clientHeight/2))}))};
 });assert.equal(m.frames.length,6);assert.equal(m.buttons,0);assert.equal(m.overflow,0);assert(m.background.split(',').every(v=>v.trim()==='fixed'));
 assert.deepEqual(m.frames.map(f=>f.name),['Mesra','Patna','Jaipur','Deoghar','Noida','Kolkata'].map(n=>'Explore BIT '+n));
 assert.deepEqual(m.frames.map(f=>f.href),['1','2','3','4','5','14'].map(n=>'/content/groups-'+n));
 for(const f of m.frames){const r=f.rect;assert(Math.abs(r.width-r.height)<1);assert(r.x>=0&&r.right<=width);assert(r.y>=m.section.y&&r.bottom<=m.section.bottom);assert(f.visible&&f.hittable);assert(f.nameRect.right<=r.right&&f.nameRect.x>=r.x);}
 assert(Math.abs(m.frames[0].rect.y-m.frames[1].rect.y)<1&&Math.abs(m.frames[1].rect.y-m.frames[2].rect.y)<1);
 assert(Math.abs(m.frames[3].rect.y-m.frames[4].rect.y)<1&&Math.abs(m.frames[4].rect.y-m.frames[5].rect.y)<1);
 assert(m.frames[3].rect.y>m.frames[0].rect.bottom);
 await evaluate(()=>document.querySelector('.v39-campus-frame').focus({preventScroll:true}));
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 assert.equal(await evaluate(()=>document.activeElement.getAttribute('aria-label')),'Explore BIT Patna');
 await evaluate(()=>document.activeElement.blur());await screenshot('campuses-'+width);
 report.viewports.push(m);
}
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
report.reducedTransition=await evaluate(()=>getComputedStyle(document.querySelector('.v39-campus-frame img')).transitionDuration);
assert.equal(report.reducedTransition,'0s');assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,viewports:report.viewports.map(v=>({width:v.width,sectionHeight:v.section.height,frame:v.frames[0].rect.width})),reducedTransition:report.reducedTransition}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
