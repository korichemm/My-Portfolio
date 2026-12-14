const grid=document.getElementById('grid'),tabs=document.getElementById('tabs');
let W=[],slides=[];
const esc=t=>String(t||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
fetch('projects.json?v='+Date.now()).then(r=>r.json()).then(d=>{W=d;render()}).catch(()=>{grid.innerHTML='<p>Could not load projects.json. Open the site through GitHub Pages or a local server.</p>'});
function render(){
  const cats=[...new Set(W.map(w=>w.category))];
  tabs.innerHTML=['All',...cats].map((c,i)=>`<button class="${i?'':'on'}" data-f="${esc(c)}">${esc(c)}</button>`).join('');
  grid.innerHTML=W.map((w,n)=>`<button class="item" data-n="${n}" data-c="${esc(w.category)}"><div class="t"><img loading="lazy" src="${esc(w.image)}" alt="${esc(w.title)}"></div><div class="m"><h4>${esc(w.title)}</h4><small>${esc(w.subtitle)}</small>${story(w).length?'<span class="more">Read the story \u2192</span>':''}</div></button>`).join('');
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    grid.querySelectorAll('.item').forEach(it=>it.hidden=!(b.dataset.f==='All'||it.dataset.c===b.dataset.f));
  });
}
// full-screen viewer: landscape artboards are turned sideways on phones
const lb=document.getElementById('lb'),stg=lb.querySelector('.vs'),im=stg.querySelector('img'),cnt=lb.querySelector('.count'),infB=lb.querySelector('.inf'),info=lb.querySelector('.info'),tip=lb.querySelector('.tip'),pv=lb.querySelector('.p'),nx=lb.querySelector('.n');
let cur=0,sc=1,tx=0,ty=0,d0=0,sc0=1,st=null,moved=false,lastTap=0,rot=false,isOpen=false;const pts=new Map();
const apply=()=>{im.style.transform=`translate(${tx}px,${ty}px) scale(${sc})`};
const reset=()=>{sc=1;tx=ty=0;apply()};
const story=w=>[['The client and the project',w.client],['Target audience and sales channel',w.audience],['What the design needs to achieve',w.goal],['Proposed design direction',w.direction]].filter(b=>b[1]);
function layout(){
  const nw=im.naturalWidth,nh=im.naturalHeight;
  rot=!!nw&&matchMedia('(pointer:coarse)').matches&&matchMedia('(orientation:portrait)').matches&&innerWidth<=900&&nw/nh>1.2;
  lb.classList.toggle('rot',rot);
  stg.style.cssText=rot?`width:${innerHeight}px;height:${innerWidth}px;transform:translateX(${innerWidth}px) rotate(90deg)`:'';
  reset();
  if(rot){try{if(!sessionStorage.getItem('tip')){sessionStorage.setItem('tip','1');tip.hidden=false;setTimeout(()=>tip.hidden=true,3500)}}catch(e){}}
}
function show(i){
  cur=i;const s=slides[i];
  im.style.opacity=0;im.onload=()=>{layout();im.style.opacity=1};im.src=s.src;im.alt=s.t;
  if(im.complete&&im.naturalWidth){layout();im.style.opacity=1}
  cnt.textContent=s.t+(slides.length>1?`  \u00b7  ${i+1} / ${slides.length}`:'');
  pv.hidden=nx.hidden=slides.length<2;
  infB.hidden=!s.story.length;info.hidden=true;
  info.innerHTML=s.story.length?`<h4>${esc(s.t)}</h4>`+s.story.map(b=>`<h5>${esc(b[0])}</h5><p>${esc(b[1])}</p>`).join(''):'';
  lb.hidden=false;document.body.style.overflow='hidden';
  if(!isOpen){history.pushState({lb:1},'');isOpen=true}
}
const step=d=>show((cur+d+slides.length)%slides.length);
const sheet=document.getElementById('sheet'),sbody=document.getElementById('sbody');
const hide=()=>{lb.hidden=true;sheet.hidden=true;tip.hidden=true;document.body.style.overflow='';isOpen=false};
const close=()=>{isOpen?history.back():hide()};
addEventListener('popstate',()=>{if(isOpen)hide()});
function openSheet(w){
  const imgs=w.pages||[w.image,...(w.more||[])];
  sbody.innerHTML=`<p class="eyebrow">${esc(w.category)}</p><h1 class="big">${esc(w.title)}</h1><p class="lead">${esc(w.subtitle)}</p>
  <div class="pgal">${imgs.map(x=>`<div><img src="${esc(x)}" alt="${esc(w.title)}"></div>`).join('')}</div>
  <div class="story">${story(w).map(b=>`<div class="card"><h3>${esc(b[0])}</h3><p>${esc(b[1])}</p></div>`).join('')}</div>`;
  sheet.hidden=false;sheet.scrollTop=0;document.body.style.overflow='hidden';
  if(!isOpen){history.pushState({lb:1},'');isOpen=true}}
