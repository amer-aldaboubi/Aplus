/* Sign-in screen, profile setup and the loading state. */
import React, { useEffect, useState } from 'react';
import { useHub, suggestedName } from '../../app/HubContext';
import { IconUser } from '../../ui/Icons';
import { onCount } from '../../data/counter';
import { SUBJECT_IDS, questionCount } from '../../data/subjects';
import { InstallLink, SignInHelp, insideApp } from '../../app/InstallApp';

export function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--color-page)' }}>
      <div className="text-center">
        <div className="spinner" />
        <div className="muted text-[14px] mt-3">Loading A+…</div>
      </div>
    </div>
  );
}

/** The counter of the site: visits, solved questions, and how many questions there are. Real numbers only (data/counter.js). */
export function SiteStats() {
  const [x, setX] = useState({});
  useEffect(() => onCount(setX), []);
  const total = SUBJECT_IDS.reduce((n, id) => n + questionCount(id), 0), f = (v) => (v == null ? '…' : v.toLocaleString('en-GB'));
  const rows = [[x.visits, 'Visits'], [x.solved, 'Solved'], [total || null, 'Questions']].filter(([v]) => v != null || !x.done).map(([v, l]) => [f(v), l]); // no internet to the counter: its numbers are left out
  return (
    <ul className="m-0 p-0 grid" aria-label="Site counter" style={{ listStyle: 'none', gridTemplateColumns: `repeat(${rows.length}, 1fr)`, borderTop: '2px solid var(--color-ink)', borderBottom: '2px solid var(--color-ink)' }}>
      {rows.map(([v, l], i) => (
        <li key={l} className="text-center" style={{ padding: '12px 6px', borderLeft: i ? '1px solid var(--color-line-strong)' : 0 }}>
          <b className="tnum block" style={{ fontSize: 'clamp(23px, 6.4vw, 34px)', lineHeight: 1.2 }}>{v}</b>
          <span className="muted" style={{ fontSize: 14.5 }}>{l}</span>
        </li>
      ))}
    </ul>
  );
}

export function SignInScreen() {
  const hub = useHub();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [fails, setFails] = useState(0); // inside the installed app: how many times Google did not finish
  async function signIn(asTeacher) {
    setErr('');
    if (insideApp() && hub.mode === 'firebase') {
      // The installed app: the Google window can close without an answer, so appmode.js watches it.
      window.APPMODE.google(() => hub.backend.signIn(asTeacher), (e, n) => {
        setFails(n);
        setErr(navigator.onLine === false ? 'No internet. Check your connection and try again.' : 'Sign-in did not finish. Tap the button and try again.');
      });
      return;
    }
    setBusy(true);
    try {
      await hub.backend.signIn(asTeacher);
    } catch {
      setErr('Sign-in did not complete. Please try again.');
    }
    setBusy(false);
  }
  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, var(--color-navy-800) 0, var(--color-navy-800) 340px, var(--color-page) 340px)' }}>
      <div className="mx-auto px-4 pt-12 pb-16 text-center" style={{ maxWidth: 440 }}>
        <div className="mx-auto flex items-center justify-center rounded-[22px] font-extrabold text-white" style={{ width: 84, height: 84, background: 'var(--color-brand-500)', fontSize: 40, boxShadow: '0 10px 28px rgba(0,0,0,.25)' }}>A+</div>
        <div className="label mt-4" style={{ color: 'rgba(255,255,255,.7)' }}>Pearson Edexcel · IGCSE &amp; IAL</div>
        <h1 className="text-white text-[30px] font-extrabold m-0 mt-1">A+ Maths Hub</h1>
        <div className="text-[14px] mt-1" style={{ color: 'rgba(255,255,255,.8)' }}>Past-paper practice with mark schemes<br />Created by Dr. Amer Al-Daboubi</div>

        <div className="card p-5 mt-8 text-left">
          <div className="font-bold text-[17px]">Sign in to save your progress</div>
          {hub.mode === 'firebase' ? (
            <button disabled={busy} onClick={() => signIn()} className="btn btn-primary btn-lg w-full mt-4">{busy ? 'Signing in…' : 'Sign in with school Google account'}</button>
          ) : (
            <div>
              <div className="faint text-[12px] mt-3">DEMO MODE: no real login</div>
              <button onClick={() => signIn(false)} className="btn btn-primary btn-lg w-full mt-2">Continue as demo student</button>
              <button onClick={() => signIn(true)} className="btn btn-navy btn-lg w-full mt-2">Continue as demo teacher</button>
            </div>
          )}
          <button onClick={hub.continueAsGuest} className="btn btn-secondary btn-lg w-full mt-2"><IconUser size={18} /> Use as guest</button>
          <div className="muted text-[13px] mt-3">When you sign in, we save your name, school email, class and answers. Your teacher sees them. Classmates see your name, class and points. Guests give no name. <a href="privacy.html" className="font-bold underline">Your data and privacy</a></div>
          {(hub.error || err) && <div className="text-[14px] mt-3 font-semibold" style={{ color: 'var(--color-bad-500)' }}>{hub.error || err}</div>}
          {fails > 1 && <SignInHelp />}
          {hub.config.domain && hub.mode === 'firebase' && <div className="faint text-[12px] mt-3">School accounts: only @{hub.config.domain} can sign in.</div>}
        </div>

        {!insideApp() && <InstallLink className="btn btn-secondary mt-4 no-underline">Get the app on your phone</InstallLink>}
        <div className="mt-5"><SiteStats /></div>
      </div>
    </div>
  );
}

export function ProfileSetup() {
  const hub = useHub();
  const [name, setName] = useState(suggestedName(hub.user));
  const [cls, setCls] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = name.trim().length >= 2 && cls;
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-page)' }}>
      <div className="mx-auto px-4 pt-14" style={{ maxWidth: 440 }}>
        <div className="card p-5">
          <h1 className="text-[24px] font-extrabold m-0">Set up your profile</h1>
          <div className="muted text-[14px] mt-1">Your teacher can see your progress. Classmates see your name, class and points on the leaderboard.</div>
          <div className="label mt-5 mb-1">Name (first name and last initial)</div>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={24} placeholder="e.g. Ali K." className="input" />
          <div className="label mt-4 mb-2">Your class</div>
          <div className="flex flex-wrap gap-2">
            {hub.classes.map((c) => (
              <button key={c} onClick={() => setCls(c)} className={'chip ' + (cls === c ? 'chip-on' : '')} style={{ padding: '9px 16px', fontSize: 14 }}>{c}</button>
            ))}
          </div>
          <button disabled={!ok || busy} onClick={async () => { setBusy(true); await hub.saveProfile({ name: name.trim(), cls }); }} className="btn btn-primary btn-lg w-full mt-6">{busy ? 'Saving…' : 'Start'}</button>
          <button onClick={hub.signOut} className="btn btn-ghost w-full mt-2">Use a different account</button>
        </div>
      </div>
    </div>
  );
}
