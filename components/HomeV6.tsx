"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CAMPUSES, DEPARTMENTS, EVENTS, NOTICES } from "@/data/site";
import { FACULTY } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const JOURNEYS = [
  {title:"Study at BIT",copy:"Programmes, eligibility, scholarships, fees and admissions.",href:"/admissions",image:"/media/main-building-hero.png",meta:"Admissions 2026â€“27"},
  {title:"Student life",copy:"ERP, academics, hostels, clubs, support and campus services.",href:"/student-life",image:"/media/gallery-1.png",meta:"Life at Mesra"},
  {title:"Research here",copy:"Faculty, laboratories, sponsored projects and collaborations.",href:"/research",image:"/media/research-3.png",meta:"Ideas into impact"},
  {title:"Recruit talent",copy:"Placement information, batch profiles, internships and careers.",href:"/placements",image:"/media/campus-mesra.png",meta:"Industry Ã— BIT"},
] as const;

const PROGRAMMES = [
  ["Undergraduate","B.Tech Â· B.Arch Â· B.Pharm Â· BBA Â· BCA","/academics"],
  ["Postgraduate","M.Tech Â· MBA Â· MCA Â· M.Sc Â· M.Pharm","/academics"],
  ["Doctoral","Engineering Â· Sciences Â· Management Â· Humanities","/research"],
  ["Online","UGC-recognised flexible pathways","/academics"],
] as const;

const RESEARCH = [
  {n:"01",title:"AI, Cybersecurity & Data Science",copy:"Secure intelligent systems, data-driven methods and modern computational research.",image:"/media/research-3.png",href:"/content/node-44"},
  {n:"02",title:"Sustainable Energy & Electric Mobility",copy:"Energy systems, mobility, power electronics and technologies for a lower-carbon future.",image:"/media/research-2.png",href:"/content/node-43"},
  {n:"03",title:"Space Engineering & Rocketry",copy:"A field BIT helped pioneer in India in 1964, still connecting propulsion, structures and space systems.",image:"/media/research-1.png",href:"/content/node-42"},
] as const;

function Arrow(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}

