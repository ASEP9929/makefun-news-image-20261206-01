# SPEC — news-image-20261206

## Bounty
Sum up 6 December's world news in one image. $100, top 50. Deadline 8 Dec 2026 07:00 WIB.
Program: pure Node 22, zero dependencies, no network. Writes `/output/entry.png`
(1024x1024 PNG, at most 1 MiB). Runs twice, byte-identical.

## Headlines used (all first reported on Sunday 6 December 2026, from live news search)
1. **USA — Fort Hood execution (lead):** Former US Army Maj. Nidal Hasan was executed
   by firing squad on Saturday at Fort Hood, Texas — the base where he killed 13 people
   in 2009. First US military firing-squad execution in decades.
2. **CHINA — Tunnel fire kills 26:** A lorry caught fire in the Jikeng tunnel on the
   Shenyang-Haikou expressway in Fujian province on Friday night; 26 people killed.
3. **PAKISTAN — Mine attack:** Militants stormed the Reko Diq copper mine in Balochistan;
   eight people killed, including Australian and South African nationals; hostages taken
   and an army operation under way.
4. **GULF — US jet down near Hormuz:** A US Air Force F-16 went down near the Strait of
   Hormuz on Friday; the pilot was rescued. It comes amid a US-Iran standoff and Houthi
   threats against Riyadh.
5. **UKRAINE — War toll:** Britain's spy chief said more than 600,000 Russian troops have
   been killed in the war in Ukraine.
6. **USA — White House:** President Trump named Mike Waltz as his new White House press
   secretary, starting 1 January.

## Design
Newspaper front page, 1024x1024, paper-cream background.
- Masthead band: "THE WORLD TODAY" + date strip "SUNDAY 6 DECEMBER 2026".
- Lead story (Fort Hood) with a drawn US flag and base gate.
- Two mid panels: China tunnel fire (tunnel + flames) and Pakistan mine attack
  (mountains + mine).
- Three bottom panels: Hormuz F-16 (jet + sea + parachute), Ukraine toll
  (bar chart, 600,000), White House (columns + dome, Waltz appointment).
- Every panel: kicker, headline, 2-3 lines of plain factual text, a simple drawn
  picture. All text in capitals, drawn with an in-code 5x7 bitmap font.
- Footer: "WORLD NEWS — SUNDAY 6 DECEMBER 2026".

## Rules followed
- Date named prominently and correctly; no event from before 13 Nov 2026 shown as
  6 Dec news. All six stories were reported on 6 Dec 2026.
- No hype, no speculation shown as fact; casualty figures as reported.
- Deterministic output: fixed palette, fixed layout, zlib level 9, no time/random input.
