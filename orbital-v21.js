/* Presentation enhancements; keep original React state, data and existing animation scripts. */
(function(){
'use strict';
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const icons={"Dashboard":["M3.5 10.2 12 3l8.5 7.2V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z","M7 16.5a5 5 0 0 1 10 0M12 16.5l2.8-3.2M9 20v-1m6 1v-1"],"Trading Questions":["M3 3.5v17h18M5.5 15l4-4.5 4 2.5 6-7M16 6h3.5v3.5","M7 20.5v-3m5 3v-5m5 5v-7"],"Coding Bank":["M3 5.5h18v13H3zM3 8.5h18M6 7h.1M8 7h.1","m8.5 11-3 3 3 3m7-6 3 3-3 3m-2-6.5-3 7"],"Lessons":["M3 6.5 12 3l9 3.5-9 3.5zM6 8v6c2.6 2.8 9.4 2.8 12 0V8M21 7v7","M4 18.5 12 22l8-3.5M4 16l8 3.5 8-3.5"],"Trainers":["M12 3a9 9 0 1 0 9 9h-3a6 6 0 1 1-6-6z","M12 12l7-7m-4 0h4v4M9.5 12a2.5 2.5 0 1 0 2.5-2.5"],"Market Games":["M7 7.5h10c2.2 0 3.6 2 4.1 4.2l1 4.4c.6 2.6-1.7 4-3.5 2.3L15 15H9l-3.6 3.4C3.6 20.1 1.3 18.7 1.9 16.1l1-4.4C3.4 9.5 4.8 7.5 7 7.5z","M7 10v4m-2-2h4M16 10.5h.1m2.5 2.5h.1M10 4.5h4M12 4.5v3"],"Firms":["M2.5 21h19M4 21V11h5v10M9 21V3h8v18M17 21v-9h3v9","M12 6h2m-2 4h2m-2 4h2m-2 4h2M6.5 14h.1m0 3h.1"],"Glossary":["M12 5.5C9 3 5 3 2.5 4.5v15c3-1.5 6.5-1 9.5 1.5 3-2.5 6.5-3 9.5-1.5v-15C19 3 15 3 12 5.5zM12 5.5V21","M5 8l4 1.2M5 12l4 1.2M15 9.2l4-1.2m-4 5.2 4-1.2"]};
 function paintIcon(svg,label){
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');
  svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.45');
  svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('data-orb-icon',label);
  const paths=icons[label].map(d=>{const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);return p});
  svg.replaceChildren(...paths);
 }
 const navArt={"Dashboard":[["M16 3.5a12.5 12.5 0 1 0 12.5 12.5M16 3.5v5m12.5 7.5h-5M19.5 4a12.5 12.5 0 0 1 8.5 8.5l-6.1.1a6.5 6.5 0 0 0-3.6-3.8z","line"],["M16 11a5 5 0 1 0 5 5h-5z","solid"],["M16 21v3.5m-8.5-8.5H11m-2.9 8.2 2.7-2.7","fine"]],"Trading Questions":[["M3.5 5v23h25M8 4v20m8-13v14m8-21v19","fine"],["M5.8 8h4.4v8H5.8zM13.8 15h4.4v6h-4.4z","shade"],["M21.8 7h4.4v10h-4.4z","solid"],["m5 24 7-6 5 2 10-15m-5 0h5v5","line"]],"Coding Bank":[["M10 6h12l4 4v12l-4 4H10l-4-4V10z","shade"],["M11 2.5V6m5-3.5V6m5-3.5V6M11 26v3.5m5-3.5v3.5m5-3.5v3.5M2.5 11H6m-3.5 5H6m-3.5 5H6m20-10h3.5M26 16h3.5M26 21h3.5","fine"],["m13 11.5-4 4.5 4 4.5m6-9 4 4.5-4 4.5m-1-10-4 11","line"]],"Lessons":[["m4 9 12-5 12 5-12 5z","shade"],["m4 15 12 5 12-5M4 21l12 6 12-6","line"],["M9 11.2v4.6l7 3 7-3v-4.6","fine"],["m13.5 8.6 2.5-1 2.5 1-2.5 1z","solid"],["M25 10.2V16","fine"]],"Trainers":[["M16 6a11 11 0 1 0 11 11","line"],["M16 6V2.5m-4 0h8m3.7 5.1 2.4-2.4M16 9.5v2M8.5 17h2m5.5 7.5v-2m7.5-5.5h-2","fine"],["M16 17 23 10l-2.6 8.4-4.4 1.1z","solid"],["M16 27.7a10.7 10.7 0 0 0 10.7-10.7","shade"]],"Market Games":[["M8 28h17l-2-4H10zM11 24l2.5-6L9 19l-4-4 8.5-7L12 3.5l6 2 4 4 3 8.5-3 6z","shade"],["M13.5 9.5 10 13m7-6 4 5 2 7M11 20l6-4","fine"],["M15 10.5h.1","line"],["M11 24h11","line"]],"Firms":[["M3 27h26M5 27V13l7-4v18M12 27V5l8-3v25m0 0V12l7 3v12","shade"],["M15 7v2m3-3v2m-3 4v2m3-3v2m-3 4v2m3-3v2M8 15v2m0 3v2m16-3v2m0 2v2","fine"],["M14 27v-5h4v5","solid"]],"Glossary":[["M6 4h17a2 2 0 0 1 2 2v20H8a3 3 0 0 1-3-3V7a3 3 0 0 1 1-3z","shade"],["M9 4v18m-4 1c0-1.7 1.5-3 3-3h17M25 9h3v4h-3m0 2h3v4h-3","fine"],["M13 17l3.5-9 3.5 9m-5.6-3.5h4.2","line"],["M12 25h9","fine"]]};
 function paintNavIcon(svg,label){
  svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('fill','none');
  svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.65');
  svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
  svg.setAttribute('aria-hidden','true');svg.setAttribute('data-orb-icon',label);
  svg.setAttribute('data-orb-art','engraved-32-v2');
  svg.replaceChildren(...navArt[label].map(([d,kind])=>{
   const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);
   if(kind==='shade'){p.setAttribute('fill','currentColor');p.setAttribute('fill-opacity','.16')}
   if(kind==='solid'){p.setAttribute('fill','currentColor');p.setAttribute('stroke','none')}
   if(kind==='fine'){p.setAttribute('stroke-width','1.15');p.setAttribute('opacity','.88')}
   return p;
  }));
 }
 function nav(){document.querySelectorAll('.top .tabs .tab').forEach(b=>{
  const label=b.textContent.trim();if(!navArt[label])return;
  if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);if(b.title!==label)b.title=label;
  let svg=b.querySelector('svg');if(svg?.getAttribute('data-orb-art')==='engraved-32-v2'&&svg.getAttribute('data-orb-icon')===label&&svg.querySelectorAll('path').length===navArt[label].length)return;
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');b.prepend(svg)}
  paintNavIcon(svg,label);
 });}
 function hubIcons(){document.querySelectorAll('.orb-lesson-hub-text').forEach(hub=>{
  const label=hub.querySelector('h1')?.textContent.trim();if(!icons[label])return;
  let svg=hub.querySelector(':scope > .orb-refined-hub-icon');
  if(svg?.getAttribute('data-orb-icon')===label)return;
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('orb-refined-hub-icon');hub.prepend(svg)}
  paintIcon(svg,label);
 });}
