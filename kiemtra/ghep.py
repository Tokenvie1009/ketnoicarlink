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
T=sys.argv[1];log('===',T,js('VER'),sh('adb shell wm size'),js('innerWidth+"x"+innerHeight'))
def look(k):
    log(k,'lop',js('document.body.className'),'an',js('document.hidden'),js('innerWidth+"x"+innerHeight'),js('lastErr'),'VMON',js('VMON'))
    log(sh("adb shell dumpsys activity activities | grep -iE 'mode=|taskRecord|Task\\{|Resumed|mBounds=' | grep -iE 'settings|carlinkhelper|windowing|bounds' | cut -c1-230 | head -14"));shot('ghep-'+T+'-'+k+'.png')
js("links([['com.android.settings','VIETMAP S2'],['com.syu.carlink','Car Link 2.0']]);page(0);window.WK='';var w0=win;win=function(k){WK+=k;w0(k)}");time.sleep(1);shot('ghep-'+T+'-0.png')
js('openVm()');time.sleep(9);log('cach',js('WK'));look('mo')
js("playx(0)");time.sleep(4);log('nhac',js('JSON.stringify([playing,mpos])'));js("cmd('PAUSE')")
sh('adb shell am start -n '+P+'/.MainActivity');time.sleep(3);look('ve');js("openVm()");time.sleep(6);look('molai')
