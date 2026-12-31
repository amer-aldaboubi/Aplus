"""Solutions for the book questions.  python3 booksol.py [--write]
content/booksol/*.txt:   @key   i: idea   a | step ~ step | answer | check   n: note
check:  =EXPR            the answer has the same value as EXPR (the question, typed again)
        0:EXPR[@lo,hi]   the answers are ALL the roots of EXPR between lo and hi
        !PY              a Python test, V('…') gives the value of written maths, V('…', x=2) puts numbers in
        -                nothing to calculate (a sketch, a reason)
Every line of a step that has only numbers is worked out again too."""
import re,sys,glob,json,math,random,subprocess,os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SUP=dict(zip('⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣʸᵃᵇᵏᵐᵖᵗ','0123456789-+nxyabkmpt')); SUB=dict(zip('₀₁₂₃₄₅₆₇₈₉ₐₓ','0123456789ax')); SUB['ₙ']='n'
FN={'sin':math.sin,'cos':math.cos,'tan':math.tan,'ln':math.log,'lg':math.log10,'log':math.log10,'sec':lambda x:1/math.cos(x),'cosec':lambda x:1/math.sin(x),'cot':lambda x:1/math.tan(x)}
INV={'sin':math.asin,'cos':math.acos,'tan':math.atan}
class Bad(Exception): pass
NOE=False      # in Maths A the letter e is an ordinary letter
def V(s,/,**v):
    s=s.replace('−','-').replace('–','-').replace('\u2009','').replace('×','*').replace('·','*').replace('÷','/').replace('½','(1/2)').replace('¼','(1/4)').strip(); s=re.sub(r'(?<=\d)[ ,](?=\d{3}(?!\d))','',s); i=0; n=len(s)
    def ws():
        nonlocal i
        while i<n and s[i]==' ': i+=1
    def pk(): ws(); return s[i] if i<n else ''
    def E():
        nonlocal i
        a=M()
        while pk() in '+-' and pk(): c=s[i]; i+=1; b=M(); a=a+b if c=='+' else a-b
        return a
    def M():
        nonlocal i
        a=I()
        while pk() in '*/' and pk():
            c=s[i]; i+=1; b=I(); a=a*b if c=='*' else a/b
        return a
    def U():
        nonlocal i
        if pk()=='-': i+=1; return -U()
        if pk()=='+': i+=1; return U()
        return None
    def I():
        nonlocal i
        sg=1
        while pk() in '+-' and pk(): sg*=-1 if s[i]=='-' else 1; i+=1
        a=W()
        while pk() and (pk().isalnum() or pk() in '(√∛π|' ): a*=W()
        return sg*a
    def sup():
        nonlocal i
        t=''
        while i<n and s[i] in SUP: t+=SUP[s[i]]; i+=1
        return t
    def W():
        nonlocal i
        a=A()
        while i<n:
            if s[i] in SUP: a=a**V(sup(),**v)
            elif s[i]=='^':
                i+=1; sg=1
                if i<n and s[i]=='-': sg=-1; i+=1
                a=a**(sg*A())
            else: break
        while i<n and s[i]=='°': i+=1; a*=math.pi/180
        while i<n and s[i]=='!': i+=1; a=math.factorial(int(round(a)))
        return a
    def A():
        nonlocal i
        c=pk()
        if c=='(' or c=='[':
            i+=1; a=E()
            if pk() not in (')',']') or not pk(): raise Bad('bracket '+s)
            i+=1; return a
        if c=='|':
            i+=1; a=E()
            if pk()!='|': raise Bad('| '+s)
            i+=1; return abs(a)
        if c in '√∛' and c:
            i+=1; b=A(); return math.sqrt(b) if c=='√' else (abs(b)**(1/3))*(1 if b>=0 else -1)
        if c=='π': i+=1; return math.pi
        m=re.match(r'\d+\.?\d*|\.\d+',s[i:])
        if m: i+=m.end(); return float(m[0]) if '.' in m[0] else int(m[0])
        m=re.match(r'(cosec|sin|cos|tan|sec|cot|log|ln|lg)',s[i:])
        if m:
            f=m[0]; i+=m.end(); base=None; t=''
            while i<n and s[i] in SUB: t+=SUB[s[i]]; i+=1
            if t: base=V(t,**v)
            p=sup(); 
            if pk() in '(' and pk(): x=A()
            else:
                sg=1
                if pk()=='-': sg=-1; i+=1
                x=W()
                while i<n and s[i]!=' ' and (s[i].isalnum() or s[i] in 'π√') and not re.match(r'(cosec|sin|cos|tan|sec|cot|log|ln|lg)',s[i:]): x*=W()
                if i<n and s[i]=='/' and i+1<n and s[i+1].isdigit() and s[i-1]!=' ': i+=1; x/=A()
                x*=sg
            if p=='-1': return INV[f](x)
            y=FN[f](x) if base is None else math.log(x)/math.log(base)
            return y**int(p) if p else y
        if c and c.isalpha():
            i+=1; k=c
            if i<n and s[i] in SUB: k+=s[i]; i+=1
            if k in v: return v[k]
            if c=='e' and not NOE: return math.e
            raise KeyError(k)
        raise Bad(f'cannot read "{s}" at {i}')
    a=E(); ws()
    if i<n: raise Bad(f'rest "{s[i:]}" of "{s}"')
    return a
