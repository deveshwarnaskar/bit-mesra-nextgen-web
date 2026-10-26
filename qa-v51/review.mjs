import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v51');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9279;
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






async function metrics(){return evaluate(()=>({
 sections:['events','happenings'].map(id=>{const e=document.getElementById(id);return{id,height:e.offsetHeight,padding:getComputedStyle(e).paddingBlock,gap:getComputedStyle(e.querySelector('.v9-section-top')).marginBottom};}),
 cards:[...document.querySelectorAll('#events .v9-event,#happenings .v9-story')].map(e=>({width:e.offsetWidth,height:e.offsetHeight,text:e.textContent,href:e.getAttribute('href')})),
 programmeFrames:[...document.querySelectorAll('.v9-programme-photo')].map(e=>({width:e.offsetWidth,height:e.offsetHeight,clip:getComputedStyle(e).clipPath})),
 recruiter:{weight:getComputedStyle(document.querySelector('.v45-logo-toolbar>a')).fontWeight,colour:getComputedStyle(document.querySelector('.v45-logo-toolbar>a')).color,arrows:document.querySelectorAll('.v45-logo-toolbar>a svg').length,text:document.querySelector('.v45-logo-toolbar>a').textContent.trim(),href:document.querySelector('.v45-logo-toolbar>a').getAttribute('href')},
 overflow:document.documentElement.scrollWidth-innerWidth
}));}
async function reveal(id){await evaluate(id=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById(id);window.scrollTo({top:e.getBoundingClientRect().top+scrollY-82,behavior:'instant'});},id);await pause(1000);}
const report={errors,checks:[]};
try{await connect();await send('Page.enable');await send('Runtime.enable');
for(const[width,height]of[[1366,850],[390,844]]){
 await viewport(width,height);await load('https://bit-mesra-new.vercel.app/');const before=await metrics();
 await evaluate(()=>{document.querySelector('.v45-logo-toolbar>a svg')?.remove();const s=document.createElement('style');s.textContent='.v41-site-new .v45-logo-toolbar>a{font-weight:600}.v41-site-new .v9-events,.v41-site-new .v9-happenings{padding-block:40px}.v41-site-new .v9-events .v9-section-top,.v41-site-new .v9-happenings .v9-section-top{margin-bottom:22px}.v41-site-new #happenings .v36-happening-rows{gap:24px}@media(max-width:760px){.v41-site-new .v9-events,.v41-site-new .v9-happenings{padding-block:32px}}';document.head.append(s);});
 const after=await metrics();assert.deepEqual(after.cards,before.cards);assert.deepEqual(after.programmeFrames,before.programmeFrames);assert.equal(after.recruiter.weight,'600');assert.equal(after.recruiter.arrows,0);assert.equal(after.overflow,0);assert(after.sections.every((s,i)=>s.height>before.sections[i].height));
 for(const id of ['events','happenings']){await reveal(id);await screenshot('draft-'+id+'-'+width);}report.checks.push({width,before,after});
}report.pass=true;console.log(JSON.stringify(report.checks.map(c=>({width:c.width,sections:c.after.sections,cardsUnchanged:true}))));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;}
finally{fs.writeFileSync(path.join(dir,'spacing-review.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
