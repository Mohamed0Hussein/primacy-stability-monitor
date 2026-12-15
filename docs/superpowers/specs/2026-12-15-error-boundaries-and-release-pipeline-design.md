# Error boundaries and CI release pipeline — design

## Intent
One crashing page must not blank the whole app, and releases must not depend on the owner's Windows PC.

## Goals
- Per-route error boundaries with a "Back to dashboard" action.
- Global handlers for `error` and `unhandledrejection` in the renderer; `uncaughtException`/`unhandledRejection` in Electron main; errors written to a local log file.
- GitHub Actions workflow: on `v*` tag, build Windows (NSIS x64) and Linux (AppImage + deb) in a matrix and attach all artifacts, plus update metadata (`latest.yml`, `latest-linux.yml`), to one GitHub Release.
- In-app updater re-checks every few hours (packaged builds only).

## Non-goals
- No change to the update notifier's look or the download/install flow.
- No macOS build, no code signing, no remote error reporting service.

## Constraints
- Uses `electron-updater` + GitHub provider already in `package.json`; CI uses the built-in `GITHUB_TOKEN`.
- Linux build needs `author` email and `build.linux` config.

## Approaches
1. Per-route boundaries + CI matrix with `electron-builder --publish always` on each runner (chosen: simplest, metadata uploaded natively, matches existing config).
2. Build in matrix, upload artifacts, one final job creates the release (more moving parts, same result).
3. Keep manual release script only (rejected: still depends on the PC).

## Left to the builder
Exact boundary UI wording, log file location (`app.getPath('logs')`), re-check interval (4h).
