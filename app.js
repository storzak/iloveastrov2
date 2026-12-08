'use strict';
const D=Math.PI/180,$=s=>document.querySelector(s),pick=a=>a[Math.random()*a.length|0];
const CDN='https://cdn.jsdelivr.net/gh/dieghernan/celestial_data@main/data/';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
mix=(a,b,c,s)=>[a[0]*c+b[0]*s,a[1]*c+b[1]*s,a[2]*c+b[2]*s],
nrm=v=>{const m=Math.hypot(...v);return v.map(x=>x/m)},
vec=(ra,dec)=>{ra*=D;dec*=D;return[Math.cos(dec)*Math.cos(ra),Math.cos(dec)*Math.sin(ra),Math.sin(dec)]},
key=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,''),
clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- data (tries ./data/ first, then jsDelivr) ---------- */
async function fetchFirst(urls,json){for(const u of urls){try{const r=await fetch(u);if(r.ok)return json?await r.json():await r.text()}catch(e){}}throw new Error('Could not load '+urls[urls.length-1])}
const load=f=>fetchFirst(['data/'+f,CDN+f],true);
/* Sky & Telescope line patterns (the ones on the IAU charts): Stellarium "modern_st" sky culture, pairs of Hipparcos numbers */
const STEL='eb47095a9282cf6b981f6e37fe1ea3a3ae0fd167',FAB='skycultures/modern_st/constellationship.fab';
const loadFab=()=>fetchFirst(['data/constellationship.fab','https://raw.githubusercontent.com/Stellarium/stellarium/'+STEL+'/'+FAB,'https://cdn.jsdelivr.net/gh/Stellarium/stellarium@'+STEL+'/'+FAB],false);
const hip={},segs=[];
function parseFab(t){for(const ln of t.split('\n')){if(ln[0]==='#')continue;const n=ln.trim().split(/\s+/).slice(2).filter(x=>/^\d+$/.test(x)).map(Number);for(let i=0;i+1<n.length;i+=2)segs.push([n[i],n[i+1]])}}
function buildLines(){lines=segs.filter(s=>hip[s[0]]&&hip[s[1]]).map(s=>[vec(hip[s[0]][0],hip[s[0]][1]),vec(hip[s[1]][0],hip[s[1]][1])])}
const C={};let ids=[],adj={},stars=[],lines=[],borders=[];
function dens(r){const o=[];for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1],n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0])*Math.cos((a[1]+b[1])*D/2),Math.abs(b[1]-a[1]))/2));for(let j=0;j<n;j++)o.push(vec(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n))}o.push(vec(r[r.length-1][0],r[r.length-1][1]));return o}
const hipOf=f=>+(f.id??f.properties.id??f.properties.hip);
function prep(b,s,l,fab){
 for(const f of b.features){const p=f.properties,c=C[p.id]||(C[p.id]={id:p.id,name:p.name,polys:[],verts:[],dense:[],seen:new Set()});
  c.alt=p.name;c.name=CONI[p.id]?CONI[p.id].name:(p.id==='Ser'?'Serpens':p.name); /* official IAU names (data has Corona Austrina, and Serpens as Caput and Cauda: merged) */
  for(const poly of f.geometry.coordinates){const ring=poly[0],d=dens(ring);c.polys.push(ring);c.dense.push(d);borders.push(d);
   for(const q of ring){const k=((q[0]%360)+360)%360+'|'+q[1];if(!c.seen.has(k)){c.seen.add(k);c.verts.push(vec(q[0],q[1]))}}}}
 ids=Object.keys(C).sort();ids.forEach(i=>{adj[i]=new Set()});
 /* adjacency: neighbours share >=2 boundary vertices (0.6 deg tolerance) */
 const T=Math.cos(.6*D),near=(A,B)=>{let n=0;for(const p of A.verts)for(const q of B.verts)if(dot(p,q)>T){n++;break}return n};
 const link=(a,b)=>{if(adj[a]&&adj[b]){adj[a].add(b);adj[b].add(a)}};
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const A=C[ids[i]],B=C[ids[j]];if(near(A,B)>=2&&near(B,A)>=2)link(A.id,B.id)}
 link('UMi','Cep');
 stars=s.features.map(f=>({v:vec(f.geometry.coordinates[0],f.geometry.coordinates[1]),m:f.properties.mag??5,id:hipOf(f),nm:f.properties.name||'',ra:f.geometry.coordinates[0],dec:f.geometry.coordinates[1]}));
 const legacy=()=>{for(const f of l.features){const g=f.geometry;(g.type==='MultiLineString'?g.coordinates:[g.coordinates]).forEach(ls=>lines.push(ls.map(q=>vec(q[0],q[1]))))}};
 if(!fab)return legacy();
 parseFab(fab);const need=new Set(segs.flat());
 for(const f of s.features){const h=hipOf(f);if(need.has(h))hip[h]=f.geometry.coordinates}
 buildLines();
 if(!lines.length){segs.length=0;return legacy()} /* ids not matched: use the standard lines instead */
 if(segs.some(x=>!hip[x[0]]||!hip[x[1]])) /* a few pattern stars are fainter than mag 6: fetch the mag-8 catalogue just for them */
  fetchFirst(['data/stars.8.min.geojson',CDN+'stars.8.min.geojson'],true).then(j=>{for(const f of j.features){const h=hipOf(f);if(need.has(h)&&!hip[h])hip[h]=f.geometry.coordinates}buildLines();draw()}).catch(()=>{})
}
const keys=c=>c.k||(c.k=[key(c.name),...(c.alt&&key(c.alt)!==key(c.name)?[key(c.alt)]:[]),...(c.id==='Ser'?['serpenscaput','serpenscauda']:[])]); /* full names only */
function inside(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function edist(poly,x,y){const k=Math.cos(y*D);let m=1e9;for(let i=0;i<poly.length-1;i++){const a=poly[i],b=poly[i+1],ax=(a[0]-x)*k,ay=a[1]-y,dx=(b[0]-x)*k-ax,dy=b[1]-y-ay,t=Math.max(0,Math.min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(ax+t*dx,ay+t*dy))}return m}
function randPoint(c){ /* random point well inside the constellation */
 const cand=[];
 for(let t=0;t<4000&&cand.length<120;t++){const poly=pick(c.polys);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  for(const q of poly){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  const x=x0+Math.random()*(x1-x0),y=y0+Math.random()*(y1-y0);if(inside(poly,x,y))cand.push([edist(poly,x,y),x,y])}
 cand.sort((a,b)=>b[0]-a[0]);const q=cand[Math.random()*Math.ceil(cand.length*.2)|0];return[q[1],q[2]]}

/* ---------- star chart renderer: stereographic, black stars on white ---------- */
function look(f){let n=[0,0,1];if(Math.abs(f[2])>.999)n=[1,0,0];const u=nrm(mix(n,f,1,-dot(n,f)));return{f,u,r:cross(f,u)}}
function path(cx,arr,P,col,w){cx.strokeStyle=col;cx.lineWidth=w;cx.beginPath();for(const a of arr){let pen=false;for(const v of a){const p=P(v);if(!p){pen=false;continue}pen?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]);pen=true}}cx.stroke()}
function sky(cx,W,H,cam,fov,o){
 const k=(Math.min(W,H)/2)/(2*Math.tan(fov*D/4)),
 P=v=>{const d=dot(v,cam.f);if(d<-.98)return null;const q=2/(1+d);return[W/2+k*q*dot(v,cam.r),H/2-k*q*dot(v,cam.u)]};
 cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
 if(o.clip){cx.save();cx.beginPath();cx.arc(W/2,H/2,Math.min(W,H)/2-2,0,7);cx.clip()}
 if(o.under)o.under(cx,P);
 cx.fillStyle='#000';const gam=Math.min(2,Math.pow(145/fov,.25));
 for(const s of stars){if(s.m>(o.maglim??99)||(o.skip&&o.skip.has(s)))continue;const p=P(s.v);if(!p||p[0]<-8||p[0]>W+8||p[1]<-8||p[1]>H+8)continue;cx.beginPath();cx.arc(p[0],p[1],o.rad?o.rad(s.m):Math.max(.75,(6.3-s.m)*.675*gam),0,7);cx.fill()}
 if(o.lines)path(cx,lines,P,o.lcol||'#555',1.5*(o.lw||1));
 if(o.bounds)path(cx,borders,P,'#000',1);
 if(o.over)o.over(cx,P);
 if(o.clip)cx.restore();
}

