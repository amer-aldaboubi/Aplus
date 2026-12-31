/*
  Turns the help lines of one question into { idea, groups:[{label, steps, marks}], answer, overall, note }.
  A part label can stand in front of every line of that part ("(a) …", "(a) …", "(a) Marks: M1 A1"),
  so lines with the same label belong to ONE group.
*/
const PART = /^\((Q\d{1,2}[a-z]?|Ex\d+\*?|[a-z]{1,3}|[ivx]+)\)(\s*\((?:[ivx]+|[a-h])\)(?!\w))?\s*/i;
const MARKS = /^Marks?:\s*/i;

export function parseSolution(lines) {
  let idea = '', marks = '', answer = '', note = '';
  const groups = [];
  let cur = null;
  const group = (label) => {
    const g = groups.find((x) => x.label === label);
    if (g) return (cur = g);
    cur = { label, steps: [], marks: '' };
    groups.push(cur);
    return cur;
  };
  (lines || []).forEach((ln) => {
    if (/^Idea:/i.test(ln)) { idea = ln.replace(/^Idea:\s*/i, ''); return; }
    if (/^NOTE:/.test(ln)) { note = ln.replace(/^NOTE:\s*/, ''); return; }
    if (MARKS.test(ln)) { marks = ln.replace(MARKS, ''); return; }
    if (/^Answers?:/i.test(ln)) { answer = ln.replace(/^Answers?:\s*/i, ''); return; }
    const m = ln.match(PART);
    if (m) {
      const g = group(m[0].replace(/\s/g, ''));
      const rest = ln.replace(PART, '');
      if (MARKS.test(rest)) g.marks = rest.replace(MARKS, '').replace(/\.$/, '');
      else if (rest) g.steps.push(rest);
      return;
    }
    if (!cur) group('Steps');
    cur.steps.push(ln);
  });
  // steps written before the first part belong to that part
  if (groups.length > 1 && groups[0].label === 'Steps') { groups[1].steps = groups[0].steps.concat(groups[1].steps); groups.shift(); }
  if (!groups.length) group('Steps');
  // a parent label that holds only its marks, like "(a)" beside "(a)(i)" and "(a)(ii)"
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (g.steps.length || groups.length === 1) continue;
    const kids = groups.filter((x) => x !== g && x.label.startsWith(g.label));
    if (kids.length && g.marks && !kids.some((x) => x.marks)) kids[kids.length - 1].marks = g.marks;
    groups.splice(i, 1);
  }
  // marks in one line: "(a) B1; (b) M1 A1"
  const mm = marks.split(/;\s*/).map((x) => x.match(/^(\([^)]*\)(?:\([^)]*\))?)\s*(.*)$/)).filter(Boolean);
  if (mm.length && mm.length >= groups.length - 1) mm.forEach((x) => { const g = groups.find((y) => y.label === x[1]); if (g && !g.marks) g.marks = x[2].replace(/\.$/, ''); });
  const overall = groups.some((g) => g.marks) ? '' : marks.replace(/\.$/, '');
  return { idea, groups, answer, overall, note };
}
