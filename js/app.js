{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const monday=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return today(d)};
// ---------- 题库索引
const Q={};for(const f of FAMILIES)for(const r of f.list){const[id,lv,par,rel,how,q,ans,hint,sol,fig,src]=r;Q[id]={id,lv,par,rel,how,q,ans,hint,sol,fig,src,f,kids:[]}}
for(const k in Q)if(Q[k].par)Q[Q[k].par].kids.push(k);
const N=Object.keys(Q).length;
// ---------- 学生档案（本机保存；能连上共享数据时同步）
const KEY='shujing1';let S={cur:'',ps:[],imp:[]};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.ps))S={cur:s.cur||'',ps:s.ps,imp:s.imp||[]}}catch(e){}
const blank=n=>({i:Math.random().toString(36).slice(2,9),n,done:{},seen:{},tries:{},hint:{},combo:0,bonus:0,day:null,wk:null,streak:0,last:''});
const me=()=>S.ps.find(p=>p.i===S.cur);
const pts=p=>Object.values(p.done).reduce((a,b)=>a+b,0)+(p.bonus||0),cnt=p=>Object.keys(p.done).length,wkp=p=>p.wk&&p.wk.m===monday()?p.wk.p:0;
const TITLES=[[0,'山脚新人'],[100,'高考稳手'],[400,'一试选手'],[1000,'二试选手'],[2000,'集训队员'],[3200,'登顶者']];
const title=p=>TITLES.filter(t=>pts(p)>=t[0]).pop()[1];
let live=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}push()};
const merge=(a,b)=>{const o={...a,done:{...a.done},seen:{...b.seen,...a.seen},hint:{...b.hint,...a.hint},tries:{...b.tries,...a.tries}};for(const k in b.done)if(Q[k])o.done[k]=Math.max(o.done[k]||0,+b.done[k]||0);o.bonus=Math.max(a.bonus||0,b.bonus||0);if(b.wk&&(!a.wk||b.wk.m>a.wk.m||(b.wk.m===a.wk.m&&b.wk.p>a.wk.p)))o.wk=b.wk;if((b.last||'')>(a.last||'')){o.last=b.last;o.streak=b.streak;o.day=b.day}return o};
// ---------- 共享排行榜：每个登录用户写自己的一份文档
// 公开的只有昵称和分数（board）；做题记录写在只有本人能读的私人区
let db=null,uid='',admin=false,ready=false,busy=false,again=false,canSync=true,tm=0,remote=[],hide=[],sentB='',sentP='';
const mineDoc=()=>db.doc('data/users/'+uid+'/progress');
const slim=p=>({i:p.i,n:p.n,p:pts(p),s:cnt(p),w:p.wk||null});
function absorb(d){for(const r of Array.isArray(d.ps)?d.ps:[]){if(!r||!r.i)continue;const q={...blank('')};for(const k in q)if(r[k]!=null)q[k]=JSON.parse(JSON.stringify(r[k]));q.i=String(r.i);q.n=String(r.n||'同学').slice(0,12);const k=S.ps.findIndex(p=>p.i===q.i);if(k<0)S.ps.push(q);else S.ps[k]=merge(S.ps[k],q)}
  for(const r of Array.isArray(d.imp)?d.imp:[]){const k=S.imp.find(p=>p.i===r.i);if(!k)S.imp.push({...r});else if((+r.p||0)>k.p)Object.assign(k,r)}if(!me()&&S.ps[0])S.cur=S.ps[0].i}
function push(){if(!db||!ready||!canSync||!uid)return;clearTimeout(tm);tm=setTimeout(flush,1200)}
async function flush(){if(busy){again=true;return}if(!S.ps.length&&!S.imp.length)return;busy=true;
  try{const s=await mineDoc().get();if(s.exists)absorb(s.data());const v={ps:S.ps,imp:S.imp},j=JSON.stringify(v);if(j!==sentP){await mineDoc().set(JSON.parse(j));sentP=j}}catch(e){}
  try{const v={ps:S.ps.map(slim),imp:S.imp},j=JSON.stringify(v);if(j!==sentB){await db.doc('board/'+uid).set(JSON.parse(j));sentB=j}}catch(e){canSync=false;live='read'}
  busy=false;drawRank();if(again){again=false;push()}}
