// choinka: ~400 gałęzi z igłami, rysowanych od tyłu do przodu; wersja zgaszona i rozświetlona mają tę samą geometrię
const TW=780,TH=1000,CX=390;let GEO=null;
function geo(){if(GEO)return GEO;const r=R(2026),rows=[];const N=33;
  for(let i=0;i<N;i++){const t=1-i/(N-1),y=92+t*668,L0=(24+300*Math.pow(t,.9))*(.86+.2*((t*6.5)%1)),k=6+Math.round(t*9),b=[];
    for(let j=0;j<k;j++){const az=(j+r()*.8)/k*Math.PI*2+i*2.4,d=Math.sin(az),L=L0*(.84+r()*.26),x=Math.cos(az);b.push({t,y:y+(r()-.5)*14,L,d,tx:CX+x*L,ty:y+L*(.26+.25*Math.max(d,-.3))+r()*8,mx:CX+x*L*.55,my:y+L*(.03+.13*Math.max(d,-.4)),s:r()*1e6|0})}
    b.sort((p,q)=>p.d-q.d);rows.push(b)}
  const c=rows.flat().filter(b=>b.d>-.05),pick=(n,md,from,avoid)=>{const o=[];for(let tr=0;tr<9000&&o.length<n;tr++){const b=from[r()*from.length|0],s=.62+r()*.36,x=(1-s)**2*CX+2*s*(1-s)*b.mx+s*s*b.tx,y=(1-s)**2*b.y+2*s*(1-s)*b.my+s*s*b.ty;if(y>105&&![...o,...avoid].some(p=>Math.hypot(p.x-x,p.y-y)<(p.r?md*.8:md)))o.push({x,y,b})}return o};
  const lamps=pick(84,41,c,[]);const balls=pick(40,70,c.filter(b=>b.d>.3),[]).filter(p=>p.y<850).map((p,i)=>({...p,r:(13+r()*6)*(.72+.42*p.b.t),c:i%5}));
  return GEO={rows,lamps,balls}}
function ball(g,x,y,q,c,lit){const P=[[150,20,28],[196,146,62],[150,20,28],[222,226,236],[24,70,58]][c],m=(k,a=1)=>`rgba(${P.map(v=>Math.min(255,v*k)|0)},${a})`;
  g.fillStyle='rgba(2,8,10,.42)';g.beginPath();g.ellipse(x+3,y+5,q*1.05,q*1.05,0,0,7);g.fill();
  g.strokeStyle='rgba(200,170,110,.8)';g.lineWidth=1.3;g.beginPath();g.arc(x,y-q-5,3,0,7);g.stroke();g.fillStyle='#a98849';g.fillRect(x-3.5,y-q-3,7,5);
  g.fillStyle=(()=>{const z=g.createRadialGradient(x-q*.35,y-q*.4,q*.05,x,y,q*1.05);z.addColorStop(0,m(lit?1.75:1.05));z.addColorStop(.35,m(lit?1.12:.62));z.addColorStop(.78,m(lit?.5:.26));z.addColorStop(1,m(lit?.72:.34));return z})();g.beginPath();g.arc(x,y,q,0,7);g.fill();
  g.save();g.beginPath();g.arc(x,y,q,0,7);g.clip();if(lit){g.globalCompositeOperation='lighter';g.fillStyle=rg(g,x+q*.5,y+q*.62,q*.8,[[0,'rgba(255,170,80,.5)'],[1,'rgba(255,170,80,0)']]);g.fillRect(x-q,y-q,2*q,2*q);for(const[a,b]of[[.35,.1],[-.1,.45],[.5,-.3]]){g.fillStyle='rgba(255,226,170,.75)';g.beginPath();g.arc(x+a*q,y+b*q,q*.07,0,7);g.fill()}}
  g.fillStyle=rg(g,x-q*.38,y-q*.42,q*.34,[[0,`rgba(255,255,255,${lit?.95:.5})`],[1,'rgba(255,255,255,0)']]);g.fillRect(x-q,y-q,2*q,2*q);g.restore()}
