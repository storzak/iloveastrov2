/* ---------- Charts tab: printable star charts (blank + answers) with missing stars, solar system objects, varying FOV ---------- */
const RAD=Math.PI/180,rev=x=>x-Math.floor(x/360)*360,sn=x=>Math.sin(x*RAD),cs=x=>Math.cos(x*RAD);

/* Low-precision ephemeris (Schlyter's elements; roughly 0.5 degree, plenty for a printed chart). Positions are converted to J2000 like the stars. */
function kepler(M,e){let E=M+e/RAD*sn(M)*(1+e*cs(M));if(e>.05)for(let i=0;i<30;i++){const E1=E-(E-e/RAD*sn(E)-M)/(1-e*cs(E)),done=Math.abs(E1-E)<1e-7;E=E1;if(done)break}return E}
const ELEM={ /* N, i, w, a, e, M as [value at 1999 Dec 31.0, change per day] */
 Mercury:[48.3313,3.24587e-5,7.0047,5e-8,29.1241,1.01444e-5,.387098,0,.205635,5.59e-10,168.6562,4.0923344368],
 Venus:[76.6799,2.4659e-5,3.3946,2.75e-8,54.891,1.38374e-5,.72333,0,.006773,-1.302e-9,48.0052,1.6021302244],
 Mars:[49.5574,2.11081e-5,1.8497,-1.78e-8,286.5016,2.92961e-5,1.523688,0,.093405,2.516e-9,18.6021,.5240207766],
 Jupiter:[100.4542,2.76854e-5,1.303,-1.557e-7,273.8777,1.64505e-5,5.20256,0,.048498,4.469e-9,19.895,.0830853001],
 Saturn:[113.6634,2.3898e-5,2.4886,-1.081e-7,339.3939,2.97661e-5,9.55475,0,.055546,-9.499e-9,316.967,.0334442282],
 Uranus:[74.0005,1.3978e-5,.7733,1.9e-8,96.6612,3.0565e-5,19.18171,-1.55e-8,.047318,7.45e-9,142.5905,.011725806],
 Neptune:[131.7806,3.0173e-5,1.77,-2.55e-7,272.8461,-6.027e-6,30.05826,3.313e-8,.008606,2.15e-9,260.2471,.005995147]};
const elems=(n,d)=>{const x=ELEM[n];return{N:x[0]+x[1]*d,i:x[2]+x[3]*d,w:x[4]+x[5]*d,a:x[6]+x[7]*d,e:x[8]+x[9]*d,M:rev(x[10]+x[11]*d)}};
function orbit(el){const E=kepler(el.M,el.e),xv=el.a*(cs(E)-el.e),yv=el.a*Math.sqrt(1-el.e*el.e)*sn(E),r=Math.hypot(xv,yv),u=Math.atan2(yv,xv)/RAD+el.w;
 return{x:r*(cs(el.N)*cs(u)-sn(el.N)*sn(u)*cs(el.i)),y:r*(sn(el.N)*cs(u)+cs(el.N)*sn(u)*cs(el.i)),z:r*sn(u)*sn(el.i),r}}
function sunPos(d){const w=282.9404+4.70935e-5*d,e=.016709-1.151e-9*d,M=rev(356.047+.9856002585*d),E=kepler(M,e),xv=cs(E)-e,yv=Math.sqrt(1-e*e)*sn(E),r=Math.hypot(xv,yv),lon=Math.atan2(yv,xv)/RAD+w;return{x:r*cs(lon),y:r*sn(lon),M,w,lon:rev(lon)}}
function moonEcl(d,sun){const el={N:rev(125.1228-.0529538083*d),i:5.1454,w:rev(318.0634+.1643573223*d),a:60.2666,e:.0549,M:rev(115.3654+13.0649929509*d)},o=orbit(el);
 let lon=Math.atan2(o.y,o.x)/RAD,lat=Math.atan2(o.z,Math.hypot(o.x,o.y))/RAD;
 const Ms=sun.M,Mm=el.M,D_=(Mm+el.w+el.N)-(sun.M+sun.w),F=(Mm+el.w+el.N)-el.N;
 lon+=-1.274*sn(Mm-2*D_)+.658*sn(2*D_)-.186*sn(Ms)-.059*sn(2*Mm-2*D_)-.057*sn(Mm-2*D_+Ms)+.053*sn(Mm+2*D_)+.046*sn(2*D_-Ms)+.041*sn(Mm-Ms)-.035*sn(D_)-.031*sn(Mm+Ms)-.015*sn(2*F-2*D_)+.011*sn(Mm-4*D_);
 lat+=-.173*sn(F-2*D_)-.055*sn(Mm-F-2*D_)-.046*sn(Mm+F-2*D_)+.033*sn(F+2*D_)+.017*sn(2*Mm+F);
 return{x:cs(lat)*cs(lon),y:cs(lat)*sn(lon),z:sn(lat)}}
