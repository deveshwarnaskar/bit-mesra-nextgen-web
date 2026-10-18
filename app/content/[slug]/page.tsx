import { AuroraBackground } from "@/components/ui/aurora-background";
import type { Metadata } from "next";
import { SOURCE_PAGES } from "@/lib/data";
import { notFound } from "next/navigation";
import Link from "next/link";

export function generateStaticParams(){return SOURCE_PAGES.map(p=>({slug:p.slug}))}

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
  const {slug}=await params;
  const p=SOURCE_PAGES.find(x=>x.slug===slug);
  return p?{title:p.title,description:p.summary||`Public BIT Mesra content: ${p.title}`}:{};
}

export default async function ContentPage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;
  const p=SOURCE_PAGES.find(x=>x.slug===slug);
  if(!p)notFound();
  return <>
    <section className="content-hero"><div className="shell"><div className="breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/source-map">Indexed content</Link><span>/</span><b>{p.title}</b></div><span className="eyebrow light">Public source snapshot</span><h1>{p.title}</h1><p>{p.summary||"Indexed public content from the supplied BIT Mesra development website."}</p></div></section>
    <section className="section shell content-layout v13-content-flow"><AuroraBackground variant="ribbons" contained />
      <article className="source-article v13-flow-article"><AuroraBackground variant="contour" contained quiet />{p.lines.length?p.lines.map((line,i)=>{const short=line.length<70;return short&&i>0?<h2 key={i}>{line}</h2>:<p key={i}>{line}</p>}):<><h2>Source entry</h2><p>This indexed route did not expose additional body text beyond navigation content during the snapshot.</p></>}</article>
      <aside className="source-aside"><div><span>Source path</span><code>{p.path}</code></div><div><span>Source</span><a href={p.sourceUrl} target="_blank" rel="noreferrer">Open supplied development page ↗</a></div><div><span>Prototype</span><Link href="/source-map">Coverage & provenance →</Link></div></aside>
    </section>
  </>;
}
