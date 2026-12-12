# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Grade 12 students in a British Columbia financial-literacy lesson, plus the teacher who runs it. Students play on their own phones (portrait, touch) and on school laptops or Chromebooks (keyboard and trackpad). The teacher also projects games on the classroom screen, so key text has to read from the back of the room.

## Product Purpose
Four short daily puzzle games about earning money (jobs, paycheques, deductions, banking, budgets). They make the lesson's vocabulary and BC facts stick through play. Success means a class can play a round in a few minutes, compare results, and talk about why answers scored the way they did.

## Positioning
Every game uses earning-money content written for BC students in 2026 (minimum wage, CPP/EI, BC banks and credit unions, youth employment rules). The two survey games share one prompt pool but reward opposite answers (rare vs. popular), which gives the class a built-in discussion.

## Operating Context
- Played in class in groups of 3–4 per device, or alone on phones.
- Everyone gets the same Daily puzzles (new at local midnight); Unlimited deals fresh rounds from each pool without repeats.
- Progress, streaks and stats live in each browser's localStorage. There are no accounts and no server.
- Results are shared as plain text and emoji grids.

## Capabilities and Constraints
- Static site on GitHub Pages (CycloneDraco/dailyearngames): vanilla JS, no build step.
- Games:
  - **Earnillion:** rarest answer wins; every answer adds floors to your tower, more for rarer answers.
  - **Earnnections:** sort 16 words into 4 groups.
  - **Earndle:** guess a 5-letter word in 6 tries.
- Each game has Daily and Unlimited modes.
- Pool sizes: survey prompts under 50 (currently 43), 26 group puzzles, 111 Earndle words.
- Games must not recreate any existing game's name, art, layout or colour scheme. Mechanics are shared genre conventions; names and look are original.

## Brand Commitments
- Names: site title "Where did my $20 go? Activity" (renamed from Daily Earn Games, 2026-12-12); games Earnillion (renamed from Rare Coin at the user's request, 2026-12-12), Earnnections (renamed from Four Figures), Earndle (renamed from Fiver). The user asked (2026-12-12) to rename them Krillion, Connections and Wordle; declined, because using another game's exact name makes it a copy of that game. The user then chose their own money puns (Earnillion, Earnnections, Earndle), which are new words and were accepted.
- Common Cents was removed at the user's request (2026-12-12). The hub's "Numbers worth knowing" note was also removed.
- The user asked (2026-12-12) for a retro pixel-art look guided by a screenshot of another daily game: a pixel sky scene, letter-spaced pixel type, glowing bordered buttons. The world must stay original. The user chose a golden-hour pixel city skyline. In Earnillion your own tower stands on the street and climbs floor by floor, more floors for rarer answers (the user asked for no character on the roof, and no "rarest on the board" list after answers).
- The user asked for Apple-style fluid motion: springs, instant press feedback, interruptible sheets.

## Evidence on Hand
- Content: data/prompts.js, data/groups.js, data/words.js, data/dict.js.
- Rarity and popularity figures are editorial estimates, not poll results. Never present them as survey data.

## Product Principles
- A full round fits in a few minutes of class time.
- Facts are BC-specific and current. Uncertain facts are left out, not guessed.
- Same Daily for everyone, so the class can compare results.
- Readable at arm's length on a phone and from the back of a classroom.

## Accessibility & Inclusion
Respect reduced motion, reduced transparency and higher contrast. Earndle keeps a high-contrast colour option. Everything must be playable by keyboard as well as touch.