async function connect(){if(!window.claude||!claude.use)return;try{const[d,u]=await Promise.all([claude.use('db'),claude.use('user')]);if(!d)return;db=d;uid=u?await u.id()||'':'';try{admin=!!(u&&await u.canEdit())}catch(e){}live='on';
  db.collection('board').onSnapshot(s=>{remote=[];for(const x of s.docs){const v=x.data()||{};if(x.id==='_hide')hide=Array.isArray(v.ids)?v.ids.map(String):[];else remote.push({id:x.id,d:v})}drawRank()},()=>{live=null;drawRank()});
  if(uid){try{const s=await mineDoc().get();if(s.exists)absorb(s.data())}catch(e){}ready=true;save();if(document.activeElement?.tagName!=='INPUT')show();else head()}else live='read'}catch(e){live=null}drawRank()}
// ---------- 顶部
if(innerWidth<600)$('hero').setAttribute('viewBox','125 0 500 300');
const LEN=$('trail').getTotalLength?$('trail').getTotalLength():0;
$('camps').innerHTML=[['高考',.06],['一试',.42],['二试',.68],['集训',.93]].map(([t,k])=>{const p=LEN?$('trail').getPointAtLength(LEN*k):{x:0,y:0};return`<circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#fff"/><text x="${p.x+(t==='集训'?-42:12)}" y="${p.y+(t==='集训'?-4:5)}" font-weight="700" stroke="#0b3a38" stroke-width="3" paint-order="stroke">${t}</text>`}).join('');
function head(){const p=me();$('who').textContent=p?`${p.n} · ${title(p)}`:'选择或加入同学';const v=p?pts(p):0,nx=TITLES.find(t=>t[0]>v);
  $('stat').innerHTML=`<div class="wrap" style="display:flex;flex-wrap:wrap;gap:6px 28px;width:100%">${[[v,'积分'],[`${p?cnt(p):0}<small style="font-size:14px">/${N}</small>`,'答对题数'],[p?p.combo:0,'连对'],[p&&p.last?p.streak:0,'坚持天数'],[nx?nx[0]-v:'已登顶',nx?`分后升为“${nx[1]}”`:'最高称号']].map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}</div>`;
  if(LEN){const s=[0,100,400,1000,2000,3200],k=[0,.06,.42,.68,.93,1];let i=0;while(i<4&&v>=s[i+1])i++;const t=Math.min(1,k[i]+(k[i+1]-k[i])*(v-s[i])/(s[i+1]-s[i])),q=$('trail').getPointAtLength(LEN*t);$('me').setAttribute('transform',`translate(${q.x} ${q.y})`)}}
// ---------- 导航
const TABS=[['map','攀登图'],['day','今日五题'],['lab','几何实验室'],['rank','排行榜'],['idea','思想抓手']];let tab='map',fam=null,cur=null;
$('nav').innerHTML=TABS.map(([i,n])=>`<button role="tab" id="t-${i}">${n}</button>`).join('');
for(const[i]of TABS)$('t-'+i).onclick=()=>{location.hash=i};
function route(){const h=location.hash.slice(1),m=/^r-([A-L])$/.exec(h);if(m){tab='map';if(!fam||fam.id!==m[1]){fam=FAMILIES.find(f=>f.id===m[1]);if(!cur||Q[cur].f!==fam)cur=fam.list[0][0]}}else{tab=TABS.some(t=>t[0]===h)?h:'map';if(tab==='map')fam=null}show()}
addEventListener('hashchange',route);
function open(id){cur=id;fam=Q[id].f;tab='map';const h='#r-'+fam.id;if(location.hash!==h)location.hash=h;else show();if(innerWidth<960)setTimeout(()=>$('card1').scrollIntoView({block:'start'}),30)}
function show(){$('top').classList.toggle('short',tab!=='map'||!!fam);for(const[i]of TABS){$('p-'+i).hidden=i!==tab;$('t-'+i).setAttribute('aria-selected',i===tab)}head();({map:drawMap,day:drawDay,lab:drawLab,rank:drawRank,idea:()=>{}})[tab]()}
const all=show;
// ---------- 路线与关系图
function drawMap(){const p=me();$('mapHome').hidden=!!fam;$('famBox').hidden=!fam;
  if(!fam){$('fams').innerHTML=FAMILIES.map(f=>`<button data-f="${f.id}"><span class="mut">${f.board}</span><h3>${f.name}</h3><span class="mut">${f.idea}</span><span class="steps">${[...f.list].sort((a,b)=>a[1]-b[1]).map(r=>`<i class="L${r[1]}${p&&r[0]in p.done?' ok':''}"></i>`).join('')}</span></button>`).join('');return}
  $('famT').textContent=fam.name;$('famI').textContent='核心想法：'+fam.idea;graph();card('card1',cur)}