function planetEcl(n,d,sun){const el=elems(n,d),o=orbit(el),Mj=elems('Jupiter',d).M,Msa=elems('Saturn',d).M,Mu=elems('Uranus',d).M;
 let lon=Math.atan2(o.y,o.x)/RAD,lat=Math.atan2(o.z,Math.hypot(o.x,o.y))/RAD;
 if(n==='Jupiter')lon+=-.332*sn(2*Mj-5*Msa-67.6)-.056*sn(2*Mj-2*Msa+21)+.042*sn(3*Mj-5*Msa+21)-.036*sn(Mj-2*Msa)+.022*cs(Mj-Msa)+.023*sn(2*Mj-3*Msa+52)-.016*sn(Mj-5*Msa-69);
 if(n==='Saturn'){lon+=.812*sn(2*Mj-5*Msa-67.6)-.229*cs(2*Mj-4*Msa-2)+.119*sn(Mj-2*Msa-3)+.046*sn(2*Mj-6*Msa-69)+.014*sn(Mj-3*Msa+32);lat+=-.02*cs(2*Mj-4*Msa-2)+.018*sn(2*Mj-6*Msa-49)}
 if(n==='Uranus')lon+=.04*sn(Msa-2*Mu+6)+.035*sn(Msa-3*Mu+33)-.015*sn(Mj-Mu+20);
 return{x:o.r*cs(lon)*cs(lat)+sun.x,y:o.r*sn(lon)*cs(lat)+sun.y,z:o.r*sn(lat)}}
function precess(ra,dec,zeta,z,theta){const A=cs(dec)*sn(ra+zeta),B=cs(theta)*cs(dec)*cs(ra+zeta)-sn(theta)*sn(dec),Cc=sn(theta)*cs(dec)*cs(ra+zeta)+cs(theta)*sn(dec);return[rev(Math.atan2(A,B)/RAD+z),Math.asin(Cc)/RAD]}
function precAngles(jd){const T=(jd-2451545)/36525;return[(2306.2181*T+.30188*T*T+.017998*T**3)/3600,(2306.2181*T+1.09468*T*T+.018203*T**3)/3600,(2004.3109*T-.42665*T*T-.041833*T**3)/3600]}
const toJ2000=(ra,dec,jd)=>{const[a,b,c]=precAngles(jd);return precess(ra,dec,-b,-a,-c)};
function solarSystem(jd,outer){
 const d=jd-2451543.5,sun=sunPos(d),out=[],ecl=23.4393-3.563e-7*d;
 const add=(name,g)=>{const ye=g.y*cs(ecl)-g.z*sn(ecl),ze=g.y*sn(ecl)+g.z*cs(ecl),[ra,dec]=toJ2000(rev(Math.atan2(ye,g.x)/RAD),Math.atan2(ze,Math.hypot(g.x,ye))/RAD,jd);out.push({name,ra,dec,v:vec(ra,dec),lon:rev(Math.atan2(g.y,g.x)/RAD)})};
 add('Moon',moonEcl(d,sun));
 for(const n of ['Mercury','Venus','Mars','Jupiter','Saturn',...(outer?['Uranus','Neptune']:[])])add(n,planetEcl(n,d,sun));
 out.sunLon=sun.lon;return out}

