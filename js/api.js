// ══════════════════════════════════════
//  API.JS ⭐ THE KEY FILE
//  Server communication layer — Kamil builds this
// ══════════════════════════════════════

// TODO: Base URL for the backend (set via environment / config)
const API_BASE = '';  // e.g. 'https://api.juniper.app' or '/api'

// ── Auth ──────────────────────────────
// TODO: login(email, password) → JWT
// TODO: register(name, email, password) → JWT
// TODO: logout()
// TODO: refreshToken()

// ── Profile sync ──────────────────────
// TODO: getProfile() → profile object
// TODO: saveProfile(profileData)

// ── Check-ins ─────────────────────────
// TODO: getEntries() → entries[]
// TODO: saveEntry(entry)
// TODO: deleteEntry(id)

// ── Workouts ──────────────────────────
// TODO: getWeekChecks() → weekChecks{}
// TODO: saveWeekCheck(weekKey, dayIdx, done)

// ── Water ─────────────────────────────
// TODO: getWaterLog() → waterLog{}
// TODO: saveWaterDay(dateKey, total, history)

// ── Meal plan ─────────────────────────
// TODO: getWeekPlan() → weekPlan{}
// TODO: saveWeekPlan(weekPlan)
// TODO: getShoppingList() → {items, ticks}
// TODO: saveShoppingList(items, ticks)

// ── Recipes ───────────────────────────
// TODO: getCustomRecipes() → recipes[]
// TODO: saveCustomRecipe(recipe)
// TODO: deleteCustomRecipe(id)

// ── Polaroids ─────────────────────────
// TODO: getPolaroids() → polaroids[]
// TODO: uploadPolaroid(blob, metadata) → id
// TODO: deletePolaroid(id)

// ── Backup / restore ──────────────────
// TODO: exportBackup() → JSON blob
// TODO: importBackup(json)
