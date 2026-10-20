import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v36');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9258;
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











const report={errors,viewports:[]};const source=JSON.parse(fs.readFileSync('data/home-reference-v9.json'));const before=JSON.parse(fs.readFileSync('qa-v35/verification.json'));
async function jump(id){await evaluate(id=>{document.documentElement.style.scrollBehavior='auto';const e=document.getElementById(id);scrollTo({top:e.getBoundingClientRect().top+scrollY-document.querySelector('header').offsetHeight,behavior:'instant'});},id);await pause(1100);}
async function fit(){return evaluate(()=>[...document.querySelectorAll('#happenings .v9-story,#events .v9-event')].filter(e=>e.offsetHeight).map(e=>({text:e.textContent.slice(0,50),height:e.clientHeight,overflow:e.scrollHeight-e.clientHeight,clipped:[...e.querySelectorAll(':scope>p,:scope>h3')].some(p=>p.scrollHeight>p.clientHeight+1),lastBottom:e.lastElementChild.offsetTop+e.lastElementChild.offsetHeight}))); }
try{await connect();await send('Page.enable');await send('Runtime.enable');
for(const [width,height]of [[1366,650],[1024,768],[390,844]]){
 await viewport(width,height);await load();const m={width,height};
 const old=before.viewports.find(v=>v.width===width);
 m.sections=await evaluate(()=>[...document.querySelectorAll('.v9-site>section')].map(e=>({id:e.id,height:e.offsetHeight})));
 for(const s of m.sections){const b=old.sections.find(v=>v.id===s.id);if(!['welcome','events','happenings'].includes(s.id))assert.equal(s.height,b.height);if(s.id==='events'){assert(s.height<b.height);assert(s.height>b.height-40);}}
 await jump('welcome');
 if(width<=1050){await evaluate(()=>document.querySelector('[aria-controls="welcome-equipped"]').click());await pause(500);}
 const link=await evaluate(()=>{const a=document.querySelector('#welcome-equipped>.v9-link'),s=getComputedStyle(a),p=a.parentElement;const r=a.getBoundingClientRect(),b=p.getBoundingClientRect();return{label:a.textContent,href:a.getAttribute('href'),visibility:s.visibility,bottom:r.bottom,containerBottom:b.bottom};});
 assert(link.label.includes('Know More'));assert.equal(link.href,'/student-life');assert.equal(link.visibility,'visible');assert(link.bottom<=link.containerBottom+1);m.equippedLink=link;await screenshot('welcome-equipped-'+width);
 await jump('events');m.eventFit=await fit();assert(m.eventFit.every(c=>c.overflow<=1&&!c.clipped&&c.lastBottom<=c.height));await screenshot('events-'+width);
 await jump('happenings');
 assert.equal(await evaluate(()=>document.querySelectorAll('#happenings [role="tablist"],#happenings [role="tab"],#happenings [role="tabpanel"]').length),0);
 m.groups=await evaluate(()=>[...document.querySelectorAll('.v36-happening-group')].map(e=>{const r=e.getBoundingClientRect(),heading=e.querySelector('.v36-happening-heading'),track=e.querySelector('.v14-gallery-track');return{label:heading.textContent,top:r.top,bottom:r.bottom,width:r.width,cards:e.querySelectorAll('.v9-story').length,cardWidth:e.querySelector('.v9-story').offsetWidth,headingId:heading.id,regionLabel:track.getAttribute('aria-labelledby'),hrefs:[...e.querySelectorAll('.v9-story')].map(a=>a.getAttribute('href'))};}));
 assert.deepEqual(m.groups.map(g=>g.label),['Blog','Vlog','Gallery']);
 m.groups.forEach((g,i)=>{assert.equal(g.cards,4);assert.equal(g.headingId,g.regionLabel);if(i)assert(g.top>=m.groups[i-1].bottom+12);if(width>760)assert(g.cardWidth<g.width*.45);});
 assert.deepEqual(m.groups[0].hrefs,source.blogs.map(b=>b.href));assert.deepEqual(m.groups[1].hrefs,source.vlogs.map(b=>b.href));assert.deepEqual(m.groups[2].hrefs,source.gallery.map(b=>b.href));
 const texts=await evaluate(()=>({blog:[...document.querySelectorAll('.v36-happening-group:first-child .v9-story>p')].map(e=>e.textContent),vlog:[...document.querySelectorAll('.v9-vlog-story>h3')].map(e=>e.textContent),gallery:[...document.querySelectorAll('.v9-gallery-story>h3')].map(e=>e.textContent)}));
 assert.deepEqual(texts.blog,source.blogs.map(b=>b.copy));assert.deepEqual(texts.vlog,source.vlogs.map(b=>b.title));assert.deepEqual(texts.gallery,source.gallery.map(b=>b.title));
 m.cardFit=await fit();assert(m.cardFit.every(c=>c.overflow<=1&&!c.clipped&&c.lastBottom<=c.height));await screenshot('happenings-blog-'+width);
 for(let i=0;i<3;i++){
  await evaluate(i=>{const e=document.querySelectorAll('.v36-happening-group')[i];scrollTo({top:e.getBoundingClientRect().top+scrollY-document.querySelector('header').offsetHeight,behavior:'instant'});},i);await pause(1000);
  await screenshot('happenings-'+i+'-'+width);
  const start=await evaluate(i=>document.querySelectorAll('.v36-happening-group .v14-gallery-track')[i].scrollLeft,i);
  await evaluate(i=>document.querySelectorAll('.v36-happening-group')[i].querySelector('.v14-gallery-controls button:last-child').click(),i);await pause(700);
  assert((await evaluate(i=>document.querySelectorAll('.v36-happening-group .v14-gallery-track')[i].scrollLeft,i))>start+10);
  const trackId=await evaluate(i=>{const t=document.querySelectorAll('.v36-happening-group .v14-gallery-track')[i];t.focus();return t.id;},i);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await pause(700);
  assert((await evaluate(id=>document.getElementById(id).scrollLeft,trackId))<start+5);
 }
 assert.equal(await evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);report.viewports.push(m);
}
const route=await fetch('http://127.0.0.1:3500/student-life');assert.equal(route.status,200);assert((await route.text()).includes('Campus facilities'));
await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await load();
assert.equal(await evaluate(()=>document.querySelectorAll('.v36-happening-group').length),3);
assert.equal(errors.length,0);report.pass=true;console.log(JSON.stringify(report.viewports.map(v=>({width:v.width,sections:v.sections.filter(s=>['welcome','events','happenings'].includes(s.id)),groups:v.groups.map(g=>({label:g.label,width:g.width,cardWidth:g.cardWidth}))}))));
}catch(e){report.failure=String(e.stack||e);console.error(e);process.exitCode=1;await screenshot('failure').catch(()=>{});}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
