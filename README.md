# GLife

**Turn daily habits and meaningful achievements into an exciting journey of growth.**

> **فارسی:** عادت‌های روزانه و دستاوردهای واقعی‌ات را به یک مسیر جذاب برای پیشرفت تبدیل کن.

GLife is an offline-first, bilingual (**English LTR** & **Persian RTL**) personal growth and habit-tracking web application. Build daily habits, complete personal quests, earn XP and Coins, manage your HP and daily Energy, unlock badges, and redeem real-life rewards—all stored privately on your device with no account required.

---

## Features

- **Daily Habits & Personal Quests** — Create, edit, organize, and track recurring daily habits and custom quests with subtasks, difficulty tiers, categories, and streaks.
- **Unlimited Leveling & 7 Player Ranks** — Progressive XP curve (`100 + (level - 1) × 60` XP per level) with bonus Coins and full HP/Energy restoration on every level-up, plus 7 evolving rank titles from Level 1 to Level 13+.
- **HP & Daily Energy System** — Stay mindful of daily effort with HP and Energy bars, plus daily reset and rest actions.
- **Custom Reward Store** — Earn Coins from real effort and spend them on real-life rewards you define yourself.
- **Stats, Badges & 7-Day XP Momentum** — Visualize weekly XP momentum with locale-aware weekday order (`Mon–Sun` in English, `شنبه–جمعه` in Persian), unlock milestone badges, and review your activity log.
- **Customizable Player Portrait** — Choose from 4 built-in portraits or upload a custom photo directly from your device file manager (automatically center-cropped and compressed locally).
- **4 Visual Themes** — Switch seamlessly between **Light**, **Dark**, **AMOLED**, and **Liquid Glass**.
- **Bilingual Interface** — Full **English (LTR)** and **Persian (RTL)** support with `Vazirmatn` typography.
- **Orientation-Aware Layout** — Enforces portrait mode on phones and landscape mode on tablets for consistent ergonomics.
- **100% Offline & Local-First** — Zero external tracking, zero accounts, and full JSON backup export/import stored locally in `localStorage`.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **Lucide React** & **Motion**
- **Node built-in test runner (`node:test`)** via `tsx`

---

## Getting Started

### Prerequisites

- **Node.js 20+** (Node 22 recommended)
- **npm** (or **bun**)

### Installation & Local Development

```bash
git clone https://github.com/<your-username>/glife.git
cd glife
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server on port `3000` |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run TypeScript type-checking (`tsc --noEmit`) |
| `npm test` | Run unit tests for the core game engine |
| `npm run clean` | Remove build artifacts |

---

## Project Structure

```text
├── .github/                  # GitHub Actions CI & issue/PR templates
├── src/
│   ├── assets/images/        # Built-in player portrait illustrations
│   ├── components/           # Modular views, modals, vitals, and orientation guard
│   ├── data/                 # Localization (EN/FA) and default seed data
│   ├── types/                # TypeScript domain models
│   ├── utils/                # Pure game engine, unit tests, and localStorage helpers
│   ├── App.tsx               # Root application shell and state coordination
│   ├── index.css             # Theme tokens, Tailwind v4 setup, and layout rules
│   └── main.tsx              # React entry point
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

<div dir="rtl">

## معرفی فارسی (GLife)

با **GLife**، رشد فردی و عادت‌های روزانه‌ات را به یک تجربه بازی‌وار و جذاب تبدیل کن.

### امکانات کلیدی
- **ثبت و پیگیری عادت‌های روزانه و مأموریت‌های شخصی** (با زیرمأموریت، سطح دشواری و تداوم روزانه)
- **سیستم لول بی‌نهایت و ۷ عنوان بازیکن** به همراه دریافت XP، سکه و بازیابی کامل انرژی و HP در هر ارتقای سطح
- **فروشگاه جوایز قابل شخصی‌سازی** برای تبدیل سکه‌ها به پاداش‌های واقعی
- **آمار، نشان‌ها و نمودار ۷ روزه XP** (از شنبه تا جمعه در فارسی و از دوشنبه تا یک‌شنبه در انگلیسی)
- **شخصی‌سازی پروفایل** با آواتارهای آماده یا آپلود تصویر دلخواه از فایل‌منیجر دستگاه
- **چهار تم گرافیکی**: روشن (Light)، تاریک (Dark)، AMOLED و Liquid Glass
- **ذخیره‌سازی کاملاً آفلاین و محلی** روی دستگاه به همراه خروجی و ورودی فایل پشتیبان (JSON)

### اجرای محلی
```bash
npm install
npm run dev
```

</div>

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Security & Privacy

GLife stores all player progress and uploaded portraits locally in your browser. See [SECURITY.md](SECURITY.md) for reporting security issues.

## License

This project is licensed under the [MIT License](LICENSE).
