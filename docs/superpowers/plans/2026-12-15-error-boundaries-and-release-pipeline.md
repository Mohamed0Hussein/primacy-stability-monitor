# Error Boundaries and CI Release Pipeline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One crashing page no longer blanks the app, errors are logged to disk, and tagged pushes build and publish Windows + Linux releases from CI.

**Architecture:** Reusable `ErrorBoundary` gets a `variant` (app/route) and a reset-on-navigation key; each route is wrapped; global handlers live in a small `errorLogging` util that forwards to the main process over IPC, where a logger appends to `app.getPath('logs')`. A GitHub Actions matrix (windows-latest, ubuntu-latest) runs `electron-builder --publish always`.

**Tech Stack:** React 19, react-router-dom 7 (HashRouter), Electron 33, electron-updater, electron-builder, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-15-error-boundaries-and-release-pipeline-design.md`

## Global Constraints

- Repo has no test framework; verification is `npx tsc --noEmit`, `npm run lint`, `npm run build` (must pass; pre-existing `any` lint errors in `TestDetails.tsx` are tolerated, introduce no new ones).
- Windows target stays NSIS x64; Linux targets AppImage + deb, x64.
- Release triggered by tags matching `v*`; uses `secrets.GITHUB_TOKEN` as `GH_TOKEN`, workflow permission `contents: write`.
- Updater re-check interval: 4 hours, packaged builds only.
- No macOS, no code signing, no remote error reporting.
- Dev branch is `main-8hpuwu`; do not push elsewhere.

## Review Focus

- Navigating away from a crashed page must clear the error (boundary resets on route change).
- Error thrown inside a boundary's fallback or in `AppLayout` still falls to the app-level boundary.
- Error log write failure (read-only/missing dir) must not crash main.
- `window.electronAPI` absent (web/dev in browser) must not break error logging.
- Tag version not matching `package.json` version produces a mismatched release; workflow must fail fast.

---

### Task 1: Route-level error boundaries

**Files:**
- Modify: `src/components/ErrorBoundary.tsx`
- Modify: `src/App.tsx`
- Modify: `src/constants/route_paths.ts` (read only to import `ROUTE_PATHS.DASHBOARD`)

**Interfaces:**
- Produces: `ErrorBoundary` props `{ children: ReactNode; variant?: 'app' | 'route'; resetKey?: unknown; onError?: (error: Error, componentStack: string) => void }`; new `RouteBoundary: React.FC<{ children: ReactNode }>` exported from `src/components/RouteBoundary.tsx`.

- [ ] **Step 1:** Extend `ErrorBoundary`: `variant` defaults to `'app'`; add `componentDidUpdate(prev)` that resets state when `resetKey` changes; call `onError` from `componentDidCatch`. For `variant === 'route'` the fallback shows the message, a "Try again" button and a "Back to dashboard" link (`<a href="#/dashboard">`-style via `window.location.hash = '#' + ROUTE_PATHS.DASHBOARD`, since the boundary can sit outside router context). Keep app variant fallback as today plus a "Reload app" button calling `window.location.reload()`.
- [ ] **Step 2:** Create `RouteBoundary` using `useLocation()`; renders `<ErrorBoundary variant="route" resetKey={location.pathname} onError={reportRenderError}>` (`reportRenderError` comes from Task 2; until then pass `console.error`).
- [ ] **Step 3:** In `App.tsx` wrap each `<ProtectedRoute>…</ProtectedRoute>` child and `<Login />` element in `<RouteBoundary>`; leave the outer app-level `ErrorBoundary` in place.
- [ ] **Step 4:** Verify: `npx tsc --noEmit && npm run lint` pass. Manual check: temporarily `throw new Error('x')` in `Dashboard` render, run `npm run dev`, confirm nav/header still render, "Back to dashboard"/navigating to another page recovers; revert the throw.
- [ ] **Step 5: Commit** `git add src && git commit -m "Add per-route error boundaries"`

### Task 2: Global error handlers and disk log

**Files:**
- Create: `src/utils/errorLogging.ts`
- Create: `src/error-log.js` (main-process logger)
- Modify: `src/electron-start.js`, `src/preload.js`, `src/vite-env.d.ts`, `src/main.tsx`, `src/components/RouteBoundary.tsx`, `package.json` (`build.files` add `src/error-log.js`)

**Interfaces:**
- Produces: `errorLogging.ts` exports `reportRenderError(error: Error, componentStack?: string): void` and `installGlobalErrorHandlers(): () => void`; `electronAPI.logError(entry: { source: string; message: string; stack?: string }): void` (IPC `log:error`, fire-and-forget `ipcRenderer.send`). `error-log.js` exports `logError(source: string, err: unknown): void` appending `ISO-timestamp [source] message\nstack\n` to `path.join(app.getPath('logs'), 'error.log')`, wrapped in try/catch that swallows write failures and truncates the file to its last ~1 MB when over 2 MB.

- [ ] **Step 1:** Implement `error-log.js` (ESM, same style as `electron-start.js`) with the signature above.
- [ ] **Step 2:** In `electron-start.js` register `ipcMain.on('log:error', (_e, entry) => logError(entry.source, entry))`, plus `process.on('uncaughtException'|'unhandledRejection')` calling `logError('main', err)` (do not exit), and `mainWindow.webContents.on('render-process-gone', …)` logging and calling `mainWindow.reload()`.
- [ ] **Step 3:** Expose `logError` in `preload.js`; type it on `ElectronAPI` in `vite-env.d.ts`.
- [ ] **Step 4:** Implement `errorLogging.ts`: both functions no-op the IPC part when `window.electronAPI` is undefined, always `console.error`; `installGlobalErrorHandlers` adds `window` `error` and `unhandledrejection` listeners and returns a remover. Call it once in `main.tsx` before render. Replace the `console.error` placeholder in `RouteBoundary` and the app boundary's `onError` with `reportRenderError`.
- [ ] **Step 5:** Verify: `npx tsc --noEmit && npm run lint && npm run build`. Manual (Linux, `npm run dev:electron`): trigger `Promise.reject(new Error('t'))` from DevTools console; confirm a line lands in the logs dir `error.log`.
- [ ] **Step 6: Commit** `git add -A src package.json && git commit -m "Add global error handlers and local error log"`

### Task 3: Periodic update re-check

**Files:**
- Modify: `src/electron-start.js`

- [ ] **Step 1:** Extract the startup check into `checkForUpdates()` (same catch → `update:error`), and after the initial call in the `ready` handler add `setInterval(checkForUpdates, 4 * 60 * 60 * 1000)` inside the existing `app.isPackaged` block.
- [ ] **Step 2:** Verify: `npm run lint` and `node --check src/electron-start.js` pass.
- [ ] **Step 3: Commit** `git add src && git commit -m "Re-check for updates every 4 hours"`

### Task 4: Linux build config

**Files:**
- Modify: `package.json`

- [ ] **Step 1:** Change `author` to an object `{ "name": "Mohamed0Hussein", "email": "<repo owner noreply email>" }` (deb requires a maintainer email; use `Mohamed0Hussein@users.noreply.github.com`). Add `build.linux`: `{ "target": ["AppImage", "deb"], "icon": "assets/icon.png", "category": "Office", "maintainer": "Mohamed0Hussein <Mohamed0Hussein@users.noreply.github.com>" }`. Add scripts `dist:linux` (`npm run build && electron-builder --linux --x64`).
- [ ] **Step 2:** Verify locally on this Linux box: `npm run dist:linux` (add `--publish never`) produces `release/*.AppImage`, `release/*.deb`, `release/latest-linux.yml`. If the AppImage/deb tools can't be downloaded in this sandbox, record that and rely on CI.
- [ ] **Step 3: Commit** `git add package.json && git commit -m "Add Linux build targets"`

### Task 5: Release workflow

**Files:**
- Create: `.github/workflows/release.yml`

- [ ] **Step 1:** Workflow `Release`: `on: push: tags: ['v*']`; `permissions: contents: write`; job `release` with `strategy.matrix.os: [windows-latest, ubuntu-latest]`, `fail-fast: false`; steps: `actions/checkout@v4`; `actions/setup-node@v4` (node 20, cache npm); a bash step failing unless `v$(node -p "require('./package.json').version")` equals `$GITHUB_REF_NAME`; `npm ci`; `npm run build`; then `npx electron-builder --win --x64 --publish always` on Windows and `npx electron-builder --linux --x64 --publish always` on Ubuntu (`if: runner.os == …`), env `GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`.
- [ ] **Step 2:** Verify: YAML parses (`python3 -c "import yaml,sys;yaml.safe_load(open('.github/workflows/release.yml'))"`); `actionlint` if available.
- [ ] **Step 3: Commit** `git add .github && git commit -m "Add CI release workflow for Windows and Linux"`
- [ ] **Step 4:** Document in `README.md` a short "Releasing" section: bump `package.json` version, `git tag vX.Y.Z && git push origin vX.Y.Z`; the first real run can only be verified after the tag is pushed to GitHub (not done here).

### Task 6: Final check and push

- [ ] **Step 1:** `npx tsc --noEmit && npm run lint && npm run build`.
- [ ] **Step 2:** `git push -u origin main-8hpuwu`.
