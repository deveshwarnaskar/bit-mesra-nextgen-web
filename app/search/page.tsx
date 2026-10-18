import { AuroraBackground } from "@/components/ui/aurora-background";
import type { Metadata } from "next";
import { FACULTY, SOURCE_PAGES } from "@/lib/data";
import { SearchExperience } from "@/components/SearchExperience";

export const metadata:Metadata={title:"Search"};

export default async function SearchPage({searchParams}:{searchParams:Promise<{q?:string}>}){
  const p=await searchParams;
  return <>
    <section className="search-hero"><div className="shell"><span className="eyebrow light">One search, whole institute</span><h1>Find what you need.</h1><p>Institutional pages, faculty, research, campuses and service information in one place.</p></div></section>
    <section className="section shell v13-content-flow"><AuroraBackground variant="ribbons" contained /><SearchExperience pages={SOURCE_PAGES} faculty={FACULTY} initialQuery={p.q||""}/></section>
  </>;
}
