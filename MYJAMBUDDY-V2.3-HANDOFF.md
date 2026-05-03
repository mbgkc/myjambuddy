# MyJamBuddy V2.3 — Handoff Document

Tight delta doc. For full context, read `MYJAMBUDDY-V2.2-HANDOFF.md` (the canonical predecessor) and `BRAND.md` (the brand decisions this revision makes good on).

This file supersedes `MYJAMBUDDY-V2.2-HANDOFF.md`. Everything in V2.2 remains in effect unless explicitly changed below.

---

## What's New in V2.3 vs V2.2

- **CHANGED:** Visible tagline on the opening screen — `"Play along. Have fun."` → `"Confidence at the jam."`. The new tagline was decided in a 2026-04-29 brand chat and was missing from the codebase; V2.3 reconciles. Rationale and rejected alternatives are documented in `BRAND.md`.
- **CHANGED:** Meta description in `index.html` — updated to lead with the new tagline and describe the app as a "free chord and progression reference for acoustic jam sessions" instead of the older "confidence tool" phrasing (which now lives only in the internal design philosophy).
- **NEW:** `BRAND.md` at repo root — living document for tagline, voice/positioning, and business-card decisions.
- **CHANGED:** `APP_VERSION` bumped from `'2.2'` to `'2.3'` (drives help overlay display + service worker cache name).

No other behavioral, visual, or architectural changes. All V2.1/V2.2 features (capo, light/dark, blues, chord colors help line, SW versioning) carry forward unchanged.

---

## Files Modified

- `index.html` — tagline `<p class="tagline">`, meta description, help overlay version display
- `app.js` — `APP_VERSION` constant
- `sw.js` — `APP_VERSION` constant
- `CHANGELOG.md` — v2.3 entry prepended
- `BRAND.md` — NEW file at repo root

---

## Acceptance Checklist

- [ ] Opening screen below the wordmark reads **"Confidence at the jam."**
- [ ] Help overlay bottom-right shows **v2.3**
- [ ] `APP_VERSION` is `'2.3'` in both `app.js` and `sw.js`; SW cache resolves to `myjambuddy-v2.3`
- [ ] CHANGELOG has a v2.3 entry above v2.2
- [ ] BRAND.md exists at repo root
- [ ] Meta description in `<head>` no longer references "Play along. Have fun."

---

## Naming Note

V2.25 was briefly considered but rejected in favor of V2.3 — single-axis versioning matches the convention V2.1 documented and avoids introducing a third tier of version granularity for what is fundamentally a small revision. (V2.2 already established that minor bumps can be small.)
