# 🌸 Juniper

A personal wellness companion — weight tracking, workouts, recipes, water logging, and a little muntjac deer who cheers you on.

Runs entirely in the browser as a PWA (no account needed). Optionally connects to a backend server for cross-device sync.

---

## Project structure

```
juniper/
├── index.html               ← App shell (HTML only, no inline JS/CSS)
├── manifest.json            ← PWA manifest
├── sw.js                    ← Service worker (offline support)
│
├── css/
│   └── styles.css           ← All styles
│
├── js/
│   ├── data.js              ← Static constants (ACTIVITY_META, RECIPES, LEVELS, etc.)
│   ├── api.js               ⭐ Server communication layer — Kamil builds this
│   ├── utils.js             ← Shared helpers (todayKey, wellnessDay, showToast, confetti)
│   ├── water.js             ← Water tracking
│   ├── workout.js           ← Schedule, plan builder, strength routine, custom links
│   ├── recipes.js           ← Recipe cards, meal planner, shopping list, custom recipes
│   ├── progress.js          ← Check-in log, trend chart, goal forecast, BMR calc
│   ├── stats.js             ← Points, streaks, badges, levels
│   ├── polaroids.js         ← Photo management (IndexedDB)
│   ├── mascot.js            ← Juniper mood logic + rendering
│   └── app.js               ← State, init, navigation, onboarding, settings, backup/restore
│
├── assets/
│   ├── mascot/              ← 7 SVGs (happy, neutral, excited, proud, sleepy, hungry, thirsty)
│   └── icons/               ← icon-192.png, icon-512.png, icon-1024.png (add these!)
│
└── server/                  ← Kamil builds this
    ├── server.js
    ├── package.json
    └── docker-compose.yml
```

---

## Getting started (frontend only)

No build step needed. Just open `index.html` in a browser — or serve it locally:

```bash
npx serve .
# or
python3 -m http.server 8080
```

All data is stored in `localStorage` and `IndexedDB` on the user's device. The app works fully offline once cached by the service worker.

---

## What needs adding

### Assets
Drop the real artwork into `assets/mascot/` to replace the emoji placeholders:
- `muntjac_deer_happy.svg`
- `muntjac_deer_neutral.svg`
- `muntjac_deer_excited.svg`
- `muntjac_deer_proud.svg`
- `muntjac_deer_sleepy.svg`
- `muntjac_deer_hungry.svg`
- `muntjac_deer_thirsty.svg`

And add PNG icons to `assets/icons/`:
- `icon-192.png` (192×192)
- `icon-512.png` (512×512)
- `icon-1024.png` (1024×1024)

### Backend (Kamil)
`js/api.js` is stubbed with all the endpoints the frontend will need. `server/` has placeholder files. See those files for the full TODO list.

Suggested stack: Node.js + Express/Fastify, PostgreSQL or SQLite, JWT auth, S3-compatible storage for polaroid photos.

---

## JS file load order

Scripts must load in this order (as in `index.html`):

```
Chart.js (CDN)
→ data.js
→ api.js
→ utils.js
→ water.js
→ workout.js
→ recipes.js
→ progress.js
→ stats.js
→ polaroids.js
→ mascot.js
→ app.js        ← calls init() at the bottom, kicks everything off
```

All state lives in globals defined in `app.js`. No module system — this keeps the app simple and deployable as plain HTML with no build tooling.

---

## Features

| Tab | What it does |
|-----|-------------|
| Home | Today's focus, water tracker, progress summary, streak, Juniper the mascot |
| Workouts | Weekly schedule, strength routine, bookmarked videos, plan builder |
| Recipes | Recipe cards, week planner, auto-generated shopping list, add your own |
| Stats | Points, levels, milestone badges, streak calendar |
| Progress | Weight/measurements log, trend charts, goal forecast, BMR calc, backup/restore |

### Gamification
- Points for workouts (+10), check-ins (+15), hitting water goal (+5), streaks (+10/+25 bonus)
- Five levels: Seedling → Sprout → Blossom → Bloom → In Full Flower
- Milestone badges (streaks, weight progress percentages, first check-in, etc.)
- Confetti + excited Juniper on level-ups and badge unlocks

### PWA
Installable on iOS and Android. Works offline. Auto-backup to `localStorage` on every load (3 rotating slots). Manual JSON export/import for full backup including polaroid photos.

---

## Data storage (current, local-only)

| Key | Contents |
|-----|----------|
| `juniper_profile` | Name, weights, plan, settings, custom content |
| `juniper_entries` | Weight check-ins |
| `juniper_checks` | Workout tick state per week |
| `juniper_water` | Water log per wellness day |
| `juniper_weekplan` | Meal plan |
| `juniper_shopticks` / `juniper_shopitems` | Shopping list |
| `juniper_strength` | Strength set completion |
| `juniper_best_streak` | All-time best streak |
| `juniper_autobackup_0/1/2` | Rolling auto-backups |
| IndexedDB `juniper` → `polaroids` | Progress photos (base64) |

---

## Built with

- Vanilla JS, HTML, CSS — no framework, no bundler
- [Chart.js](https://www.chartjs.org/) for trend charts
- IndexedDB for photo storage
- CSS custom properties for theming (full dark mode support)
