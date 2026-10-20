import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v28');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9250;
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
const report={};
try{await connect();await send('Page.enable');await send('Runtime.enable');
for(const [width,height]of [[1366,650],[390,844]]){await viewport(width,height);await load();const m=await evaluate(()=>{const e=document.querySelector('#campus-film'),s=document.querySelector('.v9-cinema-stage'),h=document.querySelector('header').getBoundingClientRect().height;return{height:document.documentElement.scrollHeight,filmHeight:e.offsetHeight,scrollRange:e.offsetHeight-innerHeight+h,stage:{width:s.offsetWidth,height:s.offsetHeight},sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight}))};});await filmProgress(.8);m.timeAt512=await evaluate(()=>document.querySelector('video').currentTime);report[width+'x'+height]=m;}
fs.writeFileSync(path.join(dir,'baseline.json'),JSON.stringify(report,null,2));console.log('Baseline recorded');
}finally{if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(0);}
