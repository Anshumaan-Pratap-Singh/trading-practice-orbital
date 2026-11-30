import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as sleep} from 'node:timers/promises';
const origin='http://127.0.0.1:19876';
const child=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:'19876',APP_ORIGIN:origin,NODE_ENV:'test',STRIPE_SECRET_KEY:'',STRIPE_PRICE_ID:'',ADMIN_UIDS:''},stdio:'inherit'});
try{
  let up=false;
  for(let i=0;i<80;i++){
    if(child.exitCode!==null)throw Error('Server exited');
    try{if((await fetch(origin+'/')).ok){up=true;break}}catch{}
    await sleep(250);
  }
  assert.ok(up,'Server started');
  for(const url of ['/','/login','/pricing','/billing','/public.css','/public.js','/cloud.js']){
    assert.equal((await fetch(origin+url)).status,200,url);
  }
  for(const page of ['dashboard','trading','coding','lessons','trainers','games','firms','glossary']){
    const response=await fetch(origin+'/app/'+page,{redirect:'manual'});
    assert.equal(response.status,302,page);assert.equal(response.headers.get('location'),'/login');
  }
  for(const url of ['/app/data/trading.json','/app/data/coding.json','/app/app-orbital-v21.js','/app/route-bridge.js','/app/pyodide/pyodide.js']){
    const r=await fetch(origin+url,{redirect:'manual'});
    assert.equal(r.status,401,url);assert.match(r.headers.get('cache-control'),/no-store/);
  }
  for(const url of ['/data/trading.json','/data/coding.json','/app-orbital-v21.js','/index.html','/sw.js','/src/base-app.js','/paywall/server.mjs']){
    assert.equal((await fetch(origin+url)).status,404,url);
  }
  const state=await (await fetch(origin+'/api/account')).json();
  assert.deepEqual(state,{signedIn:false,paid:false,billing:false});
  const post=(url,source,body={})=>fetch(origin+url,{method:'POST',headers:{Origin:source,'Content-Type':'application/json'},body:JSON.stringify(body)});
  for(const url of ['/api/session','/api/logout','/api/checkout','/api/portal','/api/confirm']){
    assert.equal((await post(url,'https://untrusted.example')).status,403,url);
  }
  for(const url of ['/api/checkout','/api/portal','/api/confirm']){
    assert.equal((await post(url,origin)).status,401,url);
  }
  assert.equal((await post('/api/session',origin)).status,400);
  assert.equal((await post('/api/session',origin,{token:'not-a-token'})).status,401);
  assert.equal((await post('/api/logout',origin)).status,200);
  console.log('Public pages, direct asset denial, authentication and CSRF checks passed.');
}finally{
  if(child.exitCode===null){child.kill();await once(child,'exit')}
}
