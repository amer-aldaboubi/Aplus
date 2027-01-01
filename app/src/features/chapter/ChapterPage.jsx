/* One chapter on one page: 1 Learn (I do, We do, You do for every idea), 2 Practise, 3 Test, and the extras. */
import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from '../../app/router';
import { chapters, chapterName, questionsOf, orderedQuestions, isBook, getYear, SUBJECTS } from '../../data/subjects';
import { Y11_KEYS } from '../../data/years';
import { doneStore, lsJson, lsSet } from '../../data/local';
import { loadOrdering } from '../../data/lazy';
import { lineHTML } from '../../data/lines';
import { spec as answerSpec, compare as compareAnswer } from '../../data/same';
import { useOneLine } from '../../data/oneline';
import { TEX_CSS } from '../../book/markup';
import { T } from '../../book/ui';
import { questionsFor } from '../../book/data';
import { ChapterQuestions } from '../practice/Sidebar';
import { Run, Result } from '../test/TestPage';
import { DictTap } from '../glossary/DictTap';
import { ideasOf, WORD, MOVING, LAB_OF } from './map';
import { MindMap } from './MindMap';
import { ChapterCheck } from './Check';
import { CHECKS } from '../../data/checks';
import './chapter.css';

const Lab = lazy(() => import('./Lab')); // a graph the student can move

const COVER = { m: ['#1D56B0', '#DCE8F8'], f: ['#A3213A', '#F8E3E6'], s: ['#1C6B46', '#DDF0E5'] };
const TABS = [['learn', 'Learn'], ['practise', 'Practise'], ['test', 'Test'], ['map', 'Map'], ['more', 'More']];

function Pen({ t, end }) { return <p ref={useOneLine()} className={'pen' + (end ? ' end' : '')}><span dangerouslySetInnerHTML={{ __html: lineHTML(t) }} /></p>; }
const Lines = ({ m, end }) => m.split('\n').map((l, j, L) => <Pen key={j} t={l} end={end && j === L.length - 1} />);
const Fig = ({ f }) => (f ? <div className="cfig" dangerouslySetInnerHTML={{ __html: f() }} /> : null);

function Worked({ e, n, of }) {
  return (
    <div className="cq">
      <h4>{of > 1 ? `Example ${n}: ` : 'Example: '}<T t={e.t} /></h4>
      <div className="ask"><T t={e.q} as="p" /><Fig f={e.fig} /></div>
      <ol>{e.s.map(([say, m], i) => <li key={i}>{say && <T t={say} as="p" />}{m && <Lines m={m} end={!e.a && i === e.s.length - 1} />}</li>)}</ol>
      {e.a && <p className="ans">Answer: <T t={e.a} /></p>}
    </div>
  );
}

/** The hint of every step is there. The working is hidden until the student has tried it. */
function Together({ ex }) {
  const [n, setN] = useState(0);
  const all = ex.s.length;
  return (
    <div className="cq">
      <div className="ask"><T t={ex.q} as="p" /><Fig f={ex.fig} /></div>
      <ol>
        {ex.s.map(([say, m], i) => (
          <li key={i} className={i > n ? 'later' : ''}>
            {say ? <T t={say} as="p" /> : <p>Step {i + 1}</p>}
            {m && (i < n ? <Lines m={m} end={!ex.a && i === all - 1} /> : i === n ? <button type="button" className="gapb" onClick={() => setN(n + 1)}>Write this line, then tap to check</button> : <span className="gapl" aria-hidden="true" />)}
            {!m && i === n && <button type="button" className="gapb" onClick={() => setN(n + 1)}>Next step</button>}
          </li>
        ))}
      </ol>
      {n >= all && ex.a && <p className="ans">Answer: <T t={ex.a} /></p>}
      {n > 0 && <button type="button" className="again" onClick={() => setN(0)}>Hide the working and try again</button>}
    </div>
  );
}

