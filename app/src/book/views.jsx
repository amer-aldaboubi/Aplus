/* Home, part, sheets, words and "me" screens. */
import React, { useEffect, useMemo, useState } from 'react';
import { ALL_TERMS } from '../data/glossary';
import { ALL_IDEAS, BOOKS, paperById, questionsFor, whereIs } from './data';
import { Bar, Contents, Idea, Key, PaperTabs, Spread, dateItems, firstOpen, go, inDays, nextExam, plural, totals } from './parts';
import { clearAll, ideaState, mistakes, nextStep, partState, setLast, setName, setPaper, setRead, useBook } from './store';
import { APlus, Fold, Icon, Marquee, Squares, T, Tabs } from './ui';
import { getQuestion, labelOf } from './questions';

/* ---------- home ---------- */
const count = (b) => new Set(b.papers.flatMap((p) => p.parts.flatMap((t) => t.ideas.flatMap((x) => questionsFor(x.id))))).size;
function Covers({ book }) {
  const s = useBook();
  return (
    <div className="covers" role="group" aria-label="Subject">
      {BOOKS.map((b) => (
        <button key={b.id} className="cover" style={{ '--c': b.cover, '--d': b.dark }} aria-pressed={b.id === book.id} onClick={() => setPaper(b.papers[0].id)}>
          <span className="lab">{b.id === book.id ? b.name : b.short}<span className="hand">{s.name || ' '}</span></span>
          <small>{count(b).toLocaleString('en-GB')} questions</small>
        </button>
      ))}
    </div>
  );
}
function CarryOn({ paper }) {
  const s = useBook(), here = s.last && whereIs(s.last.idea) && whereIs(s.last.idea).paper.id === paper.id ? s : { ...s, last: null };
  const n = nextStep(here, paper);
  if (!n) return <a className="go" href="#/test"><span><b>You know every idea</b><small>Now do a full practice paper</small></span><Icon n="go" size={28} w={2.6} /></a>;
  const w = whereIs(n.idea.id);
  return n.fresh || !here.last
    ? <a className="go" href={`#/${paper.id}/${w.part.id}/${n.idea.id}`}><span><b>Start here</b><small><T t={n.idea.t} /></small></span><Icon n="go" size={28} w={2.6} /></a>
    : <a className="go" href={`#/q/${n.idea.id}/${n.n + 1}`}><span><b>Carry on: question {n.n + 1}</b><small><T t={n.idea.t} /></small></span><Icon n="go" size={28} w={2.6} /></a>;
}
export function Home({ paper }) {
  const dates = useMemo(dateItems, []), ex = nextExam(paper), s = useBook(), t = totals(s, [paper]);
  return (
    <Spread
      className="home"
      left={<Contents paper={paper} />}
      right={
        <div className="stick">
          <header className="brand only-phone"><APlus /><b>Maths Hub</b><a className="ib" href="#/find" aria-label="Find an idea or a maths word"><Icon n="find" /></a></header>
          <Covers book={paper.book} />
          <div className="pad stack" style={{ paddingTop: 14, paddingBottom: 14 }}>
            <h2 className="only-wide">{paper.book.papers.length > 1 ? `${paper.book.name}, ${paper.name}` : paper.book.name}</h2>
            <CarryOn paper={paper} />
            {ex && <p className="note">{ex.name} is {inDays(ex.days)}: {ex.label}. {t.known ? `You know ${t.known} of ${t.all} ideas.` : `${t.all} ideas to learn.`}</p>}
          </div>
          <Marquee label="Exam dates" items={dates.map((d) => `${d.name}: ${d.label.replace(/ \d{4}$/, '')}, ${d.days} days`)} />
          <div className="only-wide pad" style={{ paddingTop: 18 }}><More paper={paper} /></div>
        </div>
      }
    />
  );
}
const File = ({ href, icon, name, sub, out }) => <a className="file" href={href} {...(out ? { target: '_blank', rel: 'noopener' } : {})}><Icon n={icon} size={28} w={2.1} /><span><b>{name}</b><small>{sub}</small></span></a>;
const More = ({ paper }) => (
  <>
    <File href="#/test" icon="test" name="Test yourself" sub="Pick the parts and how many questions. You mark it yourself" />
    <File href="#/sheets" icon="sheet" name="Notes and worksheets to print" sub="For every part, with answers" />
    <File href="#/find" icon="book" name="Maths words" sub={`${ALL_TERMS.length} words in simple English`} />
    <File href={paper.all} out icon="sheet" name="The whole book" sub={`All ${paper.parts.length} parts of simple notes in one PDF`} />
  </>
);

