/* Bento home: welcome card, noticeboard, subjects, quick links, reviews, site stats. */
import React, { useEffect, useState } from 'react';
import { useHub } from '../../app/HubContext';
import { useRouter } from '../../app/router';
import { LINKS } from '../../app/links';
import { SUBJECTS, SUBJECT_IDS, questionCount, questionsOf, getYear, setYear } from '../../data/subjects';
import { doneCount, doneStore, lsGet, lsSet, lsJson } from '../../data/local';
import { emit, on, EV } from '../../data/bus';
import { waiting, dayName, DAILY_MAX } from '../../data/review';
import { levelOf, LEVELS as RLEVELS } from '../../rewards/rewards';
import { Medal } from '../../rewards/Medal';
import { REVISIONS } from '../../data/revision';
import { THIS_WEEK } from '../../data/thisweek';
import { startRevision } from '../../data/task';
import { subjectOfKey, chapterName, chapters, questionByCode } from '../../data/subjects';
import { Noticeboard } from './Noticeboard';
export { ActivityHomeCard } from './ClassActivity';
import { Reviews } from './Reviews';
import { SiteStats } from '../auth/SignIn';
import { IconChevron, IconBook, IconPrint, IconGame, IconChart, IconTeacher, IconFire, IconSpark } from '../../ui/Icons';
import { ProgressBar } from '../../ui/primitives';
import { InstallStrip } from '../../app/InstallApp';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

function LevelRing({ frac, size = 84, children }) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute inset-0" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="6" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#FFD86B" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0.02, Math.min(1, frac)))} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .6s' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

function WelcomeCard() {
  const hub = useHub();
  const { go } = useRouter();
  const p = hub.profile || {};
  const guest = hub.isGuest;
  const c = hub.rewards;
  const L = c ? c.L : levelOf(0);
  const first = guest ? '' : (p.name || '').split(' ')[0];
  const lastSid = lsGet('aplus-last-sid', 'm');
  const S = SUBJECTS[lastSid] || SUBJECTS.m;
  const last = lsJson('aplus-last', null);
  const lastTopic = last && SUBJECTS[last.sid] ? chapters(last.sid).find((t) => t.c === last.tc) : null;
  return (
    <div className="rounded-[18px] p-5 text-white relative overflow-hidden" style={{ background: 'linear-gradient(135deg, var(--color-navy-800) 0%, var(--color-navy-600) 100%)' }}>
      <div className="absolute rounded-full" style={{ right: -60, bottom: -90, width: 300, height: 300, background: 'rgba(255,255,255,.06)' }} />
      <div className="relative flex flex-wrap items-center gap-5">
        {!guest && (
          <LevelRing frac={L.frac}>
            <Medal b={L.cur} size={52} shape="hex" />
          </LevelRing>
        )}
        <div className="flex-1 min-w-[200px]">
          <div className="text-[13px] font-semibold" style={{ color: 'rgba(255,255,255,.75)' }}>{greeting()}{p.cls && p.cls !== 'All students' && p.cls !== 'Guest' ? ' · ' + p.cls : ''}</div>
          <h1 className="m-0 mt-0.5 font-extrabold leading-tight" style={{ fontSize: 'clamp(24px, 4vw, 34px)' }}>Welcome back{first ? ', ' + first : ''}</h1>
          {guest ? (
            <p className="m-0 mt-2 text-[14px]" style={{ color: 'rgba(255,255,255,.85)' }}>You’re practising as a guest. Sign in with your school account to save progress, earn medals and join the class leaderboard.</p>
          ) : c ? (
            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-[14px]">
              <span><b style={{ color: '#FFD86B' }}>{L.cur.n}</b> · {c.an.pts} points</span>
              <span className="inline-flex items-center gap-1"><IconFire size={15} /> {c.an.streak} day streak</span>
              <span>{c.an.total} questions · {c.an.acc}% score</span>
              {L.next && <span style={{ color: 'rgba(255,255,255,.75)' }}>{L.next.p - c.an.pts} pts to {L.next.n}</span>}
            </div>
          ) : (
            <p className="m-0 mt-2 text-[14px]" style={{ color: 'rgba(255,255,255,.85)' }}>Pick a subject below and mark yourself honestly after each question.</p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => (lastTopic ? go({ name: 'practice', sid: last.sid, tc: last.tc, key: last.key }) : go({ name: 'practice', sid: S.id }))} className="btn btn-lg" style={{ background: '#fff', color: 'var(--color-navy-800)' }}>{lastTopic ? 'Continue where you left off' : 'Continue ' + S.short} <IconChevron size={16} /></button>
          {guest ? (
            <button onClick={hub.signOut} className="btn btn-lg" style={{ background: 'var(--color-brand-500)', color: '#fff' }}>Sign in</button>
          ) : (
            <button onClick={() => go('progress')} className="btn btn-lg" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}><IconChart size={17} /> My progress</button>
          )}
        </div>
      </div>
    </div>
  );
}

