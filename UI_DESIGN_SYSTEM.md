# UI Design System & Visual Specification
> **Style:** Crisp Apple Reminders / Clean Kanban Productivity Workspace  
> **Themes:** Light (default), Dark, AMOLED  
> **Languages:** Bilingual LTR (English) & RTL (Persian / Farsi)  
> **Stack:** React + Tailwind CSS v4 + Lucide Icons

Use this specification to restyle any web application in Google AI Studio so it shares the exact visual aesthetic, spacing, color tokens, typography, and component architecture described below—while keeping your target application's own features and domain logic intact.

---

## 1. Visual Philosophy & Core Principles

1. **Airy, Borderless Elevation:**
   - The main workspace sits on a pure, uncluttered canvas (`#ffffff` in Light, `#0f131a` in Dark, `#000000` in AMOLED).
   - The desktop navigation lives inside a **floating, rounded, borderless sidebar card** (`rounded-[26px]`, zero border stroke, separated only by a soft ambient shadow in Light/Dark and subtle surface contrast in AMOLED).
2. **Vibrant Smart-List Anchors + Quiet Content Cards:**
   - Color is concentrated in **4 vivid 2×2 smart-list summary tiles** in the sidebar (Sky Blue, Mint Green, Coral Red, Warm Amber), the **bold Coral-Red page heading**, and the **floating circular Coral-Red `+` action button**.
   - Everything else uses calm neutral surfaces (`#f3f4f8` soft-tinted cards without borders in Light mode) so content stays scannable and distraction-free.
3. **Zero Visual Clutter:**
   - **No outer borders or strokes** on the floating sidebar, 2×2 colored tiles, or board task cards.
   - **No decorative gradients, neon glows, or excessive pill badges.**
   - Use **circular checkboxes (`21px`)**, subtle hairline dividers (`1px`), and **coral exclamation markers (`!`, `!!`, `!!!`)** for priority/difficulty cues.
