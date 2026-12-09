"""Baut index.html aus src/: template.html + real.js + vars.json + Übersetzungen.
Aufruf: python3 tools/build.py"""
import json,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=lambda *p:os.path.join(ROOT,'src',*p)
rd=lambda p:open(p,encoding='utf-8').read()
esc=lambda s:s.replace('</','<\\/')
t=rd(S('template.html'))
assert '/*REAL_JS*/' in t and '/*VARS*/' in t and '/*I18N*/' in t
i18n={**json.load(open(S('i18n','en-client.json'),encoding='utf-8')),**json.load(open(S('i18n','en-studio.json'),encoding='utf-8'))}
out=t.replace('/*REAL_JS*/',rd(S('real.js')),1).replace('/*VARS*/',esc(rd(S('vars.json'))),1).replace('/*I18N*/',esc(json.dumps(i18n,ensure_ascii=False)),1)
open(os.path.join(ROOT,'index.html'),'w',encoding='utf-8').write(out)
print('index.html gebaut,',len(out)//1024,'KB,',len(i18n),'Übersetzungen')
