/* Question records by key, and the worked steps of a question. */
import { questionsOf } from '../data/subjects';
import { loadScript } from '../data/lazy';
import { parseSolution } from '../data/solution';
import { cap, linesOf } from '../data/lines';

export { linesOf };

const MAP = new Map();
export function getQuestion(key) {
  if (!MAP.size) ['m', 'f', 's'].forEach((s) => questionsOf(s, true).forEach((q) => MAP.set(q.k, q)));
  return MAP.get(key) || null;
}
/** "June 2023 · Paper 2H · question 7" */
export const labelOf = (q) => `${q.s} · ${q.p} · question ${q.n}`;
export const LEVEL = ['Easy', 'Medium', 'Hard', 'Grade 9'];
export const helpReady = () => window.APQH;
/** The worked steps: { idea, groups: [{ label, steps, marks }], answer, note } */
export const loadSteps = () => loadScript('qhelp.js?v=4').then(() => window.APQH || {});
export const stepsOf = (key) => {
  const h = window.APQH && window.APQH[key]; if (!h) return null;
  const d = parseSolution(h.e);
  return { ...d, idea: cap(d.idea.replace(/\s*\(?\d+ marks?(?: in total)?(?: \([^)]*\))?\)?\.?\s*$/, '')) };
};
