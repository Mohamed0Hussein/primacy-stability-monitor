# Primacy Stability Monitor: notes for Claude

Tauri 2 (Rust shell in `src-tauri/`), React 19, Vite and Tailwind v4 desktop app.
It moved from Electron to Tauri on branch `main-8hpuwu` (v2.0.0 not yet released;
`main` and v1.2.4 are still Electron). The API is the separate
`Mohamed0Hussein/primacy-backend` repo (Express, MongoDB, on Vercel at
`https://primacy-backend.vercel.app/api`).

## Releases: things that have broken before

- **The Firebase config is baked in at build time.** `VITE_FIREBASE_*` come
  from the local `.env` (not in git) or, in CI, from GitHub Actions secrets
  in `.github/workflows/release.yml`.
  - If they are missing, the installed app crashes on startup with a blank
    white window (v1.2.2 and v1.2.3 shipped like this).
  - `vite.config.ts` now refuses to build without them. Don't remove that
    check, and add any new `VITE_*` variable to both the workflow and
    `REQUIRED_ENV`.
- **Updates are signed.** `TAURI_SIGNING_PRIVATE_KEY` (+ password) are
  GitHub secrets; the matching public key is `plugins.updater.pubkey` in
  `src-tauri/tauri.conf.json`. Losing the private key means installed apps
  can never update again. The workflow fails while the pubkey placeholder
  is still there.
- **A green CI run doesn't mean the app opens.** Before calling a release
  good, build `dist` and load it over http (not `file://`, which plain
  Chromium blocks) with Playwright. Confirm `#root` renders and there are no
  `pageerror`s.
- **A broken release can't update itself.** The update prompt runs in the
  renderer, so a renderer that crashes at startup never offers the fix.
  - Users must install the next version by hand.
  - Treat anything that can stop startup (env, imports, top-level module
    code) as high risk.
- **Release flow:**
  1. Bump `version` in `package.json`.
  2. Merge to `main`.
  3. Push tag `vX.Y.Z`. It must match the version; the workflow checks this.
  
  The workflow then creates a draft release, builds Windows (NSIS) and Linux
  (AppImage, deb) into it with `tauri-apps/tauri-action`, and publishes it
  last. It also uploads a `latest.yml` so Electron v1.x installs update to
  the Tauri installer, whose hook (`src-tauri/windows/hooks.nsh`) uninstalls
  the old Electron app. That bridge is untested on a real PC.
- **Cloud sessions can't push tags or edit or delete releases.** Ask the user
  to do those.
- Startup failures show `src/components/StartupError.tsx`.
- Errors are logged to `error.log` in the Tauri app log dir
  (`%LOCALAPPDATA%\com.primacy.stabilitymonitor\logs` on Windows).
- F12 or Ctrl+Shift+I opens DevTools, including in installed builds.

## Desktop shell (Tauri)

- The React app reaches the shell only through `src/platform/desktop.ts`
  (updates, `log_error`, `print_page`, DevTools). Everything there is a no-op
  in a plain browser, so `npm run dev` still works.
- Print through `printSection()` / `desktop.print()`, not `window.print()`:
  WebKitGTK on Linux needs the native `print_page` command.
- The page origin is `http://tauri.localhost` (Windows) or
  `tauri://localhost` (Linux). If the backend's `ALLOWED_ORIGIN` env var is
  ever set on Vercel, both must be in it.
- Linux uses WebKitGTK, not Chromium: check layout and printing there.
- `cargo test` in `src-tauri/` runs the error-log tests.

## Code gotchas

- **Theme colours must be hex.** Code appends alpha, as in `${color}20`,
  which silently does nothing with `rgb()`.
- **% spec limits:** a `"0"` or empty min/max means no limit on that side
  (NLT/NMT specs). Use `effectiveLimits` / `isOutsideLimits` from
  `src/constants/specifications.ts`; never compare `min`/`max` directly.
- `src/utils/schedule.ts` holds shared pull/status logic: `allPulls`,
  `pullStatus`, `trendingSpecs` and `activityFeed`. Reuse it rather than
  re-deriving statuses in views.
- Lint has 5 known `no-explicit-any` errors that were already there. Don't
  add new ones.

## Backend (primacy-backend)

- It runs on Vercel serverless, so never call `process.exit`.
- `import "express-async-errors"` must stay the first import in `server.js`.
- Throw `AppError` / `notFound()`; `middleware/errorMiddleware.js` maps
  errors to statuses.

## Open work

- Three redesign branches are waiting for the user to choose one:
  - `design/compliance-console` (A)
  - `design/batch-notebook` (B)
  - `design/pull-planner` (C)
  
  All three are built on `design/foundation`.
