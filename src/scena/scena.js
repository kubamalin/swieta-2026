// Nagłówek: choinka, na której zapalają się lampki, i prezenty, których przybywa. p = 0..1
(()=>{
const base=document.currentScript.dataset.base||'',M=window.SCENA_META;
const POS=[[330,1012],[572,1004],[446,1044],[672,1040],[226,1000],[560,1066],[142,1046],[748,1010],[338,1074],[664,1082]],ORD=[0,1,2,3,4,5,6,7,8,9];
const rnd=(s=>()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296})(77);
// kolejność zapalania: każda następna lampka jak najdalej od już zapalonych, więc nawet kilka jest równo rozłożonych
const order=[M.lamps.findIndex(l=>l[1]>560)];while(order.length<M.lamps.length){let b=-1,bd=-1;M.lamps.forEach((l,i)=>{if(order.includes(i))return;const d=Math.min(...order.map(j=>Math.hypot(l[0]-M.lamps[j][0],l[1]-M.lamps[j][1])));if(d>bd){bd=d;b=i}});order.push(b)}
const COL={cieple:[[255,196,112]],kolor:[[255,196,112],[255,86,70],[92,170,255],[255,196,112],[88,220,130]]};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
window.scena=(host,kind,opt={})=>{
  host.classList.add('scn','scn-'+kind);
  host.innerHTML=`<img class="bg" alt="" src="${base}${kind}.webp"><canvas class="sn"></canvas><div class="st"><div class="aura"></div><div class="sh"></div><div class="sg"></div><img class="t" alt="" src="${base}t0.webp"><img class="t l" alt="" src="${base}t1.webp"><canvas class="la" width="780" height="1000"></canvas>${POS.map(([x,y],i)=>{const g=M.gifts[i];return`<div class="gf" style="z-index:${y};left:${(x-g.ax*.54)/9}%;top:${(y-g.ay*.54)/10.9}%;width:${g.w*.54/9}%"><img alt="" src="${base}g${i}.webp"></div>`}).join('')}</div>`;
  const la=host.querySelector('.la'),c=la.getContext('2d'),sn=host.querySelector('.sn'),s=sn.getContext('2d'),gf=[...host.querySelectorAll('.gf')];
  let p=0,cols=COL[opt.kolor?'kolor':'cieple'],lv=new Float32Array(M.lamps.length),first=true,vis=true,raf=0,last=0;
  const spr={};const sprite=q=>spr[q]??=(()=>{const z=document.createElement('canvas');z.width=z.height=128;const k=z.getContext('2d'),g=k.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,`rgba(${q},.95)`);g.addColorStop(.09,`rgba(${q},.62)`);g.addColorStop(.28,`rgba(${q},.2)`);g.addColorStop(1,`rgba(${q},0)`);k.fillStyle=g;k.fillRect(0,0,128,128);return z})();
  const fl=Array.from({length:46},()=>({x:rnd(),y:rnd(),r:.5+rnd()**2*1.9,v:.018+rnd()*.03,a:rnd()*7}));
  const draw=t=>{c.clearRect(0,0,780,1000);c.globalCompositeOperation='lighter';M.lamps.forEach(([x,y,d],i)=>{const v=lv[i];if(v<.01){c.globalAlpha=.5;c.fillStyle='#3a3426';c.beginPath();c.arc(x,y,3,0,7);c.fill();return}
      const q=cols[i%cols.length],tw=v*(.8+.2*Math.sin(t/900+i*2.3)),R=46+d*10;c.globalAlpha=tw;c.drawImage(sprite(q.join()),x-R,y-R,2*R,2*R);c.globalAlpha=Math.min(1,tw*1.1);c.fillStyle='#fff6e2';c.beginPath();c.arc(x,y,4.6+d,0,7);c.fill()});
      if(kind!=='zloto'){const w=sn.width,h=sn.height;s.clearRect(0,0,w,h);s.fillStyle='#fff';const k=w/host.clientWidth;for(const f of fl){if(kind==='salon'&&f.r>1.5)continue;const y=((f.y+t/1000*f.v)%1)*h,x=((f.x+Math.sin(t/2600+f.a)*.012+1)%1)*w;if(kind==='salon'){const b=host.querySelector('.bg'),W=host.clientWidth,H=host.clientHeight,z=Math.max(W/2000,H/840),ox=(W-2000*z)*(opt.fx??1);const wx=(ox+(905+f.x*380)*z)*k,wy=f.y;s.globalAlpha=.34;s.beginPath();s.arc(wx,(((f.y+t/1000*f.v*1.4)%1)*480*z+(H-840*z))*k,f.r*k*.9,0,7);s.fill()}else{s.globalAlpha=.25+f.r*.28;s.beginPath();s.arc(x,y,f.r*k,0,7);s.fill()}}}};
  const loop=t=>{raf=0;if(!vis||!host.offsetParent)return;if(t-last>45){last=t;const n=Math.ceil(p*M.lamps.length-1e-6);order.forEach((i,k)=>{const to=k<n?1:0;lv[i]+=(to-lv[i])*(first?1:.12)});first=false;draw(t)}if(!still)raf=requestAnimationFrame(loop)};
  const size=()=>{const d=Math.min(2,devicePixelRatio||1);sn.width=host.clientWidth*d;sn.height=host.clientHeight*d;kick()};
  const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  new ResizeObserver(size).observe(host);new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()}).observe(host);document.addEventListener('visibilitychange',kick);
  return{set(v){p=Math.max(0,Math.min(1,v||0));host.style.setProperty('--lit',Math.pow(p,.8));host.setAttribute('role','img');host.setAttribute('aria-label',`Choinka: świeci ${Math.ceil(p*M.lamps.length-1e-6)} z ${M.lamps.length} lampek, prezentów: ${Math.ceil(p*POS.length-1e-6)}`);const n=Math.ceil(p*POS.length-1e-6);gf.forEach((g,i)=>g.classList.toggle('on',ORD.indexOf(i)<n));if(still)first=true;kick()},kolor(k){cols=COL[k?'kolor':'cieple'];kick()},kick}};
})();