function treeSprite(lit,snow=0){const[c,g]=mk(TW,TH),G=geo();g.lineCap='round';
  g.fillStyle=lg(g,CX-24,0,CX+24,0,[[0,'#1b1110'],[.45,lit?'#5a3a26':'#33231c'],[1,'#150d0c']]);g.fillRect(CX-19,800,38,170);
  const near=(x,y)=>{let w=0;for(const p of G.lamps){const dx=x-p.x,dy=y-p.y,q=dx*dx+dy*dy;if(q<5000)w+=Math.exp(-q/760)}return Math.min(1.15,w)};
  const needles=(q,x0,y0,x1,y1,mx,my,len,br,step)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(8,L/step|0);
    for(let i=0;i<n;i++){const t=q(),u=1-t,x=u*u*x0+2*u*t*mx+t*t*x1,y=u*u*y0+2*u*t*my+t*t*y1,dx=2*u*(mx-x0)+2*t*(x1-mx),dy=2*u*(my-y0)+2*t*(y1-my),an=Math.atan2(dy,dx),sd=q()<.5?-1:1,sp=(.25+q()*.8)*sd,l=len*(.6+q()*.6),ex=x+Math.cos(an+sp)*l,ey=y+Math.sin(an+sp)*l+l*.12;
      const f=br*(.42+.58*t)*(.55+q()*.75),w=lit?near(ex,ey):0;
      g.strokeStyle=lit?`rgb(${Math.min(255,(17+w*104)*f+w*20)|0},${Math.min(255,(70+w*82)*f+w*14)|0},${Math.min(255,(48+w*20)*f)|0})`:`rgb(${15*f|0},${50*f|0},${50*f|0})`;
      g.lineWidth=1.15+q()*.9;g.beginPath();g.moveTo(x,y);g.lineTo(ex,ey);g.stroke();
      if(snow&&q()<snow*(.2+t*.6)*Math.max(0,br)){g.strokeStyle=`rgba(${lit?226+w*29|0:170},${lit?232-w*26|0:192},${lit?246-w*90|0:226},${.35+q()*.5})`;g.lineWidth=1.8+q()*1.6;g.beginPath();g.moveTo(x+(ex-x)*.3,y+(ey-y)*.3-1);g.lineTo(ex,ey-1);g.stroke()}}};
  G.rows.forEach((row,ri)=>{for(const b of row){const q=R(b.s),br=.36+.64*(b.d*.5+.5);
      g.strokeStyle=lit?'rgba(56,36,24,.9)':'rgba(24,18,18,.9)';g.lineWidth=2.6+b.t*2;g.beginPath();g.moveTo(CX,b.y);g.quadraticCurveTo(b.mx,b.my,b.tx,b.ty);g.stroke();
      const m=5+b.L/26|0;for(let i=0;i<m;i++){const t=.2+.76*(i+q()*.7)/m,u=1-t,x=u*u*CX+2*u*t*b.mx+t*t*b.tx,y=u*u*b.y+2*u*t*b.my+t*t*b.ty,an=Math.atan2(b.ty-b.my,b.tx-b.mx)+(i%2?1:-1)*(.55+q()*.35),l=(16+b.L*.24)*(1.1-t*.6);const x1=x+Math.cos(an)*l,y1=y+Math.sin(an)*l+l*.16;needles(q,x,y,x1,y1,(x+x1)/2,(y+y1)/2-2,12.5,br*(.55+.45*t),.95)}
      needles(q,CX,b.y,b.tx,b.ty,b.mx,b.my,14,br,.85)}
    for(const p of G.balls)if(Math.min(G.rows.length-1,G.rows.findIndex(z=>z.includes(p.b))+3)===ri)ball(g,p.x,p.y+p.r+5,p.r,p.c,lit)});
  // gwiazda: fasetki ze złotego papieru
  const sx=CX,sy=58,A=38,B=15;for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,b=a+Math.PI/5,ra=i%2?B:A,rb=i%2?A:B,k=[1,.62,.9,.5,.74,.44,.66,.56,.95,.7][i]*(lit?1:.42);g.fillStyle=`rgb(${Math.min(255,268*k)|0},${Math.min(255,205*k)|0},${116*k|0})`;g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a)*ra,sy+Math.sin(a)*ra);g.lineTo(sx+Math.cos(b)*rb,sy+Math.sin(b)*rb);g.closePath();g.fill()}
  return c}
