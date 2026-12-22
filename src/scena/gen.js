const W=2000,H=840;
function R(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const mk=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const lg=(g,x0,y0,x1,y1,st)=>{const q=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const rg=(g,x,y,r,st)=>{const q=g.createRadialGradient(x,y,0,x,y,r);st.forEach(([o,c])=>q.addColorStop(o,c));return q};
const glow=(g,x,y,r,c,a=1)=>{g.save();g.globalAlpha=a;g.globalCompositeOperation='lighter';g.fillStyle=rg(g,x,y,r,[[0,c],[.25,c.replace(/[\d.]+\)$/,m=>parseFloat(m)*.42+')')],[1,c.replace(/[\d.]+\)$/,'0)')]]);g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
const blurred=(g,px,draw,op='source-over',a=1)=>{const[c,k]=mk();draw(k);g.save();g.filter=`blur(${px}px)`;g.globalAlpha=a;g.globalCompositeOperation=op;g.drawImage(c,0,0);g.restore()};
const grain=(g,amt=7)=>{const d=g.getImageData(0,0,W,H),r=R(9);for(let i=0;i<d.data.length;i+=4){const n=(r()+r()-1)*amt;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}g.putImageData(d,0,0)};
const toBg=(g,from=.8)=>{g.fillStyle=lg(g,0,H*from,0,H,[[0,'rgba(10,20,48,0)'],[.55,'rgba(10,20,48,.55)'],[1,'rgba(10,20,48,1)']]);g.fillRect(0,0,W,H)};
const dimLeft=(g,a=.5)=>{g.fillStyle=lg(g,0,0,W*.75,0,[[0,`rgba(5,10,28,${a})`],[1,'rgba(5,10,28,0)']]);g.fillRect(0,0,W,H)};
const vn=seed=>{const r=R(seed),p=Array.from({length:2048},r);return x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return p[i&2047]*(1-u)+p[(i+1)&2047]*u}};
const fbm=(n,x)=>n(x)*.5+n(x*2.1+7)*.25+n(x*4.3+3)*.13+n(x*8.7)*.07+n(x*17)*.05;
const stars=(g,n,ymax,seed)=>{const r=R(seed);for(let i=0;i<n;i++){const x=r()*W,y=r()**1.5*ymax,s=r()**5*1.9+.5;g.fillStyle=`rgba(${215+r()*40|0},${225+r()*25|0},255,${.25+r()*.65})`;g.beginPath();g.arc(x,y,s,0,7);g.fill();if(s>1.8)glow(g,x,y,12,'rgba(200,220,255,.5)')}};
// świerk z setek gałązek, nie z trójkątów
function spruce(g,x,base,h,{dark=[10,24,30],lit=[40,70,80],snow=0,seed=1,wide=.2}={}){
  const r=R(seed),n=Math.max(34,h/5.5|0),lean=(r()-.5)*h*.02;g.save();g.lineCap='round';
  g.strokeStyle=`rgb(${dark.map(v=>v*.7|0)})`;g.lineWidth=Math.max(1,h*.008);g.beginPath();g.moveTo(x+lean,base-h);g.lineTo(x,base);g.stroke();
  for(let i=0;i<n;i++){const t=(i+.5)/n,y=base-h*(1-t*.95),cx=x+lean*(1-t),tier=.78+.3*((t*(5+h/90))%1);
    for(const sd of r()<.5?[-1,1]:[1,-1]){const L=h*wide*Math.pow(t,.8)*tier*(.72+r()*.45)+h*.008,dr=.34+r()*.3,m=Math.max(4,L/(h*.0075)|0);
      for(let k=0;k<=m;k++){const s=k/m,px=cx+sd*L*s,py=y+L*dr*Math.pow(s,1.3),q=1-s*.5,ln=h*(.026+r()*.026)*q*(.65+t*.6),f=Math.min(1,.1+s*.6+r()*.35);
        g.strokeStyle=`rgb(${dark.map((v,j)=>v+(lit[j]-v)*f*.8|0)})`;g.lineWidth=Math.max(1,h*.0062);g.beginPath();g.moveTo(px,py);g.lineTo(px+sd*ln*(.25+r()*.5),py+ln*(.6+r()*.5));g.stroke();
        if(snow&&r()<snow*(.3+s*.6)){g.strokeStyle=`rgba(${190+r()*45|0},${210+r()*30|0},246,${.3+r()*.5})`;g.lineWidth=Math.max(1,h*.007*(.6+r()*.7));g.beginPath();g.moveTo(px-sd*ln*.3,py-h*.003);g.lineTo(px+sd*ln*.4,py+ln*.2);g.stroke()}}}}
  g.restore()}
