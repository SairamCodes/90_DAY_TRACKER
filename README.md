# DSA 90-Day Pattern Tracker

A frontend-only, mobile-first, installable PWA for following a 90-day DSA Pattern Plan, logging daily deliberate practice, and tracking weekly hint-rate trends. All progress is stored locally in the browser (`localStorage` under key `dsa90_v1`).

## Features
- **Today View (`/`)**: Auto-detects the current plan day from your local date (with Before-Start countdown and After-End summary), large tap-friendly status cards, per-problem stopwatch with 25-min Hint and 40-min Solution stuck-rule warnings, Warm-up guess mode, 5-step daily routine checklist, Cheat Sheet drawer, Weekly Check card every 7th day, Dynamic Redo Queue, and confetti on day completion.
- **Full Plan (`/plan`)**: All 90 days grouped by pattern phase with status/pattern/review filters and problem search.
- **Tracker Table (`/tracker`)**: Inline-editable Daily Progress Tracker replicating the PDF layout with weekly subtotal rows and hint-trend arrows.
- **Dashboard (`/dashboard`)**: Overall progress ring, pace indicator & projected finish date, 90-day activity heatmap, daily solved/minutes chart, Weekly Needed-Hint trend chart, pattern mastery bars & radar chart, Trigger Notebook with Flashcard mode, and 12 unlockable milestones.
- **Settings (`/settings`)**: JSON export/import with schema validation, typed `IMPORT` confirmation, automatic 24-hour pre-import backup snapshot, start-date override, theme & density toggles, and Developer Options to simulate any date.

## Running Locally
```bash
npm install
npm run dev
```

## Running Tests & Production Build
```bash
npm test
npm run build
```
The production build outputs static files to `dist/`.

## Deploying as Static Files
- **Vercel / Netlify**: Connect the repo or drag-and-drop `dist/`. Build command: `npm run build`, output directory: `dist`.
- **GitHub Pages**: `vite.config.ts` uses `base: './'`, so `dist/` works out of the box on any subpath. Deploy `dist/` to `gh-pages`.

## Backing Up Your Data
Your progress lives only in `localStorage` (`dsa90_v1`) on your current browser/device.
- Go to **Settings → Export JSON Backup** to download `dsa90-backup-YYYY-MM-DD.json`.
- Use **Import JSON Backup** on any device to restore your progress (automatically saves a 24-hour pre-import snapshot under `dsa90_v1_backup`).
- To start fresh, clear site data for this origin from your browser settings manually.

## Editing the Plan or Pattern Cheat Sheets
- **Problems & Days**: Edit `src/data/plan.ts` (`RAW_PLAN`).
- **Pattern Colors, Triggers & Hardest Boss Problems**: Edit `src/data/patterns.ts` (`PATTERNS`).
- **Motivational Quotes**: Edit `src/data/quotes.ts` (`MOTIVATIONAL_QUOTES`).