/* ---------- options form (saved with the rest of the site) ---------- */
const today=()=>new Date().toISOString().slice(0,10),nowUT=()=>new Date().toISOString().slice(11,16),inYear=()=>new Date(Date.now()+365*864e5).toISOString().slice(0,10);
const CH_DEF={c_n:5,c_lim:5.5,c_miss:3,c_missm:4,c_mrand:false,c_mmin:1,c_mmax:5,c_sso:true,c_ssoN:1,c_sfree:false,c_outer:false,c_date:'',c_time:'',c_rtime:false,c_tfrom:'',c_tto:'',c_fov:40,c_vary:false,c_fmin:20,c_fmax:60};
const chIds=Object.keys(CH_DEF);
const chDefault=k=>k==='c_date'?today():k==='c_time'?nowUT():k==='c_tfrom'?today()+'T00:00':k==='c_tto'?inYear()+'T00:00':CH_DEF[k];
function chGet(){const o={};for(const k of chIds){const e=$('#'+k);o[k]=e.type==='checkbox'?e.checked:e.value}return o}
function chSet(o){for(const k of chIds){const e=$('#'+k),v=o&&k in o&&o[k]!==''?o[k]:chDefault(k);if(e.type==='checkbox')e.checked=!!v;else e.value=v}}
function chOpts(){
 const g=chGet(),num=(k,lo,hi,def)=>{let v=parseFloat(g[k]);if(!isFinite(v))v=def;return Math.min(hi,Math.max(lo,v))},
  date=/^\d{4}-\d\d-\d\d$/.test(g.c_date)?g.c_date:today(),time=/^\d\d:\d\d$/.test(g.c_time)?g.c_time:nowUT(),jd=Date.parse(`${date}T${time}:00Z`)/86400000+2440587.5,
  dt=v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(v)?Date.parse(v.slice(0,16)+':00Z')/86400000+2440587.5:NaN,
  fa=num('c_fmin',5,120,20),fb=num('c_fmax',5,120,60),ma=Math.round(num('c_mmin',0,15,1)),mb=Math.round(num('c_mmax',0,15,5)),ssoN=Math.round(num('c_ssoN',0,6,1));
 let t1=dt(g.c_tfrom),t2=dt(g.c_tto);if(!isFinite(t1))t1=jd;if(!isFinite(t2))t2=t1;
 return{n:Math.round(num('c_n',1,1000,5)),lim:num('c_lim',3,6,5.5),miss:Math.round(num('c_miss',0,15,3)),missM:num('c_missm',1,6,4),mrand:g.c_mrand,mmin:Math.min(ma,mb),mmax:Math.max(ma,mb),
  sso:g.c_sso&&(g.c_sfree||ssoN>0),ssoN,sfree:g.c_sfree,outer:g.c_outer,jd,rtime:g.c_rtime,tfrom:Math.min(t1,t2),tto:Math.max(t1,t2),
  fov:num('c_fov',5,120,40),vary:g.c_vary,fmin:Math.min(fa,fb),fmax:Math.max(fa,fb)}}
const stampOf=jd=>new Date(Math.round((jd-2440587.5)*1440)*60000).toISOString().slice(0,16).replace('T',' ');

/* ---------- star names (optional starnames.csv) and helpers ---------- */
function csv(t){const rows=[];let r=[],f='',q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===','){r.push(f);f=''}
  else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);f='';rows.push(r);r=[]}else f+=c}
 if(f||r.length){r.push(f);rows.push(r)}
 const h=rows.shift();return rows.map(x=>Object.fromEntries(h.map((k,i)=>[k,x[i]])))}
