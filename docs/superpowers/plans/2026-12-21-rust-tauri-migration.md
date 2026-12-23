# Plan: move the desktop shell from Electron to Rust (Tauri 2)

Status: **phases 1–5 and 7 done in code on `main-8hpuwu` (2026-12-23), not released.** Phase 6's bridge is written but untested on a real Windows PC. Goal: lower CPU and memory use, and
much smaller installers and updates, without rewriting the app.

## 0. Phase 0 results (measured 2026-12-21)

**Setup:**
- the v1.2.4 production build (`main`), run in the real Electron 33 binary
  with the app's own preload
- in a Linux container (4 cores, Xvfb, software rendering) with sample data
- CPU read per process from `/proc`
- the Windows numbers will differ, especially on the GPU side

| Scenario | 7 products | 210 products |
|---|---|---|
| Idle on dashboard / withdrawals / batch page (30 s each) | 0–0.3% of one core | 0–0.3% |
| Idle on login screen (30 s) | 0.7% | n/a |
| Startup to dashboard rendered | ~0.5 s | ~0.5 s |
| Restore window ×10 (refetch on focus) | 10 full downloads, 1.3% CPU | 10 × 508 KB downloads, 2.8% CPU |
| Clicking through 5 pages ×4 | 34% of one core (0.14 CPU-s per page) | 73% of one core (0.30 CPU-s per page) |
| Memory (all 6 processes) | ~540–600 MB | ~600–710 MB |
| **Empty Electron window, same binary** | **510 MB, 6 processes** | n/a |

Cost of opening each page with 210 products, after subtracting a ~0.09 s
baseline:

| Page | CPU-s per open | Elements drawn |
|---|---|---|
| Withdrawals | ~0.55 | 2,599 (181 rows, 186 icons, 12,500 px tall) |
| Products | ~0.37 | 3,621 (211 rows, 426 icons, 18,000 px tall) |
| Batch page | ~0.15 | 345 |
| Dashboard / report | ~0.03 | 100–260 |

What the numbers mean:
- **The app uses almost no CPU when idle.** There are no runaway timers or
  animations; the unused `AnimatedBackground` component is dead code.
  Switching shells won't change idle CPU.
- **CPU is spent opening long tables.** A profile of Withdrawals shows only
  ~100 ms of JavaScript per open; the rest is the browser laying out and
  painting thousands of rows. That cost is the same in Electron and in
  Tauri's WebView2, so it has to be fixed in the app:
  - `content-visibility: auto` on rows, or paging / virtual scrolling
  - fewer icons per row
- **Every window restore re-downloads the whole product list.** React Query
  runs with default settings: `staleTime 0`, refetch on focus. Setting a
  `staleTime` (e.g. 60 s) stops that.
- **Memory and download size are where Electron costs.** An empty Electron
  window already uses 510 MB of the app's ~550–600 MB. That part Tauri
  removes, along with ~90% of the installer size.

## 1. Recommendation in one paragraph

Replace Electron with **Tauri 2**:
- a small Rust process plus the operating system's own web view
- WebView2 on Windows, WebKitGTK on Linux

Keep the React app as it is. Today Electron ships a full Chromium and Node
with every install (installer ≈101 MB, AppImage ≈331 MB, deb ≈234 MB). A
Tauri build ships only our code, so installers and updates should land around
**5–15 MB**.

The native part to port is tiny:
- the window
- auto-update
- the error log
- six preload functions

That makes this a weeks-long job, not a rewrite. A full native Rust UI
(egui, Slint, Iced) would use the least CPU, but it means rebuilding every
screen and the printed reports. I don't recommend that (section 8).

## 2. Be honest about CPU

- **Windows:** WebView2 *is* Chromium, so the page itself (React, rendering)
  costs about the same CPU as now.
- **What Tauri removes:**
  - Electron's Node main process
  - its bundled Chromium copy
  - a few helper processes
  
  Idle memory usually drops by 30–50%. Idle CPU also drops, but most CPU
  while the app is in use comes from our own page code.
- **So the plan starts by measuring (phase 0),** and fixes app-level CPU
  costs that help on either shell.

## 3. What exists today (the whole native surface)