/* ---------- skyguessr ---------- */
const S={cross:1,rndFov:false,guessCoords:false,nmpz:false}; /* settings: size of the circled X, random field of view each round, RA/Dec guessing (replaces the constellation game), NMPZ (no moving, panning or zooming) */
const G={fov:145,cam:null,start:null,tp:null,target:null,solved:false,msg:'',ok:0,miss:0,gsum:0,gn:0,gres:null};
function turn(ax,a){const c=Math.cos(a),s=Math.sin(a),m=G.cam;
 if(ax==='x')[m.f,m.r]=[mix(m.f,m.r,c,s),mix(m.r,m.f,c,-s)];
 else if(ax==='y')[m.f,m.u]=[mix(m.f,m.u,c,s),mix(m.u,m.f,c,-s)];
 else[m.r,m.u]=[mix(m.r,m.u,c,s),mix(m.u,m.r,c,-s)]}
function draw(){
 if(!G.cam)return;saveSoon();
 sky($('#sky').getContext('2d'),900,900,G.cam,G.fov,{lines:$('#tl').checked,bounds:$('#tb').checked,over:(cx,P)=>{
  const p=G.tp&&P(vec(G.tp[0],G.tp[1]));
  if(p){const z=S.cross,r=24*z,q=9*z;cx.strokeStyle='#000';cx.lineWidth=2.5;cx.beginPath();cx.arc(p[0],p[1],r,0,7);cx.moveTo(p[0]-q,p[1]-q);cx.lineTo(p[0]+q,p[1]+q);cx.moveTo(p[0]+q,p[1]-q);cx.lineTo(p[0]-q,p[1]+q);cx.stroke()}
  if(G.gres){const g=P(vec(G.gres.ra,G.gres.dec)); /* RA/Dec guess: diamond, dashed line to the true position */
   if(g){cx.strokeStyle='#000';cx.lineWidth=2.5;if(p){cx.setLineDash([10,8]);cx.beginPath();cx.moveTo(p[0],p[1]);cx.lineTo(g[0],g[1]);cx.stroke();cx.setLineDash([])}
    const d=11;cx.beginPath();cx.moveTo(g[0],g[1]-d);cx.lineTo(g[0]+d,g[1]);cx.lineTo(g[0],g[1]+d);cx.lineTo(g[0]-d,g[1]);cx.closePath();cx.fillStyle='#fff';cx.fill();cx.stroke()}}}})}
