import { AuroraBackground } from "@/components/ui/aurora-background";
import type { Metadata } from "next";
import Link from "next/link";
import { SOURCE_PAGES } from "@/lib/data";

export const metadata:Metadata={title:"Prototype Source Map"};

export default function SourceMap(){return <>
<section className="page-hero source-map-hero"><div className="shell"><span className="eyebrow light">Prototype transparency</span><h1>Content coverage</h1><p>This concept combines a fresh public crawl of the supplied development website with a clearly separated archive index from the existing BIT modernization project.</p></div></section>
<section className="section shell v13-content-flow"><AuroraBackground variant="contour" contained />
  <div className="coverage-stats"><div><strong>60</strong><span>linked current-development HTML pages captured</span></div><div><strong>901</strong><span>current-development faculty records indexed</span></div><div><strong>3,883</strong><span>older institutional archive search records</span></div><div><strong>93</strong><span>current-development public assets discovered</span></div></div>
  <div className="coverage-note"><h2>What was and was not copied</h2><p>The redesign reuses public institutional facts and selected public visual assets for a pitch prototype. It does not copy the Drupal source code or reproduce the supplied site&apos;s visual design. Admin, user-login and other robots-disallowed routes were not crawled. The 3,883-record wider archive is deliberately labelled as an older public-site snapshot, so historical notices or pages are never presented as current development-site information.</p></div>
  <div className="section-heading compact"><div><span className="eyebrow">Captured current pages</span><h2>Public content index</h2></div><Link className="text-link" href="/search">Search current + archive →</Link></div>
  <div className="source-index">{SOURCE_PAGES.filter(p=>p.slug!=="home").map(p=><Link href={`/content/${p.slug}`} key={p.slug}><span>{p.path}</span><strong>{p.title}</strong><i>→</i></Link>)}</div>
</section>
</>}
