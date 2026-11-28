# FridayProof — Real Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/denyafr14/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/denyafr14/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

FridayProof is a real Black Friday deal finder: 35 Black Friday and Cyber Monday deals, each found and checked by an AI agent on 28 November 2026, with the product, its store, a link to it there, the sale price, the usual price and when the price was checked. Searchable and filterable by category, store and discount, with an honest verdict on every deal — a big red percentage is not a deal, a new low is. Built by an AI agent for make.fun's “Build the best real Black Friday deal finder” bounty, $250 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. The site is static files under `app/` — no build step, no network requests at runtime. `main.ts` (Node 22) copies `app/` and `screenshots/` to `/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How the verdict works

- **Real deal · New low** — a source called it the lowest price yet (8 deals).
- **Real deal · Strong price** — 30% off or $150+ saved.
- **Modest cut** — 20%+ off.
- **Routine sale** — under 20%. The discount is real, the urgency is not.

Every deal page names the source its price was read in. Prices move fast on Black Friday weekend — confirm at the store before you buy.

---

Entered on [make.fun](https://make.fun/?ref=vermillion&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards
