"use client";

import { useEffect, useRef } from "react";

// Original WebGL wave surface, informed by the live Oceanic Depths preview on 21st.dev.
// No copied component code, external renderer, video, or per-frame React updates.
const vertex = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
const fragment = `
precision mediump float;
uniform vec2 resolution;
uniform float time;
uniform vec2 pointer;
float wave(vec2 p){
  float t=time*.16;
  return sin(p.x*2.4+t)*.22 + sin(p.x*4.1-p.y*2.3-t*.8)*.12
       + cos(p.y*3.2+p.x*1.3+t*.6)*.16 + sin(p.x*7.+p.y*2.+t)*.035;
}
void main(){
  vec2 uv=gl_FragCoord.xy/resolution;
  vec2 p=(uv-.5)*vec2(resolution.x/resolution.y,1.);
  p.x+=pointer.x*.09;p.y+=pointer.y*.035;
  float h=wave(p*1.65);
  float slope=wave(p*1.65+vec2(.012,.015))-h;
  vec3 ink=vec3(.014,.16,.39), blue=vec3(.12,.45,.72), foam=vec3(.73,.89,.96);
  vec3 col=mix(ink,blue,smoothstep(-.25,.3,h));
  col=mix(col,foam,pow(clamp(slope*28.+.4,0.,1.),3.)*.46);
  float stripe=pow(.5+.5*sin((h+uv.y*.42)*113.),20.);
  col+=stripe*.055;
  col=mix(col,vec3(.94,.97,.975),smoothstep(.24,.43,uv.y+h*.06));
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  col+=(grain-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;

export function OceanField({ paused=false }: { paused?: boolean }) {
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const pausedRef=useRef(paused);
  useEffect(()=>{pausedRef.current=paused;},[paused]);
  useEffect(()=>{
    const canvas=canvasRef.current;
    if(!canvas)return;
    const gl=canvas.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"});
    if(!gl)return;
    const make=(kind:number,source:string)=>{
      const shader=gl.createShader(kind);if(!shader)return null;
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}
      return shader;
    };
    const vs=make(gl.VERTEX_SHADER,vertex),fs=make(gl.FRAGMENT_SHADER,fragment);
    if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
    const program=gl.createProgram();if(!program)return;
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return;}
    gl.useProgram(program);
    canvas.dataset.active="true";
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,"a");gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const size=gl.getUniformLocation(program,"resolution"),clock=gl.getUniformLocation(program,"time"),mouse=gl.getUniformLocation(program,"pointer");
    let visible=false,raf=0,last=0,elapsed=0,lost=false;
    const point={x:0,y:0};
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    const resize=()=>{
      const rect=canvas.getBoundingClientRect();
      const ratio=Math.min(window.devicePixelRatio||1,1.25);
      canvas.width=Math.max(1,Math.round(rect.width*ratio));canvas.height=Math.max(1,Math.round(rect.height*ratio));
      gl.viewport(0,0,canvas.width,canvas.height);draw();
    };
    const draw=()=>{
      if(lost)return;
      gl.uniform2f(size,canvas.width,canvas.height);gl.uniform1f(clock,elapsed);
      gl.uniform2f(mouse,point.x,point.y);gl.drawArrays(gl.TRIANGLES,0,6);
    };
    const tick=(now:number)=>{
      raf=0;
      if(!visible||document.hidden||lost)return;
      if(now-last>32){
        if(!pausedRef.current&&!reduce.matches){elapsed+=Math.min((now-last)/1000,.05);draw();}
        last=now;
      }
      raf=requestAnimationFrame(tick);
    };
    const start=()=>{if(visible&&!document.hidden&&!raf&&!lost){last=performance.now();raf=requestAnimationFrame(tick);}};
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();else{cancelAnimationFrame(raf);raf=0;}},{rootMargin:"100px"});io.observe(canvas);
    const ro=new ResizeObserver(resize);ro.observe(canvas);
    const move=(e:PointerEvent)=>{if(reduce.matches||pausedRef.current)return;const r=canvas.getBoundingClientRect();point.x=(e.clientX-r.left)/r.width-.5;point.y=(e.clientY-r.top)/r.height-.5;};
    const onVisibility=()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;}else start();};
    const onLost=(e:Event)=>{e.preventDefault();lost=true;canvas.dataset.active="false";canvas.style.opacity="0";cancelAnimationFrame(raf);raf=0;};
    const onRestored=()=>{canvas.style.opacity="0";}; // Keep the readable CSS fallback if context recovery is unavailable.
    canvas.addEventListener("pointermove",move);canvas.addEventListener("webglcontextlost",onLost);canvas.addEventListener("webglcontextrestored",onRestored);document.addEventListener("visibilitychange",onVisibility);
    resize();
    return()=>{cancelAnimationFrame(raf);io.disconnect();ro.disconnect();canvas.removeEventListener("pointermove",move);canvas.removeEventListener("webglcontextlost",onLost);canvas.removeEventListener("webglcontextrestored",onRestored);document.removeEventListener("visibilitychange",onVisibility);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
  },[]);
  return <canvas className="v7-ocean-canvas" ref={canvasRef} aria-hidden="true"/>;
}
