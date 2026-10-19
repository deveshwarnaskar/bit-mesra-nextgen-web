import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v15');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9237;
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
const report={responsive:[],seekSamples:[],counts:null,interactions:[],reducedMotion:null,errors};
try{
 await connect();await send('Page.enable');await send('Runtime.enable');await viewport(1440,1000);await load();
 const media=await evaluate(()=>[...document.querySelectorAll('video source')].map(e=>e.getAttribute('src')));
 assert.deepEqual(media,['/media/cinematic/campus-blueprint-v15.mp4']);
 await screenshot('slideshow-desktop');
 assert.deepEqual(await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent)),['0+','0+','0','0']);
 for(const progress of[.57,.64,.75,.89]){
  await filmProgress(progress);const sample=await padMeasurement();report.seekSamples.push(sample);
  for(const pad of sample.pads){assert(pad.error<7,`${pad.label} drift ${pad.error}`);assert(pad.hittable,pad.label+' not hittable');}
 }
 await screenshot('film-desktop');
 const buttons=await evaluate(()=>[...document.querySelectorAll('.v10-pad-face')].map(e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};}));
 for(let i=0;i<3;i++){
  const p=buttons[i];await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p.x,y:p.y});await pause(220);
  const hover=await evaluate(i=>document.querySelectorAll('.v10-pad-face')[i].getAttribute('aria-expanded'),i);assert.equal(hover,'true');
  const box=await evaluate(i=>{const e=document.querySelectorAll('.v10-pad-description')[i];const r=e.getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,visibility:getComputedStyle(e).visibility};},i);
  assert(box.left>=0&&box.right<=1441&&box.top>=82,'desktop description clipped');
  if(i===1)await screenshot('mission-hover-desktop');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape'});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape'});await pause(100);
  assert.equal(await evaluate(i=>document.querySelectorAll('.v10-pad-face')[i].getAttribute('aria-expanded'),i),'false');
  report.interactions.push({index:i,hover:true,escape:true,popup:box});
 }
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:10,y:130});
 await evaluate(()=>document.querySelector('.v10-pad-face').focus());await pause(200);
 assert.equal(await evaluate(()=>document.querySelector('.v10-pad-face').getAttribute('aria-expanded')),'true');
 await evaluate(()=>document.querySelector('.v9-stats').scrollIntoView({block:'center',behavior:'instant'}));await pause(120);
 const mid=await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent));
 assert(Number(mid[2])>0&&Number(mid[2])<780,'numbers do not count from zero');
 await until(()=>document.querySelector('.v9-stats').dataset.counting==='complete','counter completion');
 const end=await evaluate(()=>[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent));assert.deepEqual(end,['71+','50000+','780','79']);
 await evaluate(()=>document.querySelector('#welcome').scrollIntoView({block:'start',behavior:'instant'}));await pause(200);await screenshot('welcome-desktop');
 await evaluate(()=>scrollTo({top:0,behavior:'instant'}));await pause(200);await evaluate(()=>document.querySelector('.v9-stats').scrollIntoView({block:'center',behavior:'instant'}));await pause(100);
 assert.equal(await evaluate(()=>document.querySelector('.v9-stats').dataset.counting),'complete');report.counts={start:['0+','0+','0','0'],mid,end,once:true};
 for(const [width,height]of[[1920,894],[1920,1080],[1920,950],[1024,900],[768,950],[390,844],[320,760]]){
  await viewport(width,height);await load();await filmProgress(.9);const measure=await padMeasurement();
  for(const pad of measure.pads){assert(pad.error<4,'responsive alignment '+width);assert(pad.inViewport,'pad clipped at '+width);assert(pad.hittable,'pad blocked at '+width);}
  assert(await evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'horizontal overflow '+width);
  if(width>700){
   assert.equal(measure.fit,'fill','desktop must fill the complete section');
   const coverage=await evaluate(()=>{const a=document.querySelector('.v9-cinema-stage').getBoundingClientRect(),b=document.querySelector('.v10-pad-scene').getBoundingClientRect();return Math.max(Math.abs(a.left-b.left),Math.abs(a.right-b.right),Math.abs(a.top-b.top),Math.abs(a.bottom-b.bottom));});
   assert(coverage<1,'desktop scene has letterbox gutters');
  }
  if(width===1920&&height===894)await screenshot('film-edge-to-edge');
  if(width===390){await screenshot('film-mobile');const p=measure.pads[0].center;
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:10,y:120});
   await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
   await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x,y:p.y}]});
   await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pause(220);
   assert.equal(await evaluate(()=>document.querySelector('.v10-pad-face').getAttribute('aria-expanded')),'true','first touch should open description');
   assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v10-pad-description')).visibility),'visible');
   await screenshot('vision-mobile');
   const popup=await evaluate(()=>{const r=document.querySelector('.v10-pad-description').getBoundingClientRect();return{left:r.left,right:r.right,top:r.top};});assert(popup.left>=0&&popup.right<=390&&popup.top>=72,'mobile description clipped');
   await send('Emulation.setTouchEmulationEnabled',{enabled:false});report.mobileTouch=true;
  }
  report.responsive.push({width,height,...measure});
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await viewport(1440,1000);await load();
 await until(()=>document.querySelector('.v11-reduced-campus').complete&&document.querySelector('.v11-reduced-campus').naturalWidth>0,'reduced-motion photograph');
 const reduced=await evaluate(()=>({count:[...document.querySelectorAll('.v9-stats strong')].map(e=>e.textContent),reveal:document.querySelector('.v15-cinema').dataset.reveal,film:getComputedStyle(document.querySelector('video')).display,poster:document.querySelector('.v11-reduced-campus').getAttribute('src'),posterWidth:document.querySelector('.v11-reduced-campus').naturalWidth,posterOpacity:getComputedStyle(document.querySelector('.v9-opening-photo')).opacity}));
 assert.deepEqual(reduced.count,['71+','50000+','780','79']);assert.equal(reduced.reveal,'true');assert.equal(reduced.film,'none');assert.equal(reduced.posterOpacity,'1');assert(reduced.posterWidth>0);report.reducedMotion=reduced;
 await screenshot('reduced-motion-desktop');
 assert.equal(errors.length,0,errors.join('\n'));report.pass=true;
 fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({pass:true,widths:report.responsive.map(r=>r.width),maxPadCenterError:Math.max(...[...report.responsive,...report.seekSamples].flatMap(s=>s.pads.map(p=>p.error))),counts:report.counts,interactions:report.interactions.length,reducedMotion:report.reducedMotion,errors}));
}catch(e){report.failure=String(e.stack||e);fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));await screenshot('failure').catch(()=>{});console.error(e);process.exitCode=1;}
finally{if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();}
