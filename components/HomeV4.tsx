"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CAMPUSES, DEPARTMENTS, EVENTS, NOTICES } from "@/data/site";
import { FACULTY } from "@/lib/data";

const HEROES = [
  { image:"/media/hero-1.jpeg", kicker:"Deemed to be University · Est. 1955", title:"Where legacy builds the future.", sub:"Engineering ambition, research intensity and a campus culture that has been creating firsts for seven decades." },
  { image:"/media/hero-3.jpeg", kicker:"Research without silos", title:"Ideas move across disciplines.", sub:"From intelligent systems and electric mobility to space engineering—research here is designed to cross boundaries." },
  { image:"/media/hero-6.jpeg", kicker:"780 acres · Ranchi, Jharkhand", title:"A campus made for momentum.", sub:"Residential life, laboratories, classrooms and communities woven into one connected academic experience." },
];

const PATHS = [
  {k:"01",title:"Undergraduate",sub:"B.Tech · B.Arch · B.Pharm · BBA · BCA",tone:"crimson"},
  {k:"02",title:"Postgraduate",sub:"M.Tech · MBA · MCA · M.Sc · M.Pharm",tone:"cyan"},
  {k:"03",title:"Doctoral Research",sub:"Engineering · Sciences · Management · Humanities",tone:"gold"},
  {k:"04",title:"Online Learning",sub:"Flexible · UGC recognised · Industry ready",tone:"violet"},
];

const JOURNEYS = [
  ["01","I want to study","Programmes, eligibility, fees & application","/admissions","crimson"],
  ["02","I am a student","ERP, academics, clubs & support","/student-life","cyan"],
  ["03","I want to research","Labs, faculty & sponsored projects","/research","gold"],
  ["04","I want to recruit","Placements, talent & internships","/placements","violet"],
] as const;

const LEGACY = [
  ["1955","BIT Mesra founded"],
  ["1964","Space Engineering & Rocketry begins"],
  ["Today","A national academic network"],
] as const;

function Arrow(){return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>}