$('fams').onclick=e=>{const b=e.target.closest('[data-f]');if(b)location.hash='r-'+b.dataset.f};
$('back').onclick=()=>{location.hash='map'};
function graph(){const p=me(),svg=$('map'),W=Math.max(300,svg.clientWidth||svg.parentNode.clientWidth),ord=[],rows={},dep={};
  const go=id=>{ord.push(id);const q=Q[id];dep[id]=q.par&&Q[q.par].lv===q.lv?dep[q.par]+1:0;q.kids.forEach(go)};go(fam.list[0][0]);
  for(const id of ord){const k=Q[id].lv*10+dep[id];(rows[k]=rows[k]||[]).push(id)}
  const ks=Object.keys(rows).map(Number).sort((a,b)=>b-a),pos={};let y=0,bands='',lastLv=0,H=0;const rh=74,pad=30;
  for(const k of ks){const lv=Math.floor(k/10);if(lv!==lastLv){y+=pad;const cntR=ks.filter(z=>Math.floor(z/10)===lv).length;bands+=`<g class="L${lv}"><rect x="0" y="${y-pad}" width="${W}" height="${cntR*rh+pad}" fill="var(--c)" opacity=".1"/><path d="M0 ${y-pad}L${W*.2} ${y-pad-9} ${W*.42} ${y-pad} ${W*.66} ${y-pad-12} ${W*.85} ${y-pad} ${W} ${y-pad-6}V${y-pad+1}H0Z" fill="var(--c)" opacity="${H?.22:0}"/><text class="bn" x="12" y="${y-pad+22}">${LV[lv]} · ${PTS[lv]} 分</text></g>`;H=1;lastLv=lv}
    const r=rows[k],n=r.length,st=W/n;r.forEach((id,i)=>pos[id]=[st*(i+.5)+(n===1?(ord.indexOf(id)%2?1:-1)*W*.06:0),y+rh/2+4]);y+=rh}
  const nb=new Set([cur,Q[cur].par,...Q[cur].kids]);
  const ed=ord.filter(id=>Q[id].par).map(id=>{const a=pos[Q[id].par],b=pos[id],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],hi=id===cur||Q[id].par===cur;return[`<path class="ed${hi?' hi':''}" d="M${a}Q${a[0]} ${m[1]} ${m}T${b}"/>`,`<circle class="rl" cx="${m[0]}" cy="${m[1]}" r="9"/><text class="rt" x="${m[0]}" y="${m[1]+4}">${Q[id].rel}</text>`]});
  svg.setAttribute('viewBox',`0 0 ${W} ${y+6}`);svg.style.height=y+6+'px';
  svg.innerHTML=bands+ed.map(e=>e[0]).join('')+ed.map(e=>e[1]).join('')+ord.map(id=>{const[x,z]=pos[id],o=p&&id in p.done;return`<g class="nd L${Q[id].lv}${o?' ok':''}${id===cur?' on':''}" data-q="${id}" tabindex="0" role="button" aria-label="${id} ${LV[Q[id].lv]}${o?' 已答对':''}"><circle cx="${x}" cy="${z}" r="24" style="fill:transparent;stroke:none"/><circle class="ring" cx="${x}" cy="${z}" r="22"/><circle cx="${x}" cy="${z}" r="17"/><text x="${x}" y="${z+5}">${id}</text></g>`}).join('')}
