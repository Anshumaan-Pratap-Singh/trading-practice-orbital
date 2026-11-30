import express from "express";
import {initializeApp,applicationDefault} from "firebase-admin/app";
import {getAuth} from "firebase-admin/auth";
import Stripe from "stripe";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {tabs,isTab,qualifyingSubscription,sameOrigin,safeStripeUid,publicPrice} from "./policy.mjs";

const root=fileURLToPath(new URL("../",import.meta.url));
const origin=new URL(process.env.APP_ORIGIN||"http://localhost:3000");
if(origin.pathname!=="/"||origin.search||origin.hash||origin.username||origin.password||
 (origin.protocol!=="https:" && !(origin.protocol==="http:" && ["localhost","127.0.0.1"].includes(origin.hostname)))) throw new Error("Set APP_ORIGIN to the canonical HTTPS origin (or localhost for testing).");
const production=origin.protocol==="https:";
const app=express();
const auth=getAuth(initializeApp({credential:applicationDefault(),projectId:process.env.FIREBASE_PROJECT_ID||"trading-practice-aps"}));
const stripe=process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY,{maxNetworkRetries:1,timeout:10000}) : null;
const priceId=process.env.STRIPE_PRICE_ID;
const cookieName=production?"__Host-orbital_session":"orbital_session";
const maxAge=5*24*60*60*1000;
const cookieOptions={httpOnly:true,secure:production,sameSite:"lax",path:"/"};
const cache=new Map();
app.disable("x-powered-by");app.disable("etag");
app.use((req,res,next)=>{
 res.set({"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin","X-Frame-Options":"DENY","X-Robots-Tag":"noindex"});
 next();
});
app.use(express.json({limit:"16kb"}));app.use(express.urlencoded({extended:false,limit:"8kb"}));

