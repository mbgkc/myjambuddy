# MyJamBuddy V2.1 — Handoff Document

## Before You Start

**Read these files first:**
1. `MYJAMBUDDY-V1.0-HANDOFF.md` — V1 design system, color palette, typography, music theory engine, navigation model, PWA requirements, screen layouts
2. `index.html`, `app.js`, `style.css` — current production source
3. `sw.js`, `manifest.json` — current PWA config

**This file supersedes** `MYJAMBUDDY-V2.0-HANDOFF.md`. The earlier V2 doc was the first cut of V2 spec; this document is the result of design iteration before coding starts. If you read the earlier V2 file too, the deltas are listed in the next section. If you didn't, this doc is fully self-contained — continue.

V2.1 builds on V1. Everything in the V1 handoff remains in effect unless explicitly changed below. Do not restructure, refactor, or reorganize existing code — add the V2.1 features into the existing patterns.

---

## What's New in V2.1 vs the Original V2 Draft

If you've already read `MYJAMBUDDY-V2.0-HANDOFF.md`, the deltas are:

- **NEW:** Light/Dark Mode feature (full theme system)
- **NEW:** Service worker versioning + update mechanics (skipWaiting, clients.claim, versioned cache)
- **NEW:** `APP_VERSION` constant surfaced in help overlay
- **NEW:** `CHANGELOG.md` at repo root
- **CHANGED:** `FRIENDLY_ROOTS` array — F removed, now `['G', 'C', 'D', 'A', 'E']`
- **CHANGED:** Help overlay item order — Capo moved up to action group; Light/Dark Mode added at end
- **CHANGED:** Capo help copy revised (see locked text below)
- **CHANGED:** "Keep screen on" help copy revised ("screen doesn't turn off" instead of "phone won't go dark")
- **CHANGED:** "More keys" expander label and secondary key buttons — font-weight 700
- **CHANGED:** localStorage adds `themePref`

---

## Overview

V2.1 adds three user-facing capabilities to MyJamBuddy:

1. **Capo Helper** — when an unfamiliar key is called (B♭, F♯, E♭…), the player picks a capo position and the chord grid transforms to show the familiar open chord shapes they actually play.
2. **Progressions update** — 12-bar blues added as a fourth progression card; Nashville numbers resized for readability.
3. **Light/Dark Mode** — app defaults to following the OS theme preference, with explicit override on the key picker. Solves outdoor-readability concerns for daytime jams.

Plus production polish:
4. **Version surfacing** — `APP_VERSION` constant visible in the help overlay.
5. **Service worker update mechanics** — proper cache versioning so users actually receive new versions when shipped.

**Design philosophy (unchanged):** Confidence tool, not a theory app. One tap, big text, glanceable mid-jam. Madelyn calls it the *Corkscrew theory* — the simple version IS the finished product, not a stepping stone. Apply this test when scoping: does an addition deepen the one job, or broaden the scope?

---

## Reference Mockups

Open via local HTTP server or browser. Use as visual/interaction reference for layout, sizing, and color decisions.

- **Chords screen final:** `mockup-v2-chords-v6.html`
- **Progressions screen final:** `mockup-v2-progressions-v3.html`
- **Light/Dark interactive prototype:** `mockup-v2-theme-v2.html` (toggle on key picker, both phones share theme)
- **Light/Dark static side-by-side:** `mockup-v2-theme-v3.html` (light row + dark row, no JS)

Earlier mockup iterations preserved for design history only — do NOT implement from them.

---

## Feature Set

### 1. Capo Helper (Chords Screen)

#### Capo button — below the chord grid
- A single button labeled **"Capo"** sits between the chord grid and the info row, separated by a top border
- Styled like a small UI button: `var(--surface)` background, `var(--text-dim)` border, 13px font, weight 600
- Tapping it expands the capo pill selector in place

#### Capo pill selector (expanded state)
- Replaces the collapsed button when tapped
- Shows a row of pills: **"None"** plus up to **2 capo options**
- Each option shows: fret number + root chord — e.g., `1st · root A`, `3rd · root G`
- "None" is selected by default (gold border, tinted background)
- Tapping an option selects it, collapses the selector, and transforms the chord grid
- Below the pill row, the info row continues without a top border (seamless)

#### Which capo options to show

