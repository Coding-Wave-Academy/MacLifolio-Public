# MacLifolio


<img width="1440" height="776" alt="banner" src="https://github.com/user-attachments/assets/0a22b1cb-c42b-46ed-a36d-79b19b9ffe69" />

A portfolio that behaves like a computer. Visitors open windows, drag them around, run commands in a terminal, and switch the whole desktop between **macOS (light)** and **Ubuntu Linux (dark)** with one toggle.

Built by **Kandi**, product manager and UI/UX designer in Buea, Cameroon, currently moving into blue-team security (SOC, AppSec, then cloud security and DevSecOps).

![React](https://img.shields.io/badge/React-19-61dafb?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-3-88ce02?logo=greensock&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ecf8e?logo=supabase&logoColor=white)

---

## For recruiters: the 60-second version

| | |
|---|---|
| **What it is** | A single-page portfolio styled as a desktop OS, with a private admin CMS behind it |
| **Why it's worth a look** | It shows product thinking (a concept chosen for a reason), UI engineering (window manager, theming, animation), and security habits (2FA enforced at the database, not only in the UI) |
| **Stack** | React 19, Vite 8, Tailwind CSS 4, GSAP, Supabase (Auth, Postgres, Storage) |
| **Try this first** | Click the sun/moon toggle, open **Skills** in the dock, and type `help` |
| **Code worth reading** | [`WindowProvider.jsx`](src/store/WindowProvider.jsx) (window manager), [`useMfaGate.js`](src/store/useMfaGate.js) (MFA state machine), [`schema.sql`](supabase/schema.sql) (row-level security) |

---

## Why I built it this way

**A desktop instead of a scrolling page.** Most portfolios are a vertical list of sections that a recruiter skims in ten seconds. A desktop gives a different interaction: people already know how to use one, so they explore on their own. Projects live in a Finder-style window, articles in a browser window, skills in a terminal, the resume in a PDF viewer. The structure of the content stays familiar while the format is memorable.

**Two operating systems, one codebase.** Light mode is a macOS desktop and dark mode is an Ubuntu desktop. The two sides reflect the two halves of my work: design and product on the Mac side, security and tooling on the Linux side. The Ubuntu terminal lists my security lab notes, while the macOS side leads with projects. Switching is a single `data-os` attribute on `<html>`, so the same components render in both skins.

**A CMS instead of hard-coded content.** Portfolio content changes more often than the code does. A private `/admin` route lets me edit my profile, projects, articles, skills, socials and gallery without redeploying. Content is stored in Supabase and falls back to defaults in the repo if the database is unreachable, so the public site never shows a blank page.

**2FA that cannot be bypassed from the browser.** The admin requires a password and a TOTP code. The important part is where this is enforced. The Postgres policies only allow writes when the session's `aal` claim is `aal2`, so even someone who tampers with the client code cannot write content with a password-only session.

---

## Features

**Desktop experience**
- Draggable, focusable, minimizable and maximizable windows with GSAP open, close and restore animations
- Dock with magnify-on-hover behaviour (macOS) and a separate Ubuntu dock and top bar
- Finder-style file browser for projects: folders, text files, images and links
- Interactive terminal with commands: `help`, `whoami`, `ls`, `cat path.txt`, `neofetch`, `stack`, `theme`, `open <app>`, `clear`
- Embedded PDF resume viewer with a download fallback
- OS choice is remembered in `localStorage`
- On screens up to 768px wide, windows go full-screen and drag is disabled

**Admin CMS (`/admin`)**
- Email and password sign-in through Supabase Auth (PKCE flow)
- Forced TOTP enrolment on first sign-in, code challenge on every sign-in after that
- Five editors: Profile & Resume, Projects, Lab Notes, Skills & Socials, Gallery
- Image and PDF uploads to Supabase Storage
- Lazy-loaded, so none of it is in the public bundle

**Resilience**
- Runs with no backend at all (local preview mode), using the content in `src/constants`
- Last fetched content is cached in `localStorage` for fast repeat loads

---

## Design system

The look is driven by CSS custom properties defined in [`src/index.css`](src/index.css). Components read tokens, never hard-coded colors, so a theme switch is just a different set of values.

| Token | macOS (light) | Ubuntu (dark) |
|---|---|---|
| `--accent` | `#0a84ff` | `#e95420` |
| `--text-primary` | `#1d1d1f` | `#f2f2f2` |
| `--text-secondary` | `#6e6e73` | `#b9b9b9` |
| `--win-bg` / `--win-surface` | `#ffffff` | `#242424` |
| `--win-bar` | `rgba(246,246,248,.92)` | `#2e2e2e` |
| `--win-surface-alt` | `#f5f5f7` | `#333333` |
| `--font-sans` | Georama | Ubuntu |
| `--font-mono` | Roboto Mono | Roboto Mono |
| Wallpaper | `--mac-wallpaper` | `--linux-wallpaper` |

**Principles**
- **Tokens over values.** Window chrome, borders, shadows, hover states and text all come from `--win-*` variables.
- **One switch.** `OsProvider` sets `document.documentElement.dataset.os`, and CSS selectors like `[data-os="linux"]` do the rest.
- **Each OS looks native.** Accent color, typeface, window shadow depth, top bar and dock are different per OS, not just recolored.
- **Motion has a job.** GSAP animates window open, close, minimize, restore, dock magnification and the theme toggle. It signals state changes and does not run for decoration.
- **Mobile is a first-class layout.** Narrow screens switch to full-screen windows instead of shrinking a desktop.

---

## Architecture

```
src/
├── App.jsx                  # Providers + route switch between desktop and /admin
├── components/              # Desktop shell, Dock, Navbar, Window, Ubuntu bars, CMS UI
├── windows/                 # One file per "app": Finder, Safari, Photos, Terminal, Resume, Contact
├── store/
│   ├── OsProvider.jsx       # mac / linux state, persisted
│   ├── WindowProvider.jsx   # Window manager (useReducer): open, close, minimize, focus, z-order
│   ├── ContentProvider.jsx  # Content loading, caching, saving, uploads
│   └── useMfaGate.js        # disabled | loading | enroll | challenge | verified
├── lib/supabase.js          # Single Supabase client
├── constants/index.js       # Default content used as the fallback
└── index.css                # Design tokens and component styles
supabase/schema.sql          # Table, storage bucket and row-level security policies
```

**Decisions worth noting**
- **`useReducer` for windows.** Open, close, minimize and focus all touch the same z-order state, so one reducer keeps them consistent and testable.
- **Context split by concern.** OS, windows and content are separate providers, so toggling the theme does not re-render window state.
- **Lazy-loaded admin.** `React.lazy` keeps the CMS out of the visitor bundle.
- **Manual chunking.** `vite.config.js` splits GSAP, React and Supabase into separate cacheable chunks.
- **Fail closed on MFA.** If the assurance-level check errors, the gate falls back to the enrolment screen. It never grants access on failure.
- **StrictMode-safe enrolment.** A module-level in-flight promise prevents React's double-invoked effects from creating two TOTP factors and invalidating the QR code on screen.
- **Path aliases.** `#components`, `#store`, `#windows`, `#lib` and `#constants` avoid long relative imports.

---

## Security model

| Layer | Control |
|---|---|
| Reads | Public. Policy allows `select` for everyone on `portfolio_content` and the `portfolio-assets` bucket |
| Writes | Insert, update and delete require `auth.jwt() ->> 'aal' = 'aal2'` (completed 2FA) |
| Storage | Same AAL2 rule for upload, update and delete |
| Client key | Only the Supabase publishable key is used in the browser, which is designed to be public. Row-level security does the protecting |
| Secrets | `.env` is git-ignored. Only `.env.example` is committed |

The full policy set is in [`supabase/schema.sql`](supabase/schema.sql).

---

## Getting started

**Requirements:** Node.js 20.19+ (or 22.12+) and npm.

```bash
git clone https://github.com/Coding-Wave-Academy/MacLifolio-Public.git
cd MacLifolio-Public
npm install
npm run dev
```

The site runs immediately in local preview mode with the default content. No backend is needed to explore it.

### Enable the CMS (optional)

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
3. In **Authentication**, enable the Email provider and confirm **Authenticator (TOTP)** is on under Multi-Factor Auth.
4. Create your admin user in **Authentication → Users**. The app has no public sign-up.
5. Copy the env file and fill in your project values:
   ```bash
   cp .env.example .env
   ```
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   The legacy `VITE_SUPABASE_ANON_KEY` is also accepted.
6. Open `/admin`, sign in, and scan the QR code with an authenticator app.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

---

## Customize it

- **Content:** use `/admin` once Supabase is connected, or edit the defaults in `src/constants/index.js` and `ContentProvider.jsx`.
- **Colors and fonts:** change the variables at the top of `src/index.css`.
- **Wallpapers and icons:** replace files in `public/images` and `public/icons`.
- **Resume:** replace `public/files/resume.pdf`, or upload a new one from the admin.

---

## Contact

Open to freelance design work. The resume and social links are inside the portfolio itself, in the **Resume** and **Contact** windows.

## License

No license file is included yet, so all rights are reserved by default. If you want to reuse part of this code, open an issue first.