const layPgal=()=>{const g=sbody.querySelector('.pgal');if(!g)return;const a=[...g.children];if(!a.every(x=>x.firstChild.complete))return;
  a.forEach(x=>{x.classList.remove('solo');x.classList.toggle('wide',x.firstChild.naturalWidth/x.firstChild.naturalHeight>1.5)});
  const sq=a.filter(x=>!x.classList.contains('wide'));if(sq.length%2)sq[sq.length-1].classList.add('solo')};
sbody.addEventListener('load',layPgal,true);
sheet.querySelector('.sx').onclick=close;
grid.onclick=e=>{const it=e.target.closest('.item');if(!it)return;
  if(story(W[+it.dataset.n]).length){openSheet(W[+it.dataset.n]);return}
  slides=[];let start=0;
  grid.querySelectorAll('.item:not([hidden])').forEach(el=>{const w=W[+el.dataset.n];if(story(w).length)return;if(el===it)start=slides.length;const sb=story(w);(w.pages||[w.image,...(w.more||[])]).forEach(src=>slides.push({src,t:w.title,story:sb}))});
  show(start)};
const loc=e=>{const dx=e.clientX-st.x,dy=e.clientY-st.y;return rot?{x:dy,y:-dx}:{x:dx,y:dy}};
im.addEventListener('pointerdown',e=>{im.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});st={x:e.clientX,y:e.clientY,tx,ty};moved=false;if(pts.size===2){const[a,b]=[...pts.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);sc0=sc}});
im.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const[a,b]=[...pts.values()];sc=Math.min(5,Math.max(1,sc0*Math.hypot(a.x-b.x,a.y-b.y)/d0));moved=true;apply()}
  else if(sc>1){const d=loc(e);tx=st.tx+d.x;ty=st.ty+d.y;moved=true;apply()}
  else if(Math.abs(loc(e).x)>8)moved=true});
const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);const d=loc(e);
  if(sc===1&&Math.abs(d.x)>60&&!pts.size&&slides.length>1){step(d.x<0?1:-1);return}
  if(!moved&&sc===1&&!rot&&matchMedia('(pointer:fine)').matches){const r=im.getBoundingClientRect(),k=Math.min(r.width/im.naturalWidth,r.height/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,x=r.left+(r.width-w)/2,y=r.top+(r.height-h)/2;
    if(e.clientX<x||e.clientX>x+w||e.clientY<y||e.clientY>y+h){close();return}}
  if(!moved){const n=Date.now();if(n-lastTap<300){sc=sc>1?1:2.5;tx=ty=0;apply()}lastTap=n}
  if(sc<1.05)reset()};
im.addEventListener('pointerup',up);im.addEventListener('pointercancel',up);
im.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();sc=Math.min(5,Math.max(1,sc*(e.deltaY<0?1.15:.87)));if(sc===1)tx=ty=0;apply()},{passive:false});
lb.addEventListener('click',e=>{if((e.target===lb||e.target===stg)&&matchMedia('(pointer:fine)').matches)close()});
lb.querySelector('.x').onclick=close;pv.onclick=()=>step(-1);nx.onclick=()=>step(1);infB.onclick=()=>{info.hidden=!info.hidden};
addEventListener('keydown',e=>{if(lb.hidden&&sheet.hidden)return;if(e.key==='Escape')close();if(lb.hidden)return;if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
addEventListener('resize',()=>{if(!lb.hidden)layout()});addEventListener('orientationchange',()=>setTimeout(()=>{if(!lb.hidden)layout()},250));

// reveal + skill bars
document.querySelectorAll('.skill i').forEach(i=>i.style.setProperty('--v',i.dataset.v));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

