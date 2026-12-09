"""Erzeugt die Vorschaubilder der Galerie (client/th/ und client/th-en/).
Braucht Playwright: pip install playwright && python -m playwright install chromium
Aufruf: python3 tools/thumbs.py"""
import asyncio,io,os,sys
sys.path.insert(0,os.path.dirname(__file__))
from _server import serve,launch_args,ROOT
from playwright.async_api import async_playwright
from PIL import Image
async def run(lang,url):
    out=os.path.join(ROOT,'client','th' if lang=='de' else 'th-en');os.makedirs(out,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(**launch_args())
        ctx=await b.new_context(viewport={'width':1900,'height':1150})
        await ctx.add_init_script(f"localStorage.setItem('ts-theme-studio-intro','1');localStorage.setItem('ts-theme-studio-lang','{lang}')")
        pg=await ctx.new_page();await pg.goto(url);await pg.wait_for_timeout(2500)
        idx=await pg.evaluate("__studio.R.idx.map(v=>v.f)")
        for i,f in enumerate(idx):
            await pg.evaluate(f"__studio.rShow({i})");await pg.wait_for_timeout(600)
            im=Image.open(io.BytesIO(await pg.locator('.real-host').screenshot())).convert('RGB');im.thumbnail((480,270))
            im.save(os.path.join(out,f.replace('.html','.jpg')),quality=72,optimize=True)
        await b.close();print(lang,len(idx),'Vorschaubilder')
url=serve()
for lang in ('de','en'):asyncio.run(run(lang,url))
