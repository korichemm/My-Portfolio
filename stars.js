// twinkling stars
const cv=document.getElementById('stars'),cx=cv.getContext('2d');let S=[];
function sz(){cv.width=innerWidth;cv.height=innerHeight;S=Array.from({length:Math.round(innerWidth*innerHeight/14000)},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.8+.4,p:Math.random()*6.28,s:Math.random()*.02+.005}))}
function draw(){cx.clearRect(0,0,cv.width,cv.height);for(const s of S){s.p+=s.s;cx.globalAlpha=.35+.65*Math.abs(Math.sin(s.p));cx.fillStyle='#fff';cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.28);cx.fill()}if(!matchMedia('(prefers-reduced-motion:reduce)').matches)requestAnimationFrame(draw)}
sz();draw();addEventListener('resize',sz);