4. **Native RTL & LTR Support:**
   - Always use CSS logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`, `rtl:rotate-180`) instead of `left`/`right` or `ml`/`mr`.

---

## 2. Color Tokens & Multi-Theme CSS (`src/index.css`)

Copy this exact CSS foundation into your `src/index.css`. Control the active theme by setting `data-theme="light" | "dark" | "amoled"` (and toggling the `.dark` class for dark/amoled) on `<html>`.

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

/* =========================================================================
   Semantic Theme Tokens — Light, Dark, and AMOLED
   ========================================================================= */

:root,
[data-theme="light"] {
  --ui-canvas: #ffffff;
  --ui-surface: #ffffff;
  --ui-surface-muted: #f2f3f7;
  --ui-surface-hover: #eaecf2;

  /* Floating borderless sidebar */
  --ui-sidebar-bg: #ffffff;
  --ui-sidebar-border: #eceef4;
  --ui-sidebar-shadow: 0 10px 32px rgba(15, 23, 42, 0.08), 0 2px 8px rgba(15, 23, 42, 0.04);

  /* Soft-tinted borderless cards & search input */
  --ui-tile-bg: #f3f4f8;
  --ui-tile-hover: #eaecf3;

  --ui-border: #e6e8ef;
  --ui-border-strong: #c9cedb;

  --ui-text: #14171f;
  --ui-text-secondary: #4e5668;
  --ui-text-muted: #7b8498;

  /* Signature Coral Red (Titles, FAB, Active Tags, Primary Submit) */
  --ui-coral: #e8483c;
  --ui-coral-hover: #d33a2e;
  --ui-coral-soft: rgba(232, 72, 60, 0.11);
  --ui-coral-ink: #ffffff;

  /* Positive / Completed Accent (Emerald) */
  --ui-accent: #10b981;
  --ui-accent-hover: #059669;
  --ui-accent-soft: rgba(16, 185, 129, 0.12);
  --ui-accent-ink: #ffffff;

  /* 2x2 Vibrant Sidebar Smart Tiles */
  --ui-smart-blue: #57a4e8;
  --ui-smart-green: #63c785;
  --ui-smart-coral: #e76d66;
  --ui-smart-amber: #f2b35d;

  /* Semantic Status Colors */
  --ui-warning: #c27803;
  --ui-warning-soft: rgba(242, 179, 93, 0.18);
  --ui-danger: #e03e36;
  --ui-danger-soft: rgba(224, 62, 54, 0.11);
  --ui-info: #2584d6;
  --ui-info-soft: rgba(87, 164, 232, 0.15);

  --ui-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  --ui-nav-bg: rgba(255, 255, 255, 0.94);
  color-scheme: light;
}

[data-theme="dark"] {
  --ui-canvas: #0f131a;
  --ui-surface: #161c26;
  --ui-surface-muted: #1d2533;
  --ui-surface-hover: #242e40;

  --ui-sidebar-bg: #151b25;
  --ui-sidebar-border: #253044;
  --ui-sidebar-shadow: 0 12px 34px rgba(0, 0, 0, 0.42), 0 2px 10px rgba(0, 0, 0, 0.25);

  --ui-tile-bg: #1b2331;
  --ui-tile-hover: #232d3f;

  --ui-border: #263144;
  --ui-border-strong: #3a4a66;

  --ui-text: #f3f6fb;
  --ui-text-secondary: #b7c3d6;
  --ui-text-muted: #8494ad;

  --ui-coral: #f26457;
  --ui-coral-hover: #e15245;
  --ui-coral-soft: rgba(242, 100, 87, 0.15);
  --ui-coral-ink: #ffffff;

  --ui-accent: #10b981;
  --ui-accent-hover: #059669;
  --ui-accent-soft: rgba(16, 185, 129, 0.15);
  --ui-accent-ink: #032117;

  --ui-smart-blue: #3b8ad1;
  --ui-smart-green: #3fa86a;
  --ui-smart-coral: #d45952;
  --ui-smart-amber: #d4943e;

  --ui-warning: #f5b64c;
  --ui-warning-soft: rgba(245, 182, 76, 0.15);
  --ui-danger: #f87171;
  --ui-danger-soft: rgba(248, 113, 113, 0.15);
  --ui-info: #60a5fa;
  --ui-info-soft: rgba(96, 165, 250, 0.15);

  --ui-shadow: 0 1px 3px rgba(0, 0, 0, 0.28);
  --ui-nav-bg: rgba(15, 19, 26, 0.92);
  color-scheme: dark;
}

[data-theme="amoled"] {
  --ui-canvas: #000000;
  --ui-surface: #090b0f;
  --ui-surface-muted: #12161e;
  --ui-surface-hover: #191f2a;

  --ui-sidebar-bg: #0d1016;
  --ui-sidebar-border: #1e2532;
  --ui-sidebar-shadow: none;

  --ui-tile-bg: #11151d;
  --ui-tile-hover: #181e29;

  --ui-border: #1e2532;
  --ui-border-strong: #323c4e;

  --ui-text: #f8fafc;
  --ui-text-secondary: #cbd5e1;
  --ui-text-muted: #8b9bb0;

  --ui-coral: #ff6b60;
  --ui-coral-hover: #f2574c;
  --ui-coral-soft: rgba(255, 107, 96, 0.16);
  --ui-coral-ink: #ffffff;

  --ui-accent: #10b981;
  --ui-accent-hover: #34d399;
  --ui-accent-soft: rgba(16, 185, 129, 0.16);
  --ui-accent-ink: #021c14;

  --ui-smart-blue: #3888d4;
  --ui-smart-green: #38a868;
  --ui-smart-coral: #d9554e;
  --ui-smart-amber: #d9953b;

  --ui-warning: #fbbf24;
  --ui-warning-soft: rgba(251, 191, 36, 0.16);
  --ui-danger: #fb7185;
  --ui-danger-soft: rgba(251, 113, 133, 0.16);
  --ui-info: #38bdf8;
  --ui-info-soft: rgba(56, 189, 248, 0.16);

  --ui-shadow: none;
  --ui-nav-bg: rgba(0, 0, 0, 0.94);
  color-scheme: dark;
}

@layer base {
  html {
    background-color: var(--ui-canvas);
    color: var(--ui-text);
    font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }

  html[dir="rtl"] {
    font-family: 'Pinar', 'Vazirmatn', 'Plus Jakarta Sans', sans-serif;
  }

  body {
    margin: 0;
    min-height: 100vh;
    background-color: var(--ui-canvas);
    color: var(--ui-text);
  }

  h1, h2, h3, .font-display {
    font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif;
    text-wrap: balance;
  }

  html[dir="rtl"] h1,
  html[dir="rtl"] h2,
  html[dir="rtl"] h3,
  html[dir="rtl"] .font-display {
    font-family: 'Pinar', 'Vazirmatn', sans-serif;
  }

  .font-data {
    font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
    font-variant-numeric: tabular-nums;
  }

  html[dir="rtl"] .font-data {
    font-family: 'Pinar', 'Vazirmatn', 'JetBrains Mono', sans-serif;
    font-variant-numeric: tabular-nums;
  }

  :focus-visible {
    outline: 2px solid var(--ui-coral);
    outline-offset: 2px;
  }
}

/* Structural Surface Classes */
.ui-sidebar-card {
  background-color: var(--ui-sidebar-bg);
  border: 0;
  box-shadow: var(--ui-sidebar-shadow);
}

.ui-task-card {
  background-color: var(--ui-tile-bg);
  transition: background-color 150ms ease;
}

.ui-task-card:hover {
  background-color: var(--ui-tile-hover);
}

.ui-panel {
  background-color: var(--ui-surface);
  border: 1px solid var(--ui-border);
  box-shadow: var(--ui-shadow);
}

.ui-nav-surface {
  background-color: var(--ui-nav-bg);
  border-color: var(--ui-border);
  backdrop-filter: blur(18px) saturate(150%);
  -webkit-backdrop-filter: blur(18px) saturate(150%);
}

.ui-divider,
.ui-divider > * {
  border-color: var(--ui-border);
}

.ui-input {
  background-color: var(--ui-surface);
  border: 1px solid var(--ui-border);
  color: var(--ui-text);
}

.ui-input::placeholder {
  color: var(--ui-text-muted);
}

.ui-input:focus {
  border-color: var(--ui-coral);
  outline: none;
}

.ui-search-input {
  background-color: var(--ui-tile-bg);
  border: 1px solid transparent;
  color: var(--ui-text);
}

.ui-search-input::placeholder {
  color: var(--ui-text-muted);
}

.ui-search-input:focus {
  border-color: var(--ui-coral);
  background-color: var(--ui-surface);
  outline: none;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 3. Typography (`index.html`)

Load these Google Fonts in `index.html` (add `Vazirmatn` if your project does not bundle a local `Pinar-VF.woff2` file):

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700;800&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Vazirmatn:wght@400;500;600;700;800&display=swap"
  rel="stylesheet"
/>
```

