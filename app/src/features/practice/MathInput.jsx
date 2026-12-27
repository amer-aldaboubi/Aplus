/* An answer box with a maths keyboard (MathLive, MIT licence). It is loaded only when a student turns "Maths keys" on. */
import React, { useEffect, useRef, useState } from 'react';

const K = (latex, label, more) => ({ latex, ...(label ? { label } : {}), ...more });
const ROWS = [
  [K('7'), K('8'), K('9'), K('\\div'), K('\\frac{#@}{#?}', '<span style="font-size:.9em"><sup>a</sup>⁄<sub>b</sub></span>'), K('\\sqrt{#0}', '√'), K('#@^{2}', 'x²'), K('#@^{#?}', 'xⁿ')],
  [K('4'), K('5'), K('6'), K('\\times'), K('x'), K('y'), K('n'), K('\\pi')],
  [K('1'), K('2'), K('3'), K('-'), K('('), K(')'), K('<'), K('>')],
  [K('0'), K('.'), K('='), K('+'), K('\\pm'), K('\\theta'), K('\\le'), K('\\ge')],
  ['[left]', '[right]', K(',\\ ', ','), K('\\text{ or }', 'or', { width: 1 }), K('°', '°'), { label: '[backspace]', width: 1.5 }, { label: 'Done', command: 'hideVirtualKeyboard', width: 1.5 }],
];

/** \frac{1}{2} → 1/2, \sqrt{3} → √3, so the answer reads well and can be compared. */
export function plainMaths(tex) {
  let s = String(tex || '').replace(/\\(?:left|right|displaystyle|,|;|:|!)/g, '').replace(/\\placeholder\{[^{}]*\}/g, '');
  const wrap = (t) => (/^[\w.π√°]+$/.test(t.trim()) ? t.trim() : '(' + t.trim() + ')');
  const g = '(\\{(?:[^{}])*\\}|[\\w])';
  const un = (t) => (t[0] === '{' ? t.slice(1, -1) : t);
  s = s.replace(/\\text\{([^{}]*)\}/g, '$1').replace(/\\(?:degree|circ)/g, '°').replace(/\^\{?°\}?/g, '°').replace(/\\pi\b/g, 'π').replace(/\\theta\b/g, 'θ');
  for (let i = 0; i < 12; i++) {
    const b = s;
    s = s.replace(new RegExp('\\\\sqrt\\s*' + g, 'g'), (m, a) => '√' + wrap(un(a)))
      .replace(new RegExp('\\\\[dt]?frac\\s*' + g + '\\s*' + g, 'g'), (m, a, c) => ' ' + wrap(un(a)) + '/' + wrap(un(c)))
      .replace(/\^\{([^{}]*)\}/g, (m, a) => (a.trim() === '2' ? '²' : a.trim() === '3' ? '³' : '^' + wrap(a)));
    if (s === b) break;
  }
  return s.replace(/\^2(?!\d)/g, '²').replace(/\^3(?!\d)/g, '³').replace(/\\times/g, ' × ').replace(/\\div/g, ' ÷ ').replace(/\\pm/g, '±').replace(/\\leq?\b/g, ' ≤ ').replace(/\\geq?\b/g, ' ≥ ').replace(/\\lt\b/g, ' < ').replace(/\\gt\b/g, ' > ').replace(/\\cdot/g, ' × ').replace(/\\ /g, ' ').replace(/[{}\\]/g, '').replace(/\s+/g, ' ').trim();
}

export function MathInput({ value, colour, onChange, onFail }) {
  const box = useRef(null), out = useRef(onChange), [ready, setReady] = useState(false);
  out.current = onChange;
  useEffect(() => {
    let alive = true, mf = null;
    Promise.all([import('mathlive'), import('mathlive/fonts.css')]).then(([M]) => {
      if (!alive || !box.current) return;
      M.MathfieldElement.fontsDirectory = null; M.MathfieldElement.soundsDirectory = null; M.MathfieldElement.keypressSound = null; M.MathfieldElement.plonkSound = null;
      window.mathVirtualKeyboard.layouts = [{ label: 'maths', labelClass: 'MLK__tex-math', rows: ROWS }];
      mf = new M.MathfieldElement();
      box.current.replaceChildren(mf); // settings are taken only after the box is on the page
      mf.mathVirtualKeyboardPolicy = 'manual'; mf.menuItems = []; mf.smartFence = true;
      mf.setAttribute('aria-label', 'Your answer, with maths keys');
      Object.assign(mf.style, { display: 'block', width: '100%', maxWidth: '100%', overflowX: 'auto', boxSizing: 'border-box', fontSize: '24px', padding: '8px 10px', borderRadius: '10px', border: '2px solid ' + colour, background: '#fff', minHeight: '56px' });
      if (value) mf.setValue(value.replace(/√(\w+)/g, '\\sqrt{$1}').replace(/√\(([^()]*)\)/g, '\\sqrt{$1}').replace(/([\w.]+)\/([\w.]+)/g, '\\frac{$1}{$2}').replace(/ or /g, '\\text{ or }'), { silenceNotifications: true });
      mf.addEventListener('input', () => out.current(plainMaths(mf.getValue('latex-expanded'))));
      // the keyboard must not cover the box
      mf.addEventListener('focusin', () => { window.mathVirtualKeyboard.show(); setTimeout(() => { const h = window.mathVirtualKeyboard.boundingRect.height || 300, d = mf.getBoundingClientRect().bottom + 24 - (window.innerHeight - h); if (d > 0) { document.body.style.paddingBottom = h + 'px'; window.scrollBy({ top: d, behavior: 'smooth' }); } }, 260); });
      mf.addEventListener('focusout', () => { window.mathVirtualKeyboard.hide(); document.body.style.paddingBottom = ''; });
      setReady(true); mf.focus();
    }).catch(() => { if (alive) onFail(); });
    return () => { alive = false; document.body.style.paddingBottom = ''; if (window.mathVirtualKeyboard) window.mathVirtualKeyboard.hide(); if (mf) mf.remove(); };
  }, []);
  return <div style={{ minWidth: 0, overflow: 'hidden' }}><style>{'math-field::part(virtual-keyboard-toggle),math-field::part(menu-toggle){display:none}'}</style>{!ready && <div className="muted text-[14px] py-3">Opening the maths keys…</div>}<div ref={box} /></div>;
}