const forest=(g,{n,h,hv,base,seed,x0=0,x1=W,...o})=>{const r=R(seed),v=[];for(let i=0;i<n;i++)v.push([x0+(i+r()*.9)/n*(x1-x0),h*(1-hv+r()*hv*2),r()]);v.sort((a,b)=>a[1]-b[1]);v.forEach(([x,hh,q],i)=>spruce(g,x,base(x)+q*10,hh,{...o,seed:seed*100+i}))};
const fog=(g,y,h,c,a,seed)=>{blurred(g,34,k=>{const r=R(seed);for(let i=0;i<46;i++){k.fillStyle=`rgba(${c},${.05+r()*.13})`;k.beginPath();k.ellipse(r()*W,y+(r()-.5)*h,140+r()*330,h*(.12+r()*.28),0,0,7);k.fill()}},'source-over',a)};

const S={};
// 1. choinka z rozmytych lampek
S.bokeh=()=>{const[c,g]=mk();g.fillStyle=lg(g,0,0,W,H,[[0,'#070d22'],[.5,'#0d1531'],[1,'#1a1626']]);g.fillRect(0,0,W,H);
  glow(g,1470,470,900,'rgba(150,84,36,.34)');glow(g,1470,700,620,'rgba(190,96,34,.25)');
  const r=R(21);// dalekie światła pokoju i okna
  blurred(g,10,k=>{for(let i=0;i<34;i++){const x=r()*W,y=60+r()*620,q=22+r()*60;k.fillStyle=`rgba(${[[255,176,92],[255,120,90],[120,160,255]][r()*2.6|0]},${.03+r()*.08})`;k.beginPath();k.arc(x,y,q,0,7);k.fill()}},'lighter');
  blurred(g,13,k=>{spruce(k,1470,800,760,{dark:[7,22,20],lit:[30,62,42],wide:.36,seed:5})});
  blurred(g,7,k=>{spruce(k,1470,800,750,{dark:[8,26,22],lit:[36,74,48],wide:.34,seed:6})},'source-over',.75);
  g.save();g.globalCompositeOperation='lighter';g.fillStyle=rg(g,1470,780,520,[[0,'rgba(255,150,70,.16)'],[1,'rgba(255,150,70,0)']]);g.fillRect(900,640,1140,200);g.restore();
  dimLeft(g,.35);toBg(g,.84);grain(g,6);return c};
