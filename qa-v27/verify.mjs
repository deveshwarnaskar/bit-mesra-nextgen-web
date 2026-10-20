import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v27');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9249;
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
async function jump(id){await evaluate(id=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById(id);scrollTo({top:e.getBoundingClientRect().top+scrollY-82,behavior:'instant'});},id);await pause(1300);if(id==='welcome')await until(()=>document.querySelector('.v9-stats').dataset.counting==='complete','counters');}
const checkCards=()=>[...document.querySelectorAll('.v24-grant-card,#events .v9-event,#happenings .v9-story')].map(e=>({class:e.className,height:e.offsetHeight,width:e.offsetWidth,footerOverflow:e.lastElementChild.getBoundingClientRect().bottom-e.getBoundingClientRect().bottom,textOverflow:[...e.querySelectorAll(':scope>p,:scope>h3')].some(p=>p.scrollHeight>p.clientHeight+1)}));
try{await connect();await send('Page.enable');await send('Runtime.enable');const baseline=JSON.parse(fs.readFileSync(path.join(dir,'baseline.json')));
for(const [width,height]of [[1366,650],[1534,900],[390,844]]){
 await viewport(width,height);await load();const m=await evaluate(()=>({height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth-innerWidth,sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})),headingFont:getComputedStyle(document.querySelector('#events h2')).fontSize,bodyFont:getComputedStyle(document.querySelector('#happenings .v9-story>p')).fontSize}));
 m.before=baseline[width+'x'+height].height;m.reduction=m.before-m.height;report.viewports.push(m);assert.equal(m.overflow,0);assert(m.reduction>250);
 for(const s of m.sections){const old=baseline[width+'x'+height].sections.find(v=>v.id===s.id);if(s.id==='campus-film')assert.equal(s.height,old.height);else assert(s.height<old.height);}
 for(const id of ['welcome','admissions','programmes','research','campuses','events','happenings']){await jump(id);assert((await evaluate(checkCards)).every(c=>c.footerOverflow<=1&&!c.textOverflow));if(width!==1534)await screenshot(id+'-'+width);}
 await jump('research');await evaluate(()=>document.querySelector('[aria-label="Next research projects"]').click());await pause(900);assert(await evaluate(()=>document.querySelector('.v24-grants-rail').scrollLeft>20));
 await evaluate(()=>document.getElementById('research-tab-areas').click());await pause(700);
 const area=await evaluate(()=>{const e=document.querySelector('.v9-research-panel.is-active');return {bottom:e.getBoundingClientRect().bottom,linkBottom:e.querySelector('.v9-cta').getBoundingClientRect().bottom,titleBottom:e.querySelector('.v9-research-toggle>span').getBoundingClientRect().bottom,copyTop:e.querySelector('.v9-research-details>p').getBoundingClientRect().top};});
 assert(area.linkBottom<=area.bottom+1);assert(area.titleBottom<=area.copyTop+1);await screenshot('areas-'+width);
 await jump('events');await evaluate(()=>document.querySelector('[aria-label="Next events"]').click());await pause(900);assert(await evaluate(()=>document.querySelector('#events .v14-gallery-track').scrollLeft>20));
 await jump('happenings');for(const tab of ['Gallery','Vlog','Blog']){await evaluate(t=>document.getElementById('tab-'+t).click(),tab);await pause(1300);assert((await evaluate(checkCards)).every(c=>c.footerOverflow<=1&&!c.textOverflow));}
 await jump('campuses');const old=await evaluate(()=>document.querySelector('.v14-campus-postcard[data-selected="true"]').textContent);await evaluate(()=>document.querySelector('[aria-label="Next campus"]').click());await pause(900);assert.notEqual(await evaluate(()=>document.querySelector('.v14-campus-postcard[data-selected="true"]').textContent),old);
}
for(const width of [320,768,1920]){await viewport(width,900);await load();assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);await jump('research');assert((await evaluate(checkCards)).every(c=>c.footerOverflow<=1&&!c.textOverflow));await screenshot('research-'+width);}
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();await jump('research');assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v24-grant-card')).transform),'none');assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify(report));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
