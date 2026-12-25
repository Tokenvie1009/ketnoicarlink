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
log('WebView',js('navigator.userAgent'));log('trang thai',js("JSON.stringify({S:S,tts:tts,perm:perm,mic:mic,recog:recog,VER:VER,car:ALL.car.length,vs:$('vs').textContent})"))
log('loi:',js('lastErr'));js("rescan()");time.sleep(9);log('quet lai',js('ALL.car.length'),js('lastErr'));log(sh('adb shell content query --uri content://media/external/audio/media --projection _id:title:duration:is_music:_data')[:900]);log(sh('adb shell dumpsys package '+P+' | grep -E "(MEDIA_AUDIO|EXTERNAL_STORAGE|RECORD_AUDIO).*granted"'))
log('--- bien');js("page(0);P=null");
for i in range(14):sh('adb emu geo fix 105.8450 %f'%(21.0245+i*0.00014));time.sleep(1)
log(js("JSON.stringify([P&&P.v,cur&&rn(cur.w.t),sure,$('mx').textContent,$('mt').textContent])"));log('nhap 60:',js("setSign(60)"),js("JSON.stringify([$('mx').textContent,$('mt').textContent])"));shot('15-bien.png');js("setSign(0)")
log('--- car link');js("cmd('LINKS')");time.sleep(2);log(js("JSON.stringify([LK,isCar()])"));shot('14-carlink.png')
js("openLink()");time.sleep(5);log('tren cung:',sh("adb shell dumpsys activity activities | grep -E 'mResumedActivity|topResumedActivity' | head -2"),'an:',js('document.hidden'),'nghe:',js('L_on'),'micOff:',js('!!micOff()'),js('lastErr'))
sh('adb shell am force-stop com.syu.carlink');sh('adb shell am start -n '+P+'/.MainActivity');time.sleep(4);log('quay lai an:',js('document.hidden'))
log('--- vietmap chay kem');js("links([['com.android.settings','VIETMAP S2']]);page(0);openVm()");time.sleep(6)
log('tren cung:',sh("adb shell dumpsys activity activities | grep -E 'mResumedActivity|topResumedActivity' | head -1"),'an:',js('document.hidden'),'VMON',js('VMON'),js('lastErr'));f0=js('lastFix')
for i in range(25):sh('adb emu geo fix 105.8450 %f'%(21.0245+i*0.00014));time.sleep(1)
log('gps khi bi che:',js('lastFix')-f0,'ms, toc do',js('P&&P.v'),'tre',js('Date.now()-lastFix'))
js("alertx('Quá tốc độ','sp')");time.sleep(1);log('nhuong toc do, dang doc:',js('speaking'));js("alertx('Còn 300 mét tới Ngã tư Bưu điện, nút hay bị phạt lỗi vượt đèn đỏ.','ph')");time.sleep(1.5);log('nut phat, dang doc:',js('speaking'));shot('16-vietmap.png')
sh('adb shell am force-stop com.android.settings');sh('adb shell am start -n '+P+'/.MainActivity');time.sleep(4);js("vmOff()");log('quay lai an:',js('document.hidden'))
log('--- nhac');js('page(2);playx(0)');time.sleep(5);log(js("JSON.stringify([playing,mpos,mdur,$('mnw').textContent])"));shot('4-phat.png')
js("cmd('PAUSE')");time.sleep(1.5);log('dung',js('playing'));js('playx(mi+1)');time.sleep(3);js("cmd('SEEK:48000')");time.sleep(6);log('het bai tu chuyen',js("JSON.stringify([playing,mi,mpos])"))
js("cmd('PAUSE')")
log('--- android auto');js("window.AA='';cmd('THU')");time.sleep(4);log(js('AA'))
def ms():return sh("adb shell dumpsys media_session | grep -A14 'KetNoiCarLink ' | grep -E 'state=PlaybackState|metadata|description' | cut -c1-220")
js("playx(0)");time.sleep(3);log(ms());sh('adb shell input keyevent 87');time.sleep(3);log('nut tiep:',js("JSON.stringify([playing,mi,$('mnw').textContent])"));sh('adb shell input keyevent 127');time.sleep(2);log('nut dung:',js('playing'));sh('adb shell input keyevent 126');time.sleep(2);log('nut phat:',js('playing'))
log('--- nhuong loa');sh('adb shell am start -n com.syu.carlink/com.ttm.carlinkhelper.MainActivity');time.sleep(9);GP=sh('adb shell pidof com.syu.carlink').split()[0];sh('adb forward tcp:9334 localabstract:webview_devtools_remote_'+GP)
try:
    u2=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9334/json',timeout=10)) if 'index.html' in x['url']][0]['webSocketDebuggerUrl'];w1=w;w=websocket.create_connection(u2,suppress_origin=True,timeout=30);js("cmd('MUS?')");time.sleep(3);js('playx(0)');time.sleep(4);log('app kia dang phat:',js('playing'));w2=w;w=w1;log('app minh con phat:',js('playing'))
