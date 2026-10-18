"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import { ArrowUpRight, ArrowRight, DownloadSimple, Play, X, EnvelopeSimple } from "@phosphor-icons/react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { CampusCinema } from "./CampusCinema";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { CAMPUSES } from "@/data/site";
import source from "@/data/home-reference-v9.json";

const programmes=[
 {short:"UG",label:"UG Programs",image:"ug-prog.png",href:"/academics"},
 {short:"PG",label:"PG Programs",image:"pg-prog.png",href:"/academics"},
 {short:"PhD",label:"Ph.D. Programs",image:"phd-prog.png",href:"/research"},
 {short:"ONLINE",label:"Online Programs",image:"online-prog.png",href:"/academics"},
];

function EnquiryDialog(){
 const dialog=useRef<HTMLDialogElement>(null);
 const [draft,setDraft]=useState("");
 const submit=(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();const f=new FormData(e.currentTarget);
  const body=["Name: "+f.get("name"),"Email: "+f.get("email"),"Phone: "+f.get("phone"),"Program: "+f.get("program"),"","Enquiry:",String(f.get("enquiry"))].join("\n");
  setDraft("mailto:registrar@bitmesra.ac.in?subject="+encodeURIComponent("Admission Enquiry — "+f.get("program"))+"&body="+encodeURIComponent(body));
 };
 return <>
  <button className="v9-cta v9-cta-white" onClick={()=>{setDraft("");dialog.current?.showModal();}}>Admission Enquiry <span><ArrowUpRight/></span></button>
  <dialog ref={dialog} className="v9-enquiry-dialog"><button className="v9-dialog-close" aria-label="Close admission enquiry" onClick={()=>dialog.current?.close()}><X/></button><p className="v9-eyebrow">BIRLA INSTITUTE OF TECHNOLOGY, MESRA</p><h2>Admission Enquiry</h2><form onSubmit={submit}>
   <label>Program<select name="program" required defaultValue="">{source.programOptions.map((p,i)=><option value={i?p:""} key={p}>{p}</option>)}</select></label>
   <div className="v9-enquiry-fields"><label>Name<input name="name" placeholder="Enter Name" autoComplete="name" required/></label><label>Email<input name="email" type="email" placeholder="Enter Email Address" autoComplete="email" required/></label><label>Phone<input name="phone" type="tel" placeholder="Enter Mobile Number" autoComplete="tel" required/></label><label>Your Enquiry<input name="enquiry" placeholder="Your Enquiry" required/></label></div>
   <label className="v9-check"><input type="checkbox" required/>I agree to receive Information about Birla Institute of Technology, Mesra</label>
   <button className="v9-cta" type="submit">Prepare enquiry <span><EnvelopeSimple/></span></button>
   {draft?<div className="v9-enquiry-ready" role="status"><p>Review and send your enquiry using your email app.</p><a href={draft}>Open enquiry email <ArrowUpRight/></a></div>:null}
  </form></dialog>
 </>;
}

