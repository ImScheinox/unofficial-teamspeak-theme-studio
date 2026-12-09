"""Merges captures from the capture script into one collection.
Inputs: ts-capture.json (Ctrl+Alt+D) or text files with the clipboard blocks "TSCAP3 i/n" (Ctrl+Alt+J).
Usage:
  python3 tools/merge_capture.py work/capture.json ts-capture.json            create a new collection
  python3 tools/merge_capture.py work/capture.json part1.txt part2.txt --add  append to an existing collection
New views get consecutive numbers; their icons are remapped onto the collection's icon list."""
import json,re,os,sys,argparse
ap=argparse.ArgumentParser();ap.add_argument('collection');ap.add_argument('inputs',nargs='+');ap.add_argument('--add',action='store_true')
A=ap.parse_args()
packs=[];parts={};total=None
for f in A.inputs:
    t=open(f,encoding='utf-8').read()
    m=re.match(r'TSCAP3 (\d+)/(\d+)\r?\n',t)
    if m:
        if total and int(m.group(2))!=total:sys.exit('The text files belong to different transfers.')
        total=int(m.group(2));parts[int(m.group(1))]=t[m.end():]
    else:packs.append(json.loads(t))
if total:
    miss=sorted(set(range(1,total+1))-set(parts))
    if miss:sys.exit(f'Incomplete: expected {total} parts, missing {miss}')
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
    print(f"{len(pack['views'])} views added (starting at no. {n0+1})")
os.makedirs(os.path.dirname(os.path.abspath(A.collection)),exist_ok=True)
json.dump(col,open(A.collection,'w'))
print(f"Collection: {len(col['views'])} views, {len(col['svgs'])} icons")
for v in col['views']:print(f"  {v['n']:>3}  {v.get('hash','')}")