const pick=e=>{const g=e.target.closest&&e.target.closest('[data-q]');if(!g)return;if(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;e.preventDefault();cur=g.dataset.q;graph();card('card1',cur);if(innerWidth<960)$('card1').scrollIntoView({block:'nearest'})};
$('map').addEventListener('click',pick);$('map').addEventListener('keydown',pick);
let rw=0;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;if(tab==='map'&&fam)graph()}});
// ---------- 题卡
const open1={};// 本次打开的状态：反馈、是否显示提示和解答
function card(box,id){const q=Q[id],p=me(),st=open1[id]||(open1[id]={v:'',msg:'',kind:'',hint:false,sol:false}),ok=p&&id in p.done,par=q.par?Q[q.par]:null;
  if(ok)st.sol=true;
  const nbs=[...(par?[[par.id,par.lv,'回到上级题 '+par.id]]:[]),...q.kids.map(k=>[k,Q[k].lv,Q[k].how])].map(([k,l,t])=>[k,l>q.lv?'升维 ↑':l<q.lv?'降维 ↓':'变式 →',t,l]).sort((a,b)=>b[3]-a[3]);
  const lk=LINKS.filter(l=>l[0]===id||l[1]===id).map(l=>[l[0]===id?l[1]:l[0],l[2]]);
  let figs='';if(q.fig)try{figs=FIGS[q.fig]().svg()}catch(e){}
  $(box).className='card L'+q.lv;$(box).style.cssText+='';
  $(box).innerHTML=`<div><span class="tag">${LV[q.lv]}</span><span class="tag o">${id}</span>${q.src?`<span class="tag o">${q.src}</span>`:''}<span class="mut">${PTS[q.lv]} 分</span></div>
  ${par?`<p class="mut" style="margin-top:8px">由 ${par.id} 改编：${esc(q.how)}</p>`:'<p class="mut" style="margin-top:8px">这条路线的母题</p>'}
  <p class="q">${esc(q.q)}</p>${figs}
  ${ok?`<div class="msg good">${st.kind==='good'?esc(st.msg):`已答对，得 ${p.done[id]} 分`}。答案：${esc(q.ans)}</div>`:`<form class="ans"><input id="${box}-in" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="答案" placeholder="输入答案，例如 3√2/2"><button class="go">提交</button></form><div class="keys">${['√','π','/','^','(',')','−'].map(k=>`<button type="button" data-k="${k}">${k}</button>`).join('')}</div>`}
  ${st.msg&&!(ok&&st.kind==='good')?`<div class="msg ${st.kind}" role="status">${esc(st.msg)}</div>`:''}
  ${st.hint&&!ok?`<div class="msg"><b>提示</b> ${esc(q.hint)}</div>`:''}${st.sol?`<div class="msg"><b>解答</b> ${esc(q.sol)}</div>`:''}
  ${ok?'':`<div class="seg">${st.hint?'':'<button data-a="hint">看提示（得分打八折）</button>'}${st.sol?'':'<button data-a="sol">看解答（今天不得分）</button>'}</div>`}
  <h3 style="margin-top:20px">接着爬</h3><div class="nb">${nbs.map(([k,w,t,l])=>`<button class="L${l}" data-o="${k}"><b>${w}</b><span>${esc(t)}${p&&k in p.done?'（已答对）':''}</span></button>`).join('')}${lk.map(([k,t])=>`<button class="L${Q[k].lv}" data-o="${k}"><b>跨路线</b><span>${esc(Q[k].f.name)} ${k}：${esc(t)}</span></button>`).join('')}</div>`;
  const inp=$(box+'-in');if(inp){inp.value=st.v;inp.oninput=()=>{st.v=inp.value};$(box).querySelector('form').onsubmit=e=>{e.preventDefault();submit(box,id,inp.value)}}
  $(box).onclick=e=>{const k=e.target.closest('[data-k]');if(k&&inp){const a=inp.selectionStart??inp.value.length,b=inp.selectionEnd??a;inp.value=inp.value.slice(0,a)+k.dataset.k+inp.value.slice(b);st.v=inp.value;inp.focus();inp.setSelectionRange(a+1,a+1);return}
    const o=e.target.closest('[data-o]');if(o){open(o.dataset.o);return}
    const a=e.target.closest('[data-a]');if(!a)return;if(!me()){ask();return}const u=me();if(a.dataset.a==='hint'){st.hint=true;u.hint[id]=1}else{st.sol=true;st.hint=true;u.seen[id]=today();u.combo=0}save();head();card(box,id)}}
