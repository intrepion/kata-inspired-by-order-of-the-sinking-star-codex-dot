import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {fork} from 'node:child_process';
import {once} from 'node:events';
const cp=fork('server.mjs',[],{execArgv:['--require','./.github/coverage/listen-test.cjs','--import','./.github/coverage/loader.mjs'],stdio:['ignore','ignore','inherit','ipc']});
try {
  const [port]=await once(cp,'message',{signal:AbortSignal.timeout(4000)});
  for(const [route,file] of [['/','index.html'],['/style.css','style.css'],['/src/app.js','src/app.js'],['/LICENSE','LICENSE'],['/missing.txt',null]]){
    const res=await fetch('http://127.0.0.1:'+port+route,{signal:AbortSignal.timeout(2000)});
    assert.equal(res.status,file?200:404);
    const body=Buffer.from(await res.arrayBuffer()); if(file)assert.deepEqual(body,readFileSync(file));
    if(route==='/LICENSE')assert.equal(res.headers.get('content-type'),'text/plain');
    console.log(route,res.status);
  }
} finally {
  if(cp.exitCode===null && cp.signalCode===null){ const stopped=once(cp,'exit');cp.kill();await stopped; }
}
