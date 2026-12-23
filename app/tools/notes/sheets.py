"""
Exam-style worksheets, one for each part of the simple notes. Real past-paper questions, squared working space, answers at the end.
python3 sheets.py <notes html dir (has index.json)> <practice.json> <all.json> <packs dir> <out dir> <font dir> <ideas html json> [name part]
"""
import json,sys,os,io,re,base64,html
from PIL import Image
import numpy as np
NH,PR,ALL,PACKS,OUT,FONTS,IH=sys.argv[1:8]; only=sys.argv[8] if len(sys.argv)>8 else ''; IDH=json.load(open(IH))
IDX=json.load(open(NH+'/index.json')); LINKS=json.load(open(PR)); D={x['k']:x for x in json.load(open(ALL))}
SUB={'p1':('Maths A · Paper 1','Pearson Edexcel International GCSE · Unit 1H (4WM1H)'),'p2':('Maths A · Paper 2','Pearson Edexcel International GCSE · Unit 2H (4WM2H)'),'f':('Further Pure Mathematics','Pearson Edexcel International GCSE · 4PM1'),'s':('Statistics 1','Pearson Edexcel International A Level · WST01')}
b64=lambda f: base64.b64encode(open(f'{FONTS}/{f}','rb').read()).decode()
face=lambda fam,w,st,f,r='': f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{st};src:url(data:font/woff2;base64,{b64(f)}) format('woff2');{'unicode-range:'+r+';' if r else ''}}}"
FCSS='\n'.join([face('STIX Two Text',w,s,f'stix-two-text/files/stix-two-text-latin-{w}-{s}.woff2') for w,s in((400,'normal'),(400,'italic'),(700,'normal'))]+[face('STIX Two Text',400,'normal','stix-two-text/files/stix-two-text-greek-400-normal.woff2','U+0370-03FF'),face('STIX Two Math',400,'normal','stix-two-math/files/stix-two-math-latin-400-normal.woff2')])
def no_rules(a,mark=None):
    """the even grey rule at the edge of the exam page is not part of the question. Grid lines, table lines and drawn lines stay:
    the rule must stand at the edge (or be the end of a second piece pasted below) and nothing may touch it on either side"""
    a=a.copy(); H,W=a.shape; g=(a>=140)&(a<=200); need=max(min(150,int(H*0.9)),int(H*0.2)); n=g.sum(axis=0); R=[]
    for x in range(W):
        if n[x]<need: continue
        e=np.flatnonzero(np.diff(np.concatenate([[0],g[:,x].astype(np.int8),[0]]))); R+=[(x,int(p),int(q)) for p,q in zip(e[::2],e[1::2]) if q-p>=need]
    def alone(x,p,q):
        L=a[p:q,max(0,x-16):max(0,x-6)]; r=a[p:q,min(W,x+7):W]
        full=p<H*0.05 or q>H*0.96   # the page rule starts at the top or ends at the bottom of the picture; grids do not
        return (L.size==0 or (L>228).all(axis=1).mean()>(0.9 if full and x>W*0.95 else 0.985)) and (r.size==0 or (r>228).all(axis=1).mean()>0.985)
    ok=[r for r in R if alone(*r) and a[r[1]:r[2],r[0]].std()<12]
    edge=[r for r in ok if r[0]>W*0.93 or r[0]<W*0.05]+[r for r in R if r not in ok and r[2]-r[1]>0.97*H and (r[0]>W*0.965 or r[0]<W*0.02)]
    more=[r for r in ok if r not in edge and r[2]>=H-14 and any(abs(z[2]-r[1])<40 for z in edge)]
    for x,p,q in edge+more:
        if mark is not None: mark.append((x,p,q))
        u,v=max(0,p-14),min(H,q+14); w=a[u:v,max(0,x-5):min(W,x+6)]; w[w<250]=255
    return a
_ocr=None
def cut_total(a):
    """take away the old '(Total for Question 12 is 3 marks)' line and the rule below it: the sheet has its own numbers"""
    global _ocr
    H,W=a.shape
    if _ocr is None:
        from rapidocr_onnxruntime import RapidOCR
        _ocr=RapidOCR()
    top=max(0,H-int(W*0.16)); strip=a[top:]; f=min(1.0,900/W); im=Image.fromarray(strip).resize((int(W*f),max(8,int(strip.shape[0]*f)))).convert('RGB')
    r,_=_ocr(np.asarray(im),use_cls=False)
    y=[min(p[1] for p in b)/f for b,t,c in (r or []) if re.search(r'Total|for Question|otal for',t) and 'mark' in t.lower() or re.search(r'Total for Q',t)]
    if not y: return a
    cut=top+int(min(y))-4
    return a[:cut] if cut>40 and (a[:cut]<170).any() else a
