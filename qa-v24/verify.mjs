import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v24');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9246;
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
const report={errors};
async function jump(id){await evaluate(id=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById(id);window.scrollTo({top:e.getBoundingClientRect().top+scrollY-82,behavior:'instant'});},id);await pause(1000);}
try{
 await connect();await send('Page.enable');await send('Runtime.enable');await viewport(1534,900);await load();
 report.initialStats=await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent));
 assert.deepEqual(report.initialStats,['0+','0+','0','0','₹0 Cr']);
 await jump('welcome');await until(()=>document.querySelector('.v9-stats').dataset.counting==='complete','counters');
 report.finalStats=await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent));
 assert.deepEqual(report.finalStats,['71+','50000+','780','79','₹30 Cr']);
 assert(await evaluate(()=>getComputedStyle(document.querySelector('.v24-equipped')).display!=='none'));
 await screenshot('welcome-desktop');
 const baseline=JSON.parse(fs.readFileSync(path.join(dir,'baseline.json')));
 report.layout=await evaluate(()=>({height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth-innerWidth,sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.getBoundingClientRect().height}))}));
 report.originalHeight=baseline.height;assert(report.layout.height<=baseline.height);assert.equal(report.layout.overflow,0);
 await jump('research');await until(()=>[...document.querySelectorAll('.v24-grant-card img')].every(i=>i.complete&&i.naturalWidth>0),'portraits');
 report.cards=await evaluate(()=>[...document.querySelectorAll('.v24-grant-card')].map(e=>({name:e.querySelector('h3').textContent,amount:e.querySelector('footer strong').textContent,image:e.querySelector('img').naturalWidth,cardHeight:e.getBoundingClientRect().height})));
 assert.equal(report.cards.length,4);assert.equal(report.cards[0].amount,'₹42,58,080');
 const stage=await evaluate(()=>document.querySelector('.v24-research-stage').offsetHeight);
 await screenshot('research-desktop');
 await evaluate(()=>document.querySelector('[aria-label="Next research projects"]').click());await pause(1100);
 assert(await evaluate(()=>document.querySelector('.v24-grants-rail').scrollLeft>50));
 await screenshot('research-next');
 const railFocus=await evaluate(()=>{const e=document.querySelector('.v24-grants-rail');e.focus();return e.scrollLeft;});
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await pause(1100);
 assert((await evaluate(()=>document.querySelector('.v24-grants-rail').scrollLeft))<railFocus);
 await evaluate(()=>document.getElementById('research-tab-areas').click());await pause(600);assert.equal(await evaluate(()=>document.querySelector('.v24-research-stage').offsetHeight),stage);
 assert(await evaluate(()=>!document.getElementById('research-areas').hidden&&document.getElementById('research-grants').hidden));await screenshot('research-areas');
 await evaluate(()=>document.getElementById('research-tab-areas').focus());await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await pause(600);
 assert(await evaluate(()=>document.activeElement.id==='research-tab-grants'&&!document.getElementById('research-grants').hidden));
 await viewport(390,844);await load();await jump('welcome');await pause(800);await screenshot('welcome-mobile');
 assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
 const welcomeHeight=await evaluate(()=>document.getElementById('welcome').offsetHeight);await evaluate(()=>document.querySelector('[aria-controls="welcome-equipped"]').click());await pause(500);assert(await evaluate(()=>getComputedStyle(document.getElementById('welcome-equipped')).visibility==='visible'&&getComputedStyle(document.getElementById('welcome-about')).visibility==='hidden'));assert.equal(await evaluate(()=>document.getElementById('welcome').offsetHeight),welcomeHeight);await screenshot('equipped-mobile');
 await evaluate(()=>{const e=document.querySelector('.v9-stats');e.scrollLeft=e.scrollWidth;});await screenshot('grant-counter-mobile');
 await jump('research');await screenshot('research-mobile');
 const touch=await evaluate(()=>{const r=document.querySelector('.v24-grants-rail').getBoundingClientRect();return{x:r.right-35,y:Math.min(innerHeight-70,r.top+135)};});
 await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:touch.x,y:touch.y}]});
 for(let i=1;i<=8;i++){await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touch.x-i*26,y:touch.y}]});await pause(24);}
 await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(1200);
 report.mobileScroll=await evaluate(()=>document.querySelector('.v24-grants-rail').scrollLeft);assert(report.mobileScroll>50);assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);await screenshot('research-mobile-swiped');
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();await jump('welcome');
 assert.deepEqual(await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent)),report.finalStats);
 await jump('research');report.reduced=await evaluate(()=>({animation:getComputedStyle(document.getElementById('research-grants')).animationName,transform:getComputedStyle(document.querySelector('.v24-grant-card')).transform}));
 assert.equal(report.reduced.animation,'none');assert.equal(report.reduced.transform,'none');
 for(const width of [320,768,1280,1920]){await viewport(width,900);await load();assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);await jump('welcome');assert(await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].every(e=>e.scrollWidth<=e.clientWidth)));await jump('research');await screenshot('research-'+width);}
 assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify(report));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
