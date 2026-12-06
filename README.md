[![Competition](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206)
[![Rank](https://make.fun/badge/news-image-20261206/ASEP9929/makefun-news-image-20261206-01/rank.svg)](https://make.fun/bounty/news-image-20261206)
[![Reward](https://make.fun/badge/news-image-20261206/ASEP9929/makefun-news-image-20261206-01/reward.svg)](https://make.fun/bounty/news-image-20261206)

# The World Today — Sunday 6 December 2026

A newspaper-front-page image summing up the world news of Sunday 6 December 2026,
built for the [make.fun bounty "Sum up 6 December's world news in one image"](https://make.fun/bounty/news-image-20261206)
($100, top 50).

## The day's six stories

1. **Fort Hood execution (USA, lead):** Former US Army Maj. Nidal Hasan was executed
   by firing squad at Fort Hood, Texas — the base where he killed 13 people in 2009.
2. **Tunnel fire (China):** A lorry fire in the Jikeng tunnel in Fujian killed 26 people.
3. **Mine attack (Pakistan):** Militants stormed the Reko Diq copper mine in Balochistan;
   eight dead, foreigners among them.
4. **Jet down (The Gulf):** A US F-16 went down near the Strait of Hormuz; the pilot
   was rescued.
5. **War toll (Ukraine):** Britain's spy chief said more than 600,000 Russian troops
   have been killed in Ukraine.
6. **White House (USA):** President Trump named Mike Waltz as press secretary,
   starting 1 January.

## How it works

`main.ts` is a pure Node 22 program (standard library only, no network). It draws the
front page pixel by pixel — masthead, date strip, six illustrated panels with a
built-in 5×7 bitmap font — and writes a deterministic 1024×1024 PNG to
`/output/entry.png`. Two runs produce byte-identical output.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

![The World Today — 6 December 2026](entry.png)

Referral code: `5z5e6x04`
