import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {once} from "node:events";
const port=Number(process.env.SMOKE_PORT||18763),base="http://127.0.0.1:"+port;
const child=spawn(process.execPath,["members/server.mjs"],{env:{...process.env,APP_ORIGIN:base,PORT:String(port),STRIPE_SECRET_KEY:"",STRIPE_PRICE_ID:""},stdio:["ignore","pipe","pipe"]});
let logs="";child.stdout.on("data",d=>logs+=d);child.stderr.on("data",d=>logs+=d);
try{
 let ready=false;
 for(let i=0;i<100;i++){
  if(child.exitCode!==null)throw new Error("Server exited: "+logs);
  try{if((await fetch(base)).ok){ready=true;break}}catch{}
  await new Promise(r=>setTimeout(r,100));
 }
 assert.equal(ready,true,"server starts: "+logs);
 const request=(p,init={})=>fetch(base+p,{redirect:"manual",...init});
 for(const p of ["/","/features","/pricing","/login"]){
  const r=await request(p);assert.equal(r.status,200,p);assert.match(r.headers.get("cache-control"),/no-store/);
 }
 for(const p of ["/app","/app/dashboard","/app/trading","/app/coding","/app/lessons","/app/trainers","/app/games","/app/firms","/app/glossary"]){
  const r=await request(p);assert.equal(r.status,302,p);assert.equal(r.headers.get("location"),"/login");
 }
 for(const p of ["/app/data/trading.json","/app/data/coding.json","/app/app-orbital-v21.js","/app/pyodide/pyodide.js","/app/clang/worker.js","/api/access"]){
  const r=await request(p);assert.equal(r.status,401,p);assert.match(r.headers.get("cache-control"),/no-store/);
 }
 for(const p of ["/data/trading.json","/app-orbital-v21.js","/src/learn_data.js.txt","/sw.js","/members/server.mjs","/package.json"]){
  assert.equal((await request(p)).status,404,p);
 }
 assert.equal((await request("/api/session",{method:"POST",headers:{origin:"https://other.example","content-type":"application/json"},body:"{}"})).status,403);
 assert.equal((await request("/api/session",{method:"POST",headers:{origin:base,"content-type":"application/json"},body:"{}"})).status,400);
 assert.equal((await request("/api/logout",{method:"POST",headers:{origin:base}})).status,204);
 console.log("Anonymous route and asset isolation smoke tests passed.");
}finally{
 child.kill();if(child.exitCode===null)await once(child,"exit");
}
