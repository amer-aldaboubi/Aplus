/* What each chapter teaches, in teaching order, with one word that helps students remember it.
   Idea ids are explained in book/easy.js. FPM and S1 chapters take their ideas from the book itself. */
import { whereIs, paperById } from '../../book/data';

const M = {
  m01: 'N0 calc N7 F1 F2 N1 N2', m02: 'P1 P2 P3 P4 P5 F3 F4', m03: 'N3 N4 N5 N6', m04: 'N8 V1 V2 V3 V4 V5', m05: 'Q1 Q2 Q3 Q4 Q5 Q6',
  m06: 'N9 R5 C1 C2 C3 C4', m07: 'A1 A2 A3 A5 A4 B1', m08: 'L1 L2 L3', m09: 'E1 E2 L4 L5', m10: 'E3 E4 A6 E5 E6', m11: 'I1 I3 I2', m12: 'D1 D2 D3',
  m13: 'B2 B3 B4 B5', m14: 'G1 G2 G3 G4 G5 G6 J1 J2 J3 G7', m15: 'J4 J5 J6 J7', m16: 'S1 S2 S3 S4', m17: 'K1 K2 O1 O2 O3 O4', m18: 'T1 T2 T3 T4 T5 T6 T7 T8',
  m19: 'R1 R2 R3 R4 M1 M2 M3 M4', m20: 'O5 M5 M6', m21: 'X4 X5', m22: 'X1 X2 X3', m23: 'W1 W2', m24: 'Y1 Y2 Y3 Y6 H1 H2 H3 Y4 Y5', m25: 'H5 H4 H6 H7 H8 H9', m26: 'K3',
};

/** Ideas that are not in the exercise book. */
const EXTRA = {
  calc: {
    id: 'calc', t: 'Use your calculator well', what: 'The calculator follows the order of operations. You must tell it where the top and the bottom of a fraction start and end.',
    easy: [
      { t: 'A big fraction', q: 'Work out [3.4² + √{7.29}//8.5 − 2.1]', s: [['Work out the top.', '3.4² + √{7.29} = 11.56 + 2.7 = 14.26'], ['Work out the bottom.', '8.5 − 2.1 = 6.4'], ['Divide the top by the bottom.', '14.26 ÷ 6.4 = 2.228125']] },
      { t: 'Hours and minutes', q: 'Write 2 hours 24 minutes in hours.', s: [['There are 60 minutes in one hour.', '24 ÷ 60 = 0.4'], ['Put it with the 2 hours.', '2.4 hours']] },
    ],
    rule: ['Use the fraction key, or put brackets round the top and the bottom.', 'Write down all the figures first. Round only at the end.'],
    ex: { q: 'Work out [√{20.25} + 1.5²//3.7 − 1.3]. Give your answer correct to 3 significant figures.', s: [['Work out the top.', '4.5 + 2.25 = 6.75'], ['Work out the bottom.', '3.7 − 1.3 = 2.4'], ['Divide. Write all the figures.', '6.75 ÷ 2.4 = 2.8125'], ['Round to 3 significant figures.', '2.81']], a: '2.81' },
    bad: '2 hours 24 minutes = 2.24 hours', good: '2 hours 24 minutes = 2.4 hours',
    own: [['Work out 4.1³. Give 3 significant figures.', '68.921 = 68.9 to 3 s.f.'], ['Work out [√{6.25}//1.2 + 0.8]', '2.5 ÷ 2 = 1.25'], ['Write 1 hour 45 minutes in hours.', '1.75 hours']],
  },
};

export const ideasOf = (sid, tc) => {
  if (sid === 'm') return (M['m' + tc] || '').split(' ').filter(Boolean).map((id) => EXTRA[id] || (whereIs(id) || {}).idea).filter(Boolean);
  const part = (paperById(sid) || { parts: [] }).parts.find((p) => p.id === sid + tc);
  return part ? part.ideas : [];
};

