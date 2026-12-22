(()=>{
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FEST=[['2026-12-24','Wigilia'],['2026-12-25','Pierwszy dzień świąt'],['2026-12-26','Drugi dzień świąt']], FN=Object.fromEntries(FEST), LAST='2026-12-23';
const MEALS=['Śniadanie','Przystawki','Obiad','Kolacja','Ciasta','Nalewki'], PARTS=['rano','przed śniadaniem','w ciągu dnia','przed podaniem','wieczorem'];
const KINDS=['Przystawka','Zupa','Ryba','Danie główne','Pierogi i kluski','Sałatka lub dodatek','Ciasto i deser','Nalewka','Napój','Inne'];
const CATS=['Warzywa i owoce','Ryby','Mięso i wędliny','Nabiał i jajka','Pieczywo','Mąki, kasze i sypkie','Bakalie i do wypieków','Przyprawy','Oleje, octy i sosy','Puszki i słoiki','Mrożonki','Alkohol','Napoje','Inne'];
// rdzenie słów do zgadywania działu; kolejność ma znaczenie
const GUESS=[['Warzywa i owoce','grzyby susz|suszone grzyb|borowik|podgrzyb'],['Inne','serwet|papier|folia|świec|zapałk'],['Mrożonki','mrożon'],['Puszki i słoiki','puszk|koncentrat|passat|konserw|kiszon|kiszona|marynowan|dżem|powidł|konfitur'],['Przyprawy','pieprz (czarny|ziel)|pieprz$|sól|ziele ang|liść laur|liście laur|majeran|cynamon|goździk|gałka|kardamon|anyż|imbir miel|papryka (słod|ostr|wędz|miel)|kmin|tymian|oregano|wanili|przypraw|szafran|jałow|gorczyc|kurkum'],['Bakalie i do wypieków','orzech|migdał|rodzyn|mak$|mak |suszon|bakali|proszek do piecz|soda|drożdż|żelatyn|czekolad|kakao|skórka kand|wiórk|cukier pud|cukier wan|aromat|masa makow|daktyl|polew'],['Alkohol','spirytus|wódk|wino|rum$|rum |brandy|koniak|likier|piwo|whisky'],['Oleje, octy i sosy','olej|oliwa|ocet|musztard|majonez|sos |ketchup|chrzan|miód'],['Ryby','karp|śledź|śledzi|łosoś|dorsz|ryba|pstrąg|sandacz|halibut|krewet|makrel'],['Mięso i wędliny','mięso|wołow|wieprz|schab|karków|boczek|kiełbas|szynk|kurczak|indyk|kaczk|gęś|łopatk|żeber|wędlin|kości|podgardl|wątr'],['Nabiał i jajka','mleko|śmietan|masło|twaróg|ser$|ser |serek|jajk|jaja|żółtk|białk|jogurt|mascarpone|kefir|maślank'],['Pieczywo','chleb|bułk|bagietk|opłat'],['Mąki, kasze i sypkie','mąka|kasza|ryż|cukier|makaron|fasola|groch|pszenica|płatki|pęczak|skrobia|soczewic|łazank'],['Napoje','woda|sok|kompot|kawa|herbat'],['Warzywa i owoce','cebul|czosn|marchew|pietruszk|seler|\\bpor|burak|ziemniak|kapust|grzyb|pieczark|jabłk|cytryn|pomarańcz|mandaryn|limonk|koper|szczyp|natka|ogór|papryk|pomidor|śliwk|wiśni|malin|żuraw|gruszk|imbir|sałat|awokado|banan|pigw']].map(([c,r])=>[c,new RegExp(r,'i')]);
const guess=n=>(GUESS.find(g=>g[1].test(n))||['Inne'])[0];

// jednostki: [nazwa, 2–4, 5+, ułamek, skróty]
const U=[['g','g','g','g','gram gramy gramów'],['dag','dag','dag','dag','deko dkg'],['kg','kg','kg','kg','kilo kilogram kilogramy kilograma'],['ml','ml','ml','ml',''],['l','l','l','l','litr litry litrów litra'],
['szt.','szt.','szt.','szt.','szt sztuka sztuki sztuk'],['łyżka','łyżki','łyżek','łyżki','łyż'],['łyżeczka','łyżeczki','łyżeczek','łyżeczki','łyżecz'],['szklanka','szklanki','szklanek','szklanki','szkl'],
['opak.','opak.','opak.','opak.','opak op opakowanie opakowania opakowań'],['puszka','puszki','puszek','puszki',''],['słoik','słoiki','słoików','słoika',''],['butelka','butelki','butelek','butelki',''],['pęczek','pęczki','pęczków','pęczka',''],['ząbek','ząbki','ząbków','ząbka',''],['główka','główki','główek','główki',''],['szczypta','szczypty','szczypt','szczypty',''],['garść','garście','garści','garści',''],['plaster','plastry','plastrów','plastra',''],['listek','listki','listków','listka','liść liście liści'],['kostka','kostki','kostek','kostki',''],['laska','laski','lasek','laski',''],['gałązka','gałązki','gałązek','gałązki',''],['kromka','kromki','kromek','kromki','']];
const UM={};U.forEach(u=>[u[0].replace('.',''),...u.slice(1,4).map(x=>x.replace('.','')),...u[4].split(' ')].forEach(x=>x&&(UM[x]=u)));
const nf=n=>(+n).toLocaleString('pl-PL',{maximumFractionDigits:2});
const uf=(n,k)=>{const u=U.find(x=>x[0]===k);if(!u)return k||'';if(n%1)return u[3];const a=n%10,b=n%100;return n===1?u[0]:a>1&&a<5&&!(b>11&&b<15)?u[1]:u[2]};
const base=(q,u)=>q==null?[1,'any']:u==='kg'?[q*1000,'g']:u==='dag'?[q*10,'g']:u==='l'?[q*1000,'ml']:[q,u||'szt.'];
const show=(q,u)=>{if(u==='any')return'';q=Math.round(q*100)/100;if(u==='g'&&q>=1000)return nf(q/1000)+' kg';if(u==='ml'&&q>=1000)return nf(q/1000)+' l';return nf(q)+' '+uf(q,u)};
const showAll=o=>Object.entries(o).map(([u,q])=>show(q,u)).filter(Boolean).join(' + ');
const FR={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3}, N='\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:[.,]\\d+)?[½¼¾⅓⅔]?|[½¼¾⅓⅔]';
const num=s=>{s=s.trim();let t=0;s=s.replace(/[½¼¾⅓⅔]/,c=>(t=FR[c],''));for(const p of s.split(/\s+/)){if(!p)continue;const[a,b]=p.split('/');t+=b?a/b:+a.replace(',','.')}return Math.round(t*1000)/1000};
const unit=w=>UM[w.toLowerCase().replace(/\.$/,'')]?.[0];
function parse(line){
  let s=line.replace(/^[\s•*·–-]+/,'').trim(),note='';if(!s)return null;
  s=s.replace(/\(([^)]*)\)/g,(m,x)=>(note+=(note?'; ':'')+x,' ')).replace(/\s+/g,' ').trim();
  let q=null,u='',m=s.match(new RegExp('^(?:ok\\.?\\s*)?('+N+')(?:\\s*[-–]\\s*('+N+'))?\\s*(.*)$','i'));
  if(m&&m[3]){q=num(m[2]||m[1]);s=m[3];const w=s.match(/^(\S+)\s+(.+)$/);if(w&&unit(w[1])){u=unit(w[1]);s=w[2]}else u='szt.'}
  else if(m=s.match(new RegExp('^(.+?)[\\s,:–-]+('+N+')\\s*(\\S+)?$'))){if(!m[3]||unit(m[3])){q=num(m[2]);u=m[3]?unit(m[3]):'szt.';s=m[1]}}
  else{const w=s.match(/^(\S+)\s+(.+)$/);if(w&&w[1].length>2&&unit(w[1])){q=1;u=unit(w[1]);s=w[2]}}
  s=s.replace(/[,;]?\s*do smaku$/i,'').replace(/[,;:–-]+$/,'').trim();
  return s?{name:s,qty:q,unit:u,...(note&&{note})}:null;
}
const line=i=>(i.qty==null?'':nf(i.qty).replace(/\s/g,'')+' '+uf(i.qty,i.unit||'szt.')+' ')+i.name+(i.note?` (${i.note})`:'');
const PLM={ą:'a',ć:'c',ę:'e',ł:'l',ń:'n',ó:'o',ś:'s',ź:'z',ż:'z'};
const slug=s=>s.toLowerCase().replace(/[ąćęłńóśźż]/g,c=>PLM[c]).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)||'x';