// 2. chatka w zimowym lesie
S.chatka=()=>{const[c,g]=mk();g.fillStyle=lg(g,0,0,0,H,[[0,'#050b20'],[.35,'#0d2148'],[.62,'#2a4a78'],[.78,'#5c7ba3']]);g.fillRect(0,0,W,H);stars(g,420,430,4);
  glow(g,1130,190,520,'rgba(150,185,235,.34)');glow(g,1130,190,120,'rgba(235,242,255,.75)');g.fillStyle='rgba(246,249,255,.96)';g.beginPath();g.arc(1130,190,27,0,7);g.fill();
  const n=vn(8),rid=(y,a,f,o)=>x=>y-fbm(n,x*f+o)*a;
  forest(g,{n:90,h:170,hv:.3,base:rid(600,40,.002,1),seed:11,dark:[52,84,124],lit:[78,112,152]});fog(g,560,150,'140,172,212',.9,1);
  forest(g,{n:52,h:255,hv:.32,base:rid(640,40,.002,9),seed:12,dark:[27,54,88],lit:[56,90,128],snow:.12});fog(g,620,140,'128,162,206',.85,2);
  // śnieżna polana
  const gr=x=>672-fbm(n,x*.0016+30)*70;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6)g.lineTo(x,gr(x));g.lineTo(W,H);g.fillStyle=lg(g,0,610,0,H,[[0,'#a9c0e0'],[.4,'#6f8fbd'],[1,'#22406f']]);g.fill();
  const hx=1410,hy=gr(1410)+16;
  forest(g,{n:7,h:330,hv:.2,base:gr,seed:14,x0:1500,x1:1990,dark:[13,32,54],lit:[42,76,104],snow:.42});forest(g,{n:3,h:300,hv:.2,base:gr,seed:15,x0:1130,x1:1300,dark:[14,34,56],lit:[44,78,106],snow:.4});
  // chatka
  blurred(g,16,k=>{const r=R(3);for(let i=0;i<26;i++){const t=i/26;k.fillStyle=`rgba(205,215,235,${.2*(1-t)})`;k.beginPath();k.arc(hx+62+Math.sin(t*5)*22+t*70,hy-150-t*230,9+t*34,0,7);k.fill()}});
  g.fillStyle='#2a1d1c';g.fillRect(hx-88,hy-86,176,92);for(let i=0;i<9;i++){g.fillStyle=i%2?'#35251f':'#241817';g.fillRect(hx-88,hy-86+i*10.3,176,5)}
  g.fillStyle='#211716';g.beginPath();g.moveTo(hx-92,hy-84);g.lineTo(hx,hy-158);g.lineTo(hx+92,hy-84);g.fill();g.fillStyle='#4b3b3b';g.fillRect(hx+46,hy-164,21,44);g.fillStyle='#e6eefb';g.beginPath();g.ellipse(hx+56,hy-165,15,6,0,0,7);g.fill();
  g.beginPath();g.moveTo(hx-116,hy-72);g.quadraticCurveTo(hx-60,hy-122,hx,hy-174);g.quadraticCurveTo(hx+60,hy-122,hx+116,hy-72);g.quadraticCurveTo(hx+104,hy-62,hx+92,hy-74);g.quadraticCurveTo(hx+50,hy-112,hx,hy-146);g.quadraticCurveTo(hx-50,hy-112,hx-92,hy-74);g.quadraticCurveTo(hx-104,hy-62,hx-116,hy-72);g.fillStyle=lg(g,0,hy-174,0,hy-62,[[0,'#eef4ff'],[1,'#9db5d8']]);g.fill();
  const win=(x,y,w,h)=>{g.fillStyle=lg(g,0,y,0,y+h,[[0,'#ffe7ae'],[1,'#ffab4a']]);g.fillRect(x,y,w,h);g.fillStyle='#3a2418';g.fillRect(x+w/2-1.2,y,2.4,h);g.fillRect(x,y+h/2-1.2,w,2.4)};win(hx-66,hy-62,34,34);win(hx+32,hy-62,34,34);win(hx-9,hy-118,18,18);g.fillStyle='#160e0c';g.fillRect(hx-15,hy-52,30,56);g.fillStyle='#ffc774';g.fillRect(hx-6,hy-44,12,12);
  glow(g,hx-49,hy-45,150,'rgba(255,170,74,.6)');glow(g,hx+49,hy-45,150,'rgba(255,170,74,.6)');glow(g,hx,hy-109,70,'rgba(255,170,74,.5)');
  blurred(g,12,k=>{k.fillStyle='rgba(255,176,86,.6)';k.beginPath();k.moveTo(hx-64,hy+4);k.lineTo(hx-34,hy+4);k.lineTo(hx-56,hy+92);k.lineTo(hx-150,hy+92);k.fill();k.beginPath();k.moveTo(hx+34,hy+4);k.lineTo(hx+64,hy+4);k.lineTo(hx+150,hy+92);k.lineTo(hx+56,hy+92);k.fill()},'lighter',.75);
  blurred(g,5,k=>{k.fillStyle='#cfdff5';k.beginPath();k.ellipse(hx,hy+9,125,9,0,0,7);k.fill()},'source-over',.7);
  spruce(g,1640,gr(1640)+44,360,{dark:[9,27,42],lit:[36,70,86],snow:.45,wide:.23,seed:77});
  fog(g,700,70,'150,180,220',.45,3);
  forest(g,{n:5,h:560,hv:.18,base:()=>H+70,seed:16,x0:-60,x1:620,dark:[5,13,27],lit:[18,38,58],snow:.2});spruce(g,1965,H+90,640,{dark:[5,13,27],lit:[18,38,58],snow:.2,seed:5});
  dimLeft(g,.45);toBg(g,.8);grain(g,6);return c};