| Electron piece | File | Tauri replacement |
|---|---|---|
| Window: 1920×1080, maximised, version in title, hidden menu | `src/electron-start.js` | `tauri.conf.json` window config, title set in Rust from the package version |
| Auto-update: check at start and every 4 h, download and install when the user clicks | `electron-start.js`, `UpdateNotifier.tsx` | `tauri-plugin-updater` (signed updates, `latest.json` on GitHub Releases) |
| `logError` → `error.log`, trimmed at 2 MB | `src/error-log.js` | Rust command that writes to the app log dir (or `tauri-plugin-log` with rotation) |
| `uncaughtException` / `unhandledRejection` | `electron-start.js` | Rust panic hook writes to the same log |
| Reload after a renderer crash | `render-process-gone` | WebView2 `ProcessFailed` handler (Windows); log-only on Linux |
| F12 / Ctrl+Shift+I DevTools in installed builds | `before-input-event` | `devtools` feature turned on in release builds, opened by a shortcut |
| `window.print()` for reports | `src/utils/print.ts` | Works in WebView2; on Linux WebKitGTK use the webview `print()` API (**test early**) |
| Preload bridge `window.electronAPI` | `src/preload.js` | One TypeScript adapter `src/platform/desktop.ts` calling Tauri `invoke` / `listen` |

React code only touches the bridge in four places:
- `UpdateNotifier.tsx`
- `errorLogging.ts`
- `main.tsx`
- `print.ts`

## 4. Phases

### Phase 0: measure first (½ day)
- Record a baseline for v1.2.4 on a typical Windows PC:
  - idle CPU and RAM (all processes)
  - CPU while scrolling the pull list
  - cold start time
  - installer size and update download size
- **Quick wins that help either shell:**
  - React Query: check `refetchOnWindowFocus` and refetch intervals
  - `ServerStatusBanner`: confirm it polls only while offline
  - pause animations when the window is hidden
- **Decision point:** if the quick wins fix CPU and size alone isn't worth it,
  stop here.

### Phase 1: Tauri shell beside Electron (2–3 days)
- `npm create tauri-app` scaffolding inside the repo as `src-tauri/`:
  - Rust crate
  - `tauri.conf.json`
  - icons from `assets/icon.png`
- Keep the same identifier, `com.primacy.stabilitymonitor`, and the product
  name.
- Point `frontendDist` at `../dist` and `devUrl` at `http://localhost:5173`.
  Vite stays as is, with `base: './'` already set.
- Add the scripts `tauri:dev` and `tauri:build`. **Electron keeps working
  unchanged** until the switch.

### Phase 2: bridge adapter (1–2 days)
- Write `src/platform/desktop.ts` with the same functions as today's
  `electronAPI`:
  - `onUpdateAvailable`
  - `onUpdateDownloaded`
  - `onUpdateError`
  - `logError`
  - `downloadUpdate`
  - `installUpdate`
  - `print`
- It detects the shell: `window.__TAURI_INTERNALS__` means Tauri, else
  `window.electronAPI`.
- Switch the four call sites to the adapter. Both shells then run the same
  React build.

### Phase 3: Rust side (3–4 days)
- **Commands:**
  - `log_error(source, message, stack)`: append and rotate in the app log dir
  - `app_version()`
- **Panic hook:** writes panics to the log.
- **Window title:** `Primacy Stability Monitor v{version}`.
- **Page titles:** ignore `<title>` changes, as now.
- **DevTools shortcut** in release builds.
- **Updater:**
  - `tauri-plugin-updater` with a check at start and every 4 h
  - events go to the page; the user confirms download and install, as now
- **Crash handling:** auto-reload where the platform supports it.

### Phase 4: backend and auth checks (½ day, **must not be skipped**)
- **CORS:** the page's origin changes from Electron's `file://` to
  `http://tauri.localhost` (Windows) and `tauri://localhost` (Linux).
  - Add both to the CORS allowlist in **primacy-backend**.
  - Otherwise every API call gets `403 CORS_REJECTED`.
- **Firebase:** email/password sign-in works in a web view without
  authorized-domain changes. Confirm sign-in, token refresh and logout in
  both shells.
- **Users must sign in once again.** The new origin means fresh
  local storage, so saved login and theme don't carry over.
- **Startup safety:** the `REQUIRED_ENV` build guard and `StartupError`
  screen stay. Add `TAURI_SIGNING_PRIVATE_KEY` to the list of things a
  release needs.

### Phase 5: CI and releases (1–2 days)
- **Workflow:** replace the electron-builder steps in
  `.github/workflows/release.yml` with `tauri-apps/tauri-action`:
  - same Windows + Ubuntu matrix
  - same draft-first, publish-last flow
  - same Firebase secrets
  - add Rust caching (`Swatinem/rust-cache`)
- **Linux build deps:** `libwebkit2gtk-4.1-dev`, `libayatana-appindicator3-dev`
  and `librsvg2-dev` (apt).