function ui(){saveSoon();$('#fovv').textContent=Math.round(G.fov)+' degrees';$('#fov').value=G.fov;$('#msg').textContent=G.msg;
 const n=G.ok+G.miss;$('#score').textContent=`Correct: ${G.ok} | Not correct: ${G.miss} | Accuracy: ${n?Math.round(100*G.ok/n)+'%':'n/a'}`;
 $('#nbox').hidden=$('#score').hidden=S.guessCoords; /* RA/Dec guessing replaces the constellation game */
 $('#gbox').hidden=$('#gscore').hidden=!S.guessCoords;document.body.classList.toggle('gc',S.guessCoords);$('#ggo').disabled=!!G.gres;
 document.body.classList.toggle('nmpz',S.nmpz); /* no moving, panning or zooming: the view is frozen */
 document.querySelectorAll('[data-a],#fm,#fp,#fov,#step,#reset').forEach(e=>e.disabled=S.nmpz);
 $('#gscore').textContent=`Average points per guess: ${G.gn?Math.round(G.gsum/G.gn).toLocaleString('en-US'):'n/a'} | Guesses: ${G.gn}`;
 const r=G.gres;$('#gmsg').innerHTML=r&&G.tp?`${r.pts===GUESS_MAX?'<b>Perfect!</b> ':''}${r.sep<1?(r.sep*60).toFixed(1)+'′':r.sep.toFixed(r.sep<10?2:1)+'°'} off: <b>${r.pts.toLocaleString('en-US')}</b> points<br>Actual (J2000): RA ${fmtRA(G.tp[0])}, Dec ${fmtDec(G.tp[1])}`:''}
function setFov(v){G.fov=Math.max(5,Math.min(180,v));ui();draw()}
function newRound(){
 if(S.rndFov)G.fov=Math.round(20+Math.random()*125);
 const c=C[pick(ids)],[ra,dec]=randPoint(c),t=vec(ra,dec),p=nrm(cross(t,[Math.random()-.5,Math.random()-.5,Math.random()-.5])),a=Math.random()*Math.min(35,G.fov*.3)*D;
 G.cam=look(mix(t,p,Math.cos(a),Math.sin(a)));turn('z',Math.random()*2*Math.PI);
 Object.assign(G,{target:c.id,tp:[ra,dec],solved:false,msg:'',gres:null});G.start=clone(G.cam);$('#ans').value=$('#gra').value=$('#gdec').value='';setFov(G.fov)}