function submit(box,id,val){const p=me();if(!p){ask();return}const q=Q[id],st=open1[id],v=calc(val),t=calc(q.ans);
  const tell=(k,m)=>{st.kind=k;st.msg=m;card(box,id);const i=$(box+'-in');if(i){i.focus();i.select()}};
  if(isNaN(v)||!isFinite(v)){tell('','没读懂这个写法。可以写成 7/27、3√2、(1+√5)/2 或 2^10。');return}
  const er=Math.abs(v-t)/Math.max(1,Math.abs(t));
  if(er>1e-7){if(er<.004){tell('','数值很接近，请写成精确值，不要写近似小数。');return}p.tries[id]=(p.tries[id]||0)+1;p.combo=0;save();head();tell('bad',p.tries[id]===1?'不对。先检查取等条件或边界情形，再试一次。':'还不对。可以看提示，或者先去做下面的降维题。');return}
  const seenDay=p.seen[id],n=p.tries[id]||0;let g=PTS[q.lv];
  if(seenDay===today()){st.kind='';st.msg='答案正确。今天看过解答，所以不计分，明天来重做可以得一半分。';card(box,id);return}
  if(n===0&&!p.hint[id]&&!seenDay)p.combo++;
  g*=Math.max(.4,1-.2*n);if(p.hint[id])g*=.8;if(seenDay)g=PTS[q.lv]*.5;const cb=Math.min(5,Math.max(0,p.combo-1));if(n===0&&!p.hint[id]&&!seenDay)g*=1+cb*.1;g=Math.round(g);
  p.done[id]=g;const m=monday();if(!p.wk||p.wk.m!==m)p.wk={m,p:0};p.wk.p+=g;
  const d=today();if(p.last!==d){const y=new Date();y.setDate(y.getDate()-1);p.streak=p.last===today(y)?p.streak+1:1;p.last=d}
  st.kind='good';st.msg=`答对了，+${g} 分${cb&&n===0&&!p.hint[id]&&!seenDay?`（连对加成 ${cb*10}%）`:''}`;
  if(p.day&&p.day.d===d&&!p.day.b&&p.day.q.every(k=>k in p.done)){p.day.b=1;p.bonus=(p.bonus||0)+30;p.wk.p+=30;st.msg+='。今日五题全部完成，再加 30 分'}
  save();head();if(tab==='map')graph();card(box,id);if(tab==='day')dayHead()}
// ---------- 今日五题：按当前水平挑没做过的
let di=0;
function daySet(p){const d=today();if(p.day&&p.day.d===d&&p.day.q.every(k=>Q[k]))return;let s=0;for(const c of d+p.i)s=(s*31+c.charCodeAt(0))>>>0;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  const v=pts(p),mix=v<100?[1,1,1,2,2]:v<400?[1,2,2,2,2]:v<1000?[2,2,2,3,3]:v<2000?[2,2,3,3,4]:[2,3,3,4,4],pool=Object.keys(Q).filter(k=>!(k in p.done)),out=[],fs=new Set;
  for(const l of mix){let c=pool.filter(k=>!out.includes(k)&&Q[k].lv===l&&!fs.has(Q[k].f.id));if(!c.length)c=pool.filter(k=>!out.includes(k));if(!c.length)break;const k=c[Math.floor(rnd()*c.length)];out.push(k);fs.add(Q[k].f.id)}p.day={d,q:out,b:0};di=0;save()}
