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
T=sys.argv[1];log('===',T,js('VER'),js('innerWidth+"x"+innerHeight'),'nhac',js('ALL.car.length'),'noi',js('OVR'))
def look(k):
    log('--',k,js('document.body.className'),'an',js('document.hidden'),js('innerWidth+"x"+innerHeight'),js('lastErr'))
    x=sh("adb shell dumpsys window windows | grep -E 'Window #|mFrame=|mCurrentFocus|isVisible|isReadyForDisplay'");o=[];c=''
    for l in x.split('\n'):
        if 'Window #' in l:c=l.strip()[:110]
        elif ('settings' in c or 'carlinkhelper' in c or '2038' in c):o.append(c[-60:]+' '+l.strip()[:90])
    log('\n'.join(o[:14]));shot('ghep-'+T+'-'+k+'.png')
js("vmA=1;links([['com.android.settings','VIETMAP S2'],['com.syu.carlink','Car Link 2.0']]);page(0);window.WK='';var w0=win;win=function(k){WK+=k;w0(k)}");time.sleep(1);shot('ghep-'+T+'-0.png')
js("openVm()");time.sleep(10)
if T=='noi':
    w.close();u=[x for x in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=10)) if 'index.html' in x['url']];log('trang',len(u),sh("adb shell dumpsys activity activities | grep -E 'ActivityRecord|mResumed' | head -8"));w=websocket.create_connection(u[0]['webSocketDebuggerUrl'],suppress_origin=True,timeout=30)
time.sleep(1);log('cach',js('window.WK'));look('mo')
W=js('innerWidth');H=js('innerHeight')
if T=='noi':
    sh('adb shell input tap 200 '+str(js("(function(){var r=$('mpl').getBoundingClientRect();return Math.round(r.top+r.height/2+outerHeight-innerHeight)})()")+js('window.screenY||0'))+'');time.sleep(4);log('bam nhac',js('playing'),js('screenY+"/"+screenX'));look('bamnhac');js("cmd('PAUSE')")
    sh('adb shell input tap 800 400');time.sleep(3);look('bams2')
    js('vmGo("a")');time.sleep(6);look('molai')
else:
    sh('adb shell uiautomator dump /sdcard/u.xml')
    js("playx(0)");time.sleep(4);log('nhac',js('JSON.stringify([playing,mpos])'));v=js('VN_')
    d=js('devicePixelRatio');x=80;y=60
    def tap(c):sh('adb shell input tap %d %d'%(x+c*d,y+27*d+30));time.sleep(2.5)
    tap(127);log('thanh noi: dung ->',js('playing'));tap(127);log('phat ->',js('playing'));tap(243);log('am luong',v,'->',js('VN_'));i=js('mi');tap(185);log('bai',i,'->',js('mi'));look('thanhnoi')
    sh('adb shell input swipe %d %d %d %d 600'%(x+20*d,y+27*d+30,x+220*d,y+227*d+30));time.sleep(2);log('keo thanh',js("JSON.stringify(ld('bxy',0))"));shot('ghep-'+T+'-keo.png')
    j=js("JSON.stringify(ld('bxy',[80,60]))");x,y=json.loads(j);tap(336);time.sleep(3);log('ve app, an =',js('document.hidden'));look('ve')
