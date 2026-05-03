# MyJamBuddy V2 — Handoff Document

## Before You Start

**Read these files first to understand the existing V1 app:**
1. `MYJAMBUDDY-V1.0-HANDOFF.md` — V1 spec: full design system, color palette, typography, music theory engine, navigation model, PWA requirements, all screen layouts
2. `index.html` — current production HTML structure
3. `app.js` — current production JavaScript (music engine, state, navigation, rendering)
4. `style.css` — current production styles

V2 builds on top of V1. Everything in the V1 handoff remains in effect unless explicitly changed below. Do not restructure, refactor, or reorganize existing code — add the V2 features into the existing patterns.

---

## Overview

V2 adds a **capo helper** to MyJamBuddy. When a key is called at a jam that involves unfamiliar chord shapes (e.g., B♭, E♭), the user can select a capo position and the entire app transforms to show the familiar open chord shapes they'll actually play. V2 also adds **12-bar blues** to the progressions screen and improves Nashville number readability.

**Design philosophy (unchanged):** Confidence tool, not a theory app. One tap, big text, glanceable mid-jam.

**Reference mockups (open via local HTTP server or browser):**
- Chords screen: `mockup-v2-chords-v6.html` — FINAL chords design
- Progressions screen: `mockup-v2-progressions-v3.html` — FINAL progressions design
- Earlier iterations (v1–v5) preserved for design history only — do not implement from these

---

## V2 Feature Set

### 1. Capo Helper (Chords Screen)

#### Capo Button — Below the Chord Grid
- A single button labeled **"Capo"** sits between the chord grid and the info row, separated by a top border
- Styled like a small UI button: `var(--surface)` background, `var(--text-dim)` border, 13px font
- Tapping it expands the capo pill selector in place

#### Capo Pill Selector (Expanded State)
- Replaces the collapsed button when tapped
- Shows a row of pills: **"None"** plus up to **2 capo options**
- Each option shows: fret number + root chord — e.g., `1st · root A`, `3rd · root G`
- "None" is selected by default (gold border, tinted background)
- Tapping an option selects it, collapses the selector, and transforms the chord grid
- Below the pill row, the info row continues without a top border (seamless)

#### Which Capo Options to Show
Algorithm:
1. Take the selected key's semitone position (A=0, Bb=1, B=2, C=3, C#=4, D=5, Eb=6, E=7, F=8, F#=9, G=10, Ab=11)
2. For each capo fret 1–7, compute: `(key_semitone - capo_fret + 12) % 12`
3. If the result maps to a **friendly root** — G (10), C (3), D (5), A (0), E (7) — it's a candidate
4. Sort candidates by lowest fret position
5. Show the top **2** options maximum

Some keys will have 0, 1, or 2 options. That's fine. If 0 options exist, the capo button still appears but the expanded selector just shows "None" (the user might still want to manually explore).

#### Capo Active State
When a capo option is selected:
- The capo button changes to gold styling: `border-color: var(--accent)`, `color: var(--accent)`, tinted background
- Button label updates to: **"Capo 3 root G ✕"**
- The **✕** immediately clears the capo: grid reverts to actual chords, button returns to collapsed "Capo" state, no intermediate steps
- Tapping the button text (not the ✕) re-opens the pill selector to change the option

#### Chord Grid Transformation
When capo is active, the chord grid transforms:
- **Chord names show the shape** the player's fingers make (e.g., G instead of B♭)
- **Root button (I):** Shape name displayed large. Below it: `actual B♭` — the word "actual" in 10px uppercase dim text, the note name in 15px secondary color
- **Other six chords:** Shape name displayed large. Below it: the actual chord name in 13px secondary color, **no label prefix** — just the bare name (e.g., "Cm", "E♭")
- **Nashville numbers** remain unchanged — they're key-agnostic
- Color coding remains based on chord quality (major=gold, minor=blue, dim=pink)

#### Info Row with Capo
- **Relative minor:** Shows the shape name with actual in parentheses — e.g., `Em (Gm)`
- **Common swap:** Shows the shape chord — e.g., `D7 for V`

#### Key Badge
- The key badge in the top bar **remains** and always shows the actual key: `Key of B♭`
- It does NOT change when capo is active — it anchors the user to the real key
- The existing highlight clear behavior (✕ clear) is unchanged

