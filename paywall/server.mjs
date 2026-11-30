import express from 'express';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {initializeApp, applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import Stripe from 'stripe';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 8080);
const origin = new URL(process.env.APP_ORIGIN || 'http://localhost:8080').origin;
const production = process.env.NODE_ENV === 'production';
if (production && !origin.startsWith('https://')) throw new Error('Production requires an HTTPS APP_ORIGIN');
const priceId = process.env.STRIPE_PRICE_ID;
const stripe = process.env.STRIPE_SECRET_KEY && priceId ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
const adminUIDs = new Set((process.env.ADMIN_UIDS || '').split(',').map(s=>s.trim()).filter(Boolean));
initializeApp({credential: applicationDefault(),projectId:'trading-practice-aps'});
const auth = getAuth();
const app = express();
app.disable('x-powered-by');
app.use(express.json({limit:'16kb'}));
app.use((req,res,next)=>{
  res.set({'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY'});
  next();
});
const cookieName = production ? '__Host-orbital_session' : 'orbital_session';
const cookieOptions = {httpOnly:true,secure:production,sameSite:'lax',path:'/'};
const lifetime = 5*24*60*60*1000;
const routes = new Set(['dashboard','trading','coding','lessons','trainers','games','firms','glossary']);
const wrap = fn => (req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
function sameOrigin(req,res,next){
  if(req.get('origin')!==origin) return res.status(403).json({error:'Invalid request origin'});
  next();
}
async function session(req,res,next){
  const raw=(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookieName+'='));
  if(raw) try{
    const claims=await auth.verifySessionCookie(decodeURIComponent(raw.slice(cookieName.length+1)),true);
    if(claims.email_verified) req.identity=claims;
  }catch{}
  next();
}
function account(req,res,next){
  if(!req.identity) return res.status(401).json({error:'Sign in with a verified email first'});
  next();
}
const uidKey = uid=>Buffer.from(uid).toString('base64url');
async function customers(uid){
  const found=[];
  for await(const c of stripe.customers.search({query:"metadata['orbital_uid']:'"+uidKey(uid)+"'",limit:100})){
    if(!c.deleted && c.metadata?.orbital_uid===uidKey(uid)) found.push(c);
  }
  return found;
}
async function subscriptionActive(customer){
  for await(const s of stripe.subscriptions.list({customer:customer.id,status:'all',limit:100})){
    if(!['active','trialing'].includes(s.status)) continue;
    if(s.items.data.some(i=>i.price.id===priceId)) return true;
  }
  return false;
}
const entitlementCache = new Map();
async function entitled(uid){
  if(adminUIDs.has(uid)) return true;
  if(!stripe) return false;
  const old=entitlementCache.get(uid);
  if(old && old.until>Date.now()) return old.value;
  const value=(async()=>{
    for(const c of await customers(uid)) if(await subscriptionActive(c)) return true;
    return false;
  })();
  if(entitlementCache.size>1000) entitlementCache.clear();
  entitlementCache.set(uid,{until:Date.now()+15000,value});
  try{return await value}catch(e){entitlementCache.delete(uid);throw e}
}
app.use(wrap(session));
app.get('/api/account',wrap(async(req,res)=>{
  if(!req.identity) return res.json({signedIn:false,paid:false,billing:!!stripe});
  res.json({signedIn:true,paid:await entitled(req.identity.uid),billing:!!stripe,email:req.identity.email||''});
}));
app.post('/api/session',sameOrigin,wrap(async(req,res)=>{
  const token=req.body?.token;
  if(typeof token!=='string') return res.status(400).json({error:'Missing sign-in token'});
  let claims;
  try{claims=await auth.verifyIdToken(token,true)}catch{return res.status(401).json({error:'Invalid sign-in token'})}
  if(!claims.email_verified) return res.status(403).json({error:'Verify your email before continuing'});
  if(Date.now()/1000-claims.auth_time>300) return res.status(401).json({error:'Please sign in again'});
  const value=await auth.createSessionCookie(token,{expiresIn:lifetime});
  res.cookie(cookieName,value,{...cookieOptions,maxAge:lifetime});
  res.json({ok:true});
}));
app.post('/api/logout',sameOrigin,(req,res)=>{
  res.clearCookie(cookieName,cookieOptions);
  res.json({ok:true});
});
app.post('/api/checkout',sameOrigin,account,wrap(async(req,res)=>{
  if(!stripe) return res.status(503).json({error:'Billing is not configured'});
  if(await entitled(req.identity.uid)) return res.json({url:origin+'/app/dashboard'});
  const uid=req.identity.uid;
  const existing=await customers(uid);
  const customer=existing[0]||await stripe.customers.create({email:req.identity.email,metadata:{orbital_uid:uidKey(uid)}},{idempotencyKey:'orbital-customer-'+uidKey(uid)});
  const checkout=await stripe.checkout.sessions.create({
    mode:'subscription',customer:customer.id,client_reference_id:uid,
    line_items:[{price:priceId,quantity:1}],
    success_url:origin+'/billing?session_id={CHECKOUT_SESSION_ID}',
    cancel_url:origin+'/pricing',
    subscription_data:{metadata:{orbital_uid:uidKey(uid)}}
  },{idempotencyKey:'orbital-checkout-'+uidKey(uid)+'-'+Math.floor(Date.now()/60000)});
  res.json({url:checkout.url});
}));
app.post('/api/portal',sameOrigin,account,wrap(async(req,res)=>{
  if(!stripe) return res.status(503).json({error:'Billing is not configured'});
  const list=await customers(req.identity.uid);
  let customer=list[0];
  for(const c of list) if(await subscriptionActive(c)){customer=c;break}
  if(!customer) return res.status(404).json({error:'No billing account found'});
  const portal=await stripe.billingPortal.sessions.create({customer:customer.id,return_url:origin+'/billing'});
  res.json({url:portal.url});
}));
app.post('/api/confirm',sameOrigin,account,wrap(async(req,res)=>{
  if(!stripe) return res.status(503).json({error:'Billing is not configured'});
  if(typeof req.body?.id!=='string'||!/^cs_[a-zA-Z0-9_]+$/.test(req.body.id)) return res.status(400).json({error:'Invalid checkout session'});
  const s=await stripe.checkout.sessions.retrieve(req.body.id);
  if(s.client_reference_id!==req.identity.uid || s.status!=='complete'||!s.customer) return res.status(403).json({error:'Checkout not complete for this account'});
  const customer=await stripe.customers.retrieve(s.customer);
  if(customer.deleted||customer.metadata?.orbital_uid!==uidKey(req.identity.uid)) return res.status(403).json({error:'Invalid billing account'});
  const paid=await subscriptionActive(customer);
  entitlementCache.delete(req.identity.uid);
  if(paid) entitlementCache.set(req.identity.uid,{until:Date.now()+15000,value:Promise.resolve(true)});
  res.json({paid});
}));
const publicRoot=path.join(root,'paywall','public');
for(const [route,file] of [['/','home.html'],['/login','login.html'],['/pricing','pricing.html'],['/billing','billing.html']]){
  app.get(route,(req,res)=>res.sendFile(path.join(publicRoot,file)));
}
app.get('/public.css',(req,res)=>res.sendFile(path.join(publicRoot,'public.css')));
app.get('/public.js',(req,res)=>res.sendFile(path.join(publicRoot,'public.js')));
app.get('/cloud.js',(req,res)=>res.sendFile(path.join(root,'cloud.js')));
app.get('/icons/icon-192.png',(req,res)=>res.sendFile(path.join(root,'icons','icon-192.png')));
// Never register express.static(root) or expose source archives, service workers,
// old application bundles, or question banks outside this protected mount.
app.use('/app',wrap(async(req,res,next)=>{
  const page=req.path==='/'||routes.has(req.path.slice(1).replace(/\/$/,''));
  if(!req.identity) return page?res.redirect('/login'):res.sendStatus(401);
  if(!await entitled(req.identity.uid)) return page?res.redirect('/pricing'):res.sendStatus(403);
  next();
}));
const shell=await readFile(path.join(root,'index.html'),'utf8');
const html=shell.replace('<head>','<head><base href="/app/">')
 .replace(/<script>\s*\/\* offline Home Screen app:[\s\S]*?<\/script>/,'')
 .replace('<script src="app-orbital-v21.js"></script>','<script src="route-bridge.js"></script><script src="app-orbital-v21.js"></script>');
