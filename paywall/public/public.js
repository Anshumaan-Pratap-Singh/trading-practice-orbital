(() => {
const $=id=>document.getElementById(id);
const status=message=>{if($('status'))$('status').textContent=message};
async function api(url,body){
 const res=await fetch(url,body===undefined?{credentials:'same-origin'}:{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 const data=await res.json();if(!res.ok)throw Error(data.error||'Request failed');return data;
}
function run(fn){return async e=>{e?.preventDefault();try{await fn(e)}catch(err){status(err.message||'Something went wrong')}}}
const cloud=window.tipCloud;
async function finish(){
 if(!cloud.user) return;
 if(cloud.needsVerify()){ $('verify').hidden=false;status('Check your email for the verification link.');return; }
 try{
   await api('/api/session',{token:await cloud.user.getIdToken(true)});
   location.assign('/pricing');
 }catch(err){status(err.message);}
}
if($('login-form')){
 let create=false;
 $('toggle').onclick=()=>{create=!create;$('name-field').hidden=!create;$('submit').textContent=create?'Create account':'Sign in';$('toggle').textContent=create?'Back to sign in':'Create account'};
 $('login-form').onsubmit=run(async e=>{
   const f=new FormData(e.currentTarget);
   status('Signing in…');
   if(create){await cloud.signUp(f.get('name'),f.get('email'),f.get('password'));}else{await cloud.signIn(f.get('email'),f.get('password'));}
   await finish();
 });
 $('google').onclick=run(async()=>{await cloud.google();await finish()});
 $('check').onclick=run(async()=>{if(await cloud.checkVerified())await finish();else status('Email not verified yet.')});
 $('resend').onclick=run(async()=>{await cloud.resendVerification();status('Verification email sent.')});
 $('reset').onclick=run(async()=>{const email=$('login-form').elements.email.value;if(!email)throw Error('Enter your email first');await cloud.resetPassword(email);status('If the account exists, a reset email has been sent.')});
 if(cloud)cloud.ready().then(async()=>{const state=await api('/api/account');if(state.signedIn){location.replace(state.paid?'/app/dashboard':'/pricing');return;}if(cloud.user)await finish()}).catch(e=>status(e.message));
}
if($('checkout')){
 $('checkout').onclick=run(async()=>{const r=await api('/api/checkout',{});location.assign(r.url)});
 api('/api/account').then(a=>{if(a.paid){status('Your membership is active.');$('checkout').textContent='Open dashboard';$('checkout').disabled=false;$('checkout').onclick=()=>location.assign('/app/dashboard')}else if(!a.signedIn){status('Sign in to continue.')}else if(!a.billing){status('Billing is not available yet.')}else{status('Continue to Stripe to choose and confirm your membership.');$('checkout').disabled=false}}).catch(e=>status(e.message));
}
if($('portal')){
 $('portal').onclick=run(async()=>{const r=await api('/api/portal',{});location.assign(r.url)});
 $('logout').onclick=run(async()=>{await api('/api/logout',{});if(cloud){await cloud.ready();await cloud.signOut()}location.assign('/login')});
 (async()=>{const id=new URLSearchParams(location.search).get('session_id');if(id){const r=await api('/api/confirm',{id});if(!r.paid)status('Payment is not active yet.');history.replaceState(null,'','/billing')}const a=await api('/api/account');status(a.signedIn?(a.paid?'Membership active.':'No active membership.')+' '+a.email:'Please sign in first.');$('portal').disabled=!(a.signedIn&&a.billing)})().catch(e=>status(e.message));
}
})();