function dayHead(){const p=me();$('dayD').innerHTML=p.day.q.map((k,i)=>`<button data-i="${i}" class="L${Q[k].lv}" aria-label="第 ${i+1} 题" style="border-color:var(--c);${i===di?'outline:3px solid var(--ink);':''}${k in p.done?'background:var(--c);color:var(--bg)':''}">${i+1}</button>`).join('')}
function drawDay(){const p=me();if(!p){$('dayI').textContent='先选择或加入一位同学，再按水平出题。';$('dayD').innerHTML='<button class="go" id="dj">加入</button>';$('dj').onclick=ask;$('card2').className='';$('card2').innerHTML='';return}daySet(p);$('dayI').textContent=p.day.q.length?'按你现在的积分挑题，每天更新。全部答对额外加 30 分。':'题库已经全部做完了。';dayHead();if(!p.day.q.length)return;di=Math.min(di,p.day.q.length-1);card('card2',p.day.q[di])}
$('dayD').onclick=e=>{const b=e.target.closest('[data-i]');if(b){di=+b.dataset.i;drawDay()}};
// ---------- 几何实验室
let L=LABS[0],LP={};const BOX=[-4,-3.25,4,3.25],PX=innerWidth<700?400:640,Z=PX/8;$('stage').setAttribute('viewBox',`0 0 ${PX} ${PX*6.5/8}`);const cp=h=>Object.fromEntries(Object.entries(h).map(([k,v])=>[k,[...v]]));
$('labs').innerHTML=LABS.map(l=>`<button data-l="${l.id}">${l.name}</button>`).join('');
$('labs').onclick=e=>{const b=e.target.closest('[data-l]');if(b){L=LABS.find(l=>l.id===b.dataset.l);LP={};drawLab()}};
$('labR').onclick=()=>{LP={};drawLab()};$('labQ').onclick=()=>open(L.q);
function drawLab(){if(!Object.keys(LP).length)LP=cp(L.h);for(const b of $('labs').children)b.setAttribute('aria-pressed',b.dataset.l===L.id);$('labT').textContent=L.name;$('labS').textContent=L.say;
  $('hds').innerHTML=Object.keys(L.h).map(k=>`<g class="hd" data-h="${k}" tabindex="0" role="slider" aria-label="点 ${k}" aria-valuetext=""><circle r="26"/><circle r="9"/><text class="g-t" y="-15">${k}</text></g>`).join('');paint()}
function paint(){if(L.fix)L.fix(LP);const g=new Pic(BOX,PX);let r=[];try{r=L.draw(g,LP);const h=g.inner();if(!/NaN|Infinity/.test(h))$('art').innerHTML=h}catch(e){}
  $('reads').innerHTML=r.map(([a,b])=>`<div><span>${a}</span><b>${/NaN|Inf/.test(b)?'—':b}</b></div>`).join('');
  for(const h of $('hds').children){const p=LP[h.dataset.h];h.setAttribute('transform',`translate(${(p[0]-BOX[0])*Z} ${(BOX[3]-p[1])*Z})`);h.setAttribute('aria-valuetext',p.map(n2).join(', '))}}
