import fs from 'node:fs';
import os from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const tool='.github/coverage';
const stage=fs.mkdtempSync(join(os.tmpdir(),'threefold-coverage-'));
const raw=join(stage,'raw');
fs.mkdirSync(raw);
const scope=join(tool,'scope.json');
const env={...process.env,KATA_COVERAGE_CONFIG:scope,KATA_COVERAGE_RUN:raw};
const run=(...args)=>{
  const result=spawnSync(process.execPath,args,{env,stdio:'inherit',timeout:30000});
  if(result.error) throw result.error;
  if(result.status!==0)throw Error('Coverage step failed: '+args.join(' '));
};
try{
 const shipped=fs.readdirSync('tests').filter(x=>x.endsWith('.test.js')).map(x=>join('tests',x));
 if(!shipped.length)throw Error('No gameplay tests');
 run('--import','./'+tool+'/loader.mjs','--test',...shipped);
 run('--import','./'+tool+'/loader.mjs',join(tool,'app-check.mjs'));
 for(const mode of ['absent','non-array'])run('--import','./'+tool+'/loader.mjs',join(tool,'app-check.mjs'),mode);
 run(join(tool,'server-check.mjs'));
 run(join(tool,'report.mjs'),raw,join(stage,'report.json'));
} finally {fs.rmSync(stage,{recursive:true,force:true});}