function glossary(){const g=document.querySelector('.tip-gloss');if(!g)return;
 g.querySelectorAll('dt').forEach((dt,i)=>{if(dt.hasAttribute('data-orb-term'))return;
 dt.setAttribute('data-orb-term','');dt.tabIndex=0;dt.setAttribute('role','button');dt.setAttribute('aria-expanded','false');
 const dd=dt.nextElementSibling;if(dd){dd.id='orb-term-'+i;dt.setAttribute('aria-controls',dd.id)}
 const toggle=()=>dt.setAttribute('aria-expanded',dt.getAttribute('aria-expanded')==='true'?'false':'true');
 dt.addEventListener('click',toggle);dt.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
 });
 const row=g.querySelector('.tip-az-row');if(!row||row.querySelector('.orb-letterbar'))return;
 const bar=document.createElement('div');bar.className='orb-letterbar';bar.setAttribute('role','group');bar.setAttribute('aria-label','Jump to glossary letter');
 for(const letter of ['All',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']){const b=document.createElement('button');b.type='button';b.textContent=letter;b.setAttribute('aria-pressed',letter==='All'?'true':'false');b.disabled=letter!=='All'&&!g.querySelector('#gl-'+letter);
 b.addEventListener('click',()=>{bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));const target=letter==='All'?g.querySelector('.tip-gloss-sec'):g.querySelector('#gl-'+letter);target?.scrollIntoView({behavior:reduced()?'auto':'smooth',block:'start'})});bar.append(b);
 }row.append(bar);
}
function question(){document.querySelectorAll('.scrim>.modal:has(.prob)').forEach(m=>{
 const b=m.querySelector('.modal-h button[aria-label="Close"]');if(!b||b.classList.contains('orb-back'))return;b.classList.add('orb-back');b.setAttribute('aria-label','Back to questions');b.title='Back to questions';
 const p=b.querySelector('svg');if(p){p.replaceChildren();const path=document.createElementNS(p.namespaceURI,'path');path.setAttribute('d','M19 12H5m7-7-7 7 7 7');path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','2');p.append(path)}
 });}
function dashboard(){
 const view=document.querySelector('.app .view:has(>.hero)');if(!view)return;
 view.querySelectorAll('.hero .tip-ring svg,.hero .grid4>.stat:nth-child(3)>svg').forEach(svg=>{if(svg.hasAttribute('viewBox'))return;const w=Number(svg.getAttribute('width'))||66,h=Number(svg.getAttribute('height'))||66;svg.setAttribute('viewBox','0 0 '+w+' '+h)});
 const empty=view.querySelector('.orb-empty-mist');
 if(view.querySelector('.rd-mist')){if(empty)empty.remove();return}
 if(empty)return;
 const el=document.createElement('section');el.className='orb-empty-mist';el.setAttribute('aria-label','Mistakes by cause, last 30 days, no recorded mistakes');
 el.innerHTML='<div class="orb-mist-head"><h3>Mistakes by cause</h3><span>Last 30 days · 0 mistakes</span></div>'+['Arithmetic slip','Misread the question','Concept gap','Ran out of time'].map(s=>'<div class="orb-mist-row"><span>'+s+'</span><i></i><b>0</b></div>').join('');
 view.append(el)
}
let lastView=null,lastHash=null;function scrollShell(){const view=document.querySelector('#root .app > .view');if(view!==lastView||location.hash!==lastHash){if(view)view.scrollTop=0;lastView=view;lastHash=location.hash}}
let observedView=null,observedMist=null,observedActions=null,layoutFrame=0;
function measureRightStack(settling=false){
 if(!settling)layoutFrame=0;
 const view=document.querySelector('.app .view:has(>.hero)');
 if(!view||innerWidth<1000)return;
 const mist=view.querySelector('.rd-mist,.orb-empty-mist'),actions=view.querySelector(':scope > .tip-dash2:not(.rd-dash)'),weak=view.querySelector(':scope > .tip-weakcard:not(.rd-mist)');
 if(!mist||!actions||!weak)return;
 const m=mist.getBoundingClientRect(),v=view.getBoundingClientRect();
 const scale=Number(view.style.getPropertyValue('--orb-dashboard-fit'))||1;
 const next=Math.ceil((m.bottom-v.top)/scale+Math.max(16,m.width/scale*.09));
 const rightWidth=(m.width/scale)+'px';if(view.style.getPropertyValue('--orb-right-width')!==rightWidth)view.style.setProperty('--orb-right-width',rightWidth);
 const aTop=next+'px';
 if(view.style.getPropertyValue('--orb-action-top')!==aTop)view.style.setProperty('--orb-action-top',aTop);
 const hero=view.querySelector('.hero'),grid=hero?.querySelector('.grid4'),main=grid?.querySelector('.stat'),daily=view.querySelector('.rd-daily');
 if(!hero||!grid||!main||!daily)return;
 const g=grid.getBoundingClientRect(),c=main.getBoundingClientRect(),hr=hero.getBoundingClientRect();
 const first=Math.ceil(Math.max(g.bottom-hr.top,c.bottom-hr.top)/scale+8);
 const set=(k,n)=>{const value=n+'px';if(view.style.getPropertyValue(k)!==value)view.style.setProperty(k,value)};
 set('--orb-first-row',first);
 const d=daily.getBoundingClientRect(),a=actions.getBoundingClientRect();
 const margin=parseFloat(getComputedStyle(daily).marginTop)||0;
 const second=Math.ceil(Math.max(d.height/scale+margin,(a.bottom-d.top)/scale+margin+12));
 set('--orb-second-row',second);
 view.style.removeProperty('--orb-weak-offset');
 // Fit the entire visible dashboard into the stationary viewport without
 // changing circle diameter ratios or changing the shared sidebar geometry.
 const visible=[hero,daily,mist,actions,weak,view.querySelector('.rd-dcard')].filter(el=>el&&el.getClientRects().length&&getComputedStyle(el).display!=='none');
 const bottom=Math.max(...visible.map(el=>el.getBoundingClientRect().bottom));
 const natural=(bottom-v.top)/scale;
 const available=view.clientHeight-4;
 const fit=Math.min(1,available/Math.max(1,natural));
 const nextFit=Math.floor(fit*10000)/10000;
 if(Math.abs(nextFit-scale)>.001){view.style.setProperty('--orb-dashboard-fit',String(nextFit));if(!settling)queueRightStack();}
 
}
function queueRightStack(){if(!layoutFrame)layoutFrame=requestAnimationFrame(()=>measureRightStack())}
const stackObserver=new ResizeObserver(queueRightStack);
function observeRightStack(){
 const view=document.querySelector('.app .view:has(>.hero)');
 const mist=view?.querySelector('.rd-mist,.orb-empty-mist'),actions=view?.querySelector(':scope > .tip-dash2:not(.rd-dash)');
 if(view!==observedView||mist!==observedMist||actions!==observedActions){
   stackObserver.disconnect();observedView=view;observedMist=mist;observedActions=actions;
   [view,mist,actions,view?.querySelector('.rd-daily'),view?.querySelector('.tip-weakcard:not(.rd-mist)')].filter(Boolean).forEach(el=>stackObserver.observe(el));
 }
 queueRightStack();
}
window.addEventListener('resize',queueRightStack);
// Gate the first visible frame on a settled layout. A fresh hero is initially
// hidden by CSS, so neither the full-size frame nor the intermediate grid is painted.
let presentedHero=null,readyFrame=0;
function prepareDashboard(){
 const view=document.querySelector('#root .app>.view:has(>.hero)');
 const hero=view?.querySelector(':scope > .hero');
 if(hero===presentedHero)return;
 if(readyFrame){cancelAnimationFrame(readyFrame);readyFrame=0}
 if(presentedHero)presentedHero.removeAttribute('data-orb-ready');
 presentedHero=hero||null;
 if(!hero)return;
 hero.removeAttribute('data-orb-ready');
 if(innerWidth<1000){hero.setAttribute('data-orb-ready','');return}
 if(layoutFrame){cancelAnimationFrame(layoutFrame);layoutFrame=0}
 const settle=()=>{for(let i=0;i<3;i++)measureRightStack(true)};
 const signature=()=>{
   const nodes=[hero,view.querySelector('.hero .grid4>.stat'),view.querySelector('.rd-daily'),view.querySelector('.tip-weakcard:not(.rd-mist)')].filter(Boolean);
   return [view.style.getPropertyValue('--orb-dashboard-fit'),...nodes.flatMap(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>Math.round(n*4)/4)})].join('|');
 };
 settle();
 let last=signature(),stable=0,frames=0;
 function reveal(){
   readyFrame=0;
   if(presentedHero!==hero||!hero.isConnected||!view.contains(hero))return;
   settle();
   const next=signature();
   stable=next===last?stable+1:0;last=next;frames++;
   if(stable<2&&frames<8){readyFrame=requestAnimationFrame(reveal);return}
   // The old generic page fade can be running before the fit is ready.
   // Cancel it; the ready selector supplies the only dashboard fade.
   if(view.__fade)view.__fade.cancel();
   hero.setAttribute('data-orb-ready','');
 }
 readyFrame=requestAnimationFrame(reveal);
}