const PATHS = [
  { id: 'igcse', label: 'IGCSE Maths & FPM', sids: ['m', 'f'] },
  { id: 'ial', label: 'A Level Stats 1', sids: ['s'] },
  { id: 'sci', label: 'Sciences', sids: ['ph', 'cm', 'bi', 'bs', 'hi'] },
]
  .map((p) => ({ ...p, sids: p.sids.filter((s) => SUBJECT_IDS.includes(s)) }))
  .filter((p) => p.sids.length);
function useFocus() {
  const hub = useHub();
  const cls = String((hub.profile || {}).cls || '');
  const dflt = /1[23]/.test(cls) ? 'ial' : 'igcse';
  const [f, setF] = useState(() => lsGet('aplus-focus', ''));
  const cur = PATHS.find((x) => x.id === f) ? f : f === 'all' ? 'all' : dflt;
  return [cur, (v) => { setF(v); lsSet('aplus-focus', v); }];
}
/* "My year": Year 10 hides Year 11 content (Unit 2). Year 11 and "All" show everything. Defaults from the class on the profile. */
function useYear() {
  const hub = useHub();
  const cls = String((hub.profile || {}).cls || '');
  let stored = '';
  try { stored = localStorage.getItem('aplus-year') || ''; } catch (e) { /* blocked */ }
  if (!stored) {
    const d = /^\s*(y(ear)?\s*)?10/i.test(cls) ? '10' : /^\s*(y(ear)?\s*)?11/i.test(cls) ? '11' : 'all';
    if (d !== getYear()) setYear(d);
  }
  const [y, setY] = useState(getYear());
  return [y, (v) => { setYear(v); setY(v); }];
}
function YearChips({ year, setYr }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mt-2" role="group" aria-label="Which year are you in?">
      <span className="label mr-1">My year</span>
      {[['10', 'Year 10'], ['11', 'Year 11'], ['all', 'All']].map(([v, l]) => (
        <button key={v} onClick={() => setYr(v)} className={'chip ' + (year === v ? 'chip-on' : '')}>{l}</button>
      ))}
    </div>
  );
}
function sidsOf(focus) {
  const p = PATHS.find((x) => x.id === focus);
  return p ? p.sids : SUBJECT_IDS;
}

function QuickActions({ focus }) {
  const { go } = useRouter();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const sids = sidsOf(focus);
  const main = sids[0];
  const quick10 = () => {
    const pool = sids.flatMap((s) => questionsOf(s).filter((q) => q.s !== 'Book'));
    const picks = [];
    const used = new Set();
    while (picks.length < Math.min(10, pool.length)) {
      const q = pool[Math.floor(Math.random() * pool.length)];
      if (!used.has(q.k)) { used.add(q.k); picks.push(q.k); }
    }
    startRevision({ id: 'quick10', title: 'Quick 10' }, picks, 'Quick 10');
    go({ name: 'practice', sid: subjectOfKey(picks[0]), task: true });
  };
  const find = (e) => {
    e.preventDefault();
    const q = questionByCode(code);
    if (q) go({ name: 'practice', sid: q.sid || subjectOfKey(q.k), tc: q.tc, key: q.k });
    else setErr('No question with that code. A code is 7 digits, like 1001001.');
  };
  const Big = ({ onClick, title, sub, colour }) => (
    <button onClick={onClick} className="card text-left p-4 flex flex-col gap-1 hover:-translate-y-0.5 transition-transform" style={{ borderLeft: '5px solid ' + colour, minHeight: 84 }}>
      <span className="font-extrabold text-[17px] leading-tight">{title}</span>
      <span className="muted text-[13px]">{sub}</span>
    </button>
  );
  return (
    <div className="mt-4">
      <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))' }}>
        <Big colour="#2F6FE4" title="Practise a topic" sub="Pick a chapter, solve, then check the mark scheme" onClick={() => go({ name: 'practice', sid: main })} />
        <Big colour="#16A34A" title="Quick 10" sub="10 mixed questions, started in one tap" onClick={quick10} />
        <form onSubmit={find} className="card p-4 flex flex-col gap-2" style={{ borderLeft: '5px solid #D97706', minHeight: 84 }}>
          <label htmlFor="codebox" className="font-extrabold text-[17px] leading-tight">Find a question by code</label>
          <div className="flex gap-2">
            <input id="codebox" inputMode="numeric" value={code} onChange={(e) => { setCode(e.target.value); setErr(''); }} placeholder="e.g. 1001001" className="flex-1 min-w-0 rounded-lg px-3 py-2 text-[16px]" style={{ border: '1px solid var(--color-line-strong)' }} />
            <button type="submit" className="btn btn-navy">Go</button>
          </div>
          {err && <span className="text-[12.5px]" style={{ color: 'var(--color-bad-500)' }}>{err}</span>}
        </form>
      </div>
    </div>
  );
}

function FocusChips({ focus, setFocus }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mt-4" role="group" aria-label="What are you studying?">
      <span className="label mr-1">I’m studying</span>
      {PATHS.map((p) => (
        <button key={p.id} onClick={() => setFocus(p.id)} className={'chip ' + (focus === p.id ? 'chip-on' : '')}>{p.label}</button>
      ))}
      <button onClick={() => setFocus('all')} className={'chip ' + (focus === 'all' ? 'chip-on' : '')}>Show everything</button>
    </div>
  );
}

