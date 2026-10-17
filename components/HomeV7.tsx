"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, ArrowRight, ArrowDown, Pause, Play, MagnifyingGlass } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CAMPUSES, DEPARTMENTS, EVENTS, NOTICES } from "@/data/site";
import { OceanField } from "./OceanField";

gsap.registerPlugin(ScrollTrigger,useGSAP);

const PATHS=[
  {title:"I want to study here",meta:"Admissions & programmes",href:"/admissions",image:"/media/main-building-hero.png",alt:"The main academic building at Mesra"},
  {title:"I'm a BIT student",meta:"Campus life & student services",href:"/student-life",image:"/media/gallery-1.png",alt:"A gathering in the BIT Mesra auditorium"},
  {title:"I want to discover",meta:"Research & collaboration",href:"/research",image:"/media/research-3.png",alt:"Research facilities at BIT Mesra"},
  {title:"I'm here to recruit",meta:"Placements & industry",href:"/placements",image:"/media/hero-5.jpeg",alt:"BIT Mesra campus community"},
];
const COURSES=[
  {name:"Undergraduate",detail:"B.Tech / B.Arch / B.Pharm / BBA / BCA",href:"/academics"},
  {name:"Postgraduate",detail:"M.Tech / MBA / MCA / M.Sc / M.Pharm",href:"/academics"},
  {name:"Doctoral",detail:"Engineering / Sciences / Management / Humanities",href:"/research"},
  {name:"Online",detail:"Explore online academic pathways",href:"/academics"},
];
const RESEARCH=[
  {title:"Space Engineering & Rocketry",short:"Space & rocketry",copy:"A pioneering department, established in 1964. Explore the people, facilities and ideas taking engineering further.",image:"/media/research-1.png",href:"/content/node-42"},
  {title:"AI, Cybersecurity & Data Science",short:"Intelligence & data",copy:"Discover research connecting intelligent systems, secure computation and data-driven discovery.",image:"/media/research-3.png",href:"/content/node-44"},
  {title:"Sustainable Energy & Electric Mobility",short:"Energy & mobility",copy:"Explore the technologies, research and collaborations shaping energy and transportation.",image:"/media/research-2.png",href:"/content/node-43"},
];
const MANIFESTO="A place to ask bigger questions. And build what comes next.".split(" ");

