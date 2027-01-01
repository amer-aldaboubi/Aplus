/* Graphs the student can move. One entry for each lab; LAB_OF in map.js says which idea opens which lab.
   v: the letters, [name, allowed values, start value, short meaning]
   f: the curve for the values p. given: a fixed curve that is always there. ghost: the thin grey curve we start from.
   dots: [where the dot is, what the letters become when it is dragged]
   more: extra lines, points and labels. eq: the equation. say: short sentences for the values p.
   goals: values to match, or { q, ok, say } for a question. hint: what to do first. */
export const num = (v) => String(Math.round(v * 100) / 100).replace('-', '−');
/** A whole number, or halves and thirds as a fraction. */
export const fr = (v) => {
  if (typeof v === 'string') return v;
  for (const d of [1, 2, 3]) { const n = v * d; if (Math.abs(n - Math.round(n)) < 1e-9) { const a = Math.abs(Math.round(n)); return (n < -1e-9 ? '−' : '') + (d === 1 ? a : `[${a}//${d}]`); } }
  return num(v);
};
const plus = (v) => (v > 0 ? ' + ' + fr(v) : v < 0 ? ' − ' + fr(-v) : '');
const co = (v, x) => (v === 1 ? x : v === -1 ? '−' + x : fr(v) + x); // a number in front of x
const line = (m, c) => 'y = ' + (m === 0 ? fr(c) : co(m, 'x') + plus(c));
const rng = (a, b, s = 1) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => a + i * s);
const brac = (v) => (v ? `(x${plus(v)})` : 'x');
const RED = '#B3261E', GREEN = '#1C6B46', INK = '#16235A', GREY = '#8792AB';
const seg = (p1, p2, color, dash) => ({ seg: [p1, p2], color, dash });
const through = (m, x, y, color, dash) => ({ ray: [m, x, y], color, dash }); // a long line with gradient m through (x, y)
const txt = (at, s, color = INK) => ({ at, s, color });
const pt = (at, color = INK) => ({ pt: at, color });
const ticks = (l, f = num) => l.map((v) => [v, f(v)]);
const NUMX = ticks([-4, -2, 2, 4]), NUMY = ticks([-4, -2, 2, 4]);

const sine = {
  head: 'y = a sin x + b', view: [-30, 385, -6, 6], xt: ticks([90, 180, 270, 360], (v) => v + '°'), yt: NUMY, gx: 30, dom: [0, 360],
  v: [['a', rng(-3, 3), 1, 'how far from the middle line'], ['b', rng(-2, 2), 0, 'the middle line, up or down']],
  ghost: (x) => Math.sin(x * Math.PI / 180), f: (p) => (x) => p.a * Math.sin(x * Math.PI / 180) + p.b,
  dots: [[(p) => [90, p.a + p.b], (x, y, p) => ({ a: y - p.b })], [(p) => [180, p.b], (x, y) => ({ b: y })]],
  more: (p) => [seg([0, p.b], [360, p.b], GREEN, 1), p.a && seg([90, p.b], [90, p.a + p.b], RED), p.a && txt([106, p.b + p.a / 2], 'a', RED), txt([205, p.b + (p.a < 0 ? -0.8 : 0.8)], 'b', GREEN)],
  eq: (p) => 'y = ' + (p.a ? co(p.a, ' sin x').trim().replace('− ', '−') + plus(p.b) : fr(p.b)),
  say: (p) => [`The middle line is y = ${num(p.b)}. So b = ${num(p.b)}.`, `The curve goes ${Math.abs(p.a)} above it and ${Math.abs(p.a)} below it${p.a < 0 ? '. It goes down first, so a is negative' : ''}. So a = ${num(p.a)}.`, `Highest ${num(p.b + Math.abs(p.a))}, lowest ${num(p.b - Math.abs(p.a))}.`],
  goals: [{ a: 2, b: 1 }, { a: 3, b: -1 }, { a: 1, b: 2 }, { a: -2, b: 1 }], find: 'a and b',
  hint: 'First find the middle line: it is halfway between the highest and the lowest point. That is b. Then count up to the top. That is a.',
};

const cosine = {
  head: 'y = a cos bx + c', view: [-0.55, 6.75, -6, 6], xt: [[Math.PI / 2, '½π'], [Math.PI, 'π'], [1.5 * Math.PI, '1½π'], [2 * Math.PI, '2π']], yt: NUMY, gx: Math.PI / 4, dom: [0, 2 * Math.PI],
  v: [['a', rng(-3, 3).filter((x) => x), 1, 'how far from the middle line'], ['b', [1, 2, 3], 1, 'waves from 0 to 2π'], ['c', rng(-2, 2), 0, 'the middle line, up or down']],
  ghost: Math.cos, f: (p) => (x) => p.a * Math.cos(p.b * x) + p.c,
  dots: [[(p) => [0, p.a + p.c], (x, y, p) => ({ a: y - p.c })], [(p) => [Math.PI / 2 / p.b, p.c], (x, y) => ({ c: y })]],
  more: (p) => [seg([0, p.c], [2 * Math.PI, p.c], GREEN, 1), seg([0, p.c], [0, p.a + p.c], RED)],
  eq: (p) => 'y = ' + co(p.a, 'cos ' + (p.b > 1 ? p.b : '') + 'x').replace(/(\d)cos/, '$1 cos') + plus(p.c),
  say: (p) => [`The middle line is y = ${num(p.c)}. So c = ${num(p.c)}.`, `The curve goes ${Math.abs(p.a)} above it and ${Math.abs(p.a)} below it${p.a < 0 ? '. It starts at the bottom, so a is negative' : ''}. So a = ${num(p.a)}.`, `There ${p.b > 1 ? 'are ' + p.b + ' waves' : 'is 1 wave'} from 0 to 2π. So b = ${p.b}, and one wave is ${p.b === 1 ? '2π' : p.b === 2 ? 'π' : '[2π//3]'} long.`, `Greatest value ${num(p.c + Math.abs(p.a))}, least value ${num(p.c - Math.abs(p.a))}.`],
  goals: [{ a: 3, b: 1, c: -1 }, { a: 2, b: 2, c: 0 }, { a: 2, b: 3, c: 1 }, { a: -3, b: 2, c: 1 }], find: 'a, b and c',
  hint: 'The middle line gives c. Count from it to the top: that is a. Count the waves from 0 to 2π: that is b.',
};