export function HomeV9(){
 const root=useRef<HTMLDivElement>(null);
 const [research,setResearch]=useState(0),[tab,setTab]=useState<"Blog"|"Vlog"|"Gallery">("Blog");
 useGSAP(()=>{
  const mm=gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)",()=>{
   gsap.utils.toArray<HTMLElement>(".v9-reveal").forEach(e=>gsap.from(e,{y:35,opacity:0,duration:.75,ease:"power3.out",clearProps:"all",scrollTrigger:{trigger:e,start:"top 94%",once:true}}));
  });return()=>mm.revert();
 },{scope:root});
 const hover=(e:MouseEvent<HTMLAnchorElement>)=>{const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty("--x",(e.clientX-r.left)+"px");e.currentTarget.style.setProperty("--y",(e.clientY-r.top)+"px");};
 return <div className="v9-site" ref={root}>
  <CampusCinema/>
  <div className="v9-announcement"><strong>Announcement</strong><Link href="/search?q=admission">Special Round Admission Notification / Internal Branch Sliding for M.Tech. Candidates <ArrowUpRight/></Link><Link href="/search?q=notice" aria-label="All announcements"><ArrowRight/></Link></div>

  <section className="v9-welcome v9-shell v12-flow-section" id="welcome" aria-labelledby="v9-welcome-title"><AuroraBackground variant="silk" /><div className="v9-welcome-top"><h2 id="v9-welcome-title" className="v9-reveal"><small>Welcome to</small>BIT Mesra<span>.</span></h2><div className="v9-welcome-copy v9-reveal"><p>{source.welcome}</p><Link href="/about" className="v9-link">Know More <ArrowUpRight/></Link></div></div><div className="v9-stats">{source.stats.map(s=><div key={s.label}><strong>{s.value}</strong><span>{s.label}</span></div>)}</div></section>

  <section className="v9-admissions" id="admissions" aria-labelledby="v9-admissions-title"><div className="v9-shell v9-admissions-grid"><div className="v9-admissions-lead v9-reveal"><p className="v9-eyebrow">BIRLA INSTITUTE OF TECHNOLOGY</p><h2 id="v9-admissions-title">Admissions<span>.</span></h2><p>{source.admissionIntro}</p><div className="v9-admission-actions"><EnquiryDialog/><Link href="/search?q=Brochure%202026-2027" className="v9-link">Download Brochure 2026-2027 <DownloadSimple/></Link></div><div className="v9-admission-image"><Image src="/media/prototype/ug-prog.png" alt="A student studying" fill sizes="35vw"/></div></div><div className="v9-notice-panel v9-reveal v13-flow-card"><AuroraBackground variant="contour" contained quiet /><div className="v9-notice-title"><h3>Current Admission Notice</h3><span>{source.notices.length.toString().padStart(2,"0")}</span></div><div className="v9-notice-list">{source.notices.map((n,i)=><Link href={"/search?q="+encodeURIComponent(n.title)} key={n.title}><small>0{i+1}</small><div><h4>{n.title}</h4><p>Updated on {n.date}</p></div><ArrowUpRight/></Link>)}</div><Link className="v9-link" href="/admissions">More <ArrowRight/></Link></div></div></section>

  <section className="v9-programmes" id="programmes" aria-labelledby="v9-programmes-title"><div className="v9-shell"><div className="v9-section-top v9-reveal"><h2 id="v9-programmes-title"><small>Our Academic</small>Programs<span>.</span></h2><Link href="/academics" className="v9-round-link" aria-label="All academic programs"><ArrowUpRight/></Link></div><div className="v9-programme-grid">{programmes.map((p,i)=><Link href={p.href} key={p.short} onMouseMove={hover} className="v9-programme v9-reveal"><div className="v9-programme-photo"><Image src={"/media/prototype/"+p.image} alt={p.label} fill sizes="25vw"/><span>0{i+1}</span><ArrowUpRight/></div><div className="v9-programme-label"><strong>{p.short}</strong><span>{p.label}</span></div></Link>)}</div></div><Image className="v9-academic-trace" src="/media/prototype/our-academic-bottom-bg.svg" alt="" width={1600} height={200}/></section>

  <section className="v9-research v9-shell v12-flow-section" id="research" aria-labelledby="v9-research-title"><AuroraBackground variant="contour" /><div className="v9-section-top v9-reveal"><h2 id="v9-research-title"><small>Research at</small>BIT Mesra<span>.</span></h2><p>{source.researchIntro}</p></div><div className="v9-research-accordion">{source.research.map((r,i)=><article key={r.title} className={"v9-research-panel "+(i===research?"is-active":"")} onMouseEnter={()=>setResearch(i)}><Image src={r.image} alt="" fill sizes={i===research?"65vw":"20vw"}/><div className="v9-research-overlay"/><button className="v9-research-toggle" onFocus={()=>setResearch(i)} onClick={()=>setResearch(i)} aria-expanded={i===research} aria-controls={"research-panel-"+i}><small>0{i+1}</small><span>{r.title}</span><ArrowUpRight/></button><div className="v9-research-details" id={"research-panel-"+i} inert={i!==research}><p>{r.copy}</p><Link href={r.href} className="v9-cta v9-cta-white">Know More <span><ArrowUpRight/></span></Link></div></article>)}</div></section>

  <section className="v9-campuses" id="campuses" aria-labelledby="v9-campuses-title"><div className="v9-shell v9-campus-layout"><div className="v9-campus-heading v9-reveal"><p className="v9-eyebrow">BIRLA INSTITUTE OF TECHNOLOGY</p><h2 id="v9-campuses-title">Our<br/>Campuses<span>.</span></h2><a href="https://bitmesra.ac.in/virtual-tour/" target="_blank" rel="noreferrer" className="v9-cta v9-cta-white">Virtual Tour <span><ArrowUpRight/></span></a></div><div className="v9-campus-mosaic">{CAMPUSES.map((c,i)=><Link href={c.href} key={c.name} className={"v9-campus-tile v9-campus-tile-"+i}><Image src={i===0?"/media/cinematic/campus-opening.jpg":c.image} alt={"BIT "+c.name} fill sizes="25vw"/><span>BIT {c.name.toUpperCase()} <ArrowUpRight/></span></Link>)}</div></div></section>

  <section className="v9-events v9-shell v12-flow-section" id="events" aria-labelledby="v9-events-title"><AuroraBackground variant="ribbons" /><div className="v9-section-top v9-reveal"><h2 id="v9-events-title"><small>Upcoming</small>Events<span>.</span></h2><Link href="/search?q=events" className="v9-link">More <ArrowUpRight/></Link></div><div className="v9-event-grid">{source.events.map((e,i)=><Link href={"/search?q="+encodeURIComponent(e.title)} key={i} className="v9-event v9-reveal"><div className="v9-event-image"><Image src={e.image} alt="" fill sizes="25vw"/><div className="v9-event-date"><strong>{e.day}</strong><span>{e.month}</span></div></div><h3>{e.title}</h3><p>{e.date}</p><div><span>BIT Mesra, Ranchi</span><ArrowUpRight/></div></Link>)}</div></section>

  <section className="v9-happenings v12-flow-section" id="happenings" aria-labelledby="v9-happenings-title"><AuroraBackground variant="petals" /><div className="v9-shell"><div className="v9-section-top v9-reveal"><h2 id="v9-happenings-title"><small>Whats Happening at</small>BIT Mesra<span>.</span></h2><div className="v9-tabs" role="tablist" aria-label="Happenings categories" onKeyDown={e=>{const options=["Blog","Vlog","Gallery"] as const;let n=options.indexOf(tab);if(e.key==="ArrowRight")n=(n+1)%3;else if(e.key==="ArrowLeft")n=(n+2)%3;else if(e.key==="Home")n=0;else if(e.key==="End")n=2;else return;e.preventDefault();setTab(options[n]);document.getElementById("tab-"+options[n])?.focus();}}>{(["Blog","Vlog","Gallery"] as const).map(t=><button key={t} role="tab" id={"tab-"+t} tabIndex={tab===t?0:-1} aria-selected={tab===t} aria-controls="v9-happenings-panel" onClick={()=>setTab(t)}>{t}<span/></button>)}</div></div><div id="v9-happenings-panel" role="tabpanel" aria-labelledby={"tab-"+tab} className="v9-happening-grid" key={tab}>
   {tab==="Blog"?source.blogs.map(b=><Link className="v9-story" href={b.href} key={b.href}><div className="v9-story-photo"><Image src={b.image} alt="" fill sizes="25vw"/><span><ArrowUpRight/></span></div><small>{b.date} · Mesra, Ranchi (India)</small><p>{b.copy}</p><span className="v9-story-more">Know More <ArrowUpRight/></span></Link>):null}
   {tab==="Gallery"?source.gallery.map(g=><Link className="v9-story v9-gallery-story" href={g.href} key={g.href}><div className="v9-story-photo"><Image src={g.image} alt={g.title} fill sizes="25vw"/><span><ArrowUpRight/></span></div><h3>{g.title}</h3></Link>):null}
   {tab==="Vlog"?source.vlogs.map(v=><a className="v9-story v9-vlog-story" href={v.href} target="_blank" rel="noreferrer" key={v.id}><div className="v9-story-photo"><Image src={"/media/prototype/vlog-"+v.id+".jpg"} alt="" fill sizes="25vw"/><span><Play weight="fill"/></span></div><h3>{v.title}</h3></a>):null}
  </div></div></section>
 </div>;
}
