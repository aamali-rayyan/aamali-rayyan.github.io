import json,threading,http.server,base64
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/packt',**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8790),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
import os
STORE={}; OKs=[];BAD=[];ERR=[]
def ck(n,c,x=''): (OKs if c else BAD).append(n); print('ok  ' if c else 'FAIL',n,'' if c else x)
FAKE=r'''window.FB=()=>{let cb,u=JSON.parse(localStorage.getItem('fu')||'null');const on=()=>navigator.onLine;const wait=()=>new Promise(r=>{const f=()=>on()?r():setTimeout(f,200);f()});return{onUser:f=>{cb=f;setTimeout(()=>f(u),50)},signUp:async(e,p)=>{if(e==='x@x.com')throw{code:'auth/email-already-in-use'};u={uid:'U_'+e.split('@')[0],email:e};localStorage.setItem('fu',JSON.stringify(u));cb(u)},signIn:async(e,p)=>{if(p!=='password1')throw{code:'auth/invalid-credential'};u={uid:'U_'+e.split('@')[0],email:e};localStorage.setItem('fu',JSON.stringify(u));cb(u)},reset:async()=>{},signOut:async()=>{localStorage.removeItem('fu')},kick:async()=>{},get:async p=>{await wait();return JSON.parse(await pyg(p))},set:async(p,d)=>{await wait();await pys(p,JSON.stringify(d))},del:async p=>{await wait();await pyd(p)},list:async c=>JSON.parse(await pyl(c)),watch:(c,n)=>{let l='';const t=setInterval(async()=>{if(!on())return;const s=await pyl(c);if(s!==l){l=s;n(JSON.parse(s),false)}},250);return()=>clearInterval(t)}}}'''
real=''
def mk(b,**k):
    c=b.new_context(locale='ar-SA',timezone_id='Asia/Riyadh',accept_downloads=True,permissions=['notifications'],**k)
    def s(p,d): assert len(d)<1000000; STORE[p]=json.loads(d)
    c.expose_function('pys',s); c.expose_function('pyg',lambda p:json.dumps(STORE.get(p))); c.expose_function('pyd',lambda p:STORE.pop(p,None) and None)
    c.expose_function('pyl',lambda k:json.dumps([[p[len(k)+1:],d] for p,d in sorted(STORE.items()) if p.startswith(k+'/') and '/' not in p[len(k)+1:]])); return c
def pg(c):
    p=c.new_page(); p.on('pageerror',lambda e:ERR.append(str(e)+str(e.stack)[:300])); p.on('console',lambda m:m.type=='error' and 'net::' not in m.text and ERR.append(m.text)); p.goto('http://127.0.0.1:8790/'); p.wait_for_timeout(1200); return p
