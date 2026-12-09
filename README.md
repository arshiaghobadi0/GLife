<div align="center">

<img src="src-tauri/icons/128x128.png" alt="GLife Logo" width="88" height="88" />

# GLife

**Turn daily habits and meaningful achievements into an exciting journey of growth.**

[![CI](https://github.com/arshiaghobadi0/GLife/actions/workflows/ci.yml/badge.svg)](https://github.com/arshiaghobadi0/GLife/actions/workflows/ci.yml)
[![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-ffc131?logo=tauri&logoColor=black)](https://v2.tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-Backend-000000?logo=rust&logoColor=white)](https://www.rust-lang.org/)

**English** · [فارسی](README.fa.md)

[Features](#features) · [Quick Start](#quick-start) · [Native Builds](#native-desktop--mobile-builds) · [Scripts](#available-scripts) · [Project Structure](#project-structure)

</div>

---

**GLife** is an offline-first, bilingual (**English LTR** & **Persian RTL**) habit and quest tracker for **Web**, **Desktop**, and **Mobile**. Build recurring daily habits, complete personal quests with subtasks, level up through XP and ranks, balance daily HP and Energy, unlock milestone badges, and redeem real-life rewards with earned Coins.

> [!NOTE]
> GLife is **100% local-first and private**. There are no accounts, no cloud telemetry, and no external trackers. All progress, custom portraits, and JSON backups stay on your device.

## Features

- **Daily Habits & Personal Quests** — Create, edit, filter, and track recurring daily habits and multi-step quests with difficulty tiers, categories, streaks, and setback logging.
- **Unlimited Leveling & 7 Ranks** — Progressive XP curve (`100 + (level - 1) × 60` XP per level) with bonus Coins, full HP/Energy refill on level-up, and 7 evolving titles from Level 1 to 13+.
- **HP, Daily Energy & Rest Loop** — Manage daily capacity with HP/Energy meters, daily rollover reset, and a dedicated Rest action.
- **Custom Reward Store** — Spend earned Coins on self-defined real-life rewards, with optional HP and Energy restoration.
- **Stats, Badges & 7-Day Momentum** — Track weekly XP momentum with locale-aware week ordering (`Mon–Sun` in English, `Sat–Fri` in Persian), 14-day consistency heatmaps, milestone badges, and an activity log.
- **Bilingual & Offline Typography** — Instant switching between English (`LTR`) and Persian (`RTL`), powered by the bundled offline **Pinar** variable font (`Pinar-VF.woff2`).
- **3 Visual Themes & Custom Portraits** — Switch between **Light**, **Dark**, and **AMOLED** themes, and pick from 4 built-in portraits or upload a local photo (auto-cropped and compressed on-device).
- **Orientation-Aware & Cross-Platform** — Enforces portrait ergonomics on phones and landscape on tablets, and runs as a web app or native desktop/mobile app via **Tauri v2 + Rust**.

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) **20+** (Node 22 recommended)
- `npm` (or `bun`)

### Run Locally (Web)

```bash
git clone https://github.com/arshiaghobadi0/GLife.git
cd GLife
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

> [!TIP]
> Run `npm run lint && npm test` to verify TypeScript types and the core game-engine unit tests (`node:test` via `tsx`) in under a second.

## Native Desktop & Mobile Builds

GLife includes a native **Tauri v2 + Rust** wrapper in `src-tauri/` exposing typed Rust commands (`get_app_info` and path-sanitized `save_backup_to_app_data`) for native OS backups and lightweight cross-platform bundles.

> [!IMPORTANT]
> Native builds require the [Rust toolchain](https://rustup.rs/) (`rustup`, `rustc`, `cargo`) and the OS-specific dependencies listed in the [Tauri v2 Prerequisites Guide](https://v2.tauri.app/start/prerequisites/) (WebKitGTK on Linux, Xcode on macOS, Visual Studio C++ Build Tools on Windows, and Android SDK/NDK for Android).

### Desktop (Windows, macOS, Linux)

```bash
# Launch native desktop app with live web dev server
npm run tauri:dev

# Build native release binary and OS installer
npm run tauri:build
```

### Mobile (Android & iOS)

```bash
# Android — initialize once, then develop or build
npm run tauri:android:init
npm run tauri:android:dev
npm run tauri:android:build

# iOS (macOS only) — initialize once, then develop or build
npm run tauri:ios:init
npm run tauri:ios:dev
npm run tauri:ios:build
```

### Automated Multi-Platform Releases

Pushing a version tag (`v*`) or triggering the **Release** workflow manually builds **Linux**, **Windows**, **macOS (Apple Silicon & Intel)**, and **Android (multi-ABI APKs)** under one shared version, generates `SHA256SUMS.txt` checksums, and attaches everything to a single GitHub Release via `.github/workflows/release.yml`.

## Architecture & Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Motion |
| **Typography** | Bundled offline `Pinar` Variable Font (Persian RTL), `Plus Jakarta Sans`, `Bricolage Grotesque`, `JetBrains Mono` |
| **Native Shell & Backend** | Tauri v2, Rust (`src-tauri/`), `tauri-plugin-opener`, `serde` |
| **Storage & Backups** | Browser `localStorage`, JSON export/import, and native OS app-data backups in Tauri |
| **Testing & CI** | `node:test` via `tsx`, `cargo test`, `tsc --noEmit`, GitHub Actions (Web + Rust) |

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server on port `3000` |
| `npm run build` | Build the production web bundle into `dist/` |
| `npm run preview` | Preview the production web build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm test` | Run game-engine unit tests (`src/utils/gameEngine.test.ts`) |
| `npm run tauri:dev` | Run the native Tauri desktop app in development mode |
| `npm run tauri:build` | Build native desktop binaries and platform installers |
| `npm run tauri:android:build` | Build native Android APK/AAB (requires `tauri:android:init`) |
| `npm run tauri:ios:build` | Build native iOS app on macOS (requires `tauri:ios:init`) |

## Project Structure

```text
├── .github/workflows/        # CI (Web + Rust checks) and multi-OS native release builds
├── public/fonts/             # Bundled offline Pinar Variable Font (Pinar-VF.woff2)
├── src/
│   ├── assets/images/        # Built-in player portrait illustrations
│   ├── components/           # Views, modals, vitals strip, and orientation guard
│   ├── data/                 # EN/FA localization dictionaries and initial seed data
│   ├── types/                # TypeScript domain models
│   ├── utils/                # Pure game engine, unit tests, storage, and Tauri bridge
│   ├── App.tsx               # Root application shell and state coordination
│   ├── index.css             # Theme tokens (Light/Dark/AMOLED), fonts, and Tailwind v4
│   └── main.tsx              # React entry point
├── src-tauri/                # Rust Tauri v2 backend for Desktop & Mobile
│   ├── capabilities/         # Tauri v2 security capabilities
│   ├── icons/                # App icons for macOS, Windows, Linux, Android, and iOS
│   ├── src/
│   │   ├── lib.rs            # Rust commands, mobile entry point, and unit tests
│   │   └── main.rs           # Desktop binary entry point
│   ├── Cargo.toml            # Rust crate manifest and library targets
│   └── tauri.conf.json       # Window, bundle, and frontendDist configuration
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
