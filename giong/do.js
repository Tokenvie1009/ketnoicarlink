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
const all={};const add=(k,v)=>(all[k]=all[k]||[]).push(v);
const enr=['0_0','-12_3','14_-3','6_6'];
for(const s of sp){const pick=(k,ps)=>ps.map(p=>V[s][k].find(f=>f==`${s}_${k}_${p}.raw`)).filter(Boolean).map(f=>rd('d/v/'+f));
 const T={};for(const k of['w','c0','c1','c2','c3'])T[k]=pick(k,enr).map(x=>{const y=new Float32Array(x.length+9600);for(let i=0;i<y.length;i++)y[i]=(rnd()-.5)*30;x.forEach((v,i)=>y[i+4800]+=v);return NG.trim(feats(y).r)}).filter(Boolean);
 const rest=['-6_-6','20_4','-18_-2','10_-8'];const line=[s,'mẫu',T.w.map(t=>t.length).join('/'),'tự lệch',f2(NG.self(T.w))];
 for(const [k,n] of [['đường',15],['nhac',15],['nhac',8],['nhac',3]]){const r=pick('w',rest).concat(pick('wc0',['0_0']),pick('wc2',['12_4'])).map(x=>run(scene(x,k,n),T.w).b);r.forEach((v,i)=>add((i<r.length-2?'gọi riêng ':'gọi liền lệnh ')+k+n,v));line.push(k+n,r.map(f2).join(' '))}
 // người khác gọi, câu nói thường
 const o=sp[(sp.indexOf(s)+1+Math.floor(rnd()*(sp.length-1)))%sp.length];const r=V[o].w.slice(0,3).map(f=>run(scene(rd('d/v/'+f),'đường',15),T.w).b);r.forEach(v=>add('người khác gọi',v));
 for(let i=0;i<12;i++){const f=V[s]['s'+i];if(f)add('câu nói của chính người đó',run(scene(rd('d/v/'+f[0]),'đường',15),T.w).b)}
 // lệnh: chọn mẫu nào giống nhất
 for(const [k,n] of [['đường',15],['nhac',10],['nhac',3]])for(const c of['c0','c1','c2','c3'])for(const x of pick(c,rest)){const y=scene(x,k,n);const z=['c0','c1','c2','c3'].map(d=>run(y,T[d]).b),m=Math.min(...z),i=z.indexOf(m);add('lệnh đúng '+k+n,i==+c[1]?1:0);add('điểm lệnh '+k+n,m);add('cách lệnh nhì '+k+n,z.slice().sort((a,b)=>a-b)[1]-m)}
 // nhạc không ai gọi
 const m=M[sp.indexOf(s)%M.length];const h=run(m.subarray(0,16000*100),T.w);let k=0,mn=9;for(const v of h.H){if(++k%75==0){add('nhạc 3 giây một',mn);mn=9}mn=Math.min(mn,v)}
 console.log(line.join(' | '))}
for(const k in all)console.log(k.padEnd(32),'n',all[k].length,/lệnh đúng/.test(k)?'tỉ lệ '+(all[k].reduce((a,b)=>a+b,0)/all[k].length).toFixed(3):[0,.02,.1,.25,.5,.75,.9,.98,1].map(p=>f2(q(all[k],p))).join(' '));
