# Drafted: the portfolio as a third-person action RPG inside a motherboard (prototype 0.5)

Prototype for review, not built into `frontend/` yet. It is one self-contained file, `drafted-game.html`: three.js
r170 loaded from jsDelivr, with procedural art and synthesised audio. There are no model, texture or sound files.
Live (private): https://claude.ai/artifact/6puxcFWhZLe9X7qHnfbjq2

History:
- 0.1–0.2 "Span": a one-button canvas game. Rejected as "not AAA".
- 0.3: top-down three.js RPG, commit `b23bf6a`.
- 0.4: the third-person pivot Rajat asked for ("like Elden Ring, the camera and the gameplay"), commit `13327d8`.
  It borrows genre mechanics only: no names, characters, art or levels.
- 0.5: "like we are inside the motherboard and we are fighting off bugs". Same game, new world: you are bug-sized on
  a circuit board, and the enemies are insects. A Detail switch (high or low) lets you compare a busy board with a
  calm one.

## What it is

- **World: inside a motherboard.**
  - The floor is a white solder-mask board: blue and graphite trace bundles, copper pours, vias, part footprints
    with reference marks (U12, C40, R7…), silk-screen text (DDR5_CH_A, PCIE_X16) and data pulses running the traces.
  - Buildings are components: chips with pins and part numbers, capacitors with a polarity stripe, heat sinks with
    fins, RAM sticks, inductors and small SMD parts. Giant capacitors stand on the horizon.
  - A hub, "the chipset", with gates to four sectors, one per case study (PCIe, Memory, Display, Network). The CPU
    socket opens when all four are patched.
  - Legacy, a black monolith with orange cracks, sits on the northern horizon.
  - Each sector is drawn as blue dashed plans and rises into real components when you win it.
  - Rest points are debug headers (a JTAG pin header with a status light). The packet you escort in Sector 01 is a
    glass data packet on rails.
- **Bugs.** Every enemy is an insect: black shell, glowing orange spots, walking legs with a tripod gait.
  - Swarmer: a beetle with mandibles. Firewall: an armoured rhino beetle behind a metal shield.
  - Regression: a hovering wasp whose glowing proboscis is the sniper beam. Leak: a tick swollen with a glowing sac.
  - Fork: a moth queen with eye-spot wings, circled by eggs that hatch into swarmers.
  - The mini-bosses are giant stag beetles with pincers and an exposed core on the back.
- **Detail switch** (title menu and pause): high draws the full board; low halves the trace and part density, drops
  labels, pins and the smaller bug parts, and uses a smaller floor texture. Switching rebuilds the area.
- **Camera.**
  - Over the shoulder; the mouse looks (click to capture the mouse), and the right thumb looks on phones.
  - Lock-on frames you and the target. It pulls in against walls, and cutscenes are letterboxed.
- **Combat.**
  - Stamina drives attacks, rolls and sprint.
  - Strikes chain three hits. A heavy charges while held.
  - Rolls have invulnerability frames. With no direction you backstep instead.
  - Every enemy has poise. Breaking an elite's posture opens a finisher.
  - Hotfix is a limited heal, refilled at debug headers.
  - Skills unlock per sector: Load Test (ground slam), Extrude (a wall that blocks shots and stuns chargers),
    Deploy (a turret), and Freeze Frame. Freeze Frame slows the world, turns it into a line drawing, and lands
    every queued hit at once.
- **Death and progress.**
  - Bits are the currency bugs drop.
  - When you fall you respawn at the last debug header, and your bits stay where you fell until you go back for it.
  - Debug headers also level you up: you pay bits and pick one of three skill cards named after real tech
    (Kafka, Redis, Row-Level Security…). Each card has a "used in" line from the portfolio.
  - Each death also recovers one entry from the career record.
- **Sectors.** Each one has its own objective and a mini-boss with a name card:

  | Sector | Objective | Mini-boss |
  |---|---|---|
  | Offpriced | escort the lot convoy | The Backlog |
  | Staffing ops | close five portals before lockdown | Root Account |
  | lucif3r | hold a live stage with pyro cues and a crowd meter | Dead Air |
  | Tredye | break three nodes while data lanes surge | Flash Crash |

  The CPU socket holds Legacy, in three phases: beams and cones, then the floor collapses, then it hunts you, ending in a
  forced Freeze Frame finisher. Winning ends on the contact brief.
- **Content as reward.**
  - Each won sector gives a case-file sheet (problem, built, result, stack) with a link to the real case study.
  - The subject file is flashed to the hub's debug header.
  - "Read the file" (menu, HUD, pause) shows everything without playing, and "Skip to the portfolio" is on the
    title screen.
- **Modes.**
  - "Watch it play itself": an autopilot plays the whole run. Any key or tap takes over.
  - "Sectors" jumps straight to any sector.
- **Input.**
  - Keyboard and mouse.
  - Touch: a floating stick, look-drag and a button cluster.
  - Gamepad (standard mapping).
- **Accessibility.** Reduced motion cuts shake, flashes and slow-mo.

## Verified (headless Chromium, software WebGL at about 6 fps)

- **0.5 (motherboard), no page errors in any run:**
  - Title, hub, walk and fight on desktop; the prompt reads "Rest at the debug header".
  - A gallery of all six bugs, at high and low detail (low drops antennae, mandibles, labels and pins).
  - The Detail switch on the title screen rebuilds the scene live.
  - Watch mode: the tutorial ambush, then Sector 01 escort to the mini-boss.
  - Sector 02: the autopilot used to fight the portal spawns and never stand in a circle. It now holds the circle
    and rolls through attacks inside it: 3 of 5 portals in one slow software run, with progress kept over a death.
  - Phone portrait (390×844): touch HUD, stick, look drag and all nine buttons.
- **0.4 (same game code), still valid:** Offpriced, lucif3r and the Legacy boss (phases 1–2) runs; deaths drop
  the currency and respawn at the rest point with checkpoint progress kept; phone landscape.
- **Not checked:** a real phone or GPU (frame rate with many bugs on screen), and the full run end to end in one
  sitting (too slow in software rendering).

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
2. Hub-first, or open straight into the first sector?
3. Building it for real: a separate `/play` route with the current site as the read mode, or the game as the home
   page?
4. Name: "Drafted"? (It now plays inside a motherboard.)
5. Detail: high or low as the default? Or keep the switch?
