# Top-10 diff & iterate-to-best notes — word game bounty (slug …1f4a2f01)

## Top-10 study
The leaderboard for this competition is under **blind rounds** (`/leaderboard` returns
`"metrics_withheld": true`, `"board": "hidden"`, `"entries": []` — verified live via API on 3 Dec 2026).
No titles, values or repo links of any entrant (ours included) are visible before the first round
(2026-12-04 10:46 WIB). Therefore the top-10 could not be enumerated; the differentiation target was
set instead against the *genre population* this bounty attracts (4,500+ entries; word bounties
overwhelmingly draw Wordle clones, anagram/Scrabble-adjacent rack games, Boggle-style letter grids,
word ladders, hangman, and typing games).

## WRITTEN DIFF — visible differences vs the genre population
1. **Concept angle nobody in the genre uses:** a *word chain* (Shiritori) core — every word must
   begin with the last letter of the previous word — combined with a *finite re-drawing rack*.
   Anagram/Wordle clones do not chain; the constraint is visible on screen at all times
   ("Chain from OASIS → your word must start with S").
2. **Visual element:** a literal *forge* art direction — molten ember palette, a burning **burn bar**
   that depletes per word, ember particle field, forged-word ledger stamped down the right edge.
   No rack/grid word game presents scoring history as an in-world physical ledger.
3. **Structure:** score history readable at a glance in screenshots (chain ledger + chain multiplier),
   and the twist is written in the how-to-play panel and restated live on the play screen.

## Variants (iterate-to-best, local rubric 0–10 each dimension)
Rubric: visual appeal / depth / originality / clarity of rules / judge-visible differentiation.

| Variant | Hook | Vis | Depth | Orig | Clarity | Diff | Total |
|---|---|---|---|---|---|---|---|
| v1 **Ember Chain** (chain-forge: Shiritori + burning rack + gold letters) | 9 | 8 | 9 | 9 | 9 | 9 | **44** |
| v2 Inkwalk (6×6 path-spelling, ink-stain decay) | 7 | 7 | 7 | 7 | 8 | 33 |
| v3 Gem Anagrams (one fixed hand, many words) | 7 | 6 | 4 | 8 | 5 | 30 |
| v4 Vowel Thief (restore stolen vowels against a timer) | 8 | 6 | 7 | 8 | 6 | 35 |

**v3 loses**: anagram-rack games are the most common genre entry — no visible differentiation.
**v2 loses**: Boggle-adjacent grid is also a crowded shape; ink mechanic is clever but the board
screenshot reads like every letter-grid entry.
**v4 is close** but shallow (one mechanic, low replay variety) and its first-round word shows too few
consonants (G__N) — clarity suffers.
**v1 wins (44/60)**: strongest twist on screen, richest scene for screenshots, real progression
(chain multiplier, gold letters, sparks), and the ledger gives the judge a visible score history.

## Refinement edits applied to v1 (each verified by re-render)
1. Sparks indicator: emoji → styled radial-gradient spark dots (emoji rendered as tofu boxes in some
   renderers — a visible defect on the cover screenshot).
2. Play screen vertically centered; focus outline removed from tiles/buttons.
3. Staged mid-round feedback line so the play screenshot shows live instruction text.
4. Chain rule + twist restated live on the play screen (clarity), ledger on screen (feedback).

## Weakest point (remaining)
The dictionary is a curated ~3,000-word common-word list embedded locally; a judge who tries a valid
but uncommon word will get "not in the lexicon". Mitigated by clear feedback text naming the miss.
