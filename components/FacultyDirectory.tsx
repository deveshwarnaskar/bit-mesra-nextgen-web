"use client";

import { useMemo, useState } from "react";
import type { FacultyMember } from "@/lib/data";

export function FacultyDirectory({members,initialQuery=""}:{members:FacultyMember[];initialQuery?:string}){
  const [q,setQ]=useState(initialQuery);
  const [dept,setDept]=useState("All departments");
  const [page,setPage]=useState(1);
  const per=24;
  const departments=useMemo(()=>["All departments",...Array.from(new Set(members.map(m=>m.department).filter(Boolean))).sort()], [members]);
  const filtered=useMemo(()=>{const s=q.trim().toLowerCase(); return members.filter(m=>(dept==="All departments"||m.department===dept)&&(!s||`${m.name} ${m.designation} ${m.department}`.toLowerCase().includes(s)));},[members,q,dept]);
  const pages=Math.max(1,Math.ceil(filtered.length/per));
  const current=Math.min(page,pages);
  const visible=filtered.slice((current-1)*per,current*per);
  function resetPage(){setPage(1)}
  return <div className="faculty-experience">
    <div className="faculty-toolbar">
      <label><span>Search 901 faculty records</span><input value={q} onChange={e=>{setQ(e.target.value);resetPage()}} placeholder="Name, designation or department…"/></label>
      <label><span>Department</span><select value={dept} onChange={e=>{setDept(e.target.value);resetPage()}}>{departments.map(d=><option key={d}>{d}</option>)}</select></label>
      <div className="result-count"><strong>{filtered.length}</strong><span>matching records</span></div>
    </div>
    <div className="faculty-grid">{visible.map(m=><article className="faculty-card" key={m.profile}>
      <div className="faculty-photo">{m.photo?<img src={m.photo} alt={m.alt||m.name} loading="lazy"/>:<span>{m.name.split(" ").map(x=>x[0]).slice(0,2).join("")}</span>}</div>
      <div className="faculty-card-body"><p className="mini-label">{m.department||"BIT Mesra"}</p><h3>{m.name}</h3><p>{m.designation||"Faculty member"}</p><a href={m.profile} target="_blank" rel="noreferrer">View source profile <span>↗</span></a></div>
    </article>)}</div>
    {visible.length===0&&<div className="empty-state"><h3>No matching faculty found</h3><p>Try a broader name or choose another department.</p></div>}
    <div className="pagination"><button disabled={current<=1} onClick={()=>setPage(p=>Math.max(1,p-1))}>← Previous</button><span>Page <strong>{current}</strong> of {pages}</span><button disabled={current>=pages} onClick={()=>setPage(p=>Math.min(pages,p+1))}>Next →</button></div>
  </div>
}
