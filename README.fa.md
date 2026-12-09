<div align="center">

<img src="src-tauri/icons/128x128.png" alt="لوگوی GLife" width="88" height="88" />

# GLife

**عادت‌های روزانه و دستاوردهای واقعی‌ات را به یک مسیر جذاب برای پیشرفت تبدیل کن.**

[![CI](https://github.com/arshiaghobadi0/GLife/actions/workflows/ci.yml/badge.svg)](https://github.com/arshiaghobadi0/GLife/actions/workflows/ci.yml)
[![React 19](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tauri v2](https://img.shields.io/badge/Tauri-v2-ffc131?logo=tauri&logoColor=black)](https://v2.tauri.app/)
[![Rust](https://img.shields.io/badge/Rust-Backend-000000?logo=rust&logoColor=white)](https://www.rust-lang.org/)

[English](README.md) · **فارسی**

[امکانات](#امکانات) · [شروع سریع](#شروع-سریع) · [خروجی بومی](#خروجی-بومی-دسکتاپ-و-موبایل) · [دستورها](#دستورهای-موجود) · [ساختار پروژه](#ساختار-پروژه)

</div>

---

<div dir="rtl">

**GLife** یک اپلیکیشن کاملاً آفلاین و دوزبانه (**فارسی RTL** و **انگلیسی LTR**) برای پیگیری عادت‌ها و مأموریت‌های شخصی روی **وب**، **دسکتاپ** و **موبایل** است. عادت‌های روزانه بساز، مأموریت‌های مرحله‌ای را تکمیل کن، با کسب XP به سطوح و رتبه‌های بالاتر برس، سلامت (HP) و انرژی روزانه‌ات را متعادل نگه دار، نشان‌های دستاورد را باز کن و سکه‌هایت را به پاداش‌های واقعی تبدیل کن.

</div>

> [!NOTE]
> <div dir="rtl">GLife به‌صورت <strong>۱۰۰٪ آفلاین و محلی (Local-First)</strong> کار می‌کند؛ بدون نیاز به ثبت‌نام، بدون ردیابی ابری و بدون ارسال اطلاعات به بیرون. تمام پیشرفت، تصاویر پروفایل و فایل‌های پشتیبان JSON روی دستگاه خودت باقی می‌مانند.</div>

<div dir="rtl">

## امکانات

- **عادت‌های روزانه و مأموریت‌های شخصی** — ساخت، ویرایش، فیلتر و پیگیری عادت‌های تکرارشونده و مأموریت‌های چندمرحله‌ای همراه با سطح دشواری، دسته‌بندی، زنجیره تداوم (Streak) و ثبت روزهای ازدست‌رفته.
- **سیستم لول بی‌نهایت و ۷ رتبه** — منحنی رشد تدریجی XP (`100 + (level - 1) × 60` در هر سطح) همراه با سکه جایزه، بازیابی کامل HP و انرژی در هر ارتقای سطح و ۷ عنوان از سطح ۱ تا ۱۳ به بالا.
- **مدیریت HP، انرژی روزانه و استراحت** — پایش توان روزانه با نوارهای سلامت و انرژی، بازنشانی خودکار روز جدید و قابلیت استراحت.
- **فروشگاه جوایز شخصی‌سازی‌شده** — تبدیل سکه‌های حاصل از تلاش واقعی به پاداش‌هایی که خودت تعریف می‌کنی (با امکان بازیابی HP و انرژی).
- **آمار، نشان‌ها و نمودار ۷ روزه** — نمایش روند هفتگی XP با ترتیب روزهای بومی‌سازی‌شده (شنبه تا جمعه در فارسی و دوشنبه تا یک‌شنبه در انگلیسی)، جدول تداوم ۱۴ روزه، نشان‌های دستاورد و گزارش فعالیت‌ها.
- **دوزبانه با تایپوگرافی آفلاین** — جابه‌جایی آنی بین فارسی (`RTL`) و انگلیسی (`LTR`) با فونت متغیر و آفلاین **پینار (Pinar)** (`Pinar-VF.woff2`).
- **۳ تم گرافیکی و پروفایل دلخواه** — پشتیبانی از تم‌های **روشن (Light)**، **تاریک (Dark)** و **AMOLED**، همراه با ۴ پرتره آماده یا آپلود تصویر دلخواه (با برش مربعی و فشرده‌سازی خودکار روی دستگاه).
- **سازگار با جهت صفحه و چندپلتفرمی** — چیدمان عمودی در موبایل و افقی در تبلت، آماده اجرا در مرورگر و همچنین به‌صورت اپلیکیشن بومی دسکتاپ و موبایل با **Tauri v2 و Rust**.

## شروع سریع

### پیش‌نیازها

- [Node.js](https://nodejs.org/) **نسخه ۲۰ یا بالاتر** (نسخه ۲۲ پیشنهاد می‌شود)
- `npm` (یا `bun`)

### اجرای محلی (وب)

</div>

```bash
git clone https://github.com/arshiaghobadi0/GLife.git
cd GLife
npm install
npm run dev
```

<div dir="rtl">

سپس آدرس [http://localhost:3000](http://localhost:3000) را در مرورگر باز کن.

</div>

> [!TIP]
> <div dir="rtl">با اجرای <code>npm run lint && npm test</code> می‌توانی صحت تایپ‌های TypeScript و تست‌های واحد موتور بازی (<code>node:test</code> با <code>tsx</code>) را در کمتر از یک ثانیه بررسی کنی.</div>

<div dir="rtl">

## خروجی بومی دسکتاپ و موبایل

GLife دارای لایه بومی **Tauri v2 و Rust** در پوشه `src-tauri/` است و دستورهای امن Rust (مانند `get_app_info` و `save_backup_to_app_data` با محافظت در برابر Path Traversal) را برای ذخیره پشتیبان در مسیر داده‌های سیستم‌عامل و ساخت خروجی سبک بومی فراهم می‌کند.

</div>

> [!IMPORTANT]
> <div dir="rtl">برای ساخت خروجی بومی، نصب <a href="https://rustup.rs/">زنجیره ابزار Rust</a> (<code>rustup</code>، <code>rustc</code>، <code>cargo</code>) و پیش‌نیازهای سیستم‌عامل مطابق <a href="https://v2.tauri.app/start/prerequisites/">راهنمای رسمی Tauri v2</a> (WebKitGTK در لینوکس، Xcode در مک، Visual Studio C++ Build Tools در ویندوز و Android SDK/NDK برای اندروید) ضروری است.</div>

<div dir="rtl">

### دسکتاپ (ویندوز، مک، لینوکس)

</div>

```bash
# اجرای اپلیکیشن بومی دسکتاپ همراه با سرور توسعه
npm run tauri:dev

# ساخت نسخه نهایی و فایل نصبی سیستم‌عامل
npm run tauri:build
```

<div dir="rtl">

### موبایل (اندروید و iOS)

</div>

```bash
# اندروید — راه‌اندازی اولیه (فقط بار اول)، سپس اجرا یا بیلد
npm run tauri:android:init
npm run tauri:android:dev
npm run tauri:android:build

# iOS (فقط در مک) — راه‌اندازی اولیه (فقط بار اول)، سپس اجرا یا بیلد
npm run tauri:ios:init
npm run tauri:ios:dev
npm run tauri:ios:build
```

<div dir="rtl">

### انتشار خودکار چندپلتفرمی

با ارسال تگ نسخه (`v*`) یا اجرای دستی ورک‌فلوی **Release**، نسخه‌های **لینوکس**، **ویندوز**، **مک (Apple Silicon و Intel)** و **اندروید (APKهای چندمعماری)** با یک نسخه یکپارچه ساخته می‌شوند، فایل‌های کنترلی `SHA256SUMS.txt` تولید می‌گردند و همگی در یک GitHub Release واحد از طریق `.github/workflows/release.yml` منتشر می‌شوند.

## معماری و فناوری‌ها

| لایه | فناوری‌ها |
| --- | --- |
| **رابط کاربری (Frontend)** | React 19، TypeScript، Vite، Tailwind CSS v4، Lucide React، Motion |
| **تایپوگرافی** | فونت متغیر آفلاین `Pinar` (فارسی RTL)، `Plus Jakarta Sans`، `Bricolage Grotesque`، `JetBrains Mono` |
| **پوسته بومی و بک‌اند** | Tauri v2، Rust (`src-tauri/`)، `tauri-plugin-opener`، `serde` |
| **ذخیره‌سازی و پشتیبان** | `localStorage` مرورگر، خروجی/ورودی JSON و ذخیره بومی پشتیبان در نسخه Tauri |
| **تست و CI** | `node:test` با `tsx`، `cargo test`، `tsc --noEmit`، GitHub Actions (وب + Rust) |

## دستورهای موجود

| دستور | توضیح |
| --- | --- |
| `npm run dev` | اجرای سرور توسعه محلی Vite روی پورت `3000` |
| `npm run build` | ساخت نسخه نهایی وب در پوشه `dist/` |
| `npm run preview` | پیش‌نمایش محلی نسخه نهایی وب |
| `npm run lint` | بررسی خطاهای تایپ TypeScript (`tsc --noEmit`) |
| `npm test` | اجرای تست‌های واحد موتور بازی (`src/utils/gameEngine.test.ts`) |
| `npm run tauri:dev` | اجرای نسخه بومی دسکتاپ Tauri در حالت توسعه |
| `npm run tauri:build` | ساخت فایل‌های اجرایی و نصبی بومی دسکتاپ |
| `npm run tauri:android:build` | ساخت خروجی بومی اندروید (پس از `tauri:android:init`) |
| `npm run tauri:ios:build` | ساخت خروجی بومی iOS روی مک (پس از `tauri:ios:init`) |

## ساختار پروژه

</div>

```text
├── .github/workflows/        # ورک‌فلوهای CI (وب + Rust) و بیلد خودکار نسخه‌های دسکتاپ
├── public/fonts/             # فونت متغیر و آفلاین پینار (Pinar-VF.woff2)
├── src/
│   ├── assets/images/        # تصاویر پرتره آماده بازیکن
│   ├── components/           # صفحات، مودال‌ها، نوار وضعیت و محافظ جهت صفحه
│   ├── data/                 # ترجمه‌های فارسی/انگلیسی و داده‌های اولیه
│   ├── types/                # تایپ‌های دامنه TypeScript
│   ├── utils/                # موتور بازی، تست‌های واحد، ذخیره‌سازی و پل ارتباطی Tauri
│   ├── App.tsx               # پوسته اصلی برنامه و مدیریت وضعیت
│   ├── index.css             # متغیرهای تم (روشن/تاریک/AMOLED)، فونت‌ها و Tailwind v4
│   └── main.tsx              # نقطه ورود React
├── src-tauri/                # بک‌اند بومی Rust / Tauri v2 برای دسکتاپ و موبایل
│   ├── capabilities/         # مجوزهای امنیتی Tauri v2
│   ├── icons/                # آیکون‌های آماده برای مک، ویندوز، لینوکس، اندروید و iOS
│   ├── src/
│   │   ├── lib.rs            # دستورهای Rust، نقطه ورود موبایل و تست‌های واحد Rust
│   │   └── main.rs           # نقطه ورود نسخه دسکتاپ
│   ├── Cargo.toml            # وابستگی‌های Rust و تنظیمات کتابخانه
│   └── tauri.conf.json       # پیکربندی پنجره، بسته‌بندی و frontendDist
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