Algorithm:
1. Take the selected key's semitone position (A=0, B♭=1, B=2, C=3, C♯=4, D=5, E♭=6, E=7, F=8, F♯=9, G=10, A♭=11)
2. For each capo fret 1–7, compute: `(key_semitone - capo_fret + 12) % 12`
3. If the result maps to a **friendly root** — G (10), C (3), D (5), A (0), E (7) — it's a candidate
4. Sort candidates by lowest fret position
5. Show the top **2** options maximum

**Note:** F was deliberately removed from the friendly roots set in V2.1. F shape is barred or partial for most acoustic jammers; the audience leans beginner-to-intermediate where G/C/D/A/E are the genuinely "friendly" open shapes. Removing F yields cleaner suggestions for keys A and G specifically:
- Key of A: now suggests Capo 2 (G) and Capo 5 (E) — both bluegrass-standard
- Key of G: now suggests Capo 3 (E) and Capo 5 (D) — both genuine open shapes

For reference, the full capo suggestion table (verified):

```
Key of G   →  Capo 3 (E),   Capo 5 (D)
Key of C   →  Capo 3 (A),   Capo 5 (G)
Key of D   →  Capo 2 (C),   Capo 5 (A)
Key of A   →  Capo 2 (G),   Capo 5 (E)
Key of E   →  Capo 2 (D),   Capo 4 (C)
Key of F   →  Capo 1 (E),   Capo 3 (D)
Key of B♭  →  Capo 1 (A),   Capo 3 (G)
Key of B   →  Capo 2 (A),   Capo 4 (G)
Key of C♯  →  Capo 1 (C),   Capo 4 (A)
Key of E♭  →  Capo 1 (D),   Capo 3 (C)
Key of F♯  →  Capo 2 (E),   Capo 4 (D)
Key of A♭  →  Capo 1 (G),   Capo 4 (E)
```

If a key has 0 or 1 candidates, show what's available. The "None" pill always appears.

#### Capo active state
When a capo option is selected:
- The capo button changes to gold styling: `border-color: var(--accent)`, `color: var(--accent)`, tinted background
- Button label updates to: **"Capo 3 root G ✕"**
- The **✕** immediately clears the capo: grid reverts to actual chords, button returns to collapsed "Capo" state, no intermediate steps
- Tapping the button text (not the ✕) re-opens the pill selector

#### Chord grid transformation when capo is active
- **Chord names show the shape** the player's fingers make (e.g., G instead of B♭)
- **Root button (I):** shape name displayed large. Below it: `actual B♭` — the word "actual" in 10px uppercase dim text, the note name in 15px secondary color
- **Other six chords:** shape name displayed large. Below it: the actual chord name in 13px secondary color, no label prefix (e.g., "Cm", "E♭")
- **Nashville numbers** remain unchanged — they're key-agnostic
- Color coding remains based on chord quality (major=gold, minor=blue, dim=pink)

#### Info row with capo
- **Relative minor:** shape name with actual in parentheses — e.g., `Em (Gm)`
- **Common swap:** shape chord — e.g., `D7 for V`

#### Key badge
- Always shows the actual key: `Key of B♭`. Does NOT change with capo. Anchors the user to the real key.
- Existing highlight clear behavior (✕ clear) is unchanged.

---

### 2. Capo on Progressions Screen

#### Key badge with capo indicator
When capo is active, the key badge on the progressions screen shows: **"Key of B♭ · Capo 3"**
- "· Capo 3" is in 13px, `var(--font-sans)`, `var(--accent-dim)` color
- Reminds the user they're seeing capo-transposed chords

#### Chord names show shapes
- All progression cards display shape chord names when capo is active
- E.g., in B♭ with capo 3: the 1-4-5 shows G → C → D (not B♭ → E♭ → F)
- Nashville numbers are unaffected

---

### 3. Progressions Screen Updates

#### 12-bar blues (new progression)
- Fourth progression card: **"12-Bar Blues"**
- Description: "Blues, rock & roll, R&B"
- Displayed as a **4-column × 3-row grid** (12 cells, one per bar)
- Each cell: Nashville number on top (11px, secondary color), chord name below (18px, bold, color-coded)
- Grid:

```
Row 1:  I    I    I    I
Row 2:  IV   IV   I    I
Row 3:  V    IV   I    V
```

