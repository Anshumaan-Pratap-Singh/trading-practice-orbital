(() => {
 const tabNames = ["dashboard","trading","coding","lessons","trainers","games","firms","glossary"];
 const validTab = t => tabNames.includes(t);
 if (document.documentElement.dataset.members === "app") {
   const route = location.pathname.split("/").filter(Boolean).at(-1);
   const hash = location.hash.slice(1);
   const tab = validTab(route) ? route : "dashboard";
   if (!hash || hash.split("-")[0] !== tab) history.replaceState(null,"", "/app/"+tab+"#"+tab);
   function syncRoute() {
     const h = location.hash.slice(1);
     const t = h.split("-")[0];
     if (validTab(t)) history.replaceState(history.state,"","/app/"+t+"#"+h);
   }
   window.addEventListener("hashchange",syncRoute);
   window.addEventListener("DOMContentLoaded",()=>{
     const cloud=window.tipCloud;
     if(cloud){
       const original=cloud.signOut.bind(cloud);
       cloud.signOut=async()=>{
         const response=await fetch("/api/logout",{method:"POST",credentials:"same-origin"});
         if(!response.ok)throw new Error("Could not end the member session. Please retry.");
         await original();
         location.replace("/");
       };
     }
     const verify=async()=>{
       try{
         const r=await fetch("/api/access",{cache:"no-store",credentials:"same-origin"});
         if(r.status===401)location.replace("/login");
         else if(!r.ok)location.replace("/pricing");
       }catch{location.replace("/pricing");}
     };
     window.setInterval(verify,60000);
     document.addEventListener("visibilitychange",()=>{if(!document.hidden)verify()});
   });
   return;
 }
 if(document.documentElement.dataset.members !== "login") return;
 window.addEventListener("DOMContentLoaded",async()=>{
   const status=document.getElementById("member-status");
   const retry=document.getElementById("member-retry");
   const cloud=window.tipCloud;
   let busy=false;
   const start=async()=>{
     if(!cloud?.on || busy)return;
     busy=true;retry.hidden=true;status.textContent="Checking your membership…";
     try{
       const idToken=await cloud.user.getIdToken(true);
       const r=await fetch("/api/session",{method:"POST",headers:{"Content-Type":"application/json"},credentials:"same-origin",body:JSON.stringify({idToken})});
       if(!r.ok)throw new Error("Could not start a verified member session.");
       location.replace("/account");
     }catch(e){status.textContent=e.message;retry.hidden=false;busy=false;}
   };
   retry.addEventListener("click",start);
   if(!cloud){status.textContent="Sign-in service unavailable.";return}
   try{await cloud.ready();cloud.onChange(start);await start()}catch{status.textContent="Sign-in service unavailable."}
 });
})();