const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dt=s=>new Date(s+'T12:00:00'), plus=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return ymd(d)}, today=()=>ymd(new Date());
const fmt=(s,o)=>dt(s).toLocaleDateString('pl-PL',o), long=s=>fmt(s,{weekday:'long',day:'numeric',month:'long'}), short=s=>fmt(s,{weekday:'short',day:'numeric',month:'numeric'});
const cap=s=>s[0].toUpperCase()+s.slice(1), pl=(n,a,b,c)=>n===1?a:n%10>1&&n%10<5&&!(n%100>11&&n%100<15)?b:c;

const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
let db=null,live=false;
const S={dishes:new Map,tasks:new Map,products:new Map,extras:new Map,people:new Map}, got={};
const dishes=()=>[...S.dishes].map(([id,d])=>({id,...d})).sort((a,b)=>KINDS.indexOf(a.kind)-KINDS.indexOf(b.kind)||String(a.name).localeCompare(b.name,'pl'));
const tasks=()=>[...S.tasks].map(([id,t])=>({id,...t})).sort((a,b)=>(a.date||'9').localeCompare(b.date||'9')||po(a)-po(b)||(a.time||'99').localeCompare(b.time||'99')||(a.created||0)-(b.created||0));
const po=t=>{const i=PARTS.indexOf(t.part);return i<0?2:i};
const mealOf=(d,x)=>(d.meals||{})[x]||'';
const byMeal=(l,x)=>[...MEALS,''].map(m=>[m,l.filter(d=>MEALS.includes(mealOf(d,x))?mealOf(d,x)===m:!m)]).filter(g=>g[1].length);
// osoby: people/<mail> = {name}; w etapie who = mail, 'all' (razem) albo '' ; doneBy/doneAt = kto i kiedy odhaczył
let me='';
const ppl=()=>[...S.people].map(([id,p])=>({id,...p})).filter(p=>!p.off).sort((a,b)=>(b.id===me)-(a.id===me)||String(a.name).localeCompare(b.name,'pl'));
const pn=id=>id==='all'?'Razem':S.people.get(id)?.name||String(id).split('@')[0];
const PC=['#ffd166','#ff9dba','#8fd0ff','#86e3b0','#d7b8ff','#ffb27a'], pc=id=>id==='all'?'#eef4ff':PC[Math.max(0,[...S.people.keys()].sort().indexOf(id))%PC.length];
const whoOpts=v=>[['','Kto?'],...ppl().map(p=>[p.id,p.name]),['all','Razem'],...(v&&v!=='all'&&!ppl().some(p=>p.id===v)?[[v,pn(v)]]:[])].map(([i,n])=>`<option value="${esc(i)}"${i===(v||'')?' selected':''}>${esc(n)}</option>`).join('');
const when=t=>{const d=new Date(t),h=d.toLocaleTimeString('pl-PL',{hour:'2-digit',minute:'2-digit'});return(ymd(d)===today()?'dziś':d.toLocaleDateString('pl-PL',{day:'numeric',month:'numeric'}))+' '+h};
const sig=(u,t)=>u?`<span class="sig" style="--c:${pc(u)}">${esc(pn(u))}${t?', '+esc(when(t)):''}</span>`:'';
let wF='';
const mine=t=>!wF||(wF==='-'?!t.who:t.who===wF||t.who==='all');
const tOf=id=>tasks().filter(t=>t.dishId===id);

// zapis: po jednym naraz na dokument
const Q={};
function put(path,data){
  if(!live){toast('Dane jeszcze się nie wczytały, spróbuj za chwilę.');return Promise.resolve(false)}
  const go=async()=>{try{data?await db.doc(path).set(data):await db.doc(path).delete();return true}
    catch(e){toast(e.code==='invalid_argument'?'Nie zapisano: masz dostęp tylko do podglądu. Poproś właściciela o uprawnienia edytora.':'Nie udało się zapisać. Spróbuj jeszcze raz.');return false}};
  return Q[path]=(Q[path]||Promise.resolve()).then(go);
}
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clean=o=>JSON.parse(JSON.stringify(o));
let tt;function toast(m,undo){const t=$('#toast');t.firstElementChild.textContent=m;const b=t.lastElementChild;b.hidden=!undo;b.onclick=()=>{t.hidePopover();undo()};try{t.hidePopover();t.showPopover()}catch{}clearTimeout(tt);tt=setTimeout(()=>{try{t.hidePopover()}catch{}},undo?8000:4500)}

// lista zakupów wyliczana z przepisów; sztuk nie kupuje się na połówki, wody z kranu wcale, a soli nie odmierza
// products/<produkt>.got[<danie>] = ile kupiono na to danie, więc zakupy można robić na raty
const WHOLE=['szt.','opak.','puszka','słoik','butelka','pęczek','główka','kostka','laska'], STAPLE=/^(sól|pieprz( czarny)?)$/i;
function sum(src){
  const t={need:{},miss:{}};
  for(const x of src)for(const f of['need','miss'])for(const[u,q]of Object.entries(x[f]))t[f][u]=u==='any'?1:(t[f][u]||0)+q;
  for(const o of[t.need,t.miss])for(const u of WHOLE)if(o[u])o[u]=Math.ceil(o[u]-1e-6);
  t.ok=src.every(x=>x.ok);t.part=!t.ok&&src.some(x=>x.some);return t}