def no_spare(a):
    """the second, empty grid ("Only use this grid if you need to redraw your graph") is not needed on a worksheet"""
    if not has_grid(Image.fromarray(a)): return a
    H,W=a.shape; f=min(1.0,900/W); r,_=_ocr(np.asarray(Image.fromarray(a).resize((int(W*f),int(H*f))).convert('RGB')),use_cls=False)
    y=[min(p[1] for p in b)/f for b,t,c in (r or []) if re.search(r'only\s*use\s*th|need\s*to\s*re-?\s*draw',t,re.I)]
    return a[:int(min(y))-4] if y and H-min(y)>0.12*W and min(y)>0.3*H else a
def picture(k):
    """the cleaned question picture and its first width; cleaned pictures are kept in a cache folder"""
    C=os.path.join(OUT,'..','cache'); os.makedirs(C,exist_ok=True); b,o,lq=D[k]['row'][:3]; f=f'{C}/{k}_{b}_{o}.png'
    if os.path.exists(f): im=Image.open(f); im.load(); return im,int(im.info['W'])
    from PIL.PngImagePlugin import PngInfo
    im,W=clean(k); i=PngInfo(); i.add_text('W',str(W)); im.save(f,pnginfo=i); return im,W
def ink_rows(a):
    """rows with something printed. A single dark dot is dust, but a dot that belongs to a thin upright line (an axis, a height) is ink"""
    d=a<190; H,W=d.shape; w=d.copy()
    for s in (1,2): w[:,s:]|=d[:,:-s]; w[:,:-s]|=d[:,s:]
    c=np.vstack([np.zeros((1,W),np.int32),np.cumsum(w,axis=0,dtype=np.int32)]); lo=np.clip(np.arange(H)-7,0,H); hi=np.clip(np.arange(H)+8,0,H)
    line=d&((c[hi]-c[lo])>=11)
    return ((a<170).sum(axis=1)>1)|line.any(axis=1)
def clean(k):
    b,o,lq=D[k]['row'][:3]
    with open(f'{PACKS}/b{b}.bin','rb') as f: f.seek(o); im=Image.open(io.BytesIO(f.read(lq))).convert('L')
    a=np.asarray(im); W=a.shape[1]
    a=no_rules(a).copy()
    for x in [*range(int(W*0.985),W),*range(0,int(W*0.008))]:      # pale dots that are left of the page rule at the very edge
        near=a[:,max(0,x-14):max(1,x-6)] if x>W/2 else a[:,x+6:x+14]
        if (a[:,x]<249).mean()>0.12 and a[:,x].min()>140 and (near>248).mean()>0.985: a[:,x]=255
    a=no_spare(cut_total(a))
    ink=ink_rows(a); keep=[]; gap=0; lim=max(14,int(W*0.021)); seen=False
    for y,v in enumerate(ink):
        if v: gap=0; seen=True
        else: gap+=1
        if seen and gap<=lim: keep.append(y)
    while keep and not ink[keep[-1]]: keep.pop()
    a=a[keep]; pad=np.full((6,W),255,np.uint8); im=Image.fromarray(np.vstack([pad,a,pad]))
    T=1250 if W>=1250 else W
    if im.width!=T: im=im.resize((T,int(im.height*T/im.width)),Image.LANCZOS)
    # one natural scale for every picture: a full page is 1448 px wide
    return im,W
def has_grid(im):
    """a graph grid is printed in the question, so the drawing is done there: at least 8 long unbroken upright lines (text and small tables do not count)"""
    a=np.asarray(im)<222; H,W=a.shape; need=max(110,int(W*0.13)); n=0; last=-9
    for x in np.flatnonzero(a.sum(axis=0)>=need):
        e=np.flatnonzero(np.diff(np.concatenate([[0],a[:,x].astype(np.int8),[0]])))
        if (e[1::2]-e[::2]).max()>=need:
            if x-last>3: n+=1
            last=x
    return n>=8