/* ---------- one part ---------- */
export function PartView({ paper, part, open }) {
  const s = useBook(), [tab, setTab] = useState('learn'), st = partState(s, part);
  useEffect(() => { if (open) { setTab('learn'); setRead(open); setLast(open, null); const el = document.getElementById('i-' + open); if (el) setTimeout(() => el.scrollIntoView({ block: 'start', behavior: 'smooth' }), 330); } else window.scrollTo(0, 0); }, [open, part.id]);
  const qs = new Set(part.ideas.flatMap((x) => questionsFor(x.id))).size;
  return (
    <Spread
      hideLeft
      left={<Contents paper={paper} current={part.id} />}
      right={
        <>
          <Bar back="#/" label="Back to the contents" title={part.t} count={`${st.known} of ${part.ideas.length}`} />
          <div className="in stack" style={{ paddingTop: 14, paddingBottom: 12 }}>
            <p><Squares cells={st.cells} big /></p>
            <Tabs label="This part" value={tab} onChange={setTab} tabs={[{ id: 'learn', name: 'Learn' }, { id: 'practise', name: 'Practise' }, { id: 'print', name: 'Print' }]} />
          </div>
          {tab === 'learn' && part.ideas.map((x, i) => (
            <Fold key={x.id} id={'i-' + x.id} n={i + 1} title={<T t={x.t} />} right={<Squares cells={[ideaState(s, x.id)]} />} open={open === x.id} onToggle={() => { const h = `#/${paper.id}/${part.id}${open === x.id ? '' : '/' + x.id}`; window.history.replaceState(null, '', h); window.dispatchEvent(new HashChangeEvent('hashchange')); }}>
              <Idea x={x} paper={paper} part={part} />
            </Fold>
          ))}
          {tab === 'practise' && (
            <>
              {part.ideas.map((x, i) => { const q = questionsFor(x.id), d = q.filter((k) => s.marks[k]).length; return q.length ? (
                <a key={x.id} className="row" href={`#/q/${x.id}/${firstOpen(s, x.id)}`}><span className="no">{i + 1}</span><span className="tx"><span className="nm"><T t={x.t} /></span><span className="sub"><Squares cells={[ideaState(s, x.id)]} /><span>{d ? `${d} of ${plural(q.length, 'question')} done` : plural(q.length, 'question')}</span></span></span></a>
              ) : null; })}
              <div className="in" style={{ paddingTop: 16, paddingBottom: 24 }}><a className="btn2" href={`#/test/${paper.id}/${part.id}`}>Test me on this part</a></div>
            </>
          )}
          {tab === 'print' && (
            <div className="in" style={{ paddingBottom: 24 }}>
              <File href={part.pdf} out icon="book" name="Simple notes" sub={`${plural(part.ideas.length, 'idea')}, each with an example`} />
              <File href={part.sheet} out icon="sheet" name="Worksheet" sub="Exam questions with space to write, and the answers" />
              <File href={paper.all} out icon="book" name="The whole book" sub={`Simple notes for all ${paper.parts.length} parts`} />
              <p className="foot" style={{ paddingTop: 12 }}>{qs} exam questions belong to this part.</p>
            </div>
          )}
        </>
      }
    />
  );
}
/** "Practise" in the menu: every idea of the paper with its next question. */
export function Practise({ paper }) {
  const s = useBook();
  return (
    <Spread
      hideLeft
      left={<Contents paper={paper} />}
      right={
        <>
          <div className="in chead"><h2>Practise</h2><PaperTabs paper={paper} /></div>
          <div className="in" style={{ paddingTop: 6, paddingBottom: 10 }}><CarryOn paper={paper} /></div>
          {paper.parts.map((p) => (
            <section key={p.id}>
              <h3 className="in" style={{ paddingTop: 16, paddingBottom: 2, fontSize: 18, fontWeight: 800 }}>{p.t}</h3>
              {p.ideas.map((x) => { const q = questionsFor(x.id), d = q.filter((k) => s.marks[k]).length; return q.length ? <a key={x.id} className="row" href={`#/q/${x.id}/${firstOpen(s, x.id)}`}><span className="no"><Squares cells={[ideaState(s, x.id)]} /></span><span className="tx"><span className="nm" style={{ fontSize: 16 }}><T t={x.t} /></span><span className="sub">{d ? `${d} of ${q.length} done` : plural(q.length, 'question')}</span></span></a> : null; })}
            </section>
          ))}
        </>
      }
    />
  );
}

/* ---------- sheets ---------- */
export function Sheets({ paper }) {
  return (
    <Spread
      hideLeft
      left={<Contents paper={paper} />}
      right={
        <>
          <div className="in chead"><h2>Notes and worksheets</h2><PaperTabs paper={paper} /></div>
          <div className="in" style={{ paddingBottom: 6 }}><File href={paper.all} out icon="book" name="The whole book" sub={`Simple notes for all ${paper.parts.length} parts`} /></div>
          {paper.parts.map((p) => (
            <div key={p.id} className="row" style={{ paddingTop: 12, paddingBottom: 12 }}>
              <span className="no">{p.n}</span>
              <span className="tx"><span className="nm">{p.t}</span><span className="two" style={{ marginTop: 4 }}><a className="btn2" href={p.pdf} target="_blank" rel="noopener">Notes</a><a className="btn2" href={p.sheet} target="_blank" rel="noopener">Worksheet</a></span></span>
            </div>
          ))}
          <p className="in foot">Every worksheet uses real exam questions, with space to write and the answers at the end.</p>
        </>
      }
    />
  );
}

