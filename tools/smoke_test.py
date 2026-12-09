"""Schnelltest: lädt die Seite auf Deutsch und Englisch, öffnet alle Ansichten, exportiert ein Theme
und meldet JavaScript-Fehler. Gibt es work/map.json, wird zusätzlich geprüft, dass keine Original-Namen auftauchen.
Aufruf: python3 tools/smoke_test.py"""
import asyncio,os,sys,json,re,zipfile,io
sys.path.insert(0,os.path.dirname(__file__))
from _server import serve,launch_args,ROOT
from playwright.async_api import async_playwright
MAP=os.path.join(ROOT,'work','map.json')
SECRET=[k for k in json.load(open(MAP,encoding='utf-8')) if len(k)>=6 and re.search(r'[A-Za-z]{4}',k)] if os.path.exists(MAP) else []
async def main():
    url=serve();bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_args())
        for lang in ('de','en'):
            ctx=await b.new_context(viewport={'width':1900,'height':1100},accept_downloads=True)
            await ctx.add_init_script(f"localStorage.setItem('ts-theme-studio-intro','1');localStorage.setItem('ts-theme-studio-lang','{lang}')")
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(url);await pg.wait_for_timeout(2500)
            n=await pg.evaluate("__studio.R.idx.length");leaks=set()
            for i in range(n):
                await pg.evaluate(f"__studio.rShow({i})");await pg.wait_for_timeout(300)
                if SECRET:
                    txt=await pg.evaluate("__studio.R.body.innerHTML")
                    leaks|={s for s in SECRET if s in txt}
            await pg.evaluate("__studio.applyStarter(['#10151F','#7C5CFF','#ECEEF5'])")
            async with pg.expect_download() as dl:await pg.click('#toExport')
            z=zipfile.ZipFile(io.BytesIO(open(await (await dl.value).path(),'rb').read()))
            ok=any(x.endswith('package.json') for x in z.namelist()) and any(x.endswith('.css') for x in z.namelist())
            print(f'{lang}: {n} Ansichten, Export {"ok" if ok else "FEHLT"}, JS-Fehler: {len(errs)}'+(f', mögliche Original-Namen: {sorted(leaks)}' if leaks else ''))
            bad+=len(errs)+(not ok);await ctx.close()
        await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())
