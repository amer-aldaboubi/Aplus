/* Question records by key, and the worked steps of a question. */
import { questionsOf } from '../data/subjects';
import { loadScript } from '../data/lazy';
import { parseSolution } from '../data/solution';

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
export const loadSteps = () => loadScript('qhelp.js?v=3').then(() => window.APQH || {});
export const stepsOf = (key) => {
  const h = window.APQH && window.APQH[key]; if (!h) return null;
  const d = parseSolution(h.e);
  return { ...d, idea: cap(d.idea.replace(/\s*\(?\d+ marks?(?: in total)?(?: \([^)]*\))?\)?\.?\s*$/, '')) };
};

const LETTERS = /^(sin|cos|tan|log|ln|and|or|so|then|cm|mm|km|kg|hcf|lcm)$/i;
/** One step → short lines: { t: text, pen: true when the line is mostly maths }. */
export function linesOf(step, n) {
  const t = step.replace(new RegExp('^Step ' + n + ':\\s*', 'i'), '').replace(/^Step \d+:\s*/, '');
  const parts = t.split(/(?<=[.!?])\s+(?=[A-Z(√0-9−-])/).filter(Boolean);
  const out = [];
  parts.forEach((p) => {
    const m = /^([^:=]{3,110}):\s+(.*\d.*|.*=.*)$/.exec(p);
    if (m && !/^(so|then|and|check)$/i.test(m[1])) { out.push({ t: cap(m[1]) + '.', pen: false }); out.push({ t: cap(m[2].replace(/(?<!\.)\.$/, '')), pen: mathsy(m[2]) }); }
    else out.push({ t: cap(p), pen: mathsy(p) });
  });
  return out;
}
export const cap = (t) => (/^(?!(?:sin|cos|tan|log|ln)\b)(?:[a-z]{3,}|if|we|to|in|at|on|so|by|do|it|is|of|no|as|an|or)\b/.test(t) ? t[0].toUpperCase() + t.slice(1) : t);
function mathsy(t) {
  if (!/[=≈<>≤≥≠]|\d\s*[+−×÷]\s*\d/.test(t)) return false;
  const words = (t.match(/[A-Za-z]{3,}/g) || []).filter((w) => !LETTERS.test(w) && !/^[A-Z]{3}$/.test(w));
  return words.length <= 4 || words.length / t.length < 0.05;
}
