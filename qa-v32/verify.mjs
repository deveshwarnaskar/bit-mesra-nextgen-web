import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v32');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9254;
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
async function filmProgress(progress){await evaluate(p=>{
 const e=document.querySelector('#campus-film');const h=document.querySelector('header').getBoundingClientRect().height;
 const start=e.getBoundingClientRect().top+scrollY-h;
 const end=e.getBoundingClientRect().top+scrollY+e.offsetHeight-innerHeight;
 document.documentElement.style.scrollBehavior='auto';window.scrollTo({top:start+(end-start)*p,behavior:'instant'});
},progress);await pause(600);await until(()=>!document.querySelector('video').seeking,'seek');await pause(120);}
async function padMeasurement(){return evaluate(()=>{
 const video=document.querySelector('video');const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(video,0,0,960,540);
 const pixels=ctx.getImageData(0,0,960,540).data,seen=new Uint8Array(960*540),queue=new Int32Array(960*540),components=[];
 const blue=i=>{const o=i*4;return pixels[o+2]-pixels[o]>65&&pixels[o+2]-pixels[o+1]>12&&pixels[o+1]-pixels[o]>12;};
 for(let y=365;y<540;y++)for(let x=0;x<960;x++){
  const seed=y*960+x;if(seen[seed]||!blue(seed))continue;
  let read=0,write=1,minX=x,maxX=x,minY=y,maxY=y;queue[0]=seed;seen[seed]=1;
  while(read<write){const i=queue[read++],px=i%960,py=(i/960)|0;minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);
   for(const n of[i-1,i+1,i-960,i+960])if(n>=365*960&&n<960*540&&!seen[n]&&blue(n)){seen[n]=1;queue[write++]=n;}}
  if(write>230&&maxX-minX>25&&maxY-minY>6)components.push({area:write,x:(minX+maxX+1)/2/960,y:(minY+maxY+1)/2/540,width:(maxX-minX+1)/960,height:(maxY-minY+1)/540});
 }
 const pads=components.sort((a,b)=>b.area-a.area).slice(0,3).sort((a,b)=>a.x-b.x);
 const scene=document.querySelector('.v10-pad-scene').getBoundingClientRect();
 const results=[...document.querySelectorAll('.v10-pad-face')].map((button,i)=>{
  const r=button.getBoundingClientRect(),p=pads[i];
  const expected={x:scene.x+p.x*scene.width,y:scene.y+p.y*scene.height,width:p.width*scene.width,height:p.height*scene.height};
  return {label:button.getAttribute('aria-label'),center:{x:r.x+r.width/2,y:r.y+r.height/2},size:{width:r.width,height:r.height},expected,
   error:Math.hypot(r.x+r.width/2-expected.x,r.y+r.height/2-expected.y),
   inViewport:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,
   hittable:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===button};
 });return {time:video.currentTime,progress:document.querySelector('#campus-film').dataset.progress,fit:getComputedStyle(video).objectFit,pads:results};
});}









