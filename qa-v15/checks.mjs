import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const results={};
for(const [name,args] of [
 ['lint',['node_modules/eslint/bin/eslint.js','.']],
 ['typecheck',['node_modules/typescript/bin/tsc','--noEmit']],
 ['build',['node_modules/next/dist/bin/next','build']],
]){
 const fd=fs.openSync(`qa-v15/${name}-final.log`,'w');
 const r=spawnSync(process.execPath,args,{windowsHide:true,stdio:['ignore',fd,fd]});
 fs.closeSync(fd);results[name]={exitCode:r.status,error:r.error?.message};
 fs.writeFileSync('qa-v15/checks.json',JSON.stringify(results,null,2));
}
process.exitCode=Object.values(results).some(r=>r.exitCode!==0)?1:0;
