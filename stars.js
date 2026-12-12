// Smooth star field: stars are drawn once into 3 layers; only opacity/transform animate (CSS, GPU)
(function(){
  const host=document.getElementById('stars');if(!host)return;
  const box=document.createElement('div');box.id='stars';box.setAttribute('aria-hidden','true');host.replaceWith(box);
  let lastW=0;
  function sparkle(c,x,y,r){c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill()}
  function build(){
    lastW=innerWidth;box.innerHTML='';
    const w=innerWidth,h=Math.max(innerHeight,screen.height||0)+30,dpr=Math.min(devicePixelRatio||1,2),area=w*h;
    [[Math.max(34,area/9000),[.5,1.5],0],[Math.max(14,area/26000),[1,2.2],.12],[Math.max(7,area/70000),[5,10],1]].forEach(([n,[a,b],sp],i)=>{
      const cv=document.createElement('canvas');cv.width=w*dpr;cv.height=h*dpr;cv.className='sl l'+i;cv.style.height=h+'px';
      const c=cv.getContext('2d');c.scale(dpr,dpr);c.fillStyle='#fff';
      for(let k=0;k<n;k++){const x=Math.random()*w,y=Math.random()*h,r=a+Math.random()*(b-a);
        if(sp===1||(sp>0&&Math.random()<sp)){sparkle(c,x,y,sp===1?r:r*2.2)}else{c.beginPath();c.arc(x,y,r,0,6.283);c.fill()}}
      box.appendChild(cv)});
  }
  build();
  addEventListener('resize',()=>{if(Math.abs(innerWidth-lastW)>40)build()});
})();
