# Ember Chain

A word game people actually want to play twice: forge an unbroken **chain of words** — every word
must begin with the last letter of your previous word — before the furnace burns each one out.

Built for [make.fun](https://make.fun)'s *Build a Word Game People Want to Play* bounty.

[![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lewismarilyn177-spec/word-game-ember-chain/rank.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/lewismarilyn177-spec/word-game-ember-chain/reward.svg)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## Play

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. Keyboard (type letters, Enter, Backspace) or mouse/touch.

## The twist

- Type a word from your 8-tile rack; **Enter** forges it.
- The chain: each word must **start with the last letter** of the word before it.
- The furnace burns: finish each word before the burn bar empties or you lose a spark (3 sparks).
- Gold tiles double a word's score; longer words score much more; chains build a multiplier.

Everything runs offline from `game/` — no network, no build step, no libraries.