const straight = {
  head: 'y = mx + c', view: [-6, 6, -8, 8], xt: NUMX, yt: ticks([-6, -4, -2, 2, 4, 6]),
  v: [['m', rng(-3, 3, 0.5), 1, 'the gradient: how steep'], ['c', rng(-4, 4), 0, 'where it crosses the y-axis']],
  f: (p) => (x) => p.m * x + p.c,
  dots: [[(p) => [1, p.m + p.c], (x, y, p) => ({ m: y - p.c })], [(p) => [0, p.c], (x, y) => ({ c: y })]],
  more: (p) => [seg([0, p.c], [1, p.c], GREY), p.m && seg([1, p.c], [1, p.m + p.c], RED), txt([0.5, p.c + (p.m < 0 ? 0.7 : -0.7)], '1', '#4C5985'), p.m && txt([1.45, p.c + p.m / 2], 'm', RED)],
  eq: (p) => line(p.m, p.c),
  say: (p) => [`The line crosses the y-axis at ${num(p.c)}. So c = ${num(p.c)}.`, p.m ? `Go 1 to the right. The line goes ${p.m > 0 ? 'up' : 'down'} ${fr(Math.abs(p.m))}. So m = ${fr(p.m)}.` : 'The line is flat. So m = 0.'],
  goals: [{ m: 2, c: 1 }, { m: -1, c: 3 }, { m: 0.5, c: -2 }, { m: -2, c: -1 }], find: 'the equation of',
  hint: 'Look at the y-axis first. Where the dashed line crosses it is c. Then go 1 to the right and count up or down: that is m.',
};

const perp = {
  head: 'Parallel and perpendicular', view: [-5, 5, -5, 5], square: 1, xt: NUMX, yt: NUMY,
  v: [['m', rng(-3, 3, 0.5), 1, 'the gradient of your line']],
  f: (p) => (x) => p.m * x,
  given: (g) => ({ f: (x) => ((g && g.line) || 2) * x + 1, s: 'dashed line' }),
  dots: [[(p) => [1, p.m], (x, y) => ({ m: y })]],
  eq: (p) => line(p.m, 0),
  say: (p, g) => { const n = (g && g.line) || 2, k = n * p.m; return [`The dashed line is ${line(n, 1)}. Its gradient is ${fr(n)}.`, `Multiply the two gradients: ${fr(n)} × ${p.m < 0 ? '(' + fr(p.m) + ')' : fr(p.m)} = ${fr(k)}`, k === -1 ? 'The answer is −1. The lines are perpendicular: they meet at 90°.' : n === p.m ? 'The gradients are equal. The lines are parallel: they never meet.' : 'The gradients are not equal, and the answer is not −1. So the lines are not parallel and not perpendicular.']; },
  goals: [
    { line: 2, q: 'Make your line parallel to y = 2x + 1.', ok: (p) => p.m === 2 }, { line: 2, q: 'Make your line perpendicular to y = 2x + 1.', ok: (p) => p.m === -0.5 },
    { line: -1, q: 'Make your line perpendicular to y = −x + 1.', ok: (p) => p.m === 1, from: { m: 0 } }, { line: 0.5, q: 'Make your line perpendicular to y = [1//2]x + 1.', ok: (p) => p.m === -2 },
  ],
  hint: 'Parallel: the same gradient. Perpendicular: turn the gradient upside down and change its sign.',
};

const square = {
  head: 'y = (x + p)² + q', view: [-6, 6, -6, 8], xt: NUMX, yt: ticks([-4, -2, 2, 4, 6]),
  v: [['p', rng(-4, 4), 0, 'moves it left or right'], ['q', rng(-4, 4), 0, 'moves it up or down']],
  ghost: (x) => x * x, f: (p) => (x) => (x + p.p) ** 2 + p.q,
  dots: [[(p) => [-p.p, p.q], (x, y) => ({ p: -x, q: y })]],
  more: (p) => [txt([-p.p + (p.p > 1 ? 1.5 : 0), p.q - 1], `(${num(-p.p)}, ${num(p.q)})`, RED)],
  eq: (p) => 'y = ' + (p.p ? brac(p.p) + '²' : 'x²') + plus(p.q),
  say: (p) => [p.p ? `The bracket is 0 when x = ${num(-p.p)}. Look: the sign changes.` : 'x² is 0 when x = 0.', `Then y = ${num(p.q)}. So the lowest point is (${num(-p.p)}, ${num(p.q)}).`, `Without the bracket it is y = x²${p.p ? (p.p > 0 ? ' + ' : ' − ') + Math.abs(2 * p.p) + 'x' : ''}${plus(p.p * p.p + p.q)}.`],
  goals: [{ p: -2, q: 1 }, { p: 3, q: -2 }, { p: -1, q: -4 }, { p: 1, q: 3 }], find: 'p and q',
  hint: 'Read the lowest point of the dashed curve. Its y is q. Its x is p with the other sign.',
};

const square2 = {
  ...square, head: 'y = a(x + p)² + q', view: [-6, 6, -8, 8], yt: ticks([-6, -4, -2, 2, 4, 6]),
  v: [['a', [-2, -1, 1, 2], 1, 'U or ∩, and how steep'], ...square.v],
  f: (p) => (x) => p.a * (x + p.p) ** 2 + p.q,
  more: (p) => [txt([-p.p + (p.p > 1 ? 1.5 : 0), p.q + (p.a > 0 ? -1.1 : 1.1)], `(${num(-p.p)}, ${num(p.q)})`, GREEN)], dotc: GREEN,
  eq: (p) => 'y = ' + co(p.a, p.p ? brac(p.p) + '²' : 'x²') + plus(p.q),
  say: (p) => [p.a > 0 ? 'a is positive, so the shape is U. It has a least value.' : 'a is negative, so the shape is ∩. It has a greatest value.', `The ${p.a > 0 ? 'least' : 'greatest'} value is q = ${num(p.q)}. It happens when x = ${num(-p.p)}.`],
  goals: [{ a: 1, p: -2, q: 3 }, { a: -1, p: 1, q: 4 }, { a: 2, p: -3, q: -4 }, { a: -2, p: -1, q: 2 }], find: 'a, p and q',
  hint: 'Turning point first: its y is q, its x is p with the other sign. Then go 1 to the right of it. How far up or down does the curve go? That is a.',
};

