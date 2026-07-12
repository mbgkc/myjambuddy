# MyJamBuddy V2.4 — Handoff Document

Tight delta doc. For full context, read `MYJAMBUDDY-V2.3-HANDOFF.md` (canonical predecessor), `AB-SECTIONS-PLAN-v1.md` (the build spec this version implements), and `mockups/sections/mockup-v2-sections-v1.html` (the approved visual target).

This file supersedes `MYJAMBUDDY-V2.3-HANDOFF.md`. Everything in V2.3 remains in effect unless explicitly changed below.

**Status note (2026-07-12):** built locally; NOT yet pushed/deployed. Madelyn tests locally first — pushing to main deploys instantly to the live public site (mbgkc.github.io/myjambuddy).

---

## What's New in V2.4 vs V2.3

- **NEW: A/B sections.** An `A-B` button beside Capo opens a 2-step picker (Step 1: tap A-section chords; Step 2: tap B-section chords, A-tagged chords show a small gold "A" badge). On Done, the chord grid is REPLACED by stacked A and B groups — small pill heading + that section's chords, gold divider between groups. Implements `AB-SECTIONS-PLAN-v1.md` exactly:
  - SET capture, not sequence. Diatonic-only. No escape back to the full grid except clearing.
  - Chords tagged in both sections render in BOTH groups (deliberate — the duplication is the value).
  - Tags reset on key change and on back-to-keys, like chord highlights.
  - Active `A-B` button shows `A-B | ✕`: tapping ✕ clears sections (back to full grid); tapping elsewhere on the button re-opens the picker pre-populated for editing. (Deliberately different from Capo's tap-anywhere-clears — the plan specifies re-tap-to-edit.)
  - Committing sections clears any existing chord highlights (the sections ARE the song's chords now).
- **Capo interplay (the plan's open question, resolved):** `app.js` indexes chords by scale-degree function (`data-index` 0–6), so section tags are stored as indices and read through capo cleanly — with capo active, the stacked view shows shape names with the small "actual" label, identical to grid behavior. No refactor was needed.
- **Chord colors in stacked view and picker:** chord names render in their quality color (gold/blue/pink) per the approved mockup — unlike the main grid, where color appears only on highlight. Rationale: stacked chords are by definition "this song's chords," the same semantic as highlighted.
- **NEW: Help overlay entry** for A-B sections (after Capo, before Keep screen on).
- **CHANGED:** `APP_VERSION` → `'2.4'` in `app.js` and `sw.js` (cache `myjambuddy-v2.4`).
- **Future-state architecture honored:** stacked-view chord cells are flex containers with no hardcoded heights, so they can host fingering diagrams later without refactor (plan's future-state hint).

Not in this version (explicitly deferred per plan): sequence capture, non-diatonic chords in the picker, sections beyond A/B, persistence across key changes.

## Also in this commit-window (separate from the app)

- `experiments/key-detector-v1/` — live key-detection feasibility prototype (Krumhansl-Schmuckler, 10s window, top-3 + ground-truth logging, own service worker). Already pushed and live. Unlinked from the app; per `KEY-DETECTOR-PROTOTYPE-PLAN-v1.md`.

---

## Files Modified

- `index.html` — A-B button in the capo row; sections picker overlay; help entry; static version fallback
- `style.css` — `.sections-btn` family; `.chord-grid.stacked` + `.section-group/.section-heading/.section-chords/.section-chord`; `.sections-overlay` picker family; `.capo-row` gains `gap: 8px`
- `app.js` — sections state, picker logic, stacked-view rendering, Escape handling, APP_VERSION
- `sw.js` — APP_VERSION
- `CHANGELOG.md` — v2.4 entry prepended
- `MYJAMBUDDY-V2.4-HANDOFF.md` — NEW (this file)

---

## Acceptance Checklist

- [ ] Pick key of G → `A-B` button appears beside Capo, inactive
- [ ] Tap A-B → picker opens on Step 1, all 7 chords, tap G/C/D → selected state; Next →
- [ ] Step 2 shows gold "A" badges on G/C/D; tap G/D/Em/Am → Done
- [ ] Grid replaced by stacked view: A group (G, C, D), divider, B group (G, D, Em, Am) — G and D in both
- [ ] A-B button reads `A-B | ✕` active; tap ✕ → full grid returns; tap button body instead → picker re-opens pre-populated
- [ ] With sections active, set Capo 4 (root D shape... key of G offers capo options) → stacked view shows shape names + "actual" labels; clear capo → names revert; tags survive both changes
- [ ] Pick a new key → sections gone, full grid, A-B inactive
- [ ] Cancel on Step 1 and Escape key both close the picker with no change; backdrop tap likewise
- [ ] Done with nothing tagged = no sections view (same as clear)
- [ ] Help overlay shows the A-B entry and v2.4
- [ ] Light theme: stacked view and picker legible (colors come from CSS vars)