---

### 2. Capo on Progressions Screen

#### Key Badge with Capo Indicator
- When capo is active, the key badge on the progressions screen shows: **"Key of B♭ · Capo 3"**
- "· Capo 3" is in 13px, `var(--font-sans)`, `var(--accent-dim)` color
- This reminds the user they're seeing capo-transposed chords

#### Chord Names Show Shapes
- All progression cards display shape chord names when capo is active
- E.g., in B♭ with capo 3: the 1-4-5 shows G → C → D (not B♭ → E♭ → F)
- Nashville numbers are unaffected

---

### 3. Progressions Screen Updates

#### 12-Bar Blues (New Progression)
- Fourth progression card added: **"12-Bar Blues"**
- Description: "Blues, rock & roll, R&B"
- Displayed as a **4-column × 3-row grid** (12 cells, one per bar)
- Each cell contains:
  - Nashville number on top (11px, secondary color) — **consistent with other cards** where Nashville is above chord names
  - Chord name below (18px, bold, color-coded)
- Grid layout:

```
Row 1:  I    I    I    I
Row 2:  IV   IV   I    I
Row 3:  V    IV   I    V
```

- Cells have subtle background (`rgba(255,255,255,0.02)`), 6px border radius, 3px gap

#### Nashville Number Sizing (All Progressions)
- V1 had Nashville numbers at 11px — nearly unreadable
- V2 increases to **15px**, secondary color, above the chord names
- Chord names remain primary: **26px**, bold, color-coded, with arrows (→) between and loop symbol (↻) at end
- This hierarchy applies to all four progression cards (1-4-5, Pop Song, Doo-Wop, 12-Bar Blues)

---

### 4. Help Overlay Update

Add capo as the **last item** in the help overlay, before the "Got it" button:

```
Capo — tap the Capo button below the chords to pick a capo position.
The chord names will change to show the shapes your fingers play.
The smaller text beneath each chord is the actual note sounding.
The root chord says "actual" so you always know the real key.
```

Order of help items:
1. Pick a key
2. Tap chords to highlight
3. Nashville numbers
4. Progressions
5. Keep screen on
6. **Capo** (new, last)

---

## Navigation & State

### Reset Behavior
- Navigating back to the key picker resets **everything**: selected key, highlighted chords, capo selection, "more keys" expander
- Picking a new key clears previous highlights AND capo selection

### Capo State
- `state.capoFret` — null (no capo) or integer (1–7)
- `state.capoRoot` — null or string (the friendly root key, e.g., "G")
- `state.capoOptions` — computed when key is selected, array of `{fret, root}` objects

### Panel Flow (Unchanged)
```
[Key Picker] ←→ [Chords] ←→ [Progressions]
```

---

## Implementation Notes

### Music Engine Additions

```javascript
// Friendly roots for capo suggestions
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

### DOM Changes — Chords Screen (panel-chords)

Add between chord grid and info row:
```html
<!-- Capo row: collapsed -->
<div id="capo-row" class="capo-row">
  <button id="capo-btn" class="capo-btn">Capo</button>
</div>

<!-- Capo row: expanded (hidden by default) -->
<div id="capo-selector" class="capo-row-expanded hidden">
  <!-- Pills generated dynamically -->
</div>
```

### DOM Changes — Progressions Screen (panel-progressions)

Update key badge to support capo indicator:
```html
<span id="key-badge-prog" class="key-badge display-only">
  Key of <span id="key-badge-prog-name"></span>
  <span id="capo-indicator-prog" class="capo-indicator hidden"></span>
</span>
```

### Chord Button Rendering with Capo

When capo is active, each chord button includes an additional element:
```html
<!-- Root button with capo -->
<button class="chord-btn root">
  <span class="chord-name">
    <span class="chord-note">G</span>
  </span>
  <span class="chord-actual-root">
    <span class="chord-actual-label">actual </span>B♭
  </span>
  <span class="chord-nash">I</span>
</button>

<!-- Other buttons with capo -->
<button class="chord-btn">
  <span class="chord-name">
    <span class="chord-note">A</span>
    <span class="chord-suffix">m</span>
  </span>
  <span class="chord-actual">Cm</span>
  <span class="chord-nash">ii</span>