const KEYS = [['^2', 'x²'], ['^', 'xⁿ'], ['√', '√'], ['π', 'π'], ['/', '⁄'], ['()', '( )']];
/** One question: type an answer and check it, or look at the answer. An answer that is equal but looks different is accepted. */
function Own({ n, q, a }) {
  const sp = useMemo(() => answerSpec(q, a), [q, a]);
  const [v, setV] = useState(''), [say, setSay] = useState(''), [open, setOpen] = useState(false), box = useRef(null);
  const check = (e) => { e.preventDefault(); const r = compareAnswer(sp, v); setSay(r); if (r === 'same') setOpen(true); };
  const put = (t) => { const el = box.current, i = el.selectionStart == null ? v.length : el.selectionStart, j = el.selectionEnd == null ? i : el.selectionEnd; setV(v.slice(0, i) + t + v.slice(j)); setSay(''); requestAnimationFrame(() => { el.focus(); const at = i + (t === '()' ? 1 : t.length); el.setSelectionRange(at, at); }); };
  return (
    <div className="ownq"><b>{n}</b><div><T t={q} as="p" />
      {sp && say !== 'same' && !open && (
        <form className="ansf" onSubmit={check}>
          <div className="ansr"><input ref={box} value={v} onChange={(e) => { setV(e.target.value); setSay(''); }} aria-label={'Your answer to question ' + n} placeholder="Your answer" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck="false" /><button type="submit" disabled={!v.trim()}>Check</button></div>
          {!sp.number && <div className="ansk">{KEYS.map(([t, l]) => <button key={l} type="button" aria-label={{ '^2': 'squared', '^': 'power', '√': 'square root', 'π': 'pi', '/': 'divided by', '()': 'brackets' }[t] || t} onClick={() => put(t)}>{l}</button>)}</div>}
        </form>
      )}
      <div aria-live="polite">
        {say === 'same' && <p className="ansm ok">{sp.number ? '✓ Right.' : '✓ Right. Your answer is equal to this one. Now look: is it in the form the question asks for?'}</p>}
        {say === 'no' && <p className="ansm">Not yet. Look at your working again. Is there a wrong sign, or a step you missed?</p>}
        {say === 'c' && <p className="ansm">Almost. An integral without limits needs + c.</p>}
        {say === 'unread' && <p className="ansm">I cannot read this. Write it like this: 3/4, x^2, √5, 2π</p>}
      </div>
      {open ? <Lines m={a} /> : <button type="button" className="gapb" onClick={() => setOpen(true)}>Show the answer</button>}
    </div></div>
  );
}
const Yours = ({ list }) => <div className="own">{list.map(([q, a], i) => <Own key={i} n={i + 1} q={q} a={a} />)}</div>;

const Band = ({ k, big, small, children }) => <section className={'band ' + k}><header><b>{big}</b><span>{small}</span></header><div className="in">{children}</div></section>;

function Start({ sid, tc, ideas, known, open, onCheck }) {
  const w = WORD[sid + tc], n = ideas.findIndex((x) => !known[x.id]), i = n < 0 ? 0 : n; // the first idea he has not ticked yet
  return (
    <div>
      <button type="button" className="big first" onClick={() => open(i)}><span>{n < 0 ? 'Read again from' : i ? 'Continue with' : 'Start with'} idea {i + 1}<small><T t={ideas[i].t} /></small></span><i aria-hidden="true">→</i></button>
      {onCheck && <button type="button" className="moveb" onClick={onCheck}><span><b>Check what you know first</b><small>Six short questions, marked for you. They show where to start</small></span><i aria-hidden="true">→</i></button>}
      {w && (
        <section className="word">
          <h2>Remember one word: {w[0]}</h2>
          <dl>{w[1].map(([l, t], i) => <div key={i}><dt>{l}</dt><dd><T t={t} /></dd></div>)}</dl>
        </section>
      )}
      {(MOVING[sid + tc] || []).map(([t, page]) => <a key={page} className="moveb" href={'learn/' + page}><span><b>See it move: {t}</b><small>Watch the rule, then move it yourself</small></span><i aria-hidden="true">→</i></a>)}
    </div>
  );
}

function Idea({ x, sid, tc, last, after, known, onKnow, onNext, onPick }) {
  const live = useMemo(() => new Map(questionsOf(sid).map((q) => [q.k, q])), [sid]);
  const gi = window.APQS && window.APQG ? (window.APQS[sid + tc] || []).indexOf(x.t) : -1;
  const group = gi < 0 ? [] : orderedQuestions([...live.values()].filter((q) => q.tc === tc && window.APQG[q.k] === gi && !isBook(q)), -1).map((q) => q.k);
  const mine = questionsFor(x.id).filter((k) => live.has(k)), here = mine.filter((k) => live.get(k).tc === tc), keys = group.length ? group : here.length ? here : mine;
  const done = doneStore(), next = keys.find((k) => !done[k]) || keys[0];
  return (
    <article>
      <h2 className="ih"><T t={x.t} /></h2>
      <T t={x.what} as="p" className="what" />
      {x.before && <div className="bef"><b>You need this first</b>{x.before.map(([r], i) => <T key={i} t={r} as="p" />)}</div>}
      <Band k="i" big="I do" small="Watch how it works">{x.easy.map((e, i) => <Worked key={i} e={e} n={i + 1} of={x.easy.length} />)}</Band>
      <div className="rule"><b>The rule</b>{x.rule.map((r, i) => <T key={i} t={r} as="p" />)}{x.tip && <T t={x.tip} as="p" className="tip" />}</div>
      {LAB_OF[x.id] && <Suspense fallback={<p className="what">Loading the graph…</p>}><Lab key={x.id} name={LAB_OF[x.id]} /></Suspense>}
      <Band k="we" big="We do" small="Exam example. You write each line"><Together key={x.id} ex={x.ex} /></Band>
      {x.bad && <div className="care"><b>Careful</b><p><T t="✗" /> <T t={x.bad} className="r" /></p><p><T t="✓" /> <T t={x.good} className="g" /></p></div>}
      <Band k="you" big="You do" small="Work on paper first">
        <Yours key={x.id} list={x.own} />
        {keys.length > 0 && <button type="button" className="big" onClick={() => onPick(next)}>{keys.length === 1 ? '1 exam question' : keys.length + ' exam questions'} on this idea</button>}
      </Band>
      <div className="foot">
        <button type="button" className={'know' + (known ? ' on' : '')} aria-pressed={known} onClick={onKnow}>{known ? '✓ I understand this' : 'I understand this'}</button>
        <button type="button" className="big" onClick={onNext}><span>{last ? 'Go to Practise' : 'Next idea'}{after && <small><T t={after} /></small>}</span><i aria-hidden="true">→</i></button>
      </div>
    </article>
  );
}

