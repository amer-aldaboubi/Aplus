/* Drawings for the easy examples. Each function takes the numbers of the example and gives back an SVG string. */
import { A, D, F, G, K, C, L, P, T as T0, arc, arrow, dot, poly, right, svg } from './figs.js';

const X1 = { c: A, b: 1 };
/** text of a drawing. A letter that stands alone (x, h, A) is set in italics, like in the exam papers; units stay upright */
const T = (x, y, t, o = {}) => T0(x, y, t, o).replace(/(<tspan[^>]*>)([^<]*)(<\/tspan>)/g, (m, a, b, c) => a + (o.up ? b : b.replace(/(?<![A-Za-z])([A-Za-z])(?![A-Za-z])/g, (q, l, at) => (/[\d)] $/.test(b.slice(0, at)) && /^[mgsNC]$/.test(l) ? l : `<tspan font-style="italic">${l}</tspan>`))) + c);
/** number line with a number and the half unit on both sides */
export const bound = (v, h, u = '') => svg(230, 58, arrow(8, 28, 222, 28, { w: 1.2 }) + L(65, 28, 165, 28, { s: A, w: 5 }) + [[65, r(v - h), A], [115, r(v), K], [165, r(v + h), A]].map(([x, t, c]) => L(x, 21, x, 35, { w: 1.3 }) + T(x, 50, t + (u ? ' ' + u : ''), { z: 12, c, b: c === A })).join(''));
const r = (x) => String(Math.round(x * 1e6) / 1e6).replace('-', '−');

/** rectangle with its two sides and a word inside */
export const rect = (w, h, t = '') => svg(190, 104, poly([[16, 12], [140, 12], [140, 78], [16, 78]], { f: F }) + T(78, 95, w, { z: 13, ...X1 }) + T(146, 49, h, { z: 13, a: 'start', ...X1 }) + (t ? T(78, 49, t, { z: 12 }) : ''));
/** right-angled triangle: b base, h height, s long side, in = word inside */
export const rtri = (o) => svg(200, 124, poly([[24, 100], [150, 100], [24, 14]], { f: F }) + right(24, 100, 0, -Math.PI / 2) + (o.b ? T(87, 117, o.b, { z: 13, ...X1 }) : '') + (o.h ? T(18, 60, o.h, { z: 13, a: 'end', ...X1 }) : '') + (o.s ? T(94, 48, o.s, { z: 13, a: 'start', ...X1 }) : '') + (o.in ? T(62, 82, o.in, { z: 12 }) : ''), o.h && o.h.length > 3 ? 22 : 0);
const box = (w, h) => `<rect x="3" y="3" width="${w - 6}" height="${h - 6}" fill="#fff" stroke="${K}" stroke-width="1.4"/>`;
const N = (x, y, t, on) => (t === undefined ? '' : T(x, y, t, { z: 15, b: 1, c: on ? A : K }));
/** two circles. a only A, m middle, b only B, o outside. f: the circle we choose from */
export const venn = (o) => svg(226, 132, box(226, 132) + C(88, 72, 45, { f: o.f === 'A' ? F : 'none' }) + C(138, 72, 45, { f: o.f === 'B' ? F : 'none' }) + (o.f ? C(88, 72, 45) : '') + T(44, 24, o.A, { z: 12.5, b: 1 }) + T(182, 24, o.B, { z: 12.5, b: 1 }) + N(66, 77, o.a, o.hi === 'a') + N(113, 77, o.m, o.hi === 'm') + N(160, 77, o.b, o.hi === 'b') + N(208, 118, o.o, o.hi === 'o'));
/** three circles: a, b, c only one; ab, bc, ac two; abc the centre; o outside; hi = the part we look for (red) */
export const venn3 = (o) => { const h = (k) => o.hi === k; return svg(226, 172, box(226, 172) + C(86, 66, 45) + C(140, 66, 45) + C(113, 110, 45) + T(o.x || 38, 26, o.A || 'tea', { z: 12.5, b: 1 }) + T(190, 26, o.B || 'coffee', { z: 12.5, b: 1 }) + T(176, 146, o.C || 'juice', { z: 12.5, b: 1 }) + N(64, 60, o.a, h('a')) + N(162, 60, o.b, h('b')) + N(113, 142, o.c, h('c')) + N(113, 54, o.ab, h('ab')) + N(142, 100, o.bc, h('bc')) + N(84, 100, o.ac, h('ac')) + N(113, 84, o.abc, h('abc')) + N(20, 160, o.o, h('o'))); };
