// 答案计算器：能读 3√2/2、(1+√5)/2、4√3π/9、3^6*2、-1/2、150° 这类写法；读不懂返回 NaN
function calc(t){
  t=String(t).replace(/[０-９．（）＋－／＝]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[−–—]/g,'-').replace(/[×·•]/g,'*').replace(/÷/g,'/').replace(/根号|sqrt/gi,'√').replace(/pi|派/gi,'π').replace(/度|°/g,'').replace(/\s+/g,'').replace(/^.*=/,'').replace(/[。，,]+$/,'');
  let i=0;const at=c=>t[i]===c&&++i;
  const atom=()=>{ if(at('(')){const v=sum();return at(')')?v:NaN} if(at('√'))return Math.sqrt(atom()); if(at('π'))return Math.PI;
    const m=/^\d+(\.\d+)?/.exec(t.slice(i)); if(!m)return NaN; i+=m[0].length; return +m[0] };
  const pow=()=>{let v=atom(); if(at('^')){const s=at('-')?-1:1; v=Math.pow(v,s*pow())} return v};
  const mul=()=>{let v=pow();for(;;){ if(at('*'))v*=pow(); else if(at('/'))v/=pow(); else if(i<t.length&&/[(√π\d]/.test(t[i]))v*=pow(); else return v}};
  const sum=()=>{let v=at('-')?-mul():(at('+'),mul());for(;;){ if(at('+'))v+=mul(); else if(at('-'))v-=mul(); else return v}};
  if(!t)return NaN; const v=sum(); return i===t.length?v:NaN;
}
if(typeof module!=='undefined')module.exports={calc};