| Role | Font Family | Size & Weight | Notes |
| --- | --- | --- | --- |
| Page Title (`h1`) | `Bricolage Grotesque` / `Pinar` | `30px–34px`, `font-extrabold`, `tracking-tight`, `leading-none` | Colored `--ui-coral`, `uppercase` in English |
| Column / Section Heading (`h2`) | `Bricolage Grotesque` / `Pinar` | `14px`, `font-extrabold`, `tracking-tight` | Paired with a `16px` icon and tabular count |
| Card Title | `Plus Jakarta Sans` / `Pinar` | `14px`, `font-semibold`, `leading-snug` | Strike-through & muted when completed |
| Secondary / Notes | `Plus Jakarta Sans` / `Pinar` | `12px`, `leading-snug`, `--ui-text-muted` | `line-clamp-2` |
| Numbers / Metrics | `JetBrains Mono` / `Pinar` | `font-data` (`tabular-nums`) | Keeps counters aligned across updates |

---

## 4. App Shell & Responsive Layout

```text
Desktop (lg ≥ 1024px)
┌─────────────────────────────────────────────────────────────────────────┐
│ ┌──────────────────────┐  ┌───────────────────────────────────────────┐ │
│ │  Floating Sidebar    │  │ Sticky Top Toolbar (h-16, Search on end)  │ │
│ │  w-[312px] p-3.5     │  ├───────────────────────────────────────────┤ │
│ │  rounded-[26px]      │  │ Main Viewport (max-w-[1160px] mx-auto)    │ │
│ │  NO border stroke    │  │                                           │ │
│ │                      │  │  CORAL-RED PAGE TITLE       [Progress O]  │ │
│ │  • Brand + Actions   │  │  ┌───────┬───────┬───────┬───────┐        │ │
│ │  • 2×2 Color Tiles   │  │  │ KPI 1 │ KPI 2 │ KPI 3 │ KPI 4 │        │ │
│ │  • My Lists Nav      │  │  └───────┴───────┴───────┴───────┘        │ │
│ │  • Collapsible Tags  │  │                                           │ │
│ │  • Compact Footer    │  │  [ Col 1 ]     [ Col 2 ]     [ Col 3 ]    │ │
│ └──────────────────────┘  │                                       (+) │ │
│                           └───────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────┘

Mobile (< 1024px)
- Sidebar hidden; replaced by a translucent bottom tab bar (h-[60px], grid-cols-5)
- Top header shrinks to h-[52px] with brand on start + compact search on end
- Floating coral '+' FAB sits at bottom-[76px] end-5
```

