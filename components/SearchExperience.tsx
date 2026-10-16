"use client";

import { useEffect, useMemo, useState } from "react";
import type { FacultyMember, SourcePage } from "@/lib/data";
import Link from "next/link";

type ArchiveResult = {
  id:string;
  type:string;
  title:string;
  sourceUrl:string;
  sourcePath:string;
  excerpt:string;
};

export function SearchExperience({pages,faculty,initialQuery}:{pages:SourcePage[];faculty:FacultyMember[];initialQuery:string}){
 const [q,setQ]=useState(initialQuery);
 const [archiveResults,setArchiveResults]=useState<ArchiveResult[]>([]);
 const [archiveCount,setArchiveCount]=useState(0);
 const [archiveLoading,setArchiveLoading]=useState(false);
 const query=q.trim().toLowerCase();
 const pageResults=useMemo(()=>query?pages.filter(p=>`${p.title} ${p.summary} ${p.lines.join(" ")}`.toLowerCase().includes(query)).slice(0,30):pages.slice(0,20),[query,pages]);
 const facultyResults=useMemo(()=>query?faculty.filter(m=>`${m.name} ${m.designation} ${m.department}`.toLowerCase().includes(query)).slice(0,18):faculty.slice(0,12),[query,faculty]);

 useEffect(()=>{
   if(query.length<2) return;
   const controller=new AbortController();
   const timer=window.setTimeout(async()=>{
     try{
       setArchiveLoading(true);
       const response=await fetch(`/api/archive-search?q=${encodeURIComponent(query)}`,{signal:controller.signal});
       if(!response.ok) throw new Error("archive search failed");
       const data=await response.json() as {count:number;results:ArchiveResult[]};
       setArchiveResults(data.results);setArchiveCount(data.count);
     }catch(error){if((error as Error).name!=="AbortError"){setArchiveResults([]);setArchiveCount(0);}}
     finally{if(!controller.signal.aborted)setArchiveLoading(false);}
   },180);
   return()=>{window.clearTimeout(timer);controller.abort();};
 },[query]);

 return <div className="search-exp">
   <div className="big-search"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2"/><path d="m16 16 4 4" fill="none" stroke="currentColor" strokeWidth="2"/></svg><input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search programmes, fees, people, research, governance…"/><kbd>/</kbd></div>
   <div className="search-hints"><span>Try:</span>{["Fee Structure","Space Engineering","Scholarships","Academic Calendar","Placement Statistics"].map(x=><button onClick={()=>setQ(x)} key={x}>{x}</button>)}</div>
   <div className="search-columns">
     <section><div className="section-heading compact"><div><span className="eyebrow">Current development-site snapshot</span><h2>{query?`${pageResults.length} page matches`:"Browse indexed pages"}</h2></div></div><div className="result-list">{pageResults.map(p=><Link className="search-result" href={`/content/${p.slug}`} key={p.slug}><span className="result-icon">↗</span><div><h3>{p.title}</h3><p>{p.summary||p.path}</p><small>{p.path}</small></div></Link>)}</div></section>
     <section><div className="section-heading compact"><div><span className="eyebrow">Current people directory</span><h2>{query?`${facultyResults.length} faculty matches`:"Faculty directory"}</h2></div><Link className="text-link" href="/faculty">Full directory →</Link></div><div className="people-results">{facultyResults.map(m=><a href={m.profile} target="_blank" rel="noreferrer" key={m.profile}><div className="avatar">{m.photo?<img src={m.photo} alt=""/>:m.name.slice(0,1)}</div><div><h3>{m.name}</h3><p>{m.designation}</p><small>{m.department}</small></div><span>↗</span></a>)}</div></section>
   </div>
   {query.length>=2&&<section className="archive-search-section">
      <div className="archive-heading"><div><span className="eyebrow">Institutional archive snapshot</span><h2>{archiveLoading?"Searching the wider archive…":`${archiveCount.toLocaleString()} wider archive matches`}</h2><p>Older public BIT Mesra website snapshot, kept separate from the current development-site content so historical material is not mistaken for current information.</p></div><span className="archive-badge">3,883 indexed records</span></div>
      <div className="archive-results">{archiveResults.map(result=><a href={result.sourceUrl} target="_blank" rel="noreferrer" key={result.id}><span className="archive-type">{result.type}</span><div><h3>{result.title}</h3><p>{result.excerpt||result.sourcePath||"Public BIT Mesra archive record"}</p><small>{result.sourcePath||result.sourceUrl}</small></div><b>↗</b></a>)}</div>
      {!archiveLoading&&archiveResults.length===0&&<div className="archive-empty">No wider archive records matched this query.</div>}
   </section>}
 </div>
}