let NAMES=null,SSO=[];
async function loadNames(){if(NAMES)return;NAMES={};try{for(const r of csv(await fetchFirst(['data/starnames.csv',CDN+'starnames.csv'],false))){const id=+(r.id||r.hip);if(id)NAMES[id]=r}}catch(e){}}
const ang=(a,b)=>Math.acos(Math.min(1,Math.max(-1,dot(a,b))))/D;
const randVec=()=>{const z=2*Math.random()-1,t=2*Math.PI*Math.random(),r=Math.sqrt(1-z*z);return[r*Math.cos(t),r*Math.sin(t),z]};
const EQ=Array.from({length:361},(_,a)=>vec(a,0)),ECL=Array.from({length:361},(_,a)=>[cs(a),sn(a)*cs(23.4393),sn(a)*sn(23.4393)]);
function conOf(ra,dec){const x=((ra+180)%360+360)%360-180;for(const id of ids)for(const p of C[id].polys)if(inside(p,x,dec))return C[id];return C[dec>0?'UMi':'Oct']||C[ids[0]]}
const GR3={Alp:'α',Bet:'β',Gam:'γ',Del:'δ',Eps:'ε',Zet:'ζ',Eta:'η',The:'θ',Iot:'ι',Kap:'κ',Lam:'λ',Mu:'μ',Nu:'ν',Xi:'ξ',Omi:'ο',Pi:'π',Rho:'ρ',Sig:'σ',Tau:'τ',Ups:'υ',Phi:'φ',Chi:'χ',Psi:'ψ',Ome:'ω'},SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
function designation(s){const n=(NAMES&&NAMES[s.id])||{},c=conOf(s.ra,s.dec),b=(n.bayer||'').match(/^([A-Za-z]+)(\d*)$/),fl=String(n.flam||'').match(/\d+/);
 if(b&&GR3[b[1]])return GR3[b[1]]+[...b[2]].map(x=>SUP[x]).join('')+' '+c.id;
 if(fl)return fl[0]+' '+c.id;return 'HIP '+s.id}
const starName=s=>s.nm||(NAMES&&NAMES[s.id]&&NAMES[s.id].name)||'';
const starLabel=s=>starName(s)?`${starName(s)} (${designation(s)})`:designation(s);
const identifiable=s=>starName(s)||(NAMES&&NAMES[s.id]&&(NAMES[s.id].bayer||NAMES[s.id].flam));

/* ---------- building the charts ---------- */
function makeChart(o,fov,loose,sso){
 const want=o.sso&&!o.sfree?Math.min(o.ssoN,sso.length):0;let center,sel=[];
 if(want>0){ /* centre the chart on a solar system object (or a close group of them) */
  const cand=sso.map(a=>({a,near:sso.filter(b=>ang(a.v,b.v)<=.4*fov).sort((x,y)=>ang(a.v,x.v)-ang(a.v,y.v))})).sort((x,y)=>y.near.length-x.near.length);
  const good=cand.filter(c=>c.near.length>=want),g=pick(good.length?good:cand.filter(c=>c.near.length===cand[0].near.length)),grp=g.near.slice(0,want),
   m=nrm(grp.reduce((s,x)=>[s[0]+x.v[0],s[1]+x.v[1],s[2]+x.v[2]],[0,0,0])),off=Math.random()*(want>1?.1:.25)*fov*D,p=nrm(cross(m,randVec()));
  center=mix(m,p,Math.cos(off),Math.sin(off));sel=grp.filter(x=>ang(center,x.v)<=.4*fov)}
 else{center=randVec();if(o.sso&&o.sfree)sel=sso.filter(x=>ang(center,x.v)<=.45*fov)} /* no constraint: random field, every object that happens to be in view */
 const mm=Math.min(o.missM,o.lim);
 let pool=stars.filter(s=>s.m<=mm&&ang(center,s.v)<=.43*fov&&sel.every(x=>ang(x.v,s.v)>=.07*fov));
 /* a missing star must not have a visible neighbour inside its marker ring, or the answer would be ambiguous */
 const vis=stars.filter(s=>s.m<=o.lim&&ang(center,s.v)<=.5*fov),thr=.04*fov;
 pool=pool.filter(s=>!vis.some(t=>t!==s&&ang(t.v,s.v)<thr));
 for(let i=pool.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pool[i],pool[j]]=[pool[j],pool[i]]}
 pool=[...pool.filter(identifiable),...pool.filter(s=>!identifiable(s))]; /* prefer stars that have a name or Bayer letter */
 const mis=[];for(const s of pool){if(mis.length>=o.miss)break;if(mis.every(t=>ang(t.v,s.v)>=.09*fov))mis.push(s)}
 if(mis.length<o.miss&&!loose)return null;
 return{fov,lim:o.lim,center,ra:Math.atan2(center[1],center[0])/D,dec:Math.asin(center[2])/D,cam:look(center),miss:mis,sso:sel,skip:new Set(mis)}}