/** Six past-paper questions of the chapter, easier ones first. */
function pickTest(pool) {
  const by = [0, 1, 2, 3].map((d) => pool.filter((q) => q.d === d).sort(() => Math.random() - 0.5));
  const want = [2, 2, 1, 1], out = by.flatMap((l, d) => l.splice(0, want[d])), rest = by.flat();
  while (out.length < 6 && rest.length) out.push(rest.shift());
  return out.sort((a, b) => a.d - b.d || a.m - b.m);
}
function Test({ sid, tc, pool }) {
  const key = 'aplus-chtest', id = sid + tc;
  const [qs, setQs] = useState(null), [rate, setRate] = useState(null);
  const best = lsJson(key, {})[id];
  const papers = pool.filter((q) => !isBook(q));
  const start = (l) => { setQs(l); setRate(null); window.scrollTo(0, 0); };
  if (!papers.length) return <p className="what">There are no past-paper questions for this chapter yet.</p>;
  if (qs && !rate) return <Run key={qs.map((q) => q.k).join()} qs={qs} onDone={(r) => { lsSet(key, JSON.stringify({ ...lsJson(key, {}), [id]: { ok: qs.filter((q) => r[q.k] === 'ok').length, n: qs.length } })); setRate(r); window.scrollTo(0, 0); }} />;
  if (qs) return <Result qs={qs} rate={rate} onAgain={() => { setQs(null); setRate(null); }} onRetry={start} />;
  const n = Math.min(6, papers.length);
  return (
    <div>
      <h2 className="ih">Chapter test</h2>
      <p className="what">{n} past-paper questions from this chapter. The easier ones come first. Work on paper, then check the mark scheme and mark yourself honestly.</p>
      {best && <p className="what"><b>Last time: {best.ok} of {best.n} fully right.</b></p>}
      <button type="button" className="big" onClick={() => start(pickTest(papers))}>Start the test</button>
    </div>
  );
}

