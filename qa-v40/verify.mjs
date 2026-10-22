import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v40');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9262;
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


const report={errors,viewports:[]},before=JSON.parse(fs.readFileSync('qa-v40/before.json'));
try{await connect();await send('Page.enable');await send('Runtime.enable');await load();await until(()=>Object.keys(document.querySelector('#research-tab-areas')).some(k=>k.startsWith('__reactProps')),'interactive homepage');
for(const[width,height]of[[1534,750],[1366,650],[1024,768],[390,844],[320,700]]){
 await viewport(width,height);await pause(300);
 const base=before.viewports.find(v=>v.width===width);
 const m=await evaluate(()=>{
  const metric=s=>{const e=document.querySelector(s),c=getComputedStyle(e);return{height:e.offsetHeight,paddingTop:c.paddingTop,paddingBottom:c.paddingBottom};};
  return{width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,sections:Object.fromEntries(['welcome','admissions','programmes','research','campuses','events','happenings'].map(id=>[id,metric('#'+id)])),programmeImage:metric('.v9-programme-photo'),copy:[...document.querySelectorAll('#admissions,#programmes,#research,#campuses')].map(e=>e.textContent)};
 });
 assert.equal(m.overflow,0);assert.deepEqual(m.copy,base.copy);
 for(const id of ['welcome','events','happenings'])assert.equal(m.sections[id].height,base.sections[id].height,id+' changed unexpectedly');
 m.increase=Object.fromEntries(['admissions','programmes','research','campuses'].map(id=>[id,m.sections[id].height-base.sections[id].height]));
 assert(m.increase.programmes>m.increase.admissions&&m.increase.admissions>m.increase.research);assert(m.increase.campuses>0);
 assert(m.programmeImage.height>base.programmeImage.height);
 for(const id of ['admissions','programmes','research','campuses']){
  await evaluate(id=>document.querySelector('#'+id).scrollIntoView({block:'center',behavior:'instant'}),id);await pause(850);
  if(id==='campuses'){
   await until(()=>[...document.querySelectorAll('.v39-campus-frame img')].every(i=>i.complete&&i.naturalWidth>0),'campus photos');
   m.mosaic=await evaluate(()=>{
    const r=e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,right:b.right,bottom:b.bottom,width:b.width,height:b.height};};
    return{gap:getComputedStyle(document.querySelector('.v39-campus-grid')).gap,frames:[...document.querySelectorAll('.v39-campus-frame')].map(e=>({rect:r(e),border:getComputedStyle(e).borderWidth,visible:e.contains(document.elementFromPoint(e.getBoundingClientRect().x+e.clientWidth/2,e.getBoundingClientRect().y+e.clientHeight/2)),text:e.textContent}))};
   });
   assert.equal(m.mosaic.frames.length,6);assert.equal(m.mosaic.gap,'0px');
   for(const f of m.mosaic.frames){assert(Math.abs(f.rect.width-f.rect.height)<1);assert.equal(f.border,'0px');assert(f.visible);assert(f.rect.x>=0&&f.rect.right<=width+1);}
   for(const [a,b]of[[0,1],[1,2],[3,4],[4,5]])assert(Math.abs(m.mosaic.frames[a].rect.right-m.mosaic.frames[b].rect.x)<.1);
   assert(Math.abs(m.mosaic.frames[0].rect.bottom-m.mosaic.frames[3].rect.y)<.1);
  }
  await screenshot(id+'-'+width);
 }
 delete m.copy;report.viewports.push(m);
}
await viewport(1366,650);await evaluate(()=>{document.querySelector('#research').scrollIntoView({block:'center',behavior:'instant'});document.querySelector('#research-tab-areas').click();});await pause(800);
assert.equal(await evaluate(()=>document.querySelector('#research-areas').hidden),false);await screenshot('research-areas-1366');
await evaluate(()=>document.querySelector('#research-tab-grants').click());await pause(500);
assert.equal(await evaluate(()=>document.querySelector('#research-grants').hidden),false);
assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify({pass:true,viewports:report.viewports.map(v=>({width:v.width,increase:v.increase,heights:Object.fromEntries(Object.entries(v.sections).map(([k,x])=>[k,x.height]))}))}));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
