/* Presentation enhancements; keep original React state, data and existing animation scripts. */
(function(){
'use strict';
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const navArt={"Dashboard":[["M16 3A13 13 0 1 0 29 16H25A9 9 0 1 1 16 7Z",1],["M19 3.4A13 13 0 0 1 28.6 13H24.4A9 9 0 0 0 19 7.6Z",0.55],["M16 10a6 6 0 1 0 6 6h-6z",1]],"Trading Questions":[["M3 24C3 22.5 4 21.4 5.4 21.4 8.4 21.4 9.8 14 13.2 14 15.6 14 17 17.2 19.2 17.2 22.4 17.2 24.2 8.2 27.5 8.2 28.4 8.2 29 9 29 10V24C29 26.8 27.2 28 24.5 28H7.5C4.8 28 3 26.8 3 24Z",0.35],["M3.5 19.5C7.7 19.5 9.5 10.5 13.5 10.5 16.5 10.5 17.2 14.5 19.5 14.5 22.1 14.5 24 5.5 28.5 5.5V8.5C25.8 8.5 24.1 17.5 19.5 17.5 16 17.5 15.2 13.5 13.5 13.5 11.2 13.5 9 22.5 3.5 22.5A1.5 1.5 0 0 1 3.5 19.5Z",1],["M24.5 4.7H28.5A1.5 1.5 0 0 1 30 6.2V10.2A1.5 1.5 0 0 1 27 10.2V7.7H24.5A1.5 1.5 0 0 1 24.5 4.7Z",1]],"Coding Bank":[["M10.3 4.8C9.1 3.9 7.5 4.1 6.6 5.3L1.9 13.1C.8 14.8.8 17.2 1.9 18.9L6.6 26.7C7.5 27.9 9.1 28.1 10.3 27.2 11.5 26.3 11.7 24.7 10.8 23.5L6.1 16 10.8 8.5C11.7 7.3 11.5 5.7 10.3 4.8Z",1],["M21.7 4.8C22.9 3.9 24.5 4.1 25.4 5.3L30.1 13.1C31.2 14.8 31.2 17.2 30.1 18.9L25.4 26.7C24.5 27.9 22.9 28.1 21.7 27.2 20.5 26.3 20.3 24.7 21.2 23.5L25.9 16 21.2 8.5C20.3 7.3 20.5 5.7 21.7 4.8Z",0.68],["M18.5 6.6C19.7 7 20.2 8.1 19.8 9.4L15 24.1C14.6 25.3 13.4 26 12.2 25.5 11 25.1 10.5 23.9 10.9 22.7L15.7 8C16.1 6.8 17.3 6.2 18.5 6.6Z",1]],"Lessons":[["M16 8C12.3 4.5 7 4 3.4 6.2 2.4 6.8 2 7.9 2 9V24C2 25.3 3.2 26 4.3 25.4 8.1 23.5 12.6 24.1 16 27.2Z",1],["M16 8C19.7 4.5 25 4 28.6 6.2 29.6 6.8 30 7.9 30 9V24C30 25.3 28.8 26 27.7 25.4 23.9 23.5 19.4 24.1 16 27.2Z",0.64],["M16 8C15.4 7.5 14.8 7.1 14.1 6.8V25.7L16 27.2 17.9 25.7V6.8C17.2 7.1 16.6 7.5 16 8Z",0.48]],"Trainers":[["M16 3A13 13 0 1 0 29 16 13 13 0 0 0 16 3ZM16 7A9 9 0 1 1 7 16 9 9 0 0 1 16 7Z",0.55],["M17.8 5.8C18.2 5.2 19.3 5.6 19.1 6.4L17.7 13.3H24C24.8 13.3 25.2 14.2 24.7 14.8L14.2 26.2C13.7 26.8 12.7 26.3 12.9 25.5L14.3 18.7H8C7.2 18.7 6.8 17.8 7.3 17.2Z",1]],"Market Games":[["M8 7.8C4.6 7.8 3.1 10.6 2.4 14L1.3 20C.6 24.1 4.7 26.3 7.5 23.5L11.3 19.8H20.7L24.5 23.5C27.3 26.3 31.4 24.1 30.7 20L29.6 14C28.9 10.6 27.4 7.8 24 7.8ZM9 10.9C9.8 10.9 10.5 11.6 10.5 12.4V13.9H12A1.5 1.5 0 0 1 12 16.9H10.5V18.4A1.5 1.5 0 0 1 7.5 18.4V16.9H6A1.5 1.5 0 0 1 6 13.9H7.5V12.4C7.5 11.6 8.2 10.9 9 10.9ZM22 10.9A2 2 0 1 1 22 14.9 2 2 0 1 1 22 10.9ZM26 14.6A2 2 0 1 1 26 18.6 2 2 0 1 1 26 14.6Z",1],["M13.2 4.4H18.8A1.5 1.5 0 0 1 18.8 7.4H13.2A1.5 1.5 0 0 1 13.2 4.4Z",0.6]],"Firms":[["M3 26V15.5C3 13 5 11 7.5 11H10V28H5A2 2 0 0 1 3 26Z",0.58],["M12 28V7.5C12 5 14 3 16.5 3H19.5C22 3 24 5 24 7.5V28Z M15 8V12H18V8Z M15 15V19H18V15Z M19 8V12H21V8Z M19 15V19H21V15Z",1],["M26 14H27C29 14 30 16 30 18V26A2 2 0 0 1 28 28H26Z",0.55]],"Glossary":[["M5 3H22C24.8 3 27 5.2 27 8V24C27 26.8 24.8 29 22 29H5C2.8 29 2 27 2 25V7C2 5 3 3 5 3ZM7 5H5V27H7ZM12 9H22A1.5 1.5 0 0 1 22 12H12A1.5 1.5 0 0 1 12 9ZM12 15H22A1.5 1.5 0 0 1 22 18H12A1.5 1.5 0 0 1 12 15ZM12 21H19A1.5 1.5 0 0 1 19 24H12A1.5 1.5 0 0 1 12 21Z",1],["M28 9H29A2 2 0 0 1 29 13H28ZM28 17H29A2 2 0 0 1 29 21H28Z",0.55]]};
 function paintSharedIcon(svg,label){
  svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('fill','none');
  svg.setAttribute('stroke','none');svg.setAttribute('aria-hidden','true');
  svg.setAttribute('data-orb-icon',label);svg.setAttribute('data-orb-art','sculpted-32-v4');
  svg.replaceChildren(...navArt[label].map(([d,opacity])=>{
   const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',d);
   p.setAttribute('fill','currentColor');p.setAttribute('fill-rule','evenodd');
   p.setAttribute('fill-opacity',String(opacity));p.setAttribute('stroke','none');return p;
  }));
 }
 function iconCurrent(svg,label){
  return svg?.getAttribute('data-orb-art')==='sculpted-32-v4'&&svg.getAttribute('data-orb-icon')===label&&svg.querySelectorAll('path').length===navArt[label].length&&[...svg.querySelectorAll('path')].every((p,i)=>p.getAttribute('d')===navArt[label][i][0]);
 }
 function nav(){document.querySelectorAll('.top .tabs .tab').forEach(b=>{
  const label=b.textContent.trim();if(!navArt[label])return;
  if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);if(b.title!==label)b.title=label;
  let svg=b.querySelector('svg');if(iconCurrent(svg,label))return;
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');b.prepend(svg)}
  paintSharedIcon(svg,label);
 });}
 function hubIcons(){document.querySelectorAll('.orb-lesson-hub-text').forEach(hub=>{
  const label=hub.querySelector('h1')?.textContent.trim();if(!navArt[label])return;
  let svg=hub.querySelector(':scope > .orb-refined-hub-icon');
  if(iconCurrent(svg,label))return;
  if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('orb-refined-hub-icon');hub.prepend(svg)}
  paintSharedIcon(svg,label);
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