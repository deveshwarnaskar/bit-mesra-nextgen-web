import archive from "@/data/archive-search.json";
import { NextRequest, NextResponse } from "next/server";

const TYPE_LABELS: Record<string,string> = {
  "generic-page":"Page", notice:"Notice", publication:"Publication", person:"Person",
  event:"Event", document:"Document", department:"Department", achievement:"Achievement",
  program:"Programme", news:"News"
};

export async function GET(request:NextRequest){
  const q=(request.nextUrl.searchParams.get("q")||"").trim().toLowerCase();
  if(q.length<2) return NextResponse.json({count:0,results:[]});
  const terms=q.split(/\s+/).filter(Boolean).slice(0,8);
  const scored=[] as {score:number; item:(typeof archive)[number]}[];
  for(const item of archive){
    const title=item.title.toLowerCase();
    const text=item.searchText.toLowerCase();
    if(!terms.every(t=>title.includes(t)||text.includes(t))) continue;
    let score=0;
    if(title===q) score+=100;
    if(title.startsWith(q)) score+=60;
    if(title.includes(q)) score+=35;
    for(const t of terms){ if(title.includes(t)) score+=10; if(text.includes(t)) score+=1; }
    scored.push({score,item});
  }
  scored.sort((a,b)=>b.score-a.score||a.item.title.localeCompare(b.item.title));
  const results=scored.slice(0,24).map(({item})=>({
    id:item.id,
    type:TYPE_LABELS[item.entityType]||item.entityType,
    title:item.title,
    sourceUrl:item.sourceUrl,
    sourcePath:item.sourcePath,
    excerpt:item.searchText.replace(item.title,"").trim().slice(0,240)
  }));
  return NextResponse.json({count:scored.length,results});
}