- Cells: subtle background (`rgba(255,255,255,0.02)`), 6px border radius, 3px gap

#### Nashville number sizing (all progressions)
- V1 had Nashville numbers at 11px — too small to read at glance distance
- V2.1 increases to **15px**, secondary color, above the chord names
- Chord names remain primary: **26px**, bold, color-coded, with arrows (→) between and loop symbol (↻) at end
- Hierarchy applies to all four progression cards (1-4-5, Pop Song, Doo-Wop, 12-Bar Blues)

---

### 4. Light/Dark Mode (NEW in V2.1)

#### States
- Three states: **Light**, **Dark**, **Auto**
- Default: **Auto** (follows OS preference via `prefers-color-scheme`)
- Persisted in localStorage as `themePref` (string: `'light' | 'dark' | 'auto'`, default `'auto'`)

#### Why this exists
V1 was dark-mode-only. Research surfaced that dark mode in direct sunlight is harder to read than light mode (NN/g, Dobres et al. 2017). Acoustic jams happen on porches in daylight as often as in dim bars at night. Honoring system preference solves both cases — most users keep their phone in the right mode for ambient light already, so the app just follows.

#### UI placement
- Theme selector lives at the **bottom of the key picker screen**
- Rationale: key picker is a once-per-session setup moment with unused screen real estate; preferences belong here, not on the chord screen (which is jam-critical)
- Section label: **"Theme"** (small, 11px, uppercase, letter-spacing 1px, `var(--text-secondary)`)
- Three pill buttons: **Light** / **Dark** / **Auto**
- When Auto is active, an inline status appears: "Following system: light" or "Following system: dark"

#### CSS architecture

Use CSS custom properties for ALL theme values. Default values in `:root` are dark mode. Light mode overrides via `[data-theme="light"]`. Auto mode follows system via `@media (prefers-color-scheme: light)` scoped under `[data-theme="auto"]`.

**Dark theme variables (default, in `:root`):**

```css
:root {
  --page-bg: #0a0908;
  --frame-border: #2a2824;
  --bg: #141210;
  --surface: #1e1c18;
  --accent: #d4a54a;
  --accent-dim: #8a6e30;
  --accent-tint: rgba(212, 165, 74, 0.08);
  --text-primary: #ece5d8;
  --text-secondary: #9a917f;
  --text-dim: #4a4538;
  --color-major: #d4a54a;
  --color-minor: #7ba7c4;
  --color-dim: #b07a8a;
  --gradient-warm: rgba(180, 130, 60, 0.05);
  --close-btn-text: var(--bg);
  --wake-weight: 400;
}
```

**Light theme overrides:**

```css
[data-theme="light"] {
  --page-bg: #d8d0bd;
  --frame-border: #b8b0a0;
  --bg: #f5f0e6;
  --surface: #ece5d8;
  --accent: #8a6e30;
  --accent-dim: #6e5725;
  --accent-tint: rgba(138, 110, 48, 0.10);
  --text-primary: #2a2620;
  --text-secondary: #5a5347;
  --text-dim: #c0b8a7;
  --color-major: #8a6e30;
  --color-minor: #3d6a87;
  --color-dim: #8a4d5d;
  --gradient-warm: rgba(180, 130, 60, 0.06);
  --close-btn-text: #f5f0e6;
  --wake-weight: 500;
}
```

**Auto theme follows system:**

```css
@media (prefers-color-scheme: light) {
  [data-theme="auto"] {
    /* same overrides as [data-theme="light"] */
  }
}
```

#### JS behavior

```javascript
const themePref = localStorage.getItem('themePref') || 'auto';
document.body.setAttribute('data-theme', themePref);

function setTheme(theme) {
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem('themePref', theme);
  updateThemeStatus(theme);
  updateThemeColorMeta(theme);
}

function effectiveTheme(theme) {
  if (theme === 'auto') {
    return matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }
  return theme;
}

function updateThemeColorMeta(theme) {
  const meta = document.querySelector('meta[name="theme-color"]');
  meta.setAttribute('content', effectiveTheme(theme) === 'light' ? '#f5f0e6' : '#141210');
}
```

When the user selects Auto, listen for system theme changes and update the status indicator + theme-color meta:

```javascript
matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => {
  if (document.body.getAttribute('data-theme') === 'auto') {
    updateThemeStatus('auto');
    updateThemeColorMeta('auto');
  }
});
```

#### DOM additions on key picker

Place at the bottom of the key picker panel:

```html
<div class="theme-row">
  <span class="theme-row-label">Theme</span>
  <button class="theme-pill" data-theme-set="light">Light</button>
  <button class="theme-pill" data-theme-set="dark">Dark</button>
  <button class="theme-pill" data-theme-set="auto">Auto</button>
  <span class="theme-status-inline" id="theme-status"></span>
</div>
```

Active pill gets `.active` class — gold border, accent-tint background, accent color text.

---

### 5. Typography Tweaks for Light Mode Readability

#### "More keys" expander label and secondary key buttons
Both get **font-weight: 700** (was regular 400). Improves legibility on cream background without changing layout.

```css
.more-toggle { font-weight: 700; }
.key-btn.other { font-weight: 700; }
```

Applies in both themes. Madelyn validated that bold (no size change) is sufficient.

#### Wake-btn weight in light mode
The "Keep screen on" button is 10px text — anemic on cream because dark-on-light strokes anti-alias differently than light-on-dark. Bump weight to 500 in light mode only via the `--wake-weight` CSS variable defined above:

```css
.wake-btn {
  font-weight: var(--wake-weight); /* 400 dark, 500 light */
}
```

Don't change dark mode — it currently looks correct.

---

### 6. Help Overlay Updates

#### Final copy (locked)

```
Quick guide

Pick a key — tap the key someone calls out and you'll see all the chords that fit.

Tap chords to highlight — tap to mark the chords for the current song. Tap again to remove.

Nashville numbers — the roman numerals (I, ii, IV, V…) under each chord. "Go to the 5" means the V chord.

Progressions — swipe left to see common chord patterns in your key.

Capo — tap the Capo button below the chords to pick a position. The suggestions are picked to make fingering easier, usually with familiar open chords. The chord names will change to show the shapes your fingers play. The smaller text beneath each chord is the actual note sounding. The root chord says "actual" so you always know the real key.

Keep screen on — tap so your screen doesn't turn off mid-song.

Light/Dark Mode — pick light, dark, or auto on the key picker. Auto follows your phone — light reads better outdoors, dark reads better in dim rooms.

[Got it]
```

#### Order rationale (unchanged from this doc's order)
Action items first (what you do with the app to find/play music), then preferences at the bottom. Capo moves up into the action group — by V2.1 ship, capo is just another action a user does, not a new shiny feature needing emphasis.

---

### 7. Version Surfacing (NEW in V2.1)

#### `APP_VERSION` constant in `app.js`

```javascript
const APP_VERSION = '2.1';
```

This single constant drives:
1. The visible version display in the help overlay
2. The service worker cache name (see Section 8)

**Bump this constant on every release.** That's the discipline. Anywhere the version needs to surface should reference this constant, not a hard-coded string.

#### Help overlay display

Append a small version element at the bottom-right of the help card, below the "Got it" button area:

```html
<div class="help-version">v<span id="help-version-number">2.1</span></div>
```

```javascript
document.getElementById('help-version-number').textContent = APP_VERSION;
```

```css
.help-version {
  position: absolute;
  bottom: 8px;
  right: 14px;
  font-size: 10px;
  color: var(--text-dim);
  font-family: var(--font-sans);
  letter-spacing: 0.5px;
}
```

Subtle. Inspired by an "About box" — visible to anyone who opens help (Madelyn for QA, users for support reports), invisible during normal use.

---

### 8. Service Worker Update Mechanics (NEW in V2.1)

PWAs cache aggressively. Without proper versioning, shipped updates may not reach users. The pattern:

#### Versioned cache name + skipWaiting + clients.claim

```javascript
// sw.js
const APP_VERSION = '2.1';
const CACHE_NAME = `myjambuddy-v${APP_VERSION}`;

const ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys
        .filter((key) => key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => response || fetch(event.request))
  );
});
```

#### What this gives you

- **Versioned cache** — bumping `APP_VERSION` changes the cache name, so the new SW pre-fetches into a fresh cache.
- **`skipWaiting()`** — new SW takes over immediately on install, no need to close all tabs first.
- **`clients.claim()`** — new SW controls already-open clients on activate.
- **Old cache cleanup** — any cache that doesn't match the current version gets deleted.