function check(quiet){
 /* quiet = typing: only an exact, complete name counts, and only if no longer name starts with it (Leo vs Leo Minor);
    Enter/Check judges what was typed: correct, close (full name of a neighbour) or incorrect */
 const t=key($('#ans').value),c=C[G.target],hit=keys(c).includes(t);
 if(hit&&(!quiet||!ids.some(i=>keys(C[i]).some(k=>k!==t&&k.startsWith(t)))))G.solved=true;
 if(G.solved)G.msg='correct';
 else if(quiet||!t)G.msg='';
 else G.msg=[...adj[c.id]].some(i=>keys(C[i]).includes(t))?'close':'incorrect';
 ui()}
function nextRound(){if(!S.guessCoords){G.solved?G.ok++:G.miss++}newRound()} /* the name counters only run in the constellation game */

/* ---- RA/Dec guessing extension (Settings > Guess RA/Dec) ----
   5000 points within 30 arcminutes of the true position. Beyond that, with e = separation - 30', points are 5000 * ((1-W) exp(-(e/CORE)^2) + W exp(-(e/TAIL)^2)):
   a Gaussian core that holds up for a few degrees (about 3850 at 7.5 deg) and then falls steeply (steepest near 8.5 deg), plus a wide Gaussian tail
   that leaves a few hundred points out to 4-5 hours (about 260 at 60 deg, 145 at 75 deg). */
const GUESS_MAX=5000,GUESS_PERFECT=.5,GUESS_CORE=12.5,GUESS_TAIL=58,GUESS_TAILW=.15; /* points, degrees, degrees, degrees, tail weight */
const guessPoints=sep=>{const e=Math.max(0,sep-GUESS_PERFECT),g=x=>Math.exp(-x*x);return Math.round(GUESS_MAX*((1-GUESS_TAILW)*g(e/GUESS_CORE)+GUESS_TAILW*g(e/GUESS_TAIL)))};
/* accepts 5h 35m 17s | 5:35:17 | 5.588h | 83.8° (RA, hours unless marked degrees or above 24) and +7 24 25 | -7°24'25" | 7.4 (Dec); returns degrees */
function parseAngle(s,ra){
 const t=s.trim().toLowerCase().replace(/[′’]/g,"'").replace(/[″”]/g,'"'),n=t.match(/\d+(?:\.\d+)?/g);if(!n||n.length>3)return NaN;
 const neg=/^[-\u2212\u2013]/.test(t),v=+n[0]+(+n[1]||0)/60+(+n[2]||0)/3600;
 if(!ra)return neg?-v:v;
 if(neg)return NaN;
 const deg=/°|deg|d\b/.test(t)||(n.length===1&&!/h/.test(t)&&v>24);
 const r=deg?v:v*15;return r>=0&&r<360?r:NaN}
function guessCoords(){
 if(G.gres)return;
 const ra=parseAngle($('#gra').value,true),dec=parseAngle($('#gdec').value,false);
 if(!isFinite(ra)||!isFinite(dec)||Math.abs(dec)>90){$('#gmsg').textContent='Enter RA (e.g. 5h 35m) and Dec (e.g. +7 24).';return}
 const sep=Math.acos(Math.min(1,Math.max(-1,dot(vec(ra,dec),vec(G.tp[0],G.tp[1])))))/D,pts=guessPoints(sep);
 G.gres={ra,dec,sep,pts};G.gsum+=pts;G.gn++;ui();draw()}

/* ---------- skyrace ---------- */
const R={start:'',end:'',path:[],done:false,total:0,last:0,races:0,counted:false};
function bfs(a){const d={[a]:0},p={},q=[a];for(let i=0;i<q.length;i++)for(const n of adj[q[i]])if(!(n in d)){d[n]=d[q[i]]+1;p[n]=q[i];q.push(n)}return{d,p}}
function newRace(){
 let m=Math.max(2,+$('#minsteps').value||2),a,c=[];
 for(let t=0;t<300&&!c.length;t++){a=pick(ids);const{d}=bfs(a);c=ids.filter(i=>d[i]>=m);if(t==299)m=2}
 if(R.start&&!R.done&&!R.counted&&R.path.length>1){R.last=0;R.races++} /* gave up a race after moving: 0 points */
 Object.assign(R,{start:a,end:pick(c),path:[a],done:false,counted:false});drawRace()}
