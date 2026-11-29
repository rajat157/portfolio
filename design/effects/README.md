# Effects Lab

Ten web effects from Charles Liu's reel "10 website effects that don't feel like AI slop"
(Instagram, 28 Nov 2026), each rebuilt from scratch in the Drafted language with Rajat's own work as the material.
They are our own implementations of each technique: no code, art or layouts from the sites that inspired them.
One self-contained file, `effects-lab.html` (three.js r170 from jsDelivr, the rest hand-written).
Live (private): https://claude.ai/artifact/17ucxYgcj2oMdZNo1s4u8j

| # | Effect | Seen on | Here |
|---|---|---|---|
| 01 | Liquid cursor reveal | Lando Norris | A fluid sim stirs the blue plan of the name and a tower; the inked drawing shows through with an ink outline, then the plan flows back. |
| 02 | 3D page flythrough | Shopify Editions | The home page laid flat as a blueprint floor; scrolling flies over it as the case studies stand up out of the page; it ends on an overview of the whole page. |
| 03 | Object click momentum | Lusion | A floating drafting kit (set squares, pencils, erasers, scale rulers) with sphere physics; the cursor knocks pieces; a click throws them and swaps the palette. |
| 04 | Particle disintegration | igloo.inc | The Drafted stick figure as 120,000 graphite grains (50,000 on phones) on a drafting disc; the cursor's trail scatters them into blue dust, and they pull back together. |
| 05 | Genie scroll | Synchronized | The work and the record as cards that pinch toward the edges like a window into the dock, harder the faster you scroll, snapping back when you stop. |
| 06 | 3D product flip | Mana | A drawing tube spins as you scroll; mid-turn, with the label facing away, it swaps to the next case study. |
| 07 | Hyperspace tunnel | Outpace | A tunnel lined with the work, the years and the stack; scroll hard and the walls stretch to warp speed. |
| 08 | Clip-path reveal | Metalab | "I build the whole thing" around a single drawn line that opens into a slit, then into the full home page. |
| 09 | Cylinder carousel | Offbrand | Ten cards bent around one giant tilted cylinder; drag or scroll to turn, hover to lift, click to bring a card round. |
| 10 | Agentic build | Sahir Veerancheri | Eight agents with their own cursors build the home page from an empty sheet: select, place, type, colour. |

Navigation: the numbers bottom right, ← →, or keys 1–0. Each effect builds its own scene when opened and disposes
it when you leave.

Verified in headless Chromium with software WebGL: every effect on desktop (1280×800) with pointer, wheel and click,
and on a phone (390×844, touch swipes and drags); no page errors and no sideways scroll. Not checked on a real GPU
or phone, so frame rates (02, 04 and 07 are the heaviest) are unknown.