const chItems=ch=>ch.items||(ch.items=[
 ...ch.miss.map(s=>({star:s,v:s.v,short:starName(s)||designation(s),long:`${starLabel(s)}, mag ${s.m.toFixed(1)}`})),
 ...ch.sso.map(x=>({sso:x,v:x.v,short:x.name,long:x.name}))]);

/* ---------- drawing ---------- */
function polyBB(p){if(!p.bb){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const q of p){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}p.bb=[x0,x1,y0,y1]}return p.bb}
function conLabels(ch,P,RR){ /* name placed deep inside the visible part of each constellation */
 const out=[],cosR=Math.cos(.6*ch.fov*D),here=conOf(ch.ra,ch.dec);
 for(const id of ids){const c=C[id];if(c!==here&&!c.dense.some(a=>a.some(v=>dot(v,ch.center)>=cosR)))continue;
  let best=null,bs=-1;
  for(let t=0;t<700;t++){const poly=pick(c.polys),[x0,x1,y0,y1]=polyBB(poly),x=x0+Math.random()*(x1-x0),y=y0+Math.random()*(y1-y0);
   if(!inside(poly,x,y))continue;const p=P(vec(x,y));if(!p)continue;const d=Math.hypot(p[0]-RR,p[1]-RR);if(d>RR*.82)continue;
   const sc=edist(poly,x,y)*(1-.35*d/RR);if(sc>bs){bs=sc;best=p}}
  if(best)out.push([c.name.toUpperCase(),best])}
 return out}
function chartCanvas(ch,ans,o){
 const SZ=1400,cv=document.createElement('canvas');cv.width=cv.height=SZ;const cx=cv.getContext('2d'),RR=SZ/2,items=chItems(ch);
 sky(cx,SZ,SZ,ch.cam,ch.fov,{clip:true,maglim:ch.lim,skip:ans?null:ch.skip,rad:m=>2.2+(ch.lim-m)*1.15,lines:ans,lw:1.7,lcol:'#777',
  under:ans?(cx,P)=>{cx.setLineDash([18,10]);path(cx,[EQ],P,'#555',2.4);cx.setLineDash([30,9,5,9]);path(cx,[ECL],P,'#555',2.4);cx.setLineDash([])}:null,
  over:(cx,P)=>{
   const halo=(t,x,y,font,col)=>{cx.font=font;cx.lineWidth=7;cx.lineJoin='round';cx.strokeStyle='#fff';cx.strokeText(t,x,y);cx.fillStyle=col;cx.fillText(t,x,y)};
   cx.textBaseline='middle';
   if(ans){
    cx.textAlign='center';for(const[t,p]of conLabels(ch,P,RR))halo(t,p[0],p[1],'italic 36px Arial','#555');
    cx.textAlign='center';
    for(const[pts,txt]of[[EQ,'Celestial equator'],[ECL,'Ecliptic']]){let best=null,bd=1e9;
     for(const v of pts){const p=P(v);if(!p)continue;const d=Math.hypot(p[0]-RR,p[1]-RR);if(d<RR*.8&&Math.abs(d-RR*.68)<bd){bd=Math.abs(d-RR*.68);best=p}}
     if(best)halo(txt,best[0],best[1]-18,'26px Arial','#333')}}
   if(ans)items.forEach((it,i)=>{const p=P(it.v);if(!p)return;
    cx.strokeStyle='#000';cx.lineWidth=3;cx.setLineDash([]);
    if(it.star){cx.beginPath();cx.arc(p[0],p[1],24,0,7);cx.stroke()}
    else{cx.strokeRect(p[0]-20,p[1]-20,40,40);if(ans){cx.beginPath();cx.arc(p[0],p[1],8,0,7);cx.fillStyle='#000';cx.fill()}}
    const t=ans?`${i+1}  ${it.short}`:String(i+1);cx.font='bold 32px Arial';
    const edge=Math.sqrt(Math.max(0,(RR-14)**2-(p[1]-30-RR)**2)),flip=p[0]+30+cx.measureText(t).width>RR+edge; /* keep labels inside the circle */
    cx.textAlign=flip?'right':'left';halo(t,flip?p[0]-30:p[0]+30,p[1]-30,'bold 32px Arial','#000')})}});
 cx.lineWidth=5;cx.strokeStyle='#000';cx.beginPath();cx.arc(RR,RR,RR-3,0,7);cx.stroke();
 return cv}