const WIKI='https://commons.wikimedia.org/wiki/';
function chart(id){ /* official IAU / Sky & Telescope charts from Wikimedia Commons ("<Name> IAU.svg") */
 const box=$('#chartimgs');box.innerHTML='';
 for(const nm of id==='Ser'?['Serpens Caput','Serpens Cauda']:[C[id].name]){
  const files=[...new Set([nm,nm.normalize('NFD').replace(/[\u0300-\u036f]/g,'')])].map(n=>n.replace(/ /g,'_')+'_IAU.svg');
  const im=new Image();let h=0;const src=i=>WIKI+'Special:FilePath/'+encodeURIComponent(files[i])+'?width=1100';
  im.alt='IAU chart: '+nm;im.src=src(0);
  im.onerror=()=>{if(++h<files.length)im.src=src(h);else{const p=document.createElement('p');p.innerHTML='The chart could not be loaded. <a href="'+WIKI+'File:'+encodeURIComponent(files[0])+'" target="_blank" rel="noopener">Open it on Wikimedia Commons</a>.';im.replaceWith(p)}};
  box.append(im)}}
const ARROW=' \u2192 ',mv=n=>n+(n===1?' move':' moves');
/* score: shortest route = 100, minus 20 for every extra move (never below 0) */
const raceScore=()=>Math.max(0,100-(R.path.length-1-bfs(R.start).d[R.end])*20);
function drawRace(){saveSoon();
 const cur=R.path[R.path.length-1],nm=i=>C[i].name,b=$('#rbtns');b.innerHTML='';
 $('#rinfo').innerHTML=`<b>${nm(R.start)}${ARROW}${nm(R.end)}</b><br>Current: <b>${nm(cur)}</b><br>Moves: ${R.path.length-1}`;
 $('#rscore').textContent=`Last: ${R.last} | Average: ${R.races?Math.round(R.total/R.races*10)/10:'n/a'} | Races: ${R.races}`;
 chart(cur);
 if(R.done){const{p}=bfs(R.start),s=[R.end];while(s[0]!==R.start)s.unshift(p[s[0]]);
  $('#nexth').textContent='Result';
  const bn=i=>`<b>${nm(i)}</b>`;
  $('#rres').innerHTML=`<p>Yours: ${R.path.map(bn).join(ARROW)} (${mv(R.path.length-1)})</p><p>Shortest: ${s.map(bn).join(ARROW)} (${mv(s.length-1)})</p><p><b>Score: ${raceScore()}</b></p>`;return}
 $('#nexth').textContent='Go to';$('#rres').textContent='';
 [...adj[cur]].sort((x,y)=>nm(x)<nm(y)?-1:1).forEach(i=>{const e=document.createElement('button');e.textContent=nm(i);if(i===R.end)e.className='dest';
  e.onclick=()=>{R.path.push(i);if(i===R.end){R.done=true;if(!R.counted){R.counted=true;R.last=raceScore();R.total+=R.last;R.races++}}drawRace()};b.append(e)})}

/* ---------- saves (3 slots, localStorage) + page wiring ---------- */
let game='guess';
function show(g){game=g;const T={guess:'tg',race:'tr',search:'ts',charts:'tc'};for(const k in T){$('#'+k).hidden=g!==k;$('#'+T[k]).classList.toggle('on',g===k)}
 if(g==='guess'){ui();draw()}else if(g==='race')drawRace();else if(g==='search'){drawSearch();$('#q').focus()}else saveSoon()}
/* ---------- search tab: genitives, abbreviations, meanings, named stars (Bayer designations), neighbours, Greek letters ---------- */
const nz=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),
 unG=s=>s.replace(/[\u03b1-\u03c9]/g,ch=>{const g=GREEK.find(x=>x[1]===ch);return g?' '+g[0]+' ':ch}),
 CONI=Object.fromEntries(CON.map(c=>[c.id,c])),SS={sel:''};
