/* Drawings for the easy examples. Each function takes the numbers of the example and gives back an SVG string. */
import { A, D, F, FIGS, G, K, C, L, P, T as T0, arc, arrow, dot, fn, mid, poly, right, svg } from './figs.js';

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

/* ---------- shared: a label that starts with ? is what we look for (red) ---------- */
const lab = (x, y, t, o = {}) => (t === undefined || t === '' ? '' : t[0] === '?' ? T(x, y, t.slice(1), { z: 14, ...o, c: A, b: 1 }) : T(x, y, t, { z: 13, ...o }));
const wide = (t) => (t ? String(t).replace(/[?^{}]/g, '').length * 6.6 : 0);
/** one of the big drawings of the notes */
export const old = (k) => FIGS[k]();
/** a mark of an angle at V between the points P1 and P2, with its label */
const angle = (V, p, q, t, o = {}) => {
  let a = Math.atan2(V[1] - p[1], p[0] - V[0]) / D, b = Math.atan2(V[1] - q[1], q[0] - V[0]) / D; if (b < a) [a, b] = [b, a]; if (b - a > 180) [a, b] = [b, a + 360];
  if (o.sq || Math.abs(b - a - 90) < 0.6) { const s = 9, u = (k) => [Math.cos(k * D) * s, -Math.sin(k * D) * s], x = u(a), y = u(b); return P(`M${V[0] + x[0]} ${V[1] + x[1]}L${V[0] + x[0] + y[0]} ${V[1] + x[1] + y[1]}L${V[0] + y[0]} ${V[1] + y[1]}`, { w: 1.3 }) + (t && !/^90/.test(t) ? '' : ''); }
  if (!t && !o.arc) return '';
  const r = o.r || 15, m = ((a + b) / 2) * D, w = wide(t), d = o.d || r + 7 + w * 0.42 * Math.abs(Math.cos(m)) + 5 * Math.abs(Math.sin(m)) + (b - a < 40 ? 10 : 0);
  return arc(V[0], V[1], r, a, b, { s: t && t[0] === '?' ? A : K, w: 1.4 }) + (o.two ? arc(V[0], V[1], r + 3.5, a, b, { s: K, w: 1.4 }) : '') + lab(V[0] + d * Math.cos(m), V[1] - d * Math.sin(m) + 4.5, t);
};
const tick = (p, q, n = 1) => { const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], a = Math.atan2(q[1] - p[1], q[0] - p[0]), u = [Math.cos(a), Math.sin(a)], v = [-u[1] * 5, u[0] * 5]; let s = ''; for (let i = 0; i < n; i++) { const k = (i - (n - 1) / 2) * 4; s += L(m[0] + u[0] * k + v[0], m[1] + u[1] * k + v[1], m[0] + u[0] * k - v[0], m[1] + u[1] * k - v[1], { w: 1.5 }); } return s; };
/** side label outside the shape with centre c */
const sideLab = (p, q, c, t) => { if (!t) return ''; const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let n = [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; if ((m[0] - c[0]) * n[0] + (m[1] - c[1]) * n[1] < 0) n = [-n[0], -n[1]]; const h = Math.abs(n[0]) > 0.35; return lab(m[0] + n[0] * 8, m[1] + n[1] * (n[1] > 0 ? 15 : 7) + (h ? 4 : 0), t, { a: h ? (n[0] > 0 ? 'start' : 'end') : 'middle' }); };
/**
  triangle ABC, A left, B right, C on top.   ang: [angle A, angle B] or s: [a, b, c] for the drawing
  A, B, C = labels of the angles    a, b, c = labels of the sides (a is opposite A)    n = 'PQR' names of the corners    eq = 'ab' equal sides    in = word inside    h = height label
*/
export const tri = (o) => {
  let a, b, c; if (o.s) [a, b, c] = o.s; else { const [x, y] = o.ang, z = 180 - x - y; c = 1; a = Math.sin(x * D) / Math.sin(z * D); b = Math.sin(y * D) / Math.sin(z * D); }
  const cx = (b * b + c * c - a * a) / (2 * c), cy = Math.sqrt(b * b - cx * cx), x0 = Math.min(0, cx), x1 = Math.max(c, cx), k = Math.min((o.w || 150) / (x1 - x0), (o.t || 92) / cy);
  const lm = Math.max(o.n ? 18 : 8, wide(o.b) + (o.n ? 14 : 12) - cx * k * 0.4), rm = Math.max(o.n ? 18 : 8, wide(o.a) + 14 - (c - cx) * k * 0.4), ox = lm - x0 * k, oy = (o.n ? 20 : 12) + cy * k, W = ox + x1 * k + rm;
  const p = { A: [ox, oy], B: [ox + c * k, oy], C: [ox + cx * k, oy - cy * k] }, m = [(p.A[0] + p.B[0] + p.C[0]) / 3, (p.A[1] + p.B[1] + p.C[1]) / 3];
  let s = poly([p.A, p.B, p.C], { f: F });
  if (o.h) s += L(p.C[0], p.C[1], p.C[0], oy, { dash: true, s: A }) + right(p.C[0], oy, 0, -Math.PI / 2, 7) + lab(p.C[0] + 6, oy - (cy * k) / 2 + 8, o.h, { a: 'start' });
  s += angle(p.A, p.B, p.C, o.A, { d: o.dA, arc: o.arcs }) + angle(p.B, p.A, p.C, o.B, { d: o.dB, arc: o.arcs }) + angle(p.C, p.A, p.B, o.C, { d: o.dC });
  s += sideLab(p.B, p.C, m, o.a) + sideLab(p.C, p.A, m, o.b) + sideLab(p.A, p.B, m, o.c);
  if (o.n) s += T(p.A[0] - 9, p.A[1] + 5, o.n[0], { z: 14 }) + T(p.B[0] + 9, p.B[1] + 5, o.n[1], { z: 14 }) + T(p.C[0], p.C[1] - 6, o.n[2], { z: 14 });
  if (o.eq) s += (o.eq.includes('a') ? tick(p.B, p.C) : '') + (o.eq.includes('b') ? tick(p.C, p.A) : '') + (o.eq.includes('c') ? tick(p.A, p.B) : '');
  if (o.in) s += T(m[0], m[1] + 10, o.in, { z: 12.5 });
  return svg(Math.ceil(W), Math.ceil(oy + (o.c ? 22 : o.n ? 12 : 8)), s);
};
/** two parallel lines cut by a third. kind: alt, cor, co. t1 at the top line, t2 at the bottom line */
export const par = (kind, t1, t2) => {
  const y1 = 34, y2 = 88, sx = 66, k = 0.62, X = (y) => sx + (y2 - y) * k, top = [X(y1), y1], bot = [X(y2), y2], up = [X(6), 6], dn = [X(116), 116], l = 10, r = 176;
  let s = L(l, y1, r, y1) + L(l, y2, r, y2) + mid(l, y1, r, y1, { t: 0.9 }) + mid(l, y2, r, y2, { t: 0.9 }) + L(...up, ...dn);
  if (kind === 'alt') s += angle(top, [l, y1], bot, t1) + angle(bot, [r, y2], top, t2);
  if (kind === 'cor') s += angle(top, [r, y1], up, t1) + angle(bot, [r, y2], top, t2);
  if (kind === 'co') s += angle(top, [r, y1], bot, t1) + angle(bot, [r, y2], top, t2);
  return svg(186, 122, s);
};
/** angles on a straight line: list of [label, degrees] from the right to the left */
export const online = (list) => { const x = 100, y = 78; let a = 0, s = L(12, y, 188, y) + dot(x, y, K, 2); list.forEach(([t, d], i) => { const p = [x + 70 * Math.cos(a * D), y - 70 * Math.sin(a * D)], q = [x + 70 * Math.cos((a + d) * D), y - 70 * Math.sin((a + d) * D)]; if (i) s += L(x, y, ...p); s += angle([x, y], p, q, t, { r: 16 + (i % 2) * 3 }); a += d; }); return svg(200, 90, s); };
/** two lines that cross: t1 right, t2 left (opposite), t3 top */
export const crossing = (t1, t2, t3) => { const c = [100, 56], a = 24, v = (g) => [100 + 82 * Math.cos(g * D), 56 - 82 * Math.sin(g * D)]; return svg(200, 104, L(...v(a), ...v(180 + a)) + L(...v(-a), ...v(180 - a)) + angle(c, v(-a), v(a), t1, { d: 34 }) + (t2 ? angle(c, v(180 - a), v(180 + a), t2, { d: 34 }) : '') + (t3 ? angle(c, v(a), v(180 - a), t3) : '')); };
/** angles round a point: [label, degrees] */
export const round = (list) => { const c = [80, 64]; let a = 20, s = ''; list.forEach(([t, d]) => { const p = [80 + 56 * Math.cos(a * D), 64 - 56 * Math.sin(a * D)], q = [80 + 56 * Math.cos((a + d) * D), 64 - 56 * Math.sin((a + d) * D)]; s += L(...c, ...p) + (d > 180 ? '' : angle(c, p, q, t, { r: 13 })); a += d; }); return svg(160, 128, s); };
/** four-sided shape. kind: para, rhom, trap, kite, rect.  A B C D = angle labels (A bottom left, then round), ab bc cd da = side labels */
export const quad = (kind, o = {}) => {
  const S = { para: [[18, 92], [130, 92], [164, 22], [52, 22]], rhom: [[90, 116], [146, 62], [90, 8], [34, 62]], trap: [[14, 92], [166, 92], [128, 22], [48, 22]], kite: [[94, 122], [164, 44], [94, 10], [24, 44]], rect: [[20, 92], [160, 92], [160, 20], [20, 20]], any: [[20, 100], [150, 88], [132, 22], [44, 14]] }[kind];
  const m = [0, 1].map((i) => S.reduce((a, p) => a + p[i], 0) / 4), [a, b, c, d] = S, l = Math.max(0, wide(o.da) - 10), H = Math.max(...S.map((p) => p[1])) + (o.ab ? 22 : 10); let s = poly(S, { f: F });
  s += angle(a, b, d, o.A) + angle(b, a, c, o.B) + angle(c, b, d, o.C) + angle(d, a, c, o.D) + sideLab(a, b, m, o.ab) + sideLab(b, c, m, o.bc) + sideLab(c, d, m, o.cd) + sideLab(d, a, m, o.da);
  if (o.n) s += [[a, -8, 10], [b, 8, 10], [c, 8, -4], [d, -8, -4]].map(([p, x, y], i) => T(p[0] + x, p[1] + y, o.n[i], { z: 14 })).join('');
  if (o.arr) s += mid(...a, ...b, { t: 0.56 }) + mid(...d, ...c, { t: 0.56 });
  if (o.eq) s += tick(a, b) + tick(b, c) + tick(c, d) + tick(d, a);
  if (o.in) s += T(m[0], m[1] + 4, o.in, { z: 12.5 });
  if (o.h) s += L(d[0], d[1], d[0], a[1], { dash: true, s: A }) + lab(d[0] + 6, m[1] + 8, o.h, { a: 'start' });
  return svg(178 + Math.max(0, wide(o.bc) - 8), H + (o.n ? 8 : 0), s, l);
};
/**
  graph paper with axes.   x: [from, to]  y: [from, to]  (u: size of one square)  sx, sy: numbers on the axes every …
  f: [[function, from, to, red?]]   p: [[x, y, label, red?, dx, dy]]   l: [[x1, y1, x2, y2, red?, dashed?]]   xn, yn: names of the axes   area: points of a shaded shape
*/
export const graph = (o) => {
  const [a, b] = o.x, [c, d] = o.y, ux = o.u || 150 / (b - a), uy = o.v || (o.u ? o.u : 110 / (d - c)), lm = o.yn ? 34 : a === 0 ? 22 : 12, ox = lm - a * ux, oy = 14 + d * uy, X = (v) => ox + v * ux, Y = (v) => oy - v * uy, gx = o.gx || 1, gy = o.gy || 1; let s = '';
  if (o.area) s += poly(o.area.map(([x, y]) => [X(x), Y(y)]), { f: F, s: 'none' });
  for (let v = Math.ceil(a / gx) * gx; v <= b + 1e-9; v += gx) s += L(X(v), Y(c), X(v), Y(d), { w: 0.6, s: '#C9D6EA' }); for (let v = Math.ceil(c / gy) * gy; v <= d + 1e-9; v += gy) s += L(X(a), Y(v), X(b), Y(v), { w: 0.6, s: '#C9D6EA' });
  s += arrow(X(a) - 3, oy, X(b) + 9, oy, { w: 1.2 }) + arrow(ox, Y(c) + 3, ox, Y(d) - 9, { w: 1.2 });
  s += o.xn ? T(X(b) + 6, oy + 25, o.xn, { z: 11.5, a: 'end', up: o.xn.length > 2 }) : T(X(b) + 9, oy - 6, 'x', { z: 13 }); s += o.yn ? T(ox + 5, Y(d) - 3, o.yn, { z: 11.5, a: 'start', up: o.yn.length > 2 }) : T(ox + 9, Y(d) - 2, 'y', { z: 13 });
  const sx = o.sx || gx, sy = o.sy || gy; for (let v = Math.ceil(a / sx) * sx; v <= b + 1e-9; v += sx) if (Math.abs(v) > 1e-9 && !(o.nox || []).includes(v)) s += T(X(v), oy + 12, r(v), { z: 10.5 }); for (let v = Math.ceil(c / sy) * sy; v <= d + 1e-9; v += sy) if (Math.abs(v) > 1e-9 && !(o.noy || []).includes(v)) s += T(ox - 5, Y(v) + 3.5, r(v), { z: 10.5, a: 'end' });
  (o.q || []).forEach(([pts, red, t]) => { s += poly(pts.map(([x, y]) => [X(x), Y(y)]), { f: red ? 'var(--fr,#F6C9CD)' : F, s: red ? A : K, w: 1.8 }); if (t) { const m = [0, 1].map((i) => pts.reduce((u, v) => u + v[i], 0) / pts.length); s += T(X(m[0]), Y(m[1]) + 5, t, { z: 14, b: 1, c: red ? A : K }); } });
  (o.l || []).forEach(([x1, y1, x2, y2, red, da]) => { s += L(X(x1), Y(y1), X(x2), Y(y2), { s: red ? A : K, w: da ? 1.4 : 2.1, dash: !!da }); });
  (o.f || []).forEach(([g, p, q, red]) => { s += fn(g, p, q, ox, oy, ux, uy, { s: red ? A : K, w: 2.1 }); });
  (o.p || []).forEach(([x, y, t, red, dx, dy]) => { s += dot(X(x), Y(y), red ? A : K, 3.2) + (t ? T(X(x) + (dx === undefined ? 7 : dx), Y(y) + (dy === undefined ? -5 : dy), t, { z: 12.5, b: 1, c: red ? A : K, a: (dx === undefined ? 7 : dx) < 0 ? 'end' : 'start' }) : ''); });
  return svg(Math.ceil(X(b) + 20), Math.ceil(Math.max(Y(c) + 6, oy + (o.xn ? 30 : 16))), s);
};
/** a table. First row and first column are bold. A cell that starts with ? is red */
export const table = (rows, o = {}) => {
  const n = rows[0].length, w = [...Array(n)].map((_, j) => Math.max(o.min || 26, ...rows.map((q) => wide(String(q[j])) + 12))), h = 25; let s = '', y = 2; const W = w.reduce((a, b) => a + b, 0);
  rows.forEach((q, i) => { let x = 2; q.forEach((t, j) => { const hd = (i === 0 && !o.nohead) || (j === 0 && !o.nocol); s += `<rect x="${x}" y="${y}" width="${w[j]}" height="${h}" fill="${hd ? F : '#fff'}" stroke="${K}" stroke-width="1.1"/>` + lab(x + w[j] / 2, y + 17, String(t), { z: 13, b: hd && String(t)[0] !== '?' ? 1 : 0 }); x += w[j]; }); y += h; });
  return svg(W + 4, y + 2, s);
};
/** box: w front, d side, h height (labels). dia: the long diagonal, base: the diagonal of the base, ang: label of the angle between them */
export const cub = (o) => {
  const x = 22 + Math.max(0, wide(o.h) - 8), y = 112, w = 104, h = 66, k = 58, q = 22, a = [x, y], b = [x + w, y], c = [x + w + k, y - q], d = [x + k, y - q], up = (p) => [p[0], p[1] - h], g = { dash: true, w: 1.1, s: G }; let s = '';
  if (o.base) s += poly([a, b, c], { f: F, s: 'none' });
  s += poly([a, b, up(b), up(a)]) + poly([b, c, up(c), up(b)]) + poly([up(a), up(b), up(c), up(d)]) + L(...a, ...d, g) + L(...d, ...c, g) + L(...d, ...up(d), g);
  if (o.base) s += L(...a, ...c, { s: A, w: 1.8 }); if (o.dia) s += L(...a, ...up(c), { s: A, w: 2.2 }) + (o.base ? L(...c, ...up(c), { s: A, w: 1.8 }) : ''); if (o.ang) s += angle(a, c, up(c), o.ang, { r: 30, d: 44 });
  return svg(x + w + k + 14 + Math.max(0, wide(o.d) - 30), y + 20, s + lab(x + w / 2, y + 15, o.w) + lab(x + w + k / 2 + 4, y - q / 2 + 15, o.d, { a: 'start' }) + lab(x - 6, y - h / 2 + 4, o.h, { a: 'end' }));
};

/* ---------- circles ---------- */
const at = (x, y, q, t) => [x + q * Math.cos(t * D), y - q * Math.sin(t * D)];
/** circle with its radius (r) or its diameter (d) */
export const circ = (o) => { const x = 70, y = 62, q = 52; return svg(150, 126, C(x, y, q, { f: F }) + (o.d ? L(x - q, y, x + q, y, { w: 1.8 }) + lab(x, y - 7, o.d) : L(x, y, x + q, y, { w: 1.8 }) + lab(x + q / 2, y - 7, o.r)) + dot(x, y)); };
/** a slice of a circle with angle g. a = label of the angle, r = radius, arc = label of the curve, tri: also the chord */
export const sect = (g, o = {}) => {
  const q = g > 100 ? 62 : 98, x = g > 90 ? 18 + q * Math.max(0, -Math.cos(g * D)) : 16, y = (g > 180 ? q : q * Math.sin(Math.min(g, 90) * D)) + 14, p = at(x, y, q, 0), u = at(x, y, q, g), m = at(x, y, q + 9, g / 2);
  const s = arc(x, y, q, 0, g, { pie: 1, f: o.seg ? 'none' : F, w: 1.8 }) + (o.seg ? P(`M${r1(p[0])} ${r1(p[1])}A${q} ${q} 0 0 0 ${r1(u[0])} ${r1(u[1])}Z`, { f: 'var(--fr,#F6C9CD)', w: 1.8 }) : '') + angle([x, y], p, u, o.a, { r: o.seg ? 9 : 14, d: o.seg && g > 90 ? 21 : 0 }) + lab((x + p[0]) / 2, y + 15, o.r);
  return svg(Math.ceil(Math.max(p[0], m[0]) + 14 + wide(o.arc)), Math.ceil((g > 180 ? y + q : y) + 22), s + lab(m[0], m[1] + 2, o.arc, { a: 'start' }));
};
const r1 = (v) => Math.round(v * 10) / 10;
/** half circle on its diameter */
export const semi = (d) => svg(156, 84, arc(74, 62, 54, 0, 180, { f: F, w: 1.8 }) + L(20, 62, 128, 62, { w: 1.8 }) + lab(74, 78, d));
/** rectangle w by h with a half circle on the right side */
export const bullet = (w, h) => svg(190, 98, P('M20 14L118 14A32 32 0 0 1 118 78L20 78Z', { f: F, w: 1.8 }) + L(118, 14, 118, 78, { dash: true, s: G, w: 1.2 }) + lab(69, 93, w) + lab(14, 50, h, { a: 'end' }), wide(h) - 4);
/** the formula triangle: cover the letter you want */
export const cover = (t, l, q) => svg(150, 108, poly([[72, 8], [14, 98], [130, 98]], { f: F, w: 1.8 }) + L(43, 53, 101, 53, { w: 1.8 }) + L(72, 53, 72, 98, { w: 1.8 }) + T(72, 44, t, { z: 19, b: 1 }) + T(48, 84, l, { z: 19, b: 1 }) + T(96, 84, q, { z: 19, b: 1 }));

/* ---------- charts and probability ---------- */
/** bars that touch: [from, to, height, label inside, red?] */
export const histo = (list, o = {}) => {
  const x0 = Math.min(...list.map((b) => b[0])), x1 = Math.max(...list.map((b) => b[1])), top = Math.max(...list.map((b) => b[2])), ox = 34, oy = 116, sx = 150 / (x1 - (o.from === undefined ? x0 : o.from)), f0 = o.from === undefined ? x0 : o.from, sy = 86 / top, X = (v) => ox + (v - f0) * sx, Y = (v) => oy - v * sy; let s = '';
  list.forEach(([a, b, h, t, red]) => { s += poly([[X(a), oy], [X(a), Y(h)], [X(b), Y(h)], [X(b), oy]], { f: red ? 'var(--fr,#F6C9CD)' : F }) + (t ? lab((X(a) + X(b)) / 2, Y(h / 2) + 5, t) : ''); });
  const xs = [...new Set(list.flatMap((b) => [b[0], b[1]]))], ys = [...new Set(list.map((b) => b[2]))];
  s += arrow(ox, oy, X(x1) + 12, oy, { w: 1.2 }) + arrow(ox, oy, ox, 12, { w: 1.2 }) + xs.map((v) => T(X(v), oy + 13, r(v), { z: 11 })).join('') + (o.noy ? '' : ys.map((v) => L(ox - 3, Y(v), ox + 3, Y(v), { w: 1.2 }) + T(ox - 6, Y(v) + 4, r(v), { z: 11, a: 'end' })).join(''));
  return svg(X(x1) + 18, oy + 28, s + T(ox + 5, 15, o.yn || 'frequency density', { z: 11, a: 'start' }) + T(X(x1) + 12, oy + 26, o.xn || '', { z: 11, a: 'end' }));
};
/** tree with two steps. a = [name, probability] of the first branches; c = the four second branches; hi = numbers of the red paths (0 to 3) */
export const tree = (o) => {
  const nw = Math.max(...o.a.map((x) => wide(x[0]))) + 8, x0 = 8, x1 = 72, x2 = x1 + nw, x3 = x2 + 70, y0 = 78, y1 = [42, 114], y2 = [20, 62, 96, 138], hi = o.hi || [], on = (i) => hi.includes(i); let s = '';
  o.a.forEach(([n, p], i) => { const red = on(i * 2) || on(i * 2 + 1); s += L(x0, y0, x1 - 2, y1[i], { s: red ? A : K, w: red ? 2.2 : 1.6 }) + T((x0 + x1) / 2 - 4, (y0 + y1[i]) / 2 + (i ? 16 : -7), p, { z: 13, b: red ? 1 : 0, c: red ? A : K }) + T(x1 + 2, y1[i] + 4, n, { z: 13.5, a: 'start', b: 1 }); });
  o.c.forEach(([n, p], j) => { const i = j > 1 ? 1 : 0, red = on(j); s += L(x2, y1[i], x3 - 2, y2[j], { s: red ? A : K, w: red ? 2.2 : 1.6 }) + T((x2 + x3) / 2 - 2, (y1[i] + y2[j]) / 2 + (j % 2 ? 16 : -6), p, { z: 13, b: red ? 1 : 0, c: red ? A : K }) + T(x3 + 2, y2[j] + 4, n, { z: 13.5, a: 'start', b: 1 }); });
  return svg(Math.ceil(x3 + Math.max(...o.c.map((x) => wide(x[0]))) + 12), 152, s);
};
/** counters: a red, b blue (or other names) */
export const bag = (a, b, na = 'red', nb = 'blue') => { let s = ''; const n = a + b, w = 24; for (let i = 0; i < n; i++) { const red = i < a; s += `<circle cx="${16 + i * w}" cy="16" r="10" fill="${red ? '#F2B7BC' : '#BFD4F5'}" stroke="${red ? A : '#1D56B0'}" stroke-width="1.6"/>` + T(16 + i * w, 20.5, red ? na[0].toUpperCase() : nb[0].toUpperCase(), { z: 12, b: 1, up: 1 }); } return svg(n * w + 10, 32, s); };
/** the table of the totals of two dice; the totals in hi are red */
export const dice = (hi = []) => table([['+', 1, 2, 3, 4, 5, 6], ...[1, 2, 3, 4, 5, 6].map((i) => [i, ...[1, 2, 3, 4, 5, 6].map((j) => (hi.includes(i + j) ? '?' : '') + (i + j))])], { min: 24 });

/* ---------- numbers ---------- */
/** factor tree: ftree(60, [[2, 30], [2, 15], [3, 5]]) */
export const ftree = (n, list) => { let x = 96, y = 16, s = T(x, y, String(n), { z: 14, b: 1 }); list.forEach(([p, q], i) => { const last = i === list.length - 1; s += L(x - 5, y + 5, x - 24, y + 21) + L(x + 5, y + 5, x + 22, y + 21) + C(x - 30, y + 30, 10, { s: A, f: '#fff' }) + T(x - 30, y + 35, String(p), { z: 13.5, b: 1, c: A }); if (last) s += C(x + 28, y + 30, 10, { s: A, f: '#fff' }); s += T(x + 28, y + 35, String(q), { z: 14, b: 1, c: last ? A : K }); x += 28; y += 34; }); return svg(x + 26, y + 14, s); };
/** a ratio as rows of equal boxes: [[name, parts]]. one = what one box is worth */
export const boxes = (list, one = '') => { const w = 24, h = 21, l = Math.max(...list.map((v) => wide(v[0]))) + 10; let s = ''; list.forEach(([n, k], i) => { const y = 4 + i * (h + 7); s += T(l - 6, y + 15.5, n, { z: 13, a: 'end', b: 1, up: 1 }); for (let j = 0; j < k; j++) s += `<rect x="${l + j * w}" y="${y}" width="${w}" height="${h}" fill="${F}" stroke="${K}" stroke-width="1.3"/>` + (one ? T(l + j * w + w / 2, y + 15, one, { z: 12, c: A, b: 1 }) : ''); }); return svg(l + Math.max(...list.map((v) => v[1])) * w + 4, list.length * (h + 7) + 2, s); };
/** a bar of 100% cut into parts: [[percent, words above, words inside, red?]] */
export const pbar = (list) => { const W = 200; let x = 6, s = ''; list.forEach(([p, t, u, red]) => { const w = (W * p) / list.reduce((a, b) => a + b[0], 0); s += `<rect x="${r1(x)}" y="20" width="${r1(w)}" height="28" fill="${red ? '#fff' : F}" stroke="${K}" stroke-width="1.4"${red ? ' stroke-dasharray="4 3"' : ''}/>` + lab(x + w / 2, 14, t) + lab(x + w / 2, 39, u, { b: 1 }); x += w; }); return svg(W + 12, 52, s); };
/** number line from a to b. p, q = ends of the red part (null = goes on); cp, cq = 1 when the end is included */
export const nline = (a, b, p, q, cp, cq) => { const u = Math.min(26, 190 / (b - a)), X = (v) => 16 + (v - a) * u; let s = arrow(6, 20, X(b) + 12, 20, { w: 1.2 }) + L(6, 20, 9, 20); for (let v = a; v <= b; v++) s += L(X(v), 16, X(v), 24, { w: 1.2 }) + T(X(v), 38, r(v), { z: 12 }); const l = p === null ? 8 : X(p), e = q === null ? X(b) + 6 : X(q); s += L(l, 20, e, 20, { s: A, w: 3.6 }); if (p !== null) s += C(l, 20, 4.6, { s: A, f: cp ? A : '#fff', w: 2 }); if (q !== null) s += C(e, 20, 4.6, { s: A, f: cq ? A : '#fff', w: 2 }); return svg(Math.ceil(X(b) + 18), 44, s); };

/* ---------- sequences and functions ---------- */
/** a sequence with the jump between the numbers */
export const seq = (list, jump) => { const w = 46; let s = ''; list.forEach((t, i) => { const x = 24 + i * w; s += T(x, 48, String(t), { z: 16, b: 1 }); if (i) { const a = x - w + 5, b = x - 5; s += P(`M${a} 32Q${(a + b) / 2} 14 ${b} 32`, { s: A, w: 1.6 }) + P(`M${b - 5} 27.500L${b} 32L${b + 0.5} 25.500`, { s: A, w: 1.6 }) + T((a + b) / 2, 15, jump, { z: 12, b: 1, c: A }); } }); return svg(list.length * w + 4, 56, s); };
/** a machine: a number goes in, boxes, a number comes out */
export const machine = (inn, list, out) => { const w = list.map((t) => Math.max(38, wide(t) + 18)), g = 24; let x = Math.max(16, wide(inn)) + 8, s = lab(x - 6, 30, inn, { a: 'end', z: 15, b: 1 }); list.forEach((t, i) => { s += arrow(x, 25, x + g - 3, 25, { w: 1.5 }) + `<rect x="${r1(x + g)}" y="9" width="${r1(w[i])}" height="32" rx="4" fill="${F}" stroke="${K}" stroke-width="1.6"/>` + T(x + g + w[i] / 2, 30, t, { z: 14, b: 1 }); x += g + w[i]; }); s += arrow(x, 25, x + g - 3, 25, { w: 1.5 }) + lab(x + g + 4, 30, out, { a: 'start', z: 15, b: 1 }); return svg(Math.ceil(x + g + 10 + Math.max(16, wide(out) * 1.15)), 50, s); };

/* ---------- circle theorems ---------- */
/**
  p: { A: 210, B: 330, … } points on the circle (angle in degrees)   o: 1 = centre O with its name   l: ['AB', 'OA', …] lines   g: [['C', 'A', 'B', '?x'], …] angle at C between A and B
  tan: ['A', 'B'] two tangents that meet at T   line: 'A' a tangent line at A   x: names that meet inside: { X: ['AB', 'CD'] }   s: [['A', 'X', '2'], …] lengths   q: ['A', …] right angles are found automatically
*/
export const cir = (o) => {
  const R = o.R || 56; let cx = 76, cy = 72; const pt = {}, all = { ...o.p }; const place = () => { for (const k in all) pt[k] = at(cx, cy, R, all[k]); pt.O = [cx, cy]; }; place();
  const cross = ([a, b], [c, d]) => { const [x1, y1] = pt[a], [x2, y2] = pt[b], [x3, y3] = pt[c], [x4, y4] = pt[d], q = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4), t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / q; return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)]; };
  if (o.tan) { const [a, b] = o.tan.map((k) => o.p[k]), m = (a + b) / 2, h = Math.abs(a - b) / 2; pt.T = at(cx, cy, R / Math.cos(h * D), m); }
  if (o.out) pt[o.out[0]] = at(cx, cy, R * o.out[1], o.out[2]);
  if (o.x) for (const k in o.x) pt[k] = cross(o.x[k][0], o.x[k][1]);
  const near = (o.near || []).map(([a, b, side]) => { const p = pt[o.out[0]], q = pt[b], dx = q[0] - p[0], dy = q[1] - p[1], fx = p[0] - cx, fy = p[1] - cy, A2 = dx * dx + dy * dy, B2 = 2 * (fx * dx + fy * dy), C2 = fx * fx + fy * fy - R * R, t = (-B2 - Math.sqrt(B2 * B2 - 4 * A2 * C2)) / (2 * A2); pt[a] = [p[0] + t * dx, p[1] + t * dy]; return [a, side]; });
  let s = C(cx, cy, R, { w: 1.6 }); if (o.fill) s = C(cx, cy, R, { w: 1.6 }) + poly(o.fill.split('').map((k) => pt[k]), { f: F, s: 'none' });
  (o.l || []).forEach((k) => { s += L(...pt[k[0]], ...pt[k[1]], { w: 1.7 }); });
  if (o.line) { const a = o.p[o.line] * D, [x, y] = pt[o.line], v = [Math.sin(a), Math.cos(a)], n = 58; s += L(x - v[0] * n, y - v[1] * n, x + v[0] * n, y + v[1] * n, { s: K, w: 1.7 }); pt['+'] = [x + v[0] * n, y + v[1] * n]; pt['-'] = [x - v[0] * n, y - v[1] * n]; }
  (o.g || []).forEach(([v, a, b, t, d]) => { s += angle(pt[v], pt[a], pt[b], t, { r: 12, d }); });
  (o.s || []).forEach(([a, b, t, side]) => { const m = [(pt[a][0] + pt[b][0]) / 2, (pt[a][1] + pt[b][1]) / 2], l = Math.hypot(pt[b][0] - pt[a][0], pt[b][1] - pt[a][1]), n = [-(pt[b][1] - pt[a][1]) / l, (pt[b][0] - pt[a][0]) / l], k = 10 * (side || 1); s += lab(m[0] + n[0] * k, m[1] + n[1] * k + 4.5, t); });
  if (o.o || (o.l || []).some((k) => k.includes('O'))) s += dot(cx, cy, K, 2.6) + (o.o === 0 ? '' : T(cx + (o.ox === undefined ? -9 : o.ox), cy + (o.oy === undefined ? 4 : o.oy), 'O', { z: 13 }));
  for (const k in o.p) if (!/[a-z]/.test(k)) { const q = at(cx, cy, R + 11, o.p[k]); s += T(q[0], q[1] + 4.5, k, { z: 13.5 }); }
  near.forEach(([a, side]) => { s += dot(...pt[a], K, 2) + T(pt[a][0] + 4, pt[a][1] + (side || 1) * 13 + 3, a, { z: 13.5 }); });
  if (o.tan) s += T(pt.T[0] + 10 * Math.sign(pt.T[0] - cx || 1), pt.T[1] + 5, 'T', { z: 13.5 }); if (o.out) s += T(pt[o.out[0]][0] + 10 * Math.sign(pt[o.out[0]][0] - cx || 1), pt[o.out[0]][1] + 5, o.out[0], { z: 13.5 });
  const xs = Object.values(pt).map((q) => q[0]), ys = Object.values(pt).map((q) => q[1]), x1 = Math.max(cx + R, ...xs) + 20, y1 = Math.max(cy + R, ...ys) + 18, l = Math.max(0, 14 - Math.min(cx - R, ...xs)); return svg(Math.ceil(x1), Math.ceil(y1), s, Math.ceil(l));
};
/** regular polygon with n sides. i = inside angle, e = outside angle, split: cut into triangles */
export const ngon = (n, o = {}) => {
  const R = 52, cx = 74, cy = 64, st = -90 + 180 / n, p = [...Array(n)].map((_, i) => at(cx, cy, R, st + (i * 360) / n)); let s = poly(p, { f: F, w: 1.8 }); const last = p[0], prev = p[n - 1], next = p[1];
  if (o.split) for (let i = 2; i < n - 1; i++) s += L(...p[0], ...p[i], { dash: true, s: A, w: 1.4 });
  if (o.e) { const u = [last[0] - prev[0], last[1] - prev[1]], k = 44 / Math.hypot(...u), q = [last[0] + u[0] * k, last[1] + u[1] * k]; s += L(...last, ...q, { dash: true, w: 1.5 }) + angle(last, q, next, o.e, { r: 13 }); }
  if (o.i) s += angle(last, prev, next, o.i, { r: 13 }); return svg(176, 128, s);
};
/** a fence on three sides of a wall */
export const fence = (side, long) => svg(200, 96, `<rect x="24" y="6" width="150" height="9" fill="#C9D3E6" stroke="${K}" stroke-width="1.2"/>` + T(99, 28, 'wall', { z: 12 }) + P('M36 15L36 74L162 74L162 15', { w: 2, s: A }) + lab(28, 50, side, { a: 'end' }) + lab(170, 50, side, { a: 'start' }) + lab(99, 91, long), 10);
/** a shape with its lines of symmetry */
export const sym = (kind) => { if (kind === 'rect') return svg(170, 104, poly([[24, 22], [146, 22], [146, 82], [24, 82]], { f: F, w: 1.8 }) + L(85, 10, 85, 94, { dash: true, s: A }) + L(12, 52, 158, 52, { dash: true, s: A })); const n = 3, p = [...Array(n)].map((_, i) => at(80, 64, 50, 90 + (i * 360) / n)); return svg(160, 112, poly(p, { f: F, w: 1.8 }) + [0, 1, 2].map((i) => { const a = 90 + i * 120; return L(...at(80, 64, 60, a), ...at(80, 64, 36, a + 180), { dash: true, s: A }); }).join('')); };

