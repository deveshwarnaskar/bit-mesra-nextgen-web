"use client";

import Link from "next/link";
import Image from "next/image";
import { useMemo, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CAMPUSES, DEPARTMENTS, EVENTS, NOTICES } from "@/data/site";
import { FACULTY } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Arrow(){
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

function Blueprint(){
  return <svg className="v5-blueprint-svg" viewBox="0 0 900 620" role="img" aria-label="Animated architectural line illustration representing the BIT Mesra campus">
    <g className="v5-blueprint-grid" aria-hidden="true">
      <path d="M80 510H820"/><path d="M120 548H780"/><path d="M190 128V565"/><path d="M450 90V574"/><path d="M710 128V565"/>
    </g>
    <g className="v5-blueprint-main">
      <path data-draw d="M110 500H790"/>
      <path data-draw d="M142 500V389H300V500"/>
      <path data-draw d="M600 500V389H758V500"/>
      <path data-draw d="M300 500V330H600V500"/>
      <path data-draw d="M352 330V257H548V330"/>
      <path data-draw d="M395 257V179H505V257"/>
      <path data-draw d="M425 179V127H475V179"/>
      <path data-draw d="M450 126V83"/>
      <path data-draw d="M428 83H472"/>
      <path data-draw d="M160 414H282M618 414H740M324 354H576"/>
      <path data-draw d="M172 448H205M220 448H253M268 448H286M614 448H632M647 448H680M695 448H728"/>
      <path data-draw d="M338 395H385M405 395H452M472 395H519M539 395H566"/>
      <path data-draw d="M338 440H385M405 440H452M472 440H519M539 440H566"/>
      <path data-draw d="M415 500V452H485V500"/>
      <path data-draw d="M132 500l-38 36h712l-38-36"/>
    </g>
    <g className="v5-blueprint-accent" aria-hidden="true">
      <path data-draw d="M93 536C174 555 249 562 333 559S504 539 587 542s140 14 219-6"/>
      <path data-draw d="M80 170C211 108 315 107 450 142s262 39 370-2"/>
      <circle className="v5-node n1" cx="190" cy="128" r="5"/><circle className="v5-node n2" cx="450" cy="90" r="5"/><circle className="v5-node n3" cx="710" cy="128" r="5"/>
    </g>
    <g className="v5-blueprint-meta" aria-hidden="true"><text x="92" y="160">23.412° N</text><text x="695" y="160">85.439° E</text><text x="388" y="594">MESRA / RANCHI / 1955</text></g>
  </svg>;
}

const programmeNodes = [
  {title:"Undergraduate",meta:"B.Tech · B.Arch · B.Pharm · BBA · BCA",x:"8%",y:"20%",href:"/search?q=Undergraduate"},
  {title:"Postgraduate",meta:"M.Tech · MBA · MCA · M.Sc · M.Pharm",x:"36%",y:"62%",href:"/search?q=Postgraduate"},
  {title:"Doctoral research",meta:"Engineering · Science · Management · Humanities",x:"67%",y:"25%",href:"/search?q=Doctoral"},
  {title:"Online learning",meta:"Flexible · UGC-recognized pathways",x:"78%",y:"70%",href:"/search?q=Online"},
];

export function HomeV5(){
  const root = useRef<HTMLDivElement>(null);
  const people = useMemo(()=>FACULTY.slice(0,4),[]);

  useGSAP(()=>{
    const scope = root.current;
    if(!scope) return;
    const mm = gsap.matchMedia();

    mm.add({motion:"(prefers-reduced-motion: no-preference)",desktop:"(min-width: 1024px)"},(ctx)=>{
      const {motion,desktop} = ctx.conditions as {motion:boolean;desktop:boolean};
      if(!motion) return;

      const drawPaths = gsap.utils.toArray<SVGPathElement>("[data-draw]", scope);
      drawPaths.forEach(path=>{
        const len = path.getTotalLength();
        gsap.set(path,{strokeDasharray:len,strokeDashoffset:len});
      });

      const intro = gsap.timeline({defaults:{ease:"power3.out"}});
      intro
        .to(drawPaths,{strokeDashoffset:0,duration:1.7,stagger:.025,ease:"power2.inOut"},0)
        .from(".v5-hero-wordmark > *",{y:70,autoAlpha:0,duration:.8,stagger:.08},.2)
        .from(".v5-node",{scale:0,transformOrigin:"50% 50%",duration:.45,stagger:.12,ease:"back.out(1.8)"},.85)
        .from(".v5-hero-photo-window",{clipPath:"inset(0 100% 0 0)",duration:1,ease:"expo.inOut"},.55)
        .from(".v5-hero-actions",{y:18,autoAlpha:0,duration:.5},.9);

      const scrollPaths = gsap.utils.toArray<SVGPathElement>("[data-scroll-path]",scope);
      scrollPaths.forEach(path=>{
        const len = path.getTotalLength();
        gsap.set(path,{strokeDasharray:len,strokeDashoffset:len});
        gsap.to(path,{strokeDashoffset:0,ease:"none",scrollTrigger:{trigger:path.closest("section") || path,start:"top 78%",end:"bottom 45%",scrub:1}});
      });

      gsap.from(".v5-programme-node",{scale:.72,autoAlpha:0,stagger:.12,ease:"back.out(1.4)",scrollTrigger:{trigger:".v5-academics",start:"top 62%"}});
      gsap.from(".v5-r-card",{y:70,autoAlpha:0,stagger:.12,duration:.9,ease:"power3.out",scrollTrigger:{trigger:".v5-research",start:"top 62%"}});
      gsap.from(".v5-legacy-year",{scale:.82,autoAlpha:0,duration:1,ease:"expo.out",scrollTrigger:{trigger:".v5-legacy",start:"top 65%"}});

      if(desktop){
        gsap.to(".v5-research-orbit",{rotation:90,ease:"none",scrollTrigger:{trigger:".v5-research",start:"top bottom",end:"bottom top",scrub:1}});
        gsap.to(".v5-hero-photo-window img",{yPercent:10,ease:"none",scrollTrigger:{trigger:".v5-hero",start:"top top",end:"bottom top",scrub:.8}});
      }
    });
    return ()=>mm.revert();
  },{scope:root});

  return <div className="v5-site" ref={root}>
    <section className="v5-hero">
      <div className="v5-hero-redbar" aria-hidden="true"/>
      <div className="v5-shell v5-hero-grid">
        <div className="v5-hero-wordmark">
          <h1>Built from first principles.</h1>
          <p>One institute. Seventy-one years of making, testing and moving ideas into the world.</p>
          <div className="v5-hero-actions"><Link href="/admissions">Admissions <Arrow/></Link><Link href="/academics">Explore academics</Link></div>
        </div>
        <div className="v5-hero-art">
          <Blueprint/>
          <div className="v5-hero-photo-window"><Image src="/media/hero-3.jpeg" alt="BIT Mesra campus" fill priority sizes="38vw"/></div>
          <div className="v5-hero-stamp"><strong>1955</strong><span>MESRA<br/>RANCHI</span></div>
        </div>
      </div>
      <div className="v5-hero-ticker"><div className="v5-shell"><b>BIT / NOW</b><span>Admissions 2026–27</span><i/> <span>79 programmes</span><i/><span>901 faculty records indexed</span><i/><span>780-acre campus</span><Link href="/search?q=notice">Notices ↗</Link></div></div>
    </section>

    <section className="v5-intent">
      <div className="v5-shell">
        <div className="v5-intent-head"><h2>Start with what you need.</h2><p>The full institutional information set stays underneath. The front door just gets faster.</p></div>
        <div className="v5-intent-row">
          <Link href="/admissions"><span>Apply to BIT</span><small>Programmes, eligibility, fees, scholarships</small><b>↗</b></Link>
          <Link href="/student-life"><span>Current students</span><small>ERP, calendars, campus life, support</small><b>↗</b></Link>
          <Link href="/research"><span>Research & collaborate</span><small>Labs, themes, projects, people</small><b>↗</b></Link>
          <Link href="/placements"><span>Recruit at BIT</span><small>Talent, placements, internships</small><b>↗</b></Link>
        </div>
      </div>
    </section>

    <section className="v5-academics">
      <div className="v5-shell">
        <div className="v5-section-title"><div><h2>One line. Many directions.</h2></div><p>Choose a level, then move into departments, faculty, calendars and programme details without losing your place.</p></div>
        <div className="v5-programme-map">
          <svg viewBox="0 0 1200 520" preserveAspectRatio="none" aria-hidden="true"><path data-scroll-path d="M35 182 C220 80 298 430 486 350 S720 84 865 160 S1050 468 1170 316"/></svg>
          {programmeNodes.map((node,i)=><Link className="v5-programme-node" href={node.href} key={node.title} style={{left:node.x,top:node.y}}><i>{i+1}</i><strong>{node.title}</strong><small>{node.meta}</small><b>Explore ↗</b></Link>)}
          <div className="v5-programme-orbit" aria-hidden="true"><span/><span/><span/></div>
        </div>
        <div className="v5-department-line"><span>20 departments & centres</span><div>{DEPARTMENTS.slice(0,7).map(d=><Link key={d} href={`/search?q=${encodeURIComponent(d)}`}>{d}</Link>)}</div><Link href="/departments">All departments ↗</Link></div>
      </div>
    </section>

    <section className="v5-research">
      <div className="v5-shell">
        <div className="v5-section-title v5-light"><div><h2>Follow the question.</h2></div><p>Research themes are presented as a connected field, not isolated cards.</p></div>
        <div className="v5-research-stage">
          <svg className="v5-research-circuit" viewBox="0 0 1200 650" aria-hidden="true"><path data-scroll-path d="M50 90H260V205H455V120H660V300H825V196H1015V370H1150"/><path data-scroll-path d="M174 540H390V434H585V520H770V402H940V520H1110"/><circle cx="260" cy="205" r="5"/><circle cx="660" cy="300" r="5"/><circle cx="1015" cy="370" r="5"/></svg>
          <div className="v5-research-orbit" aria-hidden="true"><i/><i/><i/></div>
          <Link href="/content/node-44" className="v5-r-card v5-r1"><div className="v5-r-image"><Image src="/media/research-3.png" alt="" fill sizes="360px"/></div><span>Intelligent systems</span><h3>AI, Cybersecurity & Data Science</h3><p>Secure systems, data-driven methods and intelligence.</p><b>Explore ↗</b></Link>
          <Link href="/content/node-43" className="v5-r-card v5-r2"><div className="v5-r-image"><Image src="/media/research-2.png" alt="" fill sizes="360px"/></div><span>Energy transition</span><h3>Sustainable Energy & Electric Mobility</h3><p>Energy systems designed for a lower-carbon future.</p><b>Explore ↗</b></Link>
          <Link href="/content/node-42" className="v5-r-card v5-r3"><div className="v5-r-image"><Image src="/media/research-1.png" alt="" fill sizes="360px"/></div><span>Beyond Earth</span><h3>Space Engineering & Rocketry</h3><p>A field BIT chose early—and continues to build.</p><b>Explore ↗</b></Link>
        </div>
      </div>
    </section>

    <section className="v5-legacy">
      <div className="v5-shell v5-legacy-grid">
        <div className="v5-legacy-year">1955</div>
        <div className="v5-legacy-story"><h2>History that still moves.</h2><p>BIT Mesra was founded with an unusually practical idea of technical education: learn deeply, build seriously, and keep one eye on what comes next.</p><div className="v5-legacy-milestones"><div><b>1955</b><span>BIT Mesra founded</span></div><div><b>1964</b><span>Space Engineering & Rocketry begins</span></div><div><b>Today</b><span>A national academic network</span></div></div><Link href="/about">Explore history & legacy ↗</Link></div>
        <svg className="v5-legacy-line" viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true"><path data-scroll-path d="M20 170 C265 20 360 225 570 118 S850 36 1180 130"/></svg>
      </div>
    </section>

    <section className="v5-people">
      <div className="v5-shell">
        <div className="v5-people-heading"><div><strong>901</strong><span>public faculty records<br/>indexed into one directory</span></div><div><h2>Search the people,<br/>not 76 pages.</h2><form action="/faculty"><input name="q" placeholder="Name, department or designation" aria-label="Search faculty"/><button>Search ↗</button></form></div></div>
        <div className="v5-people-strip">{people.map((p,i)=><a href={p.profile} target="_blank" rel="noreferrer" key={p.profile} className={`v5-person v5-person-${i+1}`}>{p.photo?<img src={p.photo} alt={p.alt||p.name}/>:<div className="v5-person-fallback">BIT</div>}<span>{p.department}</span><strong>{p.name}</strong><small>{p.designation}</small></a>)}<Link href="/faculty" className="v5-all-people">Browse all faculty <b>↗</b></Link></div>
      </div>
    </section>

    <section className="v5-campus">
      <div className="v5-shell">
        <div className="v5-section-title"><div><h2>Mesra at the centre.</h2></div><p>A single visual system across the institute’s campus network.</p></div>
        <div className="v5-campus-track">{CAMPUSES.map((c,i)=><Link href={c.href} key={c.name} className={`v5-campus-item ${i===0?"is-main":""}`}><div><Image src={c.image} alt="" fill sizes={i===0?"520px":"240px"}/></div><span>{c.role}</span><h3>BIT {c.name}</h3><b>Explore ↗</b></Link>)}</div>
      </div>
    </section>

    <section className="v5-updates">
      <div className="v5-shell v5-updates-grid">
        <div><div className="v5-updates-title"><h2>Noticeboard</h2><Link href="/search?q=notice">All notices ↗</Link></div>{NOTICES.map(n=><Link href={`/search?q=${encodeURIComponent(n.title)}`} className="v5-notice" key={n.title}><span>{n.date}</span><h3>{n.title}</h3><b>↗</b></Link>)}</div>
        <aside><span>Upcoming</span>{EVENTS.map(e=><Link href={`/search?q=${encodeURIComponent(e.title)}`} key={e.title}><div><strong>{e.day}</strong><small>{e.mon}</small></div><p><b>{e.title}</b><span>{e.meta}</span></p><i>↗</i></Link>)}</aside>
      </div>
    </section>

    <section className="v5-final"><div className="v5-shell"><svg viewBox="0 0 800 220" aria-hidden="true"><path data-scroll-path d="M10 160C160 15 275 205 420 105S650 12 790 118"/></svg><div><span>Admissions 2026–27</span><h2>Make your next move.</h2><p>Programmes, eligibility, fees, scholarships and application routes in one place.</p><Link href="/admissions">Explore admissions <Arrow/></Link></div></div></section>
  </div>;
}