const report={errors,viewports:[]};const baseline=JSON.parse(fs.readFileSync(path.join(dir,'baseline.json')));
async function jump(id){await evaluate(id=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById(id);scrollTo({top:e.getBoundingClientRect().top+scrollY-document.querySelector('header').offsetHeight,behavior:'instant'});},id);await pause(1200);}
async function cardCheck(){
 return evaluate(()=>[...document.querySelectorAll('.v24-grant-card,.v14-gallery-depth>.v9-event,.v14-gallery-depth>.v9-story')].filter(e=>e.offsetHeight>0).map(e=>{
  const children=[...e.children].filter(c=>getComputedStyle(c).position!=='absolute');
  return{class:e.className,height:e.offsetHeight,overflow:e.scrollHeight-e.clientHeight,
   textClipping:children.filter(c=>c.tagName==='P'||c.tagName==='H3').map(c=>c.scrollHeight-c.clientHeight),
   bottomSpace:e.clientHeight-Math.max(...children.map(c=>c.offsetTop+c.offsetHeight)),
   overlaps:children.slice(1).map((c,i)=>children[i].offsetTop+children[i].offsetHeight-c.offsetTop)};
 }));
}
function assertCards(cards){for(const c of cards){assert(c.overflow<=2,JSON.stringify(c));assert(c.bottomSpace>=2,JSON.stringify(c));assert(c.overlaps.every(n=>n<=1),JSON.stringify(c));assert(c.textClipping.every(n=>n<=1),JSON.stringify(c));}}
try{
 await connect();await send('Page.enable');await send('Runtime.enable');
 for(const [width,height]of [[1366,650],[1024,768],[390,844]]){
  await viewport(width,height);await load();const before=baseline.viewports.find(v=>v.width===width);
  const m=await evaluate(()=>({width:innerWidth,page:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth-innerWidth,
   sections:[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})),
   icons:document.querySelector('.v16-mission-symbol').innerHTML,film:document.querySelector('video').currentSrc,notice:document.getElementById('notice-board').innerHTML}));
  assert.equal(m.overflow,0);assert.equal(m.icons,before.icons);assert.equal(m.film,before.film);assert.equal(m.notice,before.notice);
  delete m.icons;delete m.film;delete m.notice;
  m.reductions=m.sections.filter(s=>['research','events','happenings'].includes(s.id)).map(s=>({id:s.id,before:before.sections.find(b=>b.id===s.id).height,after:s.height}));
  for(const s of m.reductions){assert(s.after<s.before-8,JSON.stringify(s));assert(s.after>s.before*.8,JSON.stringify(s));}
  for(const s of m.sections.filter(s=>!['research','events','happenings'].includes(s.id)))assert.equal(s.height,before.sections.find(b=>b.id===s.id).height);
  for(const s of before.sections.filter(s=>['research','events','happenings'].includes(s.id))){
   const same=await evaluate(s=>{const p=new DOMParser().parseFromString(s.html,'text/html');return p.body.textContent===document.getElementById(s.id).textContent;},s);
   assert(same,s.id+' text changed');
  }
  await filmProgress(.92);const pads=await padMeasurement();assert(pads.pads.every(p=>p.error<3&&p.hittable));m.pads=pads;
  m.wave=[];
  for(const ms of [600,2100,4000]){
   const p=await evaluate(async ms=>{document.querySelectorAll('.v31-pad-wave').forEach(e=>{const a=e.getAnimations()[0];a.pause();a.currentTime=ms;});await new Promise(requestAnimationFrame);const s=getComputedStyle(document.querySelector('.v31-pad-wave')),t=new DOMMatrix(s.transform);return{ms,duration:s.animationDuration,stroke:s.strokeWidth,blur:s.filter,scaleX:t.a,scaleY:t.d,opacity:Number(s.opacity)};},ms);
   assert.equal(p.duration,'4.2s');assert.equal(p.stroke,'6px');assert(p.scaleX<1.076&&p.scaleY<1.281&&p.opacity<=.201);m.wave.push(p);
   if(width===1366)await screenshot('wave-'+ms);
  }
  assert(m.wave[2].scaleX>m.wave[0].scaleX+.04);assert(m.wave[2].opacity<m.wave[0].opacity);
  for(const id of ['research','events','happenings']){
   await jump(id);await screenshot(id+'-'+width);
   const lights=await evaluate(id=>{const e=document.querySelector('#'+id+' .v12-aurora');return{before:getComputedStyle(e,'::before').animationDuration,after:getComputedStyle(e,'::after').animationDuration,ribbons:getComputedStyle(e.querySelector('.v12-aurora__ribbons')).animationDuration};},id);
   assert(parseFloat(lights.before)>=40);assert.equal(lights.after,'32.5s');assert.equal(lights.ribbons,'60s');
   (m.lights??={})[id]=lights;const cards=await cardCheck();assertCards(cards);
  }
  m.cards=await cardCheck();
  await jump('research');
  await evaluate(()=>document.querySelector('[aria-label="Next research projects"]').click());await pause(800);
  assert(await evaluate(()=>document.querySelector('.v24-grants-rail').scrollLeft>20));
  await evaluate(()=>document.getElementById('research-tab-areas').click());await pause(650);
  await screenshot('research-areas-'+width);
  const area=await evaluate(()=>{const e=document.querySelector('.v9-research-panel.is-active');return{height:e.clientHeight,detailsBottom:e.querySelector('.v9-research-details').offsetTop+e.querySelector('.v9-research-details').offsetHeight,detailsHeight:e.querySelector('.v9-research-details').offsetHeight};});
  assert(area.detailsBottom<=area.height+1);m.area=area;
  await evaluate(()=>document.getElementById('research-tab-grants').click());await pause(200);
  await jump('events');
  await evaluate(()=>document.querySelector('#events .v14-gallery-controls button:last-child').click());await pause(800);
  assert(await evaluate(()=>document.querySelector('#events .v14-gallery-track').scrollLeft>20));
  await jump('happenings');
  for(const tab of ['Vlog','Gallery']){
   await evaluate(t=>document.getElementById('tab-'+t).click(),tab);await pause(1300);assertCards(await cardCheck());
   if(width!==1024)await screenshot('happenings-'+tab+'-'+width);
  }
  assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  report.viewports.push(m);
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();
 assert(await evaluate(()=>getComputedStyle(document.querySelector('.v31-pad-wave')).animationName==='none'&&[...document.querySelectorAll('.v12-aurora')].every(e=>getComputedStyle(e,'::before').animationName==='none')));
 assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify(report.viewports.map(v=>({width:v.width,reductions:v.reductions}))));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