// termin zakupów = dzień etapu „Zrobić zakupy” (danie Zakupy różne), najpóźniej 23.12
const shopDay=()=>{const d=tasks().filter(t=>t.dishId==='zakupy-rozne'&&t.date).map(t=>t.date).sort().pop();return d&&d<LAST?d:LAST};
function shop(){
  const cap=shopDay(),M=new Map, add=(name,qty,unit,cat,id,src,need)=>{const k=slug(name),[q,u]=base(STAPLE.test(name)?null:qty,unit);let p=M.get(k);if(!p)M.set(k,p={k,name,src:[],ex:[]});
    if(cat)p.cat=p.cat||cat;let x=p.src.find(x=>x.id===id);if(!x)p.src.push(x={id,name:src,date:need>cap?cap:need,need:{}});x.need[u]=u==='any'?1:(x.need[u]||0)+q;return p};
  for(const d of dishes()){const t=tOf(d.id).map(t=>t.date).filter(Boolean),need=[...t,...(d.days||[])].sort()[0]||cap;
    for(const i of d.ingredients||[])if(!/^woda( (letnia|ciepła|zimna|gorąca|wrząca|przegotowana))?$|^wrzątek$/i.test(i.name))add(i.name,i.qty==null?null:i.qty*(d.scale||1),i.unit,i.cat,d.id,d.name,need)}
  for(const[id,e]of S.extras)add(e.name,e.qty,e.unit,e.cat,'x','',cap).ex.push(id);
  for(const p of M.values()){const o=S.products.get(p.k)||{};p.cat=o.cat||p.cat||guess(p.name);
    for(const x of p.src){const g=(o.got||{})[x.id]||{};if(Object.keys(x.need).length>1)delete x.need.any;x.miss={};for(const[u,q]of Object.entries(x.need))if((g[u]||0)<q-1e-6)x.miss[u]=q-(g[u]||0);x.ok=!Object.keys(x.miss).length;x.some=x.ok||Object.keys(x.need).some(u=>g[u]>0)}
    p.ok=p.src.every(x=>x.ok)}
  return[...M.values()].sort((a,b)=>a.name.localeCompare(b.name,'pl'));
}
// wiersze widoku: produkt razem z tymi daniami, których dotyczy wybrany filtr i grupa
let sDay='';
function rows(P,day=sDay){const f=$('#fDish').value,by=$('#grpBy').value,td=today(),R=[];
  for(const p of P){let src=f?p.src.filter(x=>x.id===f):p.src;if(day)src=src.filter(x=>(x.date<td?td:x.date)===day);if(!src.length)continue;
    if(by==='cat')R.push({g:p.cat,p,src});else{const G={};for(const x of src)(G[x.date<td?td:x.date]??=[]).push(x);for(const g in G)R.push({g,p,src:G[g]})}}
  return R.map(x=>({...x,...sum(x.src)}))}

// podmienia tylko to, co się zmieniło, więc nie giną: fokus, otwarta lista, pozycja przewijania i animacje
function morph(a,b){
  if(a.nodeType===1){for(const{name,value}of b.attributes)if(a.getAttribute(name)!==value)a.setAttribute(name,value);for(const n of a.getAttributeNames())if(!b.hasAttribute(n))a.removeAttribute(n);if(a.matches('input[type=checkbox]')){a.checked=b.hasAttribute('checked');a.indeterminate=b.hasAttribute('data-part')}}
  const key=n=>n.nodeType===1?n.dataset.k||n.id:'',K=new Map;for(const c of a.children){const k=key(c);if(k)K.set(k,c)}
  let at=a.firstChild;for(const n of [...b.childNodes]){const k=key(n);let m=k?K.get(k):at&&at.nodeName===n.nodeName&&!key(at)?at:null;if(m&&m.nodeName!==n.nodeName)m=null;
    if(!m){a.insertBefore(n,at);for(const e of n.querySelectorAll?.('[data-part]')||[])e.indeterminate=true;continue}
    if(m===at)at=at.nextSibling;else a.insertBefore(m,at);
    if(m.nodeType===3){if(m.data!==n.data)m.data=n.data}else morph(m,n)}
  while(at){const x=at.nextSibling;at.remove();at=x}
  if(a.nodeName==='SELECT')a.selectedIndex=Math.max(0,[...a.options].findIndex(o=>o.hasAttribute('selected')));
}
const last={};
function html(sel,h){if(last[sel]===h)return;const fresh=last[sel]==null;last[sel]=h;const el=$(sel);if(fresh){el.innerHTML=h;for(const e of el.querySelectorAll('[data-part]'))e.indeterminate=true;return}const b=el.cloneNode(false);b.innerHTML=h;morph(el,b)}
const bar=(id,a,b)=>{const e=$(id);e.querySelector('b').textContent=a+' z '+b;e.querySelector('i').style.setProperty('--p',b?a/b:0)};
const ini=u=>u==='all'?ic('users'):esc(pn(u)[0]?.toUpperCase());

function taskRow(t,ctx){
  const d=S.dishes.get(t.dishId),late=!t.done&&t.date&&t.date<today(),i=esc(t.id),c='c'+ctx+i;
  const sub=[late?'<span class="late">Zaległe</span>':'',ctx==='d'&&t.date?cap(long(t.date)):'',esc(t.part||''),t.time?'godz. '+esc(t.time):''].filter(Boolean).join(', ');
  return`<div class="row" data-k="r${ctx}${i}"><input type="checkbox" id="${c}" data-k="${c}" data-task="${i}"${t.done?' checked':''}><div class="tx"><label for="${c}"><b>${esc(t.title)}</b>${sub?`<span class="sub">${sub}</span>`:''}${t.note?`<span class="sub${ctx==='d'?'':' clamp'}">${esc(t.note)}</span>`:''}${t.done&&t.doneBy?sig(t.doneBy,t.doneAt):''}</label>${d&&ctx!=='d'?`<button class="rec" data-act="dish" data-id="${esc(t.dishId)}">${ic('book')}${esc(d.name)}</button>`:''}</div><span class="av${t.who?'':' no'}" style="--c:${t.who?pc(t.who):'none'}"><i aria-hidden="true">${t.who?ini(t.who):ic('user')}</i><select data-who="${i}" aria-label="Kto robi: ${esc(t.title)}">${whoOpts(t.who)}</select></span><button class="more" data-act="task-edit" data-id="${i}" aria-label="Edytuj: ${esc(t.title)}">${ic('more')}</button></div>`}

// nagłówek: lampek i prezentów przybywa razem ze zrobionymi etapami; wybór scenerii jest zapamiętany w tym telefonie
const HD=(()=>{try{return JSON.parse(localStorage.swietaNaglowek||'{}')}catch{return{}}})();let hs,hp=0;
function head(){hs=scena($('#scena'),['salon','noc','zloto'].includes(HD.s)?HD.s:'salon',{kolor:HD.k});hs.set(hp);
  html('#hdS',[['salon','Salon'],['noc','Śnieżna noc'],['zloto','Złote światła']].map(([i,l])=>`<button type="button" data-act="hd" data-id="${i}" data-f="s" aria-pressed="${(HD.s||'salon')===i}">${l}</button>`).join(''));
  html('#hdK',[['','Ciepłe'],['1','Kolorowe']].map(([i,l])=>`<button type="button" data-act="hd" data-id="${i}" data-f="k" aria-pressed="${(HD.k||'')===i}">${l}</button>`).join(''))}