/** [word, [[letter, what it stands for], …]] */
export const WORD = {
  m01: ['PRIME', [['P', 'Primes: break the number into primes'], ['R', 'Repeat until only primes are left'], ['I', 'In both circles: multiply for the HCF'], ['M', 'Multiply everything in the two circles for the LCM'], ['E', 'Equal bottoms before you add fractions']]],
  m02: ['POWER', [['P', 'Plus the powers when you multiply'], ['O', 'One is the answer when the power is 0'], ['W', 'When you divide, take away the powers'], ['E', 'Each power outside a bracket multiplies: (a²)³ = a⁶'], ['R', 'Root = fraction power: √a = a^{1/2}']]],
  m03: ['HALF', [['H', 'Half of the unit you rounded to'], ['A', 'Add it for the upper bound'], ['L', 'Lower bound: take it away'], ['F', 'Fraction: the biggest answer is upper ÷ lower']]],
  m04: ['TIMES', [['T', 'Turn the percentage into a multiplier'], ['I', 'Increase: the multiplier is more than 1'], ['M', 'Made smaller: the multiplier is less than 1'], ['E', 'Each year again: use a power'], ['S', 'Start value: divide by the multiplier']]],
  m05: ['SHARE', [['S', 'Sum of the parts'], ['H', 'How much is one part? Divide'], ['A', 'All shares: multiply one part'], ['R', 'Rise together: y = kx'], ['E', 'Else, one up and one down: y = [k//x]']]],
  m06: ['UNITS', [['U', 'Underline the units'], ['N', 'Now make them match'], ['I', 'Identify the formula'], ['T', 'Then put the numbers in'], ['S', 'See “per”? It means divide']]],
  m07: ['FACT', [['F', 'Factor out what is common first'], ['A', 'All terms in a bracket get multiplied'], ['C', 'Cancel factors, never terms'], ['T', 'Test it: expand again to check']]],
  m08: ['UNDO', [['U', 'Underline the letter you want'], ['N', 'No fractions: multiply them away'], ['D', 'Drive that letter to one side'], ['O', 'Out with the letter: factorise, then divide']]],
  m09: ['SOLVE', [['S', 'Same number in front of one letter'], ['O', 'Opposite signs: add. Same signs: take away'], ['L', 'Line and curve: put the line into the curve'], ['V', 'Value of the other letter: put the first one back'], ['E', 'Examine: check in both equations']]],
  m10: ['ZERO', [['Z', 'Zero on one side first'], ['E', 'Easy way: factorise'], ['R', 'Reach for the formula if it does not factorise'], ['O', 'Often two answers: give both']]],
  m11: ['SIGN', [['S', 'Solve it like an equation'], ['I', 'If you × or ÷ by a negative, turn the sign'], ['G', 'Graph: full line for ≤ ≥, broken line for < >'], ['N', 'Number line: full circle for ≤ ≥, empty for < >']]],
  m12: ['STEP', [['S', 'Spot the difference d'], ['T', 'Term n: a + (n − 1)d'], ['E', 'Everything added: Sₙ = [n//2][2a + (n − 1)d]'], ['P', 'Put two facts into two equations']]],
  m13: ['FOG', [['F', 'f(x): put the number where x is'], ['O', 'Order: in fg(x), g goes first'], ['G', 'Go back: the inverse undoes f']]],
  m14: ['LINE', [['L', 'Look for two clear points'], ['I', 'Increase in y ÷ increase in x is the gradient'], ['N', 'Negative and upside down: perpendicular lines'], ['E', 'Equal gradients: parallel lines']]],
  m15: ['DROP', [['D', 'Drop the power to the front'], ['R', 'Reduce the power by 1'], ['O', '0 gradient: a turning point'], ['P', 'Position, then velocity, then acceleration']]],
  m16: ['CUP', [['C', 'Centre first: fill the middle of the diagram'], ['U', 'Union ∪: in one set or the other or both'], ['P', 'Part in both ∩: only the overlap']]],
  m17: ['ANGLE', [['A', 'Angles on a line: 180°'], ['N', 'Next, round a point: 360°'], ['G', 'Give a reason for every step'], ['L', 'Look for radii: they make isosceles triangles'], ['E', 'Exterior angles of a polygon: 360°']]],
  m18: ['SOH CAH TOA', [['SOH', 'sin = opposite ÷ hypotenuse'], ['CAH', 'cos = adjacent ÷ hypotenuse'], ['TOA', 'tan = opposite ÷ adjacent'], ['+', 'No right angle? Use the sine rule or the cosine rule']]],
  m19: ['AREA', [['A', 'Answer in square units (volume: cubic units)'], ['R', 'Radius is half of the diameter'], ['E', 'Each sector is [θ//360] of the circle'], ['A', 'Add the parts, or take away the missing part']]],
  m20: ['SCALE', [['S', 'Same angles in both shapes'], ['C', 'Compare two matching sides'], ['A', 'Area: use k²'], ['L', 'Length: use k'], ['E', 'Everything inside (volume): use k³']]],
  m21: ['MOVE', [['M', 'Mirror line for a reflection'], ['O', 'Orbit (rotation): centre, angle, direction'], ['V', 'Vector for a translation'], ['E', 'Enlargement: scale factor and centre']]],
  m22: ['PATH', [['P', 'Pick a route you know'], ['A', 'Against the arrow: change the sign'], ['T', 'Tidy the a and the b parts'], ['H', 'Has a common multiple? Then they are parallel']]],
  m23: ['NORTH', [['N', 'North line first'], ['O', 'Only turn clockwise'], ['R', 'Read three figures: 060°'], ['T', 'Turn 180° for the way back'], ['H', 'Hold the compass: do not change its width']]],
  m24: ['CLASS', [['C', 'Cumulative: add as you go, plot at the end of the class'], ['L', 'Look at the middle of the class for the mean'], ['A', 'Area of a bar is the frequency'], ['S', 'Spread: upper quartile − lower quartile'], ['S', 'Say it: compare one average and one spread']]],
  m25: ['TREE', [['T', 'Total of all the probabilities is 1'], ['R', 'Run along the branches: multiply'], ['E', 'Either path: add'], ['E', 'Every item not put back makes the total smaller']]],
  m26: ['SIDE', [['S', 'Sides: which are equal? Which are parallel?'], ['I', 'Inside angles add up to 360°'], ['D', 'Diagonals: do they cut in half? At 90°?'], ['E', 'Equal halves: look for symmetry']]],
  f01: ['LOG', [['L', 'Log is the power: logₐ b = c means a^{c} = b'], ['O', 'One log: add means multiply, take away means divide'], ['G', 'Get the same base before you join them']]],
  f02: ['ROOTS', [['R', 'Roots: sum = −[b//a], product = [c//a]'], ['O', 'Only b² − 4ac tells you how many roots'], ['O', 'Order it as a square for the greatest or least value'], ['T', 'Two new roots: find their sum and product'], ['S', 'So the equation is x² − (sum)x + product = 0']]],
  f03: ['FIT', [['F', 'f(a) = 0 means (x − a) is a factor'], ['I', 'If it is not 0, f(a) is the remainder'], ['T', 'Then divide, and factorise what is left']]],
  f04: ['DRAW', [['D', 'Denominator = 0 gives the vertical asymptote'], ['R', 'Run x to big numbers for the horizontal one'], ['A', 'Axes: put x = 0, then y = 0'], ['W', 'Write the line you need, then draw it']]],
  f05: ['SUM', [['S', 'Same difference each time: arithmetic'], ['U', 'Unchanging ratio: geometric'], ['M', 'Minus one to one: if −1 < r < 1, S_{∞} = [a//1 − r]']]],
  f06: ['ONE', [['O', 'One comes first: change it to (1 + …)'], ['N', 'n negative or a fraction: it never ends'], ['E', 'Every time, say which x are allowed']]],
  f07: ['BACK', [['B', 'b − a takes you from A to B'], ['A', 'Add the steps along the route'], ['C', 'Compare the a parts, then the b parts'], ['K', 'k times a vector is parallel to it']]],
  f08: ['LINE', [['L', 'Length: Pythagoras with the two differences'], ['I', 'Increase in y ÷ increase in x is the gradient'], ['N', 'Negative and upside down: perpendicular'], ['E', 'Each ratio m : n cuts the line into m + n parts']]],
  f09: ['CHAIN', [['C', 'Chain rule: outside first, then × inside'], ['H', 'Halt: [dy//dx] = 0 at a turning point'], ['A', 'And [d²y//dx²] tells you maximum or minimum'], ['I', 'Inverse and negative: the gradient of the normal'], ['N', 'Near a point: δy ≈ [dy//dx] × δx']]],
  f10: ['AREA', [['A', 'Add 1 to the power'], ['R', 'Reduce by dividing by the new power'], ['E', 'End values: top − bottom'], ['A', 'Always + c when there are no end values']]],
  f11: ['SVA', [['S', 's: how far from O'], ['V', 'v = [ds//dt]. At rest means v = 0'], ['A', 'a = [dv//dt]. Go back by integrating, with + c']]],
  f12: ['TRIG', [['T', 'Turn degrees into radians: × [π//180]'], ['R', 'rθ is the arc, [1//2]r²θ is the sector'], ['I', 'Identity: sin²θ + cos²θ = 1'], ['G', 'Get every answer in the range']]],
  s01: ['DATA', [['D', 'Density = frequency ÷ class width'], ['A', 'Average = [∑x//n]'], ['T', 'The variance = [∑x²//n] − mean²'], ['A', 'Always use the outlier rule in the question']]],
  s02: ['GIVEN', [['G', 'Given B: divide by P(B)'], ['I', 'Independent: P(A ∩ B) = P(A) × P(B)'], ['V', 'Venn diagram: start in the middle'], ['E', 'Exclusive: P(A ∩ B) = 0'], ['N', 'Never forget to take away the overlap in P(A ∪ B)']]],
  s03: ['LINE', [['L', 'Line: y = a + bx'], ['I', 'Inside the data you can trust it, outside you cannot'], ['N', 'Near 1 or −1: strong. Near 0: weak'], ['E', 'Explain a and b with the words of the question']]],
  s04: ['SUM', [['S', 'Sum of the probabilities is 1'], ['U', 'Use ∑x P(X = x) for E(X)'], ['M', 'Minus the square: Var(X) = E(X²) − (E(X))²']]],
  s05: ['ZED', [['Z', 'z = [x − μ//σ]'], ['E', 'Every time, draw the curve and shade'], ['D', 'Decide: Φ(z) or 1 − Φ(z)']]],
};