if(!html.includes('route-bridge.js')||html.includes("serviceWorker.register('sw.js'")) throw new Error('Legacy shell patch failed');
app.get('/app',(req,res)=>res.redirect('/app/dashboard'));
app.get('/app/:page',(req,res,next)=>{
  if(!routes.has(req.params.page)) return next();
  res.type('html').send(html);
});
app.get('/app/route-bridge.js',(req,res)=>res.sendFile(path.join(root,'paywall','route-bridge.js')));
const assets=new Set(['branding.css','anim.css','anim.js','app.css','app-orbital-v21.js','auth.css','auth.js','cards.css','cloud.js','dice3d.js','frac.js','lesson.css','manifest.webmanifest','motion.css','motion-orbital-v21.js','orbital-v21.css','orbital-v21.js','tip.css','ui.css']);
app.use('/app',(req,res,next)=>{
  const p=req.path.slice(1);
  if(!assets.has(p)&&!(/^(data\/(?:trading|coding)\.json|(?:cards|icons|logos|clang|pyodide)\/[a-zA-Z0-9_./-]+)$/.test(p)&&!p.split('/').some(s=>s.startsWith('.')))) return res.sendStatus(404);
  next();
},express.static(root,{index:false,redirect:false,dotfiles:'deny',fallthrough:false,setHeaders:res=>res.setHeader('Cache-Control','private, no-store')}));
app.use((req,res)=>res.sendStatus(404));
app.use((err,req,res,next)=>{
  if(res.headersSent) return next(err);
  console.error(err.code||err.name||'Request failed');
  res.status(err.status||503).json({error:'Unable to complete request. Please try again.'});
});
app.listen(port,()=>console.log('OrbiTrading server listening on '+port));