// po odhaczeniu lista czeka chwilę, żeby ptaszek zdążył się narysować, a wiersz nie uciekł spod palca
let hold=0,ht;const calm=()=>{hold=Date.now()+520};
const exp=new Set;
function render(){
  if(Date.now()<hold){clearTimeout(ht);ht=setTimeout(render,hold-Date.now()+5);return}
  const T=tasks(),D=dishes(),P=shop(),td=today();
  const left=Math.round((dt('2026-12-24')-dt(td))/864e5);
  $('#count').textContent=left>1?`Do Wigilii zostało ${left} ${pl(left,'dzień','dni','dni')}`:left===1?'Wigilia jutro':left===0?'Dziś Wigilia':FN[td]||'Było, smakowało';
  bar('#pDone',T.filter(t=>t.done).length,T.length);if(live){hp=T.length?T.filter(t=>t.done).length/T.length:0;hs.set(hp)}bar('#pBuy',P.filter(p=>p.ok).length,P.length);
  // dni
  const set=new Set(T.map(t=>t.date).filter(Boolean));D.forEach(d=>(d.days||[]).forEach(x=>set.add(x)));
  for(let d=td<'2026-12-20'?'2026-12-20':td>'2026-12-24'?'2026-12-24':td;d<='2026-12-26';d=plus(d,1))set.add(d);
  const days=[...set].sort();
  html('#strip .in',days.map(d=>{const n=T.filter(t=>t.date===d),k=n.filter(t=>t.done).length;return`<button data-act="go" data-id="${esc(d)}" data-k="s${esc(d)}" class="${FN[d]?'fest':''}" aria-label="${esc(long(d))}, zrobione ${k} z ${n.length}"><small>${d===td?'dziś':fmt(d,{weekday:'short'}).replace('.','')}</small><b>${dt(d).getDate()}</b><i style="--p:${n.length?k/n.length:0}"></i></button>`}).join(''));
  $('#empty').hidden=!live||!!(D.length||T.length);
  const nt=D.filter(d=>!T.some(t=>t.dishId===d.id)),un=T.filter(t=>!t.date);
  html('#noterm',(nt.length&&!wF?`<p class="lb1">Dania bez terminu przygotowania</p><div class="card">${nt.map(d=>`<button class="line" data-act="task-new" data-dish="${esc(d.id)}" data-k="n${esc(d.id)}">${ic('plus')}<span>${esc(d.name)}</span></button>`).join('')}</div>`:'')+(un.some(mine)?`<p class="lb1">Bez daty</p><div class="card">${un.filter(mine).map(t=>taskRow(t,'u')).join('')}</div>`:''));
  if(wF&&wF!=='-'&&!ppl().some(p=>p.id===wF)&&live)wF='';
  if(live)html('#wseg',[['','Wszystkie'],...ppl().map(p=>[p.id,p.id===me?'Moje':p.name]),['-','Bez osoby']].map(([i,l])=>{const f=wF;wF=i;const n=T.filter(t=>!t.done&&mine(t)).length;wF=f;return`<button data-act="wfil" data-id="${esc(i)}" data-k="wf${esc(i)}" aria-pressed="${i===wF}" title="Do zrobienia: ${n}">${i&&i!=='-'?`<span class="pa s" style="--c:${pc(i)}">${ini(i)}</span>`:''}${esc(l)}<small>${n}</small></button>`}).join(''));
  if(live)html('#planList',days.filter(d=>!wF||T.some(t=>t.date===d&&mine(t))).map(d=>{const s=wF?[]:D.filter(x=>(x.days||[]).includes(d)),n=T.filter(t=>t.date===d&&mine(t)),k=n.filter(t=>t.done).length,all=n.length&&k===n.length;
    if(d<td&&all&&!exp.has(d))return`<button class="line fold" id="d-${esc(d)}" data-act="fold" data-id="${esc(d)}" aria-expanded="false">${ic('okc')}<span>${cap(long(d))} <small>${k} z ${n.length}</small></span>${ic('go')}</button>`;
    return`<article class="day" id="d-${esc(d)}"><div class="dhd"><h2>${FN[d]||(d===td?'Dziś':cap(fmt(d,{weekday:'long'})))}</h2><p>${FN[d]||d===td?long(d):fmt(d,{day:'numeric',month:'long'})}</p>${n.length?`<span class="num${all?' all':''}">${all?'gotowe':k+' z '+n.length}</span>`:''}</div><div class="card${FN[d]?' lit':''}">${s.length?`<button class="line" data-act="mgo" data-id="${esc(d)}" data-k="t${esc(d)}">${ic('menu')}<span>Na stole ${s.length} ${pl(s.length,'danie','dania','dań')}</span>${ic('go')}</button>`:''}${n.map(t=>taskRow(t,'p')).join('')||(s.length?'':'<p class="none">Nic nie zaplanowano.</p>')}<button class="line" data-act="task-new" data-date="${esc(d)}" data-k="a${esc(d)}">${ic('plus')}<span>Dodaj etap</span></button></div></article>`}).join('')||'<p class="none">Tu nie ma żadnych etapów.</p>');spy();
  // menu
  const card=(d,day='')=>{const t=T.filter(x=>x.dishId===d.id),k=t.filter(x=>x.done).length,nx=t.find(x=>!x.done),miss=P.filter(p=>p.src.some(x=>x.id===d.id&&!x.ok)).length;
    const all=t.length&&k===t.length;
    return`<button class="dish" data-act="dish" data-id="${esc(d.id)}" data-k="m${esc(day+d.id)}"><b>${esc(d.name)}</b><span class="sub">${all?esc(d.kind||''):nx&&nx.date?'Następny etap '+esc(nx.date===td?'dziś':short(nx.date)):t.length?esc(d.kind||''):'Brak terminu'}</span>${miss?`<span class="sub buy">Do kupienia: ${miss} ${pl(miss,'produkt','produkty','produktów')}</span>`:''}<span class="ring${all?' all':''}" style="--p:${t.length?k/t.length*100:0}%" aria-label="Etapy: ${k} z ${t.length}">${all?ic('ok'):k+'/'+t.length}</span></button>`};
  const secs=[...FEST.map(([d,n])=>[n,D.filter(x=>(x.days||[]).includes(d)),fmt(d,{weekday:'long',day:'numeric',month:'long'}),d]),['Bez przypisanego dnia',D.filter(x=>!(x.days||[]).length),'','']];
  if(live){const nd=D.filter(d=>(d.days||[]).length).length;$('#mCount').textContent=nd+' '+pl(nd,'danie','dania','dań')+' na trzy dni';
    html('#mseg',FEST.map(([d,n])=>`<button data-act="mgo" data-id="${d}">${d===FEST[0][0]?n:fmt(d,{day:'numeric',month:'numeric'})}<small>${D.filter(x=>(x.days||[]).includes(d)).length}</small></button>`).join(''));
    html('#menuList',secs.filter((s,i)=>i<3||s[1].length).map(([n,l,s,d])=>`<section class="md" id="m-${d||'x'}"><div class="dhd"><h2>${n}</h2><p>${s}</p></div>${l.length?byMeal(l,d).map(([m,g])=>(m?`<h3 class="lb1">${m}</h3>`:'')+`<div class="cards">${g.map(x=>card(x,d)).join('')}</div>`).join(''):'<p class="none">Nie ma jeszcze żadnego dania.</p>'}</section>`).join(''))}
  // zakupy
  const fd=$('#fDish'),v=fd.value;html('#fDish','<option value="">Wszystkie dania</option>'+D.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join(''));fd.value=S.dishes.has(v)?v:'';
  if(live){const ds=[...new Set(P.flatMap(p=>p.src.map(x=>x.date<td?td:x.date)))].sort();if(sDay&&!ds.includes(sDay))sDay='';
    const left=d=>rows(P,d).filter(x=>!x.ok).length;
    const nb=left('');$('#badge').hidden=!P.some(p=>!p.ok);$('#badge').textContent=P.filter(p=>!p.ok).length;
    html('#seg',[['','Wszystkie'],...ds.map(d=>[d,d===td?'Dziś':fmt(d,{day:'numeric',month:'numeric'})])].map(([d,l])=>`<button data-act="sday" data-id="${esc(d)}" data-k="sd${esc(d)}" aria-pressed="${d===sDay}" title="${d?esc(cap(long(d)))+', ':''}do kupienia: ${left(d)}">${esc(l)}<small>${left(d)}</small></button>`).join(''));
    const L=rows(P),by=$('#grpBy').value,G=new Map,todo=L.filter(x=>!x.ok),have=L.filter(x=>x.ok),done=L.length-todo.length;for(const x of todo){G.has(x.g)||G.set(x.g,[]);G.get(x.g).push(x)}
    html('#left',`<div><b>${todo.length?`Do kupienia ${todo.length} ${pl(todo.length,'produkt','produkty','produktów')}`:L.length?'Wszystko kupione':'Lista jest pusta'}</b><p>${todo.length&&td<=LAST?td===LAST?'Dziś ostatni dzień dużych zakupów.':'Najpóźniej 23.12, potem większość sklepów zamknięta do 27.12.':L.length?`Kupione ${done} z ${L.length}`:'Wypełni się sama z przepisów.'}</p></div><i class="pb" style="--p:${L.length?done/L.length:0}"></i>`);
    const ks=[...G.keys()].sort(by==='cat'?(a,b)=>CATS.indexOf(a)-CATS.indexOf(b):undefined);
    const prow=(x,g)=>{const p=x.p,c='b'+slug(g)+p.k,multi=x.src.length>1,B=S.products.get(p.k)?.by||{},m={};for(const q of x.src){const b=B[q.id];if(b&&q.some&&!(m[b.u]>b.t))m[b.u]=b.t}
      return`<div class="row" data-k="r${c}"><input type="checkbox" id="${c}" data-k="${c}" data-buy="${p.k}" data-src="${esc(x.src.map(q=>q.id).join(' '))}"${x.ok?' checked':''}${x.part?' data-part':''}><div class="tx"><label for="${c}"><b>${esc(p.name)}</b><span class="sub clamp">${x.src.map(q=>esc(q.name||'spoza przepisów')+(multi&&showAll(q.need)?' '+esc(showAll(q.need)):'')).join(', ')}</span>${x.part&&showAll(x.miss)?`<span class="sub late">dokup ${esc(showAll(x.miss))}</span>`:''}${Object.entries(m).map(([u,t])=>sig(u,t)).join('')}</label></div><span class="qty">${esc(showAll(x.need))}</span><button class="more" data-act="prod" data-id="${p.k}" aria-label="Opcje: ${esc(p.name)}">${ic('more')}</button></div>`};
    html('#shopList',(ks.map(k=>{const g=G.get(k);return`<section class="grp" data-k="g${slug(k)}"><h2 class="lb1">${esc(by==='cat'?k:k<=td?'Potrzebne już dziś':'Najpóźniej '+long(k))}</h2><div class="card">${g.map(x=>prow(x,k)).join('')}</div></section>`}).join('')||(L.length?`<div class="fin" data-k="fin">${ic('okc')}<b>Nic już nie trzeba kupować</b></div>`:''))+(have.length?`<button class="line fold" data-act="fold" data-id="have" data-k="have" aria-expanded="${exp.has('have')}">${ic('okc')}<span>Kupione <small>${have.length}</small></span>${ic('go')}</button>${exp.has('have')?`<div class="card" data-k="haveL">${have.map(x=>prow(x,'have '+x.g)).join('')}</div>`:''}`:''));}
  if(cur?.kind==='dish')S.dishes.has(cur.id)?viewDish(cur.id):close();
}