const shape = (x) => x ** 3 - 3 * x; // highest point (−1, 2), lowest point (1, −2)
const move = {
  head: 'y = kf(x + a) + b', view: [-6, 6, -8, 8], xt: NUMX, yt: ticks([-6, -4, -2, 2, 4, 6]), dom: (p) => [-2.1 - p.a, 2.1 - p.a],
  v: [['a', rng(-3, 3), 0, 'inside the bracket'], ['b', rng(-3, 3), 0, 'added at the end'], ['k', [-1, 1, 2], 1, 'in front of f']],
  ghost: shape, gdom: [-2.1, 2.1], f: (p) => (x) => p.k * shape(x + p.a) + p.b,
  dots: [[(p) => [-1 - p.a, 2 * p.k + p.b], (x, y, p) => ({ a: -1 - x, b: y - 2 * p.k })]],
  more: (p) => [pt([-1, 2], GREY), txt([-1.5, 2.7], 'A', '#4C5985'), (p.a || p.b || p.k !== 1) && seg([-1, 2], [-1 - p.a, 2 * p.k + p.b], RED, 1)],
  eq: (p) => 'y = ' + (p.k === 2 ? '2' : p.k < 0 ? '−' : '') + 'f(' + (p.a ? 'x' + plus(p.a) : 'x') + ')' + plus(p.b),
  say: (p) => [
    p.k === 2 && 'The 2 in front: every y is multiplied by 2. The x stays the same.', p.k < 0 && 'The minus in front: every y changes its sign. The curve is reflected in the x-axis.',
    p.a && `${fr(p.a).replace(/^(\d)/, '+ $1').replace('−', '− ')} inside the bracket: move ${Math.abs(p.a)} to the ${p.a > 0 ? 'LEFT' : 'RIGHT'}. It is the other way from the sign.`, p.b && `${p.b > 0 ? '+' : '−'} ${Math.abs(p.b)} at the end: move ${Math.abs(p.b)} ${p.b > 0 ? 'up' : 'down'}.`,
    `The point A (−1, 2) goes to (${num(-1 - p.a)}, ${num(2 * p.k + p.b)}).`].filter(Boolean),
  goals: [{ a: 0, b: 3, k: 1 }, { a: 2, b: 0, k: 1 }, { a: 0, b: 0, k: 2 }, { a: 0, b: 0, k: -1 }, { a: -3, b: -2, k: 1 }], find: 'the equation of',
  hint: 'Is the dashed curve the same size as the grey one? Then it only moved. Count how far the highest point went across and up. Is it taller or upside down? Change k first.',
};

const two = (k, c) => { const d = 1 + k + 3; if (d < 0) return []; const r = Math.sqrt(d); return r ? [1 - r, 1 + r] : [1]; };
const solve = {
  head: 'Solve with a line y = k', view: [-4, 6, -6, 8], xt: NUMX, yt: ticks([-4, -2, 2, 4, 6]),
  v: [['k', rng(-5, 6), 0, 'the height of the line']],
  given: () => ({ f: (x) => x * x - 2 * x - 3, solid: 1 }), f: (p) => () => p.k, fc: RED,
  dots: [[(p) => [-3, p.k], (x, y) => ({ k: y })]],
  more: (p) => two(p.k).flatMap((x) => [pt([x, p.k], GREEN), seg([x, p.k], [x, 0], GREEN, 1)]),
  eq: (p) => `x² − 2x − 3 = ${num(p.k)}`,
  say: (p) => { const r = two(p.k), ex = r.every((x) => Math.abs(x - Math.round(x)) < 1e-9); const s = (x) => (Math.round(x * 10) / 10).toFixed(ex ? 0 : 1).replace('-', '−'); return [`The curve is y = x² − 2x − 3. The line is y = ${num(p.k)}.`, r.length === 2 ? `They cross 2 times. Go to the x-axis: x = ${s(r[0])} or x = ${s(r[1])}${ex ? '' : ' (1 decimal place)'}.` : r.length ? 'The line touches the curve once: x = 1. One solution.' : 'They never meet. So there is no solution.']; },
  goals: [
    { q: 'Solve x² − 2x − 3 = 5', ok: (p) => p.k === 5 }, { q: 'Solve x² − 2x − 5 = 0', ok: (p) => p.k === 2, hint: 'You have the curve y = x² − 2x − 3. Add 2 to both sides, so the left side is the same as the curve: x² − 2x − 3 = 2.' },
    { q: 'x² − 2x − 3 = k has only one solution. Find k.', ok: (p) => p.k === -4, hint: 'The line must touch the curve at one point only.' }, { q: 'Find a value of k so that x² − 2x − 3 = k has no solution.', ok: (p) => p.k < -4, hint: 'The line must not meet the curve at all.' },
  ],
  hint: 'The left side is the curve. So the right side is the height of the line.',
};