const fmtRA=deg=>{const t=Math.round(rev(deg)/15*3600)%86400,p=n=>String(n).padStart(2,'0');return `${p(Math.floor(t/3600))}h ${p(Math.floor(t%3600/60))}m ${p(t%60)}s`};
const fmtDec=deg=>{const t=Math.round(Math.abs(deg)*3600),p=n=>String(n).padStart(2,'0');return `${deg<0?'-':'+'}${p(Math.floor(t/3600))}° ${p(Math.floor(t%3600/60))}′ ${p(t%60)}″`};
function pageCanvas(ch,idx,total,ans,o){
 /* blank sheet: only the star map; answer sheet: FOV, time, centre coordinates, N/E/S/W, labels and the list of identities */
 const W=1654,H=2339,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d'),items=chItems(ch);
 cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.fillStyle='#000';cx.textBaseline='top';cx.textAlign='left';
 cx.font='bold 60px Arial';cx.fillText(`Star chart ${idx+1} of ${total}${ans?': answers':''}`,110,80);
 if(ans){cx.font='34px Arial';
  [`FOV ${Math.round(ch.fov*10)/10}°   |   Limiting magnitude ${ch.lim}   |   North up, East left`,
   `Time (UT): ${ch.stamp}   |   Centre (J2000): RA ${fmtRA(ch.ra)}, Dec ${fmtDec(ch.dec)}`,
   'Dashed: celestial equator   Dash-dot: ecliptic   Grey lines: constellation figures'].forEach((s,i)=>cx.fillText(s,110,170+i*48))}
 const mx=W/2,my=1070;cx.drawImage(chartCanvas(ch,ans,o),mx-700,my-700);
 if(ans){
  cx.font='bold 40px Arial';cx.textBaseline='middle';cx.textAlign='center';cx.fillText('N',mx,my-722);cx.fillText('S',mx,my+728);
  cx.textAlign='right';cx.fillText('E',mx-716,my);cx.textAlign='left';cx.fillText('W',mx+716,my);
  const n=items.length,cols=n>12?3:2,rows=Math.ceil(n/cols),cw=(W-220)/cols,lh=Math.min(66,Math.floor(430/Math.max(rows,1)));
  cx.textBaseline='top';cx.font=`${Math.min(cols===3?30:40,Math.floor(lh*.62))}px Arial`;
  items.forEach((it,i)=>cx.fillText(`${i+1}.  ${it.long}`,110+Math.floor(i/rows)*cw,1860+(i%rows)*lh))}
 return cv}