try:
  with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=mk(b,viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); p=pg(c); w=p.wait_for_timeout
    ck('login shown',p.locator('#login').count()==1); p.screenshot(path='lg.png')
    p.fill('#lg-e','r@r.com'); p.fill('#lg-p','bad'); p.click('#login .pri'); w(300); ck('wrong password message','غير صحيحة' in p.inner_text('#lg-m'))
    p.click('#login [data-t]'); p.fill('#lg-e','r@r.com'); p.fill('#lg-p','password1'); p.click('#login .pri'); w(1500); ck('signed in',p.locator('#login').count()==0 and p.inner_text('#sync')=='متزامن',p.inner_text('#sync'))
    p.fill('#ql','مراجعة العقد غدًا'); p.press('#ql','Enter'); w(1200); ck('saved under own uid',any(k.startswith('users/U_r/tasks/') for k in STORE),list(STORE))
    ck('sw active',p.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)")); w(800)
    # دون إنترنت: إغلاق كامل ثم فتح
    c.set_offline(True); p.close(); srv.shutdown(); srv.server_close(); p=pg(c); w=p.wait_for_timeout
    ck('opens offline with data',p.evaluate("all('tasks').length")==1 and p.locator('text=أعمالي').count()>0); ck('no login offline',p.locator('#login').count()==0); ck('font offline',p.evaluate("document.fonts.load('600 16px \"IBM Plex Sans Arabic\"','أ').then(l=>l.length)")==1)
    p.fill('#ql','مهمة كتبتها دون نت اليوم'); p.press('#ql','Enter'); w(500); p.evaluate("go('assistant')"); p.fill('#ai-in','أجّل مراجعة العقد إلى الأحد'); p.press('#ai-in','Enter'); w(500); ck('rules assistant offline',p.evaluate("dow(all('tasks').find(t=>/العقد/.test(t.title)).due)")==0)
    # مرفق دون نت
    p.evaluate("()=>ACT.open('tasks/'+all('tasks').find(t=>/العقد/.test(t.title)).id)"); w(300); big=os.urandom(1500000); p.set_input_files('#sheet [data-c=fileAdd]',{'name':'عقد.pdf','mimeType':'application/pdf','buffer':big}); w(900); ck('attach offline',p.locator('#sheet .file').count()==1); p.screenshot(path='off.png')
    ck('nothing sent',len([k for k in STORE if '/tasks/' in k])==1); p.close(); p=pg(c); w=p.wait_for_timeout; ck('offline edits survive restart',p.evaluate("[all('tasks').length,upQ.length]")==[2,1],p.evaluate("[all('tasks').length,upQ.length]"))
    srv=http.server.ThreadingHTTPServer(('127.0.0.1',8790),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); c.set_offline(False); w(4500)
    ck('syncs on return',len([k for k in STORE if '/tasks/' in k])==2 and len([k for k in STORE if '/fileparts/' in k])==3 and p.inner_text('#sync')=='متزامن',[p.inner_text('#sync'),[k for k in STORE if 'file' in k]])
    d=mk(b,viewport={'width':1200,'height':800}); q=pg(d); q.fill('#lg-e','r@r.com'); q.fill('#lg-p','password1'); q.click('#login .pri'); q.wait_for_timeout(1500); ck('second device',q.evaluate("all('tasks').length")==2)
    r=q.evaluate("async()=>{const f=all('tasks').find(t=>t.files?.length).files[0];const b=await Cap.assets.blob(f.id);return [b.size,b.type]}"); ck('attachment on second device',r==[1500000,'application/pdf'],r)
    with q.expect_download() as dl: q.evaluate("ACT.exp()")
    exp=json.load(open(dl.value.path())); ck('export',exp['app']=='aamali' and dl.value.suggested_filename.endswith('.json'))
    q.evaluate("go('prefs')"); q.wait_for_timeout(300); q.screenshot(path='pf.png'); q.click('[data-a=logout]'); q.click('[data-y]'); q.wait_for_timeout(1500); ck('logout wipes device',q.locator('#login').count()==1 and q.evaluate("all('tasks').length")==0)
    q.click('#login [data-t]'); q.fill('#lg-e','z@z.com'); q.fill('#lg-p','password1'); q.click('#login .pri'); q.wait_for_timeout(1200); ck('other account sees nothing',q.evaluate("all('tasks').length")==0)
    m=p.evaluate("async()=>{const r=await navigator.serviceWorker.ready;r.active.postMessage('daily-test');await new Promise(r=>setTimeout(r,800));return (await r.getNotifications()).map(n=>[n.title,n.body])}"); ck('system notification',m and 'اليوم: مهمة كتبتها' in m[0][1],m)
    p.evaluate("go('home')"); w(300); p.screenshot(path='sh.png')
    man=p.evaluate("fetch('manifest.json').then(r=>r.json()).then(m=>m.display)"); ck('manifest',man=='standalone'); 
    cdp=c.new_cdp_session(p); e=cdp.send('Page.getInstallabilityErrors'); print('installability',e)
    ck('no errors / CSP',not ERR,ERR[:4])
    p.evaluate("go('prefs')"); w(300); ck('push button',p.locator('[data-a=pushSet]').count()==1,p.inner_text('#view')[:200])
    p.evaluate("()=>{PushManager.prototype.subscribe=async function(o){window.__k=o.applicationServerKey.length;return{endpoint:'https://web.push.apple.com/abc'}};PushManager.prototype.getSubscription=async()=>window.__k?{endpoint:'https://web.push.apple.com/abc'}:null;navigator.clipboard.writeText=async t=>{window.__c=t}}")
    p.click('[data-a=pushSet]'); w(700); p.click('[data-a=pushCopy]'); w(200); t=p.evaluate("window.__c"); ck('script copied',t and '__KEYS__' not in t and 'web.push.apple.com/abc' in t and p.evaluate('window.__k')==65); open('/tmp/copied.js','w').write(t); p.screenshot(path='push.png')
    p.evaluate("closeSheet()"); cdp=c.new_cdp_session(p); regs=[]; cdp.on('ServiceWorker.workerRegistrationUpdated',lambda e:regs.extend(e['registrations'])); cdp.send('ServiceWorker.enable'); w(500); p.evaluate("navigator.serviceWorker.ready.then(async r=>(await r.getNotifications()).forEach(n=>n.close()))"); w(300); cdp.send('ServiceWorker.deliverPushMessage',{'origin':'http://127.0.0.1:8790','registrationId':regs[0]['registrationId'],'data':''}); w(1000); m=p.evaluate("navigator.serviceWorker.ready.then(async r=>(await r.getNotifications()).map(n=>n.body))"); ck('push shows today tasks',m and 'اليوم' in m[0],m); print(m)
    f='/home/claude/packt/index.html'; t=open(f).read(); u=pg(c); u.wait_for_timeout(500); ck('no false update',u.locator('text=وصل تحديث').count()==0); open(f,'w').write(t.replace('<title>أعمالي</title>','<title>أعمالي 2</title>')); u.reload(); u.wait_for_timeout(5500); ck('update offered',u.locator('text=وصل تحديث').count()==1); u.click('text=حدّث الآن'); u.wait_for_timeout(1500); ck('update applied',u.title()=='أعمالي 2'); open(f,'w').write(t)
    b.close()
finally: pass
print(len(OKs),'ok',BAD)
