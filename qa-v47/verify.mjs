import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v47');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9272;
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





const source=JSON.parse(fs.readFileSync('data/home-reference-v9.json','utf8'));
const report={errors,checks:[]};
async function details(){return evaluate(()=>({copy:document.querySelector('#welcome-about>p').textContent,body:getComputedStyle(document.querySelector('#welcome-about>p')).fontSize,equipped:getComputedStyle(document.querySelector('#welcome-equipped>p')).fontSize,heading:getComputedStyle(document.querySelector('#v9-welcome-title')).fontFamily,portrait:getComputedStyle(document.querySelector('.v42-portrait img')).maskImage,pillars:[...document.querySelectorAll('.v42-pillar>p,.v42-pillar li')].map(e=>getComputedStyle(e).fontSize),credentials:[...document.querySelectorAll('.v43-credentials strong')].map(e=>getComputedStyle(e).fontSize),overflow:document.documentElement.scrollWidth-innerWidth,welcomeHeight:document.querySelector('#welcome').offsetHeight,otherSections:[...document.querySelectorAll('.v9-site>section')].filter(e=>!['welcome','slideshow-hero'].includes(e.id)).map(e=>({id:e.id,height:e.offsetHeight,links:[...e.querySelectorAll('a')].map(a=>a.getAttribute('href'))}))}));}
async function revealWelcome(){await evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.querySelector('#welcome').scrollIntoView({block:'start',behavior:'instant'});});await until(()=>document.querySelector('.v42-portrait img').naturalWidth>0,'portrait');await pause(850);}
async function wholeWelcome(name){for(const selector of ['.v42-pillar-vision','.v42-pillar-history']){await evaluate(s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'}),selector);await pause(850);}
 const clip=await evaluate(()=>{const r=document.querySelector('#welcome').getBoundingClientRect();return{x:0,y:r.y+scrollY,width:innerWidth,height:r.height,scale:1};});
 const shot=await send('Page.captureScreenshot',{format:'jpeg',quality:88,captureBeyondViewport:true,clip});fs.writeFileSync(path.join(dir,name+'.jpg'),Buffer.from(shot.data,'base64'));}
try{await connect();await send('Page.enable');await send('Runtime.enable');
 for(const[width,height]of[[1534,750],[1366,750],[1024,768],[390,844],[320,740]]){
  await viewport(width,height);await load('https://bit-mesra-new.vercel.app/');const before=await details();
  await load('http://127.0.0.1:3501/');await revealWelcome();const after=await details();assert.equal(after.copy,source.welcome);assert.equal(after.overflow,0);assert.equal(after.portrait,'none');assert(parseFloat(after.body)>=16);assert(parseFloat(after.equipped)>=16);assert(after.pillars.every(f=>parseFloat(f)>=15.5));assert.deepEqual(after.otherSections,before.otherSections);
  await screenshot('welcome-top-'+width);await wholeWelcome('welcome-full-'+width);
  if(width<=390){await evaluate(()=>document.querySelector('.v24-welcome-switch button:nth-child(2)').click());await pause(450);assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('#welcome-equipped')).visibility),'visible');await revealWelcome();await screenshot('welcome-equipped-'+width);await evaluate(()=>document.querySelector('.v42-pillar-vision').scrollIntoView({block:'start',behavior:'instant'}));await screenshot('welcome-pillars-'+width);}
  report.checks.push({width,beforeBody:before.body,...after});
 }
 await viewport(1366,750);await load('https://bit-mesra-original.vercel.app/',true);const originalBody=await evaluate(()=>getComputedStyle(document.querySelector('#welcome-about>p')).fontSize);await load('http://127.0.0.1:3500/',true);assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('#welcome-about>p')).fontSize),originalBody);assert.equal(await evaluate(()=>document.querySelector('#welcome-about>p').textContent),source.welcome);
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load('http://127.0.0.1:3501/');await revealWelcome();assert(await evaluate(()=>[...document.querySelectorAll('.v42-pillar')].every(e=>Number(getComputedStyle(e).opacity)===1)));
 assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,checks:report.checks.map(c=>({width:c.width,before:c.beforeBody,body:c.body,equipped:c.equipped,welcomeHeight:c.welcomeHeight,overflow:c.overflow})),originalBody}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