let dg=null,raf=0;const clamp=p=>[Math.max(-3.85,Math.min(3.85,p[0])),Math.max(-3.1,Math.min(3.1,p[1]))],req=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})};
$('stage').addEventListener('pointerdown',e=>{const h=e.target.closest('[data-h]');if(!h)return;dg=h.dataset.h;$('stage').setPointerCapture(e.pointerId);e.preventDefault()});
$('stage').addEventListener('pointermove',e=>{if(!dg)return;const b=$('stage').getBoundingClientRect();LP[dg]=clamp([(e.clientX-b.left)/b.width*8-4,3.25-(e.clientY-b.top)/b.height*6.5]);req()});
for(const t of['pointerup','pointercancel'])$('stage').addEventListener(t,()=>{dg=null});
$('stage').addEventListener('keydown',e=>{const h=e.target.closest('[data-h]'),m={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(!h||!m)return;e.preventDefault();const k=h.dataset.h;LP[k]=clamp(V.add(LP[k],m));req()});
// ---------- 排行榜
let rs='p';$('rankS').innerHTML='<button data-r="p">总积分</button><button data-r="w">本周积分</button><button data-r="s">答对题数</button>';
$('rankS').onclick=e=>{const b=e.target.closest('[data-r]');if(b){rs=b.dataset.r;drawRank()}};
function rows(){const m=new Map,put=(i,n,p,s,w)=>{i=String(i);n=String(n||'同学').slice(0,12);p=Math.max(0,Math.min(20000,+p||0));s=Math.max(0,Math.min(N,+s||0));w=Math.max(0,Math.min(p,+w||0));const o=m.get(i);if(!o||p>o.p)m.set(i,{i,n,p,s,w})},wk=w=>w&&w.m===monday()?w.p:0;
  for(const r of remote){for(const x of Array.isArray(r.d.ps)?r.d.ps:[])if(x)put(x.i,x.n,x.p,x.s,wk(x.w));for(const x of Array.isArray(r.d.imp)?r.d.imp:[])if(x)put(x.i,x.n,x.p,x.s,wk(x.w))}
  for(const p of S.ps)put(p.i,p.n,pts(p),cnt(p),wkp(p));for(const x of S.imp)put(x.i,x.n,x.p,x.s,wk(x.w));return[...m.values()].filter(x=>!hide.includes(x.i)).sort((a,b)=>b[rs]-a[rs]||b.p-a.p)}
function drawRank(){if(tab!=='rank')return;for(const b of $('rankS').children)b.setAttribute('aria-pressed',b.dataset.r===rs);
  $('rankI').textContent=live==='on'?'大家的成绩会自动更新。':live==='read'?'你能看到榜单，但没有上榜权限。请把成绩码交给老师。':'现在只显示这台设备上的成绩。';
  const r=rows();let rk=0,lp=null;$('rank').tBodies[0].innerHTML=r.slice(0,100).map((x,i)=>{if(x[rs]!==lp){rk=i+1;lp=x[rs]}return`<tr class="${x.i===S.cur?'me':''}"><td>${rk}</td><td class="n">${esc(x.n)}${admin&&x.i!==S.cur?` <button class="lnk mut" data-x="${esc(x.i)}">隐藏</button>`:''}</td><td class="r">${x.s}</td><td class="r">${rs==='w'?x.w:x.p}</td></tr>`}).join('');
  $('unh').hidden=!(admin&&hide.length);$('rankE').textContent=r.length?'':'还没有人上榜。加入一位同学，答对第一题就会出现在这里。'}
const setHide=async v=>{try{await db.doc('board/_hide').set({ids:v})}catch(e){note('没有保存成功，请稍后再试。')}};
$('rank').onclick=e=>{const b=e.target.closest('[data-x]');if(b){b.disabled=true;setHide([...hide,b.dataset.x])}};$('unh').onclick=()=>setHide([]);
const ck=s=>{let h=7;for(const c of s)h=(h*33+c.charCodeAt(0))%99991;return h},b64=s=>btoa(String.fromCharCode(...new TextEncoder().encode(s))),un=s=>new TextDecoder().decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));
const note=m=>{$('codeM').hidden=false;$('codeM').textContent=m};
$('cpy').onclick=async()=>{const p=me();if(!p){ask();return}const b=JSON.stringify([p.i,p.n,pts(p),cnt(p),p.wk]),c='SJ1.'+b64(b)+'.'+ck(b);$('codeOut').hidden=false;$('codeOut').value=c;try{await navigator.clipboard.writeText(c);note('成绩码已复制，发给老师即可。')}catch(e){$('codeOut').select();note('请手动复制上面的成绩码。')}};
$('imp').onclick=()=>{let ok=0,bad=0;for(const l of $('codeIn').value.split(/\s+/).filter(Boolean)){try{const[t,b,k]=l.split('.');const s=un(b);if(t!=='SJ1'||ck(s)!==+k)throw 0;const[i,n,p,c,w]=JSON.parse(s),x={i:String(i),n:String(n).slice(0,12),p:+p||0,s:+c||0,w:w||null},o=S.imp.findIndex(z=>z.i===x.i);if(o<0)S.imp.push(x);else if(x.p>=S.imp[o].p)S.imp[o]=x;ok++}catch(e){bad++}}
  if(ok){$('codeIn').value='';save()}drawRank();note(ok||bad?`录入 ${ok} 人${bad?`，${bad} 条读不出来，请让学生重新复制`:''}。`:'先粘贴成绩码。')};
