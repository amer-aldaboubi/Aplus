/* The Hub as an app on the phone. appmode.js (repository root) knows whether we are inside the installed app and
   whether the browser can install it now; install.html shows the steps for iPhone and Android. */
import React, { useEffect, useState } from 'react';
import { lsGet, lsSet } from '../data/local';
import { IconClose } from '../ui/Icons';

const mode = () => window.APPMODE || {};
export const insideApp = () => !!mode().inApp;

/** One tap when the browser allows it, otherwise the page with the steps. */
export function InstallLink({ className, style, children }) {
  return (
    <a href="install.html" className={className} style={style} onClick={(e) => { const A = mode(); if (A.install && A.install()) e.preventDefault(); }}>
      {children}
    </a>
  );
}

/** The strip on the home page: phones only, until the app is installed or the strip is closed. */
export function InstallStrip() {
  const A = mode();
  const [off, setOff] = useState(() => A.inApp || A.done || !(A.ios || A.android) || lsGet('aplus-app', '') === 'x');
  useEffect(() => {
    const f = () => mode().done && setOff(true);
    document.addEventListener('appmode', f);
    return () => document.removeEventListener('appmode', f);
  }, []);
  if (off) return null;
  return (
    <aside className="card no-print flex items-center gap-3 mb-5" style={{ padding: '9px 6px 9px 12px' }} aria-label="The A+ app">
      <img src="icon-192.png" width="46" height="46" alt="" style={{ borderRadius: 11, flex: 'none' }} />
      <div className="flex-1 min-w-0" style={{ lineHeight: 1.3 }}>
        <b className="block" style={{ fontSize: 15.5 }}>The A+ app</b>
        <span className="muted block" style={{ fontSize: 13.5 }}>An icon on your screen</span>
      </div>
      <InstallLink className="btn btn-primary btn-sm no-underline">Install</InstallLink>
      <button onClick={() => { lsSet('aplus-app', 'x'); setOff(true); }} className="btn btn-ghost btn-sm" style={{ paddingLeft: 8, paddingRight: 8 }} aria-label="Close"><IconClose size={18} /></button>
    </aside>
  );
}

/** Inside the installed app, after Google did not finish twice: the way that always works, the phone's own browser. */
export function SignInHelp() {
  const A = mode();
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard.writeText(A.url).then(() => setCopied(true), () => setCopied(true));
  return (
    <div className="mt-4 p-4 rounded-xl text-[14px]" style={{ border: '1px solid var(--color-line-strong)' }}>
      <b>Still not working?</b>
      <p className="m-0 mt-1 muted">{A.ios ? 'Open the Hub in Safari. Sign-in works there.' : 'Sign in from ' + A.browser + ', then come back to the app. It will open signed in.'}</p>
      <div className="flex flex-wrap gap-2 mt-3">
        <a href={A.outside(A.url)} className="btn btn-navy btn-sm no-underline">Open in {A.browser}</a>
        <button onClick={copy} className="btn btn-secondary btn-sm">{copied ? 'Copied' : 'Copy the link'}</button>
      </div>
      {A.ios && <p className="m-0 mt-3 muted">To make the icon always open Safari: delete it, add it again, and turn “Open as Web App” off before you tap “Add”.</p>}
    </div>
  );
}
