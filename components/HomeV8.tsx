"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, ArrowRight, ArrowDown, Pause, Play } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CAMPUSES, EVENTS, NOTICES } from "@/data/site";
import { OceanField } from "./OceanField";

gsap.registerPlugin(ScrollTrigger,useGSAP);

const COURSES=[
  {name:"Undergraduate",detail:"Build your foundation.",href:"/academics"},
  {name:"Postgraduate",detail:"Take your ideas further.",href:"/academics"},
  {name:"Doctoral",detail:"Ask an original question.",href:"/research"},
  {name:"Online",detail:"Learn beyond the campus.",href:"/academics"},
];
const RESEARCH=[
  {title:"Space Engineering & Rocketry",short:"Space & rocketry",copy:"A pioneering department. A horizon that keeps moving.",image:"/media/research-1.png",href:"/content/node-42"},
  {title:"AI, Cybersecurity & Data Science",short:"Intelligence & data",copy:"New intelligence. New possibilities.",image:"/media/research-3.png",href:"/content/node-44"},
  {title:"Sustainable Energy & Electric Mobility",short:"Energy & mobility",copy:"Engineering a more sustainable tomorrow.",image:"/media/research-2.png",href:"/content/node-43"},
];
const MANIFESTO="A place for bigger questions. And brighter possibilities.".split(" ");

