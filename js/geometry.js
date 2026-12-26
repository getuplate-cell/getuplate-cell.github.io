// 平面几何工具：点是 [x,y]，所有交点、垂足、切点都现算
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],mul:(a,k)=>[a[0]*k,a[1]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1],crs:(a,b)=>a[0]*b[1]-a[1]*b[0],len:a=>Math.hypot(a[0],a[1])};
const D=(a,b)=>V.len(V.sub(a,b)),mid=(a,b)=>V.mul(V.add(a,b),.5),pol=(r,d)=>[r*Math.cos(d*Math.PI/180),r*Math.sin(d*Math.PI/180)];
const lerp=(a,b,t)=>V.add(a,V.mul(V.sub(b,a),t));
const foot=(p,a,b)=>{const u=V.sub(b,a);return V.add(a,V.mul(u,V.dot(V.sub(p,a),u)/V.dot(u,u)))};
const refl=(p,a,b)=>V.sub(V.mul(foot(p,a,b),2),p);
const meet=(a,b,c,d)=>{const u=V.sub(b,a),w=V.sub(d,c);return V.add(a,V.mul(u,V.crs(V.sub(c,a),w)/V.crs(u,w)))};
const circum=(a,b,c)=>{const m=mid(a,b),n=mid(a,c),p=v=>[-v[1],v[0]];const o=meet(m,V.add(m,p(V.sub(b,a))),n,V.add(n,p(V.sub(c,a))));return[o,D(o,a)]};
const wsum=(ps,ws)=>{const s=ws.reduce((x,y)=>x+y);return ps.reduce((r,p,i)=>V.add(r,V.mul(p,ws[i]/s)),[0,0])};
const incen=(a,b,c)=>wsum([a,b,c],[D(b,c),D(c,a),D(a,b)]),excen=(a,b,c)=>wsum([a,b,c],[-D(b,c),D(c,a),D(a,b)]);
const second=(o,p,q)=>V.sub(V.mul(foot(o,p,q),2),p);
const ang=(v,a,b)=>{const u=V.sub(a,v),w=V.sub(b,v);return Math.abs(Math.atan2(V.crs(u,w),V.dot(u,w)))*180/Math.PI};
const rot=(p,o,d)=>{const u=V.sub(p,o),c=Math.cos(d*Math.PI/180),s=Math.sin(d*Math.PI/180);return V.add(o,[u[0]*c-u[1]*s,u[0]*s+u[1]*c])};
const chord=(o,r,a,b)=>{const h=foot(o,a,b),u=V.sub(b,a),t=Math.sqrt(Math.max(0,r*r-D(h,o)**2))/V.len(u);return[V.sub(h,V.mul(u,t)),V.add(h,V.mul(u,t))]};
// 画图：收集图元，最后按范围缩放成 SVG
class Pic{
  constructor(box,px){this.s=[];this.t=[];this.box=box;this.px=px||320;this.b=[1e9,1e9,-1e9,-1e9]}
  _(...ps){for(const p of ps){this.b[0]=Math.min(this.b[0],p[0]);this.b[1]=Math.min(this.b[1],p[1]);this.b[2]=Math.max(this.b[2],p[0]);this.b[3]=Math.max(this.b[3],p[1])}return this}
  path(ps,c='k',o=''){this.s.push(k=>`<path class="g-${c}" ${o} d="M${ps.map(p=>k(p).join(' ')).join('L')}"/>`);return this._(...ps)}
  seg(...a){let c='k',o='';if(typeof a[a.length-1]==='string')c=a.pop();if(c.endsWith('-')){c=c.slice(0,-1);o='stroke-dasharray="5 5"'}return this.path(a,c,o)}
  poly(...a){let c='k';if(typeof a[a.length-1]==='string')c=a.pop();return this.seg(...a,a[0],c)}
  fill(...a){this.s.unshift(k=>`<path class="g-f" d="M${a.map(p=>k(p).join(' ')).join('L')}Z"/>`);return this}
  circ(o,r,c='g'){let d='';if(c.endsWith('-')){c=c.slice(0,-1);d='stroke-dasharray="5 5"'}this.s.push((k,z)=>`<circle class="g-${c}" ${d} cx="${k(o)[0]}" cy="${k(o)[1]}" r="${(r*z).toFixed(1)}"/>`);return this._([o[0]-r,o[1]-r],[o[0]+r,o[1]+r])}
  curve(f,a,b,c='g'){return this.path(Array.from({length:81},(_,i)=>f(a+(b-a)*i/80)),c)}
  right(v,a,b){this.s.push((k,z)=>{const e=10/z,u=V.mul(V.sub(a,v),e/D(a,v)),w=V.mul(V.sub(b,v),e/D(b,v));return`<path class="g-g" d="M${[V.add(v,u),V.add(V.add(v,u),w),V.add(v,w)].map(p=>k(p).join(' ')).join('L')}"/>`});return this}
  pt(n,p,d=90,c=''){this._(p);this.t.push(k=>{const q=k(p),u=pol(15,d),m=/^([A-Z])(.*)$/.exec(n);return`<circle class="g-d" cx="${q[0]}" cy="${q[1]}" r="3"/><text class="g-t ${c}" x="${(+q[0]+u[0]).toFixed(1)}" y="${(+q[1]-u[1]+5).toFixed(1)}">${m?m[1]:n}${m&&m[2]?(m[2]==="'"?'′':`<tspan font-size="10" dy="4">${m[2]}</tspan>`):''}</text>`});return this}
  txt(t,p,c=''){this.t.push(k=>{const q=k(p);return`<text class="g-n ${c}" x="${q[0]}" y="${+q[1]+5}">${t}</text>`});return this}
  inner(){const m=this.box?0:26,b=this.box||this.b,w=b[2]-b[0]||1,h=b[3]-b[1]||1,z=(this.px-2*m)/(this.box?w:Math.max(w,h*1.15)),k=p=>[(m+(p[0]-b[0])*z).toFixed(1),(m+(b[3]-p[1])*z).toFixed(1)];this.W=w*z+2*m;this.H=h*z+2*m;return this.s.map(f=>f(k,z)).join('')+this.t.map(f=>f(k,z)).join('')}
  svg(){const i=this.inner();return`<svg class="geo" viewBox="0 0 ${this.W.toFixed(0)} ${this.H.toFixed(0)}" role="img" aria-label="题目配图">${i}</svg>`}
}
const tri3=(a,b,c)=>{const x=(c*c+a*a-b*b)/(2*a);return[[x,Math.sqrt(c*c-x*x)],[0,0],[a,0]]};
const abc=(g,a,b,c)=>g.poly(a,b,c).pt('A',a,90).pt('B',b,200).pt('C',c,-20);
const ell=t=>[2*Math.cos(t),Math.sin(t)];
const FIGS={
  tri(){const[a,b,c]=tri3(5,6,4),g=new Pic;return abc(g,a,b,c).txt('4',[-.12,2.1]).txt('6',[3.2,2.2]).txt('5',[2.5,-.4])},
  bis(){const[a,b,c]=tri3(5,6,4),g=new Pic;return abc(g,a,b,c).seg(a,[2,0],'b').pt('D',[2,0],-90).txt('4',[-.12,2.1]).txt('6',[3.2,2.2])},
  med(){const[a,b,c]=tri3(5,6,4),g=new Pic;return abc(g,a,b,c).seg(a,[2.5,0],'b').pt('M',[2.5,0],-90).txt('4',[-.12,2.1]).txt('6',[3.2,2.2])},
  bd1(){const[a,b,c]=tri3(5,6,4),g=new Pic;return abc(g,a,b,c).seg(a,[1,0],'b').pt('D',[1,0],-90).txt('1',[.5,-.35])},
  ext(){const[a,b,c]=tri3(5,6,4),g=new Pic(0,420);return g.poly(a,b,c).seg([-10,0],b,'g').seg(a,[-10,0],'r').pt('A',a,90).pt('B',b,-90).pt('C',c,-60).pt('E',[-10,0],-90)},
  b120(){const[a,b,c]=tri3(7,3,5),g=new Pic,d=[35/8,0];return abc(g,a,b,c).seg(a,d,'b').pt('D',d,-90).txt('5',[1.9,1.6]).txt('3',[6.1,1.4])},
  inc(){const[a,b,c]=tri3(6,7,5),g=new Pic,i=incen(a,b,c);return g.circ(i,i[1],'b').poly(a,b,c).seg(i,[i[0],0],'r').pt('',i).txt('5',[.05,2.7]).txt('7',[3.9,2.5]).txt('6',[3,-.45])},
  oi(){const[a,b,c]=tri3(6,7,5),g=new Pic,i=incen(a,b,c),[o,r]=circum(a,b,c);return abc(g.circ(o,r).circ(i,i[1],'b'),a,b,c).seg(o,i,'r').pt('O',o,-20).pt('I',i,150)},
  menel(){const a=[1,3],b=[0,0],c=[4,0],d=[2,0],e=lerp(a,c,1/3),k=meet(a,d,b,e),g=new Pic;return abc(g,a,b,c).seg(a,d,'b').seg(b,e,'r').pt('D',d,-90).pt('E',e,35).pt('G',k,-20)},
  seventh(){const a=[1,3],b=[0,0],c=[4,0],d=lerp(b,c,1/3),e=lerp(c,a,1/3),f=lerp(a,b,1/3),p=meet(a,d,b,e),q=meet(b,e,c,f),r=meet(c,f,a,d),g=new Pic;return abc(g.fill(p,q,r),a,b,c).seg(a,d,'b').seg(b,e,'b').seg(c,f,'b').pt('D',d,-90).pt('E',e,30).pt('F',f,170)},
  usamo(){const b=[0,0],c=[4,0],a=pol(4,80),p=meet(a,rot(b,a,10),b,pol(1,60)),g=new Pic;return abc(g,a,b,c).seg(p,a,'b').seg(p,b,'b').seg(p,c,'b').pt('P',p,-90)},
  power(){const o=[0,0],r=3.2,p=[-Math.sqrt(r*r+36),0],t=Math.acos(r/-p[0]),a=[r*-Math.cos(t),r*Math.sin(t)],h=Math.asin(Math.sqrt(r*r-6.25)/-p[0]),[u,v]=chord(o,r,p,V.add(p,[Math.cos(h),-Math.sin(h)])),g=new Pic;return g.circ(o,r).seg(p,a,'r').seg(p,v,'b').pt('P',p,180).pt('A',a,100).pt('B',u,-120).pt('C',v,-10).txt('6',[-4.4,1.9]).txt('4',[-5,-1.2])},
  chordl(){const g=new Pic,[u,v]=chord([0,0],5,[5,0],[1,3]),h=foot([0,0],u,v);return g.circ([0,0],5).seg([-6,0],[6,0],'g').seg([0,-6],[0,6],'g').seg(u,v,'r').seg([0,0],h,'b').right(h,u,[0,0]).pt('O',[0,0],-135)},
  chords(){const p=[1,-.6],g=new Pic,[a,b]=chord([0,0],4,p,V.add(p,pol(1,15))),[c,d]=chord([0,0],4,p,V.add(p,pol(1,110)));return g.circ([0,0],4).seg(a,b,'b').seg(c,d,'r').pt('A',a,190).pt('B',b,10).pt('C',c,-70).pt('D',d,110).pt('P',p,60)},
  shortc(){const p=[2.4,1.8],g=new Pic,[a,b]=chord([0,0],5,p,V.add(p,[-1.8,2.4])),[c,d]=chord([0,0],5,p,V.add(p,[1,.1]));return g.circ([0,0],5).seg(c,d,'g').seg(a,b,'r').seg([0,0],p,'b').right(p,a,[0,0]).pt('O',[0,0],200).pt('P',p,20)},
  arc(){const a=pol(2,90),b=pol(2,210),c=pol(2,330),p=pol(2,257),g=new Pic;return g.circ([0,0],2).poly(a,b,c).seg(p,a,'r').seg(p,b,'b').seg(p,c,'b').pt('A',a,90).pt('B',b,210).pt('C',c,330).pt('P',p,257)},
  penta(){const v=[0,1,2,3,4].map(i=>pol(2,90+72*i)),g=new Pic;g.circ([0,0],2).poly(...v).seg(v[0],v[2],'r').seg(v[1],v[3],'b').seg(v[0],v[3],'b');v.forEach((p,i)=>g.pt('ABCDE'[i],p,90+72*i));return g},
  trap(){const v=[180,120,60,0].map(d=>pol(2,d)),g=new Pic;g.circ([0,0],2).poly(...v).seg(v[0],v[2],'r').seg(v[1],v[3],'b');v.forEach((p,i)=>g.pt('ABCD'[i],p,[180,120,60,0][i]));return g},
  bic(){const a=[1.4,2.9],b=[0,0],c=[3.7,0],i=incen(a,b,c),g=new Pic;return abc(g,a,b,c).seg(b,i,c,'r').seg(a,i,'g').pt('I',i,60)},
  claw(){const[a,b,c]=tri3(4,3.4,4.6),[o,r]=circum(a,b,c),i=incen(a,b,c),m=second(o,a,i),g=new Pic;return abc(g.circ(o,r),a,b,c).seg(a,m,'b').seg(b,m,c,'r').pt('I',i,200).pt('M',m,-90)},
  brocard(){const a=[.9,2.8],b=[0,0],c=[4,0],p=meet(a,rot(b,a,24),b,pol(1,25)),g=new Pic;return abc(g,a,b,c).seg(p,a,'b').seg(p,b,'b').seg(p,c,'b').pt('P',p,-90)},
  refl(){const a=[0,3],b=[4,1],c=[4,-1],p=[3,0],g=new Pic;return g.seg([-.6,0],[5,0]).seg(a,p,b,'b').seg(p,c,'b-').seg(b,c,'g-').pt('A',a,110).pt('B',b,30).pt("B'",c,-30).pt('P',p,-120)},
  ptline(){const a=[0,3],h=foot(a,[1,0],[0,1]),g=new Pic;return g.seg([-2.4,0],[2.6,0],'g').seg([0,-1.4],[0,3.3],'g').seg([-2,3],[2.2,-1.2]).seg(a,h,'r').right(h,a,[1,0]).pt('A',a,30)},
  ang30(){const p=pol(3,12),u=[1,0],w=pol(1,30),p1=refl(p,[0,0],u),p2=refl(p,[0,0],w),m=meet(p1,p2,[0,0],u),n=meet(p1,p2,[0,0],w),g=new Pic;return g.seg([0,0],[3.7,0]).seg([0,0],pol(3.7,30)).seg(p1,p2,'b-').poly(p,m,n,'r').pt('O',[0,0],180).pt('P',p,0).pt('M',m,-110).pt('N',n,115).pt('A',[3.7,0],0).pt('B',pol(3.7,30),30)},
  wall(){const g=new Pic;return g.fill([-3,0],[3,0],[3,3],[-3,3]).seg([-4,0],[4,0]).seg([-3,0],[-3,3],[3,3],[3,0],'b').seg([-3,0],[-3,-3],[3,-3],[3,0],'g-').txt('墙',[4.5,0])},
  vecmin(){const a=[0,Math.sqrt(3)],b=[-1,0],c=[1,0],p=[.5,1.1],g=new Pic;return abc(g,a,b,c).seg(p,a,'r').seg(p,b,'b').seg(p,c,'b').pt('P',p,20)},
  rot(){const s=Math.sqrt(25+12*Math.sqrt(3)),b=[s,0],x=(9-16+s*s)/2/s,p=[x,Math.sqrt(9-x*x)],c=pol(s,60),g=new Pic;return g.poly([0,0],b,c).seg(p,[0,0],'b').seg(p,b,'b').seg(p,c,'b').pt('A',[0,0],210).pt('B',b,-30).pt('C',c,90).pt('P',p,-60).txt('3',[1.3,1.1]).txt('4',[4.6,1.2]).txt('5',[3.3,3.4])},
  fermat(){const a=[0,0],b=[3,0],c=pol(4,60),d=rot(b,a,-60),[o]=circum(a,b,d),p=second(o,d,c),g=new Pic;return g.poly(a,b,c).seg(p,a,'b').seg(p,b,'b').seg(p,c,'b').pt('A',a,200).pt('B',b,-20).pt('C',c,90).pt('P',p,20)},
  ell(){const r=t=>1/Math.sqrt(Math.cos(t)**2/4+Math.sin(t)**2),T=.5,a=pol(r(T),T*180/Math.PI),b=pol(r(T+Math.PI/2),T*180/Math.PI+90),g=new Pic;return g.fill([0,0],a,b).curve(ell,0,6.284).seg([-2.4,0],[2.4,0],'g').seg([0,-1.3],[0,1.3],'g').seg([0,0],a,b,[0,0],'b').right([0,0],a,b).pt('O',[0,0],-120).pt('A',a,30).pt('B',b,120)},
  ellfix(){const f=s=>{const x=(2-8*s*s)/(1+4*s*s);return[x,s*(x+2)]},m=f(.8),n=f(-1.25),a=[-2,0],g=new Pic;return g.curve(ell,0,6.284).seg([-2.4,0],[2.4,0],'g').seg([0,-1.3],[0,1.3],'g').seg(m,a,n,'b').seg(m,n,'r').right(a,m,n).pt('A',a,160).pt('M',m,60).pt('N',n,-60)},
  em(){const[a,b,c]=tri3(6,7,5),i=incen(a,b,c),g=new Pic;abc(g,a,b,c);for(const[u,w]of[[b,c],[c,a],[a,b]]){const h=foot(i,u,w);g.seg(i,h,'r').right(h,i,u)}return g.seg(i,a,'b').seg(i,b,'b').seg(i,c,'b').pt('P',i,-120)}
};
// 几何实验室：拖动点，读数实时变化。h 为可拖点，fix 把点约束回合法位置
const n2=x=>(Math.round(x*100)/100).toFixed(2),n1=x=>x.toFixed(1)+'°';
const onCirc=(p,o,r)=>V.add(o,V.mul(V.sub(p,o),r/(D(p,o)||1)));
const T0={A:[1.2,2.5],B:[-1.8,-1],C:[2.4,-1]};
const LABS=[
{id:'claw',name:'鸡爪定理',say:'拖动 A、B、C。内心 I 到弧中点 M 的距离，始终等于 MB 和 MC，旁心也在同一个圆上。',q:'J9',h:T0,draw(g,p){const{A,B,C}=p,[o,r]=circum(A,B,C),i=incen(A,B,C),m=second(o,A,i),e=excen(A,B,C);g.circ(o,r).circ(m,D(m,i),'b-').poly(A,B,C).seg(A,e,'g').seg(B,m,C,'r').seg(i,m,'r').pt('I',i,150,'s').pt('M',m,-30,'s').pt('IA',e,-90,'s');return[['MB',n2(D(m,B))],['MC',n2(D(m,C))],['MI',n2(D(m,i))],['M 到旁心',n2(D(m,e))]]}},
{id:'euler',name:'欧拉线与九点圆',say:'外心 O、重心 G、垂心 H 永远在一条直线上，而且 GH 是 OG 的两倍。蓝圆同时经过九个点。',q:'I7',h:{A:[-.6,2.6],B:[-1.8,-1],C:[2.6,-1]},draw(g,p){const{A,B,C}=p,[o,r]=circum(A,B,C),G=wsum([A,B,C],[1,1,1]),H=V.sub(V.add(V.add(A,B),C),V.mul(o,2)),N=mid(o,H);g.circ(o,r).circ(N,r/2,'b').poly(A,B,C).seg(A,foot(A,B,C),'g').seg(B,foot(B,C,A),'g').seg(C,foot(C,A,B),'g').seg(o,H,'r').pt('O',o,60,'s').pt('H',H,-120,'s').pt('G',G,80,'s');for(const q of[foot(A,B,C),foot(B,C,A),foot(C,A,B),mid(A,B),mid(B,C),mid(C,A),mid(A,H),mid(B,H),mid(C,H)])g.pt('',q);return[['OG',n2(D(o,G))],['GH',n2(D(G,H))],['九点圆半径',n2(r/2)],['外接圆半径',n2(r)]]}},
{id:'simson',name:'Simson 线',say:'P 在外接圆上滑动，它到三边所在直线的三个垂足始终共线。',q:'J4',h:{A:[.2,2.3],B:[-2,-1],C:[2.3,-1],P:[0,-2]},fix(p){const[o,r]=circum(p.A,p.B,p.C);p.P=onCirc(p.P,o,r)},draw(g,p){const{A,B,C,P}=p,[o,r]=circum(A,B,C),x=foot(P,B,C),y=foot(P,C,A),z=foot(P,A,B),s=[x,y,z].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);g.circ(o,r).poly(A,B,C).seg(B,z,A,'g-').seg(C,y,'g-').seg(P,x,'b').seg(P,y,'b').seg(P,z,'b').seg(s[0],s[2],'r').pt('X',x,60,'s').pt('Y',y,60,'s').pt('Z',z,170,'s');return[['△XYZ 的面积',n2(Math.abs(V.crs(V.sub(y,x),V.sub(z,x)))/2)],['∠BPC',n1(ang(P,B,C))]]}},
{id:'hrefl',name:'垂心的对称点',say:'垂心 H 关于 BC 的对称点 H′，总落在外接圆上。钝角三角形也成立，拖拖看。',q:'J2',h:T0,draw(g,p){const{A,B,C}=p,[o,r]=circum(A,B,C),H=V.sub(V.add(V.add(A,B),C),V.mul(o,2)),K=refl(H,B,C);g.circ(o,r).poly(A,B,C).seg(A,K,'g').seg(B,H,C,'b').seg(B,K,C,'r-').pt('O',o,40,'s').pt('H',H,20,'s').pt("H'",K,-60,'s');return[['OH′',n2(D(o,K))],['外接圆半径',n2(r)],['∠BHC + ∠A',n1(ang(H,B,C)+ang(A,B,C))]]}},
{id:'power',name:'圆幂定理',say:'拖动 P（圆内圆外都行），再拖动 Q 转动直线。两段的积不变，等于 |PO² − r²|。',q:'J0',h:{P:[-3.1,.4],Q:[.7,.9]},draw(g,p){const o=[0,0],r=2,{P,Q}=p,h=D(foot(o,P,Q),o);g.circ(o,r).pt('O',o,-60,'s');if(h>=r){g.seg(P,Q,'g');return[['直线','没有碰到圆'],['|PO² − r²|',n2(Math.abs(D(P,o)**2-4))]]}const[a,b]=chord(o,r,P,Q),s=[P,a,b].sort((x,y)=>V.dot(V.sub(x,y),V.sub(Q,P)));g.seg(s[0],s[2],'g').seg(P,a,'r').seg(P,b,'b').pt('A',a,100,'s').pt('B',b,60,'s');return[['PA',n2(D(P,a))],['PB',n2(D(P,b))],['PA × PB',n2(D(P,a)*D(P,b))],['|PO² − r²|',n2(Math.abs(D(P,o)**2-4))]]}},
{id:'reflect',name:'将军饮马',say:'P 在直线上移动。把 B 对称到 B′，PA + PB 就等于折线 A-P-B′，拉直时最短。',q:'K0',h:{A:[-2.4,2],B:[2.4,1.1],P:[-1.6,-.4]},fix(p){p.P=[p.P[0],-.4];p.A[1]=Math.max(p.A[1],-.2);p.B[1]=Math.max(p.B[1],-.2)},draw(g,p){const{A,B,P}=p,b=refl(B,[0,-.4],[1,-.4]);g.seg([-3.6,-.4],[3.6,-.4]).seg(A,b,'g-').seg(A,P,B,'b').seg(P,b,'r-').pt("B'",b,-40,'s');const s=D(P,A)+D(P,B);return[['PA + PB',n2(s)],['最小值 AB′',n2(D(A,b))],['还差',n2(s-D(A,b))]]}},
{id:'ptolemy',name:'Ptolemy 不等式',say:'任意四点都有 AB·CD + AD·BC ≥ AC·BD。把 D 拖到圆上，两边恰好相等。',q:'J6',h:{A:[-1,1.9],B:[-1.9,-.9],C:[1.7,-1.3],D:[2.3,1.9]},draw(g,p){const{A,B,C}=p,d=p.D,[o,r]=circum(A,B,C),l=D(A,B)*D(C,d)+D(A,d)*D(B,C),m=D(A,C)*D(B,d);g.circ(o,r).poly(A,B,C,d).seg(A,C,'b').seg(B,d,'r');return[['AB·CD + AD·BC',n2(l)],['AC·BD',n2(m)],['差',n2(l-m)],['D 到圆的距离',n2(Math.abs(D(o,d)-r))]]}},
{id:'fermat',name:'费马点',say:'拖动 P，让 PA + PB + PC 尽量小。接近最小时，看三个张角变成多少。',q:'K8',h:{A:[-.4,2.3],B:[-2,-1.1],C:[2.3,-1.1],P:[1.2,.6]},draw(g,p){const{A,B,C,P}=p,s=D(P,A)+D(P,B)+D(P,C),side=V.crs(V.sub(C,B),V.sub(A,B))>0?-60:60,d=rot(C,B,side),big=Math.max(ang(A,B,C),ang(B,C,A),ang(C,A,B)),mn=big>=120?Math.min(D(A,B)+D(A,C),D(B,A)+D(B,C),D(C,A)+D(C,B)):D(A,d);g.poly(A,B,C).seg(P,A,'b').seg(P,B,'b').seg(P,C,'b');return[['三段之和',n2(s)],['最小可能',n2(mn)],['∠APB',n1(ang(P,A,B))],['∠BPC',n1(ang(P,B,C))],['∠CPA',n1(ang(P,C,A))]]}},
{id:'ellipse',name:'椭圆里的直角',say:'A 在椭圆上滑动，B 随之转动，保持 OA ⊥ OB。O 到 AB 的距离始终不变，AB 一直贴着红圆。',q:'K9',h:{A:[2.2,1]},fix(p){const t=Math.atan2(p.A[1],p.A[0]),r=1/Math.sqrt(Math.cos(t)**2/9+Math.sin(t)**2/2.25);p.A=[r*Math.cos(t),r*Math.sin(t)]},draw(g,p){const t=Math.atan2(p.A[1],p.A[0])+Math.PI/2,r=1/Math.sqrt(Math.cos(t)**2/9+Math.sin(t)**2/2.25),b=[r*Math.cos(t),r*Math.sin(t)],o=[0,0],h=foot(o,p.A,b);g.fill(o,p.A,b).curve(u=>[3*Math.cos(u),1.5*Math.sin(u)],0,6.284).circ(o,D(o,h),'r-').seg(o,p.A,b,o,'b').seg(o,h,'r').right(o,p.A,b).pt('O',o,-90,'s').pt('B',b,60,'s');return[['O 到 AB',n2(D(o,h))],['OA',n2(D(o,p.A))],['OB',n2(r)],['△OAB 面积',n2(D(o,p.A)*r/2)]]}},
{id:'erdos',name:'Erdős–Mordell',say:'P 在三角形内任意移动。到三个顶点的距离之和，至少是到三边距离之和的两倍。',q:'K11',h:{A:[-.6,2.5],B:[-2.2,-1.2],C:[2.4,-1.2],P:[.4,.2]},draw(g,p){const{A,B,C,P}=p,x=foot(P,B,C),y=foot(P,C,A),z=foot(P,A,B),s=D(P,A)+D(P,B)+D(P,C),t=D(P,x)+D(P,y)+D(P,z),sg=[[A,B],[B,C],[C,A]].map(([u,w])=>Math.sign(V.crs(V.sub(w,u),V.sub(P,u)))),inn=Math.abs(sg[0]+sg[1]+sg[2])===3;g.poly(A,B,C).seg(P,A,'b').seg(P,B,'b').seg(P,C,'b').seg(P,x,'r').seg(P,y,'r').seg(P,z,'r');return[['PA+PB+PC',n2(s)],['到三边之和',n2(t)],['比值',inn?n2(s/t):'P 跑到外面了']]}}
];
if(typeof module!=='undefined')module.exports={FIGS,LABS,Pic};