// prezenty
function bow(g,x,y,s,c,seed){const q=R(seed),m=k=>`rgb(${c.map(v=>Math.min(255,v*k)|0)})`;g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(x,y+s*.12,s*.95,s*.24,0,0,7);g.fill();
  for(const sd of[-1,1]){g.fillStyle=m(.62);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+sd*s*.35,y+s*.2,x+sd*s*(.62+q()*.2),y+s*.62);g.lineTo(x+sd*s*.52,y+s*.52);g.lineTo(x+sd*s*.36,y+s*.66);g.quadraticCurveTo(x+sd*s*.2,y+s*.3,x,y);g.fill()}
  const lp=(a,l,w,k)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=(()=>{const z=g.createLinearGradient(0,-w,0,w);z.addColorStop(0,m(1.45*k));z.addColorStop(.45,m(.95*k));z.addColorStop(1,m(.45*k));return z})();g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.35,-w*1.25,l*1.02,-w*1.1,l,0);g.bezierCurveTo(l*1.02,w*.9,l*.35,w*.8,0,0);g.fill();g.fillStyle=(()=>{const z=g.createLinearGradient(l*.4,0,l*.9,0);z.addColorStop(0,m(.42*k));z.addColorStop(1,m(.72*k));return z})();g.beginPath();g.ellipse(l*.62,w*.06,l*.25,w*.2,-.08,0,7);g.fill();g.strokeStyle=m(1.7*k);g.globalAlpha=.55;g.lineWidth=s*.022;g.beginPath();g.moveTo(l*.1,-w*.2);g.bezierCurveTo(l*.4,-w*1.05,l*.95,-w*.95,l*.98,-w*.1);g.stroke();g.restore()};
  lp(-Math.PI+.12,s*.98,s*.4,.82);lp(-.12,s*.98,s*.4,.82);lp(-Math.PI+.72,s*.84,s*.36,1);lp(-.72,s*.84,s*.36,1);lp(-Math.PI/2-.28,s*.6,s*.27,1.08);lp(-Math.PI/2+.3,s*.58,s*.27,1.02);
  g.fillStyle=(()=>{const z=g.createRadialGradient(x-s*.06,y-s*.1,1,x,y,s*.22);z.addColorStop(0,m(1.6));z.addColorStop(1,m(.6));return z})();g.beginPath();g.ellipse(x,y-s*.03,s*.19,s*.16,0,0,7);g.fill()}