function ThisWeekCard() {
  const { go } = useRouter();
  const w = THIS_WEEK;
  if (!w || !w.keys || !w.keys.length) return null;
  const start = () => {
    startRevision({ id: 'thisweek', title: w.title }, w.keys, w.title);
    go({ name: 'practice', sid: subjectOfKey(w.keys[0]), task: true });
  };
  return (
    <div className="card p-4 mt-4 flex items-center gap-4 flex-wrap" style={{ borderLeft: '5px solid #E8B923' }}>
      <div className="min-w-0 flex-1">
        <div className="label">This week{w.due ? ' · due ' + w.due : ''}</div>
        <div className="font-extrabold text-[17px]">{w.title}</div>
        {w.note && <div className="muted text-[13px]">{w.note} · {w.keys.length} questions</div>}
      </div>
      <button onClick={start} className="btn btn-navy btn-lg">Start</button>
    </div>
  );
}

function SubjectTile({ sid, i }) {
  const { go } = useRouter();
  const S = SUBJECTS[sid];
  const total = questionCount(sid);
  const done = doneStore();
  const marked = questionsOf(sid).filter((q) => done[q.k]).length;
  return (
    <button onClick={() => go({ name: 'practice', sid })} className="card text-left p-4 flex flex-col gap-2 hover:-translate-y-0.5 transition-transform anim-fade-up" style={{ animationDelay: i * 40 + 'ms', borderTop: '4px solid ' + S.accent }}>
      <div className="flex items-center justify-between">
        <span className="flex items-center justify-center rounded-xl font-extrabold text-[18px]" style={{ width: 40, height: 40, background: S.soft, color: S.dark }}>{S.emoji}</span>
        <span className="label">{total} q</span>
      </div>
      <div>
        <div className="font-bold text-[15px] leading-tight">{S.title}</div>
        <div className="muted text-[12px] mt-0.5">{S.sub}</div>
      </div>
      {marked > 0 && (
        <div className="mt-auto">
          <ProgressBar frac={marked / total} colour={S.accent} height={6} />
          <div className="faint text-[11px] mt-1">{marked} marked</div>
        </div>
      )}
    </button>
  );
}

function QuickLinks() {
  const hub = useHub();
  const { go } = useRouter();
  const guest = hub.isGuest;
  const links = Object.entries(LINKS).filter(([, l]) => (l.teacher ? hub.isTeacher : guest ? l.guest : true));
  const colours = ['#2F6FE4', '#7C3AED', '#0D9488', '#D97706', '#DB2777', '#16A34A', '#DC2626'];
  const Item = ({ icon: Icon, label, href, onClick, colour }) => {
    const inner = (
      <>
        <span className="flex items-center justify-center rounded-xl shrink-0" style={{ width: 40, height: 40, background: colour + '1f', color: colour }}><Icon size={20} /></span>
        <span className="font-semibold text-[14px]">{label}</span>
        <IconChevron size={16} className="ml-auto" style={{ marginLeft: 'auto', color: 'var(--color-ink-faint)' }} />
      </>
    );
    const cls = 'flex items-center gap-3 w-full text-left px-3 py-2.5 rounded-xl hover:bg-brand-50 no-underline text-ink';
    return href ? <a href={href} className={cls}>{inner}</a> : <button onClick={onClick} className={cls}>{inner}</button>;
  };
  return (
    <div className="card p-3">
      <div className="label px-2 pt-1 pb-2">Quick links</div>
      <div className="grid gap-0.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))' }}>
        {links.map(([k, l], i) => (
          <Item key={k} icon={l.icon} label={l.label} href={l.href} colour={colours[i % colours.length]} />
        ))}
        <Item icon={IconPrint} label="Printable worksheets" href="pworksheets.html" colour="#64748B" />
        <Item icon={IconBook} label="Notes (worksheets & homework)" href="notes.html" colour="#2E7D4F" />
        <Item icon={IconGame} label="Topic games" href="play/" colour="#C2410C" />
        {!guest && <Item icon={IconGame} label="Game Zone" onClick={() => emit(EV.OPEN_GAMES)} colour="#D4A62A" />}
        {hub.isTeacher && <Item icon={IconTeacher} label="Teacher dashboard" onClick={() => go('teacher')} colour="#1B2F5E" />}
      </div>
    </div>
  );
}

function revisionParts(r) {
  if (r.groups) return r.groups.map((g) => ({ ...g, sid: subjectOfKey(g.keys[0]), label: 'Ch ' + g.code }));
  const m = new Map();
  r.keys.forEach((k) => {
    const sid = subjectOfKey(k);
    const code = k.slice(sid.length, sid.length + 2);
    if (!m.has(code)) m.set(code, { code, sid, keys: [] });
    m.get(code).keys.push(k);
  });
  return [...m.values()].sort((x, y) => x.code.localeCompare(y.code)).map((p) => ({ ...p, name: chapterName(p.sid, p.code) }));
}