// 3. zorza
S.zorzaT=()=>{const[c,g]=mk();g.fillStyle=lg(g,0,0,0,H,[[0,'#040a1e'],[.5,'#0a1f45'],[.8,'#16406a']]);g.fillRect(0,0,W,H);stars(g,620,560,31);grain(g,4);return c};
S.zorzaA=()=>{const[c,g]=mk();const cur=(seed,y0,amp,hh,cols,a,xw)=>{const n=vn(seed),m=vn(seed+50);blurred(g,5,k=>{k.globalCompositeOperation='lighter';for(let x=-20;x<W+20;x+=3){const b=y0+(fbm(n,x*.0021)-.5)*amp+(fbm(n,x*.011+40)-.5)*46,ray=.35+fbm(m,x*.03)*.55+Math.pow(fbm(m,x*.12+9),2)*.7,env=Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(x-xw[0])/(xw[1]-xw[0]))))),.6),h=hh*(.55+fbm(m,x*.012+20)*.9),al=a*ray*env;
      k.fillStyle=lg(k,0,b+16,0,b-h,[[0,`rgba(${cols[0]},0)`],[.07,`rgba(${cols[0]},${al})`],[.32,`rgba(${cols[1]},${al*.55})`],[.7,`rgba(${cols[2]},${al*.24})`],[1,`rgba(${cols[2]},0)`]]);k.fillRect(x,b-h,4.2,h+16)}},'lighter')};
  cur(3,520,250,430,['120,255,190','50,220,160','130,90,230'],.42,[260,2150]);cur(17,430,210,380,['110,245,200','60,190,190','170,80,210'],.26,[-200,1500]);
  blurred(g,60,k=>{k.fillStyle='rgba(70,230,165,.2)';k.beginPath();k.ellipse(1300,470,760,110,-.08,0,7);k.fill()},'lighter');return c};
S.zorzaL=()=>{const[c,g]=mk();const n=vn(61),mt=(y,a,f,o,top,bot,sn)=>{const e=x=>y-Math.pow(fbm(n,x*f+o),1.7)*a;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=2)g.lineTo(x,e(x));g.lineTo(W,H);g.fillStyle=lg(g,0,y-a*.6,0,y+30,[[0,top],[1,bot]]);g.fill();
    g.save();g.clip();const r=R(o*7+1);g.lineWidth=1.3;for(let i=0;i<sn;i++){const x=r()*W,y0=e(x),l=20+r()*120,s=e(x+3)-e(x-3)>0;g.strokeStyle=s?`rgba(4,12,32,${.05+r()*.12})`:`rgba(190,240,232,${.03+r()*.1})`;g.beginPath();g.moveTo(x,y0+r()*90);g.lineTo(x+(s?1:-1)*l*.6,y0+l+r()*70);g.stroke()}g.restore()};
  mt(690,560,.0021,3,'#7ba6bd','#2b5575',5200);fog(g,640,110,'110,190,190',.55,7);mt(720,280,.0034,12,'#3f6c8b','#1b3f60',3000);fog(g,680,80,'100,180,185',.5,8);
  forest(g,{n:80,h:130,hv:.4,base:x=>742-fbm(n,x*.003)*40,seed:41,dark:[8,26,42],lit:[26,60,70],snow:.1});
  g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6)g.lineTo(x,758-fbm(n,x*.0018+70)*44);g.lineTo(W,H);g.fillStyle=lg(g,0,715,0,H,[[0,'#7fb3bd'],[1,'#1a3c5e']]);g.fill();
  forest(g,{n:6,h:330,hv:.3,base:()=>H+20,seed:44,x0:1460,x1:2020,dark:[4,13,26],lit:[18,46,54],snow:.28});forest(g,{n:4,h:230,hv:.3,base:()=>H+10,seed:45,x0:-30,x1:330,dark:[4,13,26],lit:[18,46,54],snow:.25});
  toBg(g,.86);return c};
