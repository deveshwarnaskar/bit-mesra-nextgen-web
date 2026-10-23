import fs from 'node:fs';
const candidates=[["Microsoft","microsoft","737373"],["Google","google","4285F4"],["Amazon","amazon","FF9900"],["Oracle","oracle","F80000"],["SAP","sap","0FAAFF"],["Samsung","samsung","1428A0"],["Flipkart","flipkart","2874F0"],["Deloitte","deloitte","5D7E16"],["Goldman Sachs","goldmansachs","7399C6"],["Infosys","infosys","007CC3"],["Wipro","wipro","7F35B2"],["IBM","ibm","052FAD"],["Tata","tata","486AAE"],["Nestlé","nestle","685C53"],["Hyundai","hyundai","002C5F"],["Caterpillar","caterpillar","B38B00"],["John Deere","johndeere","367C2B"],["Siemens","siemens","009999"],["Suzuki","suzuki","E30613"],["HCL","hcl","0073BC"],["Accenture","accenture","A100FF"],["Capgemini","capgemini","0070AD"],["Salesforce","salesforce","00A1E0"],["Visa","visa","1A1F71"],["PayPal","paypal","003087"],["Adobe","adobe","FF0000"],["Atlassian","atlassian","0052CC"],["Walmart","walmart","0071CE"]];
fs.mkdirSync('public/media/recruiters-v44',{recursive:true});fs.mkdirSync('qa-v44',{recursive:true});
const results=[];
for(let n=0;n<candidates.length;n+=7){await Promise.allSettled(candidates.slice(n,n+7).map(async([name,id,color])=>{
 const source='https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/'+id+'.svg';
 try{const r=await fetch(source,{signal:AbortSignal.timeout(18000)});if(!r.ok){results.push({name,id,error:r.status});return;}
 const raw=await r.text();if(!raw.includes('<svg')||!raw.includes('<path'))throw Error('Not SVG');
 const svg=raw.replace('<svg ','<svg fill="#'+color+'" ');
 fs.writeFileSync('public/media/recruiters-v44/'+id+'.svg',svg);
 results.push({name,id,src:'/media/recruiters-v44/'+id+'.svg',source,color});
 }catch(e){results.push({name,id,error:String(e)});}
}));}
results.sort((a,b)=>candidates.findIndex(c=>c[1]===a.id)-candidates.findIndex(c=>c[1]===b.id));
fs.writeFileSync('qa-v44/logo-sources.json',JSON.stringify(results,null,2));
const logos=results.filter(r=>!r.error).slice(0,24);if(logos.length<20)throw Error('Only '+logos.length+' logos');
fs.writeFileSync('data/recruiter-logos-v44.json',JSON.stringify(logos,null,2)+'\n');
console.log(JSON.stringify({logos:logos.map(l=>l.name),failures:results.filter(r=>r.error)}));
