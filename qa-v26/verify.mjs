import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v26');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9248;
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
async function jump(id){await evaluate(id=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById(id);scrollTo({top:e.getBoundingClientRect().top+scrollY-82,behavior:'instant'});},id);await pause(1300);}
const cards=()=>[...document.querySelectorAll('#events .v9-event,#happenings .v9-story')].map(e=>({footerOverflow:e.lastElementChild.getBoundingClientRect().bottom-e.getBoundingClientRect().bottom,textOverflow:[...e.querySelectorAll(':scope>p,:scope>h3')].some(p=>p.scrollHeight>p.clientHeight+1),font:getComputedStyle(e.querySelector('h3')||e.querySelector('p')).fontSize}));
try{await connect();await send('Page.enable');await send('Runtime.enable');const baseline=JSON.parse(fs.readFileSync(path.join(dir,'baseline.json')));
for(const [width,height]of [[1366,650],[1534,900],[390,844]]){
await viewport(width,height);await load();const before=baseline[width+'x'+height];const data=await evaluate(()=>({height:document.documentElement.scrollHeight,sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})),text:[...document.querySelectorAll('#events h3,#happenings .v9-story>p')].map(e=>e.textContent),overflow:document.documentElement.scrollWidth-innerWidth}));
assert.deepEqual(data.text,before.text);assert.equal(data.overflow,0);for(const section of data.sections){const old=before.sections.find(s=>s.id===section.id);if(['events','happenings'].includes(section.id))assert(section.height<old.height-20);else assert(Math.abs(section.height-old.height)<2);}
data.before=before.sections.filter(s=>['events','happenings'].includes(s.id));report.viewports.push(data);
for(const id of ['events','happenings']){await jump(id);await screenshot(id+'-'+width);const measurements=await evaluate(cards);assert(measurements.every(c=>c.footerOverflow<=1&&!c.textOverflow));const left=await evaluate(id=>document.querySelector('#'+id+' .v14-gallery-track').scrollLeft,id);await evaluate(id=>document.querySelector('[aria-label="Next '+id+'"]').click(),id);await pause(900);assert(await evaluate(({id,left})=>document.querySelector('#'+id+' .v14-gallery-track').scrollLeft>left,{id,left}));}
for(const tab of ['Gallery','Vlog','Blog']){await evaluate(t=>document.getElementById('tab-'+t).click(),tab);await pause(1250);assert((await evaluate(cards)).every(c=>c.footerOverflow<=1&&!c.textOverflow));if(width===1366)await screenshot('happenings-'+tab);}
}
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();await jump('events');assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('#events .v14-gallery-entry')).animationName),'none');assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,sections:report.viewports.map(v=>({width:v.sections.length,after:v.sections.filter(s=>['events','happenings'].includes(s.id)),before:v.before}))}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
