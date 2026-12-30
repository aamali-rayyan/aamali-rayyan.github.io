import os,re,shutil,hashlib,json,glob,subprocess,sys
K=os.path.dirname(os.path.abspath(__file__)); S='/tmp/aamali-site'; A=K+'/app'; N=os.environ.get('NM',K+'/node_modules')
shutil.rmtree(S,ignore_errors=True)
for d in('js','css','icons','fonts'): os.makedirs(f'{S}/{d}')
for f in glob.glob(A+'/js/*.js'): shutil.copy(f,S+'/js/')
open(S+'/js/site.js','w').write(open(K+'/site.js').read().replace('__PUSH__',json.dumps(open(K+'/push-script.js').read(),ensure_ascii=False),1))
subprocess.run([N+'/.bin/esbuild',K+'/fb-entry.js','--bundle','--minify','--format=iife','--target=es2020',f'--outfile={S}/js/firebase.js','--log-level=error'],check=True,env={**os.environ,'NODE_PATH':N})
ff=''
R={'arabic':'U+0600-06FF,U+0750-077F,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE80-FEFC','latin':'U+0000-00FF,U+2000-206F,U+20AC,U+2212'}
for w in(400,500,600,700):
    for s,u in R.items():
        shutil.copy(f'{N}/@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-{s}-{w}-normal.woff2',f'{S}/fonts/{s}-{w}.woff2'); ff+=f"@font-face{{font-family:'IBM Plex Sans Arabic';font-weight:{w};font-display:swap;src:url(../fonts/{s}-{w}.woff2) format('woff2');unicode-range:{u}}}\n"
css=ff+open(A+'/css/app.css').read()+"\n#login{position:fixed;inset:0;z-index:70;background:var(--bg);display:grid;place-items:center;padding:16px;overflow:auto}#login form{justify-items:center;text-align:center;border:1px solid var(--line)}#login .f,#login .b{width:100%}#login .f{text-align:start}#login img{border-radius:18px}.lgm{color:var(--red);min-height:26px}.lgm.ok{color:var(--teal)}\n"
open(S+'/css/app.css','w').write(css)
for f in os.listdir(K+'/icons'): shutil.copy(f'{K}/icons/{f}',S+'/icons/')
cfg=open(K+'/config.js').read() if os.path.exists(K+'/config.js') else 'window.CONFIG = null;\n'; open(S+'/js/config.js','w').write(cfg)
h=open(A+'/index.html').read(); h=re.sub(r'<meta name="claude:search"[^>]*>\n','<meta name="robots" content="noindex">\n<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; style-src \'self\' \'unsafe-inline\'; img-src \'self\' blob: data:; connect-src \'self\' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com; object-src \'none\'; base-uri \'self\'; form-action \'self\'">\n<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/192.png">\n<link rel="apple-touch-icon" href="icons/192.png">\n<meta name="apple-mobile-web-app-title" content="أعمالي">\n',h); h=re.sub(r'<link rel="stylesheet" href="https://fonts[^>]*>\n','',h)
h=h.replace('<script src="js/core.js">','<script src="js/config.js"></script><script src="js/firebase.js"></script><script src="js/core.js">').replace('<script src="js/app.js">','<script src="js/site.js"></script><script src="js/app.js">'); assert 'site.js' in h and 'claude:search' not in h; open(S+'/index.html','w').write(h)
json.dump({"name":"أعمالي","short_name":"أعمالي","description":"مكتبي الرقمي الشخصي","lang":"ar","dir":"rtl","id":"./","start_url":"./","scope":"./","display":"standalone","background_color":"#0f766e","theme_color":"#0f766e","icons":[{"src":"icons/192.png","sizes":"192x192","type":"image/png"},{"src":"icons/512.png","sizes":"512x512","type":"image/png"},{"src":"icons/maskable.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(S+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
fs=sorted(os.path.relpath(p,S) for p in glob.glob(S+'/**/*',recursive=True) if os.path.isfile(p)); hh=hashlib.sha256(b''.join(open(f'{S}/{f}','rb').read() for f in fs)+open(K+'/sw.js','rb').read()).hexdigest()[:10]
open(S+'/sw.js','w').write(open(K+'/sw.js').read().replace('__V__','aamali-'+hh).replace('__FILES__',json.dumps(['./']+[f for f in fs if f!='index.html']))); open(S+'/.nojekyll','w'); print(hh,sum(os.path.getsize(f'{S}/{f}') for f in fs)//1024,'KB')

# حزمة بملفات قليلة تُرفع يدويًا
import base64
P=os.environ.get('OUT',os.path.dirname(K)); os.makedirs(P,exist_ok=True); H=[]
c=re.sub(r'url\(\.\./fonts/([^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(f'{S}/fonts/{m[1]}','rb').read()).decode()+')',open(S+'/css/app.css').read()); h=open(S+'/index.html').read()
h=h.replace('<link rel="stylesheet" href="css/app.css">','<style>'+c+'</style>')
def js(m):
    t=open(f'{S}/{m[1]}').read().replace('</script','<\\/script').replace('<!--','<\\!--'); H.append("'sha256-"+base64.b64encode(hashlib.sha256(t.encode()).digest()).decode()+"'"); return '<script>'+t+'</script>'
h=re.sub(r'<script src="([^"]+)"></script>',js,h)
h=h.replace("default-src 'self';","default-src 'self'; script-src 'self' "+' '.join(H)+"; font-src data:;").replace('manifest.webmanifest','manifest.json').replace('icons/192.png','icon-ring.png').replace('<meta name="apple-mobile-web-app-title"','<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title"')
assert 'src="js/' not in h and 'href="css/' not in h and h.rstrip().endswith('</html>'); open(P+'/index.html','w').write(h)
m=json.load(open(S+'/manifest.webmanifest')); m['icons']=[{"src":"icon-ring.png","sizes":"512x512","type":"image/png","purpose":x} for x in("any","maskable")]; json.dump(m,open(P+'/manifest.json','w'),ensure_ascii=False,indent=1)
shutil.copy(K+'/icons/ring.png',P+'/icon-ring.png'); shutil.copy(K+'/sw.js',P+'/sw.js')
print({f:os.path.getsize(P+'/'+f)//1024 for f in('index.html','sw.js','manifest.json','icon-ring.png')})