### Root Wrapper
```tsx
<div className="min-h-screen flex flex-col lg:flex-row bg-[var(--ui-canvas)]">
  {/* Sticky Desktop Sidebar */}
  <aside className="hidden lg:block lg:w-[312px] lg:shrink-0 lg:sticky lg:top-0 lg:h-screen p-3.5">
    <div className="h-full rounded-[26px] ui-sidebar-card flex flex-col overflow-hidden">
      ...
    </div>
  </aside>

  {/* Workspace Column */}
  <div className="flex-1 min-w-0 flex flex-col">
    <header className="sticky top-0 z-30 h-[52px] lg:h-16 px-4 sm:px-6 lg:px-8 ui-nav-surface border-b lg:border-b-0 ui-divider flex items-center justify-between gap-3">
      ...
    </header>
    <main className="flex-1 w-full max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 lg:pt-2 pb-28 lg:pb-16">
      ...
    </main>
  </div>
</div>
```

---

## 5. Component Recipes

### A. Sidebar Top Utility Row
- Compact header (`px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2`).
- App name (`font-display text-lg font-extrabold tracking-tight`) + short date (`text-[11px] font-data text-[var(--ui-text-muted)]`).
- Icon-only utility buttons (`w-8 h-8 rounded-full hover:bg-[var(--ui-tile-bg)]`): Quick Add, Theme Cycle (Light/Dark/AMOLED), Language Switch (`EN`/`FA`).

### B. 2×2 Vibrant Smart-List Metric Tiles
- Grid: `grid grid-cols-2 gap-2.5`
- Each tile:
  - `rounded-[16px] p-3 text-white text-start flex flex-col justify-between min-h-[78px] transition-all cursor-pointer`
  - **No border, no outer ring.** Active tile uses `shadow-md`, inactive uses `opacity-90 hover:opacity-100`.
  - Background uses the 4 semantic tile tokens: `--ui-smart-blue`, `--ui-smart-green`, `--ui-smart-coral`, `--ui-smart-amber`.
  - Top row: Translucent icon square (`w-7 h-7 rounded-lg bg-white/22 flex items-center justify-center`) on start + large tabular number (`text-xl font-bold font-data leading-none`) on end.
  - Bottom row: Label (`mt-2 text-xs font-semibold text-white/95 truncate`).

### C. "My Lists" Navigation Section
- Section label: `px-2 pb-1 text-xs font-semibold text-[var(--ui-text-muted)]`
- Each row (`min-h-[40px] px-2 py-1.5 rounded-xl flex items-center gap-2.5 text-[13.5px]`):
  - Active: `bg-[var(--ui-tile-bg)] font-bold text-[var(--ui-text)]`
  - Inactive: `font-medium text-[var(--ui-text-secondary)] hover:bg-[var(--ui-tile-bg)] hover:text-[var(--ui-text)]`
  - Leading colored circular dot (`w-6 h-6 rounded-full flex items-center justify-center text-white`) with a `14px` Lucide icon inside.
  - Label (`flex-1 text-start truncate`), right-aligned tabular count (`text-xs font-data text-[var(--ui-text-muted)]`), and subtle chevron (`w-3.5 h-3.5 rtl:rotate-180`).

### D. Collapsible Interactive `#Tags` Section
- Separated by `pt-2 border-t ui-divider`.
- Header toggle button with animated `ChevronDown` (`tagsExpanded ? 'rotate-0' : '-rotate-90 rtl:rotate-90'`).
- Wrap container (`mt-1.5 px-1 flex flex-wrap gap-1.5`) with compact rectangular-rounded chips (`min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium`):
  - Active: `bg-[var(--ui-coral)] text-white`
  - Inactive: `bg-[var(--ui-tile-bg)] text-[var(--ui-text-secondary)] hover:bg-[var(--ui-tile-hover)]`

### E. Rounded Live Search Bar (Top Toolbar)
- Width: `relative w-36 sm:w-56 lg:w-64`
- Input: `w-full h-9 ps-9 pe-7 rounded-xl text-xs sm:text-sm ui-search-input`
- Leading `Search` icon (`w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3`) and clear `X` button on end when non-empty.

### F. Hairline-Divided Metric Strip (4 KPI Tiles)
- Outer container: `rounded-2xl bg-[var(--ui-border)]/70 overflow-hidden`
- Inner grid: `grid grid-cols-2 xl:grid-cols-4 gap-px`
- Each cell: `bg-[var(--ui-tile-bg)] px-4 py-3.5 flex flex-col justify-between gap-2`
- Thin progress bar at bottom of each cell (`h-1.5 rounded-full bg-[var(--ui-border)]/70 overflow-hidden`) animated via `scaleX(...)` with `origin-left rtl:origin-right`.

