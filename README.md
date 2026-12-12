# Where did my $20 go? Activity

Three quick browser games about earning money, made for a Grade 12 BC financial-literacy class. Each one has a **Daily** puzzle that's the same for everyone and an **Unlimited ∞** mode that keeps dealing new rounds.

| Game | How it plays | Pool |
|---|---|---|
| **Earnillion** | Answer a prompt with something few people would say. Rarer answers earn bigger coins (penny to toonie) and add more floors to your tower. | 43 prompts, ~1,300 answers |
| **Earnnections** | Sort 16 money words into four hidden groups of four. Four mistakes allowed. | 26 puzzles |
| **Earndle** | Guess the five-letter money word in six tries. Each answer comes with a short definition. | 111 words |

Play it at **https://cyclonedraco.github.io/dailyearngames/**

## Playing as a class

- Split into groups of 3–4 with one device per group.
- Everyone gets the same Daily puzzles, so groups can compare scores at the end.
- Earnillion is a good starting point for discussing why some answers are common and others almost nobody thinks of.

## How it works

- Plain HTML, CSS and JavaScript with no build step and no dependencies. It runs as-is on GitHub Pages.
- Daily puzzles change at local midnight.
- Progress, streaks and settings are saved in the browser (`localStorage`). Nothing is sent anywhere.
- Unlimited mode cycles through the whole pool without repeats before reshuffling.
- Motion uses interruptible springs (damping ratio + response).
- Sounds are synthesized with Web Audio.
- The games respect *reduce motion*, *reduce transparency* and *increase contrast*. Earndle also has a high-contrast colour option.

## Look

Every screen is set in one golden-hour pixel city, drawn live on a canvas: dithered sky, low sun, skyline with lit windows, street lamps and a passing bus. In Earnillion your own tower stands in the middle of the street and climbs floor by floor with each answer. Type is Jersey 10 (titles) and Tiny5 (everything else), both from Google Fonts. Design notes live in `DESIGN.md`.

```
index.html            hub
rare/                 Earnillion (survey engine: assets/js/survey.js)
groups/               Earnnections
word/                 Earndle
data/                 prompts, groups, answer words, guess dictionary
assets/css, assets/js shared design system (base.css, core.js) + per-game files
```

To run it locally, serve the folder with any static server, for example `python3 -m http.server`, and open `http://localhost:8000`.

## Content notes

- BC and Canadian figures were checked in December 2026. They include:
  - BC minimum wage of $18.25/hr (from June 1, 2026)
  - CPP at 5.95% on earnings between $3,500 and $74,600
  - EI at 1.63%
  - the April 30 filing deadline
  - the removal of the consumer carbon tax on April 1, 2025
- Survey "rarity" numbers are editorial estimates of how often a typical Grade 12 student would give each answer. They are not real poll results.
- Earndle accepts guesses from a public-domain dictionary (Webster's Second International, via `/usr/share/dict/words`), with simple plurals and past tenses added.

## Originality

These games borrow familiar puzzle mechanics, but the names, art, colours, puzzles, prompts and code are all original to this project. It's a non-commercial classroom project and isn't affiliated with any other game.
