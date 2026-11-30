(() => {
  const routes = new Set(['dashboard','trading','coding','lessons','trainers','games','firms','glossary']);
  const current = location.pathname.split('/').filter(Boolean).pop();
  const fragment = location.hash.slice(1);
  if(routes.has(current) && fragment.split('-')[0]!==current)
    history.replaceState(history.state,'','/app/'+current+'#'+current);
  function sync(){
    const tab=location.hash.slice(1).split('-')[0];
    if(routes.has(tab)) history.replaceState(history.state,'','/app/'+tab+location.hash);
  }
  addEventListener('hashchange',sync);
  addEventListener('popstate',sync);
  const cloud=window.tipCloud;
  if(cloud){
    const original=cloud.signOut.bind(cloud);
    cloud.signOut=async()=>{
      const response=await fetch('/api/logout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
      if(!response.ok) throw Error('Sign-out failed; please retry.');
      await original();
      location.assign('/login');
    };
  }
})();