"""Builds the replica's client data (folder client/) from a sanitized capture.
Usage: python3 tools/build_client.py work/capture.san.json <TeamSpeak>/html/client_ui
Reads tools/views.json (capture number -> [group, name]); views without an entry are skipped.
Writes client/css.json, client/icons.json, client/index.json, client/vNN.html, client/ic/ and lint.json.
Group and view names are German; the page translates them via src/i18n/."""
import json,re,os,sys,shutil,argparse
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap=argparse.ArgumentParser();ap.add_argument('capture');ap.add_argument('client_ui');ap.add_argument('--views',default=os.path.join(ROOT,'tools','views.json'))
A=ap.parse_args();U=A.client_ui
OUT=os.path.join(ROOT,'client');os.makedirs(OUT,exist_ok=True);IC=os.path.join(OUT,'ic');os.makedirs(IC,exist_ok=True)
d=json.load(open(A.capture,encoding='utf-8'))
# copy the images referenced by the CSS from the installation
SRCI=os.path.join(U,'images','icons')
for f in os.listdir(SRCI):
    if f.endswith('.svg'):shutil.copy(os.path.join(SRCI,f),os.path.join(IC,f))
def icon(name):return os.path.exists(os.path.join(IC,name))
# the dark and light themes are stored as strings in main.js
js=open(os.path.join(U,'main.js'),encoding='utf-8').read()
themes=[]
for m in re.finditer(r"'(:root,::after,::before\{--tsv-font-color(?:[^'\\]|\\.)*)'",js):
    themes.append(m.group(1).encode().decode('unicode_escape').encode('latin-1').decode('utf-8'))
assert len(themes)>=2,'themes not found in main.js'
def bgOf(t):
    m=re.search(r'--tsv-bg:\s*([^;]+);',t);return m.group(1).strip() if m else ''
def lum(c):
    m=re.match(r'#([0-9a-f]{6})',c,re.I)
    if not m:return 1
    n=int(m.group(1),16);return ((n>>16)&255)*.3+((n>>8)&255)*.59+(n&255)*.11
themes.sort(key=lambda t:lum(bgOf(t)))
dark,light=themes[0],themes[-1]
def sel(s):
    s=s.replace(':root',':host')
    s=re.sub(r'(?<![\w.#\-\[:"\'=])html(?![\w\-])','.tsr-html',s)
    s=re.sub(r'(?<![\w.#\-\[:"\'=])body(?![\w\-])','.tsr-body',s)
    return s.replace('.tsr-html.tsr-body','.tsr-body').replace('.tsr-html:host',':host')
def decl(s):
    s=re.sub(r'url\((["\']?)tsui://default/images/icons/([\w.-]+?)\1\)',lambda m:f'url("client/ic/{m.group(2)}")' if icon(m.group(2)) else 'none',s)
    s=re.sub(r'url\((["\']?)/[^)]*\)','none',s)
    s=re.sub(r'(\d*\.?\d+)vh\b',r'calc(var(--tsr-vh,1vh)*\1)',s)
    return re.sub(r'(\d*\.?\d+)vw\b',r'calc(var(--tsr-vw,1vw)*\1)',s)
def proc(css):
    css=re.sub(r'/\*[\s\S]*?\*/','',css);css=re.sub(r'@font-face\s*\{[^}]*\}','',css)
    out=[]
    for m in re.finditer(r'([^{}]*)([{}])',css):
        pre,br=m.group(1),m.group(2)
        if br=='{':p=pre.strip();out.append(p if p.startswith('@') else sel(p));out.append('{')
        else:out.append(decl(pre));out.append('}')
    return ''.join(out)
main=open(os.path.join(U,'main.css'),encoding='utf-8').read()
rt='\n'.join(s for i,s in enumerate(d['styles']) if i!=1)
json.dump({'main':proc(main),'dark':proc(dark),'light':proc(light),'rt':proc(rt)},open(os.path.join(OUT,'css.json'),'w'))
json.dump(d['svgs'],open(os.path.join(OUT,'icons.json'),'w'))
L={int(k):v for k,v in json.load(open(A.views,encoding='utf-8')).items()}
for f in os.listdir(OUT):
    if re.fullmatch(r'v\d+\.html',f):os.remove(os.path.join(OUT,f))
idx=[];cls=set()
for v in d['views']:
    for c in re.findall(r'class="([^"]*)"',v['html']):cls|=set(c.split())
    n=v['n']
    if n not in L:continue
    fn=f'v{n:02d}.html'
    hh=re.sub(r'url\(&quot;tsui://default/images/icons/([\w.-]+?)&quot;\)',lambda m:f'url(&quot;client/ic/{m.group(1)}&quot;)' if icon(m.group(1)) else 'none',v['html'])
    open(os.path.join(OUT,fn),'w',encoding='utf-8').write(hh)
    idx.append({'f':fn,'g':L[n][0],'l':L[n][1],'w':v['w'],'h':v['h'],'bc':v['bodyClass'],'hc':v['htmlClass']})
json.dump(idx,open(os.path.join(OUT,'index.json'),'w',encoding='utf-8'),ensure_ascii=False)
# data for checking imported themes
cls|=set(re.findall(r'\.(-?[_a-zA-Z][\w-]*)',re.sub(r'\{[^}]*\}','{}',main)))
used=set(re.findall(r'var\((--[\w-]+)',main+dark+light))
dv=set(re.findall(r'data-v-([0-9a-f]{8})',main))
json.dump({'used':sorted(used),'cls':sorted(cls),'dv':sorted(dv)},open(os.path.join(ROOT,'lint.json'),'w'))
print(f'{len(idx)} views, {len(d["svgs"])} icons written to {OUT}')
