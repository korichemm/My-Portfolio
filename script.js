const grid=document.getElementById('grid'),tabs=document.getElementById('tabs');
let W=[],slides=[];
const esc=t=>String(t||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
fetch('projects.json').then(r=>r.json()).then(d=>{W=d;render()}).catch(()=>{grid.innerHTML='<p>Could not load projects.json. Open the site through GitHub Pages or a local server.</p>'});

function render(){
  const cats=[...new Set(W.map(w=>w.category))];
  tabs.innerHTML=['All',...cats].map((c,i)=>`<button class="${i?'':'on'}" data-f="${esc(c)}">${esc(c)}</button>`).join('');
  grid.innerHTML=W.map((w,n)=>`<button class="item" data-n="${n}" data-c="${esc(w.category)}"><div class="t"><img loading="lazy" src="${esc(w.image)}" alt="${esc(w.title)}"></div><div class="m"><h4>${esc(w.title)}</h4><small>${esc(w.subtitle)}</small></div></button>`).join('');
  tabs.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    tabs.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
    grid.querySelectorAll('.item').forEach(it=>it.hidden=!(b.dataset.f==='All'||it.dataset.c===b.dataset.f));
  });
}

// lightbox: steps through every image of the visible projects
const lb=document.getElementById('lb'),im=lb.querySelector('img'),cap=lb.querySelector('figcaption');let cur=0;
function show(i){cur=i;const s=slides[i];im.src=s.src;im.alt=s.t;cap.textContent=s.t;lb.classList.remove('zoom');lb.hidden=false;document.body.style.overflow='hidden'}
function step(d){show((cur+d+slides.length)%slides.length)}
function close(){lb.hidden=true;document.body.style.overflow=''}
grid.onclick=e=>{const it=e.target.closest('.item');if(!it)return;
  slides=[];let start=0;
  grid.querySelectorAll('.item:not([hidden])').forEach(el=>{const w=W[+el.dataset.n];if(el===it)start=slides.length;[w.image,...(w.more||[])].forEach(src=>slides.push({src,t:w.title}))});
  show(start)};
im.onclick=()=>lb.classList.toggle('zoom');
lb.querySelector('.x').onclick=close;lb.querySelector('.p').onclick=()=>step(-1);lb.querySelector('.n').onclick=()=>step(1);
lb.onclick=e=>{if(e.target===lb)close()};
addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});

// reveal + skill bars
document.querySelectorAll('.skill i').forEach(i=>i.style.setProperty('--v',i.dataset.v));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

// twinkling stars
const cv=document.getElementById('stars'),cx=cv.getContext('2d');let S=[];
function sz(){cv.width=innerWidth;cv.height=innerHeight;S=Array.from({length:Math.round(innerWidth*innerHeight/14000)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.8+.4,p:Math.random()*6.28,s:Math.random()*.02+.005}))}
function draw(){cx.clearRect(0,0,cv.width,cv.height);for(const s of S){s.p+=s.s;cx.globalAlpha=.35+.65*Math.abs(Math.sin(s.p));cx.fillStyle='#fff';cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.28);cx.fill()}if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(draw)}
sz();draw();addEventListener('resize',sz);