// 4. gałązki z lampkami z bliska
const BUL=[];S.galazki=()=>{const[c,g]=mk();g.fillStyle=lg(g,0,0,W,H,[[0,'#060c20'],[1,'#121a38']]);g.fillRect(0,0,W,H);glow(g,1500,250,900,'rgba(120,74,40,.4)');
  const r=R(77);blurred(g,6,k=>{for(let i=0;i<46;i++){const x=300+r()*1800,y=r()*760,q=18+r()*46;k.fillStyle=`rgba(${[[255,178,96],[255,140,84],[255,214,150]][r()*3|0]},${.04+r()*.13})`;k.beginPath();k.arc(x,y,q,0,7);k.fill()}},'lighter');
  const br=(p0,p1,p2,len,seed,bl,sh)=>{const q=R(seed),B=(t,a)=>(1-t)*(1-t)*p0[a]+2*t*(1-t)*p1[a]+t*t*p2[a],L=Math.hypot(p2[0]-p0[0],p2[1]-p0[1]);
    const draw=k=>{k.lineCap='round';const N=L*1.9|0;for(let pass=0;pass<3;pass++)for(let i=0;i<N;i++){const t=q()*.99+.005,x=B(t,0),y=B(t,1),dx=B(t+.004,0)-x,dy=B(t+.004,1)-y,an=Math.atan2(dy,dx),sd=q()<.5?-1:1,sp=(.32+q()*.75)*sd*(pass===2?.75:1),l=len*(.65+q()*.5)*(1-Math.pow(t,3)*.55),ex=x+Math.cos(an+sp)*l,ey=y+Math.sin(an+sp)*l+l*.1;
        let w=0;for(const b of BUL){const d=Math.hypot(ex-b[0],ey-b[1]);w+=Math.exp(-d*d/16000)}w=Math.min(1,w);const f=[.34,.62,1][pass]*(.7+q()*.5)*sh;
        k.strokeStyle=`rgb(${Math.min(255,(20+w*150)*f)|0},${Math.min(255,(62+w*96)*f)|0},${Math.min(255,(52+w*24)*f)|0})`;k.lineWidth=2.1+q()*1.5;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+Math.cos(an+sp*.7)*l*.5,y+Math.sin(an+sp*.7)*l*.5,ex,ey);k.stroke();
        if(pass===2&&q()<.17){k.strokeStyle=`rgba(${226+w*29|0},${236-w*20|0},${250-w*80|0},${.3+q()*.45})`;k.lineWidth=1.6;k.beginPath();k.moveTo(x+(ex-x)*.55,y+(ey-y)*.55);k.lineTo(ex,ey);k.stroke()}}
      k.strokeStyle='rgba(74,48,34,.9)';k.lineWidth=5;k.beginPath();k.moveTo(...p0);k.quadraticCurveTo(...p1,...p2);k.stroke()};
    bl?blurred(g,bl,draw):draw(g)};
  BUL.push([1120,176],[1262,268],[1392,192],[1500,330],[1610,236],[1716,410],[1820,300],[1900,486],[1010,96],[1345,86],[1560,120],[1772,150],[1655,560],[1925,170]);
  br([2080,-40],[1650,60],[1000,20],120,1,9,.55);br([2080,210],[1840,420],[1560,640],130,2,8,.5);br([2060,-90],[1500,210],[960,130],105,3,2.6,.85);
  br([2090,60],[1820,300],[1620,600],112,4,0,1);br([2060,-60],[1640,230],[1190,300],104,5,0,1.05);br([1850,130],[1700,300],[1450,372],86,6,0,1.1);br([2070,250],[1960,420],[1890,620],104,7,0,1);br([1500,130],[1380,120],[1270,60],70,8,0,.95);
  // drucik i gniazda lampek
  g.strokeStyle='rgba(12,34,26,.95)';g.lineWidth=4;g.beginPath();BUL.slice(0,8).forEach((b,i)=>i?g.quadraticCurveTo((b[0]+BUL[i-1][0])/2,Math.max(b[1],BUL[i-1][1])+26,b[0],b[1]-16):g.moveTo(b[0]-60,b[1]-70));g.stroke();
  for(const[x,y]of BUL){g.fillStyle='#10261d';g.beginPath();g.roundRect(x-6,y-25,12,18,3);g.fill();g.fillStyle='rgba(255,214,160,.28)';g.beginPath();g.ellipse(x,y+3,8,13,0,0,7);g.fill()}
  dimLeft(g,.4);toBg(g,.84);grain(g,6);return c};

