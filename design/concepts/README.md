# Three portfolio concepts (2026-12-01)

Rajat sent eight reels and asked for "a very unique portfolio… a visual treat, an experience", in three different
implementations, mixing what the reels show. Each concept is one self-contained file. All three use his own work and
record, and call him just "Rajat".

| | Concept | File | Live (private) |
|---|---|---|---|
| A | **The Comic** (first called Etched): the career as a comic book | `comic.html` | https://claude.ai/artifact/6fBvrQ7fE9h2ZKGBHsw9xN |
| B | **Studio**: the work as seven generative posters you operate | `studio.html` | https://claude.ai/artifact/3BDrMaV4WqDQ17Tmm9fu1X |
| C | **Theatre**: a night gallery seen through a window | `theatre.html` | https://claude.ai/artifact/6pnN36rn2jkjzX5YNDkon6 |

## What the reels showed

Screenshots were taken from each video (one frame every 0.5–1 s); the captions were read too.

1. **Dcvgqsuv3Rs** (setupsai): Book of Shapes, a site of generative SVG patterns. Each pattern has sliders, and any
   state becomes a printable poster.
2. **DeM4Xlhhkgu** (marcelodesignxh): "Stop designing boring hero sections". Wireframes turn into finished heroes:
   stepped cut-out shapes, curved image masks, a glowing logo reveal.
3. **De1njZtRl4t** (samanastudios): "The future of web design". A scroll-driven illustrated story (the Nootturno
   experience): red and black engraved art, one spot colour, comic-panel cuts, hold-to-pour interactions.
4. **DeRTIdJhAmf** (_fojciko): head tracking plus a gaussian-splat scene, so the screen feels like a window into a
   real room.
5. **DfIYxtGR8Vu** (ascenta.studio): "This is the future of websites". 3D product walls (sneakers, perfume) controlled
   from a phone.
6. **Dfg2T-WNP1z** (uijonah): "Most sites get looked at. Ours get played with." Only the cover frame and caption could
   be seen: Instagram asked for a login before showing the video.
7. **DeKUZvGsiDk** (motionloved): a motion reel: a dot becomes a streak of light, then a title; particle fields, a
   rippling grid, a gauge, a render queue.
8. **DfzFIF3uvxO** (bachynskyi_ui): a roundup of sites: Shopify Editions' painted scenes, 3D type, Intel|Alio,
   floating glass objects, a 3D character.

## The three concepts

**A · Etched** (reels 3, 7, 8 and the Drafted game). Eight plates, from the cover to the tower: the first line,
SahasraT, the gatehouse, the team of six, the lab foundry, the market, the independent quarter.
- Every plate is a real 3D set drawn live in engraved, hatched ink, with orange as the only colour.
- Scrolling turns the plates with comic-panel cuts: a slanted edge, a stepped edge, an iris, shutters.
- Each plate has one moment you hold to make happen (answer the phone, throw the main switch, ring the bell). It then
  turns orange, and its number counts up.
- Speech balloons sit over the people. An optional "Read aloud" uses a Claude voice.
- Update (Rajat: "why is everything hollow? It should be solid. More variations"):
  - Surfaces now have a solid tone under the lines, so nothing reads as see-through.
  - The people are solid ink, and the towers are buildings with walls, not open frames.
  - Five print styles of the same plates, switched with the buttons at the top or keys 1–5 (a Style button on
    phones; a link like `#woodcut` opens one directly):
    - **Engraving**: a solid tone plus fine hatching. The default.
    - **Woodcut**: lit wood stays paper; shadows are solid black, carved with white gouges.
    - **Risograph**: paper, a blue halftone and deep blue-ink shadows, with orange as a second ink.
    - **Ink wash**: soft grey-blue washes in steps, with ink for the darkest parts.
    - **Scratchboard**: a black board with the light scratched out of it in white.
