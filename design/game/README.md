# Drafted: a walk through my work (prototype 0.7)

Prototype for review, not built into `frontend/` yet. It is one self-contained file, `drafted-game.html`: three.js
r170 loaded from jsDelivr, with procedural art and synthesised audio. There are no model, texture or sound files.
Live (private): https://claude.ai/artifact/6puxcFWhZLe9X7qHnfbjq2

History:
- 0.1–0.2 "Span": a one-button canvas game. Rejected as "not AAA".
- 0.3: top-down three.js action RPG, commit `b23bf6a`.
- 0.4: third-person action RPG, commit `13327d8`.
- 0.5: the same game inside a motherboard, fighting insect bugs, commit `ae961a7`. Rejected: too many things on
  screen, controls not refined, too annoying.
- 0.6: a rebuild around Rajat's notes. "Like Elden Ring" meant the story, not the combat: the portfolio is the story,
  told as a world to walk through. His choices: no fighting, the clean paper world of the site, and the career as the
  spine of the story. Stick figures, with real 3D depth. Commit `c825db5`.
- 0.7: a design pass on 0.6. Rajat confirmed the pace and the first-person voice.

## Decision: build it as `/play`

Rajat went with the recommendation (2026-11-28): build the walk as its own route, `/play`, linked from the home
page. The current site stays the fast read mode for recruiters, search engines and slow devices. The walk loads
three.js and its world only when someone chooses to play.

## What it is

- **A calm walk north**, about six minutes. A dashed blue route crosses a white paper plain with a faint blue grid.
  The Architect's Tower stands on the horizon the whole time, drawn as a blue construction drawing.
- **Prologue.** Three lines of narration over the empty sheet, then you are drawn in: an ink stick figure with an
  orange scarf.
- **Seven chapters, one per stretch of the career.** Each place is a blue dashed plan until you live its moment;
  then it inks itself in as solid white architecture with black outlines.

  | Chapter | Years | The place | The moment |
  |---|---|---|---|
  | I · The First Line | 2017 – 2019 | telephone poles and a desk with a ringing phone | answer the phone |
  | II · The Hall of 33,000 Cores | 2019 – 2021 | two rows of racks under an open frame | throw the main switch |
  | III · The Gatehouse | 2021 – 2022 | three gates on the route | run the test plan |
  | IV · The Lot House | 2022 – 2023 | a warehouse frame, crates, six people at desks | join the team |
  | V · The Lab Foundry | 2023 – 2025 | twelve lab benches | run Labbuild 2.0 |
  | VI · The Market That Never Sleeps | 2025 – 2026 | a plaza of 800 live bars (Tredye) | ring the opening bell |
  | VII · The Independent Quarter | 2026 – now | the wholesale house, the five doors, the stage | publish by talking, wall off the tenants, go live |

  The tower gains one inked floor per chapter. Climbing it ends the walk: the camera pulls back over everything you
  drew, two lines of narration, then the brief ("What's slowing your business down?"), the email and a contact link.
- **How the story is told** (the Elden Ring part, borrowed as structure only):
  - a place name with hairlines when you enter an area;
  - people who speak a line as you pass (subtitles, never blocking);
  - an item card for each moment, with a short description (Headset of the First Line, Kafka Ember, Row-Level Key…);
  - a chapter page after each moment: the story in first person, the real record (role, company, dates), and links
    to the case study or blog post.
- **The drafting layer** (0.7). The world reads as a sheet set:
  - every place sits on its own drawing sheet on the ground: a double border, a dimension line with its figure
    ("33,000 cores", "6 developers", "800 live streams") and a title block (chapter, title, years, sheet A-01…A-09);
  - the start has a north arrow, a scale bar and the title block of the whole set (sheet 00);
  - faint registration crosses mark the empty plain.
  All of it is blue until its place is drawn, then turns to ink.
- **The pen** (0.7). When a place is drawn, an orange line rises through it like a plotter: ink below the line,
  the blue plan above it.
- **Glints** (0.7). A small orange diamond hangs over every moment you have not lived yet; the next one is larger.
- **Footprints and birds** (0.7). Ink footprints fade behind you. Ink birds circle the tower and drift over the walk.
- **Site plan (M)** (0.7). A drawn map of the route with every place, its state (drawn, next, a plan) and where
  you stand. Travel to any place you have drawn, or back to the start. North is up on phones and to the right on
  wide screens.
- **Journal (J).** The chapters walked so far, the works, the items, how I work, skills, writing and contact. Locked
  entries show only their names. "Show everything without walking", "Read the whole file" on the title screen and
  "Skip to the portfolio" give a recruiter all of it with no walking.
- **HUD.** A compass at the top with the next stop in orange and its distance. The area name bottom left. Three
  small buttons bottom right (journal, sound, menu). Nothing else on screen.
- **Controls.**
  - Keyboard and mouse: WASD to walk (Shift runs), click the ground to walk there, hold to keep walking toward the
    pointer, drag to look, wheel to zoom, E or click a prompt to act, M site plan, J journal, Esc menu.
  - Phone: tap to walk, hold to keep walking, drag to look, pinch to zoom, tap a prompt. No on-screen stick.
  - Gamepad: left stick walks, right stick looks, A acts, Y journal, Start menu.
- **Modes.** "Watch the story" walks the whole route on autopilot; any key or tap takes over. "Chapters" jumps to
  any chapter. Progress is kept in the browser, so a visitor can continue later.
- **Accessibility.** Reduced motion skips camera moves and draw-in animations.
- **Under the hood.** Fat ink lines (`LineSegments2`), dashed blue plans that become solid pieces rising in sequence,
  then merge into a few meshes per landmark; a procedural stick-figure rig (walk, run, idle, typing, talking, phone,
  wave, rest) with a verlet scarf; PCF soft shadows; a quiet synthesised score.

## The story copy is a first draft

It is written in Rajat's voice, using only facts from the site's record and case studies. The spoken lines
(the caller, the researcher, the trader…) are illustrative, not quotes. Everything needs Rajat's edit, especially:
the Red Education line about Labbuild ("the same labs, about 90% faster"), and the chapter I call.

## Verified (headless Chromium, software WebGL at about 6 fps; no page errors in any run)

- **Watch the story**, from a fresh start, in one sitting (0.7): the prologue, all seven chapters and the three
  works, the tower, the narration and the brief. Every moment played, every place was drawn by the pen, every page
  opened and continued.
- **0.7 checks**: the pen draw-in mid-scan, the inked sheets and title blocks, glints, footprints, the site plan on
  desktop (north right) and phone (north up), and travel back to the start.
- **The ending**, through Chapters → The Architect's Tower: the climb, the roof, the pull-back over the drawn world,
  the narration, the brief, and "Keep exploring" back to the ground.
- **Desktop by hand**: title, prologue, WASD walking, the area reveal, the chapter I prompt, page and journal.
- **Phone portrait (390×844, touch)**: tap to walk, hold to keep walking, drag to look, tap a prompt, the chapter
  page and the journal; no sideways scroll. (The page needed a viewport meta tag for this; it has one now.)
- **Title** at 1100, 1280 and 1600 wide: the hero stands clear of the menu and the controls.
- **Not checked:** a real phone or GPU (frame rate), and gamepad input.

## Open questions for review

1. Name: "Drafted"?
2. The story copy: Rajat's edits, especially the Red Education and chapter I lines.
3. Next step: build `/play` into `frontend/` (lazy-loaded, the copy from the CMS rather than hardcoded).