/* ---------- bearings, solids, vectors, data ---------- */
/** the bearing t (degrees) of B from A. ta = label at A, tb = label at B (with its own North line) */
export const bear = (t, ta, tb) => { const len = 92, a = [t > 180 ? 118 : 34, 14 + Math.max(46, len * Math.cos(t * D) + (tb ? 46 : 8))], b = [a[0] + len * Math.sin(t * D), a[1] - len * Math.cos(t * D)], N = (p) => arrow(p[0], p[1], p[0], p[1] - 40, { w: 1.4 }) + T(p[0], p[1] - 44, 'N', { z: 12.5, b: 1, up: 1 }); const cw = (p, g, l, q) => { const m = 90 - g / 2, w = wide(l), d = q + 8 + w * 0.45 * Math.abs(Math.cos(m * D)) + (g < 50 ? 8 : 0); return arc(p[0], p[1], q, 90 - g, 90, { s: A, w: 1.8 }) + lab(p[0] + d * Math.cos(m * D), p[1] - d * Math.sin(m * D) + 4.5, l); }; let s = N(a) + L(...a, ...b, { w: 1.8 }) + (ta ? cw(a, t, ta, 17) : ''); if (tb) s += N(b) + cw(b, (t + 180) % 360, tb, 15); const nm = (p, g, l) => T(p[0] + 14 * Math.cos(g * D), p[1] - 14 * Math.sin(g * D) + 5, l, { z: 14 }); s += dot(...a) + dot(...b) + nm(a, 270 - t / 2, 'A') + nm(b, tb ? 270 - ((t + 180) % 360) / 2 : 90 - t, 'B'); const x1 = Math.max(a[0], b[0]) + 30 + (tb ? wide(tb) * 0.4 : 0), y1 = Math.max(a[1], b[1]) + 18; return svg(Math.ceil(Math.max(x1, a[0] + 30 + wide(ta))), Math.ceil(y1), s, tb ? 26 : 0); };
const ell = (x, y, a, b, o = {}) => (o.back ? P(`M${x - a} ${y}A${a} ${b} 0 0 1 ${x + a} ${y}`, { dash: true, s: G, w: 1.2 }) + P(`M${x - a} ${y}A${a} ${b} 0 0 0 ${x + a} ${y}`, { w: 1.7 }) : `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${o.f || F}" stroke="${K}" stroke-width="1.7"/>`);
export const cyl = (o) => svg(150, 124, L(20, 24, 20, 100, { w: 1.7 }) + L(104, 24, 104, 100, { w: 1.7 }) + ell(62, 100, 42, 12, { back: 1 }) + ell(62, 24, 42, 12) + L(62, 24, 104, 24, { s: A, w: 1.7 }) + dot(62, 24, A, 2.2) + lab(83, 20, o.r, { z: 12.5 }) + lab(111, 66, o.h, { a: 'start' }));
/** cone: r radius, h height, l slanted side */
export const cone = (o) => svg(158, 126, L(16, 100, 62, 12, { w: 1.7 }) + L(108, 100, 62, 12, { w: 1.7 }) + ell(62, 100, 46, 13, { back: 1 }) + L(62, 12, 62, 100, { dash: true, s: A }) + L(62, 100, 108, 100, { dash: true, s: A }) + right(62, 100, 0, -Math.PI / 2, 7) + lab(66, 80, o.h, { a: 'start', z: 12.5 }) + lab(86, 96, o.r, { z: 12.5 }) + lab(92, 52, o.l, { a: 'start' }));
export const ball = (t) => svg(130, 116, C(60, 58, 50, { f: F, w: 1.7 }) + ell(60, 58, 50, 14, { back: 1 }) + L(60, 58, 110, 58, { s: A, w: 1.8 }) + dot(60, 58, A) + lab(85, 53, t));
/** half a ball on a cylinder, or alone (h empty) */
export const hemi = (r0, h) => svg(150, h ? 146 : 86, P('M20 62A42 42 0 0 1 104 62', { f: F, w: 1.7 }) + (h ? L(20, 62, 20, 122, { w: 1.7 }) + L(104, 62, 104, 122, { w: 1.7 }) + ell(62, 122, 42, 12, { back: 1 }) + lab(111, 96, h, { a: 'start' }) : '') + ell(62, 62, 42, 12, { back: 1 }) + L(62, 62, 104, 62, { s: A, w: 1.7 }) + dot(62, 62, A, 2.2) + lab(83, 57, r0, { z: 12.5 }));
/** pyramid with a square base: b side, h height */
export const pyr = (b, h) => { const a = [14, 92], c = [92, 108], d = [146, 78], e = [68, 62], o = [80, 85], t = [80, 10]; return svg(160, 128, poly([a, c, d], { f: F, s: 'none', open: 1 }) + L(...a, ...c, { w: 1.7 }) + L(...c, ...d, { w: 1.7 }) + L(...a, ...e, { dash: true, s: G, w: 1.2 }) + L(...e, ...d, { dash: true, s: G, w: 1.2 }) + L(...t, ...a, { w: 1.7 }) + L(...t, ...c, { w: 1.7 }) + L(...t, ...d, { w: 1.7 }) + L(...t, ...o, { dash: true, s: A }) + lab(75, 62, h, { a: 'end' }) + lab(48, 117, b) + lab(126, 105, b, { a: 'start' })); };
/** prism with a right-angled triangle at the end: a height, b base, c long side, l length */
export const wedge = (o) => svg(206, 116, poly([[34, 92], [80, 92], [34, 38]], { f: F, w: 1.7 }) + P('M80 92L176 66L130 12L34 38', { w: 1.7 }) + right(34, 92, 0, -Math.PI / 2, 7) + lab(29, 70, o.a, { a: 'end' }) + lab(57, 108, o.b) + lab(63, 60, o.c || '', { a: 'start' }) + lab(134, 98, o.l), Math.max(0, wide(o.a) - 26));
/** two similar triangles: labels [bottom, right] of the small one and of the big one */
export const pairtri = (p, q) => { const one = (x, k, t) => { const y = 104, w = 58 * k, h = 44 * k; return poly([[x, y], [x + w, y], [x + w * 0.38, y - h]], { f: F, w: 1.7 }) + lab(x + w / 2, y + 15, t[0]) + lab(x + w * 0.69 + 7, y - h / 2 - 1, t[1], { a: 'start' }); }; return svg(236, 124, one(8, 1, p) + one(104, 1.75, q)); };
/** a move on squared paper: x right, y up */
export const move = (x, y, t = '') => { const u = 22, n = Math.abs(x) + 2, m = Math.abs(y) + 2, X = (v) => 6 + v * u, Y = (v) => 6 + (m - v) * u; let s = ''; for (let i = 0; i <= n; i++) s += L(X(i), Y(0), X(i), Y(m), { w: 0.7, s: '#C9D6EA' }); for (let j = 0; j <= m; j++) s += L(X(0), Y(j), X(n), Y(j), { w: 0.7, s: '#C9D6EA' }); const a = [x < 0 ? n - 1 : 1, y < 0 ? m - 1 : 1], b = [a[0] + x, a[1] + y]; s += L(X(a[0]), Y(a[1]), X(b[0]), Y(a[1]), { dash: true, s: A }) + L(X(b[0]), Y(a[1]), X(b[0]), Y(b[1]), { dash: true, s: A }) + arrow(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), { w: 2.2 }) + T((X(a[0]) + X(b[0])) / 2, Y(a[1]) + (y < 0 ? -6 : 15), r(Math.abs(x)), { z: 13, ...X1 }) + T(X(b[0]) + 9, (Y(a[1]) + Y(b[1])) / 2 + 4, r(Math.abs(y)), { z: 13, ...X1 }); return svg(X(n) + 6, Y(0) + 6, s + (t ? T(X(n) - 8, 18, t, { z: 14 }) : '')); };
/** triangle O A B with arrows a and b. red = 'AB' the path we want, m: a point on a side [side, part, name] */
export const vtri = (o = {}) => { const p = { O: [20, 100], A: [62, 18], B: [186, 100] }, one = (q, w, red) => L(...p[q], ...p[w], { w: red ? 2.4 : 2, s: red ? A : K }) + mid(...p[q], ...p[w], { s: red ? A : K }); let s = one('O', 'A') + one('O', 'B') + (o.red ? one(o.red[0], o.red[1], 1) : L(...p.A, ...p.B, { w: 1.6 })); if (o.m) { const [k, v, n] = o.m, a = p[k[0]], b = p[k[1]], q = [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]; s += dot(...q, A, 3.4) + T(q[0] + (k === 'OA' ? 13 : 8), q[1] + (k === 'OB' ? -8 : k === 'OA' ? 8 : -8), n, { z: 14, b: 1, c: A }); } return svg(206, 122, s + T(30, 56, 'a', { z: 16, b: 1, up: 1 }) + T(104, 118, 'b', { z: 16, b: 1, up: 1 }) + T(10, 106, 'O', { z: 14 }) + T(58, 13, 'A', { z: 14 }) + T(196, 106, 'B', { z: 14 })); };
/** numbers in a row of boxes. hi = positions (from 1) in red, with words below them */
export const row = (list, hi = {}) => { const w = Math.max(28, ...list.map((t) => wide(t) + 12)); let s = ''; list.forEach((t, i) => { const h = hi[i + 1]; s += `<rect x="${3 + i * w}" y="4" width="${w}" height="27" fill="${h !== undefined ? 'var(--fr,#F6C9CD)' : '#fff'}" stroke="${K}" stroke-width="1.3"/>` + T(3 + i * w + w / 2, 23, String(t), { z: 15, b: h !== undefined ? 1 : 0, c: h !== undefined ? A : K }) + (h ? T(3 + i * w + w / 2, 47, h, { z: 11.5, c: A, b: 1 }) : ''); }); return svg(list.length * w + 6, Object.values(hi).some(Boolean) ? 52 : 34, s); };
/** pie chart: [[angle, name, red?]] */
export const pies = (list) => { let a = 90, s = ''; const x = 64, y = 62, R = 54; list.forEach(([g, t, red]) => { const b = a - g, m = ((a + b) / 2) * D; s += arc(x, y, R, b, a, { pie: 1, f: red ? 'var(--fr,#F6C9CD)' : F, w: 1.6 }) + T(x + R * 0.6 * Math.cos(m), y - R * 0.6 * Math.sin(m) + 5, t, { z: 13, b: 1, c: red ? A : K, up: 1 }); a = b; }); return svg(130, 124, s); };