export function HomeV8(){
  const root=useRef<HTMLDivElement>(null);
  const [research,setResearch]=useState(0),[campus,setCampus]=useState(0),[paused,setPaused]=useState(false);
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

  return <div className="v7-site v8-site" ref={root}>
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

    <div className="v7-newswire"><span>ON THE HORIZON</span><Link href={`/search?q=${encodeURIComponent(NOTICES[0].title)}`}>{NOTICES[0].title}<ArrowUpRight/></Link><Link href="/search?q=notice">All notices <ArrowRight/></Link></div>

    <section className="v7-ocean" id="discover" aria-labelledby="v7-manifesto">
      <OceanField paused={paused}/>
      <div className="v7-shell v7-ocean-copy"><p className="v7-kicker">01 / THE SPIRIT OF MESRA</p><h2 id="v7-manifesto">{MANIFESTO.map((word,i)=><span className="v7-manifesto-word" key={i}>{word}{" "}</span>)}</h2><div className="v7-ocean-aside"><p>Since 1955. A residential campus in Ranchi. A community built on curiosity.</p><Link className="v7-text-link" href="/about">Meet the institute <ArrowUpRight/></Link></div></div>
      <div className="v7-shell v7-ocean-stats"><div><strong>1955</strong><span>Established</span></div><div><strong>780</strong><span>Acres of campus</span></div><div><strong>79</strong><span>Programmes</span></div><button onClick={()=>setPaused(!paused)} aria-pressed={paused}>{paused?<Play/>:<Pause/>}{paused?"Resume waves":"Pause waves"}</button></div>
    </section>

    <section className="v8-admissions v7-shell" id="admissions" aria-labelledby="v8-admissions-title">
      <div className="v8-admissions-art v7-reveal"><div className="v8-admissions-photo v7-parallax"><Image src="/media/main-building-hero.png" alt="BIT Mesra main building and its landscaped campus" fill sizes="52vw"/></div><span className="v8-admissions-note">Your next chapter,<br/><em>starts here.</em></span></div>
      <div className="v8-admissions-copy v7-reveal"><p className="v7-kicker">02 / ADMISSIONS</p><h2 id="v8-admissions-title">Bring your<br/><em>possibility.</em></h2><p>A new perspective. A bold idea.<br/>There is a place for you at BIT Mesra.</p><Link href="/admissions" className="v7-button v8-button-red">Explore admissions <ArrowUpRight/></Link><Link href={`/search?q=${encodeURIComponent(NOTICES[0].title)}`} className="v8-admission-notice"><span>ADMISSION NOTICE · {NOTICES[0].date}</span><p>{NOTICES[0].title}</p><ArrowUpRight/></Link></div>
    </section>

    <section className="v8-academics" id="academics" aria-labelledby="v8-academics-title"><div className="v7-shell"><div className="v8-section-heading v7-reveal"><div><p className="v7-kicker">03 / ACADEMIC PROGRAMMES</p><h2 id="v8-academics-title">Choose your <em>direction.</em></h2></div><Link href="/academics" className="v7-text-link">Explore programmes <ArrowUpRight/></Link></div><div className="v8-course-index">{COURSES.map((c,i)=><Link href={c.href} key={c.name} className="v7-reveal"><span className="v8-course-no">0{i+1}</span><span className="v8-course-abbr" aria-hidden="true">{["UG","PG","PhD","Online"][i]}</span><div><h3>{c.name}</h3><p>{c.detail}</p></div><ArrowUpRight/></Link>)}</div></div></section>

    <section className="v7-research" id="research" aria-labelledby="v7-research-title"><div className="v7-research-photo"><Image key={RESEARCH[research].image} src={RESEARCH[research].image} alt={RESEARCH[research].title} fill sizes="100vw"/></div><div className="v7-research-veil"/><div className="v7-shell v7-research-top"><p className="v7-kicker">04 / RESEARCH</p><Link href="/research">The research ecosystem <ArrowUpRight/></Link></div><div className="v7-shell v7-research-content"><div className="v7-research-statement"><span>Curiosity has no ceiling.</span><h2 id="v7-research-title">{RESEARCH[research].title}</h2><p>{RESEARCH[research].copy}</p><Link className="v7-button v7-button-white" href={RESEARCH[research].href}>Explore this field <ArrowUpRight/></Link></div><div className="v7-research-selector" aria-label="Research fields">{RESEARCH.map((r,i)=><button key={r.title} aria-pressed={i===research} onClick={()=>setResearch(i)}><small>0{i+1}</small><span>{r.short}</span><ArrowUpRight/></button>)}</div></div></section>

    <section className="v7-campuses v7-shell" id="campuses"><div className="v7-campus-heading v7-reveal"><p className="v7-kicker">05 / OUR CAMPUSES</p><h2>One institute.<br/><em>Many horizons.</em></h2></div><div className="v7-campus-explorer"><div className="v7-campus-tabs" aria-label="Explore campuses">{CAMPUSES.map((c,i)=><button onClick={()=>setCampus(i)} aria-pressed={campus===i} key={c.name}><small>0{i+1}</small><span>{c.name}</span><ArrowUpRight/></button>)}</div><div className="v7-campus-view"><Image key={CAMPUSES[campus].name} src={CAMPUSES[campus].image} alt={`BIT ${CAMPUSES[campus].name}`} fill sizes="70vw"/><div><p>{CAMPUSES[campus].role}</p><Link href={CAMPUSES[campus].href}>BIT {CAMPUSES[campus].name} <ArrowUpRight/></Link></div></div></div></section>

    <section className="v8-events" id="events" aria-labelledby="v8-events-title"><div className="v7-shell"><div className="v8-section-heading v7-reveal"><div><p className="v7-kicker">06 / UPCOMING EVENTS</p><h2 id="v8-events-title">Be part of <em>what’s next.</em></h2></div><Link href="/search?q=events" className="v7-text-link">View all events <ArrowUpRight/></Link></div><div className="v8-event-index">{EVENTS.map(e=><Link href={`/search?q=${encodeURIComponent(e.title)}`} key={e.title}><span className="v8-event-date"><strong>{e.day}</strong><span>{e.mon}</span></span><div><h3>{e.title}</h3><p>{e.meta}</p></div><ArrowUpRight/></Link>)}</div></div></section>

    <section className="v8-happenings v7-shell" id="happenings" aria-labelledby="v8-happenings-title"><div className="v8-section-heading v7-reveal"><div><p className="v7-kicker">07 / HAPPENING AT MESRA</p><h2 id="v8-happenings-title">A life <em>beyond lectures.</em></h2></div><Link href="/student-life" className="v7-text-link">Life at BIT <ArrowUpRight/></Link></div><div className="v8-stories"><Link className="v8-story v7-reveal" href="/content/node-56"><div className="v8-story-image"><Image src="/media/gallery-4.png" alt="Students and staff at a World Earth Day activity at BIT Mesra" fill sizes="55vw"/></div><div className="v8-story-caption"><span>ON CAMPUS</span><h3>Small actions.<br/><em>A shared future.</em></h3><p>World Earth Day 2026</p><ArrowUpRight/></div></Link><Link className="v8-story v8-story-secondary v7-reveal" href="/content/node-54"><div className="v8-story-image"><Image src="/media/gallery-2.png" alt="BIT Mesra XXXIV Convocation" fill sizes="35vw"/></div><div className="v8-story-caption"><span>THE MESRA COMMUNITY</span><h3>A moment to<br/><em>carry with you.</em></h3><p>XXXIV Convocation</p><ArrowUpRight/></div></Link></div><div className="v8-end-link"><span>YOUR NEXT CHAPTER</span><Link href="/admissions">See you at Mesra. <ArrowUpRight/></Link></div></section>

  </div>;
}
