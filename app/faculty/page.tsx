import { AuroraBackground } from "@/components/ui/aurora-background";
import type { Metadata } from "next";
import { FACULTY } from "@/lib/data";
import { FacultyDirectory } from "@/components/FacultyDirectory";

export const metadata:Metadata={title:"Faculty Directory"};

export default async function FacultyPage({searchParams}:{searchParams:Promise<{q?:string}>}){
  const {q=""}=await searchParams;
  return <>
    <section className="page-hero page-hero-faculty"><div className="shell"><span className="eyebrow light">Academic community</span><h1>Faculty directory</h1><p>Search 901 public faculty records indexed from the supplied BIT Mesra development website.</p><div className="hero-chips"><span>901 people</span><span>20+ departments</span><span>Searchable</span></div></div></section>
    <section className="section shell v13-content-flow"><AuroraBackground variant="petals" contained /><FacultyDirectory members={FACULTY} initialQuery={q}/></section>
  </>;
}