// okna
let cur=null;const dlg=$('#dlg');
function open(c,title,body){const same=cur&&cur.kind===c.kind&&cur.id===c.id;cur=c;$('#dlgT').textContent=title;if(!same)last['#dlgB']=null;html('#dlgB',body);if(!dlg.open)dlg.showModal();if(!same)dlg.scrollTop=0}
function close(){cur=null;if(dlg.open)dlg.close()}
// wysuwane okno: można je ściągnąć w dół za nagłówek, także krótkim machnięciem
for(const d of document.querySelectorAll('dialog')){const h=d.querySelector('.dh');let s=null;
  d.addEventListener('click',e=>{if(e.target===d&&!(d===dlg&&cur?.dirty)){const b=d.getBoundingClientRect();if(e.clientY<b.top||e.clientX<b.left||e.clientX>b.right||e.clientY>b.bottom)d.close()}});
  h.addEventListener('pointerdown',e=>{if(s||e.target.closest('button')||innerWidth>719)return;h.setPointerCapture(e.pointerId);s={id:e.pointerId,y:e.clientY,p:[[e.timeStamp,e.clientY]]};d.style.transition='none'});
  h.addEventListener('pointermove',e=>{if(s?.id!==e.pointerId)return;s.dy=Math.max(0,e.clientY-s.y);s.p.push([e.timeStamp,e.clientY]);if(s.p.length>5)s.p.shift();d.style.transform=`translateY(${s.dy}px)`});
  const end=e=>{if(s?.id!==e.pointerId)return;const[t0,y0]=s.p[0],v=(e.clientY-y0)/Math.max(1,e.timeStamp-t0),out=e.type==='pointerup'&&(s.dy>130||(v>.5&&s.dy>12)),dirty=d===dlg&&cur?.dirty;s=null;d.style.transition='';d.style.transform='';
    if(out&&dirty)toast('Masz niezapisane zmiany. Zapisz albo zamknij krzyżykiem.');else if(out)d.close()};
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end)}
for(const b of document.querySelectorAll('[data-x]'))b.onclick=()=>b.closest('dialog').close();
for(const i of['accNm','accB','accOut'])$('#'+i).addEventListener('click',()=>$('#meD').close());
dlg.addEventListener('close',()=>{cur=null});
dlg.addEventListener('cancel',e=>{if(cur?.dirty){e.preventDefault();toast('Masz niezapisane zmiany. Zapisz albo zamknij krzyżykiem.')}});
dlg.addEventListener('input',()=>{if(cur&&/edit/.test(cur.kind))cur.dirty=true;if($('#fIng'))preview()});

