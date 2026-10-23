import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v45');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9268;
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




try{await connect();await send('Page.enable');await send('Runtime.enable');await send('Page.navigate',{url:'about:blank'});
 const report=[];const logos=JSON.parse(fs.readFileSync('data/recruiter-logos-v44.json','utf8'));
 for(const logo of logos){const file='public'+logo.src;const raw=fs.readFileSync(file,'utf8');
 const box=await evaluate(xml=>{const svg=new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;document.body.append(svg);const b=svg.getBBox();const result={x:b.x,y:b.y,width:b.width,height:b.height};svg.remove();return result;},raw);
 if(box.width<=0||box.height<=0)throw Error('Empty SVG '+logo.id);const pad=Math.max(.35,Math.min(box.width,box.height)*.04);
 const old=raw.match(/viewBox="([^"]+)"/)?.[1];const viewBox=[box.x-pad,box.y-pad,box.width+2*pad,box.height+2*pad].map(n=>Number(n.toFixed(4))).join(' ');
 fs.writeFileSync(file,raw.replace(/viewBox="[^"]+"/,'viewBox="'+viewBox+'"'));report.push({id:logo.id,old,viewBox});
 }fs.writeFileSync(path.join(dir,'logo-viewboxes.json'),JSON.stringify(report,null,2));console.log('Normalized 24 vector viewports; all logo paths preserved');
}catch(e){console.error(e);process.exitCode=1;}
finally{if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
