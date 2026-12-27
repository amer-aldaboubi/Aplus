/*
  A new question on the same skill, with new numbers every time. Chapter 4, Percentages (Maths A).
  make(idea, direction) -> { q, v, tol, a, st: [[why, working]], tr: [[wrong value, the mistake it shows]] }
*/
const pick = (a) => a[Math.floor(Math.random() * a.length)], between = (a, b, step = 1) => a + step * Math.floor(Math.random() * (Math.floor((b - a) / step) + 1));
const cl = (x) => +x.toFixed(8), whole = (x) => Math.abs(x - Math.round(x)) < 1e-7, cents = (x) => whole(x * 100);
/** Keep making numbers until they are fair (whole people, exact money). */
const until = (make, ok) => { for (let i = 0; i < 4000; i++) { const x = make(); if (ok(x)) return x; } throw new Error('no numbers'); };
/** What the student typed, as a number: 1,250.50 · 1 250 · JD 12 · 35% · 3/4 · ٢٥ */
export function readNumber(t) {
  let s = String(t || '').replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/٫/g, '.').replace(/[−–—]/g, '-').replace(/^.*=/, '');
  s = s.replace(/[^\d.,/\-]/g, '').replace(/[.,/-]+$/, '').replace(/,(?=\d{3}(\D|$))/g, '').replace(/,/g, '.'); if (!/^-?(\d+\.?\d*|\.\d+)(\/\d+\.?\d*)?$/.test(s)) return null;
  const [a, b] = s.split('/'); return b ? +a / +b : +a;
}
/** { ok } or { ok: false, why }: why names the usual mistake, when his number shows which one he made. */
export function mark(x, t) {
  const n = readNumber(t); if (n === null) return null; const near = (v) => Math.abs(Math.abs(n) - v) <= x.tol + 1e-9;
  if (near(x.v)) return { ok: true }; const m = (x.tr || []).find(([v]) => Math.abs(v - x.v) > 2 * x.tol && near(v)); return { ok: false, why: m ? m[1] : '' };
}
const n = (x) => { const [a, b] = String(cl(x)).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, '\u00A0') + (b ? '.' + b : ''); };
const $ = (x) => '$' + (whole(x) ? n(x) : n(Math.floor(x + 1e-9)) + '.' + String(Math.round((x + 1e-9) * 100) % 100).padStart(2, '0'));
const up = (d) => (d ? d === 'up' : Math.random() < 0.5);
const MAKE = {
  change(d) {
    const u = up(d), T = pick(u ? [['Sara’s pay is $B a month. It goes up by P%. Work out her new monthly pay.', 1], ['The population of a town is B. It increases by P%. Work out the new population.', 0], ['The price of a flight is $B. The price increases by P%. Work out the new price.', 1]]
      : [['The normal price of a jacket is $B. In a sale it is reduced by P%. Work out the sale price.', 1], ['A factory made B chairs last year. This year it made P% fewer. Work out how many chairs it made this year.', 0], ['The value of a phone was $B. Its value has gone down by P%. Work out its value now.', 1]]);
    const [B, P] = until(() => [T[1] ? between(40, 900, 20) : between(1200, 24000, 200), pick([4, 6, 8, 12, 15, 18, 22, 24, 35])], ([b, p]) => (T[1] ? cents : whole)(b * p / 100)), c = cl(B * P / 100), v = cl(u ? B + c : B - c), f = T[1] ? $ : n, m = cl(1 + (u ? P : -P) / 100);
    return { q: T[0].replace('$B', $(B)).replace('B', n(B)).replace('P%', P + '%'), v, tol: 0.004, a: f(v), st: [[`Find ${P}% of ${f(B)}.`, `${P} ÷ 100 × ${n(B)} = ${n(c)}`], [u ? 'It goes up, so add.' : 'It goes down, so subtract.', `${n(B)} ${u ? '+' : '−'} ${n(c)} = ${n(v)}`], ['Quick way: one multiplier.', `${n(B)} × ${m} = ${n(v)}`]],
      tr: [[c, `That is only the ${u ? 'increase' : 'decrease'}. Now ${u ? 'add it to' : 'take it away from'} ${f(B)}.`], [cl(u ? B - c : B + c), `The amount goes ${u ? 'up' : 'down'}. Check if you should add or subtract.`]] };
  },
  percent(d, profit) {
    const u = profit ? true : up(d), T = profit ? pick(['Omar buys a bike for $A. He sells it for $B. Work out his percentage profit.', 'A shop buys a lamp for $A and sells it for $B. Work out the percentage profit.', 'Mia buys a box of pens for $A. She sells all the pens for a total of $B. Work out her percentage profit.'])
      : pick(u ? ['The price of a ticket goes up from $A to $B. Work out the percentage increase.', 'Last year a club had A members. This year it has B members. Work out the percentage increase in the number of members.'] : ['The price of a laptop goes down from $A to $B. Work out the percentage decrease.', 'On Friday A people visited a museum. On Saturday B people visited it. Work out the percentage decrease in the number of visitors.']);
    const nice = Math.random() < 0.6, [A, B] = nice ? until(() => { const a = between(40, 900, 20), p = between(5, 60); return [a, cl(u ? a * (1 + p / 100) : a * (1 - p / 100))]; }, ([, b]) => whole(b)) : until(() => { const a = between(45, 880), k = between(4, Math.floor(a * 0.55)); return [a, u ? a + k : a - k]; }, ([a, b]) => { const x = Math.abs(b - a) / a * 1000; return !whole(x) && Math.abs((x % 1) - 0.5) > 0.08; });
    const D = cl(Math.abs(B - A)), v = D / A * 100, w = nice ? cl(v) : +v.toFixed(1), word = profit ? 'profit' : u ? 'increase' : 'decrease';
    return { q: T.replace('$A', $(A)).replace('$B', $(B)).replace(/\bA\b(?! \w+ (?:buys))/, n(A)).replace(/\bB\b/, n(B)) + (nice ? '' : ' Give your answer correct to 1 decimal place.'), v, tol: nice ? 0.004 : 0.051, a: w + '%', st: [[`Find the ${word}.`, `${n(Math.max(A, B))} − ${n(Math.min(A, B))} = ${n(D)}`], [`Divide by the ${profit ? 'cost' : 'first amount'}, then × 100.`, `${n(D)} ÷ ${n(A)} × 100 = ${nice ? w : n(+v.toFixed(3)) + '…'}`]].concat(nice ? [] : [['Round to 1 decimal place.', w + '%']]),
      tr: [[D / B * 100, `You divided by ${n(B)}. Divide by the ${profit ? 'cost' : 'first amount'}, ${n(A)}.`], [B / A * 100, `That is the new amount as a percentage of the old one. The question asks for the ${word} only.`], [D, `That is the ${word}, not the percentage. Divide it by ${n(A)}, then × 100.`]] };
  },
  reverse(d) {
    const u = up(d), T = pick(u ? [['The cost of a holiday increases by P%. The new cost is $G. Work out the cost before the increase.', 1], ['Leo’s pay goes up by P%. After the increase his pay is $G a month. Work out his pay before the increase.', 1], ['The number of students in a school this year is G. This is P% more than last year. Work out the number of students last year.', 0]]
      : [['In a sale, normal prices are reduced by P%. The sale price of a coat is $G. Work out the normal price.', 1], ['The value of a car has gone down by P%. Its value now is $G. Work out its value before.', 1], ['The number of birds on an island went down by P%. There are now G birds. Work out how many birds there were before.', 0]]);
    const [N, P] = until(() => [between(60, 2400, 20), pick([5, 8, 12, 15, 16, 18, 22, 24, 28, 35])], ([b, p]) => whole(b * p / 100)), g = cl(N * (1 + (u ? P : -P) / 100)), m = cl(g / N), f = T[1] ? $ : n;
    return { q: T[0].replace('$G', $(g)).replace(/\bG\b/, n(g)).replace('P%', P + '%'), v: N, tol: 0.004, a: f(N), st: [[`The old amount is 100%. After ${u ? 'an increase' : 'a decrease'} of ${P}% it is ${u ? 100 + P : 100 - P}%.`, `multiplier = ${m}`], ['Write it as an equation.', `old × ${m} = ${n(g)}`], ['To go back, divide.', `${n(g)} ÷ ${m} = ${n(N)}`]],
      tr: [[cl(g * (1 - (u ? P : -P) / 100)), `You used ${P}% of the new amount. The ${P}% is of the old amount, so divide by ${m}.`], [cl(g * m), `You multiplied by ${m}. That goes forward again. To go back, divide by ${m}.`], [cl(g * P / 100), `That is ${P}% of the new amount. Think: ${n(g)} is ${u ? 100 + P : 100 - P}% of the old amount.`]] };
  },
  compound(d) {
    const u = up(d), y = between(2, 4), T = pick(u ? ['Hana puts $B in a bank account. It pays P% compound interest each year. Work out how much is in the account after Y years.', 'The value of a painting is $B. It increases by P% each year. Work out its value after Y years.'] : ['A car costs $B when it is new. Its value goes down by P% each year. Work out its value after Y years.', 'A machine has a value of $B. The value decreases by P% each year. Work out its value after Y years.']);
    const B = between(2000, 60000, 500), P = u ? pick([1.5, 2, 2.4, 2.5, 3, 3.5, 4, 5]) : pick([6, 8, 10, 12, 14, 15, 18]), m = cl(1 + (u ? P : -P) / 100), v = B * m ** y, w = Math.round(v), s = u ? '+' : '−';
    return { q: T.replace('$B', $(B)).replace('P%', P + '%').replace('Y', y) + ' Give your answer correct to the nearest dollar.', v, tol: 0.51, a: $(w), st: [[`${u ? 'Up' : 'Down'} ${P}% each year: find the multiplier.`, `1 ${s} ${P} ÷ 100 = ${m}`], [`${y} years, so use the power ${y}.`, `${n(B)} × ${m}${'⁰¹²³⁴'[y]}`], ['Work it out and round.', `= ${n(+v.toFixed(2))} ≈ ${n(w)}`]],
      tr: [[B * (1 + (u ? 1 : -1) * y * P / 100), `You used ${P}% of the first amount every year. In compound change each year starts from the new amount: use × ${m} ${y} times.`], [Math.abs(v - B), `That is only the ${u ? 'interest' : 'loss'}. The question asks for the total ${u ? 'amount' : 'value'}.`], [B * m, `That is after 1 year. The question asks for ${y} years.`], [B * m ** (y - 1), `That is after ${y - 1} year${y > 2 ? 's' : ''}. Use the power ${y}.`]] };
  },
  join() {
    if (Math.random() < 0.5) {
      const [a, b, s, t] = until(() => [pick([10, 15, 20, 25, 30, 40]), pick([5, 10, 12, 15, 20, 30]), pick([1, -1]), pick([1, -1])], ([p, q, i, j]) => Math.abs((1 + i * p / 100) * (1 + j * q / 100) - 1) > 0.03 && p !== q), A = cl(1 + s * a / 100), C = cl(1 + t * b / 100), k = cl(A * C), v = cl(Math.abs(k - 1) * 100), w = k > 1 ? 'increase' : 'decrease', say = (x, z) => `${z > 0 ? 'increases' : 'decreases'} by ${x}%`;
      return { q: `The price of a house ${say(a, s)} in one year. In the next year the price ${say(b, t)}. Work out the overall percentage ${w} in the price over the two years.`, v, tol: 0.004, a: v + '%', st: [['Write each change as a multiplier.', `× ${A} and × ${C}`], ['Multiply the multipliers.', `${A} × ${C} = ${k}`], ['Compare with 1.', `${k > 1 ? `${k} − 1` : `1 − ${k}`} = ${cl(Math.abs(k - 1))} = ${v}%`]], tr: [[Math.abs(s * a + t * b), 'You added the percentages. The second change is of the new price, so multiply the multipliers.'], [cl(k * 100), `That is the final price as a percentage of the first. The question asks for the ${w}.`]] };
    }
    const y = pick([2, 3]), P = pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5]), B = between(2000, 20000, 1000), F = +(B * (1 + P / 100) ** y).toFixed(2), r = (F / B) ** (1 / y);
    return { q: `Yusuf puts ${$(B)} in an account that pays x% compound interest each year. After ${y} years there is ${$(F)} in the account. Work out the value of x. Give your answer correct to 1 decimal place.`, v: P, tol: 0.051, a: 'x = ' + P, st: [[`Find the multiplier for all ${y} years.`, `${n(F)} ÷ ${n(B)} = ${+(F / B).toFixed(6)}`], [`Take the ${y === 2 ? 'square' : 'cube'} root for one year.`, `${y === 2 ? '√' : '∛'}${+(F / B).toFixed(6)} = ${+r.toFixed(4)}`], ['Turn it into a percentage.', `(${+r.toFixed(4)} − 1) × 100 = ${P}`]], tr: [[(F / B - 1) * 100, `That is the change over all ${y} years. You need one year: take the ${y === 2 ? 'square' : 'cube'} root of the multiplier.`]] };
  },
};
/** The skills that can be made, by the name of the idea in the Hub. */
const IDEA = { 'Increase or decrease by a percentage': 'change', 'Percentage change, profit and loss': 'percent', 'Reverse percentages': 'reverse', 'Compound interest and depreciation': 'compound', 'Find the rate, or join two changes': 'join' };
/** steps: the solution of the original question. It shows if the amount goes up or down, so the new question matches. */
export function maker(idea, steps) {
  const k = IDEA[idea]; if (!k) return null; const s = (steps || []).join(' ').toLowerCase(), dn = /reduc|decrease|fall|depreciat|discount|loss|less than/.test(s), uo = /increase|more|rise|interest|profit|up by/.test(s), d = dn && !uo ? 'down' : uo && !dn ? 'up' : undefined;
  let old = ''; return () => { let x; for (let i = 0; i < 9; i++) { x = MAKE[k](d, /profit/.test(s)); if (x.q !== old) break; } old = x.q; return x; };
}
export const _all = MAKE;
