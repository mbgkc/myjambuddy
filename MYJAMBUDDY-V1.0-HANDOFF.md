# MyJamBuddy — Handoff Document for Claude Code

## Overview

MyJamBuddy is a mobile-first Progressive Web App (PWA) that helps less experienced musicians navigate acoustic jam sessions. When someone at a jam calls out a key, the user taps that key and instantly sees which chords fit, common progressions, and other helpful context.

**Domain:** myjambuddy.com (owned, registered on GoDaddy)
**Hosting:** GitHub Pages (free)
**Target audience:** Beginner to intermediate acoustic jam musicians — guitar and ukulele primarily
**Design philosophy:** Confidence tool, not a theory app. One tap, big text, glanceable mid-jam. If someone needs instructions to use it, we've failed.

---

## Prototype Reference

The interactive prototype is in this project as `myjambuddy-prototype-v11.jsx` (React component). Use it as the design reference for layout, colors, sizing, and interaction patterns. The production build should be vanilla HTML/CSS/JS (no React dependency) to keep the bundle tiny and avoid a build step — GitHub Pages serves static files directly.

---

## V1 Feature Set

### Screen 1: Key Picker (Landing Page)
- Title: "MyJamBuddy" in Georgia, bold, gold (#d4a54a)
- Tagline: "Play along. Have fun." — 16px, subtle but readable
- No icon/logo for now (placeholder for future Noun Project acoustic guitar SVG)
- **6 common key buttons** prominent: G, C, D, A, E, F (these cover ~85% of acoustic jams)
- **"More keys" expander** for: Bb, B, C#, Eb, F#, Ab (horn/church keys)
- Common keys: larger buttons, gold border. Other keys: smaller, dimmer
- **? help button** — top left corner, 28x28px, opens help overlay
- **"Keep screen on" button** — top right corner, toggles Wake Lock API. Defaults to OFF. Label always reads "Keep screen on" — visual state (dim vs gold highlight) indicates on/off. Two-line compact layout: "Keep / screen on"

### Screen 2: Chords (Main Screen — slides in after key selection)
- **Top bar:** ? help (top left), "Key of [X]" badge (centered), "Keep screen on" (top right)
- "Key of [X]" badge is always visible. When chord highlights are active, shows "✕ clear" inline. Tapping it clears all highlights.
- **Chord grid:** 2 rows, 4 columns
  - Row 1: Root chord (I) spans 2 columns (double-wide, largest font), ii, iii
  - Row 2: IV, V, vi, vii°
  - Root chord name: 58px, other chords: 44px
  - Quality suffix (m, dim) renders smaller than note name: 34px root, 26px others, baseline-aligned
  - Nashville numbers below each chord: 20px root, 18px others
  - Color coding: Gold (#d4a54a) = major, Blue (#7ba7c4) = minor, Pink (#b07a8a) = diminished
  - Colorblind-safe: "m" and "dim" text suffixes always present alongside color
- **Tap to highlight:** Tapping a chord toggles highlight state. Highlighted chords show colored border + tinted background. Unhighlighted chords dim to ~18% opacity when any highlights are active. When no highlights active, all chords display at full opacity.
- **Info row** (below chord grid, separated by border):
  - Left: "RELATIVE MINOR" label (13px uppercase) + value (21px, blue)
  - Right: "COMMON SWAP" label (13px uppercase) + V7 chord name (21px, gold) + "for V" context
- **Bottom nav row:**
  - Left: "← keys" (tappable, returns to key picker and resets everything)
  - Center: dot indicators (● ○) showing current panel
  - Right: "progressions →" (tappable, goes to progressions panel)
- Swipe left → progressions panel. Swipe right → back to key picker (full reset).

### Screen 3: Progressions (swipe left from Chords)
- **Top bar:** "Key of [X]" badge centered (display only, no clear function needed here)
- **"Common progressions" subtitle** — 13px, italic, centered
- **3 progression cards**, each getting ~1/3 of available space:
  1. **"The 1-4-5"** — I, IV, V — "Country, folk, blues, rock"
  2. **"The Pop Song"** — I, V, vi, IV — "Thousands of hits"
  3. **"The Doo-Wop"** — I, vi, IV, V — "Stand By Me & classics"
- Each card shows: friendly name (gold), description (dim italic), Nashville numbers (small), chord names spelled out (BIG, 28px, color-coded)
- Arrow indicators (→) between chords, loop symbol (↻) on last chord
- **Bottom nav row:**
  - Left: "← chords" (tappable)
  - Center: dot indicators (○ ●)
  - Right: empty spacer for balance

### Help Overlay
- Triggered by ? button on key picker or chords screen
- Dark semi-transparent backdrop, centered card
- Covers: Pick a key, tap chords to highlight, Nashville numbers explained simply, major/minor color coding, progressions swipe, keep screen on tip
- "Got it" button closes. Tapping backdrop also closes.

---

## Music Theory Reference (for implementation)

### Diatonic Chords in Major Keys

Notes array: A, Bb, B, C, C#, D, Eb, E, F, F#, G, Ab
Display: A, B♭, B, C, C♯, D, E♭, E, F, F♯, G, A♭

Intervals from root: 0, 2, 4, 5, 7, 9, 11 (whole, whole, half, whole, whole, whole, half)

Chord qualities by scale degree:
| Degree | Nashville | Quality |
|--------|-----------|---------|
| 1      | I         | major   |
| 2      | ii        | minor   |
| 3      | iii       | minor   |
| 4      | IV        | major   |
| 5      | V         | major   |
| 6      | vi        | minor   |
| 7      | vii°      | diminished |

Relative minor = 6th degree (9 semitones up from root)
V7 = dominant 7th of the 5th degree (7 semitones up from root, add "7")

### Example: Key of G
G (I), Am (ii), Bm (iii), C (IV), D (V), Em (vi), F♯dim (vii°)
Relative minor: Em
V7: D7

---

## Design Specifications

### Color Palette
```
Background:        #141210
Surface:           #1e1c18
Accent/Gold:       #d4a54a
Accent dim:        #8a6e30
Text primary:      #ece5d8
Text secondary:    #9a917f
Text dim:          #4a4538
Major chord color: #d4a54a (gold)
Minor chord color: #7ba7c4 (blue)
Dim chord color:   #b07a8a (pink)
```

### Typography
- Title: Georgia, bold
- Chord names: Georgia, bold
- Nashville numbers: system sans-serif (-apple-system, Helvetica Neue)
- UI elements: system sans-serif
- No external font dependencies in V1

### Key Dimensions
- Max app width: 480px (centered on larger screens)
- Minimum tap target: 44px (generous for pick-holding fingers)
- Chord button padding: 18-20px vertical
- Border radius: 14px for chord buttons, 8px for UI buttons, 12px for key picker buttons

### Dark Mode
- Dark by default, no light mode toggle. Jams happen on porches, in bars, around campfires. Dark background prevents blinding glow and draws less attention.
- Subtle warm radial gradient overlay for depth: `radial-gradient(ellipse at 50% 0%, rgba(180,130,60,0.05) 0%, transparent 60%)`

---

## Navigation Model

Three-panel horizontal flow:
```
[Key Picker] ←→ [Chords] ←→ [Progressions]
```

- Swipe gestures with ~60px threshold
- Tappable nav elements at bottom of Chords and Progressions panels as alternative to swiping
- Navigating back to Key Picker resets everything (selected key, highlights)
- Picking a new key always clears previous highlights

---

## PWA Requirements

### manifest.json
- name: "MyJamBuddy"
- short_name: "JamBuddy"
- description: "Play along. Have fun."
- theme_color: #141210
- background_color: #141210
- display: standalone
- orientation: portrait
- start_url: /
- Icon: placeholder for now (simple solid color with "MJB" text, can be replaced with proper icon later)

### Service Worker
- Cache-first strategy — the entire app should work offline after first load
- Update check on each load, apply on next visit
- Cache: index.html, styles, scripts, manifest

### Wake Lock API
- Use `navigator.wakeLock.request('screen')` when toggled on
- Release on toggle off
- Handle visibility change (re-acquire when page becomes visible again)
- Graceful fallback: if Wake Lock API not supported, hide the button or show "not supported on this browser"

---

## Deployment: GitHub Pages

### Setup Steps
1. Create repo: `myjambuddy` (public)
2. Project structure:
```
/
├── index.html
├── style.css
├── app.js
├── manifest.json
├── sw.js (service worker)
├── icons/
│   ├── icon-192.png
│   └── icon-512.png
└── CNAME (contains: myjambuddy.com)
```
3. Enable GitHub Pages in repo settings → Source: main branch, root folder
4. Add CNAME file containing `myjambuddy.com`
5. In GoDaddy DNS settings:
   - Add CNAME record: `www` → `[username].github.io`
   - Add A records pointing to GitHub Pages IPs (GitHub docs has current IPs)
   - Remove any conflicting A records
6. Enable "Enforce HTTPS" in GitHub Pages settings after DNS propagates

### Update Workflow
```
# Make changes locally
# Then:
git add .
git commit -m "description of change"
git push
# GitHub Pages auto-deploys in ~60 seconds
```

---

## Future Roadmap (NOT in V1)

### V1.5: Icon & Polish
- Source proper acoustic guitar line icon from Noun Project
- PWA icons for home screen
- First-tap hint animation ("tap chords to highlight for this song" — fades after first interaction)

### V2: Capo Helper
- Given a key and a capo position, show the chord shapes you'd actually play
- Example: Key of Bb, capo 3 → play G shapes
- Natural extension of the chords screen — could be a third swipe panel or a capo toggle

### V2.5: Chord Shapes
- Tap a chord on the main screen → shows fingering diagram
- SVG-rendered fretboard (not images) — one voicing per chord, open position preferred
- Guitar and ukulele support (toggle)
- One beginner-friendly voicing only — no alternate voicings

### V3: "What Key Is This?"
- Reverse lookup: user enters 2-3 chords they hear being played
- App suggests probable key(s)
- Helps when nobody announces the key

### V3.5: Minor Keys
- Add minor key support as a toggle
- ~15% of jam songs are in minor keys

### Future Consideration: "Buy Me a Coffee" / Donate
- Simple outbound link to Stripe payment link or buymeacoffee.com
- No payment processing in the app itself
- Could go on the key picker screen, very subtle

---

## Technical Notes

- **No React in production.** The prototype is React for rapid iteration. Production should be vanilla HTML/CSS/JS to avoid a build step and keep GitHub Pages deployment simple. The app is small enough that a framework adds complexity without benefit.
- **No localStorage.** The artifact environment doesn't support it, but for production PWA, consider using localStorage to remember: last selected key, wake lock preference, whether help has been shown (for first-tap hints in V1.5).
- **Portrait orientation.** The PWA manifest locks to portrait. In-browser, the layout will compress awkwardly in landscape but we're not optimizing for it.
- **Accessibility.** Add aria-labels to all interactive elements. Chord buttons should announce chord name, quality, and Nashville number. Ensure minimum contrast ratios are met (the dark theme with gold/white text should pass WCAG AA).
- **Performance target.** First load under 100KB total. This app should feel instant.

---

## Files Included

- `myjambuddy-prototype-v11.jsx` — Latest interactive prototype (React). Use as visual/interaction reference.
- Previous versions (v1-v10) preserved for version history.
- This handoff document.