function cookie(req) {
 const values=(req.headers.cookie||"").split(";").map(s=>s.trim()).filter(s=>s.startsWith(cookieName+"="));
 if(values.length!==1)return null;
 try{return decodeURIComponent(values[0].slice(cookieName.length+1))}catch{return null}
}
async function identity(req) {
 const token=cookie(req);if(!token)return null;
 try {
   const decoded=await auth.verifySessionCookie(token,true);
   return decoded.email_verified===true?decoded:null;
 }catch{return null}
}
async function membership(uid,fresh=false) {
 if(!safeStripeUid(uid))return {allowed:false};
 if(!fresh){const hit=cache.get(uid);if(hit&&hit.until>Date.now())return hit.promise}
 const promise=(async()=>{
   // Test/owner access is a current server-managed custom claim, not a browser flag.
   const user=await auth.getUser(uid);
   if(user.disabled||!user.emailVerified)return {allowed:false};
   if(user.customClaims?.orbitalPremium===true)return {allowed:true,manual:true};
   if(!stripe||!priceId)return {allowed:false};
   // Server-created subscription metadata binds payment to the Firebase UID.
   // Checkout cannot grant access; the active subscription must exist in Stripe.
   const query="status:'active' AND metadata['firebase_uid']:'"+uid+"'";
   for await (const sub of stripe.subscriptions.search({query,limit:100})){
     if(qualifyingSubscription(sub,uid,priceId))return {allowed:true,customer:typeof sub.customer==="string"?sub.customer:sub.customer.id};
   }
   return {allowed:false};
 })();
 if(cache.size>=1000)cache.delete(cache.keys().next().value);
 cache.set(uid,{until:Date.now()+15000,promise});
 try{return await promise}catch(error){cache.delete(uid);throw error}
}
function pageRequest(req){return req.method==="GET"&&(/^\/app\/?$/.test(req.originalUrl.split("?")[0])||/^\/app\/[^/]+\/?$/.test(req.originalUrl.split("?")[0])&&isTab(req.originalUrl.split("?")[0].split("/")[2]));}
async function requireMember(req,res,next){
 const user=await identity(req);
 if(!user)return pageRequest(req)?res.redirect("/login"):res.status(401).send("Sign in required.");
 try{
   const m=await membership(user.uid);
   if(!m.allowed)return pageRequest(req)?res.redirect("/pricing"):res.status(403).send("Membership required.");
   req.member=user;next();
 }catch(error){console.error("Entitlement unavailable",error.code||error.name);res.status(503).send("Membership verification temporarily unavailable.")}
}
function csrf(req,res,next){
 if(!sameOrigin(req.get("origin"),origin.origin))return res.status(403).send("Invalid request origin.");
 next();
}
const escape=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const siteCss=`
:root{font-family:Inter,system-ui,sans-serif;color:#25243a;background:#f6f7fb;--accent:#7057c7}
*{box-sizing:border-box}body{margin:0}a{color:inherit}header.site{max-width:1150px;margin:auto;padding:22px 24px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.branding{font-weight:750;text-decoration:none;display:flex;gap:10px;align-items:center}.mark{display:inline-block;width:26px;height:27px;background:linear-gradient(var(--accent),var(--accent)) 0 100%/5px 12px no-repeat,linear-gradient(var(--accent),var(--accent)) 10px 100%/5px 20px no-repeat,linear-gradient(var(--accent),var(--accent)) 20px 100%/5px 27px no-repeat}
nav.site-nav{display:flex;gap:18px;align-items:center;flex-wrap:wrap;font-size:14px}nav.site-nav a{text-decoration:none}
main.site-main{max-width:1080px;margin:30px auto;padding:0 24px 42px}.hero-public{padding:clamp(26px,6vw,72px);border:1px solid #dcd8ed;border-radius:30px;background:radial-gradient(ellipse at 95% 20%,#e9e2fb,transparent 60%),#fff}
.eyebrow{color:var(--accent);letter-spacing:.13em;font-size:11px;font-weight:700;text-transform:uppercase}h1{font-size:clamp(32px,5vw,58px);line-height:1.08;letter-spacing:-.045em;margin:14px 0}h2{font-size:22px;letter-spacing:-.025em}p{line-height:1.6;color:#5e6278;max-width:65ch}
.actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:24px;align-items:center}.button,button.action{display:inline-flex;align-items:center;justify-content:center;border:1px solid #d8d2e7;border-radius:999px;padding:11px 20px;font:600 14px Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer;background:white;color:#25243a}.primary{background:var(--accent)!important;color:white!important;border-color:var(--accent)!important}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(205px,1fr));gap:12px;margin-top:20px}.tile{padding:20px;border:1px solid #dcdde7;border-radius:18px;background:#fff}.tile h2{font-size:17px;margin:0 0 8px}.tile p{font-size:14px;margin:0}.price{font-size:clamp(28px,4vw,44px);font-weight:700;letter-spacing:-.04em}
footer{max-width:1080px;margin:auto;padding:0 24px 22px;font-size:12px;color:#686b81}.account-details{margin-top:20px}form{margin:0}#member-status{margin:20px 0}
`;
function shell(title,body,extra="",mode=""){
 return '<!doctype html><html lang="en"'+(mode?' data-members="'+mode+'"':'')+'><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+' | OrbiTrading</title><link rel="icon" href="/icons/icon-192.png"><link rel="stylesheet" href="/public/site.css">'+extra+'</head><body>'+body+'</body></html>';
}
function wrap(body){return '<header class="site"><a href="/" class="branding"><span class="mark" aria-hidden="true"></span> OrbiTrading</a><nav class="site-nav"><a href="/features">Features</a><a href="/pricing">Membership</a><a href="/account">Account</a><a class="button" href="/login">Sign in</a></nav></header><main class="site-main">'+body+'</main><footer>OrbiTrading · Trading interview preparation</footer>';}
const descriptions={dashboard:"Track progress, mistakes and study streaks.",trading:"Practise trading interview questions by topic.",coding:"Work through programming questions.",lessons:"Study the techniques behind the questions.",trainers:"Build speed, accuracy and quantitative intuition.",games:"Practise market-making and trading decisions.",firms:"Prepare for firm-specific interview formats.",glossary:"Review useful trading terminology."};
const tiles=Object.entries(tabs).map(([id,label])=>'<article class="tile"><h2>'+escape(label)+'</h2><p>'+escape(descriptions[id])+'</p></article>').join("");
app.get("/",(req,res)=>res.send(shell("Home",wrap('<section class="hero-public"><div class="eyebrow">OrbiTrading / Quant preparation</div><h1>Practise for your next trading interview.</h1><p>Questions, coding, lessons, trainers, market games and progress tracking in one workspace.</p><div class="actions"><a class="button primary" href="/pricing">Explore membership</a><a class="button" href="/app/dashboard">Open dashboard</a></div></section><section class="tiles">'+tiles+'</section>'))));
app.get("/features",(req,res)=>res.send(shell("Features",wrap('<h1>Inside OrbiTrading</h1><p>A connected workspace for trading interview preparation.</p><section class="tiles">'+tiles+'</section><div class="actions"><a class="button primary" href="/pricing">View membership</a></div>'))));
app.get("/public/site.css",(req,res)=>res.type("css").send(siteCss));
app.get("/public/browser.js",(req,res)=>res.sendFile(path.join(root,"members/browser.js")));
for(const name of ["cloud.js","auth.js","auth.css"])app.get("/public/"+name,(req,res)=>res.sendFile(path.join(root,name)));
app.get("/icons/icon-192.png",(req,res)=>res.sendFile(path.join(root,"icons/icon-192.png")));
app.get("/login",(req,res)=>res.send(shell("Sign in",'<div id="root">'+wrap('<section class="hero-public"><h1>Member sign-in</h1><p id="member-status" role="status">Waiting for verified sign-in…</p><button id="member-retry" class="action" hidden>Retry</button></section>')+'</div><script src="/public/cloud.js"></script><script src="/public/auth.js"></script><script src="/public/browser.js"></script>','<link rel="stylesheet" href="/public/auth.css">',"login")));
app.post("/api/session",csrf,async(req,res)=>{
 const token=req.body?.idToken;
 if(typeof token!=="string"||token.length>10000)return res.sendStatus(400);
 try{
   const decoded=await auth.verifyIdToken(token,true);
   if(decoded.email_verified!==true)return res.sendStatus(403);
   const session=await auth.createSessionCookie(token,{expiresIn:maxAge});
   res.cookie(cookieName,session,{...cookieOptions,maxAge});res.sendStatus(204);
 }catch{return res.sendStatus(401)}
});
app.post("/api/logout",csrf,(req,res)=>{res.clearCookie(cookieName,cookieOptions);res.sendStatus(204)});
app.post("/logout",csrf,(req,res)=>{
 res.clearCookie(cookieName,cookieOptions);
 res.send(shell("Signing out",wrap('<p id="signout-status">Signing out…</p><a href="/">Return home</a>')+'<script src="/public/cloud.js"></script><script src="/public/logout.js"></script>'));
});
app.get("/public/logout.js",(req,res)=>res.type("js").send("window.tipCloud?.ready().then(()=>window.tipCloud.signOut()).then(()=>location.replace('/')).catch(()=>{document.getElementById('signout-status').textContent='Server session ended. Local sign-out could not be completed.'});"));
app.get("/pricing",async(req,res)=>{
 const user=await identity(req);
 let label=null,member=null;
 try{if(stripe&&priceId)label=publicPrice(await stripe.prices.retrieve(priceId));if(user)member=await membership(user.uid,true)}catch(error){console.error("Pricing unavailable",error.code||error.name)}
 const action=member?.allowed?'<a class="button primary" href="/app/dashboard">Open workspace</a>':
 !label?'<p>Online subscriptions are not available yet.</p>':
 user?'<form method="post" action="/checkout"><button class="action primary">Continue to secure checkout</button></form>':'<a class="button primary" href="/login">Sign in to subscribe</a>';
 res.send(shell("Membership",wrap('<section class="hero-public"><div class="eyebrow">Full membership</div><h1>Unlock the workspace.</h1>'+(label?'<div class="price">'+escape(label)+'</div>':'<p>Pricing has not been configured.</p>')+'<p>Access all eight practice sections with a verified account and active membership. Recurring payments are handled by Stripe.</p><div class="actions">'+action+'</div></section>')));
});
app.get("/account",async(req,res)=>{
 const user=await identity(req);if(!user)return res.redirect("/login");
 let member;try{member=await membership(user.uid,true)}catch{return res.status(503).send("Could not verify membership.")}
 const actions=member.allowed?'<a class="button primary" href="/app/dashboard">Open workspace</a>':'<a class="button primary" href="/pricing">View membership</a>';
 const billing=member.customer?'<form method="post" action="/billing"><button class="action">Manage subscription</button></form>':'';
 res.send(shell("Account",wrap('<section class="hero-public"><div class="eyebrow">Your account</div><h1>'+escape(user.name||"Member")+'</h1><p>'+escape(user.email||"")+'</p><p>Membership: <strong>'+(member.allowed?"Active":"Not active")+'</strong></p><div class="actions">'+actions+billing+'<form action="/logout" method="post"><button class="action">Sign out</button></form></div></section>')));
});
app.post("/checkout",csrf,async(req,res)=>{
 const user=await identity(req);if(!user)return res.redirect(303,"/login");
 if(!stripe||!priceId)return res.status(503).send("Checkout is not configured.");
 try{
   if((await membership(user.uid,true)).allowed)return res.redirect(303,"/app/dashboard");
   if(!safeStripeUid(user.uid)||!publicPrice(await stripe.prices.retrieve(priceId)))return res.status(400).send("Subscription unavailable.");
   const session=await stripe.checkout.sessions.create({
    mode:"subscription",line_items:[{price:priceId,quantity:1}],
    customer_email:user.email,client_reference_id:user.uid,
    subscription_data:{metadata:{firebase_uid:user.uid}},
    success_url:origin.origin+"/payment/complete",cancel_url:origin.origin+"/pricing"
   });
   if(!session.url)return res.status(503).send("Checkout unavailable.");
   res.redirect(303,session.url);
 }catch(error){console.error("Checkout failed",error.code||error.name);res.status(503).send("Checkout temporarily unavailable.")}
});
app.get("/payment/complete",async(req,res)=>{
 const user=await identity(req);if(!user)return res.redirect("/login");
 cache.delete(user.uid);
 try{if((await membership(user.uid,true)).allowed)return res.redirect("/app/dashboard")}catch{}
 res.send(shell("Payment confirmation",wrap('<h1>Checking membership</h1><p>Payment confirmation can take a short while. Access opens only once Stripe confirms your active subscription.</p><div class="actions"><a class="button primary" href="/payment/complete">Check again</a><a class="button" href="/account">Account</a></div>')));
});
app.post("/billing",csrf,async(req,res)=>{
 const user=await identity(req);if(!user)return res.redirect(303,"/login");
 try{
   const m=await membership(user.uid,true);if(!stripe||!m.customer)return res.status(403).send("No active Stripe membership.");
   const portal=await stripe.billingPortal.sessions.create({customer:m.customer,return_url:origin.origin+"/account"});
   res.redirect(303,portal.url);
 }catch{return res.status(503).send("Billing portal unavailable.")}
});
app.get("/api/access",async(req,res)=>{
 const user=await identity(req);if(!user)return res.sendStatus(401);
 try{return res.sendStatus((await membership(user.uid)).allowed?204:403)}catch{return res.sendStatus(503)}
});

