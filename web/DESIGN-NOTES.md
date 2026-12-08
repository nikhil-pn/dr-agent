# Design notes

## Critique of the previous site (8 Dec 2026, phone 390×844 + desktop 1440)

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

## Direction (Dr. Agent)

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