/** three curves: two roots, equal roots, no roots */
export const roots = () => { const one = (i, k, t) => { const x = 40 + i * 80; return L(x - 34, 60, x + 34, 60, { w: 1.2 }) + fn((v) => v * v * 0.055 + k, -27, 27, x, 60, 1, 1, { w: 2.1 }) + (k < 0 ? dot(x - Math.sqrt(-k / 0.055), 60, A) + dot(x + Math.sqrt(-k / 0.055), 60, A) : k === 0 ? dot(x, 60, A) : '') + T(x, 92, t, { z: 12.5, b: 1, up: 1 }); }; return svg(240, 98, one(0, -18, '2 roots') + one(1, 0, 'equal roots') + one(2, 14, 'no roots')); };

/* ---------- statistics ---------- */
/** box plot from the five numbers; out = outliers; names: write Q1, Q2, Q3 */
export const boxp = (o) => { const v = [o.lo, o.q1, o.q2, o.q3, o.hi, ...(o.out || [])], a = Math.min(...v), b = Math.max(...v), X = (t) => 16 + ((t - a) * 196) / (b - a), y = 38; let s = L(X(o.lo), y, X(o.q1), y, { w: 1.8 }) + L(X(o.q3), y, X(o.hi), y, { w: 1.8 }) + L(X(o.lo), y - 7, X(o.lo), y + 7, { w: 1.8 }) + L(X(o.hi), y - 7, X(o.hi), y + 7, { w: 1.8 }) + poly([[X(o.q1), y - 14], [X(o.q3), y - 14], [X(o.q3), y + 14], [X(o.q1), y + 14]], { f: F, w: 1.8 }) + L(X(o.q2), y - 14, X(o.q2), y + 14, { s: A, w: 2.4 }); (o.out || []).forEach((t) => { s += L(X(t) - 4, y - 4, X(t) + 4, y + 4, { s: A, w: 2 }) + L(X(t) - 4, y + 4, X(t) + 4, y - 4, { s: A, w: 2 }); }); [...new Set(v)].forEach((t) => { s += T(X(t), 68, r(t), { z: 12.5 }); }); if (o.names !== 0) s += [['q1', 'Q_{1}'], ['q2', 'Q_{2}'], ['q3', 'Q_{3}']].map(([k, t]) => T0(X(o[k]), 18, t, { z: 12.5, b: 1, c: k === 'q2' ? A : K })).join(''); return svg(228, 74, s); };
/** the bell curve. The part from z = a to z = b is red (null = goes on). m = [[z, label, red?]] numbers under the axis, t = text in the red part */
export const bell = (a, b, m, t = '') => { const ox = 112, oy = 84, u = 31, h = 70, f = (z) => h * Math.exp((-z * z) / 2), p = a === null ? -3.2 : a, q = b === null ? 3.2 : b; let d = `M${r1(ox + p * u)} ${oy}`; for (let i = 0; i <= 44; i++) { const z = p + ((q - p) * i) / 44; d += `L${r1(ox + z * u)} ${r1(oy - f(z))}`; } let s = P(d + `L${r1(ox + q * u)} ${oy}Z`, { f: 'var(--fr,#F6C9CD)', s: 'none' }); s += fn(f, -3.25, 3.25, ox, oy, u, 1, { w: 2 }) + L(6, oy, 218, oy, { w: 1.3 }) + L(ox, oy, ox, oy - h, { dash: true, s: G, w: 1.2 }); m.forEach(([z, l, red]) => { if (z) s += L(ox + z * u, oy, ox + z * u, oy - f(z), { s: red === 0 ? K : A, w: 1.7 }); s += lab(ox + z * u, oy + 16, l, { b: red ? 1 : 0, c: red ? A : K }); }); if (t) { const c = a === null ? (b < 0 ? b - 0.45 : Math.min(b, 0.2) - 0.35) : b === null ? a + 0.45 : (a + b) / 2; s += T(ox + c * u, oy - (Math.abs(c) > 1.6 ? 26 : Math.abs(c) > 1.1 ? 8 : 20), t, { z: 12.5, b: 1, c: A }); } return svg(224, 106, s); };
/** stem and leaf diagram: [[stem, 'leaves']] */
export const stem = (list, key) => { let s = ''; const h = 23; list.forEach(([a, b], i) => { s += T(24, 20 + i * h, String(a), { z: 15, b: 1 }) + T(48, 20 + i * h, b.split(' ').join('\u2003'), { z: 15, a: 'start' }); }); return svg(200, list.length * h + 34, s + L(36, 4, 36, list.length * h + 4, { w: 1.5 }) + T(6, list.length * h + 26, 'Key: ' + key, { z: 12.5, a: 'start', up: 1 })); };
/** a triangle from three sides (6, 5, 4), with the two compass curves */
export const ctri = () => { const u = 22, a = [22, 100], b = [22 + 6 * u, 100], x = 45 / 12, c = [22 + x * u, 100 - Math.sqrt(25 - x * x) * u], g = Math.atan2(100 - c[1], c[0] - a[0]) / D, h = Math.atan2(100 - c[1], c[0] - b[0]) / D; return svg(182, 126, poly([a, b, c], { f: F, w: 1.8 }) + arc(...a, 5 * u, g - 15, g + 15, { s: A, w: 1.4 }) + arc(...b, 4 * u, h - 17, h + 17, { s: A, w: 1.4 }) + T(14, 106, 'A', { z: 14 }) + T(b[0] + 10, 106, 'B', { z: 14 }) + T(c[0] + 1, c[1] - 9, 'C', { z: 14 }) + lab(88, 116, '6 cm') + lab(46, 58, '5 cm', { a: 'end' }) + lab(136, 60, '4 cm', { a: 'start' })); };
/** triangle OAB and the lines from its corners to the middle of the opposite sides: they meet at X */
export const meet3 = () => { const O = [20, 118], a = [74, 18], b = [196, 118], m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], l = m(a, b), k = m(O, b), n = m(O, a), x = [(O[0] + a[0] + b[0]) / 3, (O[1] + a[1] + b[1]) / 3]; return svg(214, 138, poly([O, a, b], { w: 1.8 }) + L(...O, ...l) + L(...a, ...k) + L(...b, ...n, { s: A, w: 2.2 }) + [l, k, n].map((p) => dot(...p)).join('') + dot(...x, A, 3.4) + T(10, 124, 'O', { z: 14 }) + T(72, 13, 'A', { z: 14 }) + T(205, 124, 'B', { z: 14 }) + T(l[0] + 9, l[1] - 3, 'L', { z: 14 }) + T(k[0], 134, 'M', { z: 14 }) + T(n[0] - 9, n[1], 'N', { z: 14 }) + T(x[0] + 11, x[1] - 7, 'X', { z: 14, b: 1, c: A })); };
