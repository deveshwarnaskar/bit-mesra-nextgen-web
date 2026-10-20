import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v17');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9239;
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


const report={hero:[],controls:[],notices:[],responsive:[],pads:[],errors};
async function click(selector){const p=await evaluate(sel=>{const r=document.querySelector(sel).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};},selector);await send('Input.dispatchMouseEvent',{type:'mouseMoved',...p});await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...p});await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...p});await pause(100);}
try{
 await connect();await send('Page.enable');await send('Runtime.enable');await viewport(1920,1080);await load();
 const hero=await evaluate(()=>({title:document.querySelector('h1').innerText,mesra:getComputedStyle(document.querySelector('.v16-hero-mesra')).fontSize,shade:getComputedStyle(document.querySelector('.v16-event-shade')).backgroundImage}));
 assert(!hero.title.includes('.'));assert.equal(hero.mesra,'180px');report.hero.push(hero);
 await screenshot('jubilee-desktop');
 const initial=await evaluate(()=>({slide:document.querySelector('.v11-opening-slideshow').dataset.slide,left:getComputedStyle(document.querySelector('.v17-slide-prev>span')).opacity,right:getComputedStyle(document.querySelector('.v17-slide-next>span')).opacity,background:getComputedStyle(document.querySelector('.v17-slide-edge')).backgroundColor}));
 assert.equal(initial.left,'0');assert.equal(initial.right,'0');assert.equal(initial.background,'rgba(0, 0, 0, 0)');report.controls.push(initial);
 await click('.v17-slide-next');await pause(950);
 assert.equal(await evaluate(()=>document.querySelector('.v11-opening-slideshow').dataset.slide),'1');
 assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v17-slide-next>span')).opacity),'1');
 await screenshot('convocation-arrow-desktop');
 await click('.v17-slide-prev');assert.equal(await evaluate(()=>document.querySelector('.v11-opening-slideshow').dataset.slide),'0');
 await click('.v17-slide-prev');assert.equal(await evaluate(()=>document.querySelector('.v11-opening-slideshow').dataset.slide),'6');
 await evaluate(()=>document.querySelector('.v17-slide-next').focus());await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});assert.equal(await evaluate(()=>document.querySelector('.v11-opening-slideshow').dataset.slide),'0');
 await evaluate(()=>document.activeElement.blur());await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:900,y:100});
 // Every source notice must remain available, with working encoded destinations.
 for(let i=0;i<6;i++){
  const notice=await evaluate(()=>{const e=document.querySelector('.v17-hero-notices'),a=e.querySelector('a');return{title:a.textContent,date:e.querySelector('.v17-notice-headline>span').textContent,href:a.getAttribute('href'),rect:e.getBoundingClientRect().toJSON()};});
  assert(notice.href.includes(encodeURIComponent(notice.title)));report.notices.push(notice);await click('.v17-notice-navigation button');
 }
 assert.equal(new Set(report.notices.map(n=>n.title)).size,6);
 await filmProgress(.9);const pads=await padMeasurement();assert(pads.pads.every(p=>p.error<3&&p.hittable));report.pads.push(pads);
 const icon=await evaluate(()=>{const e=document.querySelector('.v16-mission-symbol'),s=getComputedStyle(e);return{count:document.querySelectorAll('.v16-mission-symbol').length,background:s.backgroundImage,color:s.color,border:s.borderTopWidth,shadow:s.boxShadow,opacity:s.opacity,source:document.querySelector('video').currentSrc,notices:getComputedStyle(document.querySelector('.v17-hero-notices')).visibility};});
 assert.equal(icon.background,'none');assert.equal(icon.border,'0px');assert.equal(icon.shadow,'none');assert.equal(icon.color,'rgb(255, 255, 255)');assert.equal(icon.count,1);assert(icon.source.endsWith('campus-blueprint-v17.mp4'));assert.equal(icon.notices,'hidden');report.icon=icon;
 await screenshot('mission-desktop');
 // Seek through the formation rather than checking only the finished frame.
 for(const p of [.69,.75,.82]){await filmProgress(p);await screenshot('formation-'+p);}
 for(const [width,height] of [[1440,900],[1100,900],[390,844],[320,760]]){
  await viewport(width,height);await load();await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:width/2,y:height-10});await pause(150);
  const layout=await evaluate(()=>{const title=document.querySelector('h1').getBoundingClientRect(),n=document.querySelector('.v17-hero-notices').getBoundingClientRect(),c=document.querySelector('.v16-slide.is-current .v16-slide-caption').getBoundingClientRect();return{width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,title:title.toJSON(),notices:n.toJSON(),caption:c.toJSON()};});
  assert(!layout.overflow);assert(layout.title.left>=0&&layout.title.right<=width);assert(layout.notices.left>=0&&layout.notices.right<=width);assert(layout.notices.bottom<=height, 'notice falls below viewport');assert(layout.notices.bottom<layout.title.top||layout.notices.top>layout.title.bottom,'notice/title overlap');
  const apply=await evaluate(()=>document.querySelector('.v9-opening-bottom>.v9-cta').getBoundingClientRect().toJSON());assert(layout.notices.top>=apply.bottom || layout.notices.bottom<=apply.top,'notice/apply overlap');
  report.responsive.push(layout);await screenshot('hero-'+width);
  if(width<=700){await click('.v17-slide-next');await pause(950);await screenshot('convocation-'+width);await filmProgress(.9);await screenshot('mission-'+width);const p=await padMeasurement();assert(p.pads.every(v=>v.hittable&&v.error<3));report.pads.push(p);}
 }
 await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await viewport(1440,900);await load();
 await until(()=>{const e=document.querySelector('.v11-reduced-campus');return e.complete&&e.naturalWidth>0;},'reduced poster');
 assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.v17-slide-controls')).display),'none');await screenshot('reduced-motion');
 assert.equal(errors.length,0,errors.join('\n'));report.pass=true;console.log(JSON.stringify({pass:true,notices:report.notices.length,controls:'hidden/hover/previous/next/wrap/keyboard',responsive:report.responsive.map(r=>r.width),maxPadError:Math.max(...report.pads.flatMap(p=>p.pads.map(v=>v.error))),errors}));
}catch(e){report.failure=String(e.stack||e);await screenshot('failure').catch(()=>{});console.error(e);process.exitCode=1;}
finally{fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
