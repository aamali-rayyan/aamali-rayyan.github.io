from t import *
import base64
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    d1=ctx(b,viewport={'width':1280,'height':860}); p=pg(d1); w=p.wait_for_timeout; ev=p.evaluate
    ck('starts empty, writes nothing',not STORE,STORE.keys())
    # parser
    for s,chk in [('مراجعة التقرير يوم الخميس الساعة 10 عاجل',"r.title==='مراجعة التقرير'&&dow(r.date)===4&&r.date>today()&&r.time==='10:00'&&r.priority===1&&r.type==='task'"),
      ('ذكّرني بمراجعة التقرير يوم الخميس',"r.title==='مراجعة التقرير'&&dow(r.date)===4&&r.remind"),('أضف اجتماعًا مع المدير التنفيذي غدًا',"r.type==='meeting'&&r.date===addD(today(),1)&&/المدير التنفيذي/.test(r.title)"),
      ('تسليم العرض بعد ٣ أيام',"r.date===addD(today(),3)&&r.title==='تسليم العرض'"),('سداد الفاتورة ١٥ يناير',"r.date.endsWith('-01-15')&&r.date>=today()&&r.title==='سداد الفاتورة'"),('موعد في البنك الأحد 9 صباحًا',"r.type==='event'&&dow(r.date)===0&&r.time==='09:00'"),
      ('اتصال بالمورد الساعة 4',"r.time==='16:00'"),('شراء 3 أجهزة',"!r.time&&!r.date&&r.title==='شراء 3 أجهزة'"),('إعداد التقرير خلال أسبوعين',"r.date===addD(today(),14)"),('مراجعة 5 ملفات قبل نهاية الشهر',"r.date.slice(0,7)===today().slice(0,7)&&r.title==='مراجعة 5 ملفات'"),('فكرة: حملة رمضانية',"r.type==='note'&&r.kind==='idea'&&r.title==='حملة رمضانية'"),('تحفيظ القرآنِ الكريمِ',"r.title==='تحفيظ القرآنِ الكريمِ'")]:
        r=ev("s=>{const r=parseText(s);return [eval(arguments[0].c),r]}".replace('arguments[0].c','window.__c'),s) if False else ev("([s,c])=>{const r=parseText(s);return [!!eval(c),r]}",[s,chk]); ck('parse: '+s,r[0],r[1])
    # quick add & persistence
    p.fill('#ql','مراجعة العقد اليوم عاجل'); p.press('#ql','Enter'); w(700)
    t=[v for k,v in STORE.items() if k.startswith('tasks/')]; ck('quick add saved to db',len(t)==1 and t[0]['priority']==1,t)
    # meeting
    p.click('text=أنشئ اجتماعًا') if p.locator('text=أنشئ اجتماعًا').count() else p.evaluate("quickAdd('meeting')"); p.fill('#qa-t','اجتماع لجنة الإعلام غدًا الساعة 10'); p.press('#qa-t','Enter'); w(300)
    ck('meeting page',ev("R.v")=='meeting'); mid=ev('R.id')
    p.fill('#fi-people','بدر السلمي، منير اليزيدي'); p.fill('#fi-notes','ملاحظة أثناء الاجتماع'); w(1500); ck('autosave while typing',STORE['meetings/'+mid]['notes']=='ملاحظة أثناء الاجتماع' and STORE['meetings/'+mid]['people']==['بدر السلمي','منير اليزيدي'],STORE['meetings/'+mid])
    ck('typing focus kept',ev("document.activeElement.id")=='fi-notes')
    p.fill('#rec-in','1. تكليف بدر السلمي بإعداد خطة الحملة\n2. تحديث صفحة المتجر الإلكتروني للجمعية\n3. الموافقة على المحضر السابق'); p.press('#rec-in','Enter'); w(2600)
    ck('auto analysis suggests, no task yet',p.locator('.sug').count()==2 and len([k for k in STORE if k.startswith('tasks/')])==1,p.locator('.sug').count())
    ck('decision kept as decision',ev("all('recs').filter(r=>r.kind==='decision').length")==1); ck('due suggested on workday',ev("all('recs').filter(r=>r.sug?.action).every(r=>r.sug.dueS&&r.sug.due>today()&&!S().off.includes(dow(r.sug.due)))"))
    p.screenshot(path='m1.png',full_page=True)
    p.click('text=اعتمد الكل'); w(700); tk=[v for k,v in STORE.items() if k.startswith('tasks/t')]; ck('2 tasks made, linked',len(tk)==2 and all(x['meetingId']==mid and x['recId'] for x in tk),tk); ck('owner detected',any(x['owner']=='بدر السلمي' and x['follow'] for x in tk))
    # dedupe
    p.fill('#rec-in','تحديث صفحة المتجر الالكتروني للجمعية'); p.press('#rec-in','Enter'); w(2400); ck('duplicate rec rejected',ev("all('recs').length")==3)
    rid=ev("all('recs').find(r=>/المتجر/.test(r.text)).id"); p.fill('#rt-'+rid,'تحديث صفحة المتجر الإلكتروني وإضافة وسائل الدفع'); w(900); p.click('.recs h2') ; w(400)
    p.click('text=حدّث المهمة نفسها'); w(600); ck('edit updates same task, no dup',len([k for k in STORE if k.startswith('tasks/t')])==2 and 'الدفع' in STORE['tasks/t'+rid]['desc'],STORE['tasks/t'+rid]['desc'])
    ev("r=>{approveRec(r);approveRec(r);approveRec(r)}",rid); w(500); ck('approve is idempotent',ev("all('tasks').length")==3)
    p.select_option('#rs-'+rid,'done'); w(600); ck('status from meeting page',STORE['tasks/t'+rid]['status']=='done' and STORE['tasks/t'+rid]['doneAt'])
    ev("window.__fail=1"); p.fill('#rec-in','يتولى منير اليزيدي تصوير الفعالية قبل يوم الخميس'); p.press('#rec-in','Enter'); w(2600); s=ev("all('recs').find(r=>/تصوير/.test(r.text)).sug"); ck('local fallback when AI fails',s and s['owner']=='منير اليزيدي' and not s['dueS'],s); ev("window.__fail=0")
    # pdf
    p.click('text=محضر PDF'); w(2500); ck('pdf',SAVES and base64.b64decode(SAVES[-1][1])[:5]==b'%PDF-',SAVES[-1:][:1] and SAVES[-1][0]); open('m.pdf','wb').write(base64.b64decode(SAVES[-1][1]))
    p.click('text=صياغة المحضر'); w(900); ck('minutes',bool(STORE['meetings/'+mid].get('minutes')))
    # sync to second device
    d2=ctx(b,viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2); q=pg(d2); ck('second device receives data',q.evaluate("all('tasks').length")==3 and q.evaluate("all('meetings').length")==1)
    q.screenshot(path='h_m.png',full_page=True)
    q.evaluate("patch('tasks',all('tasks').find(t=>/العقد/.test(t.title)).id,{title:'مراجعة العقد النهائي'})"); w(1200); ck('live sync back',ev("all('tasks').some(t=>t.title==='مراجعة العقد النهائي')"))
    # offline
    NET['up']=False; ev("newTask({title:'مهمة دون اتصال',due:today()})"); w(1500); ck('offline queued',ev('Sync.dirty.size')>0 and not any(v.get('title')=='مهمة دون اتصال' for v in STORE.values())); p.reload(); w(900); ck('offline survives reload',ev("all('tasks').some(t=>t.title==='مهمة دون اتصال')"))
    NET['up']=True; w(400); ev("Sync.err='';flush()"); w(2500); ck('syncs on return',any(v.get('title')=='مهمة دون اتصال' for v in STORE.values()) and ev('Sync.dirty.size')==0); q.wait_for_timeout(500); ck('reaches device 2',q.evaluate("all('tasks').some(t=>t.title==='مهمة دون اتصال')"))
    # trash
    x=ev("all('tasks').find(t=>/اتصال/.test(t.title)).id"); ev("x=>ACT.rm('tasks/'+x)",x); w(500); ck('soft delete',ev("x=>!get('tasks',x)",x) and STORE['tasks/'+x]['deletedAt']); ev("go('prefs')"); p.click(f'[data-a=back][data-x="tasks/{x}"]'); w(500); ck('restore',ev("x=>!!get('tasks',x)",x))
    ev("x=>ACT.rm('tasks/'+x)",x); w(200); p.click(f'[data-a=purge][data-x="tasks/{x}"]'); w(200); ck('purge asks',p.locator('[role=alertdialog]').count()==1); p.click('[data-n]'); w(200); ck('cancel keeps','tasks/'+x in STORE); p.click(f'[data-a=purge][data-x="tasks/{x}"]'); p.click('[data-y]'); w(600); ck('purge removes','tasks/'+x not in STORE); q.wait_for_timeout(500); ck('purge on device 2',q.evaluate("x=>!DB.tasks.has(x)",x))
    # backup
    p.click('[data-a=bkNow]'); w(700); ck('backup',any(k.startswith('backups/') for k in STORE)); bid=[k.split('/')[1] for k in STORE if k.startswith('backups/')][-1]; tid=ev("all('tasks').find(t=>/العقد/.test(t.title)).id"); ev("x=>patch('tasks',x,{title:'تالف'})",tid); w(500); p.click('[data-a=bkList]'); w(500); p.click(f'[data-a=bkUse][data-x="{bid}"]'); p.click('[data-y]'); w(1200); ck('backup restore',STORE['tasks/'+tid]['title']=='مراجعة العقد النهائي',STORE['tasks/'+tid]['title'])
    p.screenshot(path='prefs.png',full_page=True)
    # repeat
    r=ev("()=>{const t=newTask({title:'تقرير دوري',due:'2027-01-31',repeat:'month',checklist:[{id:'a',t:'x',d:true}]});const u=setStatus(t.id,'done');const n=u.made;setStatus(t.id,'new');setStatus(t.id,'done');return [n.due,n.checklist[0].d,all('tasks').filter(x=>x.title==='تقرير دوري').length]}"); ck('repeat',r==['2027-02-28',False,2],r)
    # scheduling
    r=ev("()=>{all('tasks').filter(isOpen).forEach(t=>del('tasks',t.id));const d=[1,2,3,4,5,6,7].map(i=>addD(today(),i)).find(d=>!S().off.includes(dow(d)));create('meetings',{title:'أ',date:d,start:'08:00',end:'10:00'});create('events',{title:'ب',date:d,start:'09:30',end:'11:00'});const ts=[1,2,3].map(i=>newTask({title:'ج'+i,due:addD(today(),-i),est:60,priority:i}));const pl=plan(ts,d),ov=pl.some((a,i)=>pl.some((b,j)=>i<j&&a.d===b.d&&mins(a.t)<mins(b.t)+60&&mins(b.t)<mins(a.t)+60));return {cl:clashIds(d).size,pl,d,ov,free:freeTimes(60,d,2),late:openTasks().filter(late).length}}"); ck('conflict detection',r['cl']>=2); ck('plan avoids conflicts',not r['ov'] and r['pl'][0]=={**r['pl'][0],'d':r['d'],'t':'11:00'} and len(r['pl'])==3,r)
    ev("ACT.replan('')"); w(200); ck('nothing changes before approval',ev("openTasks().every(t=>!t.sd)")); p.click('[data-a=planOk]'); w(400); ck('plan applied',ev("openTasks().every(t=>t.sd&&t.st&&t.status==='scheduled'&&!late(t))"))
    # drag
    ev("()=>{newTask({title:'اسحبني',est:60});UI.cm='day';UI.cd=addD(today(),20);go('calendar')}"); w(300); a=p.locator('.tray .tr',has_text='اسحبني').bounding_box(); g=p.locator('.gc').bounding_box(); gw=p.locator('.gw').bounding_box(); p.mouse.move(a['x']+a['width']-90,a['y']+20); p.mouse.down(); p.mouse.move(g['x']+200,gw['y']+200,steps=8); p.mouse.up(); w(400); r=ev("all('tasks').find(t=>t.title==='اسحبني')"); ck('drag schedules',r.get('sd')==ev("addD(today(),20)") and r.get('st'),r); ck('drop does not open sheet',ev('!sheet'))
    for v in 'week','month': ev("v=>{UI.cm=v;UI.cd=today();draw()}",v); w(200); p.screenshot(path=f'c_{v}.png')
    ev("ACT.tm('kan');go('tasks')"); w(300); a=p.locator('.kc .tr',has_text='اسحبني').bounding_box(); g=p.locator('[data-drop="st|doing"]').bounding_box(); p.mouse.move(a['x']+a['width']/2,a['y']+20); p.mouse.down(); p.mouse.move(g['x']+120,g['y']+150,steps=8); p.mouse.up(); w(300); ck('kanban drag',ev("all('tasks').find(t=>t.title==='اسحبني').status")=='doing'); p.screenshot(path='kan.png')
    # notifications
    r=ev("()=>{const h=hm(mins(nowHM())+10);create('meetings',{title:'قريب',date:today(),start:h,end:hm(mins(h)+30)});newTask({title:'مفوضة',owner:'سعد',due:addD(today(),5),follow:today()});newTask({title:'قديمة',due:addD(today(),-3)});newTask({title:'قديمة2',due:addD(today(),-3)});const a=notifs().map(n=>n.k[0]);markSeen(notifs().map(n=>n.k));return [a,notifs().length]}"); ck('notifications',{'m','f','o'}<=set(r[0]) and r[0].count('o')==1 and r[1]==0,r)
    # assistant
    ev("window.__d=addD(today(),1)"); ev("go('assistant')"); p.fill('#ai-in','أضف اجتماعًا مع المدير التنفيذي غدًا'); p.press('#ai-in','Enter'); w(900); ck('assistant adds meeting',ev("all('meetings').some(m=>m.title==='اجتماع مع المدير التنفيذي'&&m.start==='10:00')")); p.fill('#ai-in','رتّب جدولي للأسبوع القادم'); p.press('#ai-in','Enter'); w(900); ck('assistant plan needs approval',p.locator('[data-a=planShow]').count()==1); p.screenshot(path='ai.png')
    # ics
    r=ev("()=>{const s=makeICS([{c:'meetings',o:all('meetings').find(m=>m.title==='أ')}]);const l=readICS(s);return [s,l,all('meetings').find(m=>m.title==='أ').date]}"); ck('ics round trip',r[1][0]['title']=='أ' and r[1][0]['start']=='08:00' and r[1][0]['date']==r[2] and max(len(x.encode()) for x in r[0].split('\r\n'))<=75,r[1])
    # xss
    ev("()=>{const x='<img src=x onerror=window.__x=1>\"\\'';const pj=create('projects',{title:x,goal:x,phases:[{id:'a',t:x}],risks:[],outputs:[]});newTask({title:x,owner:x,category:x,due:today(),projectId:pj.id});const m=create('meetings',{title:x,date:today(),people:[x],place:x});addRecs(m.id,x+' نص');create('notes',{title:x,body:x,kind:'quick'});create('inbox',{text:x})}")
    for v in ['home','inbox','tasks','calendar','meetings','delegated','projects','notes','reports','assistant','prefs']:
        ev("v=>go(v)",v); w(150); o=ev("document.documentElement.scrollWidth-innerWidth"); ck('view '+v,o<=0,o)
    ev("ACT.find()"); p.fill('#fq','img'); w(300); ck('search',p.locator('#fr .er').count()>=5); ev("ACT.findClose();ACT.bell()"); w(200); ck('no xss',not ev('window.__x')); ev("ACT.popClose()")
    p.click('[data-a=go][data-x=reports]'); w(300); p.screenshot(path='rep.png',full_page=True); p.click('[data-a=pdfRep]'); w(2500); ck('report pdf','تقرير' in SAVES[-1][0]); open('r.pdf','wb').write(base64.b64decode(SAVES[-1][1]))
    q.wait_for_timeout(600)
    for v in ['home','inbox','tasks','calendar','meetings','delegated','projects','notes','reports','assistant','prefs']:
        q.evaluate("v=>{UI.tm='list';go(v)}",v); q.wait_for_timeout(200); o=q.evaluate("[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('#view *')].filter(e=>!e.closest('.hs')&&e.getClientRects().length&&(e.getBoundingClientRect().left<-1||e.getBoundingClientRect().right>innerWidth+1)).slice(0,3).map(e=>e.className+e.tagName)]"); ck('mobile '+v,o[0]<=0 and not o[1],o)
        if v in('tasks','calendar','delegated'): q.screenshot(path=f'mo_{v}.png')
    q.evaluate("ACT.open('meetings/'+all('meetings').find(m=>/الإعلام/.test(m.title)).id)"); q.wait_for_timeout(300); q.screenshot(path='mo_meet.png',full_page=True)
    q.evaluate("ACT.open('tasks/'+all('tasks').find(m=>/بدر/.test(m.owner)&&1||m.owner).id)"); q.wait_for_timeout(300); q.screenshot(path='mo_task.png')
    ck('no js errors',not ERR,ERR[:5]); print(len(OK),'ok',len(BAD),'bad',BAD); b.close()
