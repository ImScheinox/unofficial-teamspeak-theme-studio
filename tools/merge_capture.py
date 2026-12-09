"""Fügt Aufnahmen aus dem Erfassungs-Skript zu einer Sammlung zusammen.
Eingaben: ts-capture.json (Strg+Alt+D) oder Textdateien mit den Zwischenablage-Blöcken "TSCAP3 i/n" (Strg+Alt+J).
Aufruf:
  python3 tools/merge_capture.py work/capture.json ts-capture.json            neue Sammlung anlegen
  python3 tools/merge_capture.py work/capture.json teil1.txt teil2.txt --add  an bestehende Sammlung anhängen
Neue Ansichten bekommen fortlaufende Nummern; die Icons werden auf die Icon-Liste der Sammlung umgeschlüsselt."""
import json,re,os,sys,argparse
ap=argparse.ArgumentParser();ap.add_argument('collection');ap.add_argument('inputs',nargs='+');ap.add_argument('--add',action='store_true')
A=ap.parse_args()
packs=[];parts={};total=None
for f in A.inputs:
    t=open(f,encoding='utf-8').read()
    m=re.match(r'TSCAP3 (\d+)/(\d+)\r?\n',t)
    if m:
        if total and int(m.group(2))!=total:sys.exit('Die Textdateien gehören zu verschiedenen Übertragungen.')
        total=int(m.group(2));parts[int(m.group(1))]=t[m.end():]
    else:packs.append(json.loads(t))
if total:
    miss=sorted(set(range(1,total+1))-set(parts))
    if miss:sys.exit(f'Unvollständig: {total} Teile erwartet, es fehlen {miss}')
    packs.append(json.loads(''.join(parts[i] for i in range(1,total+1))))
col=json.load(open(A.collection,encoding='utf-8')) if A.add and os.path.exists(A.collection) else {'views':[],'svgs':[],'styles':None}
index={s:i for i,s in enumerate(col['svgs'])}
for pack in packs:
    def remap(h,pack=pack):
        def sub(m):
            k=pack['svgs'][int(m.group(1))]
            if k not in index:index[k]=len(col['svgs']);col['svgs'].append(k)
            return f'data-ic="{index[k]}"'
        return re.sub(r'data-ic="(\d+)"',sub,h)
    if not col['styles']:col['styles']=pack['styles']
    n0=max([v['n'] for v in col['views']]+[0])
    for k,v in enumerate(pack['views']):
        v=dict(v);v['html']=remap(v['html']);v['n']=n0+k+1;col['views'].append(v)
    print(f"{len(pack['views'])} Ansichten übernommen (ab Nr. {n0+1})")
os.makedirs(os.path.dirname(os.path.abspath(A.collection)),exist_ok=True)
json.dump(col,open(A.collection,'w'))
print(f"Sammlung: {len(col['views'])} Ansichten, {len(col['svgs'])} Icons")
for v in col['views']:print(f"  {v['n']:>3}  {v.get('hash','')}")
