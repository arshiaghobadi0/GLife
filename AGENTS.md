# GLife — Project Guide for OpenCode

## Overview

**GLife** is an offline-first, bilingual (**English LTR** & **Persian RTL**) gamified daily habit, quest, XP, Coin, HP/Energy, and personal reward-store application. It runs on the **Web** (React 19 + TypeScript + Vite + Tailwind CSS v4) and wraps cleanly as a native **Desktop & Mobile** app via **Tauri v2 + Rust** (`src-tauri/`).

All player data is stored locally (`localStorage` on web, plus native app-data JSON backup support in Tauri). No external accounts, tracking, or backend API keys are required.

---

## Commands

### Web Frontend
- Install dependencies: `npm install`
- Dev server (port `3000`): `npm run dev`
- Type-check: `npm run lint` (`tsc --noEmit`)
- Unit tests (`node:test` via `tsx`): `npm test`
- Production web build: `npm run build`

### Native Desktop & Mobile (Tauri v2 + Rust)
- Desktop dev: `npm run tauri:dev`
- Desktop release bundle: `npm run tauri:build`
- Rust backend check & tests (run `npm run build` first so `dist/` exists):
  - `cargo check --manifest-path src-tauri/Cargo.toml`
  - `cargo test --manifest-path src-tauri/Cargo.toml`
- Android: `npm run tauri:android:init`, `npm run tauri:android:dev`, `npm run tauri:android:build`
- iOS (macOS only): `npm run tauri:ios:init`, `npm run tauri:ios:dev`, `npm run tauri:ios:build`

---

## Architecture & Directory Map

- `src/App.tsx` — Root application shell, tab navigation (`today`, `quests`, `store`, `stats`, `profile`), modal/toast coordination, theme/language state, backup export/import.
- `src/types/glife.ts` — Core TypeScript domain models (`AppState`, `PlayerProfile`, `Habit`, `Quest`, `RewardItem`, `Badge`, `ActivityLogEntry`, `ThemeMode`, `Language`).
- `src/utils/gameEngine.ts` — Pure game rules & calculations (level/XP progression, Coins, HP/Energy, streaks, daily rollover, badges, 7-day & 14-day stats). Keep all business/game logic pure here.
- `src/utils/gameEngine.test.ts` — Deterministic `node:test` unit tests for `gameEngine.ts`.
- `src/utils/storage.ts` — `localStorage` persistence and state loading/saving.
- `src/utils/tauriBridge.ts` — Safe runtime bridge (`isTauriRuntime()`, `getNativeAppInfo()`, `saveNativeBackup()`) that invokes Rust commands inside Tauri and falls back cleanly on standard browsers.
- `src/data/i18n.ts` — Full English (`en`) and Persian (`fa`) translations, localized weekday names, rank titles, and number/date formatters.
- `src/data/seedData.ts` — Deterministic initial state for first launch and reset.
- `src/components/` — Modular views & UI components:
  - `TodayView.tsx`, `QuestsHabitsView.tsx`, `RewardsView.tsx`, `StatsBadgesView.tsx`, `ProfileSettingsView.tsx`
  - `VitalsStrip.tsx`, `AvatarImg.tsx`, `ItemFormModal.tsx`, `ConfirmModal.tsx`, `FeedbackToast.tsx`
  - `LiquidGlassBackdrop.tsx` — Luminous caustic backdrop, SVG optical filter, and pointer-reactive specular coordinates for the `liquid-glass` theme.
  - `OrientationGuard.tsx` — Mobile portrait-only and tablet landscape-only orientation enforcement.
- `src/index.css` — Tailwind CSS v4 import, semantic CSS custom properties for all 4 themes (`light`, `dark`, `amoled`, `liquid-glass`), Liquid Glass optical rules, and orientation media queries.
- `src-tauri/` — Tauri v2 Rust backend (`Cargo.toml`, `tauri.conf.json`, `capabilities/default.json`, `src/lib.rs`, `src/main.rs`, `icons/`).

---

## Product Invariants (Do Not Break)

1. **Bilingual Parity (EN LTR + FA RTL)**:
   - Every user-facing string must exist in both `en` and `fa` in `src/data/i18n.ts`.
   - Use logical Tailwind spacing/border utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-start`, `border-e`) so RTL layout mirrors cleanly.
2. **7-Day XP Momentum Chart Ordering**:
   - English (`en`): Monday → Sunday (`Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, `Sun`).
   - Persian (`fa`): Saturday → Friday (`شنبه`, `یک‌شنبه`, `دوشنبه`, `سه‌شنبه`, `چهارشنبه`, `پنج‌شنبه`, `جمعه`), flowing RTL.
3. **Leveling & Rank System**:
   - Levels are **unlimited** with `getXpForNextLevel(level) = Math.round(100 + (level - 1) * 60)`.
   - Level-ups grant bonus Coins and refill HP & Energy to 100.
   - There are **7 player rank titles** scaling every 2 levels from Level 1 through Level 13+.
4. **4 Visual Themes**:
   - `light`, `dark`, `amoled`, and `liquid-glass`.
   - All components must use `--gl-*` CSS tokens and `.gl-panel` / `.gl-panel-muted` / `.gl-nav-surface` / `.gl-input` classes—never hardcode light-only or dark-only backgrounds.
5. **Custom Player Portrait Upload**:
   - File-manager image upload in `ProfileSettingsView.tsx` center-crops and compresses locally to a `256×256` JPEG data URL before saving to `localStorage`.
6. **Orientation Enforcement**:
   - Mobile phones: Portrait only (`gl-orientation-mobile-landscape` overlay in landscape).
   - Tablets: Landscape only (`gl-orientation-tablet-portrait` overlay in portrait).
7. **Offline-First & Security**:
   - Never add telemetry, external trackers, or required cloud accounts.
   - Keep `save_backup_to_app_data` filename sanitization in `src-tauri/src/lib.rs` to prevent path traversal.
   - Keep `vite.config.ts` `copy-unbundled-src-assets` plugin intact so `src/assets/` resolves in production builds.

---

## Verification Checklist Before Finishing Any Change

1. Run `npm run lint` (0 TypeScript errors).
2. Run `npm test` (all unit tests pass; add tests for new logic in `src/utils/gameEngine.test.ts`).
3. Run `npm run build` (clean Vite production build).
4. If modifying `src-tauri/`, run `cargo check` and `cargo test` inside `src-tauri/`.