/* Follow the same ellipse used by the guide, rather than jumping between
   icon centres in a straight line. Existing mobile tab motion is untouched. */
const navMotionStates=new WeakMap();
function animateNavigation(tabs){
 const state=navMotionStates.get(tabs),active=tabs.querySelector('.tab.on');
 if(!state||!active)return;
 const halo=state.halo;
 if(!halo.isConnected)tabs.appendChild(halo);
 const x=active.offsetLeft/tabs.clientWidth*100,y=active.offsetTop/tabs.clientHeight*100;
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 if(state.active===active&&state.x===x&&state.y===y)return;
 const prev=state.active;
 let startY=state.y,startX=state.x;
 if(state.animation){
   const hr=halo.getBoundingClientRect(),tr=tabs.getBoundingClientRect();
   startX=(hr.left+hr.width/2-tr.left)/tr.width*100;
   startY=(hr.top+hr.height/2-tr.top)/tr.height*100;
   state.animation.cancel();state.animation=null;
 }
 state.active=active;state.x=x;state.y=y;
 halo.style.left=x+'%';halo.style.top=y+'%';halo.style.opacity='0';
 if(!prev||prev===active||reduced()||innerWidth<1000||!halo.animate||!Number.isFinite(startY))return;
 const ellipseX=v=>(392-328*Math.sqrt(Math.max(0,1-((v*6.8-340)/340)**2)))/4;
 const frames=Array.from({length:25},(_,i)=>{
   const q=i/24,yy=startY+(y-startY)*q;
   const correction=(startX-ellipseX(startY))*(1-q)+(x-ellipseX(y))*q;
   return {left:(ellipseX(yy)+correction)+'%',top:yy+'%',opacity:i===24?0:i===0?.45:Math.min(1,(1-q)*5)};
 });
 const animation=halo.animate(frames,{duration:Math.min(620,320+Math.abs(y-startY)*4),easing:'cubic-bezier(.25,.75,.25,1)'});
 state.animation=animation;
 animation.onfinish=()=>{if(state.animation===animation)state.animation=null;};
}
function hookOrbitalMotion(){
 const tabs=document.querySelector('#root .app>.top .tabs');if(!tabs)return;
 if(!navMotionStates.has(tabs)){
   const halo=document.createElement('span');halo.className='orb-nav-halo';halo.setAttribute('aria-hidden','true');tabs.appendChild(halo);
   const state={halo,active:null,x:0,y:0,animation:null};navMotionStates.set(tabs,state);
   state.observer=new MutationObserver(()=>animateNavigation(tabs));
   state.observer.observe(tabs,{attributes:true,attributeFilter:['class'],subtree:true,childList:true});
 }
 animateNavigation(tabs);
}
window.addEventListener('resize',hookOrbitalMotion);