def syms(t):
    k={}
    for _ in range(9):
        try: V(t,**k); return list(k)
        except KeyError as e: k[e.args[0]]=1.37
        except (ValueError,ZeroDivisionError,OverflowError,TypeError): return list(k)
    return list(k)
def tol(t,val):
    d=re.findall(r'\d+\.(\d+)',t)
    return 0.5001*10**-max(map(len,d))*(1 if not re.search(r'[√πe]',t) else 3) if d else 1e-7*max(1,abs(val))
def same(a,b):
    ks=sorted(set(syms(a))|set(syms(b))); ok=0
    for _ in range(60):
        k={x:random.uniform(.3,3.2) for x in ks}
        try: p,q=V(a,**k),V(b,**k)
        except (ValueError,ZeroDivisionError,OverflowError): continue
        if isinstance(p,complex) or isinstance(q,complex): continue
        if abs(p-q)>max(tol(a,q),1e-7*abs(q)): return False,(p,q)
        ok+=1
        if ok>6 or not ks: return True,p
    return (ok>0),'few'
def vals(ans):
    o=[]
    for t in re.split(r'\bor\b|\band\b|,|;',ans):
        t=re.sub(r'^.*=','',t).replace('°','').strip()
        if not t: continue
        if '±' in t:
            o+=[(t,V(t.replace('±','+'))),(t,V(t.replace('±','-')))]
        else: o.append((t,V(t)))
    return o
def integ(ex,a,b,area=False):
    N=20000; h=(b-a)/N; t=0
    for k in range(N):
        y=V(ex,x=a+(k+.5)*h); t+=abs(y) if area else y
    return t*h
def rel(t,x):
    p=re.split(r'\s*([<>≤≥=])\s*',t.strip()); y=[V(u,x=x) for u in p[::2]]
    return all({'<':a<b-1e-12,'>':a>b+1e-12,'≤':a<=b+1e-12,'≥':a>=b-1e-12,'=':abs(a-b)<1e-12}[o] for a,o,b in zip(y,p[1::2],y[1:]))
def roots(ex,lo,hi):
    x=(syms(ex) or ['x'])[0]; f=lambda t:V(ex,**{x:t}); N=8000; o=[]; pv=None; pt=None; g=[]
    for k in range(N+1):
        t=lo+(hi-lo)*(k+.137)/(N+.3)
        try: y=f(t)
        except (ValueError,ZeroDivisionError,OverflowError): y=None
        if isinstance(y,complex): y=None
        g.append((t,y))
    def bis(a,b,h):
        ya=h(a)
        for _ in range(90):
            m=(a+b)/2; ym=h(m)
            if ya*ym<=0: b=m
            else: a,ya=m,ym
        return (a+b)/2
    for (a,ya),(b,yb) in zip(g,g[1:]):
        if ya is None or yb is None: continue
        if ya*yb<=0:
            try: r=bis(a,b,f); f(r)
            except (ValueError,ZeroDivisionError): continue
            if abs(f(r))<1e-6*max(1,abs(ya)+abs(yb))+1e-7: o.append(r)
    for (a,ya),(m,ym),(b,yb) in zip(g,g[1:],g[2:]):      # a double root touches the axis
        if None in(ya,ym,yb) or ya*yb<=0 or ya*ym<=0: continue
        if abs(ym)<=abs(ya) and abs(ym)<=abs(yb):
            lo2,hi2=a,b
            for _ in range(120):
                p,q=lo2+(hi2-lo2)/3,hi2-(hi2-lo2)/3
                if abs(f(p))<abs(f(q)): hi2=q
                else: lo2=p
            if abs(f((lo2+hi2)/2))<1e-9: o.append((lo2+hi2)/2)
    u=[]
    for r in sorted(o):
        if not u or abs(r-u[-1])>1e-5: u.append(r)
    return u