export function HomeV6(){
  const root=useRef<HTMLDivElement>(null);
  const heroScroll=useRef<HTMLElement>(null);
  const [journey,setJourney]=useState(0);
  const people=useMemo(()=>FACULTY.slice(0,5),[]);

  useGSAP(()=>{
    if(!heroScroll.current) return;
    const mm=gsap.matchMedia();
    mm.add({desktop:"(min-width: 901px)", reduce:"(prefers-reduced-motion: reduce)"},(ctx)=>{
      const {desktop,reduce}=ctx.conditions as {desktop:boolean;reduce:boolean};
      if(!desktop || reduce) return;
      const tl=gsap.timeline({
        scrollTrigger:{trigger:heroScroll.current,start:"top top",end:"bottom bottom",scrub:.8,invalidateOnRefresh:true}
      });
      tl
        .to(".v6-hero-intro",{autoAlpha:0,y:-54,duration:.18,ease:"none"},0.10)
        .to(".v6-photo",{scale:1.075,filter:"saturate(.72) contrast(1.04)",duration:.48,ease:"none"},0)
        .to(".v6-teal-wash",{opacity:.92,duration:.34,ease:"none"},0.30)
        .to(".v6-line-art",{opacity:1,duration:.34,ease:"none"},0.34)
        .to(".v6-photo",{opacity:0,duration:.30,ease:"none"},0.48)
        .fromTo(".v6-red-trace",{strokeDasharray:1600,strokeDashoffset:1600},{strokeDashoffset:0,duration:.34,ease:"none"},0.55)
        .fromTo(".v6-hero-resolve",{autoAlpha:0,y:55},{autoAlpha:1,y:0,duration:.24,ease:"power2.out"},0.70)
        .to(".v6-morph-progress i",{scaleY:1,duration:.8,ease:"none",transformOrigin:"top"},0.05);
    });

    gsap.utils.toArray<HTMLElement>(".v6-reveal").forEach((el)=>{
      gsap.from(el,{y:34,autoAlpha:0,duration:.75,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 86%",once:true}});
    });
    return()=>mm.revert();
  },{scope:root});

  return <div className="v6-site" ref={root}>
    <section className="v6-hero-scroll" ref={heroScroll}>
      <div className="v6-hero-stage">
        <div className="v6-photo"><Image src="/media/main-building-hero.png" alt="BIT Mesra main building and campus lawn" fill priority sizes="100vw"/></div>
        <div className="v6-teal-wash"/>
        <div className="v6-line-art"><Image src="/media/main-building-line.png" alt="" fill sizes="100vw" aria-hidden="true"/></div>
        <svg className="v6-technical-lines" viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
          <path className="v6-red-trace" d="M-30 650 C180 590 310 690 470 620 S785 470 930 535 S1150 690 1470 550"/>
          <circle cx="472" cy="619" r="5"/><circle cx="929" cy="535" r="5"/><path d="M930 535V260M472 620V356" className="v6-guide"/>
        </svg>
        <div className="v6-hero-intro v6-shell">
          <p className="v6-hero-label">Birla Institute of Technology Â· Mesra Â· Established 1955</p>
          <h1>BIT<br/>MESRA</h1>
          <div className="v6-hero-lower"><p>Seventy-one years of engineering, research and institution-buildingâ€”on a 780-acre campus in Ranchi.</p><div><Link href="/admissions">Admissions <Arrow/></Link><Link href="/academics">Explore academics</Link></div></div>
        </div>
        <div className="v6-hero-resolve v6-shell">
          <span>Engineering · Science · Architecture · Management</span>
          <h2>Built here.<br/>Moving forward.</h2>
          <p>Programmes, people, research, notices and every public path stay one move away.</p>
          <Link href="#start">Enter BIT Mesra <Arrow/></Link>
        </div>
        <div className="v6-morph-progress"><span>PHOTO</span><i/><span>LINE</span></div>
      </div>
    </section>

    <section className="v6-now" id="start">
      <div className="v6-shell v6-now-inner"><strong>BIT / NOW</strong><span>Admissions 2026â€“27</span><i/> <span>79 programmes</span><i/><span>901 faculty records indexed</span><i/><span>780-acre Mesra campus</span><Link href="/search?q=notice">Latest notices â†—</Link></div>
    </section>

    <section className="v6-journey">
      <div className="v6-shell">
        <div className="v6-scene-head v6-reveal"><h2>Start with<br/>what you came for.</h2><p>Admissions, student services, research and recruitment—four direct paths into the information people use most.</p></div>
        <div className="v6-journey-stage v6-reveal">
          <div className="v6-journey-list">{JOURNEYS.map((j,i)=><Link href={j.href} key={j.title} onMouseEnter={()=>setJourney(i)} onFocus={()=>setJourney(i)} className={i===journey?"is-active":""}><span>0{i+1}</span><div><h3>{j.title}</h3><p>{j.copy}</p></div><b>â†—</b></Link>)}</div>
          <div className="v6-journey-preview"><Image key={JOURNEYS[journey].image} src={JOURNEYS[journey].image} alt="" fill sizes="42vw"/><div><span>{JOURNEYS[journey].meta}</span><strong>{JOURNEYS[journey].title}</strong></div></div>
        </div>
      </div>
    </section>

    <section className="v6-academics">
      <div className="v6-shell">
        <div className="v6-academic-number v6-reveal"><strong>79</strong><div><span>programmes offered</span><h2>One academic ecosystem.<br/>Many ways through it.</h2></div></div>
        <div className="v6-programme-rail v6-reveal">{PROGRAMMES.map(([name,detail,href],i)=><Link href={href} key={name}><span>0{i+1}</span><h3>{name}</h3><p>{detail}</p><b>â†—</b></Link>)}</div>
        <div className="v6-departments"><strong>20 departments & centres</strong><div>{DEPARTMENTS.slice(0,10).map(d=><Link href={`/search?q=${encodeURIComponent(d)}`} key={d}>{d}</Link>)}</div><Link href="/departments">All departments â†—</Link></div>
      </div>
    </section>

    <section className="v6-admissions">
      <div className="v6-admissions-side"><span>ADMISSIONS</span><strong>26/27</strong><p>Prospectus, eligibility, fees, scholarships and the current deadlines for the next intake.</p><Link href="/admissions">Open admissions hub <Arrow/></Link></div>
      <div className="v6-admissions-main">
        <div className="v6-admissions-head"><h2>Deadlines should<br/>never hide in menus.</h2><Link href="/search?q=admission">All admission notices â†—</Link></div>
        <div>{NOTICES.slice(0,4).map((n,i)=><Link href={`/search?q=${encodeURIComponent(n.title)}`} key={n.title} className="v6-admission-row"><span>{String(i+1).padStart(2,"0")}</span><div><small>{n.date} Â· {n.tag}</small><h3>{n.title}</h3></div><b>â†—</b></Link>)}</div>
      </div>
    </section>

    <section className="v6-research">
      <div className="v6-shell">
        <div className="v6-research-head v6-reveal"><div><span>RESEARCH AT BIT</span><h2>Three fields.<br/>No silos.</h2></div><p>Research stories are treated as large visual subjectsâ€”not small cards buried between menus.</p></div>
        <div className="v6-research-panels">{RESEARCH.map((r,i)=><Link href={r.href} key={r.title} className={`v6-research-panel rp${i+1}`}><Image src={r.image} alt="" fill sizes="40vw"/><div><span>{r.n}</span><h3>{r.title}</h3><p>{r.copy}</p><b>Explore research â†—</b></div></Link>)}</div>
        <Link className="v6-inline-link" href="/research">Research ecosystem, facilities, projects and innovation â†—</Link>
      </div>
    </section>

    <section className="v6-legacy">
      <div className="v6-shell v6-legacy-grid">
        <div className="v6-year">1955</div>
        <div className="v6-legacy-copy v6-reveal"><span>THE BIT STORY</span><h2>A legacy measured in firsts, not nostalgia.</h2><p>Founded by B. M. Birla, BIT Mesra built an unusually practical model of technical education. In 1964 it established Indiaâ€™s first Department of Space Engineering and Rocketry.</p><div className="v6-legacy-events"><div><b>1955</b><span>BIT Mesra founded</span></div><div><b>1964</b><span>Space Engineering & Rocketry begins</span></div><div><b>Today</b><span>A multi-campus academic network</span></div></div><Link href="/about">Read the history â†—</Link></div>
      </div>
    </section>

    <section className="v6-people">
      <div className="v6-shell">
        <div className="v6-people-head v6-reveal"><div><strong>901</strong><span>faculty profiles<br/>across the public directory</span></div><div><h2>Find the person<br/>behind the field.</h2><form action="/faculty"><input name="q" placeholder="Name, department or field" aria-label="Search faculty"/><button>Search â†—</button></form></div></div>
        <div className="v6-portraits">{people.map((p,i)=><a href={p.profile} target="_blank" rel="noreferrer" key={p.profile} className={`portrait p${i+1}`}>{p.photo?<img src={p.photo} alt={p.alt||p.name}/>:<div className="portrait-fallback">BIT</div>}<span>{p.department}</span><h3>{p.name}</h3><small>{p.designation}</small></a>)}<Link href="/faculty" className="v6-all-faculty"><span>Complete directory</span><strong>901 â†—</strong></Link></div>
      </div>
    </section>

    <section className="v6-campuses">
      <div className="v6-shell"><div className="v6-campus-head v6-reveal"><h2>Mesra at the centre.<br/>A network across India.</h2><p>Explore Mesra and five off-campus centres across India.</p></div><div className="v6-campus-film">{CAMPUSES.map((c,i)=><Link href={c.href} key={c.name} className={i===0?"main":""}><Image src={c.image} alt={`BIT ${c.name}`} fill sizes={i===0?"42vw":"20vw"}/><div><span>{c.role}</span><h3>{c.name}</h3></div></Link>)}</div></div>
    </section>

    <section className="v6-updates">
      <div className="v6-shell v6-updates-grid"><div><div className="v6-list-head"><h2>Notices</h2><Link href="/search?q=notice">Everything â†—</Link></div>{NOTICES.map(n=><Link href={`/search?q=${encodeURIComponent(n.title)}`} key={n.title} className="v6-notice"><span>{n.date}</span><div><small>{n.tag}</small><h3>{n.title}</h3></div><b>â†—</b></Link>)}</div><aside><div className="v6-list-head"><h2>Upcoming</h2></div>{EVENTS.map(e=><Link href={`/search?q=${encodeURIComponent(e.title)}`} key={e.title}><div><strong>{e.day}</strong><small>{e.mon}</small></div><p><b>{e.title}</b><span>{e.meta}</span></p><i>â†—</i></Link>)}</aside></div>
    </section>

    <section className="v6-final"><div className="v6-shell"><span>BIT MESRA / ADMISSIONS 2026â€“27</span><h2>Make the next<br/>move yours.</h2><p>Programmes, eligibility, fees, scholarships and the current application path.</p><div><Link href="/admissions">Explore admissions <Arrow/></Link><Link href="/search">Search the full site</Link></div></div></section>
  </div>
}