function viewDish(id){const d=S.dishes.get(id);if(!d)return;const k=d.scale||1,sp=d.split,sd=sp?Object.keys(sp).sort():[],am=(i,m)=>i.qty==null?'':esc(nf(i.qty*m)+' '+uf(Math.round(i.qty*m*100)/100,i.unit||'szt.')),dm=x=>fmt(x,{day:'numeric',month:'numeric'}),mul=(n,l,x='')=>`<div class="mul"><span>${l}</span><button class="round" data-act="mul" data-id="${esc(id)}" data-day="${x}" data-n="-0.5" data-k="m-${x}" aria-label="Mniej">−</button><b>${nf(n)}</b><button class="round" data-act="mul" data-id="${esc(id)}" data-day="${x}" data-n="0.5" data-k="m+${x}" aria-label="Więcej">+</button></div>`,t=tOf(id),st=String(d.recipe||'').split(/\n+/).map(s=>s.replace(/^\s*\d+[.)]\s+/,'').trim()).filter(Boolean);
  open({kind:'dish',id},d.name,`<div class="tags">${[d.kind,...(d.days||[]).map(x=>FN[x]||long(x)),d.serves].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('')}</div>${d.note?`<p class="note">${esc(d.note)}</p>`:''}
  <section><h3>Etapy</h3><div class="card">${t.map(x=>taskRow(x,'d')).join('')||'<p class="none">Nie wiadomo jeszcze, kiedy to robić.</p>'}<button class="line" data-act="task-new" data-dish="${esc(id)}" data-k="da">${ic('plus')}<span>Dodaj etap</span></button></div></section>
  <section><h3>Składniki</h3>${sp?sd.map(x=>mul(sp[x],dm(x)+', porcja razy',x)).join(''):mul(k,'Porcja razy')}${(d.days||[]).length>1?`<button class="lnk" data-act="split" data-id="${esc(id)}" data-k="sp">${sp?'Jedna wspólna porcja na oba dni':'Osobna porcja na każdy dzień'}</button>`:''}<ul class="ings card">${(d.ingredients||[]).map(i=>`<li><span>${esc(i.name)}${i.note?` <span class="meta">(${esc(i.note)})</span>`:''}${sp&&i.qty!=null?`<span class="pd">${sd.map(x=>dm(x)+': '+am(i,sp[x])).join(', ')}</span>`:''}</span><b>${am(i,k)}</b></li>`).join('')||`<li>${d.nobuy?'Nic nie trzeba kupować.':'Czeka na składniki.'}</li>`}</ul></section>
  <section><h3>Przepis</h3>${st.length?`<ol class="steps">${st.map(s=>{const m=s.match(/^([^:.]{3,42}):\s+(.+)$/);return`<li>${m?`<b>${esc(m[1])}.</b> ${esc(cap(m[2]))}`:esc(s)}</li>`}).join('')}</ol>`:'<p class="none">Nie ma jeszcze przepisu.</p>'}${/^https:\/\//.test(d.url||'')?`<p style="margin-top:12px"><a href="${esc(d.url)}" target="_blank" rel="noopener" style="color:var(--link)">Źródło przepisu</a></p>`:''}</section>
  <div class="act"><button class="btn" data-act="dish-edit" data-id="${esc(id)}" data-k="de">Edytuj danie</button><button class="btn del" data-act="dish-del" data-id="${esc(id)}" data-k="dd">Usuń</button></div>`)}

const opts=(a,v)=>a.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
function editDish(id){const d=S.dishes.get(id)||{days:[],kind:'Danie główne'};
  open({kind:'dish-edit',id},id?'Edycja dania':'Nowe danie',`<form id="fDishF" class="db"><label class="lb">Nazwa<input class="fld" id="fName" required value="${esc(d.name)}" autocomplete="off"></label>
  <div class="two"><label class="lb">Rodzaj<select class="fld" id="fKind">${opts(KINDS,d.kind)}</select></label><label class="lb">Porcja z przepisu<input class="fld" id="fServes" value="${esc(d.serves)}" placeholder="np. 6 osób, 2 litry"></label></div>
  <fieldset><legend>Na który dzień i posiłek</legend><div class="chips dm">${FEST.map(([x,n],i)=>`<label><input type="checkbox" id="fDay${i}" value="${x}"${(d.days||[]).includes(x)?' checked':''}>${n}</label><select class="fld ml" id="fMeal${i}" aria-label="Posiłek: ${n}"><option value="">Posiłek dowolny</option>${opts(MEALS,mealOf(d,x))}</select>`).join('')}</div></fieldset>
  <label class="lb">Składniki<small>Każdy w osobnej linii: ilość, jednostka, nazwa. Nazwy pisz w mianowniku („500 g mąka pszenna”), wtedy ten sam produkt z różnych dań zsumuje się na liście.</small><textarea class="fld" id="fIng" placeholder="500 g mąka pszenna&#10;3 szt. jajka&#10;sól">${esc((d.ingredients||[]).map(line).join('\n'))}</textarea></label><p id="prev"></p>
  <div class="chips"><label><input type="checkbox" id="fNobuy"${d.nobuy?' checked':''}>Nic nie trzeba kupować, wszystko jest</label></div>
  <label class="lb">Przepis<small>Każdy krok w osobnej linii.</small><textarea class="fld" id="fRec">${esc(d.recipe)}</textarea></label>
  <div class="two"><label class="lb">Notatka<input class="fld" id="fNote" value="${esc(d.note)}"></label><label class="lb">Link do przepisu<input class="fld" id="fUrl" value="${esc(d.url)}" placeholder="https://"></label></div>
  <div class="act"><button class="btn go">Zapisz danie</button></div></form>`);preview()}
const ingr=()=>$('#fIng').value.split('\n').map(parse).filter(Boolean);
function preview(){const l=ingr();$('#prev').textContent=l.length?'Odczytano: '+l.map(i=>i.name+(i.qty==null?'':' '+nf(i.qty)+' '+uf(i.qty,i.unit))).join(', '):''}

function editTask(id,pre={}){const t=S.tasks.get(id)||{date:today()>'2026-12-26'?'2026-12-26':today(),...pre},D=dishes();
  open({kind:'task-edit',id,pre},id?'Edycja etapu':'Nowy etap',`<form id="fTaskF" class="db"><label class="lb">Co trzeba zrobić<input class="fld" id="tTitle" required value="${esc(t.title)}" placeholder="np. ugotować wywar, zalać owoce" autocomplete="off"></label>
  <label class="lb">Do którego dania<select class="fld" id="tDish"><option value="">Nie dotyczy dania</option>${D.map(d=>`<option value="${esc(d.id)}"${d.id===t.dishId?' selected':''}>${esc(d.name)}</option>`).join('')}</select></label>
  <div class="two"><label class="lb">Dzień<input class="fld" type="date" id="tDate" required value="${esc(t.date)}"></label><label class="lb">Pora dnia<select class="fld" id="tPart"><option value="">Dowolna</option>${opts(PARTS,t.part)}</select></label><label class="lb">Godzina, jeśli ważna<input class="fld" type="time" id="tTime" value="${esc(t.time)}"></label><label class="lb">Kto robi<select class="fld" id="tWho">${whoOpts(t.who)}</select></label></div>
  <label class="lb">Notatka<input class="fld" id="tNote" value="${esc(t.note)}"></label>
  <div class="act"><button class="btn go">Zapisz etap</button>${id?`<button type="button" class="btn del" data-act="task-del" data-id="${esc(id)}">Usuń</button>`:''}</div></form>`)}

