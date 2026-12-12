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
    fontSize: "0.8rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.16em"
rounded:
  none: "0px"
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
  card:
    backgroundColor: "{colors.ground-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "20px"
  tile:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
  notice:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "18px 20px"
---

## Overview

Every screen is the same golden-hour pixel downtown, drawn live on a canvas (`assets/js/city.js`): dithered sky bands from dusk indigo to gold, a low sun, clouds lit from below, hazy far towers, near towers with lit windows, blinking antennas, street lamps and a passing bus. The sky and skyline hold each title; the street and the dark ground below it are where you play.

The look was guided by a screenshot of another daily game the user liked (pixel sky, letter-spaced pixel type, glowing bordered buttons) but the world is original: a city at sunset, not an ocean; a tower you build, not a depth meter; gold sign lettering, not a split-colour title.

Motion is Apple-style: springs for anything that moves (segmented control, sheets, score counters, cards), instant press feedback, and nothing that blocks input. The one stepped motion is on purpose: in Earnillion your tower climbs one floor at a time, a click per floor, slow at the start and end and fast through the middle.

## Colors

- **Ground** (`#15102A` and its steps `ground-2`…`ground-4`) is the night-side plum navy everything sits on. `outline` (`#0D0819`) is the pixel outline around every frame, tile and key.
- **Gold** (`#F6C453`) is the one accent: primary buttons, the selected segment, frames on the directory and active cards, sign lettering. `gold-hi` for small highlighted caps, `gold-lo` and `gold-deep` for bevel shadows and the sign's extrusion.
- **Ink** (`#FFF4DC`, cream) for text; `ink-2` (10.7:1 on ground) for secondary text and `ink-3` (7.1:1) for quiet labels.
- **Cash green** (`#5EE08C`) only for points gained and Earndle's correct letters. **Coral** (`#FF8A6B`) only for urgency (the last 5 seconds) and the notice pin.
- **Paper** (`#F3E6C8` with `paper-ink`) for things you pick up: Earnnections tiles and the classroom notice.
- **Group levels** in Earnnections: `level-1` cash green, `level-2` transit blue, `level-3` sunset orange, `level-4` gold. Dark ink `#1A1430` on all of them (6.7:1 or better).
- Earndle's high-contrast option swaps correct and present to orange `#FF9A4D` and blue `#6CB6FF`.
- Tower materials in Earnillion follow the coins: copper for a penny, three steps of silver for nickel, dime and quarter, gold for a loonie, gold with silver sides for a toonie.

## Typography

- **Jersey 10** for anything that reads as a sign: page titles, game names, scores, group names, the answer word. Set in gold with a plum pixel outline and a brown extrusion (`.sign`).
- **Tiny5** for everything else. It replaced Pixelify Sans because Pixelify's capital C read as an O. Tiny5 has one weight, so `font-synthesis-weight: none` stops browsers smearing fake bold; hierarchy comes from size, colour and tracking, not weight.
- Labels are uppercase Tiny5 tracked `.12em`–`.24em`. Body and prompts stay in sentence case.
- Functional text never goes below 11px.

## Layout

- Hub: a full-width city scene with the title in the sky and a "Play now" link down to the game directory; a gold-framed directory board, then one paper notice.
- Earnillion: the city fills the screen. The HUD sits at the top, your tower stands centred on the street (at 56% of the height), and the prompt and answer cards sit low, just above the answer bar, so the sky stays clear for the tower.
- Earnnections and Earndle: a short skyline strip as the top bar (title as a sign, pixel icon buttons), with the game on the dark ground below. On narrow screens the back link becomes icon-only.
- Content columns cap at 540–680px; everything works from 360px wide up to a projector.

## Elevation & Depth

Depth is pixel-built, not blurred: a 3px `outline` ring around frames, inset bevels (light top edge, dark bottom edge) on buttons, tiles and keys, and a press that moves the element down 2px. The only glow is the Start button's stepped ring (hard gold rings at 30% and 12%, no blur). Cards use one soft drop shadow so they read above the street.

## Shapes

Square corners everywhere (`border-radius: 0`). Borders are 2–3px. Icons are drawn on a 12×12 grid as SVG rects (`DEG.icon`); coins are 16×16 pixel art (`DEG.coinSVG`). No unicode or emoji icons in the interface.

## Components

- **Buttons**: `.btn` (dark, bordered), `.btn-primary` (gold), `.btn-hero` (tall, dark with a gold border and stepped glow), `.icon-btn` (dark square). All press down 2px instantly.
- **Segmented control** (`.seg`): Daily / Unlimited, with a gold block that slides on a spring.
- **Directory row** (`.dir-row`): pixel art, game name in Jersey 10, a status pill, a one-line description, Daily and Unlimited buttons.
- **Tower** (Earnillion): a canvas drawn at the city's pixel size. Each answer adds a block of floors with a bright cornice on top, each coin double the one below: penny 1, nickel 3, dime 6, quarter 12, loonie 24, toonie 48. Seven toonies (336 floors) reach a dashed "Edge of space" line. Once the roof would pass the HUD, the city slides down so the roof stays in view and dithered sky darkening to starry black fills in above. Every climb takes about the same time (0.9 s for a penny, 1.6 s for a toonie), easing in and out so big blocks rush through the middle floors. A "+N floors" sign rises above the roof when a block finishes.
- **Reveal card**: coin, coin name, your answer and points on one row, then one line of flavour and Next.
- **Tiles and keys**: paper tiles (selected = violet with a gold border), Earndle cells and keys with bevels in the state colour.
- **Sheets** and **toasts** for results, help and settings; sheets are gold-framed and dismiss with a flick.

## Do's and Don'ts

- Do keep every screen inside the one city; new screens get the canvas (`data-city`) or a skyline top bar.
- Do keep gold as the only accent and cash green only for gains.
- Do draw new icons on the 12×12 grid.
- Don't use rounded corners, blurred glows, gradient text or emoji icons.
- Don't add a label above a heading; headings stand alone with a caption under them if needed.
- Don't show pool sizes, per-round counts, best scores or day numbers; the user asked for them removed.
- Don't use the reference game's ocean, boat, depth meter, split-colour title or copy, or any other game's exact name.