// The existing public repository is NOT served as a static root.
// Every practice page, question file, lesson bundle and runtime passes authorization.
app.use("/app",requireMember);
app.get("/app",(req,res)=>res.redirect("/app/dashboard"));
const original=await readFile(path.join(root,"index.html"),"utf8");
const appHtml=original
 .replace('<html lang="en">','<html lang="en" data-members="app">')
 .replace("<head>",'<head><base href="/app/">')
 .replace(/<script>\s*\/\* offline Home Screen app:[\s\S]*?<\/script>/,"")
 .replace('<script src="app-orbital-v21.js"></script>','<script src="/public/browser.js"></script><script src="app-orbital-v21.js"></script>');
if(appHtml===original||appHtml.includes("navigator.serviceWorker.register")||!appHtml.includes('data-members="app"'))throw new Error("Protected shell transform failed; inspect index.html.");
app.get("/app/:tab",(req,res,next)=>{
 if(!isTab(req.params.tab))return next();
 res.type("html").send(appHtml.replace("<title>OrbiTrading</title>","<title>"+escape(tabs[req.params.tab])+" | OrbiTrading</title>"));
});
const assets=["branding.css","anim.css","anim.js","app.css","app-orbital-v21.js","auth.css","auth.js","cards.css","cloud.js","dice3d.js","frac.js","lesson.css","manifest.webmanifest","motion.css","motion-orbital-v21.js","orbital-v21.css","orbital-v21.js","tip.css","ui.css"];
for(const asset of assets)app.get("/app/"+asset,(req,res)=>res.sendFile(path.join(root,asset)));
for(const dir of ["data","cards","logos","icons","clang","pyodide"]){
 app.use("/app/"+dir,express.static(path.join(root,dir),{index:false,redirect:false,dotfiles:"deny",etag:false,lastModified:false,cacheControl:false,fallthrough:true}));
}
app.use((req,res)=>res.status(404).send("Not found."));
app.use((error,req,res,next)=>{console.error("Request failed",error.code||error.name);if(res.headersSent)return next(error);res.status(500).send("Request failed.");});
app.listen(Number(process.env.PORT||3000),"0.0.0.0",()=>console.log("OrbiTrading member server listening"));