#### Update timeline for users (per [MDN ServiceWorker lifecycle docs](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorker/Lifecycle))

1. You push to GitHub. Pages deploys in ~60 seconds.
2. User reopens the app. Browser fetches `sw.js` (every navigation, or at least every 24 hours).
3. Browser detects byte-different SW. Installs new SW in background.
4. New SW skips waiting and claims clients. Old cache deleted. New files served.
5. User sees v2.1.

The update lands on the **first reopen after deploy**. No notification, no banner — corkscrew-appropriate for a one-screen app where users open and close frequently anyway.

#### Edge cases worth knowing

- If a user keeps the app open for days without closing, they won't see the update. Solvable later with an "Update available, tap to reload" banner. **Out of scope for V2.1.**
- iOS Safari has historically been stricter about SW caching. Spot-check on a real iOS device once V2.1 ships.

---

### 9. CHANGELOG.md (NEW in V2.1)

Add `CHANGELOG.md` at the repo root. Format:

```markdown
# Changelog

## v2.1 — 2026-MM-DD
- Added: Light/Dark Mode (Light/Dark/Auto, default Auto, picker on key screen)
- Added: Capo helper with smart suggestions for friendly open-chord shapes
- Added: 12-bar blues progression
- Added: Service worker cache versioning + skipWaiting/clients.claim
- Added: Version surfacing in help overlay
- Changed: Help overlay copy and order
- Changed: Nashville number sizing on progressions screen (11px → 15px)
- Changed: "More keys" and secondary key buttons now bold

## v1.0
- Initial release
- Key picker, chords screen, progressions screen
- Wake lock toggle
- Dark theme PWA on GitHub Pages
```

Update on every release. Not user-facing — a quick reference for Madelyn when she forgets what shipped in V2.3.

---

## Music Engine Additions

```javascript
// Friendly roots for capo suggestions (F intentionally removed in V2.1)
var FRIENDLY_ROOTS = ['G', 'C', 'D', 'A', 'E'];

// Compute capo options for a given key
function getCapoOptions(key) {
  var rootSemitone = NOTES.indexOf(key);
  var options = [];
  for (var fret = 1; fret <= 7; fret++) {
    var shapeSemitone = ((rootSemitone - fret) + 12) % 12;
    var shapeNote = NOTES[shapeSemitone];
    if (FRIENDLY_ROOTS.indexOf(shapeNote) !== -1) {
      options.push({ fret: fret, root: shapeNote });
    }
  }
  // Already sorted by lowest fret (loop runs 1-7)
  return options.slice(0, 2);
}

// Get transposed chord shapes for a given capo fret
function getChordsWithCapo(key, capoFret) {
  var shapeKey = NOTES[((NOTES.indexOf(key) - capoFret) + 12) % 12];
  return {
    shapeChords: getChords(shapeKey),
    actualChords: getChords(key),
    shapeKey: shapeKey
  };
}
```

```javascript
var PROGRESSIONS = [
  { name: 'The 1-4-5',     sub: 'Country, folk, blues, rock', indices: [0, 3, 4] },
  { name: 'The Pop Song',  sub: 'Thousands of hits',           indices: [0, 4, 5, 3] },
  { name: 'The Doo-Wop',   sub: 'Stand By Me & classics',      indices: [0, 5, 3, 4] }
];

// 12-bar blues — special case, rendered as a grid not a row
var BLUES_PATTERN = [
  0, 0, 0, 0,   // I  I  I  I
  3, 3, 0, 0,   // IV IV I  I
  4, 3, 0, 4    // V  IV I  V
];
```

---

## Navigation & State

### Reset behavior (unchanged from V2 spec)
- Navigating back to the key picker resets **everything**: selected key, highlighted chords, capo selection, "more keys" expander
- Picking a new key clears previous highlights AND capo selection
- Theme preference is NOT reset (it persists across sessions via localStorage)

### Capo state (unchanged from V2 spec)
- `state.capoFret` — null (no capo) or integer (1–7)
- `state.capoRoot` — null or string (the friendly root key, e.g., "G")
- `state.capoOptions` — computed when key is selected, array of `{fret, root}` objects