function drawSearch(){
 saveSoon();
 const mode=$('#sm').value,toks=nz(unG($('#q').value)).split(/\s+/).filter(Boolean),q=toks.join(' ');
 let sub=false; /* match the start of words (so "ori" is not found inside "Leporis"); fall back to substrings if that finds nothing */
 const ok=h=>toks.every(t=>sub?h.includes(t):h.split(/[\s\/]+/).some(w=>w.startsWith(t)));
 const exact=x=>[x.name,x.id,x.gen].some(v=>v&&nz(v)===q),order=(x,y)=>(exact(y)-exact(x))||(x.name<y.name?-1:1);
 const hayC={all:c=>[c.name,c.id,c.gen,c.mean],name:c=>[c.name],gen:c=>[c.gen],abbr:c=>[c.id],mean:c=>[c.mean]};
 const hayS={all:s=>[s.name,...s.alts,s.greek,s.sym,CONI[s.con].name,CONI[s.con].gen,s.con],name:s=>[s.name,...s.alts],gen:s=>[s.greek,CONI[s.con].gen],abbr:s=>[s.con],star:s=>hayS.all(s)};
 const row=(k,cells)=>`<tr data-k="${k}"${SS.sel===k?' class="sel"':''}>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`;
 let html='',n=0;
 if(mode==='greek'){
  const g=GREEK.map((x,i)=>({x,i})).filter(({x})=>ok(nz(x[0]+' '+x[1])));
  html=`<h2>Greek letters (${g.length})</h2><table><tr><th>Letter</th><th>Name</th><th>Bayer order</th></tr>${g.map(({x,i})=>`<tr><td>${x[1]}</td><td>${x[0]}</td><td>${i+1}</td></tr>`).join('')}</table>`}
 else{
  const find=()=>[mode==='star'?[]:CON.filter(c=>ok(nz(hayC[mode](c).join(' ')))).sort(order),(mode==='mean'||(!toks.length&&mode!=='star'))?[]:STARS.filter(s=>ok(nz(hayS[mode](s).join(' ')))).sort(order)];
  let[cs,ss]=find();if(!cs.length&&!ss.length&&toks.length){sub=true;[cs,ss]=find()}
  n=cs.length+ss.length;
  const keys=[...cs.map(c=>'c:'+c.id),...ss.map(s=>'s:'+s.i)];
  if(!keys.includes(SS.sel))SS.sel=toks.length?keys[0]||'':''; /* typing selects the best match */
  if(cs.length)html+=`<h2>Constellations (${cs.length})</h2><table><tr><th>Name</th><th>Abbr.</th><th>Genitive</th><th>Meaning</th></tr>${cs.map(c=>row('c:'+c.id,[c.name,c.id,c.gen,c.mean])).join('')}</table>`;
  if(ss.length)html+=`<h2>Stars (${ss.length})</h2><table><tr><th>Star</th><th>Designation</th><th>Constellation</th></tr>${ss.map(s=>row('s:'+s.i,[s.name+(s.alts.length?' / '+s.alts.join(' / '):''),`${s.sym} ${CONI[s.con].gen}`,CONI[s.con].name])).join('')}</table>`;
  if(!n)html='<p>No results.</p>'}
 $('#sres').innerHTML=html;detail()}
function detail(){
 const el=$('#sdetail'),[t,k]=SS.sel.split(':'),btn=(key,txt)=>`<button data-k="${key}">${txt}</button>`;
 if(t==='c'&&CONI[k]){const c=CONI[k],nb=(adj[k]?[...adj[k]]:[]).filter(i=>CONI[i]).map(i=>CONI[i]).sort((x,y)=>x.name<y.name?-1:1),st=STARS.filter(s=>s.con===k);
  el.innerHTML=`<h2>${c.name}</h2><p>Abbreviation: <b>${c.id}</b><br>Genitive: <b>${c.gen}</b><br>Meaning: <b>${c.mean}</b></p><p>Neighbours (${nb.length}):</p><div class="row">${nb.map(x=>btn('c:'+x.id,x.name)).join('')}</div>${st.length?`<p class="gap">Named stars:</p><div class="row">${st.map(s=>btn('s:'+s.i,`${s.name} ${s.sym}`)).join('')}</div>`:''}`}
 else if(t==='s'&&STARS[+k]){const s=STARS[+k],c=CONI[s.con];
  el.innerHTML=`<h2>${s.name}</h2><p><b>${s.sym} ${c.gen}</b> (${s.greek} ${c.gen})<br>${s.alts.length?'Also: '+s.alts.join(', ')+'<br>':''}In ${btn('c:'+c.id,c.name)}</p>`}
 else el.innerHTML='<h2>Details</h2><p class="hint">Select a result.</p>'}
function pick_(e){const r=e.target.closest('[data-k]');if(!r)return;SS.sel=r.dataset.k;
 if(r.closest('#sdetail')){const[t,k]=SS.sel.split(':');$('#q').value=t==='c'?CONI[k].name:STARS[+k].name;$('#sm').value='all'} /* chips jump: the search box follows */
 drawSearch()}

/* A save slot holds the whole site: both games, open tab, overlays, step size, race setting and typed answer.
   Select a slot once: it is then autosaved and re-opened automatically on every visit. */
