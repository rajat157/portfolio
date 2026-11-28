# Drafted: the portfolio as a third-person action RPG (prototype 0.4)

Prototype for review, not built into `frontend/` yet. It is one self-contained file, `drafted-game.html`: three.js
r170 loaded from jsDelivr, with procedural art and synthesised audio. There are no model, texture or sound files.
Live (private): https://claude.ai/artifact/6puxcFWhZLe9X7qHnfbjq2

History:
- 0.1–0.2 "Span": a one-button canvas game. Rejected as "not AAA".
- 0.3: top-down three.js RPG, commit `b23bf6a`.
- 0.4: the third-person pivot Rajat asked for ("like Elden Ring, the camera and the gameplay"). It borrows genre
  mechanics only: no names, characters, art or levels.

## What it is

- **World.**
  - A hub, "the drafting table", with gates to four districts, one per case study. The core opens when all four
    stand.
  - Legacy, a black monolith with orange cracks, sits on the northern horizon.
  - Each district's skyline is drawn as blue dashed plans and rises into white models when you win it.
- **Camera.**
  - Over the shoulder; the mouse looks (click to capture the mouse), and the right thumb looks on phones.
  - Lock-on frames you and the target. It pulls in against walls, and cutscenes are letterboxed.
- **Combat.**
  - Stamina drives attacks, rolls and sprint.
  - Strikes chain three hits. A heavy charges while held.
  - Rolls have invulnerability frames. With no direction you backstep instead.
  - Every enemy has poise. Breaking an elite's posture opens a finisher.
  - Hotfix is a limited heal, refilled at drafting tables.
  - Skills unlock per district: Load Test (ground slam), Extrude (a wall that blocks shots and stuns chargers),
    Deploy (a turret), and Freeze Frame. Freeze Frame slows the world, turns it into a line drawing, and lands
    every queued hit at once.
- **Death and progress.**
  - Ink is the currency enemies drop.
  - When you fall you respawn at the last drafting table, and your ink stays where you fell until you go back for it.
  - Drafting tables also level you up: you pay ink and pick one of three skill cards named after real tech
    (Kafka, Redis, Row-Level Security…). Each card has a "used in" line from the portfolio.
  - Each death also recovers one entry from the career record.
- **Districts.** Each one has its own objective and a mini-boss with a name card:

  | District | Objective | Mini-boss |
  |---|---|---|
  | Offpriced | escort the lot convoy | The Backlog |
  | Staffing ops | close five portals before lockdown | Root Account |
  | lucif3r | hold a live stage with pyro cues and a crowd meter | Dead Air |
  | Tredye | break three nodes while data lanes surge | Flash Crash |

  The core is Legacy, in three phases: beams and cones, then the floor collapses, then it hunts you, ending in a
  forced Freeze Frame finisher. Winning ends on the contact brief.
- **Content as reward.**
  - Each won district gives a case-file sheet (problem, built, result, stack) with a link to the real case study.
  - The subject file is pinned to the hub table.
  - "Read the file" (menu, HUD, pause) shows everything without playing, and "Skip to the portfolio" is on the
    title screen.
- **Modes.**
  - "Watch it play itself": an autopilot plays the whole run. Any key or tap takes over.
  - "Districts" jumps straight to any district.
- **Input.**
  - Keyboard and mouse.
  - Touch: a floating stick, look-drag and a button cluster.
  - Gamepad (standard mapping).
- **Accessibility.** Reduced motion cuts shake, flashes and slow-mo.

## Verified (headless Chromium, software WebGL at about 6 fps)

- **Clean runs (no page errors):**
  - Watch mode: tutorial ambush, Offpriced (escort and mini-boss), the hub reveal, then into Staffing ops.
  - District runs: Offpriced, lucif3r, and the Legacy boss (phases 1–2).
  - Deaths drop the ink and respawn at the table with checkpoint progress kept.
- **Phone portrait and landscape:** the HUD, stick and buttons all render, with no sideways scroll.
  - Two phone bugs fixed along the way. The page went blank, because the `.touch` class on `<body>` matched the
    touch-layer rule. And taps never clicked, because of the same class in a `closest()` check. The 0.3 build had
    both.
- **Not checked:** a real phone or GPU, and the full run end to end in one sitting (too slow in software
  rendering).

## Research (two Fable agent reports, 2026-11-28)

- **Game design:**
  - Hades (dash as the core verb; story advances on failure).
  - Sifu (posture bar into a finisher).
  - Hyper Light Drifter (dash doubles as dodge and gap-closer).
  - Brawl Stars and Wild Rift (floating stick; tap a skill to auto-aim).
  - Tunic (manual pages as the knowledge reward).
  - Returnal (projectile readability).
  - Feel numbers: hit-stop 3–12 frames, trauma-squared shake, a 150 ms input buffer.
  - Sources: https://gdcvault.com/play/1023146/Math-for-Game-Programmers-Juicing ·
    https://www.unrealengine.com/en-US/developer-interviews/old-boy-john-wick-sifu-the-design-of-a-pak-mei-master ·
    https://gamedeveloper.com/design/how-supergiant-weaves-narrative-rewards-into-i-hades-i-cycle-of-perpetual-death
- **three.js:**
  - The Lost Storm, an open-source isometric ARPG
    (https://github.com/marginsystems/the-lost-storm): telegraph decals and a dithered camera cutaway.
  - Bruno Simon's folio (instancing, mobile presets).
  - Messenger and Igloo Inc (abeto).
  - Recipe: r170 `EffectComposer` + `UnrealBloomPass` + `OutputPass` (Neutral tone mapping keeps the brand
    orange), `EdgesGeometry` ink lines, PCFSoft shadows, and one combined grade pass.

## Open questions for review

1. Is the third-person feel right: camera distance, lock-on, roll timing, difficulty?
2. Hub-first, or open straight into the first district?
3. Building it for real: a separate `/play` route with the current site as the read mode, or the game as the home
   page?
4. Name: "Drafted"?
