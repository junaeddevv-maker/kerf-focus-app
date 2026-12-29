# kerf.

> *Make one clean cut a day.*

A calm, offline-first **Daily Focus & Habit Instrument** built mobile-first as an installable Progressive Web App (PWA) for one-handed `390px` phone use—with a pure TypeScript domain core ready for Capacitor Android APK or Expo/React Native packaging.

## What's Inside

- **Deep Focus Dial:** Semantic `<progress>` ring with static radial tick marks, editable intention tag, preset strip (`15 / 25 / 45 / 60m`), custom `5–120m` slider, drift-free wall-clock countdown (`Date.now()` + `rAF`), pause/resume/reset/log-early controls, and today's session history.
- **Daily Habits Checklist:** Grouped by Morning / Anytime / Evening with tap or 1:1 horizontal swipe gestures (swipe right to toggle, swipe left to edit), spring-damped checkmark + 6-tick kerf burst, forgiving streaks, and inline add/edit bottom sheet with undo toast on delete.
- **Weekly Rhythm & Heatmap:** Quiet 3-KPI strip, interactive 12-week consistency heatmap (tap any tile for details), GPU-scaled 7-day focus bar chart, and habit streak board.
- **Local-First & Zero Bloat:** Versioned Zod-validated `localStorage` persistence, JSON export/import backup, safe corrupt-data recovery, System/Light/Dark appearance (`light-dark()` + FOUC-free `<meta name="color-scheme">`), optional zero-KB Web Audio cues, and Service Worker offline caching.

## Architecture

```text
src/
├── core/          # Pure TypeScript domain logic (zero DOM — Expo/RN reusable)
│   ├── schema.ts  # Zod schemas & StoreState v1
│   ├── dates.ts   # Timezone-safe local YYYY-MM-DD utilities
│   ├── streaks.ts # Forgiving streaks, 7-day rate & 12-week heatmap math
│   ├── timer.ts   # Drift-free wall-clock timer state machine
│   └── seed.ts    # Clearable first-run sample data
├── storage/       # Platform StorageAdapter interface + localStorage implementation
├── hooks/         # useStore, useFocusTimer, useSwipe
├── components/    # FocusView, HabitsView, RhythmView, BottomNav, Sheets
└── styles/        # Limestone & Obsidian tokens, base reset, 120Hz motion styles
```

## Development & Verification

```bash
npm install
npm run dev        # Local dev server
npm run typecheck  # Strict TypeScript check
npm test           # Vitest unit test suite
npm run build      # Production PWA bundle (dist/)
```

## Install on Android (PWA)

Open the live GitHub Pages URL in **Chrome on Android** → tap the menu (**⋮**) → **Add to Home screen** / **Install app**. Launches full-screen with offline caching and zero browser chrome.

## Android APK Packaging (Capacitor Ready)

This repo includes `capacitor.config.ts` and a manual `.github/workflows/android-apk.yml` workflow. When you are ready to generate a native `.apk`:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
```

Push the `android/` directory and trigger **Build Android APK** from the GitHub **Actions** tab to download the debug `.apk` directly to your phone.
