# Daily Earn Games

Four quick browser games about earning money, made for a Grade 12 BC financial-literacy class. Each one has a **Daily** puzzle that's the same for everyone and an **Unlimited ∞** mode that keeps dealing new rounds.

| Game | How it plays | Pool |
|---|---|---|
| **Rare Coin** | Answer a prompt with something few people would say. Rarer answers mint bigger coins (penny → toonie). | 43 prompts, ~1,300 answers |
| **Common Cents** | Same prompts, opposite goal: name the most popular answer and climb from intern to CEO. | 43 prompts |
| **Four Figures** | Sort 16 money words into four hidden groups of four. Four mistakes allowed. | 26 puzzles |
| **Fiver** | Guess the five-letter money word in six tries. Each answer comes with a short definition. | 111 words |

Play it at **https://cyclonedraco.github.io/dailyearngames/**

## Playing as a class

- Split into groups of 3–4 with one device per group.
- Everyone gets the same Daily puzzles, so groups can compare scores at the end.
- Rare Coin and Common Cents use the same prompts but reward opposite answers, which is a good starting point for discussing why some answers are common.

## How it works

- Plain HTML, CSS and JavaScript with no build step and no dependencies. It runs as-is on GitHub Pages.
- Daily puzzles change at local midnight. Daily #1 is 11 December 2026.
- Progress, streaks and settings are saved in the browser (`localStorage`). Nothing is sent anywhere.
- Unlimited mode cycles through the whole pool without repeats before reshuffling.
- Motion uses interruptible springs (damping ratio + response).
- Sounds are synthesized with Web Audio.
- The games respect *reduce motion*, *reduce transparency*, *increase contrast* and dark mode. Fiver also has a high-contrast colour option.

```
index.html            hub
rare/ common/         survey games (shared engine: assets/js/survey.js)
groups/               Four Figures
word/                 Fiver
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
- Fiver accepts guesses from a public-domain dictionary (Webster's Second International, via `/usr/share/dict/words`), with simple plurals and past tenses added.

## Originality

These games borrow familiar puzzle mechanics, but the names, art, colours, puzzles, prompts and code are all original to this project. It's a non-commercial classroom project and isn't affiliated with any other game.
