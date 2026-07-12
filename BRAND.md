# MyJamBuddy — Brand Notes

Living document for marketing/brand decisions that aren't code but shouldn't get lost. Update when a decision is made; keep the rationale, not just the conclusion.

---

## Tagline

**"Confidence at the jam."**

Locked 2026-04-29. Replaces the V1 placeholder ("Play along. Have fun.").

### Why this phrase

- **Adds something the wordmark can't carry alone.** "MyJamBuddy" is a *role* (the buddy you bring along); the tagline is the *outcome* (confidence). Together they answer both "what is this?" and "what does it do for me?"
- **Calm, declarative, understated.** Doesn't sell or shout. Pairs with the gold-serif wordmark and the corkscrew design philosophy (deepen one job, don't broaden scope).
- **Cadence lands on "jam."** "Confidence at the JAM" ends on the audience-defining word — that's where the energy should sit.

### Rejected alternatives (with reasons, so we don't re-litigate)

| Phrase | Why not |
|---|---|
| "Jam with confidence." | Cliché pattern (`[verb] with confidence` — shop with, travel with, drive with). Worn-in language the brain skips. |
| "Your friend at the jam." | Redundant — the wordmark "MyJamBuddy" already means *your buddy at the jam*. Wastes the tagline slot. |
| "A jammer's best friend." | Same `[X]'s best friend` cliché pattern. Also names the audience explicitly, which the context already does. |
| "Play along. Have fun." (V1) | Generic — could apply to any music app. Doesn't promise an outcome or signal who it's for. |

---

## Voice & Positioning

- **Audience:**
  - *Free tier:* beginner jammers in bluegrass / country / folk-type contexts where chord progressions are typically 4–5 chords. Guitar and ukulele primarily.
  - *Paid tier (working description, expected to refine):* jammers in "highly listening" jam-based environments — ear-driven players who follow along by listening, regardless of skill level. Some intermediate-to-advanced folk-leaning players fit; some casual players don't if they're chart-dependent.
- **Not the audience:** chart-readers — players who want a song spelled out measure-by-measure. iReal Pro serves them well in jazz / jazz-adjacent contexts; MJB is positioned somewhere else.
- **Emotional outcome we're selling:** confidence — specifically, helping someone keep up at a jam circle without panic.
- **Tone:** calm, generous, friendly. Not promotional. Not condescending. Not theory-flavored.
- **Don't:** add feature lists, music-note decorations, or "scan me!" energy on any surface. The simplicity is the point. Anything added to "make up for" minimalism cheapens it.

---

## Product principle: Reference, not roadmap

MJB is a reference, not a roadmap. The use moment looks like this: someone in a jam circle calls a song. The user opens MJB, taps a few chords for that song or section, and now has something to relax against and listen against. The job is lowering jam anxiety enough to engage with the music — not telling the player what to play.

Source line (from 2026-05-09 swing-jam reflection):

> Tap a few of these things when someone calls it out. Now you have it as a reference. So relax a little. And listen and play.

This principle is the "say no" filter for new features. Anything that turns the app from reference into roadmap is wrong, even if technically useful.

### Non-overlap with iReal Pro

iReal Pro is a measure-by-measure chart tool oriented toward jazz / jazz-adjacent players. MJB explicitly does not aim at that audience and does not compete on that ground. No iReal Pro integration. Different use moment, different user, different product category.

Origin: `JAM-NOTES-2026-05-09-SWING.md`.

---

## Positioning cut: During the jam, not woodshedding

*Added 2026-07-12, from the competitive-scan debrief (see `fable-proposal/04-competitive-scan.md`).*

**"Woodshedding"** is jammers' own term for solo practice — backing tracks, drilling songs, building proficiency *before* you go to a jam. MJB is not a woodshedding tool. MJB serves the person **during the jam**: the mid-song, three-second glance.

This is the cleanest cut through the competitive landscape, because most "jam" apps serve the same humans on a different day:

- **Woodshedding tools (not competitors, regardless of audience overlap):** backing-track and practice apps — Strum Machine, Grass, Guitar Jam Tracks, and everything song-drilling. They help before the jam.
- **Chart tools (already excluded):** iReal Pro et al. — see the non-overlap section above.
- **What's left — the during-the-jam glance — is unowned.** Field observation (Madelyn, many regional jams plus the Walnut Valley Festival at Winfield): no one visibly uses a chord app mid-jam. That's the moment MJB is built for.

### How to use this cut

- **Feature filter**, alongside "reference, not roadmap": if a proposed feature helps someone woodshed rather than helps them during the jam, it's off-mission — even if technically adjacent.
- **Differentiation frame** for any store listing or marketing surface: MJB is not positioned against practice apps, it's positioned in the moment they all leave empty.

---

## Where the tagline appears

- **App opening screen** — below the wordmark on the key picker (currently shows V1 placeholder; needs update — tracked in handoff doc series)
- **Meta description in `index.html`** — currently references the V1 phrase; should update to match
- **Business cards / promo materials** — front of card, below the wordmark, generous spacing
- **Future marketing surfaces** — any place the brand surfaces, the tagline pairs with the wordmark

---

## Business Card Design (decided 2026-04-29)

Settled layout for the first run of promo cards:

- **Front:** MyJamBuddy wordmark (gold serif, large) + "Confidence at the jam." tagline below. Generous spacing. No QR. No decorative flourishes.
- **Back:** small wordmark echo at top + `myjambuddy.com` (centered, prominent). Nothing else.
- **Stock/color:** dark warm card with gold typography preferred; cream-with-dark-and-gold acceptable on budget; B&W single-sided as a quick low-cost test option.
- **No QR code** — we deliberately removed it. The URL is short enough that the friction of typing it is near zero, and a giant QR fights the calm-confidence tone.
- **Italic for tagline on B&W cards** — typographic differentiation when color isn't available.

### Why no back-of-card sentence

We considered adding one short line on the back ("free chord & progression reference for jam sessions" or warmer alternatives) and rejected it. The wordmark + tagline on the front already communicate *what* and *why*; restating dilutes. A back with just the URL has gravitas — identity on the front, destination on the back.

---

## Reference

Decision chat: 2026-04-29 (Claude Code session `ef3587a5-b843-4c2c-8e21-b3bde25ca1fa`, working directory `~/claude-code-projects`). Full reasoning preserved in that session if you ever need to revisit the alternatives or rationale in depth.
