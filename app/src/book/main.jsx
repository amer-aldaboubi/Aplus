/* The new look on a trial page: the whole Hub as an exercise book. The usual site is not touched by this page. */
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './book.css';
import { TEX_CSS } from './markup';
import { questionsFor, whereIs } from './data';
import { Frame, paperById } from './parts';
import { Find, Home, Me, PartView, Practise, Sheets } from './views';
import { QuestionView } from './Question';
import { TestMaker, TestRun } from './Test';
import { setPaper, useBook } from './store';
import { getQuestion } from './questions';
import { ideaOf } from './data';
import { WordCard } from './ui';

const st = document.createElement('style'); st.textContent = TEX_CSS; document.head.appendChild(st);
const read = () => decodeURIComponent(window.location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);

function App() {
  const [r, setR] = useState(read), s = useBook();
  useEffect(() => { const f = () => setR(read()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  let paper = paperById(s.paper) || paperById('p1'), at = 'home', view = null;
  const [a, b, c] = r;
  if (paperById(a)) {
    paper = paperById(a); const part = paper.parts.find((p) => p.id === b);
    if (part) { at = 'pen'; view = <PartView paper={paper} part={part} open={part.ideas.some((x) => x.id === c) ? c : null} />; }
  } else if (a === 'q' && whereIs(b) && questionsFor(b).length) {
    paper = whereIs(b).paper; at = 'pen'; view = <QuestionView id={b} n={Math.min(Math.max(1, +c || 1), questionsFor(b).length)} />;
  } else if (a === 'k' && getQuestion(b)) {
    const w = whereIs(ideaOf(b)); if (w) paper = w.paper; at = 'me'; view = <QuestionView qkey={b} />;
  } else if (a === 'practise') { at = 'pen'; view = <Practise paper={paper} />; }
  else if (a === 'test') { at = 'test'; if (b === 'run') view = <TestRun />; else { if (paperById(b)) paper = paperById(b); view = <TestMaker paper={paper} only={paper.parts.some((p) => p.id === c) ? c : null} />; } }
  else if (a === 'sheets') { at = 'sheet'; view = <Sheets paper={paper} />; }
  else if (a === 'find') { view = <Find paper={paper} />; }
  else if (a === 'me') { at = 'me'; view = <Me paper={paper} />; }
  useEffect(() => { if (s.paper !== paper.id) setPaper(paper.id); }, [paper.id]);
  useEffect(() => { if (!(paperById(a) && c)) window.scrollTo(0, 0); }, [r.join('/')]);
  return <Frame book={paper.book} at={at}>{view || <Home paper={paper} />}<WordCard /></Frame>;
}
createRoot(document.getElementById('root')).render(<App />);