export function HomeV4(){
  const [hero,setHero]=useState(0);
  const people=useMemo(()=>FACULTY.slice(0,4),[]);
  useEffect(()=>{const id=window.setInterval(()=>setHero(v=>(v+1)%HEROES.length),5600);return()=>window.clearInterval(id)},[]);
  return <div className="bm-site">
    <section className="bm-hero">
      <div className="bm-hero-media">{HEROES.map((h,i)=><div key={h.image} className={`bm-hero-photo ${i===hero?"is-active":""}`} style={{backgroundImage:`url(${h.image})`}}/>)}<div className="bm-hero-shade"/><div className="bm-hero-mesh"/><div className="bm-orbit bm-orbit-one"/><div className="bm-orbit bm-orbit-two"/></div>
      <div className="bm-shell bm-hero-content">
        <div className="bm-hero-copy">
          <div className="bm-pill"><i/> {HEROES[hero].kicker}</div>
          <h1>{HEROES[hero].title}</h1>
          <p>{HEROES[hero].sub}</p>
          <div className="bm-hero-buttons"><Link href="/admissions" className="bm-primary">Explore admissions <Arrow/></Link><Link href="/academics" className="bm-glass">Discover academics</Link></div>
          <div className="bm-hero-dots">{HEROES.map((_,i)=><button key={i} aria-label={`Show hero ${i+1}`} className={i===hero?"is-active":""} onClick={()=>setHero(i)}/>)}</div>
        </div>
        <aside className="bm-hero-card"><span className="bm-label">BIT Mesra in numbers</span><div><strong>71+</strong><small>years of legacy</small></div><div><strong>780</strong><small>acre campus</small></div><div><strong>79</strong><small>programmes offered</small></div><div><strong>901</strong><small>faculty records indexed</small></div></aside>
      </div>
      <div className="bm-news-ticker"><b>LIVE</b><span>Admissions 2026–27 · Special round notification · Internal branch sliding · Upcoming induction programme</span><Link href="/search?q=notice">View notices →</Link></div>
    </section>

    <section className="bm-quick bm-shell">
      <div className="bm-section-kicker">Find what you need</div>
      <div className="bm-quick-grid">{JOURNEYS.map(([num,title,copy,href,tone])=><Link href={href} key={title} className={`bm-quick-card bm-q-${tone}`}><span>{num}</span><h3>{title}</h3><p>{copy}</p><b>↗</b></Link>)}</div>
    </section>

    <section className="bm-programmes">
      <div className="bm-shell">
        <div className="bm-section-head"><div><span>Academic ecosystem</span><h2>Choose your path.<br/><em>Make it matter.</em></h2></div><p>From foundational undergraduate study to advanced research, every academic level is designed to connect knowledge with consequence.</p></div>
        <div className="bm-programme-grid">{PATHS.map(p=><article key={p.k} className={`bm-programme bm-${p.tone}`}><span>{p.k}</span><div><small>{p.title}</small><h3>{p.title}</h3><p>{p.sub}</p></div><Link href={`/search?q=${encodeURIComponent(p.title)}`}>Explore <b>↗</b></Link><i/></article>)}</div>
        <div className="bm-dept-strip"><span>20 departments & centres</span><div className="bm-dept-marquee">{DEPARTMENTS.slice(0,12).map(d=><Link href={`/search?q=${encodeURIComponent(d)}`} key={d}>{d}</Link>)}</div><Link href="/departments">View all →</Link></div>
      </div>
    </section>

    <section className="bm-research">
      <div className="bm-shell bm-research-shell">
        <div className="bm-research-copy"><span>Research that moves</span><h2>Questions<br/>worth <em>chasing.</em></h2><p>Research at BIT crosses departments, industries and disciplines—from secure AI systems to electric mobility and space engineering.</p><Link href="/research">Explore research ecosystem →</Link></div>
        <div className="bm-research-grid">
          <Link href="/content/node-44" className="bm-research-card bm-r-main"><img src="/media/research-3.png" alt=""/><div><span>01 · Intelligent systems</span><h3>AI, Cybersecurity & Data Science</h3><p>Intelligence, data-driven methods and secure digital infrastructure.</p><b>Explore theme ↗</b></div></Link>
          <Link href="/content/node-43" className="bm-research-card"><img src="/media/research-2.png" alt=""/><div><span>02 · Energy transition</span><h3>Sustainable Energy & Electric Mobility</h3><b>Explore ↗</b></div></Link>
          <Link href="/content/node-42" className="bm-research-card"><img src="/media/research-1.png" alt=""/><div><span>03 · Beyond Earth</span><h3>Space Engineering & Rocketry</h3><b>Explore ↗</b></div></Link>
        </div>
      </div>
    </section>

    <section className="bm-legacy">
      <div className="bm-legacy-photo"/>
      <div className="bm-legacy-copy"><span>Seven decades of firsts</span><h2>Built on a bold idea:<br/><em>learn by building.</em></h2><p>Founded in 1955 by B. M. Birla, BIT Mesra grew around a practical, forward-looking idea of technical education.</p><div className="bm-timeline">{LEGACY.map(([year,label])=><div key={year}><b>{year}</b><span>{label}</span></div>)}</div><Link href="/about">Discover the BIT story →</Link></div>
    </section>

    <section className="bm-people bm-shell">
      <div className="bm-people-top"><div><span>People of BIT</span><h2>Find the mind<br/>behind the field.</h2></div><form action="/faculty" className="bm-people-search"><input name="q" placeholder="Search faculty by name, department or field"/><button>Search ↗</button></form></div>
      <div className="bm-person-cards">{people.map((p,i)=><a href={p.profile} target="_blank" rel="noreferrer" key={p.profile} className={`bm-person p${i+1}`}>{p.photo?<img src={p.photo} alt={p.alt||p.name}/>:<div className="bm-person-fallback">BIT</div>}<small>{p.department}</small><h3>{p.name}</h3><span>{p.designation}</span></a>)}<div className="bm-people-badge"><strong>901</strong><span>public faculty records</span></div></div>
    </section>

    <section className="bm-campus">
      <div className="bm-shell"><div className="bm-section-head bm-light"><div><span>Across India</span><h2>One institute.<br/><em>Many places.</em></h2></div><p>Discover BIT campuses through a visual network—Mesra at the heart, with centres across India.</p></div><div className="bm-campus-grid">{CAMPUSES.slice(0,4).map((c,i)=><Link href={c.href} key={c.name} className={`bm-campus-card ${i===0?"is-main":""}`}><img src={c.image} alt=""/><div><span>0{i+1} · {c.role}</span><h3>BIT {c.name}</h3><p>{i===0?"780-acre residential campus":"Academic extension campus"}</p><b>Explore campus ↗</b></div></Link>)}</div></div>
    </section>

    <section className="bm-updates bm-shell"><div className="bm-section-head"><div><span>What’s happening</span><h2>Notices, events<br/><em>without the hunt.</em></h2></div><Link href="/search?q=notice">Search all notices ↗</Link></div><div className="bm-update-grid"><div>{NOTICES.map((n,i)=><Link href={`/search?q=${encodeURIComponent(n.title)}`} className="bm-notice" key={n.title}><span>{String(i+1).padStart(2,"0")}</span><div><small>{n.date} · {n.tag}</small><h3>{n.title}</h3></div><b>↗</b></Link>)}</div><aside className="bm-events"><span>Upcoming</span>{EVENTS.map(e=><Link href={`/search?q=${encodeURIComponent(e.title)}`} key={e.title}><div><strong>{e.day}</strong><small>{e.mon}</small></div><p><b>{e.title}</b><span>{e.meta}</span></p><i>↗</i></Link>)}</aside></div></section>

    <section className="bm-final"><div className="bm-final-glow"/><div className="bm-shell"><span>Admissions 2026–27</span><h2>Your next chapter<br/>can start at Mesra.</h2><p>Explore programmes, eligibility, scholarships, fees and application routes.</p><div><Link href="/admissions" className="bm-primary bm-primary-light">Explore admissions <Arrow/></Link><Link href="/search" className="bm-glass">Search everything</Link></div></div></section>
  </div>
}