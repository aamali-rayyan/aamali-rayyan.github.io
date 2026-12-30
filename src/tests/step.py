from t import *
import t
t.H=None
import http.server,threading
class Q2(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/aamali-rayyan.github.io/src/app',**k)
    def log_message(s,*a): pass
s2=http.server.ThreadingHTTPServer(('127.0.0.1',8766),Q2); threading.Thread(target=s2.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=ctx(b,viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); p=c.new_page(); p.on('pageerror',lambda e:ERR.append(str(e)+(e.stack or '')[:300])); p.goto('http://127.0.0.1:8766/index.html'); w=p.wait_for_timeout; w(900); ev=p.evaluate
    ev("()=>{setS({am:'00:00',off:[]});const t=newTask({title:'إقامة حفل التكريم',due:addD(today(),10)});window.T1=t.id;openSheet(SH.tasks(t.id))}"); w(200)
    for x in ('حجز القاعة غدًا','اعتماد الميزانية','إرسال الدعوات بعد 3 أيام'): p.fill('#la-checklist',x); p.press('#la-checklist','Enter'); w(120)
    L=ev("get('tasks',T1).checklist.map(c=>[c.t,c.due])"); ck('step date parsed',L[0][0]=='حجز القاعة' and L[0][1]==ev("addD(today(),1)") and not L[1][1] and L[2][1]==ev("addD(today(),3)"),L)
    ids=ev("get('tasks',T1).checklist.map(c=>c.id)"); p.fill('#lx-'+ids[1],ev("today()")); w(250); ck('set step date',ev("get('tasks',T1).checklist[1].due===today()"))
    ck('next step',ev("nextStep(get('tasks',T1)).t")=='حجز القاعة'); p.check('#le-'+ids[0]); w(250); ck('progress 33',ev("progress(get('tasks',T1))")==33); ck('next moves',ev("nextStep(get('tasks',T1)).t")=='اعتماد الميزانية')
    p.screenshot(path='st1.png'); ck('step in today',ev("forToday(get('tasks',T1))"))
    n=ev("notifs().map(n=>[n.k.split(':')[0],n.title,n.sub])"); ck('step reminder',any(x[0]=='st' and x[1]=='اعتماد الميزانية' for x in n),n)
    ev("ACT.subA; document.querySelector('#sub-in').value='تصميم الدروع'; ACT.subA(T1)"); w(200); ck('subtask counts',ev("progress(get('tasks',T1))")==25)
    p.check('#le-'+ids[1]); w(150); p.check('#le-'+ids[2]); w(250); ck('no ask yet',p.locator('[role=alertdialog]').count()==0 and ev("progress(get('tasks',T1))")==75)
    ev("closeSheet()"); p.evaluate("go('home')"); w(200); p.evaluate("ACT.tm('list');go('tasks')"); w(300); p.screenshot(path='st2.png')
    sid=ev("all('tasks').find(t=>t.parentId===T1).id"); ev("s=>ACT.done(s)",sid); w(250); ck('asks at last step',p.locator('[role=alertdialog]').count()==1); p.screenshot(path='st3.png'); p.click('[data-n]'); w(150); ck('not yet keeps open',ev("isOpen(get('tasks',T1))&&progress(get('tasks',T1))===100"))
    ev("void askDone(T1)"); w(100); p.click('[data-y]'); w(200); ck('yes closes',ev("get('tasks',T1).status")=='done')
    r=ev("()=>{const t=newTask({title:'دوري',due:today(),repeat:'week',checklist:[{id:'q',t:'أ',d:true,due:today()}]});const u=setStatus(t.id,'done');return [u.made.checklist[0].d,u.made.checklist[0].due===addD(today(),7)]}"); ck('repeat shifts steps',r==[False,True],r)
    r=ev("()=>{const t=newTask({title:'متأخر الخطوة',due:addD(today(),9),checklist:[{id:'z',t:'خطوة قديمة',d:false,due:addD(today(),-1)}]});UI.cm='month';UI.cd=today();go('calendar');return notifs().some(n=>n.k.startsWith('so:'))}"); ck('late step notice',r); w(200); ck('step on calendar',p.locator('.mi',has_text='خطوة قديمة').count()==1 and p.locator('.mi[data-drag]',has_text='خطوة قديمة').count()==0)
    for v in ('home','tasks','calendar','delegated','projects','reports'): ev("v=>go(v)",v); w(150); ck('fit '+v,ev("document.documentElement.scrollWidth-innerWidth")<=0)
    print(len(OK),'ok',BAD,[e for e in ERR if '404' not in e][:3]); b.close()
