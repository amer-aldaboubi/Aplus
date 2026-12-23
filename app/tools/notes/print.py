# print every HTML file of a folder to PDF with page numbers: python3 print.py <html dir> <pdf dir> [name part]
import asyncio,sys,os,glob,json
from playwright.async_api import async_playwright
H,O=sys.argv[1],sys.argv[2]; only=sys.argv[3] if len(sys.argv)>3 else ''
async def main():
    os.makedirs(O,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for f in sorted(glob.glob(H+'/*.html')):
            n=os.path.basename(f)[:-5]
            if only and only not in n: continue
            pg=await b.new_page(); await pg.goto('file://'+os.path.abspath(f)); await pg.evaluate('document.fonts.ready'); r=await pg.evaluate('window.paginate?window.paginate():0'); t=await pg.title()
            foot='<div style="width:100%;font:7.5px Arial;color:#5b6784;padding:0 13mm;display:flex;justify-content:space-between"><span>A+ Maths Hub · amer-aldaboubi.github.io/Aplus</span><span>'+t.replace('&','&amp;')+' · page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>'
            await pg.pdf(path=f'{O}/{n}.pdf',format='A4',print_background=True,prefer_css_page_size=True,display_header_footer=True,header_template='<span></span>',footer_template=foot); await pg.close(); print(n,('pages '+str(r)) if r else '',os.path.getsize(f'{O}/{n}.pdf')//1024,'KB',flush=True)
        await b.close()
asyncio.run(main())
