# Changelog

All notable changes to **GLife** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Automated GitHub Dependabot updates for `npm`, `cargo` (`src-tauri`), and `github-actions`.
- CodeQL SAST security scanning workflow for TypeScript/JavaScript and Rust.
- Automated multi-OS GitHub Release publishing with version parity checks and categorized release notes.

### Changed
- Upgraded CI workflow with dependency caching (`npm` and `Swatinem/rust-cache`), concurrency cancellation, least-privilege permissions, and production dependency auditing.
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

[Unreleased]: https://github.com/arshiaghobadi0/GLife/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/arshiaghobadi0/GLife/releases/tag/v1.0.0