const par = (x) => x * x - 2 * x;
const tangent = {
  head: 'The gradient at one point', view: [-3, 5, -4, 9], xt: NUMX, yt: ticks([-2, 2, 4, 6, 8]),
  v: [['x', rng(-1, 3, 0.5), 2, 'where you are on the curve']],
  given: () => ({ f: par, solid: 1 }), noline: 1,
  dots: [[(p) => [p.x, par(p.x)], (x) => ({ x })]],
  more: (p) => { const m = 2 * p.x - 2, y = par(p.x); return [through(m, p.x, y, RED), seg([p.x, y], [p.x + 1, y], GREY), m && seg([p.x + 1, y], [p.x + 1, y + m], GREEN)]; },
  eq: (p) => `At x = ${fr(p.x)} the gradient is ${num(2 * p.x - 2)}`,
  say: (p) => { const m = 2 * p.x - 2; return ['The red line is the tangent. It touches the curve at one point.', m ? `Go 1 to the right. The tangent goes ${m > 0 ? 'up' : 'down'} ${Math.abs(m)}. So the gradient is ${num(m)}.` : 'The tangent is flat. So the gradient is 0.']; },
  goals: [{ q: 'Find the point where the gradient is 4.', ok: (p) => p.x === 3 }, { q: 'Find the point where the gradient is 0.', ok: (p) => p.x === 1 }, { q: 'Find the point where the gradient is −2.', ok: (p) => p.x === 0 }, { q: 'Find the point where the gradient is 1.', ok: (p) => p.x === 1.5 }],
  hint: 'Move the dot. Going up: the gradient is positive. Going down: it is negative.',
};
const derive = {
  ...tangent, head: 'y = x² − 2x and its gradient',
  say: (p) => { const m = 2 * p.x - 2; return ['y = x² − 2x', '[dy//dx] = 2x − 2', `Put x = ${fr(p.x)}: 2 × ${p.x < 0 ? '(' + fr(p.x) + ')' : fr(p.x)} − 2 = ${num(m)}`, m ? `The red tangent shows it: 1 to the right, ${m > 0 ? 'up' : 'down'} ${Math.abs(m)}.` : 'The red tangent is flat.']; },
  hint: 'Make 2x − 2 equal to the gradient you want. Solve it, then move the dot to that x.',
};
const normal = {
  ...tangent, head: 'Tangent and normal', view: [-4, 6, -3, 7], square: 1, yt: ticks([-2, 2, 4, 6]), v: [['x', [-1, -0.5, 0, 0.5, 1, 1.5, 2, 3], 2, 'where you are on the curve']],
  more: (p) => { const m = 2 * p.x - 2, y = par(p.x); return [through(m, p.x, y, RED), m ? through(-1 / m, p.x, y, GREEN, 1) : { up: p.x, color: GREEN, dash: 1 }]; },
  eq: (p) => `At x = ${fr(p.x)}`,
  say: (p) => { const m = 2 * p.x - 2, y = par(p.x), n = m && -1 / m; return [`The y comes from the curve: (${fr(p.x)}, ${Number.isInteger(y) ? num(y) : (y < 0 ? '−' : '') + `[${Math.abs(y * 4)}//4]`}).`, `[dy//dx] = 2x − 2 = ${num(m)}. This is the gradient of the tangent (red).`, m ? `Flip it and change the sign: ${Number.isInteger(n) ? num(n) : (n < 0 ? '−' : '') + `[1//${Math.abs(m)}]`}. This is the gradient of the normal (green, dashed).` : 'The tangent is flat. So the normal goes straight up. It has no gradient.']; },
  goals: [{ q: 'Find the point where the tangent has gradient 4.', ok: (p) => p.x === 3 }, { q: 'Find the point where the normal has gradient 1.', ok: (p) => p.x === 0.5, hint: 'If the normal has gradient 1, the tangent has gradient −1. So 2x − 2 = −1.' }, { q: 'Find the point where the normal has gradient [1//4].', ok: (p) => p.x === -1, hint: 'If the normal has gradient [1//4], the tangent has gradient −4. So 2x − 2 = −4.' }],
};

const turning = {
  head: 'y = x³ − 3x', view: [-3.2, 3.2, -4, 4], xt: ticks([-2, -1, 1, 2]), yt: ticks([-3, -2, -1, 1, 2, 3]),
  v: [['x', rng(-2, 2, 0.5), -2, 'where you are on the curve']],
  given: () => ({ f: shape, solid: 1 }), noline: 1,
  dots: [[(p) => [p.x, shape(p.x)], (x) => ({ x })]],
  more: (p) => [through(3 * p.x * p.x - 3, p.x, shape(p.x), RED)],
  eq: (p) => `At x = ${fr(p.x)} the gradient is ${num(3 * p.x * p.x - 3)}`,
  say: (p) => { const m = 3 * p.x * p.x - 3; return [`[dy//dx] = 3x² − 3 = ${num(m)}`, m > 0 ? 'Positive: the curve is going up.' : m < 0 ? 'Negative: the curve is going down.' : 'Zero: the tangent is flat. This is a turning point.', !m && (p.x < 0 ? 'The curve goes up before it and down after it. So it is a maximum: (−1, 2).' : 'The curve goes down before it and up after it. So it is a minimum: (1, −2).')].filter(Boolean); },
  goals: [{ q: 'Find the maximum point.', ok: (p) => p.x === -1 }, { q: 'Find the minimum point.', ok: (p) => p.x === 1 }, { q: 'Find a point where the curve is going down.', ok: (p) => p.x > -1 && p.x < 1, hint: 'Going down means the gradient is negative.' }],
  hint: 'Solve 3x² − 3 = 0 to find where the tangent is flat. Then look at the curve before and after that point.',
};
const turning2 = { ...turning, say: (p) => { const m = 3 * p.x * p.x - 3, d = 6 * p.x; return [`[dy//dx] = 3x² − 3 = ${num(m)}`, m > 0 ? 'Positive: the curve is going up.' : m < 0 ? 'Negative: the curve is going down.' : 'Zero: this is a turning point.', `[d²y//dx²] = 6x = ${num(d)}`, !m && (d < 0 ? 'Negative at a turning point: maximum, (−1, 2).' : 'Positive at a turning point: minimum, (1, −2).')].filter(Boolean); }, hint: 'Solve 3x² − 3 = 0. Then put each x in 6x: negative means maximum, positive means minimum.' };

const area = (x) => x * (12 - 2 * x);
const fence = {
  head: '12 m of fence and a wall', view: [-0.9, 7, -4, 21], xt: ticks([1, 2, 3, 4, 5, 6]), yt: ticks([5, 10, 15, 20]), gx: 1, gy: 5,
  v: [['x', rng(0.5, 5.5, 0.5), 1, 'each short side, in metres']],
  given: () => ({ f: area, solid: 1, dom: [0, 6] }), noline: 1,
  dots: [[(p) => [p.x, area(p.x)], (x) => ({ x })]],
  more: (p) => [seg([p.x, 0], [p.x, area(p.x)], GREEN, 1), { ray: [12 - 4 * p.x, p.x, area(p.x)], color: RED, len: 1.1 }],
  eq: (p) => `x = ${num(p.x)}, area = ${num(area(p.x))} m²`,
  say: (p) => { const m = 12 - 4 * p.x; return [`The fence is on three sides: ${num(p.x)}, ${num(p.x)} and 12 − 2 × ${num(p.x)} = ${num(12 - 2 * p.x)}. The wall is the fourth side.`, 'Area: A = x(12 − 2x) = 12x − 2x²', `[dA//dx] = 12 − 4x = ${num(m)}. ${m > 0 ? 'Positive, so a bigger x gives more area.' : m < 0 ? 'Negative, so a bigger x gives less area.' : 'Zero, so this is the biggest area.'}`]; },
  goals: [{ q: 'Find the biggest area.', ok: (p) => p.x === 3 }, { q: 'The area is 10 m², and x is less than 3. Find x.', ok: (p) => p.x === 1, from: { x: 4 }, hint: 'Solve x(12 − 2x) = 10, or move the dot until the area is 10.' }],
  hint: 'The biggest area is where the gradient is 0. Solve 12 − 4x = 0.',
};

const disc = {
  head: 'x² − 4x + c = 0', view: [-2, 6, -6, 9], xt: NUMX, yt: ticks([-4, -2, 2, 4, 6, 8]),
  v: [['c', rng(-1, 8), 0, 'moves the curve up or down']],
  f: (p) => (x) => x * x - 4 * x + p.c,
  dots: [[(p) => [2, p.c - 4], (x, y) => ({ c: y + 4 })]],
  more: (p) => (p.c > 4 ? [] : p.c === 4 ? [pt([2, 0], GREEN)] : [pt([2 - Math.sqrt(4 - p.c), 0], GREEN), pt([2 + Math.sqrt(4 - p.c), 0], GREEN)]),
  eq: (p) => `x² − 4x${plus(p.c)} = 0`,
  say: (p) => { const d = 16 - 4 * p.c; return [`b² − 4ac = (−4)² − 4 × 1 × ${p.c < 0 ? '(' + num(p.c) + ')' : p.c} = ${num(d)}`, d > 0 ? 'More than 0. The curve crosses the x-axis 2 times: two different real roots.' : d ? 'Less than 0. The curve does not meet the x-axis: no real roots.' : 'Equal to 0. The curve touches the x-axis once: equal roots.']; },
  goals: [{ q: 'Make the equation have equal roots.', ok: (p) => p.c === 4 }, { q: 'Make the equation have no real roots.', ok: (p) => p.c > 4 }, { q: 'Make the roots 1 and 3.', ok: (p) => p.c === 3, hint: 'The product of the roots is c.' }],
  hint: 'Work out b² − 4ac = 16 − 4c. Equal roots: it is 0. No real roots: it is less than 0.',
};

const expo = {
  head: 'y = a^{x} + c', view: [-5, 5, -4, 7], xt: NUMX, yt: ticks([-2, 2, 4, 6]),
  v: [['a', [1 / 3, 1 / 2, 2, 3], 2, 'the base: up fast, or down'], ['c', rng(-3, 2), 0, 'the asymptote']],
  f: (p) => (x) => p.a ** x + p.c,
  dots: [[(p) => [1, p.a + p.c], (x, y, p) => ({ a: y - p.c })], [(p) => [-3.5, p.c], (x, y) => ({ c: y })]],
  more: (p) => [seg([-5, p.c], [5, p.c], GREEN, 1), pt([0, 1 + p.c])],
  eq: (p) => 'y = ' + (p.a < 1 ? `(${fr(p.a)})` : p.a) + '^{x}' + plus(p.c),
  say: (p) => [`The curve comes near y = ${num(p.c)} but never touches it. That is the asymptote.`, `Put x = 0: y = 1${p.c ? plus(p.c) + ' = ' + num(1 + p.c) : ''}. It crosses the y-axis there.`, p.a > 1 ? `The base is more than 1, so the curve goes up. Each step of 1 multiplies by ${p.a}.` : `The base is less than 1, so the curve goes down. Each step of 1 multiplies by ${fr(p.a)}.`],
  goals: [{ a: 3, c: 0 }, { a: 1 / 2, c: 0 }, { a: 2, c: -3 }, { a: 1 / 3, c: 1 }], find: 'the equation of',
  hint: 'Find the asymptote of the dashed curve: that is c. Then go to x = 1. How far is the curve above the asymptote? That is a.',
};

const asym = {
  head: 'y = [2//x − p] + q', view: [-7, 7, -7, 7], xt: ticks([-6, -4, -2, 2, 4, 6]), yt: ticks([-6, -4, -2, 2, 4, 6]),
  v: [['p', rng(-3, 3), 0, 'the asymptote that goes up'], ['q', rng(-3, 3), 0, 'the asymptote that goes across']],
  f: (p) => (x) => 2 / (x - p.p) + p.q, cut: (p) => p.p,
  dots: [[(p) => [p.p, p.q], (x, y) => ({ p: x, q: y })]],
  more: (p) => [seg([p.p, -7], [p.p, 7], RED, 1), seg([-7, p.q], [7, p.q], GREEN, 1)],
  eq: (p) => `y = [2//x${plus(-p.p)}]${plus(p.q)}`,
  say: (p) => [p.p ? `The bottom is 0 when x = ${num(p.p)}. So one asymptote is x = ${num(p.p)}.` : 'The bottom is 0 when x = 0. So one asymptote is the y-axis, x = 0.', `When x is very big, the fraction is almost 0. So y comes near ${num(p.q)}. The other asymptote is y = ${num(p.q)}.`, p.p ? `Put x = 0: y = ${fr(-2 / p.p)}${plus(p.q)}${p.q ? ' = ' + fr(p.q - 2 / p.p) : ''}. It crosses the y-axis there.` : 'It never crosses the y-axis.'],
  goals: [{ p: 1, q: 2 }, { p: -2, q: 1 }, { p: 3, q: -1 }, { p: -1, q: -3 }], find: 'p and q',
  hint: 'Find the two lines that the dashed curve never touches. The one that goes up gives p. The one that goes across gives q.',
};

const hill = (x) => 6 * x - x * x, HI = (x) => 3 * x * x - x ** 3 / 3;
const under = {
  head: 'Area under y = 6x − x²', view: [-1, 7.2, -2, 10.5], xt: ticks([1, 2, 3, 4, 5, 6]), yt: ticks([2, 4, 6, 8, 10]), gx: 1, gy: 2,
  v: [['a', rng(0, 5), 0, 'where the area starts'], ['b', rng(1, 6), 2, 'where the area ends']], fix: (p, k) => (p.a < p.b ? p : k === 'a' ? { a: p.a, b: p.a + 1 } : { a: p.b - 1, b: p.b }),
  given: () => ({ f: hill, solid: 1 }), noline: 1, fill: (p) => [hill, p.a, p.b],
  dots: [[(p) => [p.a, 0], (x, y, p) => ({ a: Math.min(x, p.b - 1) })], [(p) => [p.b, 0], (x, y, p) => ({ b: Math.max(x, p.a + 1) })]],
  more: (p) => [seg([p.a, 0], [p.a, hill(p.a)], RED), seg([p.b, 0], [p.b, hill(p.b)], GREEN)],
  eq: (p) => `int{${p.a}//${p.b}} (6x − x²) dx = ${fr(HI(p.b) - HI(p.a))}`,
  say: (p) => ['Integrate: 3x² − [x³//3]', `Put x = ${p.b}: ${fr(HI(p.b))}`, `Put x = ${p.a}: ${fr(HI(p.a))}`, `Take away: ${fr(HI(p.b))} − ${fr(HI(p.a))} = ${fr(HI(p.b) - HI(p.a))}. This is the blue area.`],
  goals: [{ q: 'Find all the area between the curve and the x-axis.', ok: (p) => p.a === 0 && p.b === 6 }, { q: 'Show the area from x = 1 to x = 4.', ok: (p) => p.a === 1 && p.b === 4 }, { q: 'The area from x = 0 to x = b is 18. Find b.', ok: (p) => p.a === 0 && p.b === 3, hint: 'Solve 3b² − [b³//3] = 18, or move b until the area is 18.' }],
  hint: 'Solve 6x − x² = 0 to find where the curve crosses the x-axis.',
};

const meet = (c) => (c < -1 ? [] : c === -1 ? [1] : [1 - Math.sqrt(1 + c), 1 + Math.sqrt(1 + c)]);
const cross = {
  head: 'y = x² and y = 2x + c', view: [-4, 5, -4, 11], xt: NUMX, yt: ticks([-2, 2, 4, 6, 8, 10]),
  v: [['c', rng(-3, 3), 1, 'moves the line up or down']],
  given: () => ({ f: (x) => x * x, solid: 1 }), f: (p) => (x) => 2 * x + p.c, fc: RED,
  dots: [[(p) => [0, p.c], (x, y) => ({ c: y })]],
  more: (p) => meet(p.c).map((x) => pt([x, x * x], GREEN)),
  eq: (p) => `x² = 2x${plus(p.c)}`,
  say: (p) => { const r = meet(p.c), ex = r.every((x) => Number.isInteger(x)), s = (x) => (ex ? num(x) : x.toFixed(1).replace('-', '−')); return [`Put the line into the curve: x² = 2x${plus(p.c)}`, `Make one side 0: x² − 2x${plus(-p.c)} = 0`, r.length === 2 ? `x = ${s(r[0])} or x = ${s(r[1])}${ex ? `. Then y = x²: (${s(r[0])}, ${s(r[0] ** 2)}) and (${s(r[1])}, ${s(r[1] ** 2)})` : ' (1 decimal place)'}` : r.length ? '(x − 1)² = 0, so x = 1 only. The line touches the curve: it is a tangent.' : 'This has no real roots. The line does not meet the curve.']; },
  goals: [{ q: 'Solve y = x² and y = 2x + 3', ok: (p) => p.c === 3 }, { q: 'Make the line touch the curve at one point.', ok: (p) => p.c === -1, hint: 'x² − 2x − c = 0 must have equal roots: b² − 4ac = 0.' }, { q: 'Make the line miss the curve.', ok: (p) => p.c < -1, hint: 'x² − 2x − c = 0 must have no real roots: b² − 4ac < 0.' }],
  hint: 'Move the line to the right height. Then read the points where it crosses the curve.',
};

/* ---------- Statistics 1 ---------- */
const DATA = [2, 4, 4, 4, 5, 5, 7, 9]; // mean 5, standard deviation 2
const pile = (l, y, color) => l.map((x, i) => pt([x, y + 0.55 * l.slice(0, i).filter((z) => z === x).length], color));
const coding = {
  head: 'Coding: y = ax + b', view: [-15, 26, -1.6, 7], xt: ticks([-10, -5, 0, 5, 10, 15, 20]), yt: [], gx: 5, gy: 10,
  v: [['a', [-1, 0.5, 1, 2], 1, 'multiplies every value'], ['b', rng(-4, 4), 0, 'added to every value']], noline: 1, dots: [],
  more: (p) => { const m = 5 * p.a + p.b, sd = 2 * Math.abs(p.a); return [...pile(DATA, 4, GREY), ...pile(DATA.map((x) => p.a * x + p.b), 0.6, '#1D56B0'), txt([-13, 4.6], 'x', '#4C5985'), txt([-13, 1.2], 'y', '#1D56B0'), seg([5, 3.3], [5, 6.3], GREY, 1), seg([m, 0], [m, 3], RED, 1), seg([m - sd, 2.9], [m + sd, 2.9], GREEN)]; },
  eq: (p) => `y = ${co(p.a, 'x')}${plus(p.b)}`,
  say: (p) => ['x: mean 5, standard deviation 2 (grey).', `Mean of y = ${p.a < 0 ? '(−1)' : fr(p.a)} × 5${plus(p.b)} = ${num(5 * p.a + p.b)} (red line). Multiplying and adding both change the mean.`, `Standard deviation of y = ${fr(Math.abs(p.a))} × 2 = ${num(2 * Math.abs(p.a))} (the green line shows one on each side). Adding b does not change it.`],
  goals: [{ q: 'Move every value up by 3. Does the standard deviation change?', ok: (p) => p.a === 1 && p.b === 3, hint: 'Change b only. Then read the standard deviation.' }, { q: 'Make the mean 11 and the standard deviation 4.', ok: (p) => p.a === 2 && p.b === 1, hint: 'Start with the standard deviation: 2 × a = 4. Then use the mean: 5a + b = 11.' }, { q: 'Make the standard deviation 1 and the mean 0.5.', ok: (p) => p.a === 0.5 && p.b === -2, hint: '2 × a = 1, and then 5a + b = 0.5.' }],
  hint: 'The standard deviation depends on a only.',
};
const expect = {
  ...coding, head: 'E(aX + b) and Var(aX + b)',
  eq: (p) => `Y = ${co(p.a, 'X')}${plus(p.b)}`, 
  say: (p) => ['E(X) = 5 and Var(X) = 4 (grey).', `E(Y) = aE(X) + b = ${p.a < 0 ? '(−1)' : fr(p.a)} × 5${plus(p.b)} = ${num(5 * p.a + p.b)} (red line)`, `Var(Y) = a²Var(X) = ${p.a < 0 ? '(−1)' : p.a === 0.5 ? '([1//2])' : p.a}² × 4 = ${num(4 * p.a * p.a)}. Adding b does not change the variance.`],
  goals: [{ q: 'Make E(Y) = 13 and Var(Y) = 16.', ok: (p) => p.a === 2 && p.b === 3, hint: 'Start with the variance: a² × 4 = 16. Then use 5a + b = 13.' }, { q: 'Make E(Y) = −3, and keep the variance 4.', ok: (p) => p.a === -1 && p.b === 2, hint: 'a² = 1, so a = 1 or a = −1. Which one can give a mean of −3?' }, { q: 'Make Var(Y) = 1 and E(Y) = 4.5.', ok: (p) => p.a === 0.5 && p.b === 2, hint: 'a² × 4 = 1. Then use 5a + b = 4.5.' }],
  hint: 'The variance depends on a only: a² × Var(X).',
};

const PHI = { 0: 0.5, 0.5: 0.6915, 1: 0.8413, 1.5: 0.9332, 2: 0.9772 }; // from the S1 tables
const phi = (z) => (z < 0 ? 1 - PHI[-z] : PHI[z]), p4 = (v) => v.toFixed(4).replace(/^1\.0000$/, '1');
const bell = (m, s) => (x) => (80 / s) * Math.exp(-((x - m) ** 2) / (2 * s * s));
const under1 = {
  head: 'X ~ N(50, 10²)', view: [14, 86, -1.4, 9], xt: ticks([20, 30, 40, 50, 60, 70, 80]), yt: [], gx: 10, gy: 20,
  v: [['x', rng(30, 70, 5), 50, 'where the shading stops']],
  given: () => ({ f: bell(50, 10), solid: 1 }), noline: 1, fill: (p) => [bell(50, 10), 14, p.x],
  dots: [[(p) => [p.x, 0], (x) => ({ x })]],
  more: (p) => [seg([50, 0], [50, 8], GREY, 1), seg([p.x, 0], [p.x, bell(50, 10)(p.x)], RED)],
  eq: (p) => `P(X < ${p.x}) = ${p4(phi((p.x - 50) / 10))}`,
  say: (p) => { const z = (p.x - 50) / 10; return [`Standardise: z = [${p.x} − 50//10] = ${num(z)}`, z < 0 ? `z is negative. Use the other side: 1 − Φ(${num(-z)}) = 1 − ${p4(PHI[-z])} = ${p4(phi(z))}` : `From the table: Φ(${num(z)}) = ${p4(phi(z))}`, `The blue area is P(X < ${p.x}). The white area is P(X > ${p.x}) = ${p4(1 - phi(z))}.`]; },
  goals: [{ q: 'Find P(X < 65).', ok: (p) => p.x === 65 }, { q: 'P(X < x) = 0.3085. Find x.', ok: (p) => p.x === 45, hint: 'Less than 0.5, so x is on the left of the mean.' }, { q: 'P(X > x) = 0.0228. Find x.', ok: (p) => p.x === 70, hint: 'The white area is very small. So x is far to the right.' }],
  hint: 'Move the dot until the shading stops at the right x.',
};
const spread = {
  head: 'X ~ N(μ, σ²)', view: [-4, 104, -2.2, 17.5], xt: ticks([0, 20, 40, 60, 80, 100]), yt: [], gx: 10, gy: 20,
  v: [['μ', rng(30, 70, 10), 50, 'the mean: where the middle is'], ['σ', [5, 10, 15], 10, 'how wide it is']],
  ghost: bell(50, 10), f: (p) => bell(p['μ'], p['σ']), dots: [[(p) => [p['μ'], 0], (x) => ({ 'μ': x })], [(p) => [p['μ'] + p['σ'], bell(p['μ'], p['σ'])(p['μ'] + p['σ'])], (x, y, p) => ({ 'σ': x - p['μ'] })]],
  more: (p) => { const m = p['μ'], d = p['σ'], h = bell(m, d)(m + d); return [seg([m, 0], [m, bell(m, d)(m)], RED, 1), seg([m, h], [m + d, h], GREEN)]; },
  eq: (p) => `X ~ N(${p['μ']}, ${p['σ']}²)`,
  say: (p) => [`The middle is at ${p['μ']}. So μ = ${p['μ']}.`, `One standard deviation is ${p['σ']} (green line). A bigger σ gives a wider and lower curve.`, `The total area is always 1. About 68% of it is between ${p['μ'] - p['σ']} and ${p['μ'] + p['σ']}.`],
  goals: [{ 'μ': 60, 'σ': 10 }, { 'μ': 50, 'σ': 5 }, { 'μ': 40, 'σ': 15 }, { 'μ': 70, 'σ': 5 }], find: 'μ and σ', hint: 'Look for the middle of the dashed curve first: that is μ. Then make your curve wider or thinner: that is σ.',
};

const SC = [[1, 3], [2, 2], [3, 3], [4, 6], [5, 6]]; // x̄ = 3, ȳ = 4, least squares line y = 1 + x
const ssq = (p) => SC.reduce((t, [x, y]) => t + (y - p.a - p.b * x) ** 2, 0);
const fit = {
  head: 'y = a + bx', view: [-0.9, 6.6, -2.6, 9], xt: ticks([1, 2, 3, 4, 5, 6]), yt: ticks([2, 4, 6, 8]),
  v: [['a', rng(-2, 5, 0.5), 4, 'where it crosses the y-axis'], ['b', rng(0, 2, 0.5), 0, 'the gradient']],
  f: (p) => (x) => p.a + p.b * x,
  dots: [[(p) => [0, p.a], (x, y) => ({ a: y })]],
  more: (p) => [...SC.map(([x, y]) => seg([x, y], [x, p.a + p.b * x], GREEN)), ...SC.map((q) => pt(q)), pt([3, 4], RED)],
  eq: (p) => 'y = ' + (p.a ? fr(p.a) + (p.b ? ' + ' + co(p.b, 'x') : '') : p.b ? co(p.b, 'x') : '0'),
  say: (p) => ['The green lines are the residuals: real y − y on the line.', `Square each one and add them: ${num(ssq(p))}`, ssq(p) === 4 ? 'This is the smallest possible total. So this is the regression line of y on x.' : 'This is not the smallest possible total. So this is not the regression line.', p.a + 3 * p.b === 4 ? 'The line goes through the red point (mean of x, mean of y) = (3, 4). The regression line always does.' : 'The line does not go through the red point (mean of x, mean of y) = (3, 4). The regression line always does.'],
  goals: [{ q: 'Find the regression line: make the total of the squares as small as you can.', ok: (p) => ssq(p) === 4 }, { q: 'Make a line with gradient 2 that goes through the red point. Is its total the smallest?', ok: (p) => p.b === 2 && p.a === -2, hint: 'Use a = mean of y − b × mean of x = 4 − 2 × 3.' }],
  hint: 'The line must go through the red point (mean of x, mean of y). Change b, then use a = mean of y − b × mean of x.',
};

/* ---------- Constructions and loci ---------- */
const arc = (c, rad, color) => ({ circ: [c, rad], color });
const meetY = (d, a, b) => { const x = (d * d + a * a - b * b) / (2 * d), y2 = a * a - x * x; return y2 > 1e-9 ? [x, Math.sqrt(y2)] : null; }; // circles on (0, 0) and (d, 0)
const bisect = {
  tab: 'Middle line', head: 'The perpendicular bisector of AB', view: [-7, 7, -5.5, 5.5], square: 1, xt: [], yt: [], noline: 1, grid: 0,
  v: [['r', rng(2, 5, 0.5), 2, 'how wide the compasses are, in cm']], dots: [],
  more: (p) => { const m = meetY(6, p.r, p.r); return [arc([-3, 0], p.r, RED), arc([3, 0], p.r, GREEN), seg([-3, 0], [3, 0], INK), pt([-3, 0]), pt([3, 0]), txt([-3.5, -0.6], 'A'), txt([3.5, -0.6], 'B'), ...(m ? [seg([0, -5.5], [0, 5.5], '#1D56B0'), pt([0, m[1]], '#1D56B0'), pt([0, -m[1]], '#1D56B0')] : [])]; },
  eq: (p) => `AB = 6 cm, compasses ${num(p.r)} cm`,
  say: (p) => (p.r > 3 ? ['The two curves cross at two points. Join them with a ruler: that is the blue line.', `Each crossing point is ${num(p.r)} cm from A and ${num(p.r)} cm from B. So it is the same distance from both.`, 'The blue line cuts AB in half at 90°.'] : p.r === 3 ? ['The curves only touch, in the middle of AB. Open the compasses more.'] : ['The curves do not meet. Open the compasses more than half of AB.']),
  goals: [{ q: 'Open the compasses just enough so that the curves cross at two points.', ok: (p) => p.r === 3.5 }, { q: 'Make the crossing points 4 cm from AB.', ok: (p) => p.r === 5, hint: 'Look at the triangle with 3 across and 4 up. How long is the sloping side?' }],
  hint: 'Half of AB is 3 cm.',
};
const ARM = (70 * Math.PI) / 180, armP = (d, t = ARM) => [-4 + d * Math.cos(t), -3.5 + d * Math.sin(t)];
const angbis = {
  ...bisect, tab: 'Half an angle', head: 'The angle bisector',
  v: [['r', rng(1, 5, 0.5), 1, 'compasses for the second pair of curves, in cm']],
  more: (p) => { const P = armP(3, 0), Q = armP(3), half = 3 * Math.sin(ARM / 2), ok = p.r > half, t = 3 * Math.cos(ARM / 2) + (ok ? Math.sqrt(p.r ** 2 - half ** 2) : 0); return [seg(armP(0), armP(9, 0), INK), seg(armP(0), armP(8.5), INK), { circ: [armP(0), 3], color: GREY, dash: 1 }, arc(P, p.r, RED), arc(Q, p.r, GREEN), pt(P), pt(Q), ...(ok ? [seg(armP(0), armP(10, ARM / 2), '#1D56B0'), pt(armP(t, ARM / 2), '#1D56B0')] : []), txt([-4.5, -4], 'O')]; },
  eq: (p) => `Second curves: ${num(p.r)} cm`,
  say: (p) => (p.r > 3 * Math.sin(ARM / 2) ? ['First curve from O (dashed). It cuts both lines, at the two dots.', 'The same curve from each dot. They cross.', 'Join O to the crossing point. The blue line cuts the angle in half.'] : ['First curve from O (dashed). It cuts both lines, at the two dots.', 'The red and the green curves do not cross yet. Open the compasses more.']),
  goals: [{ q: 'Open the compasses just enough so that the red and green curves cross.', ok: (p) => p.r === 2 }, { q: 'Open them to 4 cm. Does the blue line move?', ok: (p) => p.r === 4, hint: 'Watch the blue line when you change r.' }],
  hint: 'Keep the same opening for both curves. Make it wider, step by step.',
};
const sides3 = {
  ...bisect, tab: 'Triangle', head: 'A triangle from three sides',
  v: [['AC', rng(1, 8), 5, 'compasses on A, in cm'], ['BC', rng(1, 8), 2, 'compasses on B, in cm']],
  more: (p) => { const m = meetY(6, p.AC, p.BC), C = m && [m[0] - 3, m[1] - 3]; return [arc([-3, -3], p.AC, RED), arc([3, -3], p.BC, GREEN), seg([-3, -3], [3, -3], INK), pt([-3, -3]), pt([3, -3]), txt([-3.5, -3.6], 'A'), txt([3.5, -3.6], 'B'), ...(C ? [seg([-3, -3], C, RED), seg([3, -3], C, GREEN), pt(C, '#1D56B0'), txt([C[0], C[1] + 0.8], 'C', '#1D56B0')] : [])]; },
  eq: (p) => `AB = 6, AC = ${p.AC}, BC = ${p.BC}`,
  say: (p) => { const m = meetY(6, p.AC, p.BC); return m ? [`Every point on the red circle is ${p.AC} cm from A.`, `Every point on the green circle is ${p.BC} cm from B.`, 'They cross at C. So C is the right distance from both.'] : [p.AC + p.BC <= 6 ? `${p.AC} + ${p.BC} = ${p.AC + p.BC}. This is not more than 6, so the curves cannot make a triangle.` : 'One circle is inside the other. The curves cannot make a triangle.']; },
  goals: [{ q: 'Draw the triangle with AC = 5 cm and BC = 4 cm.', ok: (p) => p.AC === 5 && p.BC === 4 }, { q: 'Draw an equilateral triangle.', ok: (p) => p.AC === 6 && p.BC === 6, hint: 'All the sides are the same as AB.' }, { q: 'AC = 2 cm. Find a length for BC that makes no triangle.', ok: (p) => p.AC === 2 && !meetY(6, 2, p.BC), hint: 'Two sides together must be longer than the third side.' }],
  hint: 'Set the compasses for A first, and then for B.',
};
const loci = {
  ...bisect, tab: 'Region', head: 'Near a point, and nearer to A than to B',
  v: [['r', rng(1, 5), 2, 'the distance from P, in cm'], ['near', ['A', 'B'], 'B', 'nearer to this gate']],
  more: (p) => { const s = p.near === 'A' ? -1 : 1, n = 60, P = [-1, 0], edge = Array.from({ length: n + 1 }, (_, i) => { const a = (2 * Math.PI * i) / n, x = P[0] + p.r * Math.cos(a), y = p.r * Math.sin(a); return s * x >= 0 ? [x, y] : null; }), inside = edge.filter(Boolean), cut = p.r > 1 ? Math.sqrt(p.r ** 2 - 1) : 0;
    const poly = s < 0 ? [...(cut ? [[0, cut]] : []), ...inside, ...(cut ? [[0, -cut]] : [])] : cut ? [[0, -cut], ...[...inside].sort((u, v) => u[1] - v[1]), [0, cut]] : [];
    return [poly.length > 2 && { poly, color: '#1D56B0' }, { circ: [P, p.r], color: RED, dash: 1 }, seg([0, -5.5], [0, 5.5], GREEN, 1), pt(P, RED), txt([-1.4, -0.6], 'P', RED), pt([-5, 0]), pt([5, 0]), txt([-5, -0.7], 'A'), txt([5, -0.7], 'B')]; },
  eq: (p) => `Less than ${p.r} cm from P, and nearer to ${p.near}`,
  say: (p) => [`Less than ${p.r} cm from P: inside the red circle.`, `Nearer to ${p.near}: on the side of ${p.near}. The green line is the perpendicular bisector of AB.`, p.near === 'B' && p.r === 1 ? 'No point is in both. There is no region.' : 'The region is where both are true (blue). Use broken lines, because “less than” and “nearer” do not include the edge.'],
  goals: [{ q: 'The scale is 1 cm to 1 m. A goat is less than 4 m from a post P, and nearer to gate A than to gate B. Show the region.', ok: (p) => p.r === 4 && p.near === 'A' }, { q: 'Make the region empty.', ok: (p) => p.r === 1 && p.near === 'B', hint: 'The circle must not reach the other side of the green line.' }],
  hint: 'Two rules: first the circle, then the side of the green line.',
};

export const LABS = { sine, cosine, straight, perp, square, square2, move, solve, tangent, derive, normal, turning, turning2, fence, disc, expo, asym, under, cross, coding, expect, under1, spread, fit, bisect, angbis, sides3, loci };
/** The nearest allowed value of every letter in the patch, then the lab's own rule. */
export function settle(lab, p, patch) {
  const n = { ...p }, ks = Object.keys(patch);
  for (const [k, list] of lab.v) if (k in patch) n[k] = list.includes(patch[k]) ? patch[k] : list.reduce((b, x) => (Math.abs(x - patch[k]) < Math.abs(b - patch[k]) - 1e-9 ? x : b), list[0]);
  return lab.fix ? lab.fix(n, ks[0]) : n;
}
export const first = (lab, g) => ({ ...Object.fromEntries(lab.v.map(([k, , s]) => [k, s])), ...((g && g.from) || {}) });
export const solved = (lab, g, p) => (g.ok ? g.ok(p) : lab.v.every(([k]) => g[k] === p[k]));