function prod(k){const p=shop().find(x=>x.k===k);if(!p)return;
  open({kind:'prod',id:k},p.name,`<ul class="ings card" style="margin:0">${p.src.map(x=>`<li><span>${x.id!=='x'?`<button class="lnk" data-act="dish" data-id="${esc(x.id)}">${esc(x.name)}</button>`:'Spoza przepisów'}${x.ok?' <span class="meta">(kupione)</span>':''}</span><b>${esc(showAll(x.need))}</b></li>`).join('')}</ul><label class="lb">Dział sklepu<select class="fld" id="pCat" data-id="${esc(k)}">${opts(CATS,p.cat)}</select></label><p class="hint">Ilość bierze się z przepisów, więc zmienisz ją w daniu.</p>${p.ex.length?`<div class="act"><button class="btn" data-act="ex-del" data-id="${esc(k)}">Usuń dopisek spoza przepisów</button></div>`:''}`)}

const after=c=>c?.back&&S.dishes.has(c.back)?viewDish(c.back):close();
const A={
  close, 'dish-new':()=>editDish(), dish:b=>viewDish(b.dataset.id), 'dish-edit':b=>editDish(b.dataset.id), prod:b=>prod(b.dataset.id),
  'task-new':b=>{const back=cur?.kind==='dish'?cur.id:null,x=b.dataset;editTask(null,{...(x.dish&&{dishId:x.dish}),...(x.date&&{date:x.date})});cur.back=back},
  'task-edit':b=>{const back=cur?.kind==='dish'?cur.id:null;editTask(b.dataset.id);cur.back=back},
  me:()=>$('#meD').showModal(),
  fold:b=>{const i=b.dataset.id;exp.has(i)?exp.delete(i):exp.add(i);render()},
  mgo:b=>{if(view()!=='menu'){pos.menu=0;location.hash='menu'}setTimeout(()=>document.getElementById('m-'+b.dataset.id)?.scrollIntoView({behavior:soft()}),view()==='menu'?0:80)},
  wfil:b=>{wF=b.dataset.id;try{localStorage.swietaKto=wF}catch{}render()},
  hd:b=>{HD[b.dataset.f]=b.dataset.id;try{localStorage.swietaNaglowek=JSON.stringify(HD)}catch{}head()},
  sday:b=>{sDay=b.dataset.id;try{localStorage.swieta=JSON.stringify({g:$('#grpBy').value,d:sDay})}catch{}render()},
  go:b=>{if(wF&&!document.getElementById('d-'+b.dataset.id)){wF='';try{localStorage.swietaKto=''}catch{}render()}if(view()!=='plan')location.hash='plan';setTimeout(()=>document.getElementById('d-'+b.dataset.id)?.scrollIntoView({behavior:soft()}),20)},
  mul:b=>{const d=clean(S.dishes.get(b.dataset.id)),x=b.dataset.day,c=x?d.split[x]:d.scale||1,n=Math.max(.5,c+ +b.dataset.n);if(n===c)return;if(x){d.split[x]=n;d.scale=Object.values(d.split).reduce((a,q)=>a+q,0)}else d.scale=n;put('dishes/'+b.dataset.id,d)},
  split:b=>{const d=clean(S.dishes.get(b.dataset.id));if(d.split)delete d.split;else{d.split=Object.fromEntries(d.days.map(x=>[x,Math.max(.5,(d.scale||1)/d.days.length)]));d.scale=Object.values(d.split).reduce((a,q)=>a+q,0)}put('dishes/'+b.dataset.id,d)},
  'dish-del':async b=>{const id=b.dataset.id,d=clean(S.dishes.get(id)),t=tOf(id).map(({id,...x})=>[id,clean(x)]);close();if(!await put('dishes/'+id))return;t.forEach(([i])=>put('tasks/'+i));toast('Usunięto: '+d.name,()=>{put('dishes/'+id,d);t.forEach(([i,x])=>put('tasks/'+i,x))})},
  'task-del':async b=>{const id=b.dataset.id,t=clean(S.tasks.get(id)),c=cur;after(c);if(await put('tasks/'+id))toast('Usunięto etap',()=>put('tasks/'+id,t))},
  'ex-del':b=>{const p=shop().find(x=>x.k===b.dataset.id),e=p.ex.map(i=>[i,clean(S.extras.get(i))]);close();e.forEach(([i])=>put('extras/'+i));toast('Usunięto: '+p.name,()=>e.forEach(([i,x])=>put('extras/'+i,x)))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.preventDefault();A[b.dataset.act](b)}});
$('#new').onclick=()=>{const v=view();v==='menu'?editDish():v==='plan'?editTask(null,wF&&wF!=='-'?{who:wF}:{}):($('#exIn').focus({preventScroll:true}),$('#exIn').scrollIntoView({block:'center',behavior:soft()}))};
$('#tune').onclick=()=>{const t=$('#tools');t.hidden=!t.hidden;$('#tune').setAttribute('aria-expanded',!t.hidden)};
$('#exCat').insertAdjacentHTML('beforeend',CATS.map(c=>`<option>${esc(c)}</option>`).join(''));
const hint=()=>{const p=parse($('#exIn').value);$('#exCat').options[0].textContent=p?'Dział: '+guess(p.name)+' (sam)':'Dział: dobierz sam'};
$('#exIn').addEventListener('input',hint);
document.addEventListener('change',e=>{const x=e.target;
  if(x.dataset.task||x.dataset.buy){calm();navigator.vibrate?.(8)}
  if(x.dataset.task){const t=S.tasks.get(x.dataset.task);const n={...clean(t),done:x.checked};delete n.doneBy;delete n.doneAt;if(x.checked&&me){n.doneBy=me;n.doneAt=Date.now()}put('tasks/'+x.dataset.task,n).then(ok=>ok||(x.checked=!!t.done))}
  else if(x.dataset.who!==undefined){const id=x.dataset.who,t=S.tasks.get(id);put('tasks/'+id,{...clean(t),who:x.value}).then(ok=>ok||(x.value=t.who||''))}
  else if(x.dataset.buy){const p=shop().find(p=>p.k===x.dataset.buy),ids=x.dataset.src.split(' '),src=p.src.filter(q=>ids.includes(q.id)),was=src.every(q=>q.ok),o=clean(S.products.get(p.k)||{}),got=o.got||{},by=o.by||{};
    for(const q of src)if(was){delete got[q.id];delete by[q.id]}else{got[q.id]=q.need;if(!q.ok&&me)by[q.id]={u:me,t:Date.now()}}const o0=clean(S.products.get(p.k)||{got:{}});put('products/'+p.k,{...o,name:p.name,got,by}).then(ok=>{if(!ok)x.checked=was;else if(!was)toast('Kupione: '+p.name,()=>put('products/'+p.k,{...o0,name:p.name}))})}
  else if(x.id==='pCat'){const k=x.dataset.id,o=S.products.get(k)||{};put('products/'+k,{got:{},...clean(o),cat:x.value})}
  else if(['grpBy','fDish'].includes(x.id)){try{localStorage.swieta=JSON.stringify({g:$('#grpBy').value,d:sDay})}catch{}render()}});
