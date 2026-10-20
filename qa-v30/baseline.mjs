import fs from 'node:fs';
import path from 'node:path';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v30');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9252;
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





const report={};try{await connect();await send('Page.enable');await send('Runtime.enable');for(const [width,height]of [[1366,650],[390,844]]){await viewport(width,height);await load();report[width+'x'+height]=await evaluate(()=>({height:document.documentElement.scrollHeight,footerHeight:document.querySelector('.nx-footer').offsetHeight,sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})),notice:{html:document.getElementById('notice-board').innerHTML,styles:['backgroundColor','color','padding','fontSize','width','height'].map(p=>getComputedStyle(document.getElementById('notice-board'))[p])},film:document.querySelector('video').currentSrc,icons:document.querySelector('.v16-mission-symbol').innerHTML}));}fs.writeFileSync(path.join(dir,'baseline.json'),JSON.stringify(report,null,2));}finally{if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(0);}