// ---------- 思想抓手
$('ideas').innerHTML=[['一时没有头绪','从 n = 1、2、3 做起，看多一个对象时变了什么。','L'],['字母地位相同','不妨设大小顺序，减少情况。先确认式子真的对称。','A'],['情况太多','先估计大小，压成几种，再分类。','H'],['正面太难','假设结论不成立，白得一个条件。整数题里 x > y 就是 x ≥ y + 1。','B'],['有限个对象','取最大、最小、最近、最多的那个，再推矛盾。','F'],['要证“必有两个”','自己造抽屉：希望两个对象有什么关系，就按它分类。','F'],['整除和“不可能”','看奇偶，看余数，余数会循环。','G'],['数不出来','数反面，找对应，或者把同一件事数两次。','E'],['式子难看','把最难看的一块当成一个字母，马上写出范围。','D'],['最值怎么拆','先猜取等条件，再由“积是定值”倒推拆法。','A'],['好几个变量','冻住其他的，一次只动一个或两个。','K'],['要证“存在”','直接造一个。每个字母都是一次时，只看端点。','B'],['中点和角平分线','中点想倍长，角平分线想弧中点。','I'],['折线求最短','对称或旋转，把折线拉直。','K'],['很多圆和垂足','找四点共圆，用它搬角。','J'],['递推式陌生','找不动点、取倒数、取对数，化成等差或等比。','C']].map(([a,b,f])=>`<article><h3>${a}</h3><p>${b}</p><button class="lnk" data-f="${f}">去练：${FAMILIES.find(x=>x.id===f).name}</button></article>`).join('');
$('ideas').onclick=e=>{const b=e.target.closest('[data-f]');if(b)location.hash='r-'+b.dataset.f};
// ---------- 选人
function ask(){$('pl').innerHTML=S.ps.map(p=>`<button data-p="${esc(p.i)}">${esc(p.n)} · ${pts(p)} 分</button>`).join('')||'<p class="mut">这台设备上还没有同学。</p>';if($('dlg').showModal)$('dlg').showModal();else $('dlg').setAttribute('open','');$('nn').focus()}
$('who').onclick=ask;$('dc').onclick=()=>$('dlg').close();
$('pl').onclick=e=>{const b=e.target.closest('[data-p]');if(b){S.cur=b.dataset.p;for(const k in open1)delete open1[k];di=0;save();$('dlg').close();show()}};
$('nf').onsubmit=e=>{e.preventDefault();const n=$('nn').value.trim();if(!n)return;const p=blank(n);S.ps.push(p);S.cur=p.i;for(const k in open1){const v=open1[k].v;open1[k]={v,msg:'',kind:'',hint:false,sol:false}}$('nn').value='';di=0;save();$('dlg').close();show()};
// ---------- 启动；页面更新时保留正在输入的答案
const hot=window.claude&&claude.hot;if(hot&&hot.snapshot)hot.snapshot(()=>({cur,o:open1}));
const boot=d=>{if(d&&d.cur&&Q[d.cur]){cur=d.cur;for(const k in d.o||{})if(Q[k])open1[k]=d.o[k]}route()};
if(hot&&hot.ready)hot.ready(boot);else boot((hot&&hot.data)||null);
connect();
}
