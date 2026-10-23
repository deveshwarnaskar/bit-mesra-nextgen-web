import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-review-20261023');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9263;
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



const report={errors,steps:[]};
async function capture(step,selector,name){
 if(selector){await evaluate(s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'}),selector);await pause(900);}
 const state=await evaluate(selector=>{
  const root=selector?document.querySelector(selector):document.body;
  const rect=e=>{let r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};};
  return{url:location.href,width:innerWidth,height:innerHeight,overflow:document.documentElement.scrollWidth-innerWidth,text:root.innerText.slice(0,4500),
   controls:[...root.querySelectorAll('a,button,input')].filter(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.visibility!=='hidden'&&c.display!=='none'&&r.width>0&&r.height>0&&r.y>=0&&r.y<innerHeight}).map(e=>({tag:e.tagName,name:e.getAttribute('aria-label')||e.textContent.trim(),href:e.getAttribute('href'),font:getComputedStyle(e).fontSize,rect:rect(e)}))};
 },selector);await screenshot(name);report.steps.push({step,name,selector,state});
}
try{await connect();await send('Page.enable');await send('Runtime.enable');await viewport(1366,768);await load();
await until(()=>document.querySelector('.bit-guide')?.dataset.introAnchor==='true','interactive page');
await capture(1,null,'01-first-impression-desktop');
const about=await evaluate(()=>{const e=[...document.querySelectorAll('header a')].find(a=>a.textContent.trim()==='About');if(!e)return null;let r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,name:e.textContent};});
if(about){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:about.x,y:about.y});await pause(600);await capture(2,null,'02-navigation-desktop');await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:10,y:600});}
await capture(3,'#programmes','03-academic-programmes-desktop');
await capture(4,'#admissions','04-admissions-desktop');
await capture(5,'#research','05-research-desktop');
await capture(6,'#campuses','06-campuses-desktop');
await viewport(390,844);await load();await until(()=>document.querySelector('.bit-guide')?.dataset.introAnchor==='true','mobile interactive page');
await capture(1,null,'07-first-impression-phone');await capture(3,'#programmes','08-academic-programmes-phone');
await capture(4,'#admissions','09-admissions-phone');await capture(6,'#campuses','10-campuses-phone');
report.pass=errors.length===0;console.log(JSON.stringify({errors,steps:report.steps.map(s=>({step:s.step,name:s.name,overflow:s.state.overflow,controls:s.state.controls.filter(c=>c.rect.width<24||c.rect.height<24).map(c=>({name:c.name,rect:c.rect,font:c.font}))}))}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;}
finally{fs.writeFileSync(path.join(dir,'capture.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