def check(ans,c):
    if c=='-': return None
    for one in c.split(' && '):
        one=one.strip()
        if one[0]=='=':
            a=re.sub(r'^(?:[A-Za-z]{1,2}(?:\([a-z]\))?|d[a-z]/d[a-z]) = ','',ans); a=re.sub(r'\s*(cm|m|km|s|%|units?)?[²³]?$','',a) if re.search(r'\d (cm|m|km|s|%|units?)[²³]?$',a) or a.endswith('%') else a
            a=re.sub(r'(?<=\d) (kg|km/h²|km/h|m/s²|m/s|hours?|miles|newtons|euros)$','',a); ok,w=same(a,one[1:])
            if not ok: return f'{ans}  is not  {one[1:]}  {w}'
        elif one[:2]=='0:':
            ex,_,rg=one[2:].partition('@'); lo,hi=map(lambda t:V(t),rg.split(',')) if rg else (-60,60); R=roots(ex,lo,hi); A=vals(ans)
            if len(R)!=len(set(round(a[1],7) for a in A)): return f'{ans}: roots are {R}'
            for t,a in A:
                if min(abs(a-r) for r in R)>tol(t,a)+1e-6: return f'{t} is not a root {R}'
        elif one[:2] in ('D:','J:'):
            f,g=(one[2:],ans) if one[0]=='D' else (ans,one[2:]); ok=0; ks=[k for k in set(syms(f))|set(syms(g)) if k!='x']
            for j in range(40):
                x=random.uniform(.35,2.4); k={u:random.uniform(.5,2) for u in ks}; h=1e-5
                if j%3==0: x+=2.2
                try: d=(8*(V(f,x=x+h,**k)-V(f,x=x-h,**k))-(V(f,x=x+2*h,**k)-V(f,x=x-2*h,**k)))/(12*h); w=V(g,x=x,**k)
                except (ValueError,ZeroDivisionError,OverflowError): continue
                if isinstance(d,complex) or isinstance(w,complex): continue
                if abs(d-w)>1e-4*max(1,abs(w)): return f'{ans}: the derivative is not right at x = {x:.3f} ({d}, {w})'
                ok+=1
            if ok<6: return 'not enough points '+one
        elif one[:2]=='S:':
            import sympy as sp; x,y=sp.symbols('x y',real=True); E=[sp.nsimplify(V(t,x=x,y=y),rational=True) for t in one[2:].split(';')]
            R=sorted((float(q[x]),float(q[y])) for q in sp.solve(E,[x,y],dict=True)); A=sorted(tuple(V(t) for t in m) for m in re.findall(r'\(([^,()]+(?:\([^()]*\)[^,()]*)*), ([^,()]+(?:\([^()]*\)[^,()]*)*)\)',ans))
            if len(R)!=len(A) or any(abs(p-q)>1e-6 for u,w in zip(R,A) for p,q in zip(u,w)): return f'{ans}: points are {R}'
        elif one[:2]=='I:':
            q=one[2:]; T=lambda t,x:all(rel(u,x) for u in t.split(' & ')); lo,hi=-60,60
            for k in range(24001):
                x=lo+(hi-lo)*k/24000+1e-7*(k%3-1)
                w=any(T(u.replace(' and ',' & '),x) for u in ans.split(' or ')) if ans!='no values of x' else False
                if T(q,x)!=w: return f'{ans}: wrong at x = {x}'
        elif one[0]=='!':
            if not eval(one[1:],{'V':V,'math':math,'same':lambda a,b:same(a,b)[0],'near':lambda a,b,d=1e-7:abs(a-b)<=d,'roots':roots,'integ':integ,'__builtins__':__builtins__}): return 'false: '+one
        else: return 'unknown check '+one
    return True