def jpg(im):
    b=io.BytesIO(); im.save(b,'JPEG',quality=60,optimize=True); return base64.b64encode(b.getvalue()).decode()
def pieces(im,wd,tall=232):
    """(width in mm, pictures): one picture, a little smaller if that is enough, or cut at white gaps so that each part fits a page"""
    hm=wd*im.height/im.width
    if hm<=tall: return wd,[im]
    if hm<=tall*1.3: return wd*tall/hm,[im]
    a=np.asarray(im); blank=(a<200).sum(axis=1)==0; mx=int(tall*im.width/wd); out=[]; y=0
    while im.height-y>mx:
        lo=y+int(mx*0.45); best=None; r=lo
        while r<y+mx:
            if blank[r]:
                e=r
                while e<min(im.height,y+mx) and blank[e]: e+=1
                if best is None or (e-r)*(0.6+0.8*(r-lo)/(mx*0.55))>best[0]: best=((e-r)*(0.6+0.8*(r-lo)/(mx*0.55)),(r+e)//2)
                r=e
            r+=1
        c=best[1] if best else y+mx
        out.append(im.crop((0,y,im.width,c))); y=c
    out.append(im.crop((0,y,im.width,im.height))); return wd,out
UP=dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁽⁾ⁿˣʸᵃᵇᵏᵐᵖᵗᐟ','0123456789+−()nxyabkmpt/')); DN=dict(zip('₀₁₂₃₄₅₆₇₈₉ₙₓₐ₊₋₍₎ₖₘₚ','0123456789nxa+−()kmp'))
def pretty(t):
    t=html.escape(t,quote=False)
    t=re.sub('['+''.join(UP)+']+',lambda m:'<sup>'+''.join(UP[c] for c in m.group(0))+'</sup>',t); t=re.sub('['+''.join(DN)+']+',lambda m:'<sub>'+''.join(DN[c] for c in m.group(0))+'</sub>',t)
    t=re.sub(r'\^\(((?:[^()]|\([^()]*\))*)\)',r'<sup>\1</sup>',t); t=re.sub(r'\^(−?\d+(?:\.\d+)?|[a-z])',r'<sup>\1</sup>',t)
    return re.sub(r'(?<![\w<&/])([b-hj-zB-HJ-Z])(?![\w>;’])',r'<i>\1</i>',t)
FIX={'m20-June2023-Paper2F-6':'(a) octagon; &nbsp;(b) 7.5 cm on this sheet (8.6 cm in the exam paper); &nbsp;(c) <i>B</i> and <i>D</i>.'}   # the line is printed at another size here
def answer(k):
    if k in FIX: return FIX[k]
    if k in IDH.get('ans',{}): return IDH['ans'][k]
    a=[l for l in D[k]['h'] if re.match(r'Answers?:',l,re.I)]
    return pretty(re.sub(r'^Answers?:\s*','',a[0])) if a else 'Proof: see the steps on the Hub.'
def name(k):
    x=D[k]; p=x['p'].replace('Paper ','Paper '); return f"{x['s']} · {p} · Q{x['n']}" if x['s']!='Practice' else 'Practice question'
def choose(part):
    out=[]; used=set(); big=part['book'] in('f','s')
    for i in part['ideas']:
        L=[k for k in LINKS.get(i,[]) if k not in used and D[k]['m']<=(12 if big else 6)] or [k for k in LINKS.get(i,[]) if k not in used]
        if not L: continue
        a=L[0]; pick=[a]; used.add(a)
        if len(L)>2:
            j=min(len(L)-1,max(1,round((len(L)-1)*0.62))); b=L[j]
            if b not in used: pick.append(b); used.add(b)
        out+=pick
    return out
CSS=FCSS+IDH['css']+'''
@page{size:A4;margin:13mm 14mm 16mm}*{box-sizing:border-box}html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font:400 12pt/1.4 'STIX Two Text','STIX Two Math','Times New Roman',serif;color:#000}p,h1,h2{margin:0}
.top{display:flex;justify-content:space-between;font-size:10pt;border-bottom:.6pt solid #000;padding-bottom:1.2mm;margin-bottom:2.4mm}h1{font-size:20pt;line-height:1.15}.sub{font-size:11.5pt}
.who{display:grid;grid-template-columns:2fr 1fr 1fr;border:1pt solid #000;margin-top:3mm}.who div{padding:2.2mm 2.6mm;height:10mm;font-size:10.5pt}.who div+div{border-left:1pt solid #000}
.rub{margin-top:3mm;font-size:11.5pt}.rub b{display:block}.dbl{border-top:.6pt solid #000;border-bottom:2pt solid #000;height:1.5mm;margin:3mm 0 5mm}
.qn{break-inside:avoid;display:grid;grid-template-columns:9mm 1fr;column-gap:3mm;margin-bottom:6mm}.n{width:8mm;height:8mm;border:1.1pt solid #000;display:grid;place-items:center;font-weight:700;font-size:12.5pt}
.qn>div:last-child{min-width:0}.pic{break-inside:avoid}.pic img{display:block}.src{font-size:8.6pt;color:#555;margin-top:.8mm}
.sq{margin-top:2mm;border:.7pt solid #9a9a9a;break-inside:avoid;overflow:hidden}.sq svg{display:block}
.tot{text-align:right;font-weight:700;font-size:11pt;margin-top:1.4mm;break-before:avoid}
.end{text-align:center;font-weight:700;margin:6mm 0 0;font-size:12.5pt}
.key{}.key h2{font-size:16pt;border-bottom:2pt solid #000;padding-bottom:1.5mm;margin-bottom:2mm}.key table{width:100%;border-collapse:collapse}.key td{border-bottom:.5pt solid #aaa;padding:1.5mm 1mm;vertical-align:top;font-size:11.4pt}.key td:first-child{width:9mm;font-weight:700}.key td:last-child{width:50mm;font-size:8.8pt;color:#555;text-align:right;white-space:nowrap}
sup,sub{font-size:.7em;line-height:0}
.rem{border:1pt solid #000;padding:2.4mm 3.4mm;margin-bottom:4mm}.rem h2,.we h2{font-size:12.5pt;margin-bottom:1mm}.rem table{width:100%;border-collapse:collapse;table-layout:fixed}.rem td{vertical-align:top;padding:1.2mm 3mm 1.4mm 0;border-top:.4pt solid #bbb;font-size:11pt;line-height:1.32}.rem tr:first-child td{border-top:0;padding-top:.4mm}.rem td+td{border-left:.4pt solid #bbb;padding:1.2mm 0 1.4mm 3mm}.rem td>b{display:block}.rem td>div{display:list-item;list-style:disc outside;margin-left:3.8mm}.rem td>div::marker{font-size:.8em}
.wes{display:grid;grid-template-columns:1fr 1fr;column-gap:7mm;align-items:start}.wes .we .st,.wes .we .a{margin-left:0}.wes .we .st{grid-template-columns:minmax(0,46%) minmax(0,1fr)}.we{margin-bottom:4mm;break-inside:avoid}.we .q{font-weight:500}.fg{display:block;margin-top:1mm}.fg svg{display:block;max-width:100%;max-height:42mm;height:auto}.we .st{display:grid;grid-template-columns:minmax(0,40%) minmax(0,1fr);margin:1mm 0 0 4mm}.we .st>div{padding:.6mm 0;font-size:11.4pt;border-top:.4pt solid #ccc}.we .st .w{padding-right:4mm;color:#333}.we .a{margin:1mm 0 0 4mm;font-weight:700}
body{width:182mm;--ff:#eee;--fa:#000;--fi:#000}.pg{break-after:page;height:266mm;overflow:hidden}.pg:last-child{break-after:auto;height:auto;overflow:visible}
.key a{color:#555;text-decoration:none}'''
os.makedirs(OUT,exist_ok=True); info=[]
for part in IDX:
    n=part['file']+'_Worksheet'
    if only and only not in n: continue
    Q=choose(part); T=sum(D[k]['m'] for k in Q); book,spec=SUB[part['book']]; body=[]; big=part['book'] in('f','s')
    for i,k in enumerate(Q):
        im,W=picture(k); m=D[k]['m']; wd=min(170,W*(0.2048 if W<900 else 0.164 if W<=1250 else 0.1174)); wd,P=pieces(im,wd)
        sp=min(90 if big else 60,(8 if big else 9)*m+5); sp=max(25,round(sp/5)*5); hmm=wd*P[-1].height/P[-1].width; only_grid=has_grid(im) and hmm+sp>222
        num=f'<div><div class="n">{i+1}</div></div>'
        for z,q in enumerate(P[:-1]): body.append(f'<div class="qn part">{num if z==0 else "<div></div>"}<div><div class="pic"><img src="data:image/jpeg;base64,{jpg(q)}" style="width:{wd:.0f}mm"></div></div></div>')
        body.append(f'<div class="qn">{num if len(P)==1 else "<div></div>"}<div><div class="pic"><img src="data:image/jpeg;base64,{jpg(P[-1])}" style="width:{wd:.0f}mm"><p class="src">{html.escape(name(k))}</p></div>{"" if only_grid else f'<div class="sq" style="height:{sp}mm"></div>'}<p class="tot">(Total for Question {i+1} is {m} mark{"s" if m!=1 else ""})</p></div></div>')
    key=''.join(f'<tr><td>{i+1}</td><td>{answer(k)}</td><td><a href="https://amer-aldaboubi.github.io/Aplus/#c={k}">{html.escape(name(k))}</a></td></tr>' for i,k in enumerate(Q))
    ids=[part['book']+':'+i for i in part['ideas']]; N=len(ids); two=sorted({min(N-1,N//4),min(N-1,(3*N)//4)})
    cell=lambda i,w='': f"<td{w}><b>{IDH['ideas'][i]['t']}</b>{''.join(f'<div>{l}</div>' for l in IDH['ideas'][i]['rule'])}</td>"
    rem=''.join(f"<tr>{cell(ids[z])}{cell(ids[z+1])}</tr>" if z+1<N else f"<tr>{cell(ids[z],' colspan=2')}</tr>" for z in range(0,N,2))
    ex=[IDH['ideas'][ids[i]]['easy' if j==0 and len(two)>1 else 'exam'] for j,i in enumerate(two)]     # first a small example, then one like the exam
    we=''.join(f'''<div class="we"><h2>Worked example {j+1}{' (easy)' if j==0 and len(two)>1 else ' (exam level)'}</h2><p class="q">{e['q']}</p><div class="st">{''.join(f'<div class="w">{w}</div><div class="m">{m}</div>' for w,m in e['s'])}</div><p class="a">Answer: {e['a']}</p></div>''' for j,e in enumerate(ex))
    page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{book} · {part['n']}. {part['t']} · worksheet</title><style>{CSS}</style></head><body>
<div id="top"><div class="top"><span>Al Manhal International Community Schools</span><span>{spec}</span></div><h1>{html.escape(part['t'])}</h1><p class="sub">{book} · part {part['n']} · worksheet</p>
<div class="who"><div>Name</div><div>Class</div><div>Date</div></div>
<div class="rub"><b>Answer ALL questions. Write your answers in the spaces provided.</b>You must write down all the stages in your working. Total marks: {T}. Time: about {max(15,round(T*(1.2)/5)*5)} minutes.</div><div class="dbl"></div></div>
<div class="rem"><h2>Remember</h2><table>{rem}</table></div>{we}
{''.join(body)}<p class="end">END OF QUESTIONS</p>
<div class="key"><h2>Answers</h2><table>{key}</table><p style="font-size:10pt;margin-top:3mm">For the full steps and the official mark scheme, open the question on the A+ Maths Hub: amer-aldaboubi.github.io/Aplus</p></div>
<script>const BIG={1 if big else 0};
window.paginate=async()=>{{
  await document.fonts.ready; await Promise.all([...document.images].map((i)=>i.decode().catch(()=>0)));
  const mm=96/25.4,H=264*mm,full=(e)=>{{const c=getComputedStyle(e);return e.getBoundingClientRect().height+parseFloat(c.marginTop)+parseFloat(c.marginBottom);}};
  const els=[...document.body.children].filter((e)=>e.tagName!=='SCRIPT'),pages=[];let cur=null,used=0;
  const start=()=>{{cur=document.createElement('div');cur.className='pg';pages.push(cur);used=0;}};
  const we=els.filter((e)=>e.classList.contains('we'));   // two worked examples stand side by side when the second one does not fit on the first page
  if(we.length===2){{const at=els.indexOf(we[0]),base=els.slice(0,at).reduce((x,e)=>x+full(e),0),room=H-base;
    if(room>0&&full(we[0])<=room&&full(we[0])+full(we[1])>room){{const r=document.createElement('div');r.className='wes';we[0].before(r);r.append(...we);if(full(r)<=room)els.splice(at,2,r);else{{r.before(...we);r.remove();}}}}}}
  const sizes=els.map(full);start();
  els.forEach((e,i)=>{{
    let h=sizes[i];const q=e.classList.contains('qn'),sq=e.querySelector('.sq');
    if(q&&sq&&h>H){{const over=Math.ceil((h-H)/mm/5)*5,was=parseFloat(sq.style.height);if(was-over>=25){{sq.style.height=was-over+'mm';h-=over*mm;}}else{{e.dataset.split=1;}}}}
    if(e.classList.contains('rem')&&used+h>H){{            // a long "Remember" box goes on over the page
      const box=()=>{{const b=e.cloneNode(false);b.innerHTML='<h2>Remember</h2><table><tbody></tbody></table>';return b;}},rows=[...e.querySelectorAll('tr')];document.body.append(e);const rh=rows.map((r)=>r.getBoundingClientRect().height),pad=h-rh.reduce((x,y)=>x+y,0);let b=box(),u=pad,first=true;
      rows.forEach((r,z)=>{{if(used+u+rh[z]>H-2){{cur.append(b);start();b=box();b.querySelector('h2').textContent='Remember (continued)';u=pad;}}b.querySelector('tbody').append(r);u+=rh[z];}});
      cur.append(b);used+=u;e.remove();cur.dataset.used=used;return;}}
    if(e.dataset.split&&sq){{ if(used>0)start(); const tail=document.createElement('div');tail.className='qn';tail.innerHTML='<div></div><div></div>';tail.lastChild.append(sq,e.querySelector('.tot'));cur.append(e);start();cur.append(tail);used=parseFloat(sq.style.height)*mm+12*mm;return; }}
    if(e.classList.contains('end')&&used+h>H+2){{const z=[...cur.querySelectorAll('.sq')].pop(),less=Math.ceil((used+h-H)/mm/5)*5;if(z&&parseFloat(z.style.height)-less>=25){{z.style.height=parseFloat(z.style.height)-less+'mm';used-=less*mm;}}}} // the last line stays with the last question
    if(q&&sq&&!e.dataset.split&&used>0&&used<0.5*H&&used+h>H+2){{const less=Math.ceil((used+h-H)/mm/5)*5,was=parseFloat(sq.style.height);if(was-less>=Math.max(40,0.55*was)){{sq.style.height=was-less+'mm';h-=less*mm;}}}} // a little less working space is better than a page that is nearly empty
    if((e.classList.contains('key')||(q&&!pages.some((p)=>p.querySelector('.qn')))&&pages.length===1)||used+h>H+2){{if(used>0)start();}}
    cur.append(e);used+=h;cur.dataset.used=used;
  }});
  document.body.prepend(...pages);
  for(const p of pages){{
    const s=[...p.querySelectorAll('.sq')];if(!s.length)continue;
    const inner=[...p.children].reduce((a,e)=>a+full(e),0);let left=Math.floor((H-inner)/mm/5)*5;const cap=BIG?90:45,add=s.map(()=>0);
    for(let g=true;left>=5&&g;){{g=false;for(let i=0;i<s.length&&left>=5;i++)if(add[i]<cap){{add[i]+=5;left-=5;g=true;}}}}
    s.forEach((x,i)=>{{x.style.height=parseFloat(x.style.height)+add[i]+'mm';}});
  }}
  for(const x of document.querySelectorAll('.sq')){{const w=170,h=parseFloat(x.style.height);let d='';for(let i=5;i<w;i+=5)d+='M'+i+' 0V'+h;for(let i=5;i<h;i+=5)d+='M0 '+i+'H'+w;x.innerHTML='<svg width="'+w+'mm" height="'+h+'mm" viewBox="0 0 '+w+' '+h+'"><path d="'+d+'" stroke="#c9c9c9" stroke-width=".11" fill="none"/></svg>';}}
  return pages.map((p)=>Math.round([...p.children].reduce((a,e)=>a+full(e),0)/mm));
}};</script></body></html>'''
    open(f'{OUT}/{n}.html','w').write(page); info.append(dict(file=n,book=part['book'],n=part['n'],q=len(Q),marks=T,keys=Q)); print(n,len(Q),'questions',T,'marks',len(page)//1024,'KB',flush=True)
json.dump(info,open(OUT+'/sheets.json','w'))
