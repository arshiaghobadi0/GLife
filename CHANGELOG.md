# Changelog

All notable changes to **GLife** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.1] - 2026-12-14

### Added
- Desktop Launch on Startup (`tauri-plugin-autostart`) with an in-app toggle switch in Profile & Themes.
- Floating rounded sidebar with 2×2 smart-list metric tiles, "My Lists" navigation, collapsible category tags, live global search, inline column quick-add, and floating coral `+` action button.
- Unified multi-platform GitHub Release workflow (Linux `.deb`/`.rpm`/`.AppImage`, Windows `.msi`/`-setup.exe`, macOS `arm64`/`x64` `.dmg`, and Android multi-ABI APKs with consolidated `SHA256SUMS.txt`).
- Automated GitHub Dependabot updates (`npm`, `cargo`, `github-actions`) and CodeQL SAST security scanning.

### Changed
- Redesigned Today and Quests & Habits workspaces into a 3-column board with circular check buttons and priority markers across Light, Dark, and AMOLED themes and English/Persian RTL.
- Upgraded CI workflow with dependency caching, concurrency cancellation, least-privilege permissions, and production dependency auditing.
- Rewrote `README.md` and `README.fa.md` with project icon header, badges, and GitHub Flavored Markdown admonitions.

## [1.0.0] - 2026-12-08

### Added
- Offline-first bilingual (**English LTR** & **Persian RTL**) daily habits, personal quests, and reward store application.
- Unlimited XP leveling (`100 + (level - 1) × 60`), 7 evolving player ranks, Coins economy, HP/Energy vitals, and milestone badges.
- 7-day XP momentum chart with locale-aware weekday order (`Mon–Sun` in English, `Sat–Fri` in Persian) and 14-day consistency heatmap.
- 3 visual themes (**Light**, **Dark**, **AMOLED**) and customizable player portraits (4 built-in + local upload with center-crop compression).
- Bundled offline **Pinar** Variable Font (`Pinar-VF.woff2`) for Persian RTL typography.
- Native Desktop & Mobile wrapper using **Tauri v2 + Rust** (`src-tauri/`) with local OS app-data JSON backup support.
- Core game engine unit tests (`node:test`) and Rust backend unit tests (`cargo test`).

[Unreleased]: https://github.com/arshiaghobadi0/GLife/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/arshiaghobadi0/GLife/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/arshiaghobadi0/GLife/releases/tag/v1.0.0
