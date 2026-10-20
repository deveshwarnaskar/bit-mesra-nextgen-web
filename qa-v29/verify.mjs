import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v29');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9251;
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
async function position(top){await evaluate(top=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById('campuses');scrollTo({top:e.getBoundingClientRect().top+scrollY-top,behavior:'instant'});},top);await pause(1400);}
async function png(name){const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(dir,name+'.png'),Buffer.from(r.data,'base64'));}
try{await connect();await send('Page.enable');await send('Runtime.enable');const baseline=JSON.parse(fs.readFileSync(path.join(dir,'baseline.json')));
for(const [width,height]of [[1366,650],[390,844]]){
 await viewport(width,height);await load();await evaluate(()=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i.naturalWidth);i.onerror=reject;i.src='/media/campus-backdrop-v29.png';}));
 const m=await evaluate(()=>({width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})),background:getComputedStyle(document.getElementById('campuses')).backgroundImage,attachment:getComputedStyle(document.getElementById('campuses')).backgroundAttachment}));
 assert.equal(m.overflow,0);assert(m.background.includes('campus-backdrop-v29.png'));assert(m.attachment.split(',').every(v=>v.trim()==='fixed'));
 for(const s of m.sections)assert(Math.abs(s.height-baseline[width+'x'+height].sections.find(v=>v.id===s.id).height)<1);
 const first=width===390?130:160;await position(first);const before=await evaluate(()=>document.querySelector('.v9-campus-heading').getBoundingClientRect().top);await png('fixed-a-'+width);await screenshot('campuses-'+width);
 await position(90);const after=await evaluate(()=>document.querySelector('.v9-campus-heading').getBoundingClientRect().top);assert(Math.abs(before-after-(first-90))<2);await png('fixed-b-'+width);m.contentMovement=before-after;
 const selectors=await evaluate(()=>[...document.querySelectorAll('.v14-campus-selectors button')].map(b=>b.textContent));
 for(const name of selectors){await evaluate(name=>[...document.querySelectorAll('.v14-campus-selectors button')].find(b=>b.textContent===name).click(),name);await pause(900);assert(await evaluate(name=>document.querySelector('.v14-campus-selectors button[aria-pressed="true"]').textContent===name&&document.querySelector('.v14-campus-postcard[data-selected="true"]').textContent.toLowerCase().includes(name.toLowerCase()),name));}
 await evaluate(()=>document.querySelector('.v14-campus-selectors button').click());await pause(900);const old=await evaluate(()=>document.querySelector('.v14-campus-postcard[data-selected="true"]').textContent);await evaluate(()=>document.querySelector('[aria-label="Next campus"]').click());await pause(900);assert.notEqual(await evaluate(()=>document.querySelector('.v14-campus-postcard[data-selected="true"]').textContent),old);report.viewports.push(m);
}
await viewport(768,900);await load();await position(90);assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);await screenshot('campuses-768');
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();await position(90);assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v14-campus-postcard')).transitionDuration),'0s');assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify(report));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
