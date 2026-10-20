import fs from 'node:fs';import path from 'node:path';
const base='https://bitmesra.ac.in';
const assets=[
['ashoke-sharon.jpg','/UploadedDocuments/adminrsp/ResearchProject/RSPa819b55a8bec4aaea669e5d346a185ed_Ashoke%20Sharon.jpg'],
['abhimanyu-dev.jpg','/UploadedDocuments/adminrsp/ResearchProject/RSP85ec0765134840bfbdb73a664bf9ef44_Abhimanyu-Dev.jpg'],
['anindita-bera.jpg','/UploadedDocuments/adminrsp/ResearchProject/RSPd7ce973b5be14f8ba478d1449572c65a_Anindita%20Bera.jpg'],
['gt-mohanraj.jpg','/UploadedDocuments/adminrsp/ResearchProject/RSP537cf181898c4c5da6914db80a4d31b3_G.T.-MOHANRAJ.jpg']];
fs.mkdirSync('public/media/research-grants-v24',{recursive:true});
for(const[name,url]of assets){const r=await fetch(base+url);if(!r.ok)throw Error(name+' '+r.status);const b=Buffer.from(await r.arrayBuffer());if(b.length<1000)throw Error('Empty '+name);fs.writeFileSync(path.join('public/media/research-grants-v24',name),b);console.log(name+' '+b.length);}
const r=await fetch(base+'/');const html=await r.text();fs.writeFileSync('qa-v24/official-home.html',html);console.log('HTML '+r.status+' '+html.length);