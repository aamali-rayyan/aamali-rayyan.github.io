import json,sys,threading,http.server,functools,re,time
from playwright.sync_api import sync_playwright
H=functools.partial(http.server.SimpleHTTPRequestHandler,directory='/home/claude/app')
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory='/home/claude/app',**k)
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
STORE={}; NET={'up':True}; SAVES=[]
MOCK=r'''
(()=>{const mk=(id,o)=>({id,exists:o!=null,data:()=>o==null?undefined:o,metadata:{fromCache:false,hasPendingWrites:false}});
const doc=p=>({id:p.split('/').pop(),path:p,get:async()=>mk(p.split('/').pop(),JSON.parse(await pyget(p))),set:async d=>{const r=await pyset(p,JSON.stringify(d));if(!r)throw{code:'unavailable'}},delete:async()=>{if(!await pydel(p))throw{code:'unavailable'}}});
const list=async c=>{const s=await pylist(c);if(s==='down')throw 0;return JSON.parse(s)};
const db={doc,collection:c=>({doc:i=>doc(c+'/'+i),get:async()=>({docs:(await list(c)).map(([i,o])=>mk(i,o))}),onSnapshot(n){let last='';const f=async()=>{try{const l=await list(c),s=JSON.stringify(l);if(s!==last){last=s;n({docs:l.map(([i,o])=>mk(i,o)),metadata:{fromCache:false}})}}catch{}};f();const t=setInterval(f,300);return()=>clearInterval(t)}})};
const sample=Object.assign(async(inp,o)=>{window.__ask=inp;if(window.__fail)throw{code:'rate_limited'};if(o.tools&&/اجتماع/.test(inp.at(-1).content)){const t=o.tools.find(t=>t.name==='add_items');await t.execute({items:[{type:'meeting',title:'اجتماع مع المدير التنفيذي',date:window.__d,start:'10:00'}]})}else if(o.tools&&/رتّب/.test(inp.at(-1).content)){await o.tools.find(t=>t.name==='propose_schedule').execute({})}o.onText?.({text:'تم.',delta:'تم.'});return{text:'تم تنفيذ طلبك.',truncated:false}},{limits:async()=>({tools:{maxCount:20}}),json:async inp=>{window.__n=(window.__n||0)+1;if(window.__fail)throw{code:'rate_limited'};const d=JSON.parse(inp.slice(inp.indexOf('{"today"')));return d.recommendations.map(r=>({i:r.i,action:!/الموافقة/.test(r.text),title:'مهمة: '+r.text.slice(0,30),desc:r.text,output:'مخرج',owner:/بدر/.test(r.text)?'بدر السلمي':'',due:null,priority:1,category:'إعلام',project_id:'',est:60,remind:2}))}});
window.claude={use:async n=>({db,sample,downloads:{save:async({filename,data})=>{const b=new Uint8Array(await new Blob([data]).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));await pysave(filename,btoa(s));return{status:'saved'}}},assets:{upload:async f=>({id:'as1',url:'/_blob/as1',sizeBytes:f.size,contentType:f.type}),delete:async()=>{}}})[n]??null}})()
'''
OK=[];BAD=[]
def ck(n,c,x=''):
    (OK if c else BAD).append(n); print(('ok  ' if c else 'FAIL'),n,x if not c else '')
def ctx(b,**k):
    c=b.new_context(locale='ar-SA',timezone_id='Asia/Riyadh',**k)
    def pset(p,d):
        if not NET['up']: return False
        assert len(d.encode())<262144,p; assert re.fullmatch(r'[\w\-./]+',p),p; STORE[p]=json.loads(d); return True
    def pdel(p):
        if not NET['up']: return False
        STORE.pop(p,None); return True
    c.expose_function('pyset',pset); c.expose_function('pydel',pdel); c.expose_function('pyget',lambda p:json.dumps(STORE.get(p)))
    c.expose_function('pylist',lambda k:'down' if not NET['up'] else json.dumps([[p.split('/')[1],d] for p,d in sorted(STORE.items()) if p.split('/')[0]==k]))
    c.expose_function('pysave',lambda n,d:SAVES.append((n,d))); c.add_init_script(MOCK); return c
ERR=[]
def pg(c):
    p=c.new_page(); p.on('pageerror',lambda e:ERR.append(str(e)+(e.stack or '')[:300])); p.on('console',lambda m:m.type=='error' and 'net::' not in m.text and ERR.append(m.text)); p.goto('http://127.0.0.1:8765/index.html'); p.wait_for_timeout(900); return p