function gift(o){const{w,h,d,paper,rib,pat,seed=1,side=1,bw=.3,rw=.13}=o,S=2,pad=40,top=d*.42,sh=d*.5,Wd=w+sh+pad*2,Hd=h+top+w*bw*1.1+pad*1.5,[c,g]=mk(Wd*S,Hd*S);g.scale(S,S);const x=side>0?pad:pad+sh,y=Hd-pad-h,q=R(seed),dx=side*sh;
  const face=(pts,shade)=>{g.save();g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();shade();g.restore()},m=(k,a=paper)=>`rgb(${a.map(v=>Math.min(255,v*k)|0)})`;
  const F=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],T=[[x,y],[x+w,y],[x+w+dx,y-top],[x+dx,y-top]],E=side>0?[[x+w,y],[x+w+dx,y-top],[x+w+dx,y+h-top],[x+w,y+h]]:[[x,y],[x+dx,y-top],[x+dx,y+h-top],[x,y+h]];
  const pt=(k,X0,Y0,W0,H0,skew=0)=>{g.fillStyle=pat?.c?`rgba(${pat.c},${k})`:'transparent';if(pat?.k==='dots')for(let i=0,yy=Y0+7;yy<Y0+H0;yy+=15,i++)for(let xx=X0+(i%2?4:12);xx<X0+W0+40;xx+=17){g.beginPath();g.arc(xx+skew*(Y0+H0-yy),yy,2,0,7);g.fill()}
    if(pat?.k==='stripes')for(let xx=X0-60;xx<X0+W0+60;xx+=15){g.beginPath();g.moveTo(xx,Y0+H0);g.lineTo(xx+5.500,Y0+H0);g.lineTo(xx+5.500+skew*H0,Y0);g.lineTo(xx+skew*H0,Y0);g.fill()}
    if(pat?.k==='sprig'){g.strokeStyle=`rgba(${pat.c},${k})`;g.lineWidth=1.1;for(let i=0,yy=Y0+15;yy<Y0+H0+10;yy+=26,i++)for(let xx=X0+(i%2?8:24);xx<X0+W0+20;xx+=33){const a=q()*6.3;g.save();g.translate(xx,yy);g.rotate(a);g.beginPath();g.moveTo(-8,0);g.lineTo(8,0);for(let z=-6;z<7;z+=3.2){g.moveTo(z,0);g.lineTo(z+3.2,-4);g.moveTo(z,0);g.lineTo(z+3.2,4)}g.stroke();g.restore()}}};
  const rx=x+w*(.5-rw/2),R1=k=>m(k,rib);
  face(F,()=>{g.fillStyle=lg(g,0,y,0,y+h,[[0,m(1.02)],[1,m(.5)]]);g.fillRect(x,y,w,h);pt(.62,x,y,w,h);g.fillStyle=lg(g,x,0,x+w,0,[[0,'rgba(0,0,0,.2)'],[.25,'rgba(0,0,0,0)'],[.8,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.16)']]);g.fillRect(x,y,w,h);
    g.fillStyle=lg(g,rx,0,rx+w*rw,0,[[0,R1(.62)],[.3,R1(1.25)],[.6,R1(.85)],[1,R1(.55)]]);g.fillRect(rx,y,w*rw,h);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(rx+w*rw,y,2,h);g.fillRect(rx-1.5,y,1.5,h);g.fillStyle=lg(g,0,y,0,y+h,[[0,'rgba(255,190,110,.16)'],[.5,'rgba(0,0,0,0)'],[1,'rgba(4,8,20,.42)']]);g.fillRect(x,y,w,h)});
  face(E,()=>{g.fillStyle=lg(g,0,y-top,0,y+h,[[0,m(.62)],[1,m(.26)]]);g.fillRect(x-sh-5,y-top,w+sh*2+10,h+top);const ex=(E[0][0]+E[1][0])/2,rq=sh*.2;g.fillStyle=R1(.5);g.beginPath();g.moveTo(ex-rq/2,y-top/2+2);g.lineTo(ex+rq/2,y-top/2-2);g.lineTo(ex+rq/2,y+h-top/2);g.lineTo(ex-rq/2,y+h-top/2+2);g.fill()});
  face(T,()=>{g.fillStyle=lg(g,x,y,x+dx,y-top,[[0,m(1.38)],[1,m(.95)]]);g.fillRect(x-sh,y-top,w+sh*2,top);pt(.75,x-sh,y-top,w+sh*2,top,dx/top);g.fillStyle=R1(1.15);g.beginPath();g.moveTo(rx,y);g.lineTo(rx+w*rw,y);g.lineTo(rx+w*rw+dx,y-top);g.lineTo(rx+dx,y-top);g.fill();g.fillStyle=R1(1);g.beginPath();g.moveTo(x+dx*.4,y-top*.4);g.lineTo(x+w+dx*.4,y-top*.4);g.lineTo(x+w+dx*.62,y-top*.62);g.lineTo(x+dx*.62,y-top*.62);g.fill()});
  g.strokeStyle='rgba(255,236,206,.32)';g.lineWidth=1;g.beginPath();g.moveTo(...T[0]);g.lineTo(...T[1]);g.stroke();
  bow(g,x+w/2+dx/2,y-top/2-w*bw*.1,Math.min(w*bw*1.35,62),rib,seed+3);return{c,ax:(x+w/2)*S,ay:(y+h)*S}}
const RED=[152,24,34],KR=[176,134,92],GR=[22,74,56],NV=[32,50,104],IV=[226,216,198],GD=[214,166,84],WH=[236,232,226],WN=[112,20,44];
const GIFTS=[{w:150,h:96,d:90,paper:RED,rib:GD,pat:{k:'sprig',c:'240,206,150'},seed:1},{w:104,h:104,d:76,paper:KR,rib:RED,seed:2,side:-1},{w:92,h:66,d:66,paper:GR,rib:WH,pat:{k:'dots',c:'236,226,196'},seed:3},{w:128,h:58,d:84,paper:IV,rib:GR,pat:{k:'stripes',c:'168,40,48'},seed:4,side:-1},{w:78,h:128,d:58,paper:NV,rib:GD,pat:{k:'dots',c:'236,206,140'},seed:5},{w:72,h:58,d:52,paper:GD,rib:WN,seed:6,side:-1},{w:112,h:82,d:74,paper:WN,rib:IV,pat:{k:'stripes',c:'214,166,84'},seed:7},{w:64,h:64,d:46,paper:IV,rib:RED,pat:{k:'sprig',c:'34,86,64'},seed:8},{w:88,h:48,d:60,paper:KR,rib:GR,pat:{k:'sprig',c:'246,238,220'},seed:9,side:-1},{w:56,h:44,d:40,paper:RED,rib:WH,pat:{k:'dots',c:'250,236,220'},seed:10}];