def lines(st):
    """number lines inside a step: a = b = c"""
    n=0; bad=[]
    for seg in re.split(r'[:;]\s|,\s(?!\d{3})|\.\s|\b(?:so|then|and|because|gives|is|or|when|at|to|that|if|has|the|with|by|for|from|in)\b(?! of)|→|⇒|✓|\.$|…',st):
        if not re.search(r'[=≈]',seg) or re.search(r'[<>≤≥≠±]',seg): continue
        if '°' in seg and not re.search('sin|cos|tan|π',seg): seg=seg.replace('°','')
        pr=None
        for t in re.split(r'[=≈]',seg):
            t=t.strip()
            try: y=V(t)
            except Exception: pr=None; continue
            if pr is not None:
                n+=1
                if abs(pr[1]-y)>max(tol(t,y),tol(pr[0],y),1e-7*abs(y))*1.05: bad.append(f'{pr[0]} = {t}')
            pr=(t,y)
    return n,bad
def main():
    OUT={}; L={x['k'] for x in json.load(open('/tmp/bk/list.json'))} if os.path.exists('/tmp/bk/list.json') else None; tot=ver=none=ln=0; err=[]
    for f in sorted(glob.glob(ROOT+'/app/content/booksol/'+next((a for a in sys.argv[1:] if a[0]!='-'),'*')+'.txt')):
        k=None; un=[]
        for raw in open(f,encoding='utf8'):
            r=raw.rstrip('\n')
            if not r.strip() or r[0]=='#': continue
            if r[0]=='@':
                k=r[1:].strip(); globals()['NOE']=k[0]=='m'; 
                if k in OUT: err.append('twice '+k)
                if L is not None and k not in L: err.append('no such question '+k)
                OUT[k]={'i':'','n':'','p':[]}; continue
            if r.startswith('i: '): OUT[k]['i']=r[3:]; continue
            if r.startswith('n: '): OUT[k]['n']=r[3:]; continue
            p=[x.strip() for x in r.split(' | ')]
            if len(p)!=4: err.append(f'{k}: {r[:70]} has {len(p)} fields'); continue
            lab,st,an,c=p; st=[x.strip() for x in st.split(' ~ ')]; tot+=1
            try: w=check(an,c)
            except Exception as e: w=f'{type(e).__name__} {e}'
            if w is None: none+=1; un.append(k+lab)
            elif w is True: ver+=1
            else: err.append(f'{k} ({lab}) {w}')
            for s in st+[an]:
                a,b=lines(s); ln+=a; err+= [f'{k} ({lab}) line: {x}' for x in b]
            OUT[k]['p'].append((lab,st,an))
    print(len(OUT),'questions,',tot,'answers:',ver,'worked out again from the question,',none,'with nothing to calculate;',ln,'number lines right or listed;',len(err),'to look at')
    for e in err: print('  ',e)
    R={}
    for k,x in OUT.items():
        one=len(x['p'])==1 and x['p'][0][0]=='-'; e=['Idea: '+x['i']]
        if x['n']: e.append('NOTE: '+x['n'])
        G=[]      # Ex5:1, Ex5:2 … are the questions of one exercise: one tab, one step for each question
        for lab,st,an in x['p']:
            if ':' not in lab: G.append((lab,st,an)); continue
            g,q=lab.split(':'); t='Q'+q+': '+'. '.join(u.rstrip('.') for u in st)
            if G and G[-1][0]==g: G[-1][1].append(t); G[-1]=(g,G[-1][1],G[-1][2]+', Q'+q+': '+an)
            else: G.append((g,[t],'Q'+q+': '+an))
        x['p']=G
        for lab,st,an in x['p']: st=[re.sub(r'^\((i+)\) ',r'Part \1: ',s) for s in st]; e+=[s if one else f'({lab}) {s}' for s in st]
        fin=lambda a:a.rstrip('.'); e.append('Answer: '+fin(x['p'][0][2])+'.' if one else 'Answers: '+'; '.join(f'({l}) {fin(a)}' for l,_,a in x['p'])+'.'); R[k]={'e':e}
    json.dump(R,open('/tmp/bk/sol.json','w'),ensure_ascii=False)
    if '--write' in sys.argv and not err:
        p=ROOT+'/qhelp.js'; s=open(p,encoding='utf8').read(); a=s.index('{'); b=s.rindex('}')+1; H=json.loads(s[a:b]); H.update(R); open(p,'w',encoding='utf8').write(s[:a]+json.dumps(H,ensure_ascii=False,separators=(',',':'))+s[b:]); print('written',len(R))
if __name__=='__main__': main()
