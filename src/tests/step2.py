from t import *
import http.server,threading
class Q2(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/aamali-rayyan.github.io/src/app',**k)
    def log_message(s,*a): pass
s2=http.server.ThreadingHTTPServer(('127.0.0.1',8767),Q2); threading.Thread(target=s2.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); c=ctx(b,viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=2); p=c.new_page(); p.on('pageerror',lambda e:ERR.append(str(e)+(e.stack or '')[:300])); p.goto('http://127.0.0.1:8767/index.html'); w=p.wait_for_timeout; w(900); ev=p.evaluate
    ev("""()=>{const k=(t,d,n)=>({id:uid(),t,d:!!d,due:n==null?'':addD(today(),n)});const t=newTask({title:'إقامة حفل التكريم',due:today(),priority:1,checklist:[k('حجز القاعة',1),k('اعتماد الميزانية',0,0),k('إرسال الدعوات',0,3),k('طباعة الشهادات',0),k('التنسيق مع الضيوف',0,5)]});window.T1=t.id;newTask({title:'تصميم الدروع',parentId:t.id,due:addD(today(),4)});newTask({title:'مراجعة عقد المورد',due:today()});go('home')}"""); w(400)
    ck('folded by default',p.locator('.sti').count()==0 and p.locator('.stg').count()==1); p.click('.stg'); w(200); ck('arrow shows all',p.locator('.sti').count()==6); p.locator('.tr').first.scroll_into_view_if_needed(); ev("scrollTo(0,document.querySelector('.cols').offsetTop-90)"); w(150); p.screenshot(path='v1.png')
    p.locator('.sti',has_text='اعتماد الميزانية').click(); w(400); ck('tick in place',ev("get('tasks',T1).checklist[1].d") and ev("!sheet")); ck('progress up',ev("progress(get('tasks',T1))")==33); p.click('.toast button'); w(300); ck('undo',not ev("get('tasks',T1).checklist[1].d"))
    ev("UI.tm='list';go('tasks')"); w(400); ck('sub not repeated',p.locator('.tr .tb b',has_text='تصميم الدروع').count()==0); ck('all steps',p.locator('.sti').count()==6); ev("document.querySelectorAll('.toast').forEach(x=>x.remove());scrollTo(0,150)"); w(100); p.screenshot(path='v2.png')
    p.locator('.sti',has_text='تصميم الدروع').click(); w(300); ck('subtask tick',ev("all('tasks').find(t=>t.parentId===T1).status")=='done')
    p.click('.stg'); w(200); ck('fold',p.locator('.sti').count()==0); ck('tap opens task',(p.locator('.tb').first.click(),w(200),ev("!!sheet"))[2]); ev("closeSheet()"); ev("Object.defineProperty(document,'hidden',{value:true,configurable:true});SX.add(T1);document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{value:false,configurable:true})"); w(400); ck('leaving folds',p.locator('.sti').count()==0); p.click('.stg'); w(200)
    for x in ev("get('tasks',T1).checklist.filter(c=>!c.d).map(c=>c.t)"): p.locator('.sti',has_text=x).first.click(); w(250)
    ck('asks at end',p.locator('[role=alertdialog]').count()==1); p.click('[data-y]'); w(200); ck('closed',ev("get('tasks',T1).status")=='done'); ck('fit',ev("document.documentElement.scrollWidth-innerWidth")<=0)
    print(len(OK),'ok',BAD,ERR[:3]); b.close()
