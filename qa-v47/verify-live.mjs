import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v47');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9273;
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
 '--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${dir}/live-chrome-profile`,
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





const source=JSON.parse(fs.readFileSync('data/home-reference-v9.json','utf8'));const report={url:'https://bit-mesra-new.vercel.app/#welcome',deploymentId:'dpl_AgUnsogyUJM9YAbaZuvnwJnyNkjA',sourceCommit:'34eade00e44b3774e1c4d6092a29959a22ddacd0',errors,checks:[]};
try{await connect();await send('Page.enable');await send('Runtime.enable');
 for(const[width,height]of[[1366,750],[390,844]]){await viewport(width,height);await load('https://bit-mesra-new.vercel.app/');await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('#welcome').scrollIntoView({block:'start',behavior:'instant'});});await pause(1000);
 const m=await evaluate(()=>({title:document.title,url:location.href,body:getComputedStyle(document.querySelector('#welcome-about>p')).fontSize,equipped:getComputedStyle(document.querySelector('#welcome-equipped>p')).fontSize,pillars:getComputedStyle(document.querySelector('.v42-pillar>p')).fontSize,copy:document.querySelector('#welcome-about>p').textContent,emphasis:document.querySelectorAll('#welcome-about>p>strong').length,heading:document.querySelector('#v9-welcome-title em')?.textContent,overflow:document.documentElement.scrollWidth-innerWidth,mask:getComputedStyle(document.querySelector('.v42-portrait img')).maskImage}));assert.equal(m.body,width<761?'16px':'17px');assert.equal(m.equipped,'16px');assert.equal(m.copy,source.welcome);assert.equal(m.heading,'Mesra');assert.equal(m.emphasis,3);assert.equal(m.overflow,0);assert.equal(m.mask,'none');await screenshot('live-welcome-'+width);report.checks.push({width,...m});
 }assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,url:report.url,checks:report.checks.map(c=>({width:c.width,body:c.body,equipped:c.equipped,pillars:c.pillars,overflow:c.overflow}))}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;}
finally{fs.writeFileSync(path.join(dir,'live-verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
