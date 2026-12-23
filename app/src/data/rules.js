/*
  Rules that a worked solution uses. They stand above the steps, so a student does not have to remember them.
  [words in the hint or in a step, the rule, the idea that teaches it, the topics where it counts, (not used), not when the line says this]
  The rule is written in the markup of the notes ([a//b] fraction, ^{..} power, √{..} root).
*/
import { hintOf } from './lines';

const TRI = 'm18 m19 m20 m23 f12 f09', ANG = 'm17 m18 m19 m23 m26', SOL = 'm19 m20 m15 f09';
const R = [
  // triangles
  [/pythagoras/i, 'a² + b² = c²   c is the longest side', 'T1', TRI + ' m17 m14 f07 f08', /a² \+ b² = c²/],
  [/cosine rule/i, 'a² = b² + c² − 2bc cos A   side a is opposite angle A', 'T5', TRI, /a² = b² \+ c²/],
  [/sine rule/i, '[a//sin A] = [b//sin B]   side a is opposite angle A', 'T4', TRI, /a\/sin A|sin A\/a/],
  [/½ab ?sin|\(1\/2\)ab ?sin|½ × [\d.]+² × sin|(½|\(1\/2\)) ?(×)? ?[(\d.][^=]{1,24} ?× ?sin|(1\/2|½)\)?\([^=]{1,24}sin/i, 'Area of a triangle = [1//2]ab sin C   C is between a and b', 'T6', TRI],
  [/trigonometry|sohcahtoa|\bopposite\b.*\b(adjacent|next to|hypotenuse)\b|\b(adjacent|next to|hypotenuse)\b.*\b(opposite|adjacent|hypotenuse|angle)\b|(sin|cos|tan) [^=]{1,14}= ?[^=]{1,12} ?÷ ?[A-Z]{2}\b|use (sin|cos|tan|sine|cosine|tangent)\b(?! rule)/i, 'sin = [opp//hyp]   cos = [adj//hyp]   tan = [opp//adj]', 'T2', TRI + ' m17', null, /sine rule|cosine rule|sin\(A|identit/i],
  // angles
  [/angle at the centre|at the centre is twice/i, 'Angle at the centre = 2 × angle at the circumference   (same arc)', 'O2', ANG],
  [/cyclic quadrilateral/i, 'Cyclic quadrilateral: opposite angles add up to 180°', 'O2', ANG],
  [/alternate segment/i, 'Angle between tangent and chord = angle in the alternate segment', 'O3', ANG],
  [/angle in a semicircle|semicircle is 90/i, 'The angle in a semicircle is 90°', 'O2', ANG],
  [/tangent.{0,60}radius|radius.{0,60}tangent/i, 'A tangent and a radius meet at 90°', 'O3', ANG],
  [/same segment/i, 'Angles in the same segment are equal', 'O2', ANG],
  [/chords? (that )?cross|parts of (one|the other) chord|part outside|outside part/i, 'Two chords that cross: part × part = part × part', 'O4', 'm17'],
  [/co-interior/i, 'Co-interior angles add up to 180°', 'K1', ANG],
  [/alternate angles?/i, 'Alternate (Z) angles are equal', 'K1', ANG],
  [/corresponding angles?/i, 'Corresponding (F) angles are equal', 'K1', ANG],
  [/interior angles?.{0,50}(polygon|pentagon|hexagon|octagon|sides)|\(n − 2\) ?×? ?180|− 2\) × 180/i, 'Inside angles of a polygon add up to (n − 2) × 180°', 'O1', ANG + ' m12'],
  [/exterior angles?/i, 'Outside angles of a polygon add up to 360°', 'O1', ANG],
  [/isosceles/i, 'Isosceles: two equal sides, so two equal angles', 'K2', 'm17 m26'],
  [/\bbearing/i, 'A bearing: start at north, turn clockwise, write 3 digits', 'W1', 'm18 m23'],
  // area and volume
  [/circumference (of|=|is)|arc (of the |of a )?semicircle|semicircle('s)? arc|half (of )?(a|the) circumference|π × diameter/i, 'Circumference = 2πr = πd', 'R2', 'm19 m06', null, /angle|same arc/i],
  [/area of (the |a |each |one )?(circle|semicircle|quarter|hemisphere's base)|circle('s)? area/i, 'Area of a circle = πr²', 'R2', 'm19 m20 m15'],
  [/area of (the |a |each )?sector|sector('s)? area|\bsector\b.{0,30}minus|minus.{0,20}\bsector\b/i, 'Area of a sector = [θ//360] × πr²', 'R3', 'm19 m17'],
  [/\barc\b.{0,18}(length|=)|length of (the |an )?arc|curved edge|arc of (the|a) (sector|circle)/i, 'Arc = [θ//360] × 2πr', 'R3', 'm19', null, /semicircle/i],
  [/trapezium/i, 'Area of a trapezium = [1//2](a + b)h', 'R1', 'm19 m06 m07 m10', null, /corner|enlarge|rotate/i],
  [/volume.{0,24}cone|cone.{0,24}volume/i, 'Volume of a cone = [1//3]πr²h', 'M3', SOL + ' f10'],
  [/volume.{0,24}(sphere|hemisphere|\bball\b)|(sphere|hemisphere).{0,24}volume/i, 'Volume of a sphere = [4//3]πr³', 'M3', SOL],
  [/volume.{0,24}cylinder|cylinder.{0,24}volume/i, 'Volume of a cylinder = πr²h', 'M1', SOL + ' f10'],
  [/volume.{0,24}prism|prism.{0,24}volume|cross-section(al)? (area )?×|cross-section.{0,30}length/i, 'Volume of a prism = area of the end × length', 'M1', SOL + ' m06'],
  [/volume.{0,24}pyramid|pyramid.{0,24}volume/i, 'Volume of a pyramid = [1//3] × base area × height', 'M3', SOL],
  [/curved (surface|part|area).{0,30}cylinder|cylinder.{0,30}curved/i, 'Curved area of a cylinder = 2πrh', 'M2', SOL],
  [/curved (surface|part|area).{0,30}cone|cone.{0,30}curved/i, 'Curved area of a cone = πrl   l is the sloping height', 'M3', SOL],
  [/surface area.{0,24}(sphere|hemisphere)|(sphere|hemisphere).{0,24}surface|curved part of the hemisphere/i, 'Area of a sphere = 4πr²', 'M3', SOL],
  [/area (scale )?factor|ratio of (the |their )?(surface )?areas|volume (scale )?factor|ratio of (the |their )?volumes|area ratio|volume ratio/i, 'Lengths × k   areas × k²   volumes × k³', 'M6', 'm20 m19'],
  [/scale factor/i, 'Scale factor = [new length//old length]', 'M5', 'm20', null, /area|volume/i],
  // number
  [/standard form/i, 'Standard form: one digit (1 to 9) in front of the point, then × 10^{n}', 'F3', 'm02 m06'],
  [/(upper|lower) bound[^.]*(÷|\/)|bound.*\b(top|bottom)\b/i, 'Biggest answer: biggest top ÷ smallest bottom   Smallest answer: smallest top ÷ biggest bottom', 'N5', 'm03'],
  [/bound|nearest|significant|decimal place/i, 'Bounds: go half a unit down and half a unit up', 'N4', 'm03'],
  [/\bhcf\b|highest common factor/i, 'HCF: the primes in both numbers, with the smaller powers', 'F2', 'm01'],
  [/\blcm\b|lowest common multiple/i, 'LCM: every prime, with the bigger powers', 'F2', 'm01'],
  [/recurring|repeat/i, 'Multiply by 10, 100, … until the same digits repeat. Then subtract', 'N2', 'm01'],
  [/compound|(each|every|per) year|multiplier/i, 'After n years = start × (multiplier)^{n}', 'V4', 'm04', null, /original|before/i],
  [/original (price|value|amount|number|cost)|before the (increase|sale|reduction|rise)|reverse/i, 'Go back: divide by the multiplier', 'V3', 'm04', null, /÷ (the )?original|percentage (profit|loss|increase|decrease|change)/i],
  [/percentage (increase|decrease|change|profit|loss)|as a percentage of/i, 'Percentage change = [change//original] × 100', 'V2', 'm04'],
  [/\bspeed\b/i, 'Speed = [distance//time]', 'C1', 'm06 m14 m03 m18', null, /km\/h to m\/s|m\/s to km\/h/i],
  [/\bdensity\b/i, 'Density = [mass//volume]', 'C3', 'm06 m03 m19'],
  [/\bpressure\b/i, 'Pressure = [force//area]', 'C4', 'm06 m03 m05'],
  [/share|ratio/i, 'Add the parts. One part = total ÷ (number of parts)', 'Q1', 'm05', null, /difference|more than|proportion/i],
  [/conjugate|remove the (surd|root)|rationalis/i, '(√{a} + b)(√{a} − b) = a − b²', 'P5', 'm02'],
  [/conjugate|remove the (surd|root)|rationalis/i, '(√{a} + b)(√{a} − b) = a − b²', 'fa1', 'f01 f12'],
  [/simplify the (surd|root)|square factor|biggest square|√\d+ = √\d+ × √|√\(\d+ × \d+\) = /i, '√{ab} = √{a} × √{b}', 'P4', 'm02'],
  // powers
  [/add the powers|subtract the powers|multiply the powers|index laws?|same base|powers of \d/i, 'a^{m} × a^{n} = a^{m + n}   a^{m} ÷ a^{n} = a^{m − n}   (a^{m})^{n} = a^{mn}', 'P1', 'm01 m02 m07 m08 f01 f05'],
  [/negative power|minus power|\^\(−|[²³ⁿ]?⁻[¹²³⁴]/i, 'a^{−n} = [1//a^{n}]', 'P2', 'm02 m07 m08 m15 f01 f06 f09 f10', null, /f⁻¹|g⁻¹|h⁻¹|sin⁻¹|cos⁻¹|tan⁻¹|× 10⁻/],
  [/fractional power|power of a half|cube root|\^\(\d\/\d\)/i, 'a^{[1//2]} = √{a}   a^{[1//3]} = ∛{a}   a^{[2//3]} = (∛{a})²', 'P2', 'm02 m07 m08'],
  // algebra
  [/two squares/i, 'a² − b² = (a − b)(a + b)', 'A3', 'm07 m10 m02 f02 f03'],
  [/quadratic formula|with the formula|use the formula|(\b[xtrwynk]) = [\[(](−|\d|−\()[^=]{0,12} ?± ?√/i, 'x = [−b ± √{b² − 4ac}//2a]', 'E4', 'm09 m10 m14 m15 m18 m19 m12 f02 f03 f05 f12'],
  [/complet(e|ing) the square/i, 'x² + bx = (x + [b//2])² − ([b//2])²', 'A6', 'm10 m13 m14 m07'],
  [/complet(e|ing) the square/i, 'x² + bx = (x + [b//2])² − ([b//2])²', 'fb1', 'f'],
  [/factoris/i, 'Find two numbers: multiply to c, add to b.   x² + bx + c = (x + ?)(x + ?)', 'A3', 'm10', null, /common factor/i],
  [/simultaneous|equation [12]\b/i, 'Make one letter match. Add or subtract the equations. Put it back', 'L4', 'm09'],
  [/make .{1,14} the subject|rearrang/i, 'Do the opposite on both sides, one step at a time', 'L2', 'm08'],
  [/discriminant|b² − 4ac|(equal|real|distinct|no) .{0,8}roots/i, 'b² − 4ac > 0: two roots   = 0: equal roots   < 0: no real roots', 'fb2', 'f02 f03 f04 f08 f09 f11'],
  [/sum.{0,20} of (the |its )?(new )?roots|α \+ β/i, 'α + β = −[b//a]   αβ = [c//a]', 'fb3', 'f02'],
  [/new roots|new equation|x² − \(sum\)/i, 'New equation: x² − (sum)x + product = 0', 'fb4', 'f02'],
  [/factor theorem|is a factor/i, 'f(a) = 0 means (x − a) is a factor', 'fc1', 'f03 f05 f04 f10'],
  [/remainder/i, 'Divide f(x) by (x − a): the remainder is f(a)', 'fc1', 'f03'],
  [/directly proportional|direct proportion|proportional to/i, 'Direct proportion: y = kx. Find k first', 'Q5', 'm05', null, /inverse/i],
  [/inversely|inverse proportion/i, 'Inverse proportion: y = [k//x]. Find k first', 'Q6', 'm05'],
  [/inverse|f⁻¹|g⁻¹|h⁻¹/i, 'Inverse: write y = f(x), then find x', 'B4', 'm13'],
  [/\b(fg|gf|ff|gg)\b|composite|inside first/i, 'fg(x): do g first, then f', 'B3', 'm13'],
  [/domain|range/i, 'Domain: the x values you can put in. Range: the y values you get out', 'B2', 'm13'],
  [/inequalit|flip the sign|turn the sign/i, 'Multiply or divide by a negative number: turn the sign round', 'I1', 'm11 f03', null, /region|corner|boundary/i],
  // graphs
  [/perpendicular/i, 'Perpendicular lines: flip the gradient and change its sign', 'G3', 'm14', null, /bisector of angle|triangle area/i],
  [/perpendicular/i, 'Perpendicular lines: the gradients multiply to −1', 'fi3', 'f08'],
  [/parallel/i, 'Parallel lines have the same gradient', 'G3', 'm14'],
  [/change in y|gradient[^.=]{0,24}= ?\(?[^.=]*(÷|\/)|two points on (it|the line|the tangent)/i, 'Gradient = [change in y//change in x]', 'G1', 'm14 f08', null, /dy\/dx|−1 ?(÷|\/)/i],
  [/y = mx \+ c|y-intercept/i, 'y = mx + c   m is the gradient, c is on the y-axis', 'G2', 'm14 m11'],
  [/midpoint/i, 'Midpoint: add the two x and halve. Add the two y and halve', 'G1', 'm14 f08'],
  [/f\(x\) ?[+−] ?\d|f\(x ?[+−] ?\d|f\(\d?½?x\)|\d ?f\(x\)|−f\(x\)|moves? the (graph|curve)/i, 'f(x) + 5: up 5   f(x + 5): left 5   2f(x): y × 2   f(2x): x ÷ 2', 'J1', 'm14', null, /inverse/i],
  [/equation of (the |a |l|this )?(line|tangent|normal|l\b)|y − y₁/i, 'y − y_{1} = m(x − x_{1})', 'fi2', 'f08 f09 f10'],
  [/in the ratio/i, 'Ratio a : b from A to B: go [a//a + b] of the way', 'fi4', 'f08'],
  [/asymptote/i, 'Vertical asymptote: the bottom is 0. Horizontal asymptote: y for very big x', 'fd1', 'f04'],
  // sequences
  [/common difference|n ?th term|arithmetic/i, 'nth term = a + (n − 1)d', 'D1', 'm12', null, /geometric/i],
  [/\bsum\b/i, 'S_{n} = [n//2](2a + (n − 1)d)', 'D2', 'm12'],
  [/arithmetic|common difference|\bd = /i, 'nth term = a + (n − 1)d   S_{n} = [n//2](2a + (n − 1)d)', 'fe2', 'f05', null, /geometric/i],
  [/geometric|common ratio|\br = /i, 'nth term = ar^{n − 1}   S_{n} = [a(1 − r^{n})//1 − r]', 'fe3', 'f05'],
  [/sum to infinity|S∞|convergent/i, 'S_{∞} = [a//1 − r]   (r is between −1 and 1)', 'fe4', 'f05'],
  // logs and series
  [/log law|laws? of log|add (the )?logs|one log|single log|split the log|log.{0,30}combine|combine.{0,30}log/i, 'log a + log b = log ab   log a − log b = log [a//b]   log a^{k} = k log a', 'fa3', 'f01 f04 f05'],
  [/change (of|the|every|all|log).{0,16}base|to base \d|same base/i, 'log_{a} b = [log_{c} b//log_{c} a]', 'fa5', 'f01'],
  [/undo the log|remove the log|take the log away|drop the log|log.{0,30}power of|power of.{0,30}log/i, 'log_{a} b = c means a^{c} = b', 'fa3', 'f01 f04'],
  [/binomial|expansion|expand \(1|expand \(/i, '(1 + x)^{n} = 1 + nx + [n(n − 1)//2]x² + [n(n − 1)(n − 2)//6]x³ + …', 'fg2', 'f06'],
  // calculus
  [/product rule/i, 'Product rule: [dy//dx] = v[du//dx] + u[dv//dx]', 'fj2', 'f09'],
  [/quotient rule/i, 'Quotient rule: [dy//dx] = ( v[du//dx] − u[dv//dx] ) ÷ v²', 'fj2', 'f09 f04'],
  [/chain rule/i, 'Chain rule: [dy//dx] = [dy//du] × [du//dx]', 'fj2', 'f09 f10', null, /dV|dA|dh|dr|rate/],
  [/connected rates?|rates? of change|\bdV\/dt|\bdA\/dt|\bdr\/dt|\bdh\/dt|how fast/, 'Rates: [dV//dt] = [dV//dr] × [dr//dt]', 'fj6', 'f09'],
  [/turning points?|stationary|maximum|minimum|greatest|least/i, 'At a turning point [dy//dx] = 0', 'J5', 'm15'],
  [/turning points?|stationary|maximum|minimum/i, 'At a turning point [dy//dx] = 0', 'fj4', 'f09'],
  [/second derivative|d²[yVACSP]\/d[a-z]²|minimum or|maximum or/i, '[d²y//dx²] > 0: minimum   [d²y//dx²] < 0: maximum', 'fj4', 'f09', null, /show that|left side|both sides/i],
  [/differentiat|dy\/dx|ds\/dt|dv\/dt/i, 'Differentiate: x^{n} becomes nx^{n − 1}', 'J4', 'm15'],
  [/differentiat|dy\/dx/i, 'x^{n} → nx^{n − 1}   sin x → cos x   cos x → −sin x   e^{x} → e^{x}', 'fj1', 'f09'],
  [/\bnormal\b/i, 'Normal: gradient = −1 ÷ (gradient of the tangent)', 'fj3', 'f09 f10'],
  [/volume|rotat|solid/i, 'About the x-axis: V = π∫y² dx', 'fk4', 'f10', null, /y-axis|x² dy/i],
  [/about the y-axis|x² dy/i, 'About the y-axis: V = π∫x² dy', 'fk5', 'f10'],
  [/integrat|∫/i, '∫x^{n} dx = [x^{n + 1}//n + 1] + c', 'fk1', 'f10 f11', null, /(sin|cos|e\^)/i],
  [/∫.{0,30}(sin|cos|e\^)|integrat.{0,40}(sin|cos|e\^)/i, '∫sin ax dx = −[cos ax//a]   ∫cos ax dx = [sin ax//a]   ∫e^{ax} dx = [e^{ax}//a]', 'fk1', 'f10 f12'],
  [/velocity|acceleration|displacement|at rest|\bv = |\ba = /i, 's → v → a: differentiate   a → v → s: integrate', 'J7', 'm15', null, /graph of/i],
  [/velocity|acceleration|displacement|at rest|speed|distance/i, 's → v → a: differentiate   a → v → s: integrate', 'fm1', 'f11'],
  // vectors
  [/parallel|straight line|multiple/i, 'Parallel vectors: one is a number × the other', 'X3', 'm22'],
  [/parallel|straight line|multiple|collinear/i, 'Parallel vectors: one is a number × the other', 'fh3', 'f07'],
  [/route|write [A-Z]{2}|go from|[A-Z]{2} = [A-Z]{2} \+ [A-Z]{2}|path/i, 'From A to B: go A to O, then O to B', 'X2', 'm22 f07'],
  [/unit vector/i, 'Unit vector = vector ÷ its length', 'fh2', 'f07'],
  [/length|magnitude|\|[a-zA-Z]{1,2}\|/i, 'Length of xi + yj = √{x² + y²}', 'fh2', 'f07'],
  // trig identities
  [/sin² ?[θxAα] ?\+ ?cos²|cos² ?[θxAα]? ?= ?1 − ?sin²|sin² ?[θxAα]? ?= ?1 − ?cos²/i, 'sin²θ + cos²θ = 1', 'fn5', 'f12 f10'],
  [/addition formula|compound angle|sin\(A ± B\)|cos\(A ± B\)|tan\(A ± B\)|expand (sin|cos|tan)\(/i, 'sin(A ± B) = sin A cos B ± cos A sin B   cos(A ± B) = cos A cos B ∓ sin A sin B', 'fn6', 'f12'],
  [/double angle|sin 2A|cos 2A|2 ?sin A ?cos A|sin 2θ = 2|cos 2θ = /i, 'sin 2A = 2 sin A cos A   cos 2A = 1 − 2sin²A = 2cos²A − 1', 'fn6', 'f12 f10'],
  [/tan ?[θxA]? ?= ?sin ?[θxA]?\/cos/i, 'tan θ = [sin θ//cos θ]', 'fn5', 'f12'],
  [/radian|½r²θ|\(1\/2\)r²θ|\brθ\b|\barc\b|\bsector\b/i, 'Arc = rθ   Sector = [1//2]r²θ   (θ in radians)', 'fn1', 'f12 f09'],
  // statistics (Maths A)
  [/frequency density|histogram/i, 'Frequency = frequency density × class width', 'H3', 'm24'],
  [/estimate.{0,24}mean|midpoint × frequency|mean.{0,20}(grouped|frequency)/i, 'Mean = [total of (middle × frequency)//total frequency]', 'Y3', 'm24'],
  [/\bmean\b/i, 'Mean = [total//how many]', 'Y1', 'm24', null, /midpoint|grouped|frequency|median/i],
  [/interquartile|\biqr\b/i, 'IQR = upper quartile − lower quartile', 'Y4', 'm24'],
  [/cumulative/i, 'Median at [1//2] of the total   LQ at [1//4]   UQ at [3//4]', 'Y5', 'm24'],
  [/pie chart/i, 'Angle = [frequency//total] × 360°', 'Y6', 'm24'],
  [/at least one/i, 'P(at least one) = 1 − P(none)', 'H7', 'm25', null, /study|language|plays?|play\b/i],
  [/without replacement|not put back|no replacement|are left|not replaced/i, 'Nothing goes back: the bottom number goes down by 1', 'H8', 'm25'],
  [/tree|branch|and then|both\b|then multiply/i, 'Along the branches: ×   Different paths: +', 'H6', 'm25 s02 s04'],
  [/add (up )?to 1|total(s)? 1|sum to 1/i, 'All the probabilities add up to 1', 'H4', 'm25 s04 s02'],
  [/how many times|expect|estimate/i, 'Expected number = probability × number of tries', 'H4', 'm25'],
  [/∩|∪|′|both circles|overlap/i, '∩ in both   ∪ in one or both   A′ not in A', 'S1', 'm16 s02'],
  // Statistics 1
  [/standard deviation|variance/i, 'Variance = [Σx²//n] − (mean)²   Standard deviation = √{variance}', 'sb2', 's01'],
  [/interpolat|way into|into the class|of the way/i, 'Start of the class + [how many more//how many in the class] × width', 'sb4', 's01'],
  [/outlier/i, 'Outlier: below Q_{1} − 1.5 × IQR or above Q_{3} + 1.5 × IQR', 'sb6', 's01'],
  [/skew/i, 'Q_{3} − Q_{2} > Q_{2} − Q_{1}: positive skew   Q_{3} − Q_{2} < Q_{2} − Q_{1}: negative skew', 'sb8', 's01'],
  [/histogram|frequency density|bar\b/i, 'Area of a bar = k × frequency', 'sb7', 's01'],
  [/cod(e|ed|ing)/i, 'y = ax + b: mean changes the same way. Standard deviation: only × a', 'sb3', 's01 s03'],
  [/correlation|\br = /i, 'r = [S_{xy}//√{S_{xx}S_{yy}}]', 'sd2', 's03'],
  [/\bS[a-z]{2} = /, 'S_{xx} = Σx² − [(Σx)²//n]   S_{xy} = Σxy − [Σx Σy//n]', 'sd2', 's03'],
  [/regression|\bb = S/i, 'b = [S_{xy}//S_{xx}]   a = ȳ − bx̄   y = a + bx', 'sd4', 's03'],
  [/P\([A-Z] ?∪ ?[A-Z]\)/, 'P(A ∪ B) = P(A) + P(B) − P(A ∩ B)', 'sc2', 's02'],
  [/\bgiven\b|P\([A-Za-z ]+\|/i, 'P(A | B) = [P(A ∩ B)//P(B)]', 'sc3', 's02 s04 s05 m25 m16', null, /given (that )?(the )?(mean|in the question|values|data|vector)|is given|are given|\(given\)/i],
  [/independent/i, 'Independent: P(A ∩ B) = P(A) × P(B)', 'sc4', 's02 s04'],
  [/mutually exclusive/i, 'Mutually exclusive: P(A ∩ B) = 0', 'sc4', 's02'],
  [/Var\(\d*[a-zA-Z]? ?[+−]? ?\d+[A-Z]?|Var\(\d+[A-Z]|E\(\d+[A-Z] ?[+−]?|E\(\d+ ?[+−] ?\d*[A-Z]\)|E\(aX|Var\(aX/, 'E(aX + b) = aE(X) + b   Var(aX + b) = a²Var(X)', 'se4', 's04'],
  [/Var\(X\)|E\(X²\)|variance/i, 'Var(X) = E(X²) − (E(X))²', 'se3', 's04'],
  [/E\([A-Z]\)|expected/i, 'E(X) = Σx P(X = x)', 'se3', 's04'],
  [/\bF\(/, 'F(3) = P(X ≤ 3): add all the probabilities up to 3', 'se2', 's04'],
  [/standardis|\bz ?=|P\(Z|normal/i, 'z = [x − μ//σ]', 'sf1', 's05'],
];
/** The hint lines that belong to one part of a question. */
export function hintFor(d, gi) {
  const g = d.groups[gi], H = hintOf(d.idea || ''), own = H.filter((x) => x.part && (g.label.startsWith(x.part) || x.part.startsWith(g.label)));
  return { own: own.flatMap((x) => x.t), all: H.filter((x) => !x.part).flatMap((x) => x.t) };
}
/** The rules that part gi of a worked solution needs, at most three. The general hint counts only when the question has one part. */
export function rulesFor(d, gi, key) {
  const o = [], topic = key.slice(0, 3), h = hintFor(d, gi);
  const T = [...d.groups[gi].steps, ...h.own, ...(d.groups.length === 1 ? h.all : [])].map((t) => t.replace(/^Step \d+:\s*/, '')).filter((t) => !/^(check|tip|common slip|another way|marks)/i.test(t));
  for (const [re, rule, id, topics, , not] of R) {
    if (o.length > 2) break;
    if (!topics.split(' ').some((t) => topic.startsWith(t)) || o.some((x) => x.rule === rule)) continue;
    if (T.some((t) => re.test(t) && !(not && not.test(t)))) o.push({ rule, id });
  }
  return o;
}
export const RULES = R;