/* ---------- PDF writer (one JPEG page image per A4 page, no libraries) ---------- */
const b64bytes=u=>{const b=atob(u.split(',')[1]),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
function pdfFromPages(cvs){
 const enc=new TextEncoder(),chunks=[],offs=[],n=cvs.length;let pos=0;
 const w=x=>{const b=typeof x==='string'?enc.encode(x):x;chunks.push(b);pos+=b.length},obj=(i,s)=>{offs[i]=pos;w(`${i} 0 obj\n${s}\nendobj\n`)};
 w('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,`<< /Type /Pages /Kids [${cvs.map((_,k)=>`${3+3*k} 0 R`).join(' ')}] /Count ${n} >>`);
 cvs.forEach((cv,k)=>{const jpg=cv.jpg,p=3+3*k,c='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  obj(p,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${p+2} 0 R >> >> /Contents ${p+1} 0 R >>`);
  obj(p+1,`<< /Length ${c.length} >>\nstream\n${c}\nendstream`);
  offs[p+2]=pos;w(`${p+2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${cv.w} /Height ${cv.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);w(jpg);w('\nendstream\nendobj\n')});
 const xr=pos,tot=3+3*n;let x=`xref\n0 ${tot}\n0000000000 65535 f \n`;for(let i=1;i<tot;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
 w(x+`trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
 return new Blob(chunks,{type:'application/pdf'})}
function dl(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}

/* ---------- Generate button ---------- */
let CHS={q:[],a:[]},chStop=false;const PREVIEW=12;
async function generate(){
 const o=chOpts(),msg=$('#c_msg'),btn=$('#c_gen'),stop=$('#c_stop');
 btn.disabled=true;stop.disabled=false;$('#c_dq').disabled=$('#c_da').disabled=true;chStop=false;msg.textContent='Generating...';CHS={q:[],a:[]};
 $('#c_prev').innerHTML='<h2>Blank charts</h2><div class="prev" id="pb"></div><h2>Answers</h2><div class="prev" id="pa"></div>';
 const enc=cv=>({jpg:b64bytes(cv.toDataURL('image/jpeg',.85)),w:cv.width,h:cv.height}),
  thumb=(cv,grid,cap)=>{const th=document.createElement('canvas');th.width=420;th.height=594;th.getContext('2d').drawImage(cv,0,0,420,594);
   const f=document.createElement('figure'),c=document.createElement('figcaption');c.textContent=cap;f.append(th,c);$(grid).append(f)};
 try{
  await loadNames();
  for(let i=0;i<o.n&&!chStop;i++){
   const fov=o.vary?o.fmin+Math.random()*(o.fmax-o.fmin):o.fov,
    oi={...o,miss:o.mrand?o.mmin+Math.floor(Math.random()*(o.mmax-o.mmin+1)):o.miss},
    jd=o.rtime?o.tfrom+Math.random()*(o.tto-o.tfrom):o.jd,sso=o.sso?solarSystem(jd,o.outer):[];
   let ch=null;for(let t=0;t<150&&!ch;t++)ch=makeChart(oi,fov,false,sso);ch=ch||makeChart(oi,fov,true,sso);
   ch.stamp=stampOf(jd);
   const q=pageCanvas(ch,i,o.n,false,o),a=pageCanvas(ch,i,o.n,true,o);
   if(i<PREVIEW){thumb(q,'#pb',`Chart ${i+1}`);thumb(a,'#pa',`Chart ${i+1}`)}
   CHS.q.push(enc(q));CHS.a.push(enc(a)); /* only the compressed pages are kept */
   msg.textContent=`Generating... ${i+1}/${o.n}`;await new Promise(r=>setTimeout(r))}
  const k=CHS.q.length;
  msg.textContent=`${k} chart${k===1?'':'s'} ready${chStop?' (stopped)':''}${k>PREVIEW?`; the preview shows the first ${PREVIEW}`:''}. Use the buttons above to download the two PDFs.`;
  $('#c_dq').disabled=$('#c_da').disabled=!k}
 catch(e){msg.textContent='Could not generate: '+e.message}
 btn.disabled=false;stop.disabled=true}
function initCharts(){
 chSet(null);$('#c_gen').onclick=generate;$('#c_stop').onclick=()=>{chStop=true};
 $('#c_dq').onclick=()=>dl(pdfFromPages(CHS.q),'star-charts-blank.pdf');$('#c_da').onclick=()=>dl(pdfFromPages(CHS.a),'star-charts-answers.pdf');
 chIds.forEach(k=>$('#'+k).addEventListener('input',()=>saveSoon()))}