</button>
```

### CSS Additions

```css
/* Capo row */
.capo-row {
  display: flex;
  align-items: center;
  padding: 8px 18px;
  border-top: 1px solid var(--text-dim);
  flex-shrink: 0;
}

.capo-btn {
  background: var(--surface);
  border: 1px solid var(--text-dim);
  border-radius: var(--radius-ui);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 600;
  font-family: var(--font-sans);
  padding: 5px 14px;
  cursor: pointer;
  transition: all 0.15s;
}

.capo-btn.active {
  border-color: var(--accent);
  color: var(--accent);
  background: rgba(212, 165, 74, 0.08);
}

/* Capo pills */
.capo-row-expanded {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 18px;
  border-top: 1px solid var(--text-dim);
  flex-shrink: 0;
}

.capo-pill {
  background: var(--surface);
  border: 1px solid var(--text-dim);
  border-radius: 16px;
  padding: 4px 10px;
  cursor: pointer;
  white-space: nowrap;
  font-size: 12px;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  transition: all 0.15s;
}

.capo-pill.selected {
  border-color: var(--accent);
  background: rgba(212, 165, 74, 0.1);
  color: var(--accent);
}

/* Actual chord labels */
.chord-actual {
  font-size: 13px;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-weight: 500;
  margin-top: 1px;
}

.chord-actual-root {
  font-size: 15px;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-weight: 500;
  margin-top: 2px;
}

.chord-actual-label {
  font-size: 10px;
  color: var(--text-dim);
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* Capo indicator on progressions badge */
.capo-indicator {
  font-size: 13px;
  font-weight: 500;
  font-family: var(--font-sans);
  color: var(--accent-dim);
  margin-left: 6px;
}
```

### Progressions Engine Update

The `renderProgressions()` function needs to:
1. Check if capo is active
2. If so, use shape chords instead of actual chords for display
3. Nashville numbers remain the same regardless
4. Add the 12-bar blues to the PROGRESSIONS array

```javascript
var PROGRESSIONS = [
  { name: 'The 1-4-5',    sub: 'Country, folk, blues, rock', indices: [0, 3, 4] },
  { name: 'The Pop Song',  sub: 'Thousands of hits',          indices: [0, 4, 5, 3] },
  { name: 'The Doo-Wop',   sub: 'Stand By Me & classics',    indices: [0, 5, 3, 4] },
];

// 12-bar blues is a special case — rendered as a grid, not a row
var BLUES_PATTERN = [
  0, 0, 0, 0,   // I  I  I  I
  3, 3, 0, 0,   // IV IV I  I
  4, 3, 0, 4,   // V  IV I  V
];
```

---

## localStorage (V2 Scope)

Persist the following to localStorage:
- `lastKey` — last selected key (string)
- `wakeLockPref` — wake lock preference (boolean)
- `helpShown` — whether help overlay has been shown (boolean)

**Do not persist capo selection.** Each key is a fresh context — the user should consciously choose capo each time, as their physical capo position may have changed between songs.

---

## Files

### Design Mockups (in project root)
- `mockup-v2-chords.html` — v1: original two-phone capo layout
- `mockup-v2-chords-v2.html` — v2: three phones, compact pills
- `mockup-v2-chords-v3.html` — v3: Options A (top bar) and C (info row)
- `mockup-v2-chords-v3-optionC.html` — v3: Option C standalone
- `mockup-v2-chords-v4.html` — v4: key badge removed, capo in top bar center
- `mockup-v2-chords-v5.html` — v5: "actual" label on root, bare names on others
- `mockup-v2-chords-v6.html` — **v6: FINAL — capo below grid, all refinements**
- `mockup-v2-progressions-v1.html` — v1: Nashville big, chords small (rejected)
- `mockup-v2-progressions-v2.html` — v2: chords big, Nashville mid, blues added
- `mockup-v2-progressions-v3.html` — **v3: FINAL — consistent Nashville placement**

### Production Files to Modify
- `index.html` — add capo row markup, update help overlay text
- `app.js` — add capo engine, capo UI logic, 12-bar blues, localStorage
- `style.css` — add capo styles, progression updates

---

## What V2 Does NOT Include
- Chord shape diagrams (V2.5)
- Minor key support (V3.5)
- "What Key Is This?" reverse lookup (V3)
- Donate/tip jar
- Any external dependencies or build steps
