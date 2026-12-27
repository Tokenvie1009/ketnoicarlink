const fs=require('fs'),NG=require('./nghe.js');
const rd=f=>{const b=fs.readFileSync(f);return Float32Array.from(new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+(b.length&~1))))};
const V={};for(const f of fs.readdirSync('d/v')){const [s,k,r,p]=f.replace('.raw','').split('_');((V[s]=V[s]||{})[k]=V[s][k]||[]).push(f)}
const M=fs.readdirSync('d/m').filter(f=>/raw$/.test(f)).map(f=>rd('d/m/'+f)).filter(x=>x.length>16000*20);
const rms=x=>{let s=0;for(const v of x)s+=v*v;return Math.sqrt(s/x.length)};
if(process.env.CF)Object.assign(NG.CF,JSON.parse(process.env.CF));let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
function road(n){const o=new Float32Array(n);let a=0,b=0;for(let i=0;i<n;i++){const w=rnd()*2-1;a=.985*a+w;b=.6*b+.4*w;o[i]=a+.6*b}return o}
const act=x=>{const a=[];for(let i=0;i+320<x.length;i+=320)a.push(rms(x.subarray(i,i+320)));a.sort((p,q)=>q-p);return a[a.length>>3]};
function scene(v,kind,snr){const pre=16000*3,o=new Float32Array(pre+v.length+16000);let b;if(kind=='nhac'){const m=M[Math.floor(rnd()*M.length)],s=Math.floor(rnd()*(m.length-o.length));b=m.slice(s,s+o.length)}else b=road(o.length);
 const g=act(v)*Math.pow(10,-snr/20)/(rms(b)+1);for(let i=0;i<o.length;i++)o[i]=b[i]*g;for(let i=0;i<v.length;i++)o[pre+i]+=v[i];return o}
const feats=x=>{const e=new NG.Ear();e.push(x);return e};
const lim=600;
function run(x,TT,from){let e=new NG.Ear(),b=9,H=[];for(let i=0;i+1280<=x.length;i+=1280*0.5){e.push(x.subarray(i,i+640));if(e.n<100)continue;const r=e.best(TT,e.r.length,Math.max(0,(from||0)-(e.n-e.r.length)));if(r.s<b)b=r.s;H.push(r.s)}return{b,H}}
const q=(a,p)=>a.slice().sort((x,y)=>x-y)[Math.floor(p*(a.length-1))];
const f2=x=>x==null?'-':x.toFixed(2);
const sp=Object.keys(V).filter(s=>V[s].w&&V[s].w.length>=8);console.log('giọng',sp.length,'nhạc',M.length,'phút',(M.reduce((a,m)=>a+m.length,0)/16000/60).toFixed(1));
const enr=['0_0','-12_3','14_-3','6_6'];

// ---- cả chuỗi: nhạc đang phát, gọi "ê em", nhạc tự nhỏ còn 12%, 0,7 giây sau nói lệnh
for(const n of [15,8,3,0]){let day=0,ok=0,sai=0,tot=0,tre=[];for(const s of sp){const E1=(k,ps)=>ps.map(p=>V[s][k].find(f=>f==`${s}_${k}_${p}.raw`)).filter(Boolean).map(f=>rd('d/v/'+f));
 const dayMau=x=>{const D=new NG.Day(),y=road(x.length+16000*2).map(v=>v*8);x.forEach((v,i)=>y[i+16000]+=v);let r=null;for(let i=0;i+1280<=y.length&&!r;i+=1280)r=D.push(y.subarray(i,i+1280));return r};
 const e3=['0_0','-12_3','14_-3'];const T={w:E1('w',enr).map(dayMau),c:['c0','c1','c2','c3'].map(k=>E1(k,e3).map(dayMau))};if(T.w.concat(...T.c).some(t=>!Array.isArray(t))){console.log('dạy hỏng',s,T.w.concat(...T.c).filter(t=>!Array.isArray(t)).length);T.w=T.w.filter(Array.isArray);T.c=T.c.map(a=>a.filter(Array.isArray))}
 for(let c=0;c<4;c++)for(const [i,x] of E1('c'+c,['-6_-6','20_4','10_-8']).entries()){const w=E1('w',['-6_-6','20_4','10_-8'])[i];if(!w)continue;tot++;
  const a=16000*4,b=a+w.length+Math.round(16000*.7),len=b+x.length+16000*2;const m=M[Math.floor(rnd()*M.length)],o=Math.floor(rnd()*(m.length-len)),g=act(w)*Math.pow(10,-n/20)/(rms(m.subarray(o,o+len))+1);
  let gain=1,got=null,woke=-1;const N=new NG.Nghe(T,(k,v)=>{if(k=='day'&&woke<0)woke=pos;if(k=='lenh'&&got==null)got=v});let pos=0;
  for(;pos+1280<=len;pos+=1280){const y=new Float32Array(1280);if(woke>=0)gain=Math.max(.12,gain*.5);for(let j=0;j<1280;j++){const t=pos+j;y[j]=m[o+t]*g*gain+(rnd()-.5)*40;if(t>=a&&t<a+w.length)y[j]+=w[t-a];if(t>=b&&t<b+x.length)y[j]+=x[t-b]}N.push(y)}
  if(woke>=a){day++;tre.push((woke-a-w.length)/16000)}if(got==c)ok++;else if(got!=null)sai++}}
 console.log('CHUỖI nhạc '+n+' dB','tổng',tot,'thức',(day/tot).toFixed(3),'đúng lệnh',(ok/tot).toFixed(3),'nhầm lệnh',(sai/tot).toFixed(3),'trễ',f2(q(tre,.5)),f2(q(tre,.95)))}
// ---- báo nhầm: nhạc và câu nói, có tính cả thời gian
{let k=0,sec=0,c=0;const ms=Date.now();for(const s of sp){const w=V[s].w.filter(f=>enr.some(p=>f==`${s}_w_${p}.raw`)).map(f=>NG.trim(feats(Float32Array.from([...new Float32Array(4800),...rd('d/v/'+f),...new Float32Array(4800)]).map(v=>v+(rnd()-.5)*30)).r)).filter(Boolean);const N=new NG.Nghe({w,c:[w]},(e)=>{if(e=='day'){k++;N.m=0;N.im=40}});for(const m of M){for(let i=0;i+1280<=m.length;i+=1280)N.push(m.subarray(i,i+1280));sec+=m.length/16000}
 for(const f of Object.keys(V[s]).filter(k=>/^s/.test(k))){for(const o of sp)if(V[o][f]){const N2=new NG.Nghe({w,c:[w]},e=>{if(e=='day')c++});N2.push(scene(rd('d/v/'+V[o][f][0]),'đường',15))}}}
 console.log('BÁO NHẦM nhạc',k,'lần trong',(sec/60).toFixed(0),'phút; câu nói',c,'/',sp.length*sp.length*12,'; máy tính mất',((Date.now()-ms)/1000).toFixed(0),'giây')}
