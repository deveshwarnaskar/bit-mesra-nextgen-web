import fs from 'node:fs';
import path from 'node:path';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
const ffmpeg=process.argv[2];if(!ffmpeg)throw Error('Pass installed ffmpeg path');
const input='public/media/cinematic/campus-blueprint-v15.mp4',output='public/media/cinematic/campus-blueprint-v23.mp4';
const W=1920,H=1080,SIZE=W*H*3;
const x0=906,y0=786,w=113,h=120;
const tracks=JSON.parse(fs.readFileSync('data/campus-pad-track-v15.json','utf8'));
const patchMeta=JSON.parse(fs.readFileSync('qa-v23/watermark-mask.json','utf8'));
const patchDecode=spawnSync(ffmpeg,['-v','error','-i','qa-v23/watermark-patch.mkv','-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{windowsHide:true,maxBuffer:32*1024*1024});
if(patchDecode.status!==0)throw Error(patchDecode.stderr.toString());
const patchBytes=patchDecode.stdout,patchFrameSize=patchMeta.width*patchMeta.height*3;
if(patchBytes.length!==patchFrameSize*240)throw Error('Unexpected correction frame count');
function clean(frame,n){
 // Restore only the small watermark footprint; all other RGB pixels enter the
 // existing Mission correction and encoder unchanged.
 for(const pixel of patchMeta.pixels){
  const y=Math.floor(pixel/patchMeta.width),x=pixel%patchMeta.width;
  const dst=((patchMeta.y+y)*W+patchMeta.x+x)*3,src=n*patchFrameSize+pixel*3;
  frame[dst]=patchBytes[src];frame[dst+1]=patchBytes[src+1];frame[dst+2]=patchBytes[src+2];
 }
 if(n/24<7.375)return;
 const crop=new Float64Array(w*h*3),mask=new Uint8Array(w*h),dilated=new Uint8Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=y*w+x,src=((y+y0)*W+x+x0)*3,d=p*3;
  const r=frame[src],g=frame[src+1],b=frame[src+2];
  crop[d]=r;crop[d+1]=g;crop[d+2]=b;
  if(Math.min(r,g,b)>221&&Math.max(r,g,b)-Math.min(r,g,b)<40)mask[p]=1;
 }
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(mask[y*w+x]){
  for(let yy=Math.max(1,y-3);yy<=Math.min(h-2,y+3);yy++)for(let xx=Math.max(1,x-3);xx<=Math.min(w-2,x+3);xx++)if(Math.abs(xx-x)+Math.abs(yy-y)<=3)dilated[yy*w+xx]=1;
 }
 const key=tracks.reduce((a,b)=>Math.abs(a.time-n/24)<Math.abs(b.time-n/24)?a:b);
 const pad=key.pads[1],edge=Math.round((pad.y-pad.height/2)/100*H)-y0-2;
 // On the blue pad, restore the complete small glyph footprint so its soft
 // shadow cannot leave the old bulb base visible between the white strokes.
 for(let y=Math.max(1,edge);y<h-1;y++){
  let left=w,right=-1;for(let x=1;x<w-1;x++)if(dilated[y*w+x]){left=Math.min(left,x);right=x;}
  if(right>=left)for(let x=Math.max(1,left-4);x<=Math.min(w-2,right+4);x++)dilated[y*w+x]=1;
 }
 // Fill small white strokes row by row first, respecting the pad's horizontal edge.
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(dilated[y*w+x]){
  const start=x;while(x<w-1&&dilated[y*w+x])x++;const end=x-1,left=start-1,right=x;
  for(let xx=start;xx<=end;xx++)for(let c=0;c<3;c++)crop[(y*w+xx)*3+c]=crop[(y*w+left)*3+c]+(crop[(y*w+right)*3+c]-crop[(y*w+left)*3+c])*(xx-left)/(right-left);
 }
 const points=[];for(let y=1;y<Math.min(h-1,edge);y++)for(let x=1;x<w-1;x++)if(dilated[y*w+x])points.push((y*w+x)*3);
 // Harmonic fill blends each removed stroke with its immediate background.
 for(let iteration=0;iteration<500;iteration++){
  let error=0;
  for(const p of points)for(let c=0;c<3;c++){
   const next=(crop[p-w*3+c]+crop[p+w*3+c]+crop[p-3+c]+crop[p+3+c])*.25;
   error=Math.max(error,Math.abs(next-crop[p+c]));crop[p+c]=next;
  }
  if(error<.015)break;
 }
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(dilated[y*w+x]){
  const p=(y*w+x)*3,d=((y+y0)*W+x+x0)*3;
  for(let c=0;c<3;c++)frame[d+c]=Math.max(0,Math.min(255,Math.round(crop[p+c])));
 }
}
const decoder=spawn(ffmpeg,['-v','error','-i',input,'-f','rawvideo','-pix_fmt','rgb24','pipe:1'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
const encoder=spawn(ffmpeg,['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','pipe:0','-an','-c:v','libx264','-crf','17','-preset','fast','-g','12','-keyint_min','12','-sc_threshold','0','-pix_fmt','yuv420p','-movflags','+faststart','-color_primaries','bt709','-color_trc','iec61966-2-1','-colorspace','smpte170m',output],{windowsHide:true,stdio:['pipe','ignore','pipe']});
decoder.stderr.pipe(process.stderr);encoder.stderr.pipe(process.stderr);
const encoded=once(encoder,'exit');let buffer=Buffer.alloc(SIZE),filled=0,n=0;
for await(const chunk of decoder.stdout){
 let offset=0;while(offset<chunk.length){
  const count=Math.min(SIZE-filled,chunk.length-offset);chunk.copy(buffer,filled,offset,offset+count);filled+=count;offset+=count;
  if(filled===SIZE){clean(buffer,n++);if(!encoder.stdin.write(buffer))await once(encoder.stdin,'drain');buffer=Buffer.alloc(SIZE);filled=0;}
 }
}
encoder.stdin.end();const [code]=await encoded;if(code!==0||n!==240)throw Error('Video processing failed '+code+' frames '+n);
const result=spawnSync(ffmpeg,['-v','error','-y','-ss','9.95','-i',output,'-frames:v','1','-q:v','2','public/media/cinematic/campus-blueprint-v23-poster.jpg'],{windowsHide:true});
if(result.status!==0)throw Error(result.stderr.toString());
fs.writeFileSync('qa-v23/media-report.json',JSON.stringify({frames:n,width:W,height:H,fps:24,missionChangedRegion:{x:x0,y:y0,width:w,height:h},missionFirstChangedTime:7.375,original:input,output,watermark:{x:patchMeta.x,y:patchMeta.y,width:patchMeta.width,height:patchMeta.height,changedPixelsPerFrame:patchMeta.pixels.length,method:'Complete watermark footprint replaced using fixed clean-texture source maps; harmonic canvas fill and stage crossfades; no blur filter'}},null,2));
console.log('Processed '+n+' frames: watermark footprint restored; existing Mission correction preserved.');