let active=+localStorage.getItem('ioaa-active')||0,ready=false,timer=0;
const get=i=>{try{return JSON.parse(localStorage.getItem('ioaa-slot-'+i))}catch(e){return null}};
const put=(i,o,quiet)=>{try{localStorage.setItem('ioaa-slot-'+i,JSON.stringify(o));return true}catch(e){if(!quiet)alert('Could not save in this browser.');return false}};
function snapshot(){return clone({game,G,R,S,ui:{tl:$('#tl').checked,tb:$('#tb').checked,step:$('#step').value,min:$('#minsteps').value,ans:$('#ans').value,gra:$('#gra').value,gdec:$('#gdec').value,q:$('#q').value,sm:$('#sm').value,sel:SS.sel,ch:chGet()}})}
/* everything a slot owns goes back to its default (counters, settings, overlays, step, race setting, typed answer) */
function defaults(){Object.assign(S,{cross:1,rndFov:false,guessCoords:false,nmpz:false});Object.assign(G,{fov:145,ok:0,miss:0,gsum:0,gn:0,gres:null});$('#gra').value=$('#gdec').value='';Object.assign(R,{total:0,last:0,races:0,counted:false});
 $('#tl').checked=$('#tb').checked=false;$('#step').value='5';$('#minsteps').value='2';$('#ans').value='';$('#q').value='';$('#sm').value='all';SS.sel='';chSet(null)}
const syncSettings=()=>{$('#xs').value=S.cross;$('#xsv').textContent=S.cross.toFixed(1)+'x';$('#rf').checked=S.rndFov;$('#gc').checked=S.guessCoords;$('#nmpz').checked=S.nmpz};
function fresh(){defaults();R.start='';R.done=false;newRound();newRace();syncSettings();show(game)} /* brand-new state, same open tab */
function restore(s){defaults();Object.assign(G,s.G);Object.assign(R,s.R);Object.assign(S,s.S||{});const u=s.ui||{};syncSettings();
 $('#tl').checked=!!u.tl;$('#tb').checked=!!u.tb;if(u.step)$('#step').value=u.step;if(u.min)$('#minsteps').value=u.min;$('#ans').value=u.ans||'';$('#gra').value=u.gra||'';$('#gdec').value=u.gdec||'';$('#q').value=u.q||'';$('#sm').value=u.sm||'all';SS.sel=u.sel||'';chSet(u.ch);
 game=s.game;ui();draw();drawRace();show(game)}
function saveNow(){clearTimeout(timer);if(!ready||!active)return;const s=get(active);put(active,{started:(s&&s.started)||Date.now(),all:snapshot()},true)}
function saveSoon(){if(!ready||!active)return;clearTimeout(timer);timer=setTimeout(saveNow,500)}
const asave=()=>{$('#islot').value=active||1;$('#asave').textContent=active?`Autosave: slot ${active}`:'Autosave off: pick a slot in the menu'};
function select(i){saveNow();const s=get(i),from=active;active=i;localStorage.setItem('ioaa-active',i);
 if(s&&s.all)restore(s.all);else{if(from)fresh();put(i,{started:Date.now(),all:snapshot()})}slots();asave();$('#menu').hidden=$('#setmenu').hidden=true}
