import json,subprocess,sys,time,urllib.request,websocket
def sh(c):return subprocess.run(c,shell=True,capture_output=True,text=True).stdout.strip()
P='com.ttm.carlinkhelper';O='ketqua/'
for i in range(30):
    try:
        pid=sh('adb shell pidof '+P).split()[0];sh('adb forward tcp:9333 localabstract:webview_devtools_remote_'+pid)
        u=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=10)) if 'index.html' in x['url']][0]['webSocketDebuggerUrl'];break
    except Exception as e:print('cho',type(e).__name__);time.sleep(4)
w=websocket.create_connection(u,suppress_origin=True,timeout=30);n=0
def js(e):
    global n;n+=1;w.send(json.dumps({'id':n,'method':'Runtime.evaluate','params':{'expression':e,'returnByValue':True}}))
    while 1:
        m=json.loads(w.recv())
        if m.get('id')==n:
            r=m['result'];return r['result'].get('value') if 'exceptionDetails' not in r else 'LOI '+str(r['exceptionDetails'])[:300]
def shot(f):open(O+f,'wb').write(subprocess.run('adb exec-out screencap -p',shell=True,capture_output=True).stdout)
def log(*a):print(*a,flush=True)
log('trang thai',js("JSON.stringify({S:S,tts:tts,VER:VER,car:ALL.car.length,bd:ld('bd',9)})"),js('innerWidth+"x"+innerHeight'));shot('1-chinh.png')
D='/sdcard/Android/data/'+P+'/files/';sh('adb push kiemtra/nho.kmap '+D+'vietnam.kmap');a_=sh('adb shell ls '+D);js("cmd('DROP')");time.sleep(1);log('ban do cu:',a_,'-> sau khi don:',sh('adb shell ls '+D))
log('--- am luong');log(js("[VN_,VX].join()"));js("setvol(3)");time.sleep(3);log('dat 3:',js("VN_"),'khoa',js("!$('vhm').hidden"),sh("adb shell dumpsys audio | grep -A6 'STREAM_MUSIC' | head -7"));js("volx(1)");time.sleep(2);log('cong 1:',js('VN_'))
log('--- nhac');js("src('car');playx(0)");time.sleep(5);log(js("JSON.stringify([playing,mpos,mdur])"));js("cmd('PAUSE')")
log('--- canh bao')
import re
R=js("JSON.stringify(TY.nut[3].concat(TY.nut[8]).filter(function(g){return g.length>1}).sort(function(a,b){function L(g){return dist(g[0][0],g[0][1],g[g.length-1][0],g[g.length-1][1])}return L(b)-L(a)})[0])");R=json.loads(R);js("var g0=gps;gps=function(a,b,c,d,e,f){g0(a,b,c,d,e,false)};window.LOGA=[];var s0=say;say=function(t,f){LOGA.push(t);s0(t,f)}")
for z in (R,R[::-1]):
    for a,b in zip(z,z[1:]):
        L=js('dist(%r,%r,%r,%r)'%(a[0],a[1],b[0],b[1]));k=max(1,int(L/13))
        for i in range(k):sh('adb emu geo fix %f %f'%(a[1]+(b[1]-a[1])*i/k,a[0]+(b[0]-a[0])*i/k));time.sleep(.9)
    if js('LOGA.length'):break