### G. 3-Column Board & Soft Borderless Item Cards
- Board grid: `grid grid-cols-1 md:grid-cols-3 gap-5 items-start`
- Column header: Bold title (`text-sm font-extrabold tracking-tight`) + colored `16px` icon + tabular count on start, ghost `+` circular button (`w-7 h-7 rounded-full`) on end.
- Item card (`ui-task-card rounded-2xl px-3.5 py-3 flex items-start gap-2.5`):
  - **No border stroke, no heavy shadow.** Relies on `--ui-tile-bg` fill with smooth `--ui-tile-hover` transition.
  - Circular checkbox button (`w-8 h-8` hit target enclosing a `w-[21px] h-[21px] rounded-full border-2` circle; unchecked uses `--ui-border-strong`, checked fills `--ui-accent` with white checkmark).
  - Priority indicator right before title (`text-[var(--ui-coral)] font-extrabold me-1.5`): `!`, `!!`, or `!!!`.
  - Compact metadata row below description (`mt-1.5 text-[11px] font-data text-[var(--ui-text-muted)]`) separated by middle dots (`·`).
- Inline Quick-Add Row at the bottom of each column:
  - `rounded-2xl bg-[var(--ui-tile-bg)]/65 focus-within:bg-[var(--ui-tile-bg)] px-3.5 py-2.5 flex items-center gap-2.5`
  - Ghost `21px` empty circle + transparent input + coral-red `Add` submit text when non-empty.

### H. Signature Floating Action Button (FAB)
- Fixed at bottom-end:
  ```tsx
  <button
    type="button"
    className="fixed bottom-[76px] lg:bottom-7 end-5 lg:end-8 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer"
    style={{ backgroundColor: 'var(--ui-coral)', color: 'var(--ui-coral-ink)' }}
  >
    <Plus className="w-6 h-6" strokeWidth={2.5} />
  </button>
  ```

### I. Modals & Floating Toast
- **Modal backdrop:** `fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/55 backdrop-blur-xs`
- **Modal dialog:** `ui-panel rounded-t-3xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6`
  - Inputs: `min-h-[44px] px-3.5 py-2.5 rounded-xl text-sm ui-input`
  - Primary submit button: `min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold text-white bg-[var(--ui-coral)]`
- **Floating Toast:** `fixed bottom-[132px] lg:bottom-7 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100vw-2rem)] ui-sidebar-card border rounded-2xl px-4 py-3.5`

---

## 6. Strict Design Rules (Do's & Don'ts)

- **DO** keep the floating sidebar completely borderless (`border: 0`), relying only on soft ambient shadow in Light/Dark and subtle surface lift in AMOLED.
- **DO** keep all 4 smart-list tiles borderless (no `ring-2` or outer strokes).
- **DO** support all 3 themes (`light`, `dark`, `amoled`) cleanly via CSS variables—never hardcode `bg-white` or `text-gray-900` on cards/surfaces.
- **DO** ensure interactive touch targets are at least `40px–44px` on mobile and include visible `:focus-visible` outlines.
- **DON'T** add borders around task/item cards inside board columns—keep them soft-tinted (`--ui-tile-bg`) on the clean canvas.
- **DON'T** use heavy gradients, glassmorphic rainbow backgrounds, or cluttered pill badges on every card.

---

## 7. Quick Prompt for Your Other Google AI Studio App

Attach this `UI_DESIGN_SYSTEM.md` file in your other Google AI Studio project and send:

> **Persian:**
> «کل UI و ظاهر برنامه رو دقیقاً طبق فایل `UI_DESIGN_SYSTEM.md` پیوست‌شده بازطراحی کن (سایدبار شناور بدون استروک با ۴ کارت رنگی ۲×۲، تیترهای قرمز مرجانی، کارت‌های نرم بدون حاشیه، پشتیبانی کامل از ۳ تم Light / Dark / AMOLED و حالت RTL/LTR) بدون اینکه امکانات و منطق اصلی برنامه تغییر کنه.»
>
> **English:**
> "Redesign the entire UI and visual appearance of this app to strictly follow the attached `UI_DESIGN_SYSTEM.md` (borderless floating sidebar with 2×2 vibrant smart tiles, coral-red headings, borderless soft-tinted cards, circular checkboxes, floating coral `+` FAB, full Light/Dark/AMOLED themes, and RTL/LTR support) while preserving all existing features and business logic."
