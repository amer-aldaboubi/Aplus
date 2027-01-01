/* Solids the student can turn. Same plan as labs.js, but `solid` gives the shapes, in a space where y goes up.
   Shapes: { face: [points], color, op }  { edge: [from, to], color, w, dash }  { square: [corner, one way, other way] } (a right angle)
           { skin: (u, v) => point, color, op, nu }  { at: point, s: label, color } */
import { num, fr } from './labs.js';

const RED = '#B3261E', GREEN = '#1C6B46', BLUE = '#1D56B0', INK = '#16235A', PURPLE = '#6A2C91', GREY = '#7C89A6';
const rng = (a, b, s = 1) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
const one = (v) => String(Math.round(v * 10) / 10).replace('-', '−');
const sq = (n) => { const r = Math.sqrt(n); return Number.isInteger(r) ? String(r) : `√{${n}} = ${num(r)}`; };
const deg = (t) => (Math.atan(t) * 180) / Math.PI;
const pi = (v) => (Math.abs(v - 1) < 1e-9 ? 'π' : (fr(v).includes('.') ? num(v) : fr(v)) + 'π'); // a number times π
const edges = (P, pairs, color = GREY, w = 1) => pairs.map(([a, b]) => ({ edge: [P[a], P[b]], color, w }));
const mid = (a, b) => a.map((x, i) => (x + b[i]) / 2);
const box = (w, d, h) => [[0, 0, 0], [w, 0, 0], [w, 0, d], [0, 0, d], [0, h, 0], [w, h, 0], [w, h, d], [0, h, d]];
const BOXE = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
const BOXF = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]];
const faces = (P, list, color = BLUE, op = 0.07) => list.map((f) => ({ face: f.map((i) => P[i]), color, op }));
/** Base corner A, along the floor to C, up to G. */
const inBox = (p) => {
  const P = box(p.w, p.d, p.h), A = P[3], C = P[1], G = P[5];
  return [...faces(P, BOXF), ...edges(P, BOXE), { face: [A, C, G], color: RED, op: 0.28 }, { edge: [A, C], color: RED, w: 2 }, { edge: [C, G], color: GREEN, w: 2 }, { edge: [A, G], color: PURPLE, w: 2 }, { square: [C, A, G], color: INK },
    { at: mid(P[3], P[2]), s: `w = ${p.w}`, color: INK }, { at: mid(P[1], P[2]), s: `d = ${p.d}`, color: INK }, { at: mid(C, G), s: `h = ${p.h}`, color: GREEN }];
};
const BOXV = [['w', rng(1, 8), 4, 'width'], ['d', rng(1, 8), 3, 'depth'], ['h', rng(1, 12), 5, 'height']];
const floor2 = (p) => p.w * p.w + p.d * p.d;

const diagonal = {
  head: 'The longest line in a box', v: BOXV, dots: [], solid: inBox,
  eq: (p) => `Longest diagonal = ${sq(floor2(p) + p.h * p.h)}`,
  say: (p) => [`The red line is on the floor. Use Pythagoras: √{${p.w}² + ${p.d}²} = ${sq(floor2(p))}`, `The green line goes straight up: ${p.h}. It makes a right angle with the red line.`, `So the purple line is √{${floor2(p)} + ${p.h * p.h}} = ${sq(floor2(p) + p.h * p.h)}`, `Shorter way: √{${p.w}² + ${p.d}² + ${p.h}²}`],
  goals: [
    { q: 'Make a box with longest diagonal 3.', ok: (p) => floor2(p) + p.h * p.h === 9, hint: 'You need three square numbers that add to 9.' }, { q: 'Make a box with longest diagonal 7.', ok: (p) => floor2(p) + p.h * p.h === 49, hint: 'You need three square numbers that add to 49. Start with 2 and 3.' },
    { q: 'w = 4 and d = 3. Make the longest diagonal 13.', ok: (p) => p.w === 4 && p.d === 3 && p.h === 12, hint: 'The red line is 5. So 5² + h² = 13².' },
  ],
};
const baseangle = {
  head: 'The angle between a line and the base', v: BOXV, dots: [],
  solid: (p) => [...inBox(p), { at: [0.24 * p.w, 0.06 * p.h, p.d - 0.24 * p.d], s: one(deg(p.h / Math.sqrt(floor2(p)))) + '°', color: PURPLE }],
  eq: (p) => `Angle = ${one(deg(p.h / Math.sqrt(floor2(p))))}°`,
  say: (p) => [`The red line is the shadow of the purple line on the floor: √{${p.w}² + ${p.d}²} = ${sq(floor2(p))}`, `In the red triangle: ${p.h} up and ${sq(floor2(p)).split(' = ')[0]} across.`, `tan x = [${p.h}//${sq(floor2(p)).split(' = ')[0]}], so x = ${one(deg(p.h / Math.sqrt(floor2(p))))}°`],
  goals: [{ q: 'w = 4 and d = 3. Make the angle 45°.', ok: (p) => p.w === 4 && p.d === 3 && p.h === 5, from: { h: 2 }, hint: 'At 45° the line goes up as much as it goes across.' }, { q: 'Make the angle more than 75°.', ok: (p) => p.h / Math.sqrt(floor2(p)) > Math.tan(75 * Math.PI / 180), hint: 'Make the box tall, and make the floor small.' }, { q: 'Make the angle less than 10°.', ok: (p) => p.h / Math.sqrt(floor2(p)) < Math.tan(10 * Math.PI / 180), hint: 'Make the box low, and make the floor big.' }],
};