- Update 2 (Rajat: "Ink wash is the closest. It's almost like comic book style. Why not fully make it like comic
  book style"). Etched is now a comic book; the five print styles are in git history (`f2e3d22`).
  - The art: thick, slightly wobbly ink outlines; flat colour in hard bands with Ben-Day dots in the half-tones;
    spotted solid blacks; comic skies; thick panel borders and paper gutters.
  - The lettering: Bangers for titles, sound effects and page marks; Comic Neue for yellow caption boxes and oval
    speech balloons. Plates are now pages.
  - The action: holding a moment draws focus lines toward it. Letting go fires a burst of action lines and a sound
    effect at the thing that made the noise: CLICK!, KA-CHUNK!, PASS! PASS! PASS!, MORNING!, WHIRRR!, DONNNG!, LIVE!
  - More panels: close-up insets on SahasraT (the switch), the Lab Foundry (the clock) and the Market (the bell).
  - Rajat then asked to remove the ink wash and keep the comic style. Two colourings remain (keys 1–2,
    `#colour`, `#noir`):
    - **Colour** (the default): each page has its own colourist's palette. Wood and sand for the first line, teal
      for the server hall, brick for the gatehouse, mustard for the warehouse, mint for the lab, lavender for the
      market, and peach and blue for the independent quarter.
    - **Noir**: black and white with orange.
  - Rajat: "why are there dots, almost pixelated? Can't it be smooth?" The Ben-Day dots and the paper grain are
    gone. The colour now sits in flat, anti-aliased bands (light, shade, deep shade, black). Skies are smooth
    gradients, and the scene renders with multisampling for cleaner edges.

**B · Studio** (reels 1, 2, 5, 7). The portfolio as a design tool.
- Seven posters, each a generative system drawn from one piece of work:
  - SahasraT as isometric racks;
  - Offpriced as a lot grid;
  - Staffing ops as five walled tenants with an RLS switch;
  - lucif3r as noise rings with one on air;
  - Tredye as 800 streams with divergence alerts;
  - Labbuild as a speed-up sunburst;
  - the brief as a flow field toward you.
- Sliders, four palettes, Remix, stickers to drag on, and "Export poster" (a 1500 × 2000 PNG).
- It opens like the motion reel: a dot, a streak of light, then the name.
- A phone can be the remote (reel 5), through the page's live room. Publishing with the room was blocked in this
  session, so the published copy shows "not available here" for pairing. The code is in the file.

**C · Theatre** (reels 4, 8). A dark gallery hall with six works and one empty plinth.
- The screen is a window: an off-axis camera follows the pointer (or a drag on a phone), so the hall shifts like a
  real room behind glass. That stands in for head tracking, because a published page can't use the camera.
- Spotlights, a reflective floor, dust in the light. Each exhibit wakes as you walk up.
- "Look closer" opens its label card with the case study and one control.
- The empty plinth is the brief.

## Verified (headless Chromium, software WebGL; no page errors)

- **Etched**: every plate at rest and after its hold, the cuts mid-scroll, and the phone (390 × 844).
- **Studio**: the intro, all seven posters with the pointer, a sticker drag, remix, export (the image fallback, since
  file downloads don't run outside claude.ai), the pairing dialog, and the phone layout.
- **Theatre**: the door, all seven exhibits, "look closer" on four, and the phone.
- **Not checked**: a real GPU or phone (frame rates), the Claude voice, the phone remote between two real devices.

## Concept A, latest (2026-12-01)

Rajat: "don't make it etched. Make it solid, with proper lines and shapes and objects." The file is now
`comic.html` (it was `etched.html`; same link).
- **Clean line, no etching.** Even, crisp outlines with no wobble: heavier on silhouettes, finer on inner edges.
  Colour is solid and flat, with no hatching, dots or grain.
- **Proper objects, built from parts:**
  - desks with drawer pedestals, office chairs with five-star bases, monitors on stands;
  - a desk phone with keypad, handset and cord, and a desk lamp;
  - telephone poles with crossarms and insulators;
  - server racks with doors, vents and LED rows, and an electrical panel with its lever;
  - security gates with beacons and turnstiles, fences, traffic cones;
  - pallet racking with pallets and slatted crates;
  - lab benches with PC towers, a whiteboard, a proper wall clock;
  - a cast bell on a timber stand;
  - a brick shop with a gable roof, an awning and a shop window; doors with frames, handles and steps; a stage with
    a truss, speakers and lamps;
  - a city of buildings with window grids, trees, a rooftop with a water tank, and the tower with its crown.
- Shadows keep each object's own colour (slightly cooler), with black only in the deepest shadow.

## The story, rewritten as a journey (2026-12-01)

Rajat: "You used my exact resume… I want you to read between the lines and take the users on a journey which is my
journey… without once referring to any of my work experience." The story layer now never names a company, a job
title, a year or a résumé number. Each page is a chapter named for what it felt like, with an "In which…" line.
Holding the button earns that chapter's lesson.

| Page | Chapter | In which… | Lesson |
|---|---|---|---|
| I | The Call | a stranger needs help | Listen first |
| II | The Hum | the machine is bigger than you | Nothing is small |
| III | The Gate | nothing passes untested | Trust is earned |
| IV | The Crew | you stop working alone | Write it down |
| V | The Clock | someone is always waiting | Someone is waiting |
| VI | The Flood | there is too much to watch | Build what watches |
| VII | The Workshop | you build the whole thing | Build the whole thing |
| VIII | The Next Page | the sheet is still open | (the seven lessons gathered; the brief) |

The captions are first person, about what each stretch taught. The people in the balloons speak to the moment
("Something this big can't break, can it?"), not the job. The end page lists the lessons the reader earned and
invites the brief. The work itself stays one click away ("The portfolio").

## Exactly a comic book, and pictures that match the journey (2026-12-02)

Rajat: "Why does it look pixelated? Remove any and all styles. Make it look exactly like comic book."
- One look only. The style switch, the noir colouring and their keys are gone.
- Why it looked pixelated: the ink outlines had no smoothing, and the page dropped its own resolution when the frame
  rate dipped. Now it always renders at full sharpness. The outlines are found from depth and surface angle and then
  smoothed (FXAA). Shadows no longer speckle the edges.

Rajat: "You have used a story, but why are the visuals the same as before? They do not make sense." The pages still
showed desks, server racks, security gates and warehouses. Every page is now a place on one road, drawn as a
picture of its lesson:

| Page | Chapter | The picture | What holding does |
|---|---|---|---|
| | Cover | A hilltop at dawn, a signpost, the road winding past the places to come | |
| I | The Call | Dusk; a stranger sits by a cart with a wheel off, under a street lamp | You listen; the wheel goes back on (CLUNK!); the stranger stands and lights a lantern |
| II | The Hum | A clockwork wall so big its top is out of frame; one tiny gear lies on the floor | The tiny gear goes on its pin (KA-CHUNK!), and the giant gears start to turn |
| III | The Gate | A plank bridge over a deep gorge, one plank loose, a gate on the far side | A test runs plank by plank (TAP! TAP! TAP!), the loose one is fixed, the gate opens, travellers cross |
| IV | The Crew | A campfire, six people on logs, tents, a map on an easel | The route draws itself on the map (SCRITCH!), lanterns wake along the trail, the crew walks off without you |
| V | The Clock | A platform of people waiting under a station clock | You pull the lever, the signal rises, a steam train comes in early (TOOT TOOT!) |
| VI | The Flood | A valley of streams and farms, too many to watch | Watchtowers rise by every stream; one rings when its stream swells (DING! DING!) |
| VII | The Workshop | A boat's bare ribs on a slipway by the sea | Planks go on, the mast rises, the orange sail unfurls, the boat launches (SPLASH!) and its owner takes it |
| VIII | The Next Page | The inked world ends in a torn edge; beyond, a pencil and a town still in pencil | (the lessons and the brief) |

Each page has its own sky (dawn, dusk, storm, paper). The captions were adjusted to match the pictures (a stranger at
the side of the road, a loose plank, a platform). Speech after a moment now waits until it has happened.
Checked in headless Chromium at 1280 × 800 (1× and 2×) and on a 390 × 844 phone: every page, every hold, no errors.

