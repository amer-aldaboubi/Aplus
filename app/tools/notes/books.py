"""One complete book per paper: a cover with the contents, then every part.  python3 books.py <notes html dir> <pdf dir> <font dir>"""
import json,sys,os,subprocess,asyncio,base64,html,re
from playwright.async_api import async_playwright
NH,PDF,FONTS=sys.argv[1:4]; IDX=json.load(open(NH+'/index.json'))
b64=lambda f: base64.b64encode(open(f'{FONTS}/{f}','rb').read()).decode()
face=lambda fam,w,f: f"@font-face{{font-family:'{fam}';font-weight:{w};src:url(data:font/woff2;base64,{b64(f)}) format('woff2')}}"
F='\n'.join([face('Lexend',w,f'lexend/files/lexend-latin-{w}-normal.woff2') for w in(400,500,700,800)]+[face('Caveat',700,'caveat/files/caveat-latin-700-normal.woff2')])
B={'p1':('Maths A','Paper 1','Unit 1H (4WM1H)','Friday 14 May 2027 · 2 hours · 100 marks','#1D56B0','#143F85','MathsA_Paper1'),'p2':('Maths A','Paper 2','Unit 2H (4WM2H)','Thursday 27 May 2027 · 2 hours · 100 marks','#1D56B0','#143F85','MathsA_Paper2'),
   'f':('Further Pure','Papers 1 and 2','4PM1','19 May and 9 June 2027 · 2 hours · 100 marks each','#A3213A','#7A162A','FurtherPure'),'s':('Statistics 1','One paper','WST01','Friday 7 May 2027 · 1 hour 30 minutes · 75 marks','#1C6B46','#124C31','Statistics1')}
pages=lambda f:int(re.search(r'Pages:\s+(\d+)',subprocess.run(['pdfinfo',f],capture_output=True,text=True).stdout)[1])
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for k,(sub,paper,code,when,c,d,name) in B.items():
            L=[x for x in IDX if x['book']==k]; at=2; rows=''; ideas=0
            for x in L:
                n=pages(f"{PDF}/{x['file']}.pdf"); rows+=f"<tr><td><b>{x['n']}</b></td><td>{html.escape(x['t'])}</td><td>{len(x['ideas'])} ideas</td><td>page {at}</td></tr>"; at+=n; ideas+=len(x['ideas'])
            doc=f'''<!doctype html><meta charset="utf-8"><style>{F}@page{{size:A4;margin:0}}*{{box-sizing:border-box}}html{{print-color-adjust:exact;-webkit-print-color-adjust:exact}}body{{margin:0;width:210mm;height:296mm;font:400 11pt/1.5 Lexend;color:#16235A;padding:20mm 20mm 0 26mm;border-left:10mm solid {c};background:#fff}}
h1{{font-size:38pt;line-height:1.05;font-weight:800;color:{d};margin:0}}h2{{font-size:19pt;margin:2mm 0 0;font-weight:700}}.ap{{width:24mm;height:24mm;border:2pt solid #C81E2B;border-radius:52% 48% 55% 45%/50% 55% 45% 50%;display:grid;place-items:center;font:700 34pt/1 Caveat;color:#C81E2B;transform:rotate(-7deg);float:right}}
.m{{color:#4C5985;margin:2mm 0 8mm}}table{{width:100%;border-collapse:collapse}}td{{padding:2.5mm 0;border-bottom:.6pt solid #C9D6EA;font-size:11.4pt}}td:first-child{{width:12mm}}td b{{display:inline-grid;place-items:center;width:7.6mm;height:7.6mm;border-radius:2mm;background:{c};color:#fff;font-size:10.5pt}}td:nth-child(3){{width:24mm;color:#4C5985;font-size:9.6pt}}td:last-child{{width:20mm;text-align:right;color:#4C5985;font-size:9.6pt}}
.how{{margin-top:8mm;padding-left:4mm;border-left:2.4pt solid #C81E2B;font-size:10.6pt}}</style><div class="ap">A+</div><h1>{sub}</h1><h2>{paper} · simple notes</h2><p class="m">Pearson Edexcel · {code}<br>{when}<br>{len(L)} parts, {ideas} ideas</p><table>{rows}</table>
<p class="how">Read one idea. Cover the example and do it yourself. Then try “Your turn”. The answers are at the end of each part.</p>'''
            pg=await b.new_page(); await pg.set_content(doc); await pg.evaluate('document.fonts.ready'); cov=f'{PDF}/_cover_{k}.pdf'; await pg.pdf(path=cov,format='A4',print_background=True,prefer_css_page_size=True); await pg.close()
            out=f'{PDF}/{name}_All_simple_notes.pdf'; subprocess.run(['pdfunite',cov]+[f"{PDF}/{x['file']}.pdf" for x in L]+[out],check=True); os.remove(cov); print(out,pages(out),'pages',os.path.getsize(out)//1024,'KB',flush=True)
        await b.close()
asyncio.run(main())