const WHICH = ['face', 'edge'];
const pyramid = {
  head: 'Angles in a pyramid', dots: [], v: [['b', [2, 4, 6, 8], 6, 'side of the square base'], ['h', rng(1, 8), 4, 'height'], ['to', WHICH, 'face', 'sloping face or sloping edge']],
  solid: (p) => {
    const a = p.b / 2, P = [[-a, 0, -a], [a, 0, -a], [a, 0, a], [-a, 0, a], [0, p.h, 0]], O = [0, 0, 0], M = p.to === 'face' ? [0, 0, a] : P[2];
    return [...faces(P, [[0, 1, 2, 3], [0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), ...edges(P, [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]]), { face: [O, M, P[4]], color: RED, op: 0.3 }, { edge: [O, M], color: RED, w: 2 }, { edge: [O, P[4]], color: GREEN, w: 2 }, { edge: [M, P[4]], color: PURPLE, w: 2 }, { square: [O, M, P[4]], color: INK },
      { at: [0, p.h / 2, 0], s: `h = ${p.h}`, color: GREEN }, { at: M, s: p.to === 'face' ? 'M' : 'C', color: INK }, { at: [0, 0, -a], s: `b = ${p.b}`, color: INK }];
  },
  eq: (p) => `Angle = ${one(deg(p.h / (p.to === 'face' ? p.b / 2 : p.b / Math.SQRT2)))}°`,
  say: (p) => (p.to === 'face' ? [`A sloping FACE: use M, the middle of the side. Centre to M = ${p.b} ÷ 2 = ${p.b / 2}`, `${p.h} up and ${p.b / 2} across: tan θ = [${p.h}//${p.b / 2}]`, `θ = ${one(deg(p.h / (p.b / 2)))}°`] : [`A sloping EDGE: use C, the corner. Centre to C = √{${p.b / 2}² + ${p.b / 2}²} = ${sq(p.b * p.b / 2)}`, `${p.h} up and √{${p.b * p.b / 2}} across: tan θ = [${p.h}//√{${p.b * p.b / 2}}]`, `θ = ${one(deg(p.h / (p.b / Math.SQRT2)))}°`]),
  goals: [{ q: 'b = 6. Show the triangle for the angle between a sloping edge and the base.', ok: (p) => p.to === 'edge' && p.b === 6, hint: 'An edge starts at a corner of the base.' }, { q: 'Make the angle between a sloping face and the base 45°.', ok: (p) => p.to === 'face' && p.h === p.b / 2, hint: 'At 45° the height is the same as centre to M.' }],
};

const AXH = (t) => (t * Math.PI) / 180;
const OPEN = ['open', rng(0, 100, 10), 40, 'slide to open it', '%'];
const net = {
  tab: 'Box', head: 'Open the box', dots: [], v: [OPEN, ['w', rng(1, 6), 5, 'width'], ['d', rng(1, 6), 3, 'depth'], ['h', rng(1, 6), 4, 'height']],
  solid: ({ open, w, d, h }) => {
    const t = AXH(open * 0.9), c = Math.cos(t), s = Math.sin(t), c2 = Math.cos(2 * t), s2 = Math.sin(2 * t), up = (y, z0, dir) => [y * c, z0 + dir * y * s];
    const q = (x, [y, z]) => [x, y, z], F = (pts, color) => [{ face: pts, color, op: 0.42 }, ...pts.map((a, i) => ({ edge: [a, pts[(i + 1) % 4]], color: GREY, w: 1 }))];
    const bt = up(h, 0, -1), top = [bt[0] + d * s2, bt[1] + d * c2], m = (l) => l[0].map((_, i) => l.reduce((n, a) => n + a[i], 0) / 4);
    const A = [[0, 0, 0], [w, 0, 0], [w, 0, d], [0, 0, d]], T = [q(0, bt), q(w, bt), q(w, top), q(0, top)], Fr = [[0, 0, d], [w, 0, d], q(w, up(h, d, 1)), q(0, up(h, d, 1))], Bk = [[0, 0, 0], [w, 0, 0], q(w, bt), q(0, bt)];
    const L = [[0, 0, 0], [0, 0, d], [-h * s, h * c, d], [-h * s, h * c, 0]], R = [[w, 0, 0], [w, 0, d], [w + h * s, h * c, d], [w + h * s, h * c, 0]];
    return [...F(A, BLUE), ...F(T, BLUE), ...F(Fr, RED), ...F(Bk, RED), ...F(L, GREEN), ...F(R, GREEN), ...(open > 60 ? [[T, `${w} × ${d}`, BLUE], [A, `${w} × ${d}`, BLUE], [Fr, `${w} × ${h}`, RED], [Bk, `${w} × ${h}`, RED], [L, `${d} × ${h}`, GREEN], [R, `${d} × ${h}`, GREEN]].map(([f, a, k]) => ({ at: m(f), s: a, color: k })) : [{ at: [w / 2, 0, d], s: `w = ${w}`, color: INK }, { at: [w, 0, d / 2], s: `d = ${d}`, color: INK }, { at: [0, h / 2, d], s: `h = ${h}`, color: INK }])];
  },
  eq: ({ w, d, h }) => `Surface area = ${2 * (w * d + w * h + d * h)}`,
  say: ({ w, d, h }) => [`Top and bottom (blue): 2 × ${w} × ${d} = ${2 * w * d}`, `Front and back (red): 2 × ${w} × ${h} = ${2 * w * h}`, `Left and right (green): 2 × ${d} × ${h} = ${2 * d * h}`, `Add them: ${2 * w * d} + ${2 * w * h} + ${2 * d * h} = ${2 * (w * d + w * h + d * h)}`],
  goals: [{ q: 'Make a cube with surface area 54.', ok: (p) => p.w === 3 && p.d === 3 && p.h === 3, hint: 'A cube has 6 equal squares. 54 ÷ 6 = 9.' }, { q: 'w = 4 and d = 3. Make the surface area 52.', ok: (p) => p.w === 4 && p.d === 3 && p.h === 2, hint: 'Top and bottom take 24. So 8h + 6h = 52 − 24.' }],
};
const tin = {
  tab: 'Cylinder', head: 'Open the tin', dots: [], v: [OPEN, ['r', rng(1, 4), 2, 'radius'], ['h', rng(1, 8), 5, 'height']],
  solid: ({ open, r, h }) => {
    const t = Math.min(open / 100, 0.999), R = r / (1 - t), a = AXH(open * 0.9), N = 2 * Math.PI;
    const side = (u, v) => { const s = (u - 0.5) * N * r, f = s / R; return [R * Math.sin(f), h * v, r - R * (1 - Math.cos(f))]; };
    const lid = (y, dir) => (u, v) => { const x = r * v * Math.cos(N * u), k = r * v * Math.sin(N * u) - r; return [x, y - dir * k * Math.sin(a), r + k * Math.cos(a)]; }; // k: from the point where it is joined
    const rim = (f) => Array.from({ length: 36 }, (_, i) => ({ edge: [f(i / 36, 1), f((i + 1) / 36, 1)], color: GREY, w: 0.8 })), T = lid(h, 1), B = lid(0, -1);
    return [{ skin: side, color: RED, op: 0.45, nu: 60 }, { skin: T, color: BLUE, op: 0.45, nu: 40 }, { skin: B, color: BLUE, op: 0.45, nu: 40 }, ...rim(T), ...rim(B), ...rim((u) => side(u, 0)), ...rim((u) => side(u, 1)), { edge: [side(0, 0), side(0, 1)], color: GREY, w: 1 }, { edge: [side(1, 0), side(1, 1)], color: GREY, w: 1 },
      { at: side(0.5, 0.5), s: open > 60 ? `2π × ${r} by ${h}` : `h = ${h}`, color: RED }, { at: T(0, 0), s: open > 60 ? `π × ${r}²` : `r = ${r}`, color: BLUE }];
  },
  eq: ({ r, h }) => `Surface area = ${2 * r * (r + h)}π`,
  say: ({ r, h }) => [`Two circles (blue): 2 × π × ${r}² = ${2 * r * r}π`, `The curved side (red) opens into a rectangle. Its long side goes round the circle: 2 × π × ${r} = ${2 * r}π`, `Rectangle: ${2 * r}π × ${h} = ${2 * r * h}π`, `Add them: ${2 * r * r}π + ${2 * r * h}π = ${2 * r * (r + h)}π`],
  goals: [{ q: 'Make a tin with curved side 12π and radius 3.', ok: (p) => p.r === 3 && p.h === 2, hint: '2πrh = 12π and r = 3.' }, { q: 'Make a tin with total surface area 32π and radius 2.', ok: (p) => p.r === 2 && p.h === 6, hint: 'The two circles take 8π. So the curved side is 24π.' }],
};

const prism = {
  head: 'Volume of a prism', dots: [], v: [['a', rng(1, 6), 3, 'height of the triangle'], ['b', rng(1, 6), 4, 'base of the triangle'], ['l', rng(1, 10), 5, 'length of the prism']],
  solid: ({ a, b, l }) => {
    const P = [[0, 0, 0], [b, 0, 0], [0, a, 0], [0, 0, -l], [b, 0, -l], [0, a, -l]];
    return [...faces(P, [[3, 4, 5], [0, 1, 4, 3], [0, 2, 5, 3], [1, 2, 5, 4]], BLUE, 0.1), { face: [P[0], P[1], P[2]], color: RED, op: 0.45 }, ...edges(P, [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]]), ...rng(1, l - 1).flatMap((k) => edges([[0, 0, -k], [b, 0, -k], [0, a, -k]], [[0, 1], [1, 2], [2, 0]], '#E0A6A2', 0.5)), { square: [P[0], P[1], P[2]], color: INK },
      { at: mid(P[0], P[2]), s: `a = ${a}`, color: RED }, { at: mid(P[0], P[1]), s: `b = ${b}`, color: RED }, { at: mid(P[1], P[4]), s: `l = ${l}`, color: GREEN }];
  },
  eq: ({ a, b, l }) => `Volume = ${num(a * b * l / 2)}`,
  say: ({ a, b, l }) => [`The end is the red triangle: [1//2] × ${b} × ${a} = ${num(a * b / 2)}`, `The same triangle goes all the way along. Length = ${l}.`, `Volume = ${num(a * b / 2)} × ${l} = ${num(a * b * l / 2)}`],
  goals: [{ q: 'Keep the triangle. Make the volume 60.', ok: (p) => p.a === 3 && p.b === 4 && p.l === 10, hint: 'The area of the end is 6. So 6 × l = 60.' }, { q: 'Make a prism with end area 10 and volume 80.', ok: (p) => p.a * p.b === 20 && p.l === 8, hint: 'For area 10 you need a × b = 20.' }],
};
const disk = (r, y) => (u, v) => [r * v * Math.cos(2 * Math.PI * u), y, r * v * Math.sin(2 * Math.PI * u)];
const ring = (r, y, color = GREY) => Array.from({ length: 40 }, (_, i) => ({ edge: [disk(r, y)(i / 40, 1), disk(r, y)((i + 1) / 40, 1)], color, w: 0.8 }));
const cone = {
  head: 'Inside a cone', dots: [], v: [['r', rng(1, 6), 3, 'radius'], ['h', rng(1, 12), 4, 'straight height']],
  solid: ({ r, h }) => { const O = [0, 0, 0], E = [r, 0, 0], T = [0, h, 0]; return [{ skin: (u, v) => { const [x, , z] = disk(r * v, 0)(u, 1); return [x, h * (1 - v), z]; }, color: BLUE, op: 0.2, nu: 48 }, { skin: disk(r, 0), color: BLUE, op: 0.15, nu: 48 }, ...ring(r, 0), { face: [O, E, T], color: RED, op: 0.35 }, { edge: [O, E], color: RED, w: 2 }, { edge: [O, T], color: GREEN, w: 2 }, { edge: [E, T], color: PURPLE, w: 2 }, { square: [O, E, T], color: INK }, { at: mid(O, E), s: `r = ${r}`, color: RED }, { at: mid(O, T), s: `h = ${h}`, color: GREEN }, { at: mid(E, T), s: 'l', color: PURPLE }]; },
  eq: ({ r, h }) => `l = ${sq(r * r + h * h)}`,
  say: ({ r, h }) => { const n = r * r + h * h, l = Math.sqrt(n), L = Number.isInteger(l) ? l : `√{${n}}`; return [`The sloping side l comes from Pythagoras: √{${r}² + ${h}²} = ${sq(n)}`, `Volume uses the straight height: [1//3]πr²h = [1//3] × π × ${r}² × ${h} = ${pi(r * r * h / 3)}`, `The curved surface uses l: πrl = π × ${r} × ${L}${Number.isInteger(l) ? ` = ${r * l}π` : ''}`]; },
  goals: [{ q: 'Make a cone with sloping side 13.', ok: (p) => p.r === 5 && p.h === 12, hint: 'Find two square numbers that add to 169.' }, { q: 'Make a cone with volume 12π and radius 2.', ok: (p) => p.r === 2 && p.h === 9, hint: '[1//3] × 2² × h = 12' }, { q: 'Make a cone with curved surface 60π.', ok: (p) => p.r === 6 && p.h === 8, hint: 'r × l = 60. Try r = 6.' }],
};
const frustum = {
  head: 'Cut the top off a cone', dots: [], v: [['cut', [2, 4, 6, 8, 10], 4, 'height of the small cone']],
  solid: ({ cut }) => { const H = 12, R = 6, r = cut / 2, y = H - cut; return [{ skin: (u, v) => { const k = r + (R - r) * v, [x, , z] = disk(k, 0)(u, 1); return [x, H - 2 * k, z]; }, color: BLUE, op: 0.32, nu: 48 }, { skin: disk(R, 0), color: BLUE, op: 0.2, nu: 48 }, { skin: disk(r, y), color: BLUE, op: 0.4, nu: 48 }, ...ring(R, 0), ...ring(r, y), { skin: (u, v) => { const [x, , z] = disk(r * v, 0)(u, 1); return [x, H - 2 * r * v + 1, z]; }, color: RED, op: 0.4, nu: 48 }, ...ring(r, y + 1, RED), { edge: [[0, 0, 0], [R, 0, 0]], color: INK, w: 1 }, { at: [R / 2, 0, 0], s: '6', color: INK }, { edge: [[0, y, 0], [r, y, 0]], color: RED, w: 1 }, { at: [r, y + 1, 0], s: fr(r), color: RED }, { at: [0, y / 2, 0], s: 'frustum', color: BLUE }]; },
  eq: ({ cut }) => `Frustum = ${pi(144 - cut ** 3 / 12)}`,
  say: ({ cut }) => [`The big cone has radius 6 and height 12: [1//3] × π × 6² × 12 = 144π`, `The small red cone has height ${cut}. That is [${cut}//12] of 12, so its radius is [${cut}//12] of 6 = ${cut / 2}.`, `Small cone: [1//3] × π × ${cut / 2}² × ${cut} = ${pi(cut ** 3 / 12)}`, `Big − small: 144π − ${pi(cut ** 3 / 12)} = ${pi(144 - cut ** 3 / 12)}`],
  goals: [{ q: 'Cut the cone so that the frustum has volume 126π.', ok: (p) => p.cut === 6, hint: '144π − 126π = 18π. Which small cone has volume 18π?' }, { q: 'The small cone is [1//216] of the big cone. Where is the cut?', ok: (p) => p.cut === 2, hint: 'The volume scale factor is 6³ = 216. So the length scale factor is 6.' }],
};

