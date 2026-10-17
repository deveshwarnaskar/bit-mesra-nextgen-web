"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import source from "@/data/home-reference-v9.json";

gsap.registerPlugin(ScrollTrigger);
const clamp=(v:number)=>Math.max(0,Math.min(1,v));

export function CampusCinema(){
  const root=useRef<HTMLElement>(null);
  const architecture=useRef<HTMLVideoElement>(null);
  const holographic=useRef<HTMLVideoElement>(null);
  useEffect(()=>{
    const element=root.current,a=architecture.current,h=holographic.current;
    if(!element||!a||!h)return;
    let progress=0;
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const targets=new Map<HTMLVideoElement,number>([[a,0],[h,1]]);
    const seek=(video:HTMLVideoElement)=>{
      const target=targets.get(video)??0;
      if(video.readyState<1||video.seeking||!Number.isFinite(video.duration))return;
      const time=Math.min(target,video.duration-.06);
      if(Math.abs(video.currentTime-time)>.035)video.currentTime=time;
    };
    const update=()=>{
      const p=progress;
      const first=clamp((p-.055)/.08),second=clamp((p-.47)/.07);
      element.style.setProperty("--intro",String(1-clamp(p/.09)));
      element.style.setProperty("--architecture",String(first*(1-second)));
      element.style.setProperty("--holographic",String(second));
      element.style.setProperty("--dock",String(clamp((p-.79)/.11)));
      element.style.setProperty("--progress",String(p));
      element.dataset.progress=p.toFixed(3);
      element.dataset.reveal=String(p>.79);
      element.dataset.intro=String(p<.1);
      targets.set(a,.25+clamp((p-.07)/.44)*9.45);
      targets.set(h,1+clamp((p-.48)/.39)*7);
      seek(a);seek(h);
    };
    const onA=()=>seek(a),onH=()=>seek(h);
    a.addEventListener("loadedmetadata",onA);a.addEventListener("seeked",onA);
    h.addEventListener("loadedmetadata",onH);h.addEventListener("seeked",onH);
    const ctx=gsap.context(()=>{
      if(!media.matches){
        const playhead={p:0};
        gsap.to(playhead,{p:1,ease:"none",scrollTrigger:{trigger:element,start:()=>"top top+="+(document.querySelector("header")?.getBoundingClientRect().height??82),end:"bottom bottom",scrub:.16,invalidateOnRefresh:true},onUpdate:()=>{progress=playhead.p;update();}});
      }
    },element);
    const onMedia=()=>{progress=media.matches?1:progress;update();};
    media.addEventListener("change",onMedia);
    // The reduced-motion layout uses the final photographic scene and live links.
    if(media.matches){progress=1;update();}else update();
    return()=>{ctx.revert();a.removeEventListener("loadedmetadata",onA);a.removeEventListener("seeked",onA);h.removeEventListener("loadedmetadata",onH);h.removeEventListener("seeked",onH);media.removeEventListener("change",onMedia);};
  },[]);

  return <section className="v9-cinema" ref={root} aria-label="BIT Mesra campus" id="campus-film">
    <div className="v9-cinema-stage">
      <div className="v9-opening-photo"><Image src="/media/cinematic/campus-opening.jpg" alt="BIT Mesra main building, lawns and surrounding campus" fill priority sizes="100vw"/></div>
      <video ref={architecture} className="v9-film v9-film-architecture" poster="/media/cinematic/architecture-poster.jpg" muted playsInline preload="auto" aria-hidden="true" tabIndex={-1}><source src="/media/cinematic/architecture.webm" type="video/webm"/><source src="/media/cinematic/architecture.mp4" type="video/mp4"/></video>
      <video ref={holographic} className="v9-film v9-film-holographic" poster="/media/cinematic/campus-opening.jpg" muted playsInline preload="auto" aria-hidden="true" tabIndex={-1}><source src="/media/cinematic/holographic.webm" type="video/webm"/><source src="/media/cinematic/holographic.mp4" type="video/mp4"/></video>
      <div className="v9-hero-shade"/>
      <div className="v9-opening v9-shell">
        <p>BIRLA INSTITUTE OF TECHNOLOGY</p>
        <h1>BIT <span>MESRA</span></h1>
        <div className="v9-opening-bottom"><span>RANCHI, JHARKHAND <i/> EST. 1955</span><Link href="/admissions" className="v9-cta">Apply Now <span><ArrowUpRight/></span></Link></div>
      </div>
      <div className="v9-film-caption"><span>Birla Institute of Technology, Mesra</span><span>1955 — 2026</span></div>
      <div className="v9-pillar-dock">
        <div className="v9-shell v9-pillars">{source.pillars.map((pillar,i)=><Link href={pillar.href} key={pillar.title} className="v9-pillar"><span className="v9-pillar-icon"><Image src={"/media/prototype/"+pillar.icon} alt="" width={35} height={35}/></span><div><small>0{i+1}</small><h2>{pillar.title}</h2><p>{pillar.copy}</p></div><ArrowUpRight/></Link>)}</div>
      </div>
      <a className="v9-scroll-hint" href="#welcome">Scroll to discover <ArrowDown/><span><i/></span></a>
      <a className="v9-skip-film" href="#welcome">Skip to content <ArrowDown/></a>
    </div>
  </section>;
}