export default function ChapterPage({ sid, tc, tab0, idea0 }) {
  const { go } = useRouter();
  const [tab, setTab] = useState(tab0 || 'learn');
  const live = questionsOf(sid);
  const pool = useMemo(() => live.filter((q) => q.tc === tc), [sid, tc]);
  const ideas = useMemo(() => {
    // "My year": in Year 10 an idea is left out when most of its questions are Year 11 (histograms, H2, are taught in Year 10).
    const all = ideasOf(sid, tc);
    if (sid !== 'm' || getYear() !== '10') return all;
    const f = all.filter((x) => { const k = questionsFor(x.id); return !k.length || x.id === 'H2' || k.filter((y) => Y11_KEYS.has(y)).length <= k.length / 2; });
    return f.length ? f : all;
  }, [sid, tc]);
  const [at, setAt] = useState(typeof idea0 === 'number' && idea0 < ideas.length ? idea0 : -1);
  const [, bump] = useState(0);
  const [known, setKnown] = useState(() => lsJson('aplus-ideas', {}));
  const [menu, setMenu] = useState(false);
  const [busy, setBusy] = useState(false); // a chapter check is running
  useEffect(() => { loadOrdering().then(() => bump((n) => n + 1)).catch(() => {}); }, []);
  const [cover, tint] = COVER[sid] || COVER.m;
  const show = (i) => { setAt(i); setMenu(false); window.scrollTo(0, 0); };
  const turn = (t) => { setBusy(false); setTab(t); window.scrollTo(0, 0); };
  const pick = (k) => { try { history.replaceState({ r: { name: 'chapter', sid, tc, tab, idea: at } }, ''); } catch (e) { /* ignore */ } go({ name: 'practice', sid, tc: (live.find((q) => q.k === k) || { tc }).tc, key: k }); };
  const know = (id) => { const n = { ...known }; if (n[id]) delete n[id]; else n[id] = 1; setKnown(n); lsSet('aplus-ideas', JSON.stringify(n)); };
  const list = orderedQuestions(pool, -1), chs = chapters(sid), ti = chs.findIndex((c) => c.c === tc);
  const nKnown = ideas.filter((x) => known[x.id]).length;
  return (
    <main className="chp pb-tabbar" style={{ '--c': cover, '--t': tint }}>
      <style>{TEX_CSS}</style>
      <header className="ctop">
        <div className="wrap">
          <button type="button" className="crumb" onClick={() => go('home')}>← {SUBJECTS[sid].short} chapters</button>
          <h1><span>{+tc}</span>{chapterName(sid, tc)}</h1>
          <nav aria-label="Chapter steps">{TABS.filter(([id]) => id !== 'map' || ideas.length).map(([id, n], i) => <button key={id} type="button" aria-current={tab === id ? 'page' : undefined} onClick={() => turn(id)}>{i < 3 && <i>{i + 1}</i>}{n}</button>)}</nav>
        </div>
      </header>
      <div className="wrap body">
        {tab === 'learn' && ideas.length > 0 && (
          <div className="learn">
            <aside className={menu ? 'open' : ''}>
              <button type="button" className="mbtn" aria-expanded={menu} onClick={() => setMenu(!menu)}><span>{at < 0 ? 'Ideas in this chapter' : `Idea ${at + 1} of ${ideas.length}`}</span><small>{nKnown} understood</small><i aria-hidden="true">{menu ? '▲' : '▼'}</i></button>
              <ol>
                <li><button type="button" aria-current={at < 0 ? 'true' : undefined} onClick={() => show(-1)}><b>★</b><span>Start here</span></button></li>
                {ideas.map((x, i) => <li key={x.id}><button type="button" aria-current={at === i ? 'true' : undefined} onClick={() => show(i)}><b className={known[x.id] ? 'ok' : ''}>{known[x.id] ? '✓' : i + 1}</b><T t={x.t} /></button></li>)}
              </ol>
            </aside>
            <div className="sheet"><DictTap>
              {at < 0 ? <Start sid={sid} tc={tc} ideas={ideas} known={known} open={show} onCheck={CHECKS[sid + tc] ? () => turn('test') : null} />
                : <Idea key={ideas[at].id} x={ideas[at]} sid={sid} tc={tc} last={at === ideas.length - 1} after={at < ideas.length - 1 ? ideas[at + 1].t : ''} known={!!known[ideas[at].id]} onKnow={() => know(ideas[at].id)} onNext={() => (at === ideas.length - 1 ? turn('practise') : show(at + 1))} onPick={pick} />}
            </DictTap></div>
          </div>
        )}
        {tab === 'practise' && <div className="sheet"><h2 className="ih">Practise</h2><p className="what">{pool.length} questions, idea by idea. The easier ones come first.</p><ChapterQuestions plain roomy sid={sid} tc={tc} ti={ti} list={pool} level={-1} current={null} onPick={pick} ordered={list} /></div>}
        {tab === 'test' && <div className="sheet">{CHECKS[sid + tc] && <ChapterCheck key={sid + tc} id={sid + tc} ideas={ideas} onIdea={(i) => { setTab('learn'); show(i); }} onBusy={setBusy} />}{!busy && <Test sid={sid} tc={tc} pool={pool} />}</div>}
        {tab === 'map' && ideas.length > 0 && <MindMap key={sid + tc} n={+tc} name={chapterName(sid, tc)} subject={SUBJECTS[sid].short} ideas={ideas} onOpen={(i) => { setTab('learn'); show(i); }} />}
        {tab === 'more' && (
          <div className="sheet"><h2 className="ih">More for this chapter</h2>
            <div className="moreg">
              {(MOVING[sid + tc] || []).map(([t, page]) => <a key={page} href={'learn/' + page}><b>Moving lesson</b><small>{t}</small></a>)}
              <a href={'play/#' + sid + tc}><b>Game</b><small>Short missions, then past-paper questions</small></a>
              <a href={'pworksheets.html#' + sid + '/' + ti}><b>Printable worksheets</b><small>Choose the size, then print</small></a>
              {window.APNOTES && window.APNOTES[sid + tc] && <a href={'notes.html#' + sid + tc}><b>PDF notes and homework</b><small>To print or to keep</small></a>}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
