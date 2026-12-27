import os,json,subprocess,sys,time,urllib.request,websocket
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
T=sys.argv[1];log('===',T,js('VER'),js('innerWidth+"x"+innerHeight'),'nhac',js('ALL.car.length'),'noi',js('OVR'))
def look(k):
    log('--',k,js('document.body.className'),'an',js('document.hidden'),js('innerWidth+"x"+innerHeight'),js('lastErr'))
    x=sh("adb shell dumpsys window windows | grep -E 'Window #|mFrame=|mCurrentFocus|isVisible|isReadyForDisplay'");o=[];c=''
    for l in x.split('\n'):
        if 'Window #' in l:c=l.strip()[:110]
        elif ('settings' in c or 'carlinkhelper' in c or '2038' in c):o.append(c[-60:]+' '+l.strip()[:90])
    log('\n'.join(o[:14]));shot('ghep-'+T+'-'+k+'.png')
js("sv('dc',1);vmA=1;sv('vmp','com.android.settings');links([['com.android.settings','VIETMAP S2'],['com.syu.carlink','Car Link 2.0']]);page(0);window.WK='';var w0=win;win=function(k){WK+=k;w0(k)}");time.sleep(1);shot('ghep-'+T+'-0.png')
js("openVm()");time.sleep(10)
if T=='noi':
    w.close();u=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=10)) if 'index.html' in x['url']];log('trang',len(u),sh("adb shell dumpsys activity activities | grep -E 'ActivityRecord|mResumed' | head -8"));w=websocket.create_connection(u[0]['webSocketDebuggerUrl'],suppress_origin=True,timeout=30)
time.sleep(1);log('cach',js('window.WK'));look('mo')
W=js('innerWidth');H=js('innerHeight')
if T=='chia':
    log('CHIA',js('CHIA'),js('XE'),'cach',js('window.WK'));x=sh('adb shell dumpsys activity activities | grep -iE "split-screen" | head -4');log(x[:300]);sh('adb shell input tap 230 100');time.sleep(3);look('bam');js('openVm()');time.sleep(5);look('molai')
elif T=='noi':
    sh('adb shell input tap 205 367');time.sleep(4);log('bam nhac',js('playing'),js('screenY+"/"+screenX'));look('bamnhac');js("cmd('PAUSE')")
    sh('adb shell input tap 800 400');time.sleep(3);look('bams2')
    js('vmGo("a")');time.sleep(6);look('molai')
else:
    d=js('devicePixelRatio');log('khung',js('KH'),js('HALF'),js("getComputedStyle($('pd')).display"))
    def at(id):
        j=json.loads(js("(function(){var r=$('%s').getBoundingClientRect();return JSON.stringify([r.left+r.width/2,r.top+r.height/2])})()"%id));return j
    T0=int(os.environ.get('TREN','30'))
    def tap(id):
        x,y=at(id);sh('adb shell input tap %d %d'%(x*d,y*d+T0));time.sleep(2.5)
    if js('KH'):
        tap('mpl');log('bam Phat ->',js('playing'))
        js("var np=0,n0=nghePcm;nghePcm=function(s,a,b,c){np++;n0(s,a,b,c)};MAU=[[],[],[],[],[]].map(function(){return[[0,1,2,3,4,5,6,7,8,9,10,11,12].map(function(i){return Array.apply(null,Array(24)).map(function(_,k){return 8+((i*k)%5)})})]});mkN();VO=1");time.sleep(6)
        js("var nr=0,n2=nghePcm;nghePcm=function(s,a,b,c){if(a)nr++;n2(s,a,b,c)}");time.sleep(6);log('kem nhac:',js('nr'),'goi/6s, tan so',js('DRr'),'khu',js('kdb'),'le',js('le'))
        js("cmd('SEEK:20000')");time.sleep(3);log('sau tua: nhac',js('nr'));js("cmd('STEP:1')");time.sleep(5);log('sau chuyen bai: nhac',js('nr'),js("$('mnw').textContent"))
        log('micro: goi',js('taiOn'),'goi/6s',js('np'),'nhac van phat',js('playing'),js('hong'),js('mic'));log(sh("adb shell dumpsys audio | grep -iE 'RecordActivity|src:|rec start' | tail -3 | cut -c1-200"))
        sh('adb shell input tap 800 300');time.sleep(2);look('bams2')
        js('kben()');time.sleep(2);shot('ghep-'+T+'-doiben.png');js('kben()');js('kthu()');time.sleep(3);look('thunho')
        sh('adb shell input tap %d %d'%(80+336*d,60+27*d+T0));time.sleep(3);log('mo lai khung',js('KH'))
        sh('adb shell input keyevent 3');time.sleep(3);log('phim home, khung',js('KH'),'an',js('document.hidden'),'nhac',js('playing'));shot('ghep-'+T+'-home.png')
        js('VO=0;tai()')
        sh('adb shell am start -n '+P+'/.MainActivity');time.sleep(3);look('ve')
