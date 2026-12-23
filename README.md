# Primacy Stability Monitor

A Windows desktop application for managing pharmaceutical stability testing programs. Lab staff register a drug product batch — dosage form, strength, pack type, and ICH storage conditions (accelerated / long-term at 5°C, 25°C, 30°C, 40°C) — and the app automatically generates the schedule of future withdrawal/test dates. Technicians later record test results against defined specifications, with automatic pass/out-of-limits validation.

Built with React, TypeScript, and Tauri (Rust), backed by a companion Express/MongoDB API (private repository).

## Features

- **Product registration** — a guided, multi-step form (Basic Info → Batch → Dates → Tests/Specifications) that supports registering 1–4 batches of the same product in one pass, each with its own manufacturing/stability/expiry dates.
- **Automatic test scheduling** — selecting accelerated and/or long-term storage conditions generates the full withdrawal schedule (1/3/6 months accelerated; 3/6/9/12/18/24/36 months long-term).
- **Specifications** — numerical (with min/max limits and a unit, including a custom "Other" unit) or qualitative (with a specification reference such as USP/EP/Eur.ph/in-house) tests can be attached to a product, and more can be added later from the Products page without re-entering the whole record.
- **Dashboard** — every registered batch sorted by soonest upcoming test, color-coded by urgency (overdue / due soon / on track).
- **Products page** — browse all inserted products by name and unique database ID; a detail modal shows the full record and lets you append additional specifications in place.
- **Test result entry** — enter results against a product's specifications; numerical results are validated against their range in real time, non-numerical results are chosen from a fixed set of outcomes (Confirm / Complies / Positive / Not Confirm / Not Complies / Not Positive / Other, with free text for "Other").
- **Authentication** — email/password sign-in and sign-up, backed by Firebase Auth for identity and the backend's own JWT for API authorization. Registration self-heals accounts left in an inconsistent state by a prior failed signup (Firebase account created but no matching backend record) instead of blocking the user permanently.
- **Auto-update** — on launch, the packaged app checks GitHub Releases for a newer version, prompts before downloading, and prompts again before restarting to install.
- **Light/dark theme**, toast notifications, and a component library shared across all views.

## Tech stack

| Layer | Technology |
|---|---|
| UI | React 19, TypeScript, Tailwind CSS 4, React Router 7 (`HashRouter`) |
| Data | TanStack Query 5, Axios |
| Desktop shell | Tauri 2 (Rust, system web view: WebView2 on Windows, WebKitGTK on Linux), NSIS installer, signed auto-updates via tauri-plugin-updater |
| Auth | Firebase Authentication (identity) + backend-issued JWT (API authorization) |
| Backend | Node.js, Express, MongoDB/Mongoose (separate, private repository) |

## Getting started

### Prerequisites

- Node.js 18+
- A Firebase project with Email/Password authentication enabled
- Access to the backend API (the app talks to a deployed instance by default — see `src/utils/axios.ts`)

### Setup

```bash
npm install
```

Create a `.env` file in the project root with your Firebase web app config:

```
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```

### Running in development

Needs [Rust](https://rustup.rs) and, on Linux, `libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev`. Windows 10/11 already has WebView2.

```bash
npm run dev:desktop   # starts Vite and opens the desktop app pointed at it (hot reload)
npm run dev           # Vite only, in a browser at http://localhost:5173 (desktop features are no-ops)
```

### Building

```bash
npm run build   # type-check + production web build (dist/)
npm run dist    # web build + Rust shell + installers in src-tauri/target/release/bundle/ (no publish)
```

Releases are built by GitHub Actions (see Releasing), not from a PC.

## Project structure

```
src/
  views/            Route-level screens (Dashboard, Login, InsertNewProduct, Products, TestDetails)
  components/
    common/          Shared UI primitives (Button, Input, Card, Modal, Pick, Toast, ...)
    specifications/  Shared specification add-form/list, used by both InsertNewProduct and Products
    auth/            Route protection
  contexts/          Theme, auth, and toast providers
  hooks/             useTheme, useAuth, useToast
  utils/             Axios instance, auth helpers, API calls
  constants/         Route paths, query keys, stability conditions, specification options
  platform/desktop.ts  The only bridge to the desktop shell (updates, error log, print, DevTools)
src-tauri/
  src/lib.rs        Window, commands, auto-update
  src/error_log.rs  error.log writer (trimmed at 2 MB)
  tauri.conf.json   App id, window, bundle and updater settings
  windows/hooks.nsh Installer hook that removes the old Electron version
```

## Releasing

1. Bump `version` in `package.json` and commit.
2. `git tag vX.Y.Z && git push origin vX.Y.Z`

GitHub Actions creates a draft release, builds the Windows installer and the Linux AppImage/deb in parallel into it, signs the update bundles, uploads `latest.json` (what installed apps check) and a `latest.yml` (so PCs still on the old Electron build move over), then publishes it once every file is uploaded. The tag must match the `package.json` version. Installed apps pick the update up within a few hours.

Release secrets (Settings → Secrets and variables → Actions):
- `VITE_FIREBASE_*`: the Firebase web config from `.env`.
- `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`: from `npx tauri signer generate -w ~/.tauri/primacy.key`. Its public key goes in `plugins.updater.pubkey` in `src-tauri/tauri.conf.json`. **Back the private key up offline: without it, installed apps can never update again.**

Errors are logged to `error.log` in the app's log folder (Windows: `%LOCALAPPDATA%\com.primacy.stabilitymonitor\logs`, Linux: `~/.local/share/com.primacy.stabilitymonitor/logs`). F12 or Ctrl+Shift+I opens DevTools, also in installed builds.