/* ---------- find an idea or a word ---------- */
export function Find({ paper }) {
  const [q, setQ] = useState(''), t = q.trim().toLowerCase();
  const ideas = useMemo(() => (t.length < 2 ? [] : ALL_IDEAS.filter(({ idea }) => (idea.t + ' ' + idea.what).toLowerCase().includes(t)).slice(0, 14)), [t]);
  const words = useMemo(() => (t ? ALL_TERMS.filter((w) => w.term.toLowerCase().includes(t)) : ALL_TERMS), [t]);
  return (
    <Spread
      hideLeft
      left={<Contents paper={paper} />}
      right={
        <>
          <Bar back="#/" title="Find" />
          <div className="in stack" style={{ paddingTop: 14, paddingBottom: 26 }}>
            <label className="field"><span className="sr">Find an idea or a maths word</span><input className="txt" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="An idea or a maths word" autoComplete="off" /></label>
            {ideas.length > 0 && <div><h2 style={{ marginBottom: 4 }}>Ideas</h2>{ideas.map(({ idea, part, paper: p }) => <a key={idea.id} className="file" href={`#/${p.id}/${part.id}/${idea.id}`} onClick={() => setPaper(p.id)}><span><b><T t={idea.t} /></b><small>{p.book.papers.length > 1 ? `${p.book.name}, ${p.name}` : p.name}: {part.t}</small></span></a>)}</div>}
            <h2>{t ? 'Words' : 'Maths words'}</h2>
            {words.length ? <dl className="def">{words.map((w) => <React.Fragment key={w.term}><dt>{w.term}</dt><dd>{w.en}</dd></React.Fragment>)}</dl> : <p>No word matches. Try a shorter one.</p>}
          </div>
        </>
      }
    />
  );
}

/* ---------- me ---------- */
export function Me({ paper }) {
  const s = useBook(), [sure, setSure] = useState(false), wrong = mistakes(s), done = Object.keys(s.marks).length;
  return (
    <Spread
      className="me"
      left={
        <>
          <div className="in chead"><h2>My book</h2></div>
          <div className="in stack" style={{ paddingBottom: 20 }}>
            <label className="field"><span style={{ fontWeight: 700 }}>The name on the cover</span><input className="txt hand" style={{ fontSize: 26 }} value={s.name} maxLength={18} onChange={(e) => setName(e.target.value)} placeholder="Your first name" autoComplete="given-name" /></label>
            {BOOKS.map((b) => b.papers.map((p) => { const t = totals(s, [p]); return (
              <div key={p.id} style={{ '--cover': b.cover, '--hatch': { m: '#8FB2E6', f: '#DE9AA6', s: '#86C3A2' }[b.id] }}>
                <p style={{ fontWeight: 700, marginBottom: 6 }}>{b.papers.length > 1 ? `${b.name}, ${p.name}` : b.name}: {t.known} of {t.all}</p>
                <Squares cells={p.parts.flatMap((x) => partState(s, x).cells)} />
              </div>
            ); }))}
            <Key />
          </div>
        </>
      }
      right={
        <>
          <div className="in chead"><h2>Questions to look at again</h2></div>
          <div className="in" style={{ paddingBottom: 8 }}>
            {wrong.length === 0 ? <p>{done ? 'You lost no marks. Try a harder part.' : 'When you mark a question and lose marks, it waits for you here.'}</p> : <p>{plural(wrong.length, 'question')} where you lost marks. Do them again without help.</p>}
          </div>
          {wrong.slice(0, 40).map((m) => { const q = getQuestion(m.k); return q ? <a key={m.k} className="row" href={`#/k/${m.k}`}><span className="no" style={{ color: '#C81E2B' }}>{m.g}/{m.m}</span><span className="tx"><span className="nm" style={{ fontSize: 16 }}>{labelOf(q)}</span><span className="sub">{q.tn}</span></span></a> : null; })}
          {s.tests.length > 0 && <div className="in" style={{ paddingTop: 18 }}><h2 style={{ marginBottom: 6 }}>My tests</h2>{s.tests.map((t, i) => <p key={i} style={{ padding: '6px 0' }}><b>{t.g} of {t.m}</b> marks, {t.name}, {new Date(t.t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>)}</div>}
          <div className="in foot">
            <p>This is a trial of the new look. What you do here stays on this device. Your marks in the <a href="./index.html">usual Hub</a> do not change.</p>
            {done > 0 && (sure ? <p style={{ marginTop: 10 }}><button className="btn2" onClick={() => { clearAll(); setSure(false); }}>Yes, rub out all my marks</button> <button className="lnk" onClick={() => setSure(false)}>Keep them</button></p> : <button className="lnk" onClick={() => setSure(true)}>Start a clean book</button>)}
          </div>
        </>
      }
    />
  );
}
export { paperById };
