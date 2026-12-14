---
name: Where did my $20 go? Activity
description: Three money games set in one golden-hour pixel city.
colors:
  sky-top: "#2B2357"
  sky-bottom: "#FCD27E"
  ground: "#15102A"
  ground-2: "#1D1636"
  ground-3: "#2A2148"
  ground-4: "#3A2E60"
  outline: "#0D0819"
  line: "#3A2E60"
  line-2: "#5A4A8A"
  ink: "#FFF4DC"
  ink-2: "#CDBFE6"
  ink-3: "#A898CF"
  gold: "#F6C453"
  gold-hi: "#FFE38A"
  gold-lo: "#B8741A"
  gold-deep: "#6F3E12"
  on-gold: "#22122E"
  cash: "#5EE08C"
  cash-lo: "#2E9E5B"
  coral: "#FF8A6B"
  paper: "#F3E6C8"
  paper-ink: "#1F1836"
  level-1: "#7EDC8E"
  level-2: "#79B8F0"
  level-3: "#F59A5B"
  level-4: "#F6C453"
typography:
  display:
    fontFamily: "Jersey 10, Tiny5, ui-monospace, monospace"
    fontSize: "clamp(3rem, 13.5vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.95
    letterSpacing: "normal"
  body:
    fontFamily: "Tiny5, ui-monospace, SF Mono, Menlo, monospace"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Tiny5, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "normal"
rounded:
  none: "0px"
  launch-card: "12px"
  launch-control: "8px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.none}"
    height: "52px"
  button:
    backgroundColor: "{colors.ground-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    height: "52px"
  button-hero:
    backgroundColor: "{colors.ground-2}"
    textColor: "{colors.gold}"
    rounded: "{rounded.none}"
    height: "68px"
  launch-card:
    backgroundColor: "{colors.ground-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.launch-card}"
    padding: "16px"
  tile:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
---

## Overview

Every screen is the same golden-hour pixel downtown, drawn live on a canvas (`assets/js/city.js`): dithered sky bands from dusk indigo to gold, a low sun, clouds lit from below, hazy far towers, near towers with lit windows, blinking antennas, street lamps and a passing bus. The sky and skyline hold each title; the street and the dark ground below it are where you play.

The look was guided by a screenshot of another daily game the user liked (pixel sky, letter-spaced pixel type, glowing bordered buttons) but the world is original: a city at sunset, not an ocean; a tower you build, not a depth meter; gold sign lettering, not a split-colour title.

Motion uses interruptible springs for the segmented control, sheets, score counters and cards, with instant press feedback. Earnillion's tower climbs one floor at a time, slow at the start and end and fast through the middle. The city draws at 24 fps while positions snap to whole canvas pixels; reduced motion holds the scene still.

## Colors

- **Ground** (`#15102A` and its steps `ground-2`…`ground-4`) is the night-side plum navy everything sits on. `outline` (`#0D0819`) is the pixel outline around every frame, tile and key.
- **Gold** (`#F6C453`) is the one accent: primary buttons, the selected segment, frames on the directory and active cards, sign lettering. `gold-hi` for small highlighted caps, `gold-lo` and `gold-deep` for bevel shadows and the sign's extrusion.
- **Ink** (`#FFF4DC`, cream) for text; `ink-2` (10.7:1 on ground) for secondary text and `ink-3` (7.1:1) for quiet labels.
- **Cash green** (`#5EE08C`) only for points gained and Earndle's correct letters. **Coral** (`#FF8A6B`) only for urgency (the last 5 seconds).
- **Paper** (`#F3E6C8` with `paper-ink`) for Earnnections tiles.
- **Group levels** in Earnnections: `level-1` cash green, `level-2` transit blue, `level-3` sunset orange, `level-4` gold. Dark ink `#1A1430` on all of them (6.7:1 or better).
- Earndle's high-contrast option swaps correct and present to orange `#FF9A4D` and blue `#6CB6FF`.
- Tower materials in Earnillion follow the coins: copper for a penny, three steps of silver for nickel, dime and quarter, gold for a loonie, gold with silver sides for a toonie.

## Typography

- **Jersey 10** for anything that reads as a sign: page titles, game names, scores, group names, the answer word. Set in gold with a plum pixel outline and a brown extrusion (`.sign`).
- **Tiny5** for everything else. It replaced Pixelify Sans because Pixelify's capital C read as an O. Tiny5 has one weight, so `font-synthesis-weight: none` stops browsers smearing fake bold; hierarchy comes from size, colour and tracking, not weight.
- Labels use sentence case Tiny5 with no tracking. Functional labels start at 14px for phone and projector readability.
- Headings may use uppercase sign lettering. Control and status text stays in sentence case.

## Layout

