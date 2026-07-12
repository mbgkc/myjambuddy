# Changelog

## v2.4 — 2026-07-12
- Added: A/B sections — tag which chords are in each part of the song via a 2-step picker (A-B button beside Capo); the chord grid switches to stacked A and B groups. SET-based, diatonic-only, tags reset on key change, chords in both sections show in both groups. See AB-SECTIONS-PLAN-v1.md.
- Added: Help overlay entry for A-B sections.
- Changed: APP_VERSION bumped to 2.4.
- (Separate, unlinked from app: experiments/key-detector-v1/ live-key-detection prototype.)

## v2.3 — 2026-05-03
- Changed: Tagline updated to "Confidence at the jam." (was "Play along. Have fun.") on opening screen and meta description. See BRAND.md for the rationale and rejected alternatives.
- Added: BRAND.md at repo root — living doc for tagline, voice, positioning, and business-card decisions.
- Changed: APP_VERSION bumped to 2.3.

## v2.2 — 2026-05-03
- Added: Chord colors line restored to help overlay (gold = major, blue = minor, pink = diminished)
- Changed: APP_VERSION bumped to 2.2

## v2.1 — 2026-04-29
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
