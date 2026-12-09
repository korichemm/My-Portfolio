const grid=document.getElementById('grid'),tabs=document.getElementById('tabs');
let W=[],slides=[];
const esc=t=>String(t||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
fetch('projects.json').then(r=>r.json()).then(d=>{W=d;render()}).catch(()=>{grid.innerHTML='<p>Could not load projects.json. Open the site through GitHub Pages or a local server.</p>'});
function render(){
  const cats=[...new Set(W.map(w=>w.category))];
  tabs.innerHTML=['All',...cats].map((c,i)=>`<button class="${i?'':'on'}" data-f="${esc(c)}">${esc(c)}</button>`).join('');
  grid.innerHTML=W.map((w,n)=>`<button class="item" data-n="${n}" data-c="${esc(w.category)}"><div class="t"><img loading="lazy" src="${esc(w.image)}" alt="${esc(w.title)}"></div><div class="m"><h4>${esc(w.title)}</h4><small>${esc(w.subtitle)}</small>${w.slug?'<span class="more">Read the story \u2192</span>':''}</div></button>`).join('');
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    grid.querySelectorAll('.item').forEach(it=>it.hidden=!(b.dataset.f==='All'||it.dataset.c===b.dataset.f));
  });
}
// viewer with pinch-zoom, drag, double-tap, swipe
const lb=document.getElementById('lb'),im=lb.querySelector('img'),cap=lb.querySelector('figcaption');
let cur=0,sc=1,tx=0,ty=0,d0=0,sc0=1,st=null,moved=false,lastTap=0;const pts=new Map();
const apply=()=>{im.style.transform=`translate(${tx}px,${ty}px) scale(${sc})`};
const reset=()=>{sc=1;tx=ty=0;apply()};
function show(i){cur=i;const s=slides[i];im.src=s.src;im.alt=s.t;cap.textContent=s.t+(slides.length>1?`  (${i+1}/${slides.length})`:'');reset();lb.hidden=false;document.body.style.overflow='hidden'}
const step=d=>show((cur+d+slides.length)%slides.length);
function close(){lb.hidden=true;document.body.style.overflow=''}
grid.onclick=e=>{const it=e.target.closest('.item');if(!it)return;const w0=W[+it.dataset.n];
  if(w0.slug){location.href='project.html?p='+encodeURIComponent(w0.slug);return}
  slides=[];let start=0;
  grid.querySelectorAll('.item:not([hidden])').forEach(el=>{const w=W[+el.dataset.n];if(w.slug)return;if(el===it)start=slides.length;[w.image,...(w.more||[])].forEach(src=>slides.push({src,t:w.title}))});
  show(start)};
im.addEventListener('pointerdown',e=>{im.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});st={x:e.clientX,y:e.clientY,tx,ty};moved=false;if(pts.size===2){const[a,b]=[...pts.values()];d0=Math.hypot(a.x-b.x,a.y-b.y);sc0=sc}});
im.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===2){const[a,b]=[...pts.values()];sc=Math.min(5,Math.max(1,sc0*Math.hypot(a.x-b.x,a.y-b.y)/d0));moved=true;apply()}
  else if(sc>1){tx=st.tx+e.clientX-st.x;ty=st.ty+e.clientY-st.y;moved=true;apply()}
  else if(Math.abs(e.clientX-st.x)>8)moved=true});
const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);const dx=e.clientX-st.x;
  if(sc===1&&Math.abs(dx)>60&&!pts.size&&slides.length>1){step(dx<0?1:-1);return}
  if(!moved){const n=Date.now();if(n-lastTap<300){sc=sc>1?1:2.5;tx=ty=0;apply()}lastTap=n}
  if(sc<1.05)reset()};
im.addEventListener('pointerup',up);im.addEventListener('pointercancel',up);
im.addEventListener('wheel',e=>{e.preventDefault();sc=Math.min(5,Math.max(1,sc*(e.deltaY<0?1.15:.87)));if(sc===1)tx=ty=0;apply()},{passive:false});
lb.querySelector('.x').onclick=close;lb.querySelector('.p').onclick=()=>step(-1);lb.querySelector('.n').onclick=()=>step(1);
lb.onclick=e=>{if(e.target===lb||e.target.tagName==='FIGURE')close()};
addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});

// reveal + skill bars
document.querySelectorAll('.skill i').forEach(i=>i.style.setProperty('--v',i.dataset.v));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