log(js('JSON.stringify(LOGA)'),'dang doc',js('speaking'),'km/h',js('P&&P.v'),js("$('rd').textContent"));shot('2-canhbao.png')
log('--- gui sang xe');js("ROLE=0;linkUi();share_(1)");time.sleep(5);log(js("$('sip').textContent"))
js("ROLE=1;linkUi();PH=null;ALL.phone=[];phOn=0;cmd('FIND')");time.sleep(12);log('tu tim',js('JSON.stringify([PH,PHI])'),'nhac',js('ALL.phone.length'),js('lastErr'))
log(sh('adb shell ls -l '+D))
js("src('phone');playx(0)");time.sleep(5);log('phat qua wifi',js("JSON.stringify([playing,mpos,mdur])"));js("cmd('SEEK:40000')");time.sleep(3);log('tua',js('mpos'));shot('8-dienthoai.png')
js("cmd('PAUSE')")
# 24 bài 8 MB: đo tốc độ; một file cụt có sẵn phải được chép lại
sh("adb shell 'mkdir -p /sdcard/Music/lon /sdcard/Music/TuDienThoai; for i in $(seq 1 24); do cat /sdcard/Music/thu2.mp3 > /sdcard/Music/lon/lon$i.mp3; dd if=/dev/zero bs=1048576 count=8 >> /sdcard/Music/lon/lon$i.mp3 2>/dev/null; done; head -c 1000 /sdcard/Music/thu2.mp3 > /sdcard/Music/TuDienThoai/lon5.mp3'")
js("cmd('SCAN')");sh("adb shell 'for i in $(seq 1 24); do am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Music/lon/lon$i.mp3 >/dev/null; done'");time.sleep(12)
js("ALL.phone=[];cmd('PHONE:'+PH.ip)");time.sleep(4);log('bai tren dien thoai',js('ALL.phone.length'),js('ALL.phone.map(function(s){return s.z}).join()'))
js("window.TX=[];var pa=pullAt,pe=pullEnd;pullAt=function(a,b,c){pa(a,b,c);TX.push($('pgs').textContent)};pullEnd=function(a,b){TX.push('XONG '+a+'/'+b+' '+(now()-T00)+' ms');pe(a,b)};ALL.car=[];var T00=now();copyAll()")
for i in range(60):
    time.sleep(1)
    if js("TX.length&&/XONG/.test(TX[TX.length-1])"):break
log('chep:',js("JSON.stringify(TX.slice(0,2).concat(TX.slice(-3)))"),js('lastErr'),sh('adb shell ls -l /sdcard/Music/TuDienThoai | head -40'),'con do:',sh('adb shell ls '+D));
def jh(s):
    h=0
    for c in s:h=(h*31+ord(c))&0xffffffff
    return '%x'%h
U_=js("(ALL.phone.filter(function(s){return s.f=='lon7.mp3'})[0]||{}).i");sh("adb shell 'rm /sdcard/Music/TuDienThoai/lon7.mp3; head -c 3000000 /sdcard/Music/lon/lon7.mp3 > "+D+"dang-chep-"+jh(U_)+"'");js("TX=[];PL=0")
js("cmd('PULL:'+JSON.stringify([['http://10.255.255.1:9/f/1/x.mp3','hong.mp3',5],["+json.dumps(U_)+",'lon7.mp3',8789261]]))")
for i in range(60):
    time.sleep(1)
    if js("TX.length&&/XONG/.test(TX[TX.length-1])"):break
log('dut song, lay tiep:',js("JSON.stringify(TX.slice(-2))"),sh('adb shell md5sum /sdcard/Music/lon/lon7.mp3 /sdcard/Music/TuDienThoai/lon7.mp3; adb shell ls /sdcard/Music/TuDienThoai | grep hong; adb shell ls '+D))
js("rescan()");time.sleep(8);log('sau chep',js('JSON.stringify(ALL.car)'))
js("getm();cmd('USB')");time.sleep(3);log('usb:',js("$('gsu').textContent"));shot('17-laynhac.png');js("$('gp').hidden=true;share_(0);src('car');page(0)");time.sleep(1);shot('18-chinh.png')
log('--- bluetooth: xe bat duoc dien thoai thi tu gui');js("share_(1)");time.sleep(3);log('dich vu',sh('adb shell dumpsys activity services '+P+' | grep -c "ServiceRecord.*Gui"'))
sh('adb shell am stopservice -n '+P+'/.Gui');time.sleep(2);log('da tat',sh('adb shell dumpsys activity services '+P+' | grep -c "ServiceRecord.*Gui"'));sh('adb root');time.sleep(6);sh('adb wait-for-device')
log(sh('adb shell am broadcast -a android.bluetooth.device.action.ACL_CONNECTED -n '+P+'/.Bt'));time.sleep(4);sh('adb forward tcp:18765 tcp:8765')
log('sau khi bat bluetooth',sh('adb shell dumpsys activity services '+P+' | grep -c "ServiceRecord.*Gui"'),sh('adb shell "echo -e \'GET /info HTTP/1.0\\r\\n\\r\\n\' | nc -w 3 127.0.0.1 8765 | tail -1"')[:200])
pid=sh('adb shell pidof '+P).split()[0];sh('adb forward tcp:9333 localabstract:webview_devtools_remote_'+pid)
log('--- tu cap nhat');js("VER='1.0';urdy=0;chkUpd(1)");time.sleep(25);log(js("$('us').textContent"));js("page(4);cmd('INST')");time.sleep(5);shot('10-capnhat.png')
