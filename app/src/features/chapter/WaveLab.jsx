/* Move a and b in y = a sin x + b, then match a given curve, as in the exam question "find the value of a and the value of b". Loaded only when the idea is opened. */
import React, { useState } from 'react';
import { Mafs, Coordinates, Plot, Line, MovablePoint, Text } from 'mafs';
import 'mafs/core.css';
import './wavelab.css';

const GOALS = [[2, 1], [3, -1], [1, 2], [-2, 1]]; // [a, b] of the curves to match, easier first
const wave = (a, b) => (x) => a * Math.sin((x * Math.PI) / 180) + b;
const num = (v) => String(v).replace('-', '−');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(v)));
const A = (v) => clamp(v, -3, 3), B = (v) => clamp(v, -2, 2);
const name = (a, b) => `y = ${a === 0 ? '' : a === 1 ? 'sin x' : a === -1 ? '−sin x' : num(a) + ' sin x'}${a === 0 ? num(b) : b > 0 ? ' + ' + b : b < 0 ? ' − ' + -b : ''}`;

function Step({ k, v, lo, hi, set, what }) {
  return (
    <div className={'wstep ' + k} role="group" aria-label={`${k}, ${what}`}>
      <button type="button" aria-label={`Make ${k} smaller`} disabled={v <= lo} onClick={() => set(v - 1)}>−</button>
      <output><i>{k}</i> = {num(v)}</output>
      <button type="button" aria-label={`Make ${k} bigger`} disabled={v >= hi} onClick={() => set(v + 1)}>+</button>
      <small>{what}</small>
    </div>
  );
}

export default function WaveLab() {
  const [a, setA] = useState(1), [b, setB] = useState(0), [g, setG] = useState(-1); // g: -1 explore, 0.. the curve to match
  const goal = GOALS[g], ok = goal && goal[0] === a && goal[1] === b;
  const top = b + Math.abs(a), low = b - Math.abs(a);
  const start = (n) => { setG(n); setA(1); setB(0); };
  return (
    <section className="wlab" aria-label="Move the graph of y = a sin x + b">
      <header><b>Move it yourself</b><span>y = <i className="a">a</i> sin x + <i className="b">b</i></span></header>
      <p>{!goal ? 'Drag the two dots, or use the buttons. Watch what a and b do.' : `Curve ${g + 1} of ${GOALS.length}. Move your curve on top of the dashed curve. Then you know a and b.`}</p>
      <div className="wplot">
        <Mafs height={330} viewBox={{ x: [-30, 385], y: [-6, 6], padding: 0 }} preserveAspectRatio={false} pan={false} zoom={false}>
          <Coordinates.Cartesian xAxis={{ lines: 30, labels: false }} yAxis={{ lines: 1, labels: false }} />
          {[-4, -2, 2, 4].map((y) => <Text key={y} x={-15} y={y} size={16}>{num(y)}</Text>)}
          {[90, 180, 270, 360].map((x) => <Text key={x} x={x} y={-5.5} size={16}>{x}°</Text>)}
          <Plot.OfX y={wave(1, 0)} domain={[0, 360]} color="#9AA6BF" weight={2} />
          {goal && <Plot.OfX y={wave(...goal)} domain={[0, 360]} color="#16235A" weight={3} style="dashed" />}
          <Line.Segment point1={[0, b]} point2={[360, b]} color="#1C6B46" weight={2} style="dashed" />
          <Plot.OfX y={wave(a, b)} domain={[0, 360]} color={ok ? '#1C6B46' : '#1D56B0'} weight={4} />
          {a !== 0 && <Line.Segment point1={[90, b]} point2={[90, a + b]} color="#B3261E" weight={3} />}
          <MovablePoint point={[90, a + b]} color="#B3261E" constrain={([, y]) => [90, A(y - b) + b]} onMove={([, y]) => setA(A(y - b))} />
          <MovablePoint point={[180, b]} color="#1C6B46" constrain={([, y]) => [180, B(y)]} onMove={([, y]) => setB(B(y))} />
          <Text x={106} y={b + a / 2} size={20} color="#B3261E">{a ? 'a' : ''}</Text>
          <Text x={205} y={b + (a < 0 ? -0.8 : 0.8)} size={20} color="#1C6B46">b</Text>
        </Mafs>
      </div>
      <div className="wsteps">
        <Step k="a" v={a} lo={-3} hi={3} set={setA} what="how far from the middle line" />
        <Step k="b" v={b} lo={-2} hi={2} set={setB} what="the middle line, up or down" />
      </div>
      <div className="wsay" aria-live="polite">
        {ok ? <p className="good">✓ Right. a = {num(a)} and b = {num(b)}, so {name(a, b)}</p> : !goal && <p className="eq">{name(a, b)}</p>}
        {(!goal || ok) && <ol>
          <li>The middle line is y = {num(b)}. So b = {num(b)}.</li>
          <li>The curve goes {Math.abs(a)} above it and {Math.abs(a)} below it{a < 0 ? '. It goes down first, so a is negative' : ''}. So a = {num(a)}.</li>
          <li>Highest {num(top)}, lowest {num(low)}.</li>
        </ol>}
        {goal && !ok && <p>First find the middle line: it is halfway between the highest and the lowest point. That is b. Then count up to the top. That is a.</p>}
      </div>
      {!goal && <button type="button" className="big" onClick={() => start(0)}>Now find a and b for 4 curves</button>}
      {ok && g < GOALS.length - 1 && <button type="button" className="big" onClick={() => start(g + 1)}>Next curve</button>}
      {ok && g === GOALS.length - 1 && <p className="good">You found all 4 curves.</p>}
      {goal && <button type="button" className="again" onClick={() => start(-1)}>Back to moving freely</button>}
    </section>
  );
}
