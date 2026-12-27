// ===== Bộ nghe "ê em" chạy ngay trong app: so tiếng với mẫu do chính chủ đọc, không dùng dịch vụ nhận giọng của máy =====
// Âm thanh 16 kHz -> mỗi 20 ms một khung 24 dải tần. So khớp bằng DTW, mẫu được trộn thêm tiếng nền đang có để chịu được nhạc.
var NG=(function(){
var SR=16000,NF=512,HOP=320,WIN=400,NM=24,NC=12,RB=600;
var CF={th:.02,lo:.16,lien:1,fl:.8,z:[1,.62,.8,1.22],e:1.2};
var hann=[],mel=[],dct=[],cs=[],sn=[],rev=[];
(function(){var i,k,m;for(i=0;i<WIN;i++)hann.push(.5-.5*Math.cos(2*Math.PI*i/(WIN-1)));for(i=0;i<NF/2;i++){cs.push(Math.cos(2*Math.PI*i/NF));sn.push(Math.sin(2*Math.PI*i/NF))}
for(i=0;i<NF;i++){var r=0;for(k=0;k<9;k++)if(i>>k&1)r|=1<<(8-k);rev.push(r)}
function M(f){return 2595*Math.log(1+f/700)/Math.LN10}function H(x){return 700*(Math.pow(10,x/2595)-1)}
var a=M(180),b=M(6200),e=[];for(i=0;i<NM+2;i++)e.push(H(a+(b-a)*i/(NM+1))*NF/SR);
for(m=0;m<NM;m++){var w=[];for(k=Math.floor(e[m]);k<=e[m+2];k++){var v=k<e[m+1]?(k-e[m])/(e[m+1]-e[m]):(e[m+2]-k)/(e[m+2]-e[m+1]);if(v>0)w.push([k,v])}mel.push(w)}
for(i=1;i<=NC;i++){var row=[],lf=1+4*Math.sin(Math.PI*i/16);for(m=0;m<NM;m++)row.push(lf*Math.cos(Math.PI*i*(m+.5)/NM)*Math.sqrt(2/NM));dct.push(row)}})();
var re=new Float64Array(NF),im=new Float64Array(NF);
function frame(x,o){var i,j,k,out=new Float32Array(NM),p=0;for(i=0;i<NF;i++){re[i]=0;im[i]=0}for(i=0;i<WIN;i++){var c=x[o+i];re[rev[i]]=(c-.95*p)*hann[i];p=c}
for(var s=2;s<=NF;s<<=1){var h=s>>1,t=NF/s;for(i=0;i<NF;i+=s)for(j=0,k=0;j<h;j++,k+=t){var a=i+j,b=a+h,xr=re[b]*cs[k]+im[b]*sn[k],xi=im[b]*cs[k]-re[b]*sn[k];re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi}}
for(i=0;i<NM;i++){var e=0,w=mel[i];for(j=0;j<w.length;j++){k=w[j][0];e+=w[j][1]*(re[k]*re[k]+im[k]*im[k])}out[i]=Math.log(e+200)}return out}
function lev(f){var e=0;for(var i=0;i<NM;i++)e+=Math.exp(f[i]);return Math.log(e)}
function top_(L){var a=L.slice().sort(function(x,y){return y-x}),n=Math.max(1,a.length>>2),s=0;for(var i=0;i<n;i++)s+=a[i];return s/n}
// đặc trưng đã trừ trung bình
function feat(F){var o=[],i,k,m,mu=new Float32Array(NC+1);for(i=0;i<F.length;i++){var v=new Float32Array(NC+1);for(k=0;k<NC;k++){var s=0,d=dct[k];for(m=0;m<NM;m++)s+=d[m]*F[i][m];v[k]=s}v[NC]=CF.e*lev(F[i]);for(k=0;k<=NC;k++)mu[k]+=v[k];o.push(v)}
for(k=0;k<=NC;k++)mu[k]/=F.length;for(i=0;i<o.length;i++)for(k=0;k<=NC;k++)o[i][k]-=mu[k];return o}
function spread(A){var s=0;for(var i=0;i<A.length;i++){var e=0;for(var k=0;k<=NC;k++)e+=A[i][k]*A[i][k];s+=Math.sqrt(e)}return s/A.length}
function dtw(A,B){var n=A.length,m=B.length,p=new Float64Array(m+1),q=new Float64Array(m+1),i,j,k,bw=Math.max(5,m*.28);for(j=0;j<=m;j++)p[j]=1e9;p[0]=0;
for(i=1;i<=n;i++){for(j=0;j<=m;j++)q[j]=1e9;var c=i*m/n,lo=Math.max(1,Math.floor(c-bw)),hi=Math.min(m,Math.ceil(c+bw)),a=A[i-1];for(j=lo;j<=hi;j++){var b=B[j-1],e=0;for(k=0;k<=NC;k++){var d=a[k]-b[k];e+=d*d}e=Math.sqrt(e);q[j]=Math.min(p[j-1]+2*e,p[j]+e,q[j-1]+e)}var t=p;p=q;q=t}return p[m]/(n+m)}
function mix(T,g,B){return T.map(function(f){var o=new Float32Array(NM);for(var m=0;m<NM;m++)o[m]=Math.log(Math.exp(f[m]+g)+(B?Math.exp(B[m]):0));return o})}
function flo(F,B){return F.map(function(f){var o=new Float32Array(NM);for(var m=0;m<NM;m++)o[m]=Math.max(f[m],B[m]+CF.fl);return o})}
// điểm càng nhỏ càng giống: 0 là trùng khít, khoảng 1 là chẳng liên quan
function score(W,T,B){var g=top_(W.map(lev)),t=top_(T.map(lev)),x=B?Math.log(Math.max(Math.exp(g)-Math.exp(lev(B)),Math.exp(g)*.1)):g,Y=mix(T,x-t,B);if(B&&CF.fl){W=flo(W,B);Y=flo(Y,B)}var a=feat(W),b=feat(Y);return dtw(a,b)/(.5*(spread(a)+spread(b))+.5)}
function pcm(s){var b=atob(s),n=b.length>>1,o=new Float32Array(n);for(var i=0;i<n;i++){var v=b.charCodeAt(2*i)|b.charCodeAt(2*i+1)<<8;o[i]=v>32767?v-65536:v}return o}
// ---- khử tiếng nhạc: biết app đang phát gì (ref) nên học đường loa -> micro rồi trừ đi. Bộ lọc thích nghi miền tần số, 26 khúc x 16 ms
var BL=256,PT=26,HF=BL+1;
function fft(a,b){var i,j,k,n=NF;for(i=0;i<n;i++){j=rev[i];if(j>i){k=a[i];a[i]=a[j];a[j]=k;k=b[i];b[i]=b[j];b[j]=k}}for(var s=2;s<=n;s<<=1){var h=s>>1,t=n/s;for(i=0;i<n;i+=s)for(j=0,k=0;j<h;j++,k+=t){var p=i+j,q=p+h,c=cs[k],d=sn[k],x=a[q]*c+b[q]*d,y=b[q]*c-a[q]*d;a[q]=a[p]-x;b[q]=b[p]-y;a[p]+=x;b[p]+=y}}}
function ifft(a,b){fft(b,a);for(var i=0;i<NF;i++){a[i]/=NF;b[i]/=NF}}
function arr(n){return new Float64Array(n)}
function Khu(){this.X=[];this.W=[];this.F=[];for(var i=0;i<PT;i++){this.X.push([arr(HF),arr(HF)]);this.W.push([arr(HF),arr(HF)]);this.F.push([arr(HF),arr(HF)])}this.h=0;this.P=arr(HF);this.old=arr(BL);this.c=0;this.eb=this.ef=this.ed=1;this.db=0}
Khu.prototype.sum=function(W,a,b){var i,k;for(k=0;k<HF;k++)a[k]=b[k]=0;for(i=0;i<PT;i++){var X=this.X[(this.h+PT-i)%PT],w=W[i],xr=X[0],xi=X[1],wr=w[0],wi=w[1];for(k=0;k<HF;k++){a[k]+=xr[k]*wr[k]-xi[k]*wi[k];b[k]+=xr[k]*wi[k]+xi[k]*wr[k]}}for(k=1;k<BL;k++){a[NF-k]=a[k];b[NF-k]=-b[k]}a[0]*=1;ifft(a,b)};
var ta=arr(NF),tb=arr(NF),ua=arr(NF),ub=arr(NF);
Khu.prototype.block=function(d,x,o,out){var i,k,me=this;for(i=0;i<BL;i++){ta[i]=this.old[i];ta[i+BL]=this.old[i]=x[o+i];tb[i]=tb[i+BL]=0}fft(ta,tb);this.h=(this.h+1)%PT;var X=this.X[this.h],pw=0;for(k=0;k<HF;k++){X[0][k]=ta[k];X[1][k]=tb[k]}
for(k=0;k<HF;k++){var s=0;for(i=0;i<PT;i++){var q=this.X[i];s+=q[0][k]*q[0][k]+q[1][k]*q[1][k]}this.P[k]=s;pw+=s}
this.sum(this.F,ua,ub);var ef=0,ed=0,eb=0,y=ua.slice(BL);for(i=0;i<BL;i++){var v=d[o+i];y[i]=v-y[i];ef+=y[i]*y[i];ed+=v*v}
this.sum(this.W,ua,ub);for(i=0;i<BL;i++){ta[i]=0;tb[i]=tb[i+BL]=0;var z=d[o+i]-ua[i+BL];ta[i+BL]=z;eb+=z*z}
var g=.9;this.eb=g*this.eb+(1-g)*eb;this.ef=g*this.ef+(1-g)*ef;this.ed=g*this.ed+(1-g)*ed;
if(pw/HF/PT>1e4*4){fft(ta,tb);var reg=pw/HF*.02+1e4,mu=.5;for(i=0;i<PT;i++){var Q=this.X[(this.h+PT-i)%PT],w=this.W[i],xr=Q[0],xi=Q[1],wr=w[0],wi=w[1];for(k=0;k<HF;k++){var m=mu/(this.P[k]+reg);wr[k]+=m*(xr[k]*ta[k]+xi[k]*tb[k]);wi[k]+=m*(xr[k]*tb[k]-xi[k]*ta[k])}}
// giữ bộ lọc nhân quả: mỗi lượt gọt 3 khúc
for(var n=0;n<3;n++){this.c=(this.c+1)%PT;w=this.W[this.c];for(k=0;k<HF;k++){ta[k]=w[0][k];tb[k]=w[1][k]}for(k=1;k<BL;k++){ta[NF-k]=ta[k];tb[NF-k]=-tb[k]}ifft(ta,tb);for(i=BL;i<NF;i++)ta[i]=0;for(i=0;i<NF;i++)tb[i]=0;fft(ta,tb);for(k=0;k<HF;k++){w[0][k]=ta[k];w[1][k]=tb[k]}}
if(this.eb<.95*this.ef&&this.eb<this.ed)this.copy(this.W,this.F);else if(this.eb>4*this.ef||this.eb>4*this.ed)this.copy(this.ef<this.ed?this.F:null,this.W)}
var bad=this.ef>this.ed;for(i=0;i<BL;i++)out[o+i]=bad?d[o+i]:y[i];this.db=10*Math.log(Math.min(1,this.ef/(this.ed+1))+1e-6)/Math.LN10};
Khu.prototype.copy=function(a,b){for(var i=0;i<PT;i++)for(var j=0;j<2;j++)if(a)b[i][j].set(a[i][j]);else b[i][j].fill(0)};
Khu.prototype.run=function(d,x){var o=new Float32Array(d.length);for(var i=0;i+BL<=d.length;i+=BL)this.block(d,x,i,o);return o};
// đổi tần số lấy mẫu của nhạc về 16 kHz, nối liền giữa các đoạn
function Doi(rate){this.rate=rate;this.L=Math.ceil(12*Math.max(1,rate/SR));this.h=new Float32Array(2*this.L);this.t={}}
Doi.prototype.run=function(x,n){var L=this.L,a=new Float32Array(2*L+x.length),q=this.rate/SR,o=new Float32Array(n),fc=Math.min(1,SR/this.rate)*.94;a.set(this.h);a.set(x,2*L);for(var i=0;i<n;i++){var p=i*q+L,b=Math.floor(p),f=p-b,key=Math.round(f*1e4),T=this.t[key],j;if(!T){T=new Float32Array(2*L);for(j=0;j<2*L;j++){var u=j-L+1-f,v=u*fc*Math.PI;T[j]=(v?Math.sin(v)/v:1)*fc*(.5+.5*Math.cos(Math.PI*Math.max(-1,Math.min(1,u/L))))}this.t[key]=T}var s=0;for(j=0;j<2*L;j++)s+=T[j]*a[b+j-L+1];o[i]=s}this.h=a.slice(a.length-2*L);return o};
// ---- dòng khung liên tục
function Ear(){this.r=[];this.l=[];this.n=0;this.left=new Float32Array(0)}
Ear.prototype.push=function(x){var a=new Float32Array(this.left.length+x.length),o=0,c=0;a.set(this.left);a.set(x,this.left.length);while(o+WIN<=a.length){var f=frame(a,o);this.r.push(f);this.l.push(lev(f));o+=HOP;c++;this.n++}this.left=a.slice(o);if(this.r.length>RB){this.r.splice(0,this.r.length-RB);this.l.splice(0,this.l.length-RB)}return c};
// tiếng nền: trung bình các khung trong khoảng 1,6 giây trước đoạn đang xét
Ear.prototype.bg=function(e,from){var s=Math.max(0,from||0,e-80),n=0,o=new Float32Array(NM);for(var i=s;i<e;i++){n++;for(var m=0;m<NM;m++)o[m]+=Math.exp(this.r[i][m])}if(n<(from?6:15))return null;for(m=0;m<NM;m++)o[m]=Math.log(o[m]/n);return o};
// điểm tốt nhất của các mẫu TT với đoạn kết thúc ở khung end; from: không lấy khung trước đó
Ear.prototype.best=function(TT,end,from,B0){var b=9,len=0,me=this;CF.z.forEach(function(z){if(z!=1&&b>.95)return;TT.forEach(function(T){var n=Math.round(T.length*z),s=end-n;if(s<(from||0)||s<0)return;var B=B0||me.bg(s,from);if(!B)return;var W=me.r.slice(s,end);var lb=lev(B),hi=top_(me.l.slice(s,end));if(hi-lb<J)return;var v=score(W,T,B);if(v<b){b=v;len=n}})});return{s:b,n:len}};
var J=.7;
// ---- cắt lấy phần có tiếng trong một lần đọc mẫu
function trim(F){var L=F.map(lev),a=L.slice().sort(function(x,y){return x-y}),lo=a[a.length>>3],hi=top_(L);if(hi-lo<1.8)return null;var th=lo+(hi-lo)*.32,s=0,e=L.length-1;while(s<e&&!(L[s]>th&&L[s+1]>th))s++;while(e>s&&!(L[e]>th&&L[e-1]>th))e--;s=Math.max(0,s-1);e=Math.min(L.length-1,e+1);var o=F.slice(s,e+1);return o.length<11||o.length>110?null:o}
// ngưỡng riêng cho từng người: dựa vào độ lệch giữa các lần đọc của chính họ
function self_(TT){var v=[];TT.forEach(function(a,i){TT.forEach(function(b,j){if(i!=j)v.push(score(a,b,null))})});v.sort(function(x,y){return x-y});return v.length?v[v.length>>1]:.4}
// ---- chờ "ê em", rồi nghe một lệnh. M={w:[mẫu],c:[[mẫu lệnh 0],...]}, on(việc,số lệnh): 'day' đã thức, 'lenh', 'het' hết giờ
function Nghe(M,on,dl){this.M=M;this.on=on;this.reset();var v=self_(M.w);this.j=[];var me=this;M.c.forEach(function(C){var o=[];M.w.slice(0,2).forEach(function(w,i){C.slice(0,3).forEach(function(c,j){if(i==0&&j<2||i==1&&j==2||C.length<2)o.push(w.concat(c))})});me.j.push(o)});this.tj=(CF.tj||.58)+(dl||0);this.hb=9;this.hi=-1;this.hk=0;this.th=Math.max(.54,Math.min(.63,.5+(v-.5)*.4+.06))+(dl||0)+(CF.th||0);this.tc=.66+(dl||0)}
Nghe.prototype.reset=function(){this.e=new Ear();this.m=0;this.b=9;this.k=0;this.c=-1;this.im=0;this.last=9;this.wh=[];this.hb=9;this.hk=0};
Nghe.prototype.push=function(x){var e=this.e,c=e.push(x),n=e.r.length;for(var i=c-1;i>=0;i-=2)this.look(n-i);if(this.m)this.t+=c;else if(this.im>0)this.im-=c;
if(this.m&&this.t>330){this.m=0;this.im=40;this.b=9;this.on('het')}};
Nghe.prototype.look=function(end){var e=this.e,r;if(!this.m){if(this.im>0)return;if(CF.lien&&this.lien(end))return;r=e.best(this.M.w,end);this.last=r.s;this.wh.push([e.n-(e.r.length-end),r.s]);if(this.wh.length>45)this.wh.shift();if(r.s<this.th&&r.s<this.b){this.b=r.s;this.k=0;return}if(this.b<9&&++this.k>=3){this.m=1;this.t=0;this.b=9;this.k=0;this.at=e.n;this.on('day')}return}
// bỏ 0,2 giây đầu cho nhạc kịp nhỏ lại rồi mới lấy tiếng nền
var from=this.at+10-(e.n-e.r.length);if(end-from<17)return;var a=[],me=this;this.M.c.forEach(function(T){a.push(e.best(T,end,Math.max(0,from)).s)});var i=a.indexOf(Math.min.apply(null,a)),v=a[i],g=9;a.forEach(function(y,j){if(j!=i)g=Math.min(g,y)});
if(v<this.tc&&g-v>.03&&v<this.b){this.b=v;this.c=i;this.k=0;return}if(this.b<9&&++this.k>=5){this.m=0;this.im=40;this.b=9;this.on('lenh',this.c)}};
Nghe.prototype.lien=function(end){var e=this.e,L=e.l,a=Math.max(L[end-1],L[end-2],L[end-3]),p=0;for(var i=Math.max(0,end-45);i<end-4;i++)p=Math.max(p,L[i]);if(this.hb==9){if(p-a<1||end<130)return false;var q=e.n-(L.length-end),lo=9;this.wh.forEach(function(w){var d=q-w[0];if(d>22&&d<75&&w[1]<lo)lo=w[1]});if(lo>this.th+(CF.lo||.12))return false}var S=[],me=this;if(this.hb==9||this.hk<4)this.j.forEach(function(T){S.push(e.best(T,end).s)});
if(S.length){var i=S.indexOf(Math.min.apply(null,S)),v=S[i],g=9;S.forEach(function(y,j){if(j!=i)g=Math.min(g,y)});if(v<this.tj&&g-v>.03&&v<this.hb){this.hb=v;this.hi=i;this.hk=0;return true}}
if(this.hb<9&&++this.hk>=4){this.hb=9;this.im=40;this.b=9;this.on('lenh',this.hi);return true}return false};
// ---- dạy giọng: gom một lần đọc. push trả về null khi chưa xong, 'to' khi ồn quá, hoặc mẫu
function Day(){this.e=new Ear();this.s=0;this.q=0}
Day.prototype.push=function(x){var e=this.e,c=e.push(x),n=e.r.length;if(n<20)return null;var L=e.l.slice(Math.max(0,n-120)),a=L.slice().sort(function(x,y){return x-y}),lo=a[a.length>>3];for(var i=n-c;i<n;i++){if(e.l[i]>lo+2.2){this.s++;this.q=0}else if(this.s)this.q++}
if(this.s<6&&this.q>25){this.s=this.q=0}if(this.s>=6&&this.q>=26){var T=trim(e.r.slice(Math.max(0,n-this.s-this.q-45)));this.e=new Ear();this.s=this.q=0;return T||'to'}return null};
return{Khu:Khu,Doi:Doi,Nghe:Nghe,Day:Day,CF:CF,Ear:Ear,score:score,trim:trim,self:self_,pcm:pcm,lev:lev,frame:frame,setJ:function(x){J=x}}})();
if(typeof module!='undefined')module.exports=NG;
