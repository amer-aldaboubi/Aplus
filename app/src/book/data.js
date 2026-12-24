/* The three exercise books: papers → parts → ideas, with the questions, notes and worksheets that belong to them. */
import { EXAM, IDEAS, PARTS } from './paper1';
import { EXAM2, IDEAS2, PARTS2 } from './paper2';
import { EXAMF, IDEASF, PARTSF } from './fpm';
import { EXAMS, IDEASS, PARTSS } from './s1';
import { PRACTICE } from './practice';
import { EASY } from './easy';

const slug = (t) => t.replace(/[^A-Za-z0-9]+/g, '_');
const paper = (id, name, file, exams, parts, ideas, inPart) => ({
  id, name, exams, all: `notes/simple/${file}_All_simple_notes.pdf`,
  parts: parts.map((p) => {
    const base = `notes/simple/${file}_${String(p.n).padStart(2, '0')}_${slug(p.t)}`;
    return { id: p.id, n: p.n, t: p.t, paper: id, pdf: base + '.pdf', sheet: base + '_Worksheet.pdf', ideas: ideas.filter((x) => inPart(x, p)).map((x) => ({ ...x, ...EASY[x.id] })) };
  }),
});
/** The topic games (play/) that belong to each part. */
const GAMES = { p1: [['m01', 'm03'], ['m02'], ['m16'], ['m07'], ['m09', 'm10'], ['m14'], ['m17', 'm26'], ['m18'], ['m19'], ['m06'], ['m25', 'm24']], p2: [['m01', 'm02'], ['m04'], ['m05'], ['m08', 'm09'], ['m11'], ['m12'], ['m13'], ['m15', 'm14'], ['m17'], ['m23'], ['m19', 'm20'], ['m22', 'm21'], ['m24']] };
const GAME_NAMES = {'m01': 'HCF, LCM, primes and fractions', 'm02': 'Powers, surds and standard form', 'm03': 'Bounds and accuracy', 'm04': 'Percentages', 'm05': 'Ratio and proportion', 'm06': 'Units and compound measures', 'm07': 'Algebra: expand and factorise', 'm08': 'Formulae', 'm09': 'Linear and simultaneous equations', 'm10': 'Quadratic equations', 'm11': 'Inequalities', 'm12': 'Sequences', 'm13': 'Functions', 'm14': 'Graphs and coordinates', 'm15': 'Calculus', 'm16': 'Sets and Venn diagrams', 'm17': 'Angles, polygons and circle theorems', 'm18': 'Pythagoras and trigonometry', 'm19': 'Area, perimeter and volume', 'm20': 'Similarity and congruence', 'm21': 'Transformations', 'm22': 'Vectors', 'm23': 'Bearings, constructions and loci', 'm24': 'Statistics', 'm25': 'Probability', 'm26': 'Quadrilaterals'};
export const gamesOf = (part) => (GAMES[part.paper] ? GAMES[part.paper][part.n - 1].map((id) => ({ id, name: GAME_NAMES[id] })) : [{ id: part.paper + String(part.n).padStart(2, '0'), name: part.t }]);

const first = (x, p) => x.id[0] === p.id;
const chap = (x, p) => x.c === p.id;

export const BOOKS = [
  { id: 'm', name: 'Maths A', short: 'Maths A', cover: '#1D56B0', dark: '#143F85', tint: '#DCE8F8', papers: [
    paper('p1', 'Paper 1', 'MathsA_Paper1', [{ n: 'Maths A Paper 1', ...EXAM }], PARTS, IDEAS, first),
    paper('p2', 'Paper 2', 'MathsA_Paper2', [{ n: 'Maths A Paper 2', ...EXAM2 }], PARTS2, IDEAS2, first),
  ] },
  { id: 'f', name: 'Further Pure', short: 'Further Pure', cover: '#A3213A', dark: '#7A162A', tint: '#F8E3E6', papers: [
    paper('f', 'Further Pure', 'FurtherPure', EXAMF.papers.map((e) => ({ ...e, n: 'Further Pure ' + e.n })), PARTSF, IDEASF, chap),
  ] },
  { id: 's', name: 'Statistics 1', short: 'Stats 1', cover: '#1C6B46', dark: '#124C31', tint: '#DDF0E5', papers: [
    paper('s', 'Statistics 1', 'Statistics1', [{ n: 'Statistics 1', ...EXAMS }], PARTSS, IDEASS, chap),
  ] },
];
export const PAPERS = BOOKS.flatMap((b) => b.papers.map((p) => Object.assign(p, { book: b })));
export const paperById = (id) => PAPERS.find((p) => p.id === id);
export const EXAM_DATES = PAPERS.flatMap((p) => p.exams.map((e) => ({ name: e.n, date: e.date, label: e.label, mins: e.mins, marks: e.marks, paper: p.id }))).sort((a, b) => (a.date < b.date ? -1 : 1));

const IDX = {};
PAPERS.forEach((p) => p.parts.forEach((t) => t.ideas.forEach((x, i) => { IDX[x.id] = { idea: x, part: t, paper: p, book: p.book, i }; })));
/** { idea, part, paper, book, i } */
export const whereIs = (id) => IDX[id];
export const ALL_IDEAS = Object.values(IDX);
const Q = {};
export const questionsFor = (id) => Q[id] || (Q[id] = (PRACTICE[id] || '').split(' ').filter(Boolean));
/** The first idea a question belongs to. */
const OWNER = {};
ALL_IDEAS.forEach((x) => questionsFor(x.idea.id).forEach((k) => { if (!OWNER[k]) OWNER[k] = x.idea.id; }));
export const ideaOf = (key) => OWNER[key];

export function daysTo(date, now = new Date()) {
  const [y, m, d] = date.split('-').map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
}
