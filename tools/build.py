"""Builds index.html from src/: index.html + css/ + js/ + vars.json + translations.
Usage: python3 tools/build.py"""
import json,os,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=lambda *p:os.path.join(ROOT,'src',*p)
rd=lambda p:open(p,encoding='utf-8').read()
esc=lambda s:s.replace('</','<\\/')
JS=['core','data','simple','i18n','starter','state','values','rows','element','expert','areas','colors','export','import','nav','real','comfort','init']
t=rd(S('index.html'))
assert '/*JS*/' in t and '/*VARS*/' in t and '/*I18N*/' in t
t=re.sub(r'<link rel="stylesheet" href="(css/[\w-]+\.css)">\n',lambda m:'<style>\n'+rd(S(m.group(1)))+'</style>\n',t)
i18n={**json.load(open(S('i18n','en-client.json'),encoding='utf-8')),**json.load(open(S('i18n','en-studio.json'),encoding='utf-8'))}
js=''.join(rd(S('js',f'{n}.js')) for n in JS)
out=t.replace('/*JS*/',js,1).replace('/*VARS*/',esc(rd(S('vars.json'))),1).replace('/*I18N*/',esc(json.dumps(i18n,ensure_ascii=False)),1)
open(os.path.join(ROOT,'index.html'),'w',encoding='utf-8').write(out)
print('index.html built,',len(out)//1024,'KB,',len(i18n),'translations')
