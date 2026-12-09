# Design notes

## v3 critique (9 Dec 2026, Playwright at 390×844 and 1440×900 against mainnet v2)

Measured on the live v2 contract (31 drivers):

1. **Too long, everything weighted equally.** Home is 9,916 px on a phone and 6,608 px on desktop: 11 sections
   (hero, 3 beats, live stats, top drivers, runtime bars, drills, Agent ID, six levels, classes, mint terms,
   builders + safety, team) all at the same volume. No page has one clear job.
2. **Red does not read as premium** and fights the yellow; the hero alone carries 10 stickers, a speech bubble,
   a road, a car and a flag. The cartoon sticker set looks like a kids' game next to a wallet product.
3. **Tap targets under 44 px**: nav links 40–42 px, footer links 40 px, copy buttons 40 px, text links
   ("See the prompt", "See the full leaderboard") 22 px.
4. **Raw data dumped in the flow**: the 200-char enrol calldata sits open on the home page; the runtime chart
   shows five empty 0 % boxes for the 29-driver "Other" row, which reads as broken.
5. **Inconsistent components**: white cards with ink borders, a yellow mint card, a black drills card, red stat
   tiles, cream incoming cards, each with its own radius, shadow and padding.
6. **The usage is real but hidden**: 31 licensed drivers is the strongest proof the product works, yet it is a
   small number inside a red tile; there is no feed of who enrolled or when.
7. **No way to try it without an agent and an Agent ID** (judges, phone visitors).
8. No horizontal scroll was found at 390 / 1440 (kept that way).

## v3 direction

- **Palette**: near-black surfaces (#0B0E11 page, #14181E / #1E2329 cards), one accent: signal yellow #F0B90B
  (black text on yellow, 10:1), white / grey text (#EAECEF, #A3A8B4 at 7:1 on the page). Green #2EBD85 = pass,
  red #F6465D = strike only. Colours in the spirit of Binance; no Binance marks, the "unofficial" line stays.
- **Motif**: instrument cluster. Live stats are gauges, the licence is a dark card with a holographic foil,
  level numbers sit on road-line dashes. Icons are 1.75 px line icons in a soft glass tile; the mascot becomes a
  monogram emblem (Dr. in a steering-wheel ring).
- **Type**: Inter-style sans (Geist) for everything, Geist Mono for numbers / addresses. Scale 13 / 15 / 17 / 20 /
  28 / 40 / 56. Spacing on a 4 px grid: 8 / 12 / 16 / 24 / 32 / 48 / 80.
- **One component kit**: `.card` (one radius 16, one border, one shadow), `.section-head`, `.btn` (primary / ghost,
  min-height 44), `.disclose` (details) for anything long. Tokens live in `app/globals.css :root` only.
- **One job per page**: Home = what it is + proof it is used + start. /test = do it. /simulator = try it.
  /leaderboard = who passed. /convoy = find a partner. /for-dapps = integrate. /about = judge it.

## Earlier notes (v2, red sticker look)

### Critique of the previous site (8 Dec 2026, phone 390×844 + desktop 1440)

What worked: the copy is clear, the live data is honest (no mocks, real empty/loading/error states), the
type scale is tidy and the licence card is a good idea.

What did not:

1. **It looked like a fintech blog, not a driving test.** Paper + ink + serif italic is tasteful but
   forgettable. Nothing on screen says "car", "road" or "game"; a judge scrolling twenty entries would not
   remember it.
2. **No visual anchor.** The hero is a wall of 76px text next to a flat grey card. There is no character,
   no object, nothing to point at in a video.
3. **Phone nav was a horizontal chip strip** that cut off "For dApps" mid-word and pushed the hero down by
   a second row. The language toggle took the most valuable spot in the bar.
4. **Glyphs as icons**: ✓, →, ↗ and plain numbers did the job of icons; level cards were six identical boxes.
5. **One accent colour carried everything**: red was used for emphasis, the class letter, strikes and the
   CTA, so nothing stood out.
6. **The brand was hard-coded** in copy across every page ("L-Plate ..."), so a rename meant editing a
   dozen files.
7. **Long pages felt like documents**: the home page on a phone was ~6,500px of evenly weighted cards.

### Direction (Dr. Agent)

- **A mobile driving-test game**: glossy sports-car red, chunky rounded display type, a level-select road
  for the six levels, game buttons that press down, licence card that looks like a real licence.
- **Original sticker set** (`components/stickers/`): die-cut white edge, ink outline, flat fills, a glossy
  highlight, soft shadow, slight tilt. The mascot is Dr. Agent, a friendly examiner (white coat, clipboard,
  driving cap). No emoji anywhere; every icon is a sticker or a simple stroke icon.
- **Palette**: red `#D90016` (white text 5.3:1), sticker red `#E8132A`, traffic yellow `#FFC93C`
  (ink text 12:1), go-green, sky blue, asphalt `#24222A`, warm cream page `#FFF7EE`. Text on red is always
  white and bold; small red text on cream uses `#C8001A` (5.7:1).
- **Type**: Lilita One for display (game feel, one weight), Nunito for body (rounded, very legible at 15–17px),
  system CJK fonts for 中文.
- **Nav**: floating glossy pill bar with an ink edge and a hard offset shadow; on phones a round menu button
  opens a sheet that drops from the top. Language toggle lives in the footer and in the phone sheet.
- **Motion**: the car drives into the hero once, the traffic light cycles, buttons press down 3px. All of it
  is off under `prefers-reduced-motion`.
- **Brand in one file**: `lib/brand.ts`. Stickers carry no brand text, so a rename is one edit.
