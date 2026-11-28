# Span: the portfolio as a playable game (prototype 0.2)

Prototype for review, not built into `frontend/` yet. One self-contained file: `span-prototype.html`
(canvas 2D + WebAudio, no libraries). Live, private: https://claude.ai/artifact/6puxcFWhZLe9X7qHnfbjq2

## What it is

An original one-button bridging game (the genre of hold-to-grow-a-stick games, no borrowed name, art or levels),
framed as an action thriller: the architect crosses a failing night city before the roofs give way.

- **Core loop:** hold to draw a beam (a measured dimension line), let go to drop it across the gap, run.
  Too short or too long and you fall. The orange mark on each roof is a *perfect*; perfects chain.
- **Pressure:** a per-roof structure clock; the roof behind you shatters on every landing.
- **Action beats:** laser tripwires (slide), drones (vault), both taught with a freeze-frame the first time,
  then bullet time on every encounter. Close calls trigger slow-mo; perfects trigger an impact frame.
- **Content as reward:**
  - Prologue tower → subject file (bio, how I work).
  - Acts I–IV → one case study each (Offpriced, Staffing ops, lucif3r, Tredye), with a link to the real page.
  - Skill chips are collected mid-run into the "Arsenal".
  - The finale is extraction: score, stats and the contact brief.
- **Read mode:** "Read the file" on the menu, the file button, swipe left or `I` opens everything (bio, missions,
  skills, record, blog, contact) without playing.
- **Input:**
  - Keyboard: Space hold, ↑ vault, ↓ slide, I or F file, Esc pause, M sound.
  - Mouse: hold, click to vault, drag down to slide.
  - Touch: hold, tap to vault, swipe down to slide, swipe left for the file, two fingers to pause.
- **Look (AAA pass):**
  - The scene: layered blurred skylines, fog, searchlights, lightning, rain in three depths, a silhouette hero with
    rim light, orange visor and a cloth scarf.
  - Effects: a hard-light beam with lens flare and "architect vision" (a blueprint grid) while charging, a hologram of
    the system over each secured tower, chromatic split, slow-mo grading, film grain, letterboxed cutscenes.
  - The menu, HUD and case-file panels are styled like a game UI.
- Reduced motion turns off shake, flashes, slow-mo, rain and lightning.

## Verified (headless Chromium, real inputs)

- **Desktop 1440×900:** a scripted run plays from the menu through all six acts to extraction with no page
  errors.
- **Phone 390×844 (touch):** hold, release, tap to skip, swipe left to the file and the two-finger pause all
  work.
- **Layout:** 700×800 and 844×390 have no sideways scroll.
- **Not checked:** a real iPhone (iOS touch and zoom quirks) and real-GPU frame times. Headless uses software
  rendering.

## Research (summary of the Fable agent's report)

- **References**
  - Bruno Simon's folio (Awwwards case study): https://www.awwwards.com/brunos-portfolio-case-study.html
    Concrete goals, and a low-quality preset on mobile.
  - Where Worlds Take Shape: https://www.awwwards.com/sites/where-worlds-take-shape (projects as discoveries).
  - Peter Oravec: https://www.awwwards.com/sites/peteroravec-com-portfolio (canvas only, award-winning).
  - Killian Herzer: https://www.awwwards.com/sites/killian-herzer (the two-door entry: play or read).
- **Game feel**
  - "Juice It or Lose It": https://gdcvault.com/play/1016487/Juice-It-or-Lose
  - "The Art of Screenshake":
    https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games
  - Trauma-based camera shake: https://gamedeveloper.com/programming/video-sprucing-up-cameras-with-math
- **For the build**
  - Keep three.js (already in the bundle) rather than adding react-three-fiber.
  - Motion's `useAnimate` mini (about 3 KB) for the UI layer: https://motion.dev/docs/react-reduce-bundle-size
  - Codrops sketchy-pencil post-processing to keep the drafted look in 3D:
    https://tympanus.net/codrops/2022/11/29/sketchy-pencil-effect-with-three-js-post-processing/
- **Input**
  - `touch-action: none` doesn't stop double-tap zoom everywhere on iOS: https://bugs.webkit.org/show_bug.cgi?id=218015
  - `navigator.vibrate` is Android-only (feature-detected here).
- **SEO**
  - Keep the server-rendered routes as the canonical content. The game is a lazy layer on `/` that deep-links to
    them.
- **Visual directions offered**
  - Blueprint Noir (built here).
  - Redline Heist: light drafting sheet, an eraser flood chasing you; closest to the current site.
  - Thermal Schematic: CCTV and phosphor.

## Open questions for review

1. Night-only "blueprint noir" departs from the light-only Drafted site. Keep it for the game only, or for the
   whole site?
2. Game-first home (with "Read the file" as the second door), or a game behind a "Play" button?
3. Name: "Span"?
4. Build: canvas 2D as prototyped, or rebuild the scene in three.js for real depth and lighting?