### Theme state (NEW in V2.1)
- `state.theme` — string: 'light' | 'dark' | 'auto', loaded from localStorage on init, default 'auto'
- Reflected in `document.body.dataset.theme` so CSS variables resolve correctly

### Panel flow (unchanged)
```
[Key Picker] ←→ [Chords] ←→ [Progressions]
```

---

## localStorage

Persist:
- `lastKey` (string) — last selected key
- `wakeLockPref` (boolean) — wake lock preference
- `helpShown` (boolean) — whether help overlay has been shown
- **`themePref` (string: 'light' | 'dark' | 'auto', default 'auto')** — NEW in V2.1

Do NOT persist:
- Capo selection (each key is fresh context — the user should consciously choose capo each session, as their physical capo position may have changed between songs)

---

## Files to Modify / Create

- **`index.html`** — add theme row markup on key picker, version element on help overlay, capo row markup on chords screen, capo indicator on progressions screen
- **`app.js`** — add `APP_VERSION` constant, theme engine, capo engine, 12-bar blues rendering, localStorage for `themePref`
- **`style.css`** — add light theme `[data-theme="light"]` block + `@media (prefers-color-scheme: light)` Auto block, `--wake-weight` variable, theme row + version element styles, capo row + pill styles, progression Nashville sizing fix, "More keys" + secondary key bold
- **`sw.js`** — replace cache strategy with versioned cache + skipWaiting + clients.claim pattern (see Section 8)
- **`CHANGELOG.md`** — NEW file at repo root

---

## What V2.1 Does NOT Include

These are deliberately out of scope. Each was considered and deferred for documented reasons:

- **Chord shape diagrams** — V2.5 / future. Structurally different (new data layer, per-instrument, new interaction surface). Worth a deliberate design pass.
- **Manual capo fret picker** — deferred. Two-suggestion algorithm covers the common case; revisit only if real users surface a need for arbitrary fret selection.
- **Reverse "What key is this?" lookup** — deferred. Research surfaced weak evidence for this need; beginners ask the guitarist instead of wishing for a tool.
- **Etiquette / "first jam?" content** — separate product. Possible future collaboration with Martha Hale (author of *Play Well with Others*). Don't absorb into MyJamBuddy.
- **Minor key support** — V3.5 / future.
- **"Update available, tap to reload" banner** — out of scope for V2.1. SW update mechanics are correct; banner is polish for a future version.
- **Donate / Buy Me a Coffee link** — out of scope for V2.1.

---

## Acceptance Checklist (suggested)

A minimal "V2.1 is done" check:
- [ ] Capo button appears below chord grid; tapping expands pills
- [ ] Capo suggestions match the table in Section 1 for all 12 keys
- [ ] Capo active state transforms chord grid; ✕ clears immediately
- [ ] Progressions screen shows 12-bar blues as 4×3 grid; Nashville at 15px
- [ ] Theme row at bottom of key picker; Auto follows OS theme; Light/Dark explicit
- [ ] Theme preference persists across reloads
- [ ] "More keys" and secondary keys are bold
- [ ] "Keep screen on" reads at proper weight in light mode
- [ ] Help overlay shows updated copy and order
- [ ] Help overlay shows "v2.1" in bottom-right
- [ ] Service worker uses versioned cache name; old caches cleaned up on activate
- [ ] Bumping `APP_VERSION` and re-deploying actually delivers updates to a previously-loaded client on reopen
- [ ] CHANGELOG.md exists at repo root with v2.1 entry
- [ ] All four mockup files still in repo (preserved for design history)

---

## Naming Convention Going Forward

Future handoff files follow:

```
MYJAMBUDDY-V<major>.<minor>-HANDOFF.md
```

Where each new revision of the spec gets a `.minor` increment (V2.1 → V2.2 → V2.3…). Major version bumps mark significant feature additions (V2 → V3). The latest-numbered file is canonical; earlier files preserved as historical drafts (per Madelyn's mockup-versioning preference).

All handoff files follow this convention: `MYJAMBUDDY-V1.0-HANDOFF.md` (V1 ship), `MYJAMBUDDY-V2.0-HANDOFF.md` (original V2 draft, superseded), `MYJAMBUDDY-V2.1-HANDOFF.md` (this file, canonical for coding).