function libraryInset(){
 const view=document.querySelector('#root .app>.view:not(:has(>.hero))');
 if(!view||innerWidth<1000)return;
 const buttons=[...document.querySelectorAll('#root .app>.top .tabs .tab')];
 const right=Math.max(0,...buttons.map(b=>{const r=b.getBoundingClientRect(),p=getComputedStyle(b,'::after');return r.right+(parseFloat(p.width)||0)+(parseFloat(p.paddingLeft)||0)+(parseFloat(p.paddingRight)||0)}));
 const track=document.querySelector('#root .app>.top .tabs').getBoundingClientRect();
 const trackEnd=track.left+track.width*.72;
 const inset=Math.max(0,Math.ceil(Math.max(right,trackEnd)-view.getBoundingClientRect().left+16));
 const value=inset+'px';if(view.style.getPropertyValue('--orb-library-inset')!==value)view.style.setProperty('--orb-library-inset',value);
}
window.addEventListener('resize',libraryInset);
function headerControls(){
 const top=document.querySelector('#root .app>.top');if(!top)return;
 const controls=[...top.children].filter(el=>!el.matches('.brand,.tabs')&&(el.matches('button,.theme-dd')||el.querySelector('button')));
 let offset=18;
 for(const el of controls.reverse()){
   el.classList.add('orb-settings-control');
   const right=offset+'px';if(el.style.getPropertyValue('--orb-control-right')!==right)el.style.setProperty('--orb-control-right',right);
   offset+=48;
 }
 const app=top.parentElement,space=(offset+4)+'px';
 if(app.style.getPropertyValue('--orb-controls-space')!==space)app.style.setProperty('--orb-controls-space',space);
}
let filterView=null,filterTitle=null,filterBar=null,filterFrame=0;
function measureFilterShelf(){
 filterFrame=0;if(!filterView||!filterBar||!filterView.isConnected)return;
 const gap=parseFloat(getComputedStyle(filterView).rowGap)||0;
 const top=filterTitle?filterTitle.getBoundingClientRect().height+gap:0;
 const clearance=top+filterBar.getBoundingClientRect().height+gap;
 const set=(k,v)=>{const value=v+'px';if(filterView.style.getPropertyValue(k)!==value)filterView.style.setProperty(k,value)};
 set('--orb-filter-top',top);set('--orb-filter-clearance',clearance);
}
function queueFilterShelf(){if(!filterFrame)filterFrame=requestAnimationFrame(measureFilterShelf)}
const filterObserver=new ResizeObserver(queueFilterShelf);
function observeFilterShelf(){
 const view=document.querySelector('#root .app>.view:has(>.fbar):not(:has(>.hero))');
 const bar=view?.querySelector(':scope > .fbar'),title=view?.querySelector(':scope > .sec-h');
 if(view!==filterView||bar!==filterBar||title!==filterTitle){
   filterObserver.disconnect();filterView=view;filterBar=bar;filterTitle=title;
   [view,bar,title].filter(Boolean).forEach(el=>filterObserver.observe(el));
 }
 queueFilterShelf();
}
window.addEventListener('resize',queueFilterShelf);