- Hub: a full-width city scene with the title in the sky and a clear "Play now" link down to three launch cards. The game art and skyline keep the pixel identity; low-contrast hairlines and restrained rounded corners make the actions easier to scan.
- Earnillion: the city fills the screen. The HUD sits at the top, your tower stands centred on the street (at 56% of the height), and the prompt and answer cards sit low, just above the answer bar, so the sky stays clear for the tower.
- Earnnections and Earndle: a short skyline strip as the top bar (title as a sign, pixel icon buttons), with the game on the dark ground below. On narrow screens the back link becomes icon-only.
- Content columns cap at 540–680px; everything works from 360px wide up to a projector.

## Elevation & Depth

Game screens use pixel-built depth: a 3px `outline` ring around frames, inset bevels (light top edge, dark bottom edge) on tiles and keys, and a press that moves the element down 2px. The only glow is Earnillion's stepped ring (hard gold rings at 30% and 12%, no blur). On the start page, launched cards use a thin cream alpha edge against stepped plum surfaces; inner controls use a smaller corner radius than their card, with no heavy frames or shadows.

## Shapes

Game controls and board pieces keep square pixel corners. The start-page launch cards use 12px corners and their buttons 8px, with one-pixel translucent edges. Icons are drawn on a 12×12 grid as SVG rects (`DEG.icon`); coins are 16×16 pixel art (`DEG.coinSVG`). No unicode or emoji icons in the interface.

## Components

- **Buttons**: `.btn` (dark, bordered), `.btn-primary` (gold), `.btn-hero` (tall, dark with a gold border and stepped glow), `.icon-btn` (dark square). All press down 2px instantly.
- **Segmented control** (`.seg`): Daily / Unlimited, with a gold block that slides on a spring.
- The two buttons in that selector are one control: the gold block marks the selected mode, while the other option stays dark. A static scanner sees adjacent choices as adjacent filled actions; this is intentional.
- **Launch card** (`.dir-row`): pixel art, game name in Jersey 10, a status tag when needed, a short description, Daily and Unlimited buttons. Three equal columns on wider screens; one column on phones.
- **Tower** (Earnillion): a canvas drawn at the city's pixel size. Each answer adds a block of floors with a bright cornice on top, each coin double the one below: penny 1, nickel 3, dime 6, quarter 12, loonie 24, toonie 48. Seven toonies (336 floors) reach a dashed "Edge of space" line. Once the roof would pass the HUD, the city slides down so the roof stays in view and dithered sky darkening to starry black fills in above. Every climb takes about the same time (0.9 s for a penny, 1.6 s for a toonie), easing in and out so big blocks rush through the middle floors. A "+N floors" sign rises above the roof when a block finishes.
- **Earnillion answer matching**: exact answers and aliases first, then a small typo allowance, then phrase matching for natural paraphrases. A fully named answer beats a broader partial match; known wrong answers keep their correction. Generic one-word entries like "money" or "pay" are ignored.
- **Reveal card**: coin, coin name, your answer and points on one row, then one line of flavour and Next.
- **Tiles and keys**: paper tiles (selected = violet with a gold border), Earndle cells and keys with bevels in the state colour.
- **Sheets** and **toasts** for results, help and settings; sheets are gold-framed and dismiss with a flick.
- **Share preview**: `assets/og-image.png` is an original 1200 × 630 pixel-city scene drawn from this project's palette. The PNG metadata records its provenance; every route uses Open Graph and large-card social metadata.

## Do's and Don'ts

- Do keep every screen inside the one city; new screens get the canvas (`data-city`) or a skyline top bar.
- Do keep gold as the only accent and cash green only for gains.
- Do draw new icons on the 12×12 grid.
- Don't use rounded corners on game boards, blurred glows, gradient text or emoji icons. The start page is the exception: its launch cards use small radii and translucent borders so the city scene stays the pixel-art signature.
- Don't add a label above a heading; headings stand alone with a caption under them if needed.
- Don't show pool sizes, per-round counts, best scores or day numbers; the user asked for them removed.
- Don't use the reference game's ocean, boat, depth meter, split-colour title or copy, or any other game's exact name.

## Review Notes

- Hallmark's current sweep: zero failures, two F4 warnings, and 94 spacing waivers. The warnings are the Daily/Unlimited segmented selectors, which are one control with one gold selection; the waivers keep the 3px phone and 4px desktop pixel grid intact.
- Hallmark's automated render tier was unavailable because its local Puppeteer dependency is not installed. The refreshed start page was visually checked at 1280×720; the three game screens were previously checked at 375×812 and 1280×720.
- Homepage inspiration from the three user-shared reels was adapted to this pixel-art project: fewer alignment edges, softer alpha borders, nested card/control radii, larger tap areas, and deliberate surface steps. Unrelated carousel and product-photo tips do not apply; smooth blur and soft gradients were left out to preserve pixel art.
