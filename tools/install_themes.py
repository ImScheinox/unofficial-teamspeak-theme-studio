"""Exports templates from the local studio and installs them into the TeamSpeak client.
Each theme folder is replaced, so it always matches the current state of the repo.
Usage: python3 tools/install_themes.py [--only league splatoon] [--target <extensions folder>] [--list]"""
import argparse,asyncio,io,os,shutil,sys,zipfile
sys.path.insert(0,os.path.dirname(__file__))
from _server import serve,launch_args
from playwright.async_api import async_playwright
def default_target():
    if sys.platform.startswith('win'):
        base=os.environ.get('APPDATA',os.path.expanduser('~\\AppData\\Roaming'))
        return os.path.join(base,'TeamSpeak','Default','extensions')
    if sys.platform=='darwin':
        return os.path.expanduser('~/Library/Application Support/TeamSpeak/Default/extensions')
    base=os.environ.get('XDG_CONFIG_HOME',os.path.expanduser('~/.config'))
    return os.path.join(base,'TeamSpeak','Default','extensions')
def install(data,target):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        names=[n for n in dict.fromkeys(z.namelist()) if not n.endswith('/')]
        top=names[0].split('/',1)[0]
        if top in ('','.','..'):sys.exit(f'unexpected folder in export: {top!r}')
        dest=os.path.join(target,top)
        if os.path.isdir(dest):shutil.rmtree(dest)
        for n in names:
            path=os.path.join(target,n)
            if not os.path.abspath(path).startswith(os.path.abspath(dest)+os.sep):sys.exit(f'unexpected path in export: {n}')
            os.makedirs(os.path.dirname(path),exist_ok=True)
            with open(path,'wb') as f:f.write(z.read(n))
    return top
async def main():
    ap=argparse.ArgumentParser(description='Export templates from the local studio and install them into TeamSpeak.')
    ap.add_argument('--only',nargs='*',metavar='ID',help='template ids, e.g. league-gold minecraft-grass')
    ap.add_argument('--target',help='TeamSpeak extensions folder (default: detected for this system)')
    ap.add_argument('--list',action='store_true',help='only list the template ids')
    a=ap.parse_args()
    target=a.target or default_target()
    if not a.list and not os.path.isdir(target):
        sys.exit(f'Extensions folder not found: {target}\nStart TeamSpeak once, or pass the folder with --target.')
    url=serve()
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_args())
        ctx=await b.new_context(viewport={'width':1600,'height':1000},accept_downloads=True)
        await ctx.add_init_script("localStorage.setItem('ts-theme-studio-intro','1');localStorage.setItem('ts-theme-studio-level','starter')")
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(url);await pg.wait_for_selector('[data-tpl]',state='attached')
        ids=await pg.eval_on_selector_all('[data-tpl]','els=>els.map(e=>e.dataset.tpl)')
        if a.list:
            print('\n'.join(ids));await b.close();return
        if a.only:
            alias=await pg.eval_on_selector_all('[data-alias]','els=>Object.fromEntries(els.flatMap(e=>e.dataset.alias.split(" ").map(k=>[k,e.dataset.tpl])))')
            want=[alias.get(i,i) for i in a.only]
            unknown=[i for i,w in zip(a.only,want) if w not in ids]
            if unknown:sys.exit(f'unknown template id: {", ".join(unknown)}\navailable: {", ".join(ids)}')
            ids=[i for i in ids if i in want]
        for t in ids:
            await pg.evaluate('id=>document.querySelector(`[data-tpl="${id}"]`).click()',t);await pg.wait_for_timeout(1200)
            async with pg.expect_download() as dl:await pg.click('#toExport')
            with open(await (await dl.value).path(),'rb') as f:print('installed:',install(f.read(),target))
        await b.close()
    if errs:print('JS errors:',*errs,sep='\n  ');sys.exit(1)
    print(f'{len(ids)} theme(s) installed to {target}. Restart TeamSpeak completely to load them.')
asyncio.run(main())
