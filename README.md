# GLife

**English** | [فارسی](README.fa.md)

**Turn daily habits and meaningful achievements into an exciting journey of growth.**

GLife is an offline-first, bilingual (**English LTR** & **Persian RTL**) personal growth and habit-tracking application for **Web**, **Desktop**, and **Mobile** (via **Tauri v2 + Rust**). Build daily habits, complete personal quests, earn XP and Coins, manage your HP and daily Energy, unlock badges, and redeem real-life rewards—all stored privately on your device with no account required.

---

## Features

- **Daily Habits & Personal Quests** — Create, edit, organize, and track recurring daily habits and custom quests with subtasks, difficulty tiers, categories, and streaks.
- **Unlimited Leveling & 7 Player Ranks** — Progressive XP curve (`100 + (level - 1) × 60` XP per level) with bonus Coins and full HP/Energy restoration on every level-up, plus 7 evolving rank titles from Level 1 to Level 13+.
- **HP & Daily Energy System** — Stay mindful of daily effort with HP and Energy bars, plus daily reset and rest actions.
- **Custom Reward Store** — Earn Coins from real effort and spend them on real-life rewards you define yourself.
- **Stats, Badges & 7-Day XP Momentum** — Visualize weekly XP momentum with locale-aware weekday order (`Mon–Sun` in English, `Sat–Fri` in Persian), unlock milestone badges, and review your activity log.
- **Customizable Player Portrait** — Choose from 4 built-in portraits or upload a custom photo directly from your device file manager (automatically center-cropped and compressed locally).
- **3 Visual Themes** — Switch seamlessly between **Light**, **Dark**, and **AMOLED**.
- **Bilingual Interface** — Full **English (LTR)** and **Persian (RTL)** support with bundled offline `Pinar` Variable Font typography.
- **Orientation-Aware Layout** — Enforces portrait mode on phones and landscape mode on tablets for consistent ergonomics.
- **100% Offline & Local-First** — Zero external tracking, zero accounts, and full JSON backup export/import stored locally (plus native OS app-data backup support in Tauri).
- **Native Desktop & Mobile Ready (Tauri v2 + Rust)** — Ship lightweight native apps for Windows, macOS, Linux, Android, and iOS using the included Rust backend in `src-tauri/`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Motion
- **Native Shell & Backend:** Tauri v2, Rust (`src-tauri/`)
- **Testing:** Node built-in test runner (`node:test` via `tsx`) + Rust unit tests (`cargo test`)

---

## Getting Started (Web)

### Prerequisites

- **Node.js 20+** (Node 22 recommended)
- **npm** (or **bun**)

### Installation & Local Development

```bash
git clone https://github.com/arshiaghobadi0/GLife.git
cd GLife
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Native Desktop & Mobile Builds (Tauri v2 + Rust)

### Additional Prerequisites

- **Rust toolchain** (`rustup`, `rustc`, `cargo` — [rustup.rs](https://rustup.rs))
- Platform build prerequisites from the [Tauri v2 Prerequisites Guide](https://v2.tauri.app/start/prerequisites/) (Xcode on macOS, Visual Studio C++ Build Tools on Windows, WebKitGTK on Linux, Android SDK/NDK for Android)

### Desktop (Windows / macOS / Linux)

```bash
# Run desktop app in development mode
npm run tauri:dev

# Build native release installer/bundle
npm run tauri:build
```

### Mobile (Android & iOS)

```bash
# Initialize Android project once, then run or build
npm run tauri:android:init
npm run tauri:android:dev
npm run tauri:android:build

# Initialize iOS project once (macOS only), then run or build
npm run tauri:ios:init
npm run tauri:ios:dev
npm run tauri:ios:build
```

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server on port `3000` |
| `npm run build` | Build the production web bundle into `dist/` |
| `npm run preview` | Preview the production web build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm test` | Run unit tests for the core game engine |
| `npm run tauri:dev` | Launch the native Tauri desktop app in dev mode |
| `npm run tauri:build` | Build native desktop binaries and installers |
| `npm run tauri:android:build` | Build native Android APK/AAB (after `tauri:android:init`) |
| `npm run tauri:ios:build` | Build native iOS app on macOS (after `tauri:ios:init`) |

---

## Project Structure

```text
├── .github/                  # GitHub Actions CI (Web + Rust/Tauri) & templates
├── src/                      # React + TypeScript frontend
│   ├── assets/images/        # Built-in player portrait illustrations
│   ├── components/           # Modular views, modals, vitals, and orientation guard
│   ├── data/                 # Localization (EN/FA) and default seed data
│   ├── types/                # TypeScript domain models
│   ├── utils/                # Game engine, tests, storage, and Tauri runtime bridge
│   ├── App.tsx               # Root application shell and state coordination
│   ├── index.css             # Theme tokens, Tailwind v4 setup, and layout rules
│   └── main.tsx              # React entry point
├── src-tauri/                # Rust Tauri v2 native backend (Desktop & Mobile)
│   ├── capabilities/         # Tauri v2 security permissions
│   ├── icons/                # Generated icons for macOS, Windows, Linux, iOS, Android
│   ├── src/
│   │   ├── lib.rs            # Rust commands, mobile entry point, and Rust unit tests
│   │   └── main.rs           # Desktop binary entry point
│   ├── build.rs              # Tauri build script
│   ├── Cargo.toml            # Rust dependencies & library targets
│   └── tauri.conf.json       # Tauri app, window, and bundler configuration
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Security & Privacy

GLife stores all player progress and uploaded portraits locally on your device. See [SECURITY.md](SECURITY.md) for reporting security issues.

## License

This project is licensed under the [MIT License](LICENSE).