export function HomeV7({ facultyCount }: {facultyCount:number}){
  const root=useRef<HTMLDivElement>(null);
  const [path,setPath]=useState(0),[research,setResearch]=useState(0),[campus,setCampus]=useState(0),[paused,setPaused]=useState(false);
  useGSAP(()=>{
    const mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      gsap.from(".v7-intro > *",{y:36,opacity:0,duration:1.1,stagger:.12,ease:"power3.out",clearProps:"opacity,transform"});
      gsap.utils.toArray<HTMLElement>(".v7-reveal").forEach(el=>{
        gsap.from(el,{y:42,opacity:0,duration:.85,ease:"power3.out",clearProps:"opacity,transform",scrollTrigger:{trigger:el,start:"top 91%",once:true}});
      });
      gsap.fromTo(".v7-manifesto-word",{color:"#6a879b"},{color:"#122f49",stagger:.08,ease:"none",scrollTrigger:{trigger:".v7-ocean",start:"top 70%",end:"top 7%",scrub:1}});
      gsap.utils.toArray<HTMLElement>(".v7-parallax img").forEach(el=>{
        gsap.fromTo(el,{yPercent:-5,scale:1.13},{yPercent:5,scale:1.13,ease:"none",scrollTrigger:{trigger:el.parentElement,start:"top bottom",end:"bottom top",scrub:1.2}});
      });
    });
    mm.add("(min-width: 1001px) and (prefers-reduced-motion: no-preference)",()=>{
      const tl=gsap.timeline({scrollTrigger:{trigger:".v7-hero",start:"top top+=82",end:"bottom bottom",scrub:.65,invalidateOnRefresh:true}});
      tl.to(".v7-intro",{y:-80,autoAlpha:0,duration:.22,ease:"none"},.04)
        .to(".v7-campus-portal",{clipPath:"ellipse(88% 110% at 50% 50%)",duration:.48,ease:"power1.inOut"},.04)
        .to(".v7-campus-photo",{scale:1.07,duration:.7,ease:"none"},0)
        .to(".v7-campus-line",{opacity:1,duration:.30,ease:"none"},.45)
        .to(".v7-campus-photo",{opacity:0,duration:.25,ease:"none"},.54)
        .to(".v7-hero-resolve",{autoAlpha:1,y:0,duration:.22,ease:"power2.out"},.72)
        .to(".v7-chapter-track i",{scaleX:1,duration:1,ease:"none"},0);
    });
    return()=>mm.revert();
  },{scope:root});

  return <div className="v7-site" ref={root}>
    <section className="v7-hero" aria-labelledby="v7-title">
      <div className="v7-hero-stage">
        <div className="v7-campus-portal" aria-hidden="true">
          <div className="v7-campus-photo"><Image src="/media/main-building-hero.png" alt="" fill priority sizes="100vw"/></div>
          <div className="v7-campus-line"><Image src="/media/main-building-line.png" alt="" fill sizes="100vw"/></div>
        </div>
        <div className="v7-intro v7-shell">
          <p className="v7-kicker">BIRLA INSTITUTE OF TECHNOLOGY, MESRA <span>EST. 1955</span></p>
          <h1 id="v7-title">Rooted here.<br/><em>Reaching</em><br/>beyond.</h1>
          <div className="v7-intro-bottom"><p>A campus full of possibility.<br/>A world waiting for your ideas.</p><Link href="/admissions" className="v7-button v7-button-white">Find your future <ArrowUpRight weight="regular"/></Link></div>
        </div>
        <div className="v7-portal-note"><span>MESRA, RANCHI</span><span>780 acres of possibility</span></div>
        <div className="v7-hero-resolve"><p className="v7-kicker">FROM A PLACE. TO A POSSIBILITY.</p><h2>Real roots.<br/><em>Limitless</em> ideas.</h2><Link href="#discover" className="v7-button v7-button-white">Explore BIT Mesra <ArrowDown/></Link></div>
        <div className="v7-hero-foot v7-shell"><a href="#discover">Scroll to discover <ArrowDown/></a><div className="v7-chapter-track"><span>CAMPUS</span><div><i/></div><span>POSSIBILITY</span></div><Link href="https://bitmesra.ac.in/virtual-tour/" target="_blank" rel="noreferrer">Take a virtual tour <ArrowUpRight/></Link></div>
      </div>
    </section>

    <div className="v7-newswire"><span>ON THE HORIZON</span><Link href={`/search?q=${encodeURIComponent(NOTICES[0].title)}`}>{NOTICES[0].title}<ArrowUpRight/></Link><Link href="#updates">All notices <ArrowRight/></Link></div>

    <section className="v7-ocean" id="discover" aria-labelledby="v7-manifesto">
      <OceanField paused={paused}/>
      <div className="v7-shell v7-ocean-copy"><p className="v7-kicker">01 / THE SPIRIT OF MESRA</p><h2 id="v7-manifesto">{MANIFESTO.map((word,i)=><span className="v7-manifesto-word" key={i}>{word}{" "}</span>)}</h2><div className="v7-ocean-aside"><p>Since 1955, BIT Mesra has brought learning, research and life together on one extraordinary campus.</p><Link className="v7-text-link" href="/about">Meet the institute <ArrowUpRight/></Link></div></div>
      <div className="v7-shell v7-ocean-stats"><div><strong>1955</strong><span>Where our story begins</span></div><div><strong>780</strong><span>Acres to make your own</span></div><div><strong>79</strong><span>Academic programmes</span></div><button onClick={()=>setPaused(!paused)} aria-pressed={paused}>{paused?<Play/>:<Pause/>}{paused?"Resume waves":"Pause waves"}</button></div>
    </section>

    <section className="v7-pathways v7-shell" id="pathways">
      <div className="v7-path-copy"><p className="v7-kicker v7-reveal">02 / YOUR BIT STARTS HERE</p><h2 className="v7-reveal">Every journey.<br/><em>A different spark.</em></h2><div className="v7-path-list">{PATHS.map((p,i)=><Link href={p.href} key={p.title} onMouseEnter={()=>setPath(i)} onFocus={()=>setPath(i)} className={i===path?"is-active":""}><small>0{i+1}</small><div><h3>{p.title}</h3><p>{p.meta}</p></div><ArrowUpRight/></Link>)}</div></div>
      <div className="v7-path-collage"><div className="v7-path-main"><Image key={PATHS[path].image} src={PATHS[path].image} alt={PATHS[path].alt} fill sizes="48vw"/><span>{PATHS[path].meta}</span></div><div className="v7-path-small v7-parallax"><Image src="/media/gallery-1.png" alt="Life together at BIT Mesra" fill sizes="21vw"/></div><p>Many paths.<br/><em>One Mesra.</em></p></div>
    </section>

    <section className="v7-academics" id="academics"><div className="v7-shell v7-academics-inner"><div className="v7-academic-lead v7-reveal"><p className="v7-kicker">03 / LEARN WITHOUT LIMITS</p><h2>Find your<br/><em>field of possibility.</em></h2><div className="v7-program-count"><strong>79</strong><p>programmes.<br/>A future that&apos;s yours.</p></div><Link href="/departments" className="v7-text-link">Explore {DEPARTMENTS.length} departments & centres <ArrowUpRight/></Link></div><div className="v7-course-list">{COURSES.map((c,i)=><Link href={c.href} key={c.name}><small>0{i+1}</small><div><h3>{c.name}</h3><p>{c.detail}</p></div><ArrowUpRight/></Link>)}</div></div></section>

    <section className="v7-research" id="research" aria-labelledby="v7-research-title"><div className="v7-research-photo"><Image key={RESEARCH[research].image} src={RESEARCH[research].image} alt={RESEARCH[research].title} fill sizes="100vw"/></div><div className="v7-research-veil"/><div className="v7-shell v7-research-top"><p className="v7-kicker">04 / IDEAS THAT MOVE US</p><Link href="/research">The research ecosystem <ArrowUpRight/></Link></div><div className="v7-shell v7-research-content"><div className="v7-research-statement"><span>Curiosity has no ceiling.</span><h2 id="v7-research-title">{RESEARCH[research].title}</h2><p>{RESEARCH[research].copy}</p><Link className="v7-button v7-button-white" href={RESEARCH[research].href}>Explore this field <ArrowUpRight/></Link></div><div className="v7-research-selector" aria-label="Research fields">{RESEARCH.map((r,i)=><button key={r.title} aria-pressed={i===research} onClick={()=>setResearch(i)}><small>0{i+1}</small><span>{r.short}</span><ArrowUpRight/></button>)}</div></div></section>

    <section className="v7-life v7-shell" id="life"><div className="v7-life-heading v7-reveal"><p className="v7-kicker">05 / LIFE, FULLY LIVED</p><h2>Some lessons<br/>happen <em>outside.</em></h2><p>A residential campus. A community of friends. The clubs, spaces and shared experiences that make Mesra home.</p><Link className="v7-text-link" href="/student-life">Discover life at BIT <ArrowUpRight/></Link></div><div className="v7-life-gallery"><div className="v7-life-image v7-life-tall v7-parallax"><Image src="/media/gallery-4.png" alt="World Earth Day activity at BIT Mesra" fill sizes="40vw"/></div><div className="v7-life-image v7-life-wide v7-parallax"><Image src="/media/gallery-2.png" alt="XXXIV Convocation at BIT Mesra" fill sizes="35vw"/></div><span className="v7-life-caption">A little more space to become yourself.</span></div></section>

    <section className="v7-people"><div className="v7-shell v7-people-inner"><div><p className="v7-kicker">THE PEOPLE BEHIND THE POSSIBILITIES</p><h2>Find your<br/><em>next conversation.</em></h2></div><div><p>Explore {facultyCount} public faculty records by name, department or field.</p><form action="/faculty"><label htmlFor="v7-faculty-search">Find a faculty member</label><div><input id="v7-faculty-search" name="q" placeholder="Name, department or field"/><button aria-label="Search faculty"><MagnifyingGlass/></button></div></form><Link href="/faculty" className="v7-text-link">Browse the directory <ArrowUpRight/></Link></div></div></section>

    <section className="v7-campuses v7-shell" id="campuses"><div className="v7-campus-heading v7-reveal"><p className="v7-kicker">06 / ONE INSTITUTE. MANY HORIZONS.</p><h2>Rooted in Mesra.<br/><em>Connected across India.</em></h2></div><div className="v7-campus-explorer"><div className="v7-campus-tabs" aria-label="Explore campuses">{CAMPUSES.map((c,i)=><button onClick={()=>setCampus(i)} aria-pressed={campus===i} key={c.name}><small>0{i+1}</small><span>{c.name}</span><ArrowUpRight/></button>)}</div><div className="v7-campus-view"><Image key={CAMPUSES[campus].name} src={CAMPUSES[campus].image} alt={`BIT ${CAMPUSES[campus].name}`} fill sizes="70vw"/><div><p>{CAMPUSES[campus].role}</p><Link href={CAMPUSES[campus].href}>BIT {CAMPUSES[campus].name} <ArrowUpRight/></Link></div></div></div></section>

    <section className="v7-updates" id="updates"><div className="v7-shell"><div className="v7-updates-heading"><div><p className="v7-kicker">07 / IN THE KNOW</p><h2>Now. <em>Next.</em></h2></div><Link href="/search?q=notice" className="v7-text-link">All notices & announcements <ArrowUpRight/></Link></div><div className="v7-updates-columns"><div><h3 className="v7-list-label">INSTITUTE NOTICES</h3>{NOTICES.map(n=><Link href={`/search?q=${encodeURIComponent(n.title)}`} key={n.title} className="v7-notice"><span>{n.date}<small>{n.tag}</small></span><h3>{n.title}</h3><ArrowUpRight/></Link>)}</div><div className="v7-events"><h3 className="v7-list-label">ON THE CALENDAR</h3>{EVENTS.map(e=><Link href={`/search?q=${encodeURIComponent(e.title)}`} key={e.title}><span><strong>{e.day}</strong>{e.mon}</span><div><h3>{e.title}</h3><p>{e.meta}</p></div><ArrowUpRight/></Link>)}</div></div></div></section>

    <section className="v7-finale"><div className="v7-shell"><p className="v7-kicker">YOUR NEXT CHAPTER STARTS HERE</p><h2>There&apos;s a place<br/>for <em>your possibility.</em></h2><div><Link href="/admissions" className="v7-button v7-button-white">Explore admissions <ArrowUpRight/></Link><Link href="/search" className="v7-text-link">Find what you need <ArrowRight/></Link></div><span className="v7-finale-sign">BIT MESRA</span></div></section>
  </div>;
}