const TURN = ['turn', rng(0, 360, 30), 90, 'slide to turn it', '°'];
const spin = (f, axis, n) => (u, v) => { const a = AXH(n * u), [s, r] = f(v); return axis === 'x' ? [s, r * Math.cos(a), r * Math.sin(a)] : [r * Math.cos(a), s, r * Math.sin(a)]; };
const wire = (f, color) => Array.from({ length: 24 }, (_, i) => ({ edge: [f(i / 24), f((i + 1) / 24)], color, w: 1.6 }));
const aboutx = {
  head: 'Turn y = 2√x about the x-axis', dots: [], v: [TURN, ['b', rng(1, 4), 4, 'where the area stops']],
  solid: ({ turn, b }) => { const g = (v) => [b * v * v, 2 * Math.sqrt(b) * v], flat = (a) => ({ skin: (u, v) => { const [x, y] = g(u), c = AXH(a); return [x, y * v * Math.cos(c), y * v * Math.sin(c)]; }, color: RED, op: 0.45, nu: 24 }), R = 2 * Math.sqrt(b); return [flat(0), ...wire((v) => [g(v)[0], g(v)[1], 0], RED), { edge: [[-0.8, 0, 0], [5.4, 0, 0]], color: INK, w: 1.2 }, { edge: [[0, -4.4, 0], [0, 4.8, 0]], color: GREY, w: 0.8 }, { at: [5.7, 0, 0], s: 'x', color: INK }, { at: [0, 5.1, 0], s: 'y', color: INK }, { at: [b, 0, 0], s: String(b), color: INK }, ...(turn ? [flat(turn), { skin: spin(g, 'x', turn), color: BLUE, op: 0.3, nu: 48 }, { skin: (u, v) => { const a = AXH(turn * u); return [b, R * v * Math.cos(a), R * v * Math.sin(a)]; }, color: BLUE, op: 0.3, nu: 40 }] : [])]; },
  eq: ({ turn, b }) => `${turn === 360 ? 'Volume' : `After ${turn}°: volume`} = ${turn ? pi(2 * b * b * turn / 360) : 0}`,
  say: ({ b }) => ['Every height y becomes the radius of a circle. Its area is πy².', 'Square y: (2√x)² = 4x', `Volume = π int{0//${b}} 4x dx = π × 2 × ${b}² = ${2 * b * b}π for a full turn of 360°`],
  goals: [{ q: 'Make the full solid with volume 18π.', ok: (p) => p.turn === 360 && p.b === 3, hint: '2b² = 18, and turn it all the way round.' }, { q: 'b = 4. Turn it only half way. What is the volume?', ok: (p) => p.turn === 180 && p.b === 4, from: { turn: 90 }, hint: 'Half of 360° is 180°.' }],
};
const abouty = {
  head: 'Turn y = x² about the y-axis', dots: [], v: [TURN, ['d', rng(1, 6), 4, 'where the area stops']],
  solid: ({ turn, d }) => { const g = (v) => [d * v * v, Math.sqrt(d) * v], flat = (a) => ({ skin: (u, v) => { const [y, x] = g(u), c = AXH(a); return [x * v * Math.cos(c), y, x * v * Math.sin(c)]; }, color: RED, op: 0.45, nu: 24 }), R = Math.sqrt(d); return [flat(0), ...wire((v) => [g(v)[1], g(v)[0], 0], RED), { edge: [[0, -0.6, 0], [0, 7, 0]], color: INK, w: 1.2 }, { edge: [[-2.8, 0, 0], [3.1, 0, 0]], color: GREY, w: 0.8 }, { at: [3.4, 0, 0], s: 'x', color: INK }, { at: [0, 7.3, 0], s: 'y', color: INK }, { at: [0, d, 0], s: String(d), color: INK }, ...(turn ? [flat(turn), { skin: spin(g, 'y', turn), color: BLUE, op: 0.3, nu: 48 }, { skin: (u, v) => { const a = AXH(turn * u); return [R * v * Math.cos(a), d, R * v * Math.sin(a)]; }, color: BLUE, op: 0.3, nu: 40 }] : [])]; },
  eq: ({ turn, d }) => `${turn === 360 ? 'Volume' : `After ${turn}°: volume`} = ${turn ? pi(d * d * turn / 720) : 0}`,
  say: ({ d }) => ['Now the radius is x. The area of each circle is πx².', 'The curve is y = x², so x² = y.', `Use the y numbers, from 0 to ${d}: π int{0//${d}} y dy = π × [${d}²//2] = ${pi(d * d / 2)} for a full turn of 360°`],
  goals: [{ q: 'Make the full solid with volume 18π.', ok: (p) => p.turn === 360 && p.d === 6, hint: '[d²//2] = 18, and turn it all the way round.' }, { q: 'Make the full solid with volume 2π.', ok: (p) => p.turn === 360 && p.d === 2, hint: '[d²//2] = 2, and turn it all the way round.' }],
};

export const SOLIDS = { diagonal, baseangle, pyramid, net, tin, prism, cone, frustum, aboutx, abouty };
