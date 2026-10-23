import fs from 'node:fs';
const url='https://cdn.jsdelivr.net/npm/simple-icons@11.15.0/icons/microsoft.svg';
const r=await fetch(url,{signal:AbortSignal.timeout(15000)});
if(r.ok){const raw=await r.text();if(!raw.includes('<svg'))throw Error('Not SVG');
fs.writeFileSync('public/media/recruiters-v44/microsoft.svg',raw.replace('<svg ','<svg fill="#737373" '));
const data=JSON.parse(fs.readFileSync('data/recruiter-logos-v44.json','utf8'));
data.unshift({name:'Microsoft',id:'microsoft',src:'/media/recruiters-v44/microsoft.svg',source:url,color:'737373'});
fs.writeFileSync('data/recruiter-logos-v44.json',JSON.stringify(data,null,2)+'\n');console.log('24 recruiter logos, including Microsoft');
}else console.log('23 verified downloaded logos; Microsoft source unavailable '+r.status);
