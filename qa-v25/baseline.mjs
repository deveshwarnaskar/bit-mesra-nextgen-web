import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v25');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9247;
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

const report={};
const measure=()=>({height:document.documentElement.scrollHeight,viewport:{width:innerWidth,height:innerHeight},header:document.querySelector('header').getBoundingClientRect().height,sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.getBoundingClientRect().height,padding:getComputedStyle(e).paddingBlock})),cards:[...document.querySelectorAll('#events .v9-event,#happenings .v9-story,.v24-grant-card')].map(e=>({class:e.className,height:e.getBoundingClientRect().height,children:[...e.children].map(c=>({tag:c.tagName,class:c.className,height:c.getBoundingClientRect().height,font:getComputedStyle(c).fontSize,margin:getComputedStyle(c).marginBlock}))}))});
try{await connect();await send('Page.enable');await send('Runtime.enable');
for(const [w,h]of [[1534,700],[1366,650],[1534,900],[390,844]]){await viewport(w,h);await load();report[w+'x'+h]=await evaluate(measure);
if(w===1366){for(const id of ['research','events','happenings']){await evaluate(id=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById(id);scrollTo({top:e.getBoundingClientRect().top+scrollY-82,behavior:'instant'});},id);await pause(1300);await screenshot('before-'+id);}}}
fs.writeFileSync(path.join(dir,'baseline.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(0);}