// tła do choinki z prezentami
S.salon=()=>{const[c,g]=mk();g.fillStyle=lg(g,0,0,W,0,[[0,'#0a1228'],[.5,'#14192f'],[1,'#33201c']]);g.fillRect(0,0,W,H);
  blurred(g,9,k=>{ // okno z zimową nocą
    const x=900,y=-60,w=390,h=560;k.fillStyle=lg(k,0,y,0,y+h,[[0,'#0d2550'],[.7,'#3a62a0'],[1,'#8fb0dc']]);k.fillRect(x,y,w,h);const r=R(5);for(let i=0;i<80;i++){k.fillStyle=`rgba(225,236,255,${.25+r()*.55})`;k.beginPath();k.arc(x+r()*w,y+r()*h,2+r()*6,0,7);k.fill()}
    for(let i=0;i<9;i++)spruce(k,x+r()*w,y+h+8,110+r()*150,{dark:[14,34,66],lit:[40,70,112],seed:i+3});
    k.fillStyle='#231c26';k.fillRect(x+w/2-8,y,16,h);k.fillRect(x,y+h*.44,w,14);k.fillRect(x-22,y,24,h+20);k.fillRect(x+w-2,y,24,h+20);k.fillStyle='#4a3a3a';k.fillRect(x-46,y+h,w+92,26);k.fillStyle='#d8e4f8';k.fillRect(x-4,y+h-12,w+8,13);
    k.fillStyle=lg(k,x-150,0,x-10,0,[[0,'#341a22'],[.3,'#5a2830'],[.5,'#3a1c25'],[.75,'#642d33'],[1,'#30171f']]);k.fillRect(x-150,y,130,h+140);k.fillStyle=lg(k,x+w+10,0,x+w+130,0,[[0,'#30171f'],[.35,'#6a3036'],[.6,'#3a1c25'],[1,'#5a2830']]);k.fillRect(x+w+14,y,110,h+140)});
  blurred(g,9,k=>{k.fillStyle=lg(k,0,650,0,H,[[0,'#4a2c1e'],[1,'#180f12']]);k.fillRect(0,650,W,H);k.fillStyle='#2b1b18';k.fillRect(0,628,W,24);const r=R(8);for(let i=0;i<40;i++){k.fillStyle=`rgba(${r()<.5?'255,190,130':'0,0,0'},${r()*.07})`;k.fillRect(r()*W-200,654+r()*180,500+r()*500,3+r()*9)}});
  // blask kominka z prawej
  glow(g,2080,560,900,'rgba(255,122,40,.5)');glow(g,2060,660,420,'rgba(255,160,70,.55)');blurred(g,26,k=>{const r=R(12);for(let i=0;i<20;i++){k.fillStyle=`rgba(255,${120+r()*90|0},50,${.1+r()*.2})`;k.beginPath();k.ellipse(1960+r()*90,560+r()*110,16+r()*28,40+r()*60,0,0,7);k.fill()}},'lighter');
  blurred(g,40,k=>{k.fillStyle='rgba(150,90,52,.5)';k.fillRect(0,655,W,8)});dimLeft(g,.55);toBg(g,.86);grain(g,6);return c};