- **Update signing:**
  - Generate a key pair with `npx tauri signer generate`.
  - Store the private key and password as secrets
    `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
  - Put the public key in `tauri.conf.json`.
  - **Losing the private key means installed apps can never update again:**
    back it up offline.
- **Outputs:**
  - Windows NSIS `-setup.exe` (with a WebView2 bootstrapper for old Windows
    10 PCs)
  - Linux `.AppImage` and `.deb`
  - `latest.json` for the updater
- **Smoke test, per CLAUDE.md:** load the built `dist` with Playwright and
  check the sign-in screen renders. Then install the Windows build on a real
  PC before publishing.

### Phase 6: moving existing installs over (2–3 days, the riskiest part)
- Electron installs only understand `latest.yml`. Tauri installs only
  understand `latest.json`.
- **Planned bridge:**
  1. Ship a final Electron release (e.g. **1.9.0**) as usual.
  2. Ship the first Tauri release **2.0.0**. Its `latest.yml` points at the
     Tauri NSIS installer, which runs silently with `/S`.
  3. A Tauri NSIS installer hook
     (`bundle.windows.nsis.installerHooks`) silently runs the old Electron
     uninstaller so the PC isn't left with two copies.
- **Test this end to end on a spare Windows PC** (1.9.0 installed → update →
  2.0.0 running, old copy gone, shortcut works).
  - Fallback if it misbehaves: publish 2.0.0 as a manual download and tell
    users.
- **Linux:** users install the new `.deb`/AppImage by hand once.

### Phase 7: switch and clean up (½ day)
- Remove:
  - `electron`, `electron-builder`, `electron-updater`, `concurrently`,
    `wait-on`
  - `src/electron-start.js`, `src/preload.js`, `src/error-log.js`
  - the `build` block in `package.json`
- Update `README.md` and `CLAUDE.md`:
  - new release flow
  - signing key
  - CORS origins
  - Linux print caveat

**Rough total: 2–3 weeks of focused work**, most of it in phases 3, 5 and 6.

## 5. Expected results (to confirm in phase 0 and after phase 5)

| | Electron 1.2.4 | Tauri (expected) |
|---|---|---|
| Windows installer | ~101 MB | ~5–15 MB |
| Linux AppImage / deb | ~331 / ~234 MB | ~70–90 MB / ~5–15 MB (the AppImage bundles WebKit) |
| Update download | full installer, or blockmap differential on Windows | full bundle, but only ~5–15 MB |
| Idle RAM | several Chromium + Node processes | one Rust process + shared system web view, typically 30–50% lower |
| CPU in use | page-bound | about the same page cost; small idle saving |

## 6. Risks and how they're handled

| Risk | Handling |
|---|---|
| Linux WebKitGTK renders or prints differently from Chromium | Test the report print and Tailwind layouts on Linux in phase 1, before committing |
| Existing users stranded on Electron | Bridge release (phase 6), tested on a real PC; manual-download fallback |
| Lost update-signing key | Back it up offline; note it in CLAUDE.md |
| CORS / Firebase origin changes | Phase 4 checklist; the backend allowlist changes ship before 2.0.0 |
| Old Windows 10 PCs without WebView2 | NSIS bootstrapper installs it (needs internet once) |
| Team unfamiliar with Rust | The Rust code is ~200–300 lines (commands, updater, log); everything else stays TypeScript |

## 7. Decisions needed from you before starting

1. Go with Tauri (recommended) or a full native Rust UI (section 8)?
2. Is anyone still on Linux, and do they print reports there? This decides
   how much WebKitGTK testing phase 1 needs.
3. Is a one-time re-login after the switch acceptable?
4. Should the chosen redesign (A/B/C) land **before** the shell switch? I'd
   do the redesign first: it's pure frontend and won't change with the
   shell.

## 8. Alternatives considered

- **Full native Rust UI (Slint, egui or Iced):**
  - lowest CPU and RAM, and tiny binaries
  - but a full rewrite of every screen, the printed stability reports, the
    Firebase sign-in flow and the redesign: months of work
  - loses the React codebase and the three redesigns
  - Not worth it for a forms-and-tables app.
- **Stay on Electron and optimise:**
  - phase 0 quick wins
  - leaner fonts
  - updates already use blockmap differential downloads on Windows
  
  Cheapest option, but installs stay ~100 MB+ and idle memory stays high.
- **Neutralino / Wails:** similar idea to Tauri, but Tauri has the most
  mature updater, signing, CI action and Windows installer story.