document.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,v=i=>$('#'+i).value.trim(),btn=f.querySelector('.go');
  if(f.id==='extra'){const p=parse(v('exIn')),c=$('#exCat').value;if(!p)return;if(await put('extras/'+nid(),{...p,...(c&&{cat:c}),created:Date.now()})){$('#exIn').value='';$('#exCat').value='';hint();toast('Dopisano: '+p.name)}return}
  btn.disabled=true;const c=cur,id=c.id||nid();let ok;
  if(f.id==='fDishF'){const old=S.dishes.get(id)||{created:Date.now(),scale:1},oc=Object.fromEntries((old.ingredients||[]).map(i=>[slug(i.name),i.cat]));
    const days=FEST.map((x,i)=>$('#fDay'+i).checked&&x[0]).filter(Boolean),base0=clean(old);if(base0.split){const sp=Object.fromEntries(days.map(x=>[x,base0.split[x]||1]));if(days.length){base0.scale=Object.values(sp).reduce((a,q)=>a+q,0)}if(days.length>1)base0.split=sp;else delete base0.split}
    ok=await put('dishes/'+id,{...base0,name:v('fName'),kind:v('fKind'),serves:v('fServes'),days:FEST.map((x,i)=>$('#fDay'+i).checked&&x[0]).filter(Boolean),meals:Object.fromEntries(FEST.map((x,i)=>[x[0],v('fMeal'+i)]).filter(m=>m[1])),nobuy:$('#fNobuy').checked,ingredients:ingr().map(i=>({...i,...(oc[slug(i.name)]&&{cat:oc[slug(i.name)]})})),recipe:$('#fRec').value.trim(),note:v('fNote'),url:v('fUrl')});if(ok){if(S.dishes.has(id))viewDish(id);else close()}}
  if(f.id==='fTaskF'){const old=S.tasks.get(id)||{created:Date.now(),done:false};ok=await put('tasks/'+id,{...clean(old),title:v('tTitle'),dishId:v('tDish'),date:v('tDate'),part:v('tPart'),time:v('tTime'),who:v('tWho'),note:v('tNote')});if(ok)after(c)}
  btn.disabled=false});
$('#copy').onclick=async()=>{const L=rows(shop()).filter(x=>!x.ok),t=[...new Set(L.map(x=>x.g))].sort((a,b)=>CATS.indexOf(a)-CATS.indexOf(b)||(a<b?-1:1)).map(g=>(CATS.includes(g)?g:cap(long(g)))+':\n'+L.filter(x=>x.g===g).map(x=>'- '+x.p.name+(showAll(x.miss)?' '+showAll(x.miss):'')+(x.src.some(q=>q.name)?' ('+x.src.map(q=>q.name).filter(Boolean).join(', ')+')':'')).join('\n')).join('\n\n');
  if(!t)return toast('Nie ma czego kopiować.');try{await navigator.clipboard.writeText(t);toast('Skopiowano to, co zostało do kupienia')}catch{toast('Przeglądarka nie pozwoliła skopiować listy.')}};

const view=()=>['menu','zakupy'].find(v=>location.hash==='#'+v)||'plan';
const soft=()=>matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',pos={};let now='';
function route(){const v=view();for(const x of['plan','menu','zakupy']){$('#v-'+x).hidden=x!==v;const a=$(`nav a[href="#${x}"]`);x===v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
  $('#new').setAttribute('aria-label',v==='plan'?'Dodaj etap':v==='menu'?'Dodaj danie':'Dopisz produkt');if(now&&now!==v)scrollTo(0,pos[v]||0);now=v}
for(const a of document.querySelectorAll('nav a'))a.addEventListener('click',()=>{pos[now]=scrollY;if(a.hasAttribute('aria-current'))scrollTo({top:0,behavior:soft()})});
addEventListener('hashchange',route);
// pasek dni podświetla dzień, który jest właśnie na ekranie
let spied='';
function spy(){if(view()!=='plan')return;const y=$('#strip').getBoundingClientRect().bottom+40;let id='';for(const e of $('#planList').children)if(e.id&&e.getBoundingClientRect().top<=y)id=e.id.slice(2);
  if(!id)id=today();let on=null;for(const b of $('#strip .in').children)if(b.dataset.id===id){b.setAttribute('aria-current','date');on=b}else b.removeAttribute('aria-current');
  if(on&&spied!==id){spied=id;const s=$('#strip .in');s.scrollTo({left:on.offsetLeft-s.clientWidth/2+on.offsetWidth/2,behavior:'smooth'})}}
let sp=0;addEventListener('scroll',()=>{if(!sp)sp=requestAnimationFrame(()=>{sp=0;spy()})},{passive:true});
const msg=m=>{$('#msg').hidden=!m;$('#msg .in').textContent=m||''};

// niezapisany formularz przeżywa aktualizację strony
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({ex:$('#exIn').value,exc:$('#exCat').value,f:cur&&/edit/.test(cur.kind)?{kind:cur.kind,id:cur.id,back:cur.back,v:[...dlg.querySelectorAll('.db [id]')].filter(e=>'value'in e&&e.matches('input,select,textarea')).map(e=>[e.id,e.type==='checkbox'?e.checked:e.value])}:null}));
let pend=null;const restore=d=>{if(d?.ex){$('#exIn').value=d.ex;hint()}if(d?.exc)$('#exCat').value=d.exc;pend=d?.f||null};
hot?.ready?hot.ready(restore):restore(hot?.data);
function reopen(){const f=pend;if(!f||cur){pend=null;return}pend=null;f.kind==='dish-edit'?editDish(f.id):editTask(f.id);cur.back=f.back;cur.dirty=true;for(const[i,v]of f.v||[]){const e=document.getElementById(i);if(e)e.type==='checkbox'?e.checked=v:e.value=v}if($('#fIng'))preview()}

(async()=>{
  try{const p=JSON.parse(localStorage.swieta||'{}');if(p.g)$('#grpBy').value=p.g;sDay=p.d||''}catch{}
  try{wF=localStorage.swietaKto||''}catch{}
  head();route();render();
  const slow=setTimeout(()=>msg('Nie mogę się jeszcze połączyć z danymi. Próbuję dalej.'),10000);
  db=await(window.claude?.use?.('db')??null);
  if(!db){clearTimeout(slow);return msg('Dane są niedostępne. Odśwież stronę.')}
  me=window.__me||'';
  for(const c of Object.keys(S))db.collection(c).onSnapshot(s=>{S[c]=new Map(s.docs.map(d=>[d.id,d.data()]));got[c]=got[c]||!s.metadata.fromCache;
    if(!live&&Object.keys(S).every(k=>got[k])){live=true;clearTimeout(slow);msg('')}
    render();if(live){reopen();}},()=>{clearTimeout(slow);live=false;msg('Połączenie z danymi zostało przerwane. Otwórz stronę ponownie.')});
})();
let day0=today();setInterval(()=>{if(today()!==day0){day0=today();render()}},60000);
})();

// sprawdza, czy na serwerze jest nowsza wersja, i proponuje odświeżenie (samo nie przeładowuje, żeby nie skasować wpisywanego tekstu)
{const V=6,b=document.getElementById('upd');let last=0;
const chk=async()=>{if(document.hidden||Date.now()-last<60000)return;last=Date.now();try{const v=(await(await fetch('version.json?t='+last,{cache:'no-store'})).json()).v;if(v>V){b.hidden=false;document.getElementById('updB').onclick=()=>location.replace(location.pathname+'?v='+v+location.hash)}}catch{}};
chk();setInterval(chk,300000);document.addEventListener('visibilitychange',chk);addEventListener('focus',chk)}