S.noc=()=>{const[c,g]=mk();g.fillStyle=lg(g,0,0,0,H,[[0,'#050b20'],[.4,'#0f2650'],[.68,'#2c4f82'],[.8,'#5f80ab']]);g.fillRect(0,0,W,H);stars(g,300,430,4);glow(g,1020,150,560,'rgba(150,185,235,.3)');glow(g,1020,150,110,'rgba(235,242,255,.65)');g.fillStyle='rgba(246,249,255,.95)';g.beginPath();g.arc(1020,150,24,0,7);g.fill();
  const n=vn(8),rid=(y,a,f,o)=>x=>y-fbm(n,x*f+o)*a;forest(g,{n:86,h:190,hv:.3,base:rid(610,40,.002,1),seed:11,dark:[50,82,122],lit:[80,114,154]});fog(g,560,150,'140,172,212',.9,1);
  forest(g,{n:46,h:290,hv:.34,base:rid(652,40,.002,9),seed:12,dark:[24,50,84],lit:[52,86,124],snow:.16});fog(g,630,140,'128,162,206',.8,2);
  forest(g,{n:6,h:430,hv:.22,base:()=>730,seed:19,x0:820,x1:1330,dark:[11,28,48],lit:[34,64,92],snow:.3});forest(g,{n:5,h:470,hv:.2,base:()=>740,seed:26,x0:1800,x1:2060,dark:[11,28,48],lit:[34,64,92],snow:.3});forest(g,{n:6,h:470,hv:.2,base:()=>760,seed:23,x0:-40,x1:560,dark:[7,18,36],lit:[24,48,74],snow:.22});
  const gr=x=>712-fbm(n,x*.0016+30)*64;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=6)g.lineTo(x,gr(x));g.lineTo(W,H);g.fillStyle=lg(g,0,650,0,H,[[0,'#b7cbe8'],[.45,'#7796c4'],[1,'#29497c']]);g.fill();blurred(g,10,k=>{const r=R(2);for(let i=0;i<40;i++){k.fillStyle=`rgba(${r()<.5?'225,236,255':'40,72,122'},${.05+r()*.12})`;k.beginPath();k.ellipse(r()*W,690+r()*140,90+r()*220,4+r()*10,0,0,7);k.fill()}});
  dimLeft(g,.5);toBg(g,.87);grain(g,6);return c};
S.zloto=()=>{const[c,g]=mk();g.fillStyle=lg(g,0,0,W,H,[[0,'#070d22'],[.55,'#101833'],[1,'#2a1c1e']]);g.fillRect(0,0,W,H);glow(g,1650,470,980,'rgba(176,104,44,.42)');const r=R(33);
  for(const[px,n,a,b]of[[3,36,16,30],[7,40,26,52],[15,26,46,96]])blurred(g,px,k=>{for(let i=0;i<n;i++){const x=W*(.3+.72*Math.pow(r(),.7)),y=r()*700-20,q=a+r()*(b-a),l=['255,186,102','255,214,150','255,150,84','255,120,100'][r()*3.3|0],al=.05+r()*.16;k.fillStyle=rg(k,x,y,q,[[0,`rgba(${l},${al*.8})`],[.82,`rgba(${l},${al})`],[.94,`rgba(${l},${al*1.4})`],[1,`rgba(${l},0)`]]);k.beginPath();k.arc(x,y,q,0,7);k.fill()}},'lighter');
  blurred(g,24,k=>{k.fillStyle=lg(k,0,680,0,H,[[0,'rgba(255,176,96,.2)'],[1,'rgba(255,176,96,.02)']]);k.fillRect(0,692,W,H)},'lighter');dimLeft(g,.5);toBg(g,.86);grain(g,6);return c};