export function RevisionCard({ r }) {
  const { go } = useRouter();
  const [open, setOpen] = useState(false);
  const parts = revisionParts(r);
  const start = (keys, label) => {
    startRevision(r, keys, label);
    go({ name: 'practice', sid: subjectOfKey(keys[0]), task: true });
  };
  return (
    <div className="card p-4" style={{ borderLeft: '5px solid #E8B923' }}>
      <div className="flex items-center gap-4">
        <div className="shrink-0 grid place-items-center rounded-xl" style={{ width: 48, height: 48, background: '#FFF4CC', color: '#8A6A00' }}>
          <IconSpark size={24} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="label">Revision</div>
          <div className="font-extrabold text-[16px]">{r.title}</div>
          <div className="muted text-[12.5px]">{r.sub} · {r.keys.length} questions</div>
        </div>
        <div className="flex flex-col gap-2 shrink-0">
          <button onClick={() => start(r.keys)} className="btn btn-navy btn-sm">Start all</button>
          <button onClick={() => setOpen(!open)} className="btn btn-sm">{open ? 'Hide topics' : 'By topic'}</button>
        </div>
      </div>
      {open && (
        <div className="grid gap-2 mt-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))' }}>
          {parts.map((p) => (
            <button key={p.code} onClick={() => start(p.keys, p.label ? p.label + ' ' + p.name : 'Ch ' + p.code + ' ' + p.name)} className="card p-3 text-left" style={{ cursor: 'pointer' }}>
              <div className="label">{p.label || 'Chapter ' + p.code}</div>
              <div className="font-bold text-[14px]">{p.name}</div>
              <div className="muted text-[12.5px]">{p.keys.length} questions · tap to start</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function BreakingNewsCard() {
  return (
    <a href="revision.html" className="bn-card" style={{ textDecoration: 'none', color: '#fff' }}>
      <style>{`.bn-card{display:block;border-radius:14px;overflow:hidden;background:#12161f;box-shadow:0 2px 10px rgba(0,0,0,.18)}
.bn-top{display:flex;align-items:center;gap:10px;background:#C8102E;padding:7px 14px}
.bn-tag{background:#fff;color:#C8102E;font-weight:900;letter-spacing:.08em;font-size:12px;padding:3px 9px;border-radius:4px}
.bn-dot{width:9px;height:9px;border-radius:50%;background:#fff;animation:bnp 1.1s infinite}
@keyframes bnp{0%,100%{opacity:1}50%{opacity:.25}}
.bn-live{font-weight:800;font-size:12px;letter-spacing:.1em}
.bn-body{padding:14px 16px 12px}
.bn-h{font-size:clamp(20px,4.6vw,28px);font-weight:900;line-height:1.15;margin:0 0 6px;text-transform:uppercase}
.bn-p{margin:0 0 10px;font-size:14px;opacity:.9}
.bn-btn{display:inline-block;background:#FFD200;color:#12161f;font-weight:900;border-radius:8px;padding:8px 14px;font-size:14px}
.bn-tick{background:#000;color:#FFD200;font-weight:700;font-size:12.5px;padding:6px 0;white-space:nowrap;overflow:hidden}
.bn-tick span{display:inline-block;padding-left:100%;animation:bnt 28s linear infinite}
@keyframes bnt{to{transform:translateX(-100%)}}
@media (prefers-reduced-motion:reduce){.bn-dot,.bn-tick span{animation:none}.bn-tick span{padding-left:12px}}`}</style>
      <div className="bn-top"><span className="bn-tag">BREAKING</span><span className="bn-dot" /><span className="bn-live">YEAR 10 · TERM 1 FINAL EXAM REVISION</span></div>
      <div className="bn-body">
        <h3 className="bn-h">Term 1 final exam revision is now open</h3>
        <p className="bn-p">28 topics with worked examples and past-paper questions. Try the worksheet, then check yourself with the mark scheme.</p>
        <span className="bn-btn">Start revising →</span>
      </div>
      <div className="bn-tick"><span>NUMBER · ALGEBRA · EQUATIONS · SURDS · INDICES · ANGLES · PYTHAGORAS · CIRCLES · AREA · GRAPHS · GRADIENTS  ★  WORKSHEETS + MARK SCHEMES READY  ★  PRACTISE NOW, SIT THE EXAM WITH CONFIDENCE  ★</span></div>
    </a>
  );
}

/* ---------- New home: pick a subject first, then a colourful chapter path ---------- */
const NH = {
  m: { col: '#1D56B0', grad: '#1D56B0', title: 'Maths A', d: 'Edexcel IGCSE · Year 10 and Year 11', glyph: 'π' },
  f: { col: '#A3213A', grad: '#A3213A', title: 'Further Pure Maths', d: 'Edexcel 4PM1', glyph: '∫' },
  s: { col: '#1C6B46', grad: '#1C6B46', title: 'Statistics 1', d: 'Edexcel IAL WST01', glyph: 'σ' },
};
const NH_IDS = ['m', 'f', 's'].filter((x) => SUBJECT_IDS.includes(x));
const NH_CSS = `
.nh-up{animation:nhup .55s both}
.nh-pop{animation:nhpop .55s both}
.nh-subj{position:relative;overflow:hidden;color:#fff;border:0;border-radius:24px;padding:24px;min-height:200px;cursor:pointer;display:flex;flex-direction:column;gap:6px;text-align:left;transition:transform .25s,box-shadow .25s}
.nh-subj:hover{transform:translateY(-8px) rotate(-1deg);box-shadow:0 22px 34px -16px rgba(30,40,120,.55)}
.nh-subj:active{transform:scale(.97)}
.nh-glyph{position:absolute;right:10px;bottom:2px;font:700 122px/1 Georgia,serif;opacity:.25;animation:nhfloat 5s ease-in-out infinite;pointer-events:none}
.nh-go{margin-top:auto;align-self:flex-start;background:rgba(0,0,0,.24);padding:8px 16px;border-radius:999px;font-weight:800;font-size:14px}
.nh-hero{position:relative;overflow:hidden;color:#fff;border-radius:26px;padding:26px;display:flex;flex-direction:column;gap:12px;background-size:240% 240%;animation:nhshift 9s ease infinite,nhup .6s both}
.nh-lab{display:inline-flex;align-self:flex-start;gap:8px;align-items:center;background:rgba(0,0,0,.22);padding:5px 14px;border-radius:999px;font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase}
.nh-lab::before{content:"";width:9px;height:9px;border-radius:50%;background:#fff;animation:nhpulse 1.6s infinite}
.nh-b{font-weight:800;font-size:16px;padding:12px 22px;border-radius:14px;border:0;cursor:pointer;transition:transform .2s}
.nh-b:hover{transform:translateY(-3px)}
.nh-b.p{background:#fff;color:#1c2340;box-shadow:0 8px 18px -8px rgba(0,0,0,.5)}
.nh-b.s{background:rgba(255,255,255,.2);color:#fff}
.nh-tile{--c:#2F6BFF;text-align:left;border:2px solid var(--color-line,#dfe4f7);border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:8px;min-width:0;cursor:pointer;transition:transform .2s,box-shadow .2s,border-color .2s}
.nh-tile:hover{transform:translateY(-6px) scale(1.02);border-color:var(--c);box-shadow:0 16px 26px -14px var(--c)}
.chl{list-style:none;margin:0;padding:0;background:#fff;border:1px solid var(--color-line);border-radius:16px;overflow:hidden}
.chl li{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px;padding:8px 14px}.chl li+li{border-top:1px solid var(--color-line)}
.chn{flex:1 1 300px;min-width:0;display:flex;gap:14px;align-items:center;text-align:left;background:none;border:0;padding:6px 0;font-weight:700;font-size:16.5px;line-height:1.3}
.chn b{flex:none;width:36px;font-size:22px;color:var(--c);text-align:center}.chn small{display:block;font-weight:500;font-size:13.5px;color:var(--color-ink-muted)}.chn:hover span{text-decoration:underline;text-underline-offset:3px}.chn:hover small{text-decoration:none}
.cha{display:flex;gap:6px;flex:0 0 auto}.cha button{min-height:44px;padding:0 16px;border-radius:10px;border:1.5px solid var(--c);background:#fff;color:var(--c);font-weight:700;font-size:15px}.cha button.on{background:var(--c);color:#fff}.cha button:hover{filter:brightness(1.1)}
@media(max-width:640px){.chl li{padding:10px 12px 12px}.cha{flex:1 1 100%}.cha button{flex:1;padding:0 6px}}
.nh-num{width:38px;height:38px;border-radius:12px;background:var(--c);color:#fff;display:grid;place-items:center;font-weight:800;font-size:17px}
.nh-bar{height:10px;border-radius:99px;background:rgba(120,130,170,.25);overflow:hidden}
.nh-bar i{display:block;height:100%;border-radius:99px;background:var(--c);transform-origin:left;animation:nhgrow 1.1s .3s cubic-bezier(.2,.8,.2,1) both}
.nh-tile.done{border-color:#00A884;background:rgba(0,168,132,.1)}
.nh-tile.done .nh-num{background:#00A884;animation:nhtick .6s .4s both}
.nh-tile.done .nh-bar i{background:#00A884}
.nh-tool{color:#fff;padding:11px 16px;border-radius:14px;font-weight:800;font-size:15px;text-decoration:none;border:0;cursor:pointer;transition:transform .2s}
.nh-tool:hover{transform:translateY(-4px) rotate(-2deg)}
@keyframes nhup{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
@keyframes nhpop{from{opacity:0;transform:translateY(18px) scale(.92)}to{opacity:1;transform:none}}
@keyframes nhgrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes nhshift{0%,100%{background-position:0 50%}50%{background-position:100% 50%}}
@keyframes nhpulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.8)}100%{box-shadow:0 0 0 12px rgba(255,255,255,0)}}
@keyframes nhfloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(10px) rotate(6deg)}}
@keyframes nhtick{0%{transform:scale(0)}70%{transform:scale(1.25)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.nh-up,.nh-pop,.nh-hero,.nh-glyph,.nh-bar i,.nh-tile,.nh-lab::before{animation:none!important}.nh-subj,.nh-tile,.nh-b,.nh-tool{transition:none}}
`;

function SubjectPicker({ onPick }) {
  const { go } = useRouter();
  const last = lsJson('aplus-last', null);
  const lastTopic = last && SUBJECTS[last.sid] ? chapters(last.sid).find((t) => t.c === last.tc) : null;
  return (
    <div>
      <h1 className="m-0 font-extrabold nh-up" style={{ fontSize: 30, lineHeight: 1.1 }}>What are you studying?</h1>
      <p className="muted mt-1 mb-4 nh-up" style={{ animationDelay: '.08s', fontWeight: 700 }}>Tap your subject to start.</p>
      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px,100%), 1fr))' }}>
        {NH_IDS.map((id, i) => (
          <button key={id} className="nh-subj nh-pop" style={{ background: NH[id].grad, animationDelay: 0.1 + i * 0.12 + 's' }} onClick={() => onPick(id)}>
            <span className="nh-glyph" aria-hidden="true">{NH[id].glyph}</span>
            <span className="font-extrabold" style={{ fontSize: 26, lineHeight: 1.1 }}>{NH[id].title}</span>
            <span style={{ fontSize: 14, fontWeight: 700, opacity: 0.92 }}>{NH[id].d}</span>
            <span className="nh-go">Let’s go →</span>
          </button>
        ))}
      </div>
      {lastTopic && (
        <div className="mt-4">
          <button className="btn btn-lg btn-navy" onClick={() => go({ name: 'practice', sid: last.sid, tc: last.tc, key: last.key })}>Continue where you left off: {lastTopic.n} <IconChevron size={16} /></button>
        </div>
      )}
    </div>
  );
}

/** Questions the student got wrong before, on the day they are due. */
function AgainCard({ sid, all, colour }) {
  const { go } = useRouter();
  const [, bump] = useState(0);
  useEffect(() => on(EV.REVIEW, () => bump((n) => n + 1)), []);
  const live = new Set(all.map((q) => q.k));
  const w = waiting((k) => live.has(k));
  if (!w.total) return null;
  const now = w.due.slice(0, DAILY_MAX), many = (n) => n + (n === 1 ? ' question' : ' questions');
  const start = () => { startRevision({ id: 'again', title: 'Try again' }, now, ''); go({ name: 'practice', sid, task: true }); };
  return (
    <section className="card p-4 flex items-center gap-4 flex-wrap" style={{ borderColor: colour, borderWidth: 2 }}>
      <div className="min-w-0 flex-1" style={{ flexBasis: 240 }}>
        <h2 className="m-0 font-extrabold" style={{ fontSize: 20 }}>Try these again</h2>
        <p className="muted m-0 mt-1" style={{ fontSize: 15 }}>{now.length ? many(now.length) + ' you did not get fully right ' + (now.length === 1 ? 'is' : 'are') + ' ready for you today.' + (w.due.length > now.length ? ' ' + (w.due.length - now.length) + ' more will follow.' : '') : 'Nothing to do today. ' + many(w.next.n) + (w.next.n === 1 ? ' comes' : ' come') + ' back on ' + dayName(w.next.d) + '.'}</p>
      </div>
      {now.length > 0 && <button className="btn btn-lg" style={{ background: colour, color: '#fff' }} onClick={start}>Start</button>}
    </section>
  );
}

function SubjectHome({ sid, onBack }) {
  const hub = useHub();
  const { go } = useRouter();
  const [year, setYr] = useYear();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const N = NH[sid];
  const done = doneStore();
  const all = questionsOf(sid);
  const bookTotal = all.filter((q) => q.s === 'Book').length;
  const byCh = {};
  all.forEach((q) => { (byCh[q.tc] = byCh[q.tc] || { n: 0, d: 0 }); byCh[q.tc].n++; if (done[q.k]) byCh[q.tc].d++; });
  const chs = chapters(sid);
  const last = lsJson('aplus-last', null);
  const lastTopic = last && last.sid === sid ? chs.find((t) => t.c === last.tc) : null;
  const w = THIS_WEEK && THIS_WEEK.keys && THIS_WEEK.keys.length && subjectOfKey(THIS_WEEK.keys[0]) === sid ? THIS_WEEK : null;
  const quick10 = () => {
    const picks = [];
    const used = new Set();
    while (picks.length < Math.min(10, all.length)) {
      const q = all[Math.floor(Math.random() * all.length)];
      if (!used.has(q.k)) { used.add(q.k); picks.push(q.k); }
    }
    startRevision({ id: 'quick10', title: 'Quick 10' }, picks, 'Quick 10');
    go({ name: 'practice', sid, task: true });
  };
  const startWeek = () => {
    startRevision({ id: 'thisweek', title: w.title }, w.keys, w.title);
    go({ name: 'practice', sid, task: true });
  };
  const find = (e) => {
    e.preventDefault();
    const q = questionByCode(code);
    if (q) go({ name: 'practice', sid: q.sid || subjectOfKey(q.k), tc: q.tc, key: q.k });
    else setErr('No question with that code. A code is 7 digits, like 1001001.');
  };
  const links = Object.entries(LINKS).filter(([, l]) => (l.teacher ? hub.isTeacher : hub.isGuest ? l.guest : true));
  const total = all.length;
  const marked = all.filter((q) => done[q.k]).length;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <button className="font-extrabold" onClick={onBack} style={{ color: N.col, background: 'none', border: 0, cursor: 'pointer', fontSize: 16 }}>← Change subject</button>
        {NH_IDS.length > 1 && sid === 'm' && (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Which year are you in?">
            <span className="label">My year</span>
            {[['10', 'Year 10'], ['11', 'Year 11'], ['all', 'All']].map(([v, l]) => (
              <button key={v} onClick={() => setYr(v)} className={'chip ' + (year === v ? 'chip-on' : '')}>{l}</button>
            ))}
          </div>
        )}
      </div>

      <section className="nh-hero" style={{ background: N.col }}>
        <span className="nh-lab">{w ? 'This week' : lastTopic ? 'Keep going' : 'Start here'}</span>
        <h2 className="m-0 font-extrabold" style={{ fontSize: 'clamp(24px,4.5vw,32px)', lineHeight: 1.1 }}>{w ? w.title : lastTopic ? lastTopic.n : N.title}</h2>
        <p className="m-0" style={{ maxWidth: '56ch', fontWeight: 700, opacity: 0.95 }}>
          {w ? (w.note || 'Your teacher set these questions.') + ' · ' + w.keys.length + ' questions' : lastTopic ? 'Pick up where you stopped, or try ten mixed questions.' : (total - bookTotal).toLocaleString() + ' past-paper questions with mark schemes' + (bookTotal ? ' and ' + bookTotal + ' questions from the book' : '') + '. Pick a chapter below, or start with ten mixed questions.'}
        </p>
        <div className="flex flex-wrap gap-2 mt-1">
          {w ? <button className="nh-b p" onClick={startWeek}>Start</button>
            : lastTopic ? <button className="nh-b p" onClick={() => go({ name: 'practice', sid, tc: last.tc, key: last.key })}>Continue</button> : null}
          <button className={'nh-b ' + (w || lastTopic ? 's' : 'p')} onClick={quick10}>Quick 10</button>
          {!hub.isGuest && <button className="nh-b s" onClick={() => go('progress')}>My progress</button>}
        </div>
      </section>

      <AgainCard sid={sid} all={all} colour={N.col} />

      <section>
        <h2 className="m-0 font-extrabold" style={{ fontSize: 24 }}>Choose a chapter</h2>
        <p className="muted mt-1 mb-3" style={{ fontWeight: 700 }}>{chs.length} chapters · {marked} of {total.toLocaleString()} questions marked{sid === 'm' && year === '10' ? ' · Year 10 questions only' : ''}</p>
        <ol className="chl" style={{ '--c': N.col }}>
          {chs.map((t) => {
            const st = byCh[t.c] || { n: t.q.length, d: 0 };
            const open = (tab) => go({ name: 'chapter', sid, tc: t.c, tab });
            return (
              <li key={t.c}>
                <button className="chn" onClick={() => open('learn')}><b>{+t.c}</b><span>{t.n}<small>{st.n} questions{st.d ? ' · ' + st.d + ' marked' : ''}</small></span></button>
                <span className="cha"><button className="on" onClick={() => open('learn')} aria-label={'Learn ' + t.n}>Learn</button><button onClick={() => open('practise')} aria-label={'Practise ' + t.n}>Practise</button><button onClick={() => open('test')} aria-label={'Test ' + t.n}>Test</button></span>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <h2 className="m-0 font-extrabold" style={{ fontSize: 24 }}>Quick tools</h2>
        <div className="flex flex-wrap gap-2 mt-3">
          {links.map(([k, l], i) => (
            <a key={k} href={l.href} className="nh-tool" style={{ background: '#fff', color: N.col, border: '1.5px solid ' + N.col }}>{l.label}</a>
          ))}
          <a href="pworksheets.html" className="nh-tool" style={{ background: '#fff', color: N.col, border: '1.5px solid ' + N.col }}>Printable worksheets</a>
          <a href="notes.html" className="nh-tool" style={{ background: '#fff', color: N.col, border: '1.5px solid ' + N.col }}>Notes</a>
          <a href="play/" className="nh-tool" style={{ background: '#fff', color: N.col, border: '1.5px solid ' + N.col }}>Topic games</a>
          {!hub.isGuest && <button className="nh-tool" style={{ background: '#fff', color: N.col, border: '1.5px solid ' + N.col }} onClick={() => emit(EV.OPEN_GAMES)}>Game Zone</button>}
          {hub.isTeacher && <button className="nh-tool" style={{ background: '#fff', color: N.col, border: '1.5px solid ' + N.col }} onClick={() => go('teacher')}>Teacher dashboard</button>}
        </div>
        <form onSubmit={find} className="flex flex-wrap items-center gap-2 mt-4">
          <label htmlFor="codebox" className="font-bold">Find a question by code</label>
          <input id="codebox" inputMode="numeric" value={code} onChange={(e) => { setCode(e.target.value); setErr(''); }} placeholder="e.g. 1001001" className="rounded-lg px-3 py-2 text-[16px]" style={{ border: '1px solid var(--color-line-strong)', width: 170 }} />
          <button type="submit" className="btn btn-navy">Go</button>
          {err && <span className="text-[12.5px]" style={{ color: 'var(--color-bad-500)' }}>{err}</span>}
        </form>
      </section>
    </div>
  );
}

/* One solved question, opened a line at a time, so a new student sees how the Hub works before choosing a subject. */
const X = <i>x</i>;
const STEPS = [
  ['Find two numbers that multiply to 6 and add to −5.', <>−2 and −3</>, ''],
  ['Write the two brackets.', <>({X} − 2)({X} − 3) = 0</>, 'M1 A1'],
  ['Each bracket can be zero.', <>{X} = 2 or {X} = 3</>, 'A1'],
];
function Sample() {
  const [n, setN] = useState(1);
  const total = NH_IDS.reduce((a, s) => a + questionCount(s), 0);
  const maths = { fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 21, whiteSpace: 'nowrap' };
  return (
    <section className="card p-5">
      <h2 className="m-0 font-extrabold" style={{ fontSize: 20 }}>See how it works</h2>
      <div className="flex items-baseline justify-between gap-3 mt-3" style={{ fontSize: 16 }}>
        <span>Solve <span style={maths}>{X}² − 5{X} + 6 = 0</span></span><b className="shrink-0">(3)</b>
      </div>
      <ol className="m-0 p-0 mt-2" style={{ listStyle: 'none' }} aria-live="polite">
        {STEPS.slice(0, n).map(([say, m, mk]) => (
          <li key={say} className="flex items-end justify-between gap-3 py-2.5" style={{ borderTop: '1px solid var(--color-line)' }}>
            <span><span className="muted block" style={{ fontSize: 15 }}>{say}</span><span style={{ ...maths, color: '#1C6B46' }}>{m}</span></span>
            {mk && <b className="shrink-0" style={{ fontSize: 14 }}>{mk}</b>}
          </li>
        ))}
      </ol>
      <button className="btn btn-navy mt-1" style={{ minHeight: 44 }} onClick={() => setN(n < STEPS.length ? n + 1 : 1)}>{n < STEPS.length ? 'Show the next step' : 'Start again'}</button>
      <p className="muted m-0 mt-4" style={{ fontSize: 15, lineHeight: 1.55 }}>{total > 0 && <><b style={{ color: 'var(--color-ink)' }}>{total.toLocaleString('en-GB')} questions</b> across the {NH_IDS.length} subjects. </>}Write your working with a pen, check it on the calculator, then compare it with the mark scheme.</p>
    </section>
  );
}

export function HomePage() {
  const hub = useHub();
  const { go } = useRouter();
  const [sid, setSid] = useState(() => { const v = lsGet('aplus-home-sid', ''); return NH_IDS.includes(v) ? v : ''; });
  const pick = (s) => { setSid(s); lsSet('aplus-home-sid', s); lsSet('aplus-last-sid', s); try { window.scrollTo(0, 0); } catch (e) { /* ignore */ } };
  const back = () => { setSid(''); lsSet('aplus-home-sid', ''); };
  const p = hub.profile || {};
  const c = hub.rewards;
  const L = c ? c.L : levelOf(0);
  const first = hub.isGuest ? '' : (p.name || '').split(' ')[0];
  return (
    <div className="mx-auto px-4 pt-5 pb-tabbar" style={{ maxWidth: 1000 }}>
      <style>{NH_CSS}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="font-extrabold" style={{ fontSize: 22, lineHeight: 1.1 }}>{greeting()}{first ? ', ' + first : ''}</div>
          {hub.isGuest && <div className="muted" style={{ fontSize: 14, marginTop: 4 }}>You are a guest. Sign in to save your progress.</div>}
        </div>
        {!hub.isGuest && c ? (
          <div className="flex items-center gap-2 rounded-full px-3 py-1.5" style={{ border: '2px solid #FFC933', fontWeight: 800 }}>
            <Medal b={L.cur} size={26} shape="hex" /> {L.cur.n} · {c.an.pts} pts · <IconFire size={15} /> {c.an.streak}
          </div>
        ) : null}
      </div>
      <InstallStrip />
      {sid ? <SubjectHome key={sid} sid={sid} onBack={back} /> : <SubjectPicker onPick={pick} />}
      <div className="mt-7"><SiteStats /></div>
      <div className="grid gap-4 mt-8" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px,100%), 1fr))' }}>
        {(!sid || !hub.isGuest) && (
          <div className="flex flex-col gap-4 min-w-0">
            {!sid && <Sample />}
            {!hub.isGuest && <Reviews />}
          </div>
        )}
        <Noticeboard />
      </div>
      <div className="mt-6">
        <div className="faint text-[13px] mt-3">Created by Dr. Amer Al-Daboubi · Pearson Edexcel IGCSE &amp; IAL · <a href="privacy.html" className="underline" style={{ color: 'inherit' }}>Your data and privacy</a></div>
      </div>
    </div>
  );
}
