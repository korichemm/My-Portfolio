const root=document.getElementById('proj');
const esc=t=>String(t||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
const slug=new URLSearchParams(location.search).get('p');
fetch('projects.json').then(r=>r.json()).then(all=>{
  const L=all.filter(p=>p.slug),i=L.findIndex(p=>p.slug===slug),p=L[i];
  if(!p){root.innerHTML='<h1 class="big">Project not found</h1><a class="btn" href="index.html#work">Back to work</a>';return}
  document.title=p.title+' | Koriche Mohamed';
  const imgs=p.pages||[p.image,...(p.more||[])];
  const blocks=[['The client and the project',p.client],['Target audience and sales channel',p.audience],['What the design needs to achieve',p.goal],['Proposed design direction',p.direction]].filter(b=>b[1]);
  const pr=L[(i-1+L.length)%L.length],nx=L[(i+1)%L.length];
  root.innerHTML=`<p class="eyebrow">${esc(p.category)}</p><h1 class="big">${esc(p.title)}</h1><p class="lead">${esc(p.subtitle)}</p>
  <div class="pgal">${imgs.map(s=>`<a href="${esc(s)}" target="_blank" rel="noopener"><img src="${esc(s)}" alt="${esc(p.title)}"></a>`).join('')}</div>
  <div class="story">${blocks.map(b=>`<div class="card"><h3>${esc(b[0])}</h3><p>${esc(b[1])}</p></div>`).join('')}</div>
  
  <div class="pn"><a class="btn ghost" href="project.html?p=${encodeURIComponent(pr.slug)}">\u2190 ${esc(pr.title)}</a><a class="btn" href="index.html#work">All work</a><a class="btn ghost" href="project.html?p=${encodeURIComponent(nx.slug)}">${esc(nx.title)} \u2192</a></div>`;
}).catch(()=>{root.innerHTML='<p>Could not load projects.json.</p>'});

// lay out images by shape: wide ones span the row, a lone last square is centered
document.addEventListener('load',()=>{},true);
const lay=()=>{const g=document.querySelector('.pgal');if(!g)return;const a=[...g.children];if(!a.every(x=>x.firstChild.complete))return;
  a.forEach(x=>x.classList.toggle('wide',x.firstChild.naturalWidth/x.firstChild.naturalHeight>1.5));
  const sq=a.filter(x=>!x.classList.contains('wide'));a.forEach(x=>x.classList.remove('solo'));if(sq.length%2)sq[sq.length-1].classList.add('solo')};
document.addEventListener('load',e=>{if(e.target.tagName==='IMG')lay()},true);
