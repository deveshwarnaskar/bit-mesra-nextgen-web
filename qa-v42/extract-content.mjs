import fs from 'node:fs';
const pages=JSON.parse(fs.readFileSync('data/source-pages.json','utf8'));
const pillars=[['vision','node-14','Our Vision'],['mission','node-36','Our Mission'],['history','node-35','Our History']].map(([key,slug,title])=>{
 const page=pages.find(p=>p.slug===slug);if(!page)throw Error('Missing '+slug);
 const marker=page.lines.lastIndexOf('Institutional Ethics Committee (IEC)');
 if(marker<0)throw Error('Source boundary missing');
 const tail=page.lines.slice(marker+1).filter(Boolean);
 console.log(key,JSON.stringify(tail));
 const subtitle=key==='history'?tail.shift():'';
 return {key,title,subtitle,copy:tail,href:'/content/'+slug};
});
if(pillars[0].copy.length!==1||pillars[1].copy.length!==5||pillars[2].copy.length!==1)throw Error('Unexpected content count');
fs.writeFileSync('data/new-welcome-v42.json',JSON.stringify(pillars,null,2)+'\n');
