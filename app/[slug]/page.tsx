import { AuroraBackground } from "@/components/ui/aurora-background";
import type { Metadata } from "next";
import { NAV_SECTIONS, DEPARTMENTS } from "@/data/site";
import { notFound } from "next/navigation";
import Link from "next/link";

export function generateStaticParams(){return [...NAV_SECTIONS.map(s=>({slug:s.slug})),{slug:"departments"}]}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params;
  if(slug==="departments") return {title:"Departments"};
  const section=NAV_SECTIONS.find(s=>s.slug===slug);
  return section?{title:section.title,description:section.intro}:{};
}

export default async function SectionPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  if(slug==="departments")return <Departments/>;
  const section=NAV_SECTIONS.find(s=>s.slug===slug);
  if(!section)notFound();
  return <>
    <section className="section-hero" style={{backgroundImage:`linear-gradient(90deg,rgba(4,18,35,.96) 0%,rgba(4,18,35,.8) 45%,rgba(4,18,35,.28) 100%), url(${section.image})`}}><div className="shell"><span className="eyebrow light">{section.eyebrow}</span><h1>{section.title}</h1><p>{section.intro}</p></div></section>
    <section className="section shell v13-content-flow"><AuroraBackground variant={slug === "academics" ? "contour" : slug === "admissions" ? "ribbons" : "silk"} contained /><div className="hub-grid">{section.groups.map((g,i)=><article className="hub-group" key={g.title}><span className="hub-num">{String(i+1).padStart(2,"0")}</span><h2>{g.title}</h2><div>{g.items.map(item=><Link href={item.href} key={item.label}><span>{item.label}</span><b>→</b></Link>)}</div></article>)}</div><div className="hub-search"><div><span className="eyebrow">Can&apos;t see what you need?</span><h2>Search the complete indexed content.</h2></div><Link className="button dark" href={`/search?q=${encodeURIComponent(section.title)}`}>Search {section.title} →</Link></div></section>
  </>;
}

function Departments(){return <>
  <section className="section-hero department-hero"><div className="shell"><span className="eyebrow light">Academic breadth</span><h1>Departments</h1><p>Twenty departments and centres spanning engineering, science, design, management and the humanities.</p></div></section>
  <section className="section shell v13-content-flow"><AuroraBackground variant="contour" contained /><div className="department-directory">{DEPARTMENTS.map((d,i)=><Link href={`/search?q=${encodeURIComponent(d)}`} key={d}><span>{String(i+1).padStart(2,"0")}</span><h2>{d}</h2><b>Explore →</b></Link>)}</div></section>
</>}