/** Moving lessons in learn/: chapter -> [[name, page]]. The rules each one shows are in learn/lessons.js. */
const mv = (c, t) => [t, 'lesson.html#' + c];
export const MOVING = {
  m09: [mv('m09', 'Simultaneous equations')], m10: [mv('m10', 'Quadratic graphs')], m11: [mv('m11', 'Inequalities')], m14: [mv('m14', 'Straight lines')], m15: [mv('m15', 'Differentiation')],
  m17: [['Circle theorems', 'index.html'], mv('m17', 'Angles')], m18: [mv('m18', 'Pythagoras and trigonometry')], m19: [mv('m19', 'Arcs and sectors')], m20: [mv('m20', 'Similar shapes')],
  m21: [mv('m21', 'Transformations')], m22: [mv('m22', 'Vectors')], m24: [mv('m24', 'Histograms and cumulative frequency')],
  f01: [mv('f01', 'Exponentials and logs')], f02: [mv('f02', 'Quadratic graphs')], f07: [mv('f07', 'Vectors')], f08: [mv('f08', 'Straight lines')], f09: [mv('f09', 'Differentiation')], f10: [mv('f10', 'Area under a curve')], f12: [mv('f12', 'The sine graph')],
  s01: [mv('s01', 'Histograms')], s03: [mv('s03', 'Correlation and regression')], s05: [mv('s05', 'The normal distribution')],
};

/** Idea -> the graph in labs.js that the student can move inside that idea. */
export const LAB_OF = {
  G2: 'straight', G3: 'perp', G6: 'sine', J1: 'move', J2: 'solve', J3: 'tangent', J4: 'derive', J5: 'turning', J6: 'fence', A6: 'square', L5: 'cross',
  fa6: 'expo', fb1: 'square2', fb2: 'disc', fc3: 'cross', fd1: 'asym', fd3: 'solve', fi2: 'straight', fi3: 'perp', fj3: 'normal', fj4: 'turning2', fj5: 'fence', fk2: 'under', fn2: 'cosine',
  sb3: 'coding', sd4: 'fit', se4: 'expect', sf1: 'under1', sf2: 'under1', sf3: 'spread',
  T7: 'diagonal', T8: 'baseangle', M1: 'prism', M2: 'net tin', M3: 'cone', M4: 'frustum', fn4: 'pyramid', fk4: 'aboutx', fk5: 'abouty', W2: 'bisect angbis sides3 loci',
};