/* Measure all nine/five/four connectors against their actual button centres.
   A user-space gradient also paints a perfectly horizontal centre path. */
let orbitObserved=null,orbitResize=null,orbitFrame=0;
function drawLibraryOrbit(){
 orbitFrame=0;
 const map=orbitObserved;if(!map||!map.isConnected)return;
 const svg=map.querySelector('.orb-lesson-connectors'),hub=map.querySelector('.orb-lesson-hub'),rows=[...map.querySelectorAll('.orb-lesson-topic')];
 if(!svg||!hub||!rows.length||getComputedStyle(svg).display==='none')return;
 const box=svg.getBoundingClientRect(),h=hub.getBoundingClientRect();if(!box.width||!box.height)return;
 const cx=h.left+h.width/2-box.left,cy=h.top+h.height/2-box.top,r=h.width*.465;
 svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);
 const ns='http://www.w3.org/2000/svg';
 let defs=svg.querySelector('defs');if(!defs){defs=document.createElementNS(ns,'defs');svg.prepend(defs)}
 let gradient=defs.querySelector('linearGradient');
 if(!gradient){gradient=document.createElementNS(ns,'linearGradient');gradient.id='orb-practice-line';defs.append(gradient);for(const [offset,opacity] of [['0%',.33],['55%',.8],['100%',.5]]){const stop=document.createElementNS(ns,'stop');stop.setAttribute('offset',offset);stop.setAttribute('stop-color','currentColor');stop.setAttribute('stop-opacity',opacity);gradient.append(stop)}}
 gradient.setAttribute('gradientUnits','userSpaceOnUse');gradient.setAttribute('x1',cx+r*.48);gradient.setAttribute('x2',rows[0].getBoundingClientRect().left-box.left+2);gradient.setAttribute('y1',0);gradient.setAttribute('y2',0);
 const paths=[...svg.querySelectorAll('path')];
 rows.forEach((row,i)=>{
   const b=row.getBoundingClientRect(),ex=b.left-box.left+3,ey=b.top+b.height/2-box.top;
   const angle=rows.length===1?0:(i/(rows.length-1)*2-1)*Math.PI*.34;
   const sx=cx+r*Math.cos(angle),sy=cy+r*Math.sin(angle);
   const dx=Math.max(12,ex-sx);
   const path=paths[i];if(!path)return;
   path.setAttribute('d','M '+sx+' '+sy+' C '+(sx+dx*.48)+' '+sy+' '+(ex-dx*.42)+' '+ey+' '+ex+' '+ey);
   path.setAttribute('stroke','url(#'+gradient.id+')');path.setAttribute('stroke-width','1.2');
 });
}
function queueLibraryOrbit(){if(!orbitFrame)orbitFrame=requestAnimationFrame(drawLibraryOrbit)}
function observeLibraryOrbit(){
 const map=document.querySelector('.app>.view .orb-lesson-orbit');
 if(map!==orbitObserved){
   if(orbitResize)orbitResize.disconnect();
   orbitObserved=map;
   if(map){orbitResize=new ResizeObserver(queueLibraryOrbit);[map,map.querySelector('.orb-lesson-hub'),map.querySelector('.orb-lesson-topics')].filter(Boolean).forEach(el=>orbitResize.observe(el))}
 }
 if(map)queueLibraryOrbit();
}
window.addEventListener('resize',queueLibraryOrbit);

let pending=false;function refresh(){pending=false;nav();hubIcons();hookOrbitalMotion();headerControls();glossary();question();dashboard();scrollShell();observeRightStack();prepareDashboard();libraryInset();observeLibraryOrbit()}
function schedule(){if(!pending){pending=true;requestAnimationFrame(refresh)}}
new MutationObserver(schedule).observe(document.getElementById('root'),{childList:true,subtree:true});schedule();
})();