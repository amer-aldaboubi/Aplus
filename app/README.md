# A+ Maths Hub — app source

The student hub is a Vite + React app in this folder. Everything else at the repository
root (question packs in `packs/`, the data files, the standalone pages) is shared with it
and is copied next to the built app at deploy time by `.github/workflows/deploy.yml`.

```
npm install
npm run dev              # http://localhost:5173 against the real Firebase project
APLUS_DEMO=1 npm run dev # demo backend in localStorage, no Google sign-in needed
npm run build            # production build in app/dist
```

Layout:

- `src/app/` — session provider (`HubContext`), router, header + tab bar (`Shell`)
- `src/backend/` — Firebase and demo backends; same Firestore documents as before
- `src/data/` — subject catalogue (`pack-index.js`), pack image loader (HTTP Range), lazy loading, task links, analytics
- `src/features/` — home (Bento, noticeboard, class activity, reviews), practice, progress, teacher, search, auth
- `src/rewards/` — levels, badges, medals, popups, certificates
- `src/games/` — Game Zone and the five mini-games
- `src/ui/` — icons and small primitives; `src/index.css` holds the design tokens

The app on the phone (link for students: https://amer-aldaboubi.github.io/Aplus/install.html):

- `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` at the repository root: name, colours, icon
- `install.html` — the steps for iPhone, Android and computer; `app-card.jpg` is the picture WhatsApp shows with the link, `appshots/` the pictures Android shows before installing
- `appmode.js` — runs first on every page: knows when the Hub was opened from its icon, keeps the browser's install question for the button, watches the Google sign-in inside the app, and sends PDFs to `pdf.html` inside the iPhone app (a PDF opened there by itself has no way back). `src/app/InstallApp.jsx` uses it
- `sw.js` + `offline.html` — network first, so updates always arrive; the cached copy only without internet
- New files at the repository root must be added to the copy list in `.github/workflows/deploy.yml`
