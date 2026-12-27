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


if(process.env.N)console.log('đo',process.env.N);const E1=(s,k,ps)=>ps.map(p=>(V[s][k]||[]).find(f=>f==`${s}_${k}_${p}.raw`)).filter(Boolean).map(f=>rd('d/v/'+f));
const dayMau=x=>{const D=new NG.Day(),y=road(x.length+16000*2).map(v=>v*8);x.forEach((v,i)=>y[i+16000]+=v);let r=null;for(let i=0;i+1280<=y.length&&!r;i+=1280)r=D.push(y.subarray(i,i+1280));return r};
const MA={};for(const s of sp)MA[s]={w:E1(s,'w',enr).map(dayMau).filter(Array.isArray),c:['c0','c1','c2','c3'].map(k=>E1(s,k,['0_0','-12_3','14_-3']).map(dayMau).filter(Array.isArray))};
// loa xe -> micro: trễ, dội trong cabin, bộ chỉnh âm, loa rè nhẹ
function xe(x){const de=600+Math.floor(rnd()*2500),h=new Float32Array(1600);for(let i=0;i<1600;i++)h[i]=(rnd()*2-1)*Math.exp(-i/330)*(rnd()<.35?1:.2);h[0]=1;const top=20000;const o=new Float32Array(x.length);
 const z=new Float32Array(x.length);for(let i=0;i<x.length;i++)z[i]=Math.tanh(x[i]/top)*top;const nz=[];for(let j=0;j<1600;j++)if(Math.abs(h[j])>.03)nz.push([j,h[j]]);for(let i=0;i<x.length;i++){let s=0;for(const [j,v] of nz){const k=i-de-j;if(k>=0)s+=v*z[k]}o[i]=s}return o}
function chuoi(n,khu,lien){let day=0,ok=0,sai=0,tot=0,db=[];for(const s of sp){const T=MA[s];for(let c=0;c<4;c++){const L=lien?E1(s,'wc'+c,['0_0','12_4']):E1(s,'c'+c,['-6_-6','10_-8']);L.forEach((x,i)=>{const w=lien?x:E1(s,'w',['-6_-6','10_-8'])[i];if(!w)return;tot++;
 const a=16000*9,b=lien?a:a+w.length+11200,len=(lien?a+w.length:b+x.length)+16000*2,m=M[Math.floor(rnd()*M.length)],o=Math.floor(rnd()*(m.length-len)),ref=m.slice(o,o+len),mic0=xe(ref),g=act(w)*Math.pow(10,-n/20)/(rms(mic0)+1),no=road(len),gn=act(w)*Math.pow(10,-20/20)/rms(no);
 let gain=1,got=null,woke=-1,pos=0;const K=new NG.Khu(),N=new NG.Nghe(T,(k,v)=>{if(k=='day'&&woke<0)woke=pos;if(k=='lenh'&&got==null)got=v});
 for(;pos+1280<=len;pos+=1280){if(woke>=0)gain=Math.max(.12,gain*.5);const y=new Float32Array(1280),r=new Float32Array(1280);for(let j=0;j<1280;j++){const t=pos+j;y[j]=mic0[t]*g*gain+no[t]*gn;r[j]=ref[t]*gain;if(t>=a&&t<a+w.length)y[j]+=w[t-a];if(!lien&&t>=b&&t<b+x.length)y[j]+=x[t-b]}N.push(khu?K.run(y,r):y);if(pos==16000*8)db.push(K.db)}
 if(woke>=a||got!=null)day++;if(got==c)ok++;else if(got!=null)sai++})}}
 console.log((lien?'NÓI LIỀN ':'CÓ NGHỈ  ')+(khu?'CÓ KHỬ   ':'không khử')+' giọng/nhạc '+n+' dB','tổng',tot,'nghe thấy',(day/tot).toFixed(2),'đúng',(ok/tot).toFixed(2),'nhầm',(sai/tot).toFixed(2),'khử',khu?f2(q(db,.5))+' dB':'')}
if(process.env.N!='F')for(const n of (process.env.N||'30,5,0,-5,-10').split(',').map(Number)){for(const l of[0,1]){if(n==0)chuoi(n,0,l);chuoi(n,1,l)}}
if(process.env.N=='F'){let k=0,lx=0,sec=0,c=0,cl=0;const ms=Date.now();for(const s of sp){const N=new NG.Nghe(MA[s],e=>{if(e=='day'){k++;N.m=0;N.im=40}if(e=='lenh')lx++});for(const m of M){for(let i=0;i+1280<=m.length;i+=1280)N.push(m.subarray(i,i+1280));sec+=m.length/16000}
 for(const f of Object.keys(V[s]).filter(k=>/^s/.test(k)))for(const o of sp)if(V[o][f]){const N2=new NG.Nghe(MA[s],e=>{if(e=='day'){c++;N2.m=0;N2.im=40}if(e=='lenh')cl++});N2.push(scene(rd('d/v/'+V[o][f][0]),'đường',15))}}
 console.log('BÁO NHẦM khi không khử: nhạc đánh thức',k,'ra lệnh',lx,'trong',(sec/60).toFixed(0),'phút; câu nói thức',c,'ra lệnh',cl,'/',sp.length*sp.length*12,'; máy tính mất',((Date.now()-ms)/1000).toFixed(0),'giây')}