except Exception as e:log('loi thu nhuong loa',e)
w=w1;sh('adb shell am force-stop com.syu.carlink');sh('adb shell am start -n '+P+'/.MainActivity');time.sleep(4);js("cmd('PAUSE')")
log('--- gui sang xe');js("ROLE=0;linkUi();share_(1)");time.sleep(5);log(js("$('sip').textContent"))
D='/sdcard/Android/data/'+P+'/files/';sh('adb push kiemtra/nho.kmap '+D+'vietnam.kmap');js("findPack()");time.sleep(2);log('ban do nho',js('JSON.stringify(PACK)'))
js("ROLE=1;linkUi();PACK=null;PMG=0;PH=null;ALL.phone=[];phOn=0;cmd('FIND')");time.sleep(12);log('tu tim',js('JSON.stringify([PH,PHI])'),'nhac',js('ALL.phone.length'),'ban do',js('PMT'),js('JSON.stringify(PACK)'),js('lastErr'))
log(sh('adb shell ls -l '+D))
js("src('phone');playx(0)");time.sleep(5);log('phat qua wifi',js("JSON.stringify([playing,mpos,mdur])"));js("cmd('SEEK:40000')");time.sleep(3);log('tua',js('mpos'));shot('8-dienthoai.png')
js("cmd('PAUSE');ALL.car=[];copyAll()");time.sleep(12);log('chep:',js("$('gst').textContent"),js('lastErr'),sh('adb shell ls -l /sdcard/Music/TuDienThoai'));js("rescan()");time.sleep(8);log('sau chep',js('JSON.stringify(ALL.car)'))
js("getm();cmd('USB')");time.sleep(3);log('usb:',js("$('gst').textContent"));shot('17-laynhac.png');js("$('gp').hidden=true;share_(0);src('car');page(0)");time.sleep(1);shot('18-chinh.png')
log('--- xoa')
import re
js("page(0);src('car')");F='/sdcard/Download/thu.mp3';log('truoc',sh('adb shell ls '+F))
js("delx(ML.findIndex(function(s){return s.f=='thu.mp3'}))");time.sleep(1)
if js('SDK')<30:shot('11-hoixoa.png');js("delx(ML.findIndex(function(s){return s.f=='thu.mp3'}))")
time.sleep(4);shot('12-hoixoa.png');sh('adb shell uiautomator dump /sdcard/u.xml');x=sh('adb shell cat /sdcard/u.xml')
log('hop thoai',[t for t in re.findall(r'text="([^"]+)"',x)][:8])
m=re.search(r'text="(?:Allow|ALLOW)"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"',x)
if m:a=list(map(int,m.groups()));sh('adb shell input tap %d %d'%((a[0]+a[2])//2,(a[1]+a[3])//2));time.sleep(4)
log('sau',sh('adb shell "ls /sdcard/Download/ /sdcard/Music/ /sdcard/Music/TuDienThoai"'),js("$('mlc').textContent"),js('JSON.stringify(ALL.car.map(function(s){return s.i+s.f}))'),js('lastErr'))
js('rescan()');time.sleep(8);log('quet lai',js('ALL.car.length'));shot('13-xoaxong.png')
log('--- canh bao');js("page(0);say('Xin chào',1)");time.sleep(1);log('dang doc',js('speaking'))
log('--- ban do ca nuoc');js('mapGet()') if len(sys.argv)<2 else 0
for i in range(1):
    time.sleep(5);t=js("$('mps').textContent")
    if i%6==0:log(t)
    if 'xong' in t or 'chưa' in t or 'lỗi' in t:break
log(t,js("JSON.stringify(PACK)"),js("$('mp').textContent"));js('page(1)');time.sleep(6);log(js("JSON.stringify([Object.keys(MT).length,mt_,$('mr').textContent])"));shot('9-ganoi.png')
log('--- mat mang');sh('adb shell svc wifi disable; adb shell svc data disable');js("MT={};mo=[];mq={};tiles={};order=[]");time.sleep(5);log(js("JSON.stringify([Object.keys(MT).length,Object.keys(tiles).length])"));sh('adb shell svc wifi enable; adb shell svc data enable');time.sleep(10)
log('--- tu cap nhat');js("VER='1.0';urdy=0;chkUpd(1)");time.sleep(25);log(js("$('us').textContent"));js("page(4);cmd('INST')");time.sleep(5);shot('10-capnhat.png')