function exportSlot(i){saveNow();const s=get(i);if(!s||!s.all)return alert('This slot is empty.');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'iloveastro',version:1,started:s.started,all:s.all})],{type:'application/json'}));
 a.download=`iloveastro-slot${i}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function importFile(f){
 try{const slot=+$('#islot').value,j=JSON.parse(await f.text()),all=j.all||j;
  if(!(all&&['guess','race','search','charts'].includes(all.game)&&all.G&&all.R&&C[all.G.target]&&C[all.R.start]))throw 0;
  const old=get(slot);if(old&&old.all&&!confirm(`Replace the save in slot ${slot}?`))return;
  put(slot,{started:j.started||Date.now(),all});select(slot)}
 catch(e){alert('That file is not a valid iloveastro save.')}}
function slots(){const el=$('#slots');el.innerHTML='';
 for(let i=1;i<=3;i++){const s=get(i),has=s&&s.all,d=document.createElement('div'),r=document.createElement('div');r.className='row';
  d.append(`Slot ${i}${active===i?' (active)':''}: ${has?'started '+(s.started?new Date(s.started).toLocaleString():'(time unknown)'):'empty'}`,r);
  const add=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;r.append(b)};
  add('Select',()=>select(i));
  add('Clear',()=>{if(!has||!confirm(`Delete slot ${i}?`))return;localStorage.removeItem('ioaa-slot-'+i);if(active===i){active=0;localStorage.removeItem('ioaa-active');fresh()}slots();asave()});
  el.append(d)}}
function wire(){
 $('#tg').onclick=()=>show('guess');$('#tr').onclick=()=>show('race');$('#ts').onclick=()=>show('search');$('#tc').onclick=()=>show('charts');initCharts();
 $('#q').oninput=drawSearch;$('#sm').onchange=drawSearch;$('#sres').onclick=pick_;$('#sdetail').onclick=pick_;
 $('#q').onkeydown=e=>{if(e.key==='Enter'){const r=document.querySelector('#sres tr[data-k]');if(r){SS.sel=r.dataset.k;drawSearch()}}};
 const dd=(btn,menu,other)=>{$(btn).onclick=e=>{e.stopPropagation();$(other).hidden=true;const m=$(menu);m.hidden=!m.hidden;$(btn).setAttribute('aria-expanded',!m.hidden)}};
 dd('#burger','#menu','#setmenu');dd('#setbtn','#setmenu','#menu');
 document.addEventListener('click',e=>{if(!e.target.closest('#menuwrap'))$('#menu').hidden=true;if(!e.target.closest('#setwrap'))$('#setmenu').hidden=true});
 $('#xs').oninput=e=>{S.cross=+e.target.value;$('#xsv').textContent=S.cross.toFixed(1)+'x';draw()};
 $('#rf').onchange=e=>{S.rndFov=e.target.checked;saveSoon()};
 $('#gc').onchange=e=>{S.guessCoords=e.target.checked;ui()};
 $('#nmpz').onchange=e=>{S.nmpz=e.target.checked;drag=null;ui()};
 $('#ggo').onclick=guessCoords;$('#gra').onkeydown=$('#gdec').onkeydown=e=>{if(e.key==='Enter')guessCoords()};$('#gra').oninput=$('#gdec').oninput=saveSoon;
 $('#exp').onclick=()=>exportSlot(+$('#islot').value);
 $('#impb').onclick=()=>$('#imp').click();
 $('#fov').oninput=e=>{if(!S.nmpz)setFov(+e.target.value)};$('#fm').onclick=()=>{if(!S.nmpz)setFov(G.fov*.85)};$('#fp').onclick=()=>{if(!S.nmpz)setFov(G.fov/.85)};
 $('#tl').onchange=$('#tb').onchange=draw;
 document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{if(S.nmpz)return;turn(b.dataset.a,+b.dataset.s*(+$('#step').value)*D);draw()});
 $('#chk').onclick=()=>check(false);$('#ans').onkeydown=e=>{if(e.key==='Enter')check(false)};$('#ans').oninput=()=>check(true);
 $('#next').onclick=nextRound;$('#reset').onclick=()=>{if(S.nmpz)return;G.cam=clone(G.start);setFov(G.fov)};
 $('#imp').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)importFile(f)};
 $('#step').onchange=$('#minsteps').onchange=saveSoon;
 window.addEventListener('pagehide',saveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)saveNow()});
 $('#newrace').onclick=newRace;$('#restart').onclick=()=>{Object.assign(R,{path:[R.start],done:false});drawRace()};
 const cv=$('#sky');let drag=null;
 cv.onpointerdown=e=>{if(S.nmpz)return;drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
 cv.onpointermove=e=>{if(!drag)return;const a=G.fov*D/cv.getBoundingClientRect().width;turn('x',-(e.clientX-drag[0])*a);turn('y',(e.clientY-drag[1])*a);drag=[e.clientX,e.clientY];draw()};
 cv.onpointerup=cv.onpointercancel=()=>drag=null;
 cv.onwheel=e=>{e.preventDefault();if(!S.nmpz)setFov(G.fov*(e.deltaY>0?1.1:.91))}}
(async()=>{
 if(document.readyState!=='complete')await new Promise(r=>addEventListener('load',r)); /* all scripts (charts.js too) are ready */
 try{const[b,s,l,fab]=await Promise.all([load('constellations.bounds.min.geojson'),load('stars.6.min.geojson'),load('constellations.lines.min.geojson').catch(()=>({features:[]})),loadFab().catch(()=>null)]);
  prep(b,s,l,fab);wire();newRound();newRace();ready=true;{const sv=active&&get(active);if(sv&&sv.all)restore(sv.all);else active=0}slots();asave();$('#status').textContent=`Ready (v20): ${ids.length} constellations, ${segs.length?'Sky & Telescope':'fallback'} lines`}
 catch(e){$('#status').textContent='Error: '+e.message+' (see README)'}
})();
