import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const dir=path.resolve('qa-v16');fs.mkdirSync(dir,{recursive:true});
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const port=9238;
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

const report={menus:[],hero:[],responsive:[],errors};
try {
 await connect();await send('Page.enable');await send('Runtime.enable');await viewport(1920,1080);await load();
 assert.equal(await evaluate(()=>document.querySelector('h1').getAttribute('aria-label')),'BIT Mesra');
 await screenshot('jubilee-desktop');
 report.hero.push(await evaluate(()=>({slide:document.querySelector('.v11-opening-slideshow').dataset.slide,caption:document.querySelector('.v16-slide.is-current .v16-slide-caption')?.textContent,title:document.querySelector('h1').innerText,titleRect:document.querySelector('h1').getBoundingClientRect().toJSON()})));
 await until(()=>document.querySelector('.v11-opening-slideshow').dataset.slide==='1','convocation slide',7000);
 await until(()=>document.querySelector('.v16-slide.is-current img')?.complete,'convocation image');
 await pause(950);await screenshot('convocation-desktop');
 report.hero.push(await evaluate(()=>({slide:document.querySelector('.v11-opening-slideshow').dataset.slide,caption:document.querySelector('.v16-slide.is-current .v16-slide-caption')?.textContent})));
 assert.equal(report.hero[1].caption,'XXXV Convocation');
 const still=await evaluate(()=>({animation:getComputedStyle(document.querySelector('h1')).animationName,caption:document.querySelector('.v16-slide.is-current .v16-slide-caption').getBoundingClientRect().toJSON(),title:document.querySelector('h1').getBoundingClientRect().toJSON()}));assert.equal(still.animation,'none');assert(still.caption.bottom<still.title.top,'caption overlaps title');report.stillTitle=still;
 const links=await evaluate(()=>[...document.querySelectorAll('.desktop-nav>.nav-menu>a')].map(e=>{const r=e.getBoundingClientRect();return{label:e.textContent.trim(),x:r.x+r.width/2,y:r.y+r.height/2};}));
 for(let i=0;i<links.length;i++){
  const link=links[i];await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:link.x,y:link.y});await pause(200);
  const panel=await evaluate(i=>{
   const menu=document.querySelectorAll('.desktop-nav>.nav-menu')[i],e=menu.querySelector('.mega-panel'),intro=e.querySelector('.mega-intro'),groups=e.querySelector('.mega-groups'),r=e.getBoundingClientRect(),red=intro.getBoundingClientRect(),white=groups.getBoundingClientRect();
   return{label:menu.querySelector('a').textContent.trim(),rect:r.toJSON(),red:red.toJSON(),white:white.toJSON(),title:intro.querySelector('h3').textContent,description:intro.querySelector('p').textContent,display:getComputedStyle(e).display,transform:getComputedStyle(e).transform,background:getComputedStyle(intro).backgroundImage,headerBottom:document.querySelector('header').getBoundingClientRect().bottom,links:groups.querySelectorAll('a').length};
  },i);
  assert.equal(panel.display,'grid');assert(Math.abs(panel.rect.left)<1&&Math.abs(panel.rect.right-1920)<1,'half-cut menu '+link.label);
  assert(Math.abs(panel.rect.top-panel.headerBottom)<1,'menu not attached to header');
  assert(panel.red.left>panel.white.left&&panel.red.right<=1921,'red panel on wrong side');
  assert(panel.title&&panel.description&&panel.links>0,'menu missing content');assert(panel.background.includes('gradient'),'red background missing');
  report.menus.push(panel);if(i<3)await screenshot('menu-'+i+'-desktop');
 }
 await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:10,y:900});await pause(100);
 await evaluate(()=>document.querySelector('.desktop-nav>.nav-menu>a').focus());await pause(100);
 assert.equal(await evaluate(()=>getComputedStyle(document.querySelector('.mega-panel')).display),'grid');
 await evaluate(()=>document.activeElement.blur());
 await filmProgress(.9);
 const pads=await padMeasurement();assert(pads.pads.every(p=>p.error<3&&p.hittable));
 const icon=await evaluate(()=>{const e=document.querySelector('.v16-mission-symbol'),r=e.getBoundingClientRect();return{count:document.querySelectorAll('.v16-mission-symbol').length,circles:e.querySelectorAll('circle').length,opacity:getComputedStyle(e).opacity,rect:r.toJSON()};});
 assert.equal(icon.count,1);assert.equal(icon.circles,3);assert.equal(icon.opacity,'1');report.missionTarget=icon;
 await screenshot('mission-target-desktop');
 for(const [width,height] of [[1440,1000],[1100,900],[390,844]]){
  await viewport(width,height);await load();
  assert(await evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width);
  if(width>1000){
   const pt=await evaluate(()=>{const r=document.querySelector('.desktop-nav>.nav-menu>a').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});
   await send('Input.dispatchMouseEvent',{type:'mouseMoved',...pt});await pause(150);
   const r=await evaluate(()=>document.querySelector('.mega-panel').getBoundingClientRect().toJSON());
   assert(Math.abs(r.left)<1&&Math.abs(r.right-width)<1,'responsive menu clipped '+width);
   await screenshot('menu-about-'+width);
  }else{
   await screenshot('jubilee-mobile');const rect=await evaluate(()=>document.querySelector('h1').getBoundingClientRect().toJSON());assert(rect.left>=0&&rect.right<=width,'hero title clips');
   await filmProgress(.9);await screenshot('mission-target-mobile');const p=await padMeasurement();assert(p.pads.every(v=>v.hittable&&v.error<3));report.mobilePads=p;
  }
  report.responsive.push({width,height,overflow:false});
 }
 assert.equal(errors.length,0,errors.join('\n'));report.pass=true;
 fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({pass:true,menus:report.menus.map(m=>m.label),slides:report.hero,missionTarget:true,responsive:report.responsive,errors}));
}catch(e){report.failure=String(e.stack||e);fs.writeFileSync(path.join(dir,'verification.json'),JSON.stringify(report,null,2));await screenshot('failure').catch(()=>{});console.error(e);process.exitCode=1;}
finally{if(ws){await Promise.race([send('Browser.close').catch(()=>{}),pause(500)]);ws.close();}chrome.kill();process.exit(process.exitCode||0);}
