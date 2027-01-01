# Three-day trial built around choices

- The owner called the live game "just click and click without thinking". This
  trial at `/coba/` tests another day structure. It is not part of the live game,
  reads and writes no save, and is not available offline.
- One goal (new shoes, Rp90.000), three days, two to four questions a day. No
  amount is suggested. Each result says what happened and why.
- 2000 simulated runs for each plan. Shoes bought: most cakes and always the
  first button 14%, random 7%, best money plan 98% but never close to the child.
  Best plan for both shoes and child: 63%. Always six cakes and the last button
  still gets the shoes in 54%, without the child.
- `npm test`: 136/136. Trial browser tests: 2/2. Screenshots at 810x252 and
  640x320 were inspected.
- Not finished: the full browser suite. The computer stopped during the offline
  and readability tests; the five that had ended had passed. The game's own
  source files did not change.
- Publish: after `npm run build`, run
  `npx vite build --config vite.coba.config.ts`, because the first one empties `dist`.
- Not tested: whether a person has to think, and a real phone.

# Optional customer requests

- From the second review in GAME_REVIEW.md, step 3. The owner approved it.
- From day 2, up to two customers each morning ask for something while Mama is
  at the stall. The player picks one of three. A right pick earns Rp1.000.
- A wrong pick, a skipped request and a slow answer cost nothing. A test compares
  a player who skips with one who does nothing: the same sales and money. Selling
  stays automatic, so the GDD rule about minigames still holds.
- Four regulars each like one thing for cakes and one for rice. After a right pick
  the person only says "as usual". After a mistake the person explains again.
- 100 simulated stories: answering everything correctly gives 156 tips (median)
  and final funds of Rp749.200, not Rp592.800. No plan lost.
- Saves from before this change load and start with no known regulars.
- `npm test`: 130/130. `npx playwright test --workers=1`: 65/65 (19.4 minutes).
- Screenshots at 810x252 and 640x320 were inspected. At 810x252 the request
  covers the lower part of Mama.
- Not tested: whether a person finds it fun, and a real phone.

# A calmer home menu

- From the second review in GAME_REVIEW.md, problem 5.
- The home menu shows one status line, the forecast and the decisions. Health and
  closeness get a line only when something is wrong. Goals, money and family news
  are in three folds, and only one opens at a time.
- At 870x400 and 640x320 the closed menu fits without a scroll. At 810x252 the
  folds need a scroll.
- The market and the warung use the same status line. The rest did not change.
- When a task ends as the child wakes up, the message now shows both results.
  Before, the child's message replaced the result of the task.
- `npm test`: 123/123. `npx playwright test --workers=1`: 62/63 (16.4 minutes).
  The failure showed the message problem above. After that change every test file
  ran again in two parts: 30/30 and 33/33.
- Screenshots of the menu and its folds were inspected at two sizes.
- Not tested: whether a person finds the menu easier, and a real phone.

# Quick repairs and visible results

- From the second review in GAME_REVIEW.md, steps 1 and 2.
- The story starts with six ingredients and Rp76.000, not none and Rp100.000. The
  value is the same. A script that follows the tutorial sold 6 of 6 on day 1 (3
  of 6 before). In 30 simulated stories day 1 always sold at least 5.
- Menus remember the last amount on this device, up to what Mama can do now. The
  same script needs 19 taps on days 4 to 6 (29 before) and 30 to 32 seconds.
- The child has 40 evening lines. One school level has five good and four hard
  lines, so a line does not repeat on consecutive days.
- "Main lagi" shows only when the story is over. Starting again is in Jeda.
- Cooking: steam, a stirring Mama and a smooth sky. Selling: hopping customers,
  short praise and coins. A good talk: hearts. "Reduce motion" keeps only words
  and hearts, without movement.
- First screenshots showed very large bubbles, caused by an old style rule. The
  tests had passed. The rule clash was fixed, and a size check was added.
- `npm test`: 123/123. `npx playwright test --workers=1`: 58/63 (13.7 minutes).
  Four failures expected the old first day. One did not close the welcome pages
  of a new game. All five were corrected and passed. The game code did not change
  after the full run.
- Speed: 15.9 and 16.5 FPS, old version 16.5 and 15.9, under the processor limit
  of this computer. One sample in the full run was 6.2 FPS; a repeat gave 15.8.
- Not tested: whether a person finds it more fun, and a real phone.

# Later school years: news, orders and family goals

- From school year 5, one evening each year brings news that needs an answer.
  Twelve items: eight decisions and four orders. Fast-forward stops there.
  Orders and two decisions need Mama's own warung.
- Help may use savings, but the working reserve must remain. News comes before
  the warung opening, so its cost cannot make an invalid save.
- Orders of 8 to 14 portions pay Rp10.000 each, before 10.00 the next morning.
  A missed order costs 2 reputation. The first version (up to 16 portions before
  09.00) could not be done without stock from the day before, so it was changed.
- Three family goals: laptop Rp240.000 (year 10), house repair Rp280.000 (year 9)
  and capital for the child Rp400.000 (year 13).
- 100 simulated stories per plan, median final funds: no goals Rp573.600, all
  orders Rp710.400, all help Rp221.600, all goals with help and orders Rp69.200.
  A player who cooks first delivers all four orders. One who talks and cooks
  extra portions first misses 2.5 of 4. No plan lost.
- Known: a player who buys every small goal usually cannot afford the capital.
  Only a player who saves for it buys it, on about day 67.
- `npm test`: 121/121. `npx playwright test --workers=1`: 59/60 (14.3 minutes).
  The failed test expected 5 goals in the list, not 8. It was corrected and
  passed. The game code did not change after the full run.
- Screenshots of the news, order, goals, village and ending were inspected.
- Not tested: whether a person finds the news interesting, and a real phone.

# Goals to save for, and useful preparation

- From GAME_REVIEW.md, problem 3: little to buy after about day 10.
- Prepared ingredients now go into the pan first. Each saves 2 energy and 10
  minutes the next morning, up to 60 minutes. Six cost 200 minutes and 24 energy
  raw, 140 minutes and 12 energy prepared.
- Four new things: desk Rp72.000, bicycle Rp80.000, warung table Rp60.000 and
  chicken Rp180.000. Each changes a rule and appears in the village.
- 100 simulated stories per plan. A player who wants everything buys the desk on
  about day 7, the bicycle on day 15, the table on day 30 and the chicken on day
  39 (medians). That player opens the warung on day 26, not day 10, and pays for
  0.9 better schools, not 2.2.
- A slow player who bought small things first never opened the warung. The evening
  summary therefore names the warung as the first goal.
- Money still grew without a use after about day 40. The section above addresses it.
- `npm test`: 116/116. `npx playwright test --workers=1`: 54/56 (13.6 minutes).
  Both failed tests expected raw ingredients to be used first. They were
  corrected and passed. The game code did not change after the full run.
- Screenshots of the goal list and the village were inspected.

# Real choices: price, work and the child

- From GAME_REVIEW.md, problems 1 and 2. The high price always won, and time
  with the child had almost no cost.
- Price now follows the day. Cheap earns most in rain, normal on usual days and
  high on busy days (200 mornings each, ten portions, in `tests/events.test.ts`).
  A high price on another day lowers reputation. The warung menu says so.
- One big day in each school year asks Mama to stay three hours, from the start
  of the selling day. The evening before announces it. Fast-forward stops there.
- Saying "not now" to the child takes no time now. It took 140 minutes before.
- 100 simulated stories for each plan, with sensible prices: going to every big
  day ended with a median of Rp573.600 and 78 good jobs. Skipping them gave
  Rp821.600 and 69. Never spending time with the child gave Rp1.059.200 and 45.
- Always high with ten portions now loses 98 of 100 stories. It won before.
- The ending recalls the first and last big days. Older saves load without them.
- `npm test`: 114/114. `npx playwright test --workers=1`: 53/54 (13.3 minutes).
  The failed test expected fast-forward to pass a big day. It was corrected, and
  all tests in `story.spec.ts` passed again. The game code did not change after
  the full run.
- "Siapkan besok" gave no benefit here. The section above fixes it.
- Not tested: whether a person finds these choices interesting.

# Morning warung, guided first days and a calmer play screen

- Found by a player: the warung could open in the dark, a new player did not
  know what to do, and rarely used buttons filled the top left corner.
- The warung now sells from 06.00 to 12.00 in every mode and closes by itself.
  The market closes at 18.00. Mama cannot cook food that would be ready after
  closing time. Older saves with a warung open at night load with it closed.
- Quiet-hour demand rose (normal price: 0.36 to 0.58 chance of a sale per ten
  minutes), because the selling day is two hours shorter. In 60 simulated
  stories with a warung and free schools, the median final money was Rp556.400
  (Rp552.400 before). With better schools it was Rp256.400 (Rp248.400 before).
- A player who only follows the hints finishes two days with a profit in 90
  simulated games (30 seeds in three modes).
- `tests/e2e/tutorial.spec.ts`: a new player finishes the first day by using the
  marked buttons. Skip, turn on again and a new game are also tested.
- `npm test`: 110/110. `npx playwright test --workers=1`: 51/51 (15.7 minutes).
- Frame rate, old and new version in turn, three runs each: 12.4 to 13.4 FPS
  before, 13.0 to 13.9 FPS now. This is a software renderer with a processor
  limit, not a phone.
- Not tested: a real phone, or a person who has never seen the game.

# Readable menus, fullscreen and upright play

- Found by a player on a real phone: the dark menu buttons had dark green text
  on dark green (contrast 1.0), since M1. Earlier tests read the page text, not
  the colours.
- `tests/e2e/readable.spec.ts` now opens the main menus at 870 x 400, 810 x 252
  and 640 x 320. It checks text contrast, cut-off labels, and that the exit, the
  main actions and all three answers to the child can be tapped at once. It
  failed on the old style.
- New: a fullscreen button, and a cover button for an upright phone that asks
  for fullscreen and a sideways screen. A real phone was not used to test them.
- `npx playwright test --workers=1`: 49/49 passed. After that, only the compact
  layout for short screens changed, and the five tests in this file passed again.
- Screenshots of the main menus at phone sizes were inspected.

# Phase 4 browser check

- `npx playwright test --workers=1` through the processor guard: 44/44 passed
  in Chrome (9.4 minutes). This covers the guide, sound button, growing child
  and village visuals, whose sections below say "not checked on screen".
- The first run had 40 passes and 4 failures. The 3-core limit makes the game
  slower. Three tests now allow for that: a later minute after the skipped
  wait, two instead of one game minute for taps after a pause, and a 90-second
  limit for the energy test. The fourth, for stall sales, passed unchanged.
- Real screenshots at 844 x 390 and 640 x 320 were inspected. Fixed: the hint
  covered building names, the offline message covered the hint, and the window
  glow had the wrong colour.
- Speed with software drawing and the 3-core limit: 21.0 FPS before the
  visuals, 15.0 after, and 16.4 with fewer and simpler shapes. Speed with a
  real graphics chip was not measured.
- Not checked: how the music and effects sound to a person.

# Village visuals

- The light follows the clock, with lamps and windows lit at night. New
  details: rice fields, palms, banana plants, laundry, crates, flags, roof
  patterns, three hens and up to three customers while something can be sold.
  Mama has an apron and moves her arms. Small movements stop when the device
  asks for less motion.
- Mama can no longer walk into the gaps between buildings, where the new
  objects stand. Older saves from there still load.
- Type checking, the build and `npm test` passed: 107/107.
- The real village code ran on Babylon's `NullEngine`. A script drew its
  geometry and approximated the light for night, dawn, day and dusk, and those
  pictures were inspected.
- The village grew from 31 to 68 meshes and from about 19,000 to 32,000
  triangles. The effect on real FPS was not measured.
- The whole game ran in Node with a simulated page (jsdom) and no drawing. All
  three scenarios played three days through the real buttons and joystick,
  with zero errors. It covered hints, waiting, sound, sleep and fast-forward.
- **The real game screen was not checked.** The browser tests have not run
  since the story pacing work.

# The child grows up

- The child gets taller every school year and wears red for SD, blue for SMP,
  grey for SMA and everyday clothes at university. The separate scenarios
  keep a year-4 child.
- Type checking, the build and `npm test` passed: 103/103.
- The village code ran on Babylon's `NullEngine`, which draws nothing. It built
  all 16 ages with a constant 31 meshes, so old children are removed.
- The shapes and colours were inspected in a drawing made with a small script,
  beside a simplified house and Mama. **The real game screen was not checked.**
  One browser test was added and has not run.

# Sound and music

- One original 46-second pentatonic loop and nine effects, all made in code.
  The effects are for shopping, cooking, the child, opening, a sale, closing,
  low energy, night and morning. There are no audio files.
- The **Suara / Senyap** button turns all sound off and keeps the choice.
  Sound starts after the first touch and stops when the page is hidden.
- Type checking, the build and `npm test` passed: 101/101. Tests check the
  audio data for clipping, gaps and clicks, one sound per event, and the mute
  logic with a fake audio device.
- Making the music took 82 ms once on this computer. It uses 4.1 MB of memory.
- **Not checked on screen, not heard by a person.** One browser test was added
  for the button and has not run.

# First-day guide

- On day one, a short hint under the top bar suggests the next step. It covers
  shopping, cooking, the child, selling and sleep, in all three scenarios.
- Type checking, the build and `npm test` passed: 97/97. A test player who
  follows only the hints finishes day one with a profit for 90 families.
- **Not checked on screen.** One browser test was added for the hint text and
  its position, but no browser test has run on this change. Browser runs are
  paused on this computer because of sudden shutdowns.

# Story pacing

- Before the change, a script played 20 story days in Chrome. Days played by
  hand took 42–94 seconds, about 62% of it waiting. The child repeated one
  line, and cash rose on all hand-played days.
- Changes: skip-wait button, 26 child conversations, school news first in the
  summary, costs by school level, fewer customers at a new stall, selling
  until 14.00, and a Rp120.000 warung price with a Rp40.000 reserve.
- Type checking and `npm test` passed: 95/95. Tests compare the skipped wait
  with the running clock, and fast-forward with the same direct actions.
- `npm run test:e2e -- --workers=1`: 41/41 passed in Chrome, eight for the story.
- Balance probe, 150 families per play style. Six or nine portions a day:
  0 and 1 failed. Twelve a day: 12 failed. Late cooking: 41 failed. Supplying
  Nenek all 16 years, or working every second day: 0 failed.
- Test player with Nenek, 40 families: free schools never failed. Choosing
  every better school it could afford failed 13 times.
- Not measured: the time per day after the change, and human enjoyment.
  The second Chrome playtest did not run, because the computer lost power as
  it started. Chrome leaves the processor limit of the `heavy` guard.

# M12–M13 — Household costs, recovery and health

- Tested an isolated copy of the staged files to exclude concurrent work.
  Type checking and production build passed. The main bundle still triggers
  the size warning (1,159 kB minified). All 57 unit tests passed.
- Chrome: 22/22 village tests passed, including day-two payment and reload.
  The severe illness test initially failed to open the treatment panel.
  After enabling automatic expansion for severe and critical illness, both
  household tests passed on rerun. They verify savings withdrawal, treatment
  cost, time, health and persistence after reload.
- Version 4 validates the household ledger and reconciles cash separately
  from stock purchases and maker proceeds. Versions 1–3 start with an empty
  ledger. No retroactive charges apply to completed days.
- Temporary costs and thresholds are in `src/config/household.ts`. Day one
  has no scheduled bills. Missed rent and education appear in the summary;
  no debt accrues. Terminal failure remains deferred to M15.

# M11 — Cakes at Mama’s warung

- Type checking and the production build passed. The main bundle still
  triggers the size warning (1,152 kB minified).
- `npm test`: 62/62 passed in the shared workspace. Four M11 tests cover
  mixed sales, zero sales, sell-out, duplicate actions, overnight balances,
  invalid records and migration from snapshots 1 and 2 to 3.
- `npm run test:e2e -- -g 'mixed sales|sell only while'`: 2/2 passed.
  Chrome verified meal sales and a mixed sale, closing, reload before
  payment, return of three cakes and reload after payment.
- Trial rules: accept one tray of four at the warung from 06:00 until
  noon. Each sale reserves Rp1,000 for the maker and adds Rp250 to cash.
  Meal prices do not change cake prices. Close the stall to pay and
  return leftovers in one action. Unsettled trays carry forward without
  further sales and block new deliveries until settled.

# M10 — Mama supplies cakes to Nenek

- Type checking and production build passed. Vite still warns about the
  main bundle (1,150 kB minified, 280 kB gzip).
- `npm test`: 43/43 passed. Tests covered ingredient costs, role checks,
  no demand, partial sales, sell-out, unattended sales, pause, duplicate
  delivery and settlement, unpaid balances, migration and invalid data.
- `npm run test:e2e`: 21/21 passed. Chrome switched scenarios, bought
  two ingredients for Rp8.000, baked and delivered two cakes, and restored
  a pending Rp6.400 payment after one sale. Collection raised cash from
  Rp92.000 to Rp98.400. Reload prevented a second collection. The original
  warung still had Rp100.000.
- Temporary rules: one delivery of all available cakes per day. One paid
  ingredient per cake. Baking uses the cooking time and energy schedule.
  Prices use the three current tiers. Mama receives 80% of sold value.
  Delivery locks the price. Collection ends sales. Sleep ends any active
  batch and carries only unpaid earnings forward. No income from leftovers.
  The same demand model runs at Nenek's counter without Mama's attendance.
- Version 2 separates the two starting scenarios by local record key.
  Version 1 loads as the warung scenario. No automatic story transition.

# M9 — Local save, autosave and resume

- Type checking and production build passed. The main bundle warning remains
  (1,145 kB minified, 279 kB gzip). A production Chrome session at 640 × 320
  cooked one portion and reloaded with five ingredients, one portion and
  Rp100.000.
- `npm test`: 37/37 passed. Snapshot tests verified partial minutes,
  demand state, service progress, dialogue, day boundaries, invalid data,
  and rejection of stale menu actions.
- `npm run test:e2e`: 20/20 passed. Chrome restored purchases, cooked
  portions, prices, revenue, manual pause, the summary and the next day.
  A simulated quota exception retained the prior save. An unsupported
  version stayed blocked across reloads. A competing tab received a
  conflict warning. Restart required confirmation.
- One version-1 IndexedDB record per origin. Compare revision and replace
  in a single transaction. Save after actions, sales and day transitions,
  on manual pause, every five active seconds and on interruption when
  possible. The last write can be lost if the page closes before commit.
  Retry via the save button. Menus, held input and accelerated speed reset.
  Invalid saves block startup to preserve data. No migration from unknown
  versions or backup recovery yet. M16 covers portable backups.

# M8 — Consecutive days in memory

- Type checking and production build passed. Vite still warns about
  the main bundle (1,141 kB minified, 277 kB gzip).
- `npm test`: 34/34 passed. Verified overnight recovery, health and
  relationship carryover, daily reset, stale actions, interrupted and
  repeated continuation, and starting with zero cash and energy.
- `npm run test:e2e`: 16/16 passed. Chrome continued a trading session
  through day three. Day two began with Rp108.000, five ingredients,
  two prepared units and a close relationship. Two unsold portions earned
  no cash and cleared on day three. Verified a single canvas, new dialogue
  opportunity, skipped day, double activation and fresh restart.
  An initial stale clock reading after preparation was fixed by updating
  the display immediately after actions.
- Temporary rules: sleep restores 12 energy per hour until 03:00, rounded
  down and capped at 100. It clears partial fatigue and preserves health.
  Leftovers go to the household with no cash or expense adjustment. The
  price and demand sequence persist. The stall closes and daily sales,
  partial service time, spending, rest and conversation eligibility reset.
  Reload still discards the session. The same child scene repeats daily.

# Phase 1 afternoon pacing

Temporary timings replace the shopping and preparation values below:
120 game minutes per market trip plus five per unit, and 120 minutes
per preparation batch plus ten per unit. Both actions resolve immediately.
These costs include travel and setup within the activity. Small batches
therefore cost more time per unit. Sales, prices and early sleep are unchanged.

Cook six, sell out, rest one hour, buy six and prepare one unit. The core
test ran 1,000 seeds per tier without walking time. All 3,000 runs completed
the routine after noon. The player can still skip activities or sleep sooner.

| Tier | Median | 95th percentile | One Chrome run |
|---|---:|---:|---:|
| Murah | 12:50 | 13:00 | 12:51 |
| Normal | 13:00 | 14:30 | 13:19 |
| Mahal | 14:20 | 17:00 | 14:26 |

The Chrome routes used the production build before the notification fix.
The first browser suite found that a morning reminder could replace the
low-energy warning after shopping. Both now appear together. The final
suite verified both messages, menu durations and an afternoon finish.
All 33 unit tests and 15 E2E tests passed. Type checking and build passed;
the main bundle warning remains (1,139 kB minified, 277 kB gzip).

# Phase 1 tuning pass

These temporary settings supersede earlier timing and demand fixtures.
Cooking takes 170 minutes per batch plus five per portion. Shopping takes
60 minutes per trip plus two per unit. Preparation takes 45 minutes per
batch plus three per unit. No activity is mandatory. The 06:00–07:00
conversation overlaps the 06:00–07:30 breakfast rush. Starting a reply
before 07:00 is enough. Missing it leaves the relationship unchanged.
The clock returns to normal speed when the conversation becomes available.

Demand uses a fresh seed per browser session. Each staffed ten-minute
interval draws once using the price and time at its end. Price changes
do not reroll the draw. E2E uses seed 3. The original fixed sequence is gone.

## Verification

- Type checking, production build, 33 unit tests and 15 browser tests passed.
  Vite still warns about the main bundle (1,139 kB, 277 kB gzip).
- `tests/balance.test.ts` compares 1,000 paired seeds per strategy. With
  ten portions from 06:00 to 07:00, mean revenue was Rp48.198 (Murah),
  Rp46.816 (Normal), Rp35.790 (Mahal), and Rp45.826 for the previously
  advantageous switching sequence. This comparison covers that sequence
  only. Normal averaged Rp18.912 over an hour starting at 07:30.
- With six portions cooked at 03:00, mean revenue by 07:30 was:

| Price | Sell immediately | Spend 30 minutes together first |
|---|---:|---:|
| Murah | Rp35.904 | Rp27.222 |
| Normal | Rp43.912 | Rp26.472 |
| Mahal | Rp37.790 | Rp20.430 |

These core runs exclude travel. Unsold portions remain available. A trial
60-minute visit left too little selling time; the final visit lasts 30
minutes. Off-peak demand was raised after a slow sale prevented preparation.

Three production Chrome runs repeated the original six-portion route.
After selling out, resting, replacing stock and preparing one unit, Mama
finished at 10:38, 10:18 and 10:56 respectively. The conversation had
expired on all three routes. Cash matched the original sell-out totals.
The routes still finish before the reference evening; sleep remains optional.
The concurrent Chrome runs averaged 25–28 FPS while the E2E suite also ran.
This was a shared-load observation, not an isolated performance benchmark.

# Phase 1 gameplay and balance review (before tuning)

Reviewed `a504700` using three automated Chrome sessions at 640 × 320
and separate deterministic tests of the game logic. These observations
cover the incentives and pacing of the tested routes. They cannot establish
how enjoyable a player will find the game.

## Same six portions, different prices

Each browser run started at 03:00. Cook six, open at the selected price,
wait at 4× until sold out, close, rest one hour, buy six replacement units,
prepare one, look at the child's drawing and sleep. Each spent Rp24.000
and finished with six ingredients, health 100 and relationship Dekat.

| Price | Real seconds to sell out | Closing cash | Energy | Bedtime |
|---|---:|---:|---:|---:|
| Murah | 7.1 | Rp112.000 | 43 | 06:11 |
| Normal | 10.5 | Rp124.000 | 41 | 06:30 |
| Mahal | 16.0 | Rp136.000 | 38 | 07:00 |

**Priority 1: The day has little time pressure.** All three routes achieved
income, rest, preparation and family time within four game hours. The
reference routine extends to 21:00. At Mahal, an extra nine real seconds
of selling earned Rp24.000 more than Murah. Test a morning demand peak
and lower demand outside it. Keep opening hours optional. Compare each
price again with a short selling window and a longer one.

## Same selling time, different prices

In separate core sessions, buy four units, cook ten portions, then serve
for exactly 60 game minutes. Murah sold nine for Rp54.000, Normal six for
Rp48.000 and Mahal four for Rp40.000. This reverses the six-portion result:
the best fixed price depends on the available time and stock.

**Priority 2: Predictable demand rewards repeated price changes.** Using
Murah, Normal, Murah, Normal, Mahal, Murah in consecutive ten-minute
intervals sold all ten for Rp74.000. That is 37% above the best fixed price
with identical energy (6) and health (98). Test demand variation with a
repeatable seed so players cannot rely on one sequence. Keep deterministic
fixtures for regression tests.

## Family choice

From the initial state, looking together cost 30 minutes and five energy
and reached Dekat. Preparing two units cost six minutes and four energy
and reached Renggang. Explaining and resting took 60 minutes, raised
energy to 90 and kept Baik.

**Priority 3: The preparation choice is easy to avoid.** The browser runs
could prepare separately and still spend time together. Test the same
conversation during a busy period and compare outcomes before making the
relationship penalty stronger. Do not require the player to follow a schedule.

These are recommendations for a separate tuning pass. No game rules changed.

# M7 — HUD, sleep and daily summary

- Type checking and production build passed. The main bundle size warning
  remains (1,138 kB minified, 276 kB gzip).
- `npm test`: 29/29 passed. T08, T10 and T11 cover ending at 23:59 with
  no cash, health or energy, invalid locations, interrupted sleep, stock
  and cash reconciliation, and blocking actions and sales after sleep.
- `npm run test:e2e`: 15/15 passed. A trading day ended at Rp108.000
  (Rp100.000 + Rp12.000 − Rp4.000). A second route skipped all work,
  cancelled bedtime, ended with Rp100.000 and restarted. The suite also
  reran the movement, time, sales, energy and dialogue tests.
- Production preview in headless desktop Chrome, 640 × 320 touch emulation:
  cooked and sold six portions at Normal, rested, bought and prepared one
  unit, spent time with the child and slept. Cash ended at Rp144.000,
  energy at 51, health at 100 and relationship at Dekat. The summary fit
  without scrolling. Over 18.68 seconds after warm-up, browser animation
  callbacks averaged 60.0 FPS (95th percentile interval 16.7 ms, maximum
  16.8 ms). This short accelerated route measures browser callback timing.
  It does not establish sustained performance or subjective gameplay quality.
- Sleep is optional at any hour, requires confirmation at home and costs
  nothing. The summary captures values before overnight recovery. It shows
  the last price, actual sales revenue and prepared ingredients as a subset
  of remaining stock. Replay reloads the page. No second day or persistent
  progress. Owner review of pacing and choices remains open.

# M6 — Child conversation and relationship

- Type checking and production build passed. Vite still warns about the
  main bundle (1,136 kB minified, 275 kB gzip).
- `npm test`: 27/27 passed. T09, T10 and T13 cover all replies, time,
  energy, preparation, relationship changes, cancellation, repeated input,
  wrong location, unavailable resources, time limits and interruptions.
- `npm run test:e2e`: 13/13 passed. Three new Chrome tests at 640 × 320
  verified the replies, feedback, energy, prepared stock, relationship label
  and removal of the dialogue option after a choice. The first also checked
  cancellation and synthetic focus loss with the conversation open.
- Temporary scenario: a child on the home step asks Mama to see a drawing.
  The option is available all day. Only one successful reply per session.
  The child is a static placeholder. Relationship starts at 50 (Baik);
  45 or less is Renggang, 60 or more is Dekat. Only labels appear in play.
  Looking together takes 30 minutes and five energy (+10 relationship).
  Preparing two ingredients takes six minutes and four energy (−6 in this
  specific conversation). Explaining and resting for one hour uses normal
  recovery rules and leaves the relationship unchanged.

# M5 — Energy, health and rest

- Type checking and production build passed. Vite still warns about the
  main bundle (1,133 kB minified, 274 kB gzip).
- `npm test`: 22/22 passed. T01–03, T05, T08a/b and T13 cover energy
  charges, rejected orders, repeat input, recovery, health limits,
  interruptions, walking and normal versus accelerated service.
- `npm run test:e2e`: 10/10 passed. In Chrome, buying 20 ingredients
  triggered the low-energy warning. Cooking five portions reduced energy
  to zero and health to 96. Mama could walk. A rejected cooking order
  preserved the time, Rp20.000, 21 ingredients and five portions. One hour
  of rest restored energy to 30 and health to 98. Cooking then succeeded.
- Temporary settings: energy starts at 60 and health at 100. Both stay
  within 0–100. Buying, cooking and preparation cost 2, 4 and 2 energy per
  unit. Each staffed demand interval costs one energy even with no buyers.
  Sales continue at zero energy. Every five effort points below 20 energy
  reduce health by one. Health warning starts at 95. Rest clears partial
  fatigue and restores 30 energy and two health per hour. Walking is free.
  The clock limit still applies to rest. End-of-day checks are due in M7.

# M4 — Automatic sales

- Type checking and production build passed. The main bundle warning remains
  (1,130 kB minified, 273 kB gzip).
- `npm test`: 18/18 passed. T04–T07 and T13 cover pauses, normal and fast
  time, opening and closing, absence, all tiers, zero demand, excess demand,
  stock limits, revenue and interruptions.
- `npm run test:e2e`: 9/9 passed in Chrome. The new test cooked three
  portions and sold two at Rp6.000 each. Cash stayed at Rp112.000 while
  closed and away. Returning sold the last portion. Cash stayed at
  Rp118.000 after another interval. The menu showed Rp18.000 revenue.
- Temporary rules: every ten attended game minutes, demand follows a
  repeating six-interval pattern per price tier. Only stocked, open time
  within interaction range counts. Leaving or closing preserves partial
  progress. Selling out clears it. Opening and closing take no time.
  Price changes apply at the next interval. No energy costs until M5.

# M3 — Shopping, inventory, cooking and pricing

- `npm run typecheck` and `npm run build` passed. Vite still warns about
  the main bundle (1,129 kB minified, 272 kB gzip).
- `npm test`: 13/13 passed. T01a–c, T02, T03, T10 and T12 cover unit costs,
  cooking, preparation, invalid quantities, duplicate actions, insufficient
  cash or ingredients, location, time limits and session reset. All three
  price tiers and the M1–M2 unit tests passed.
- `npm run test:e2e`: 8/8 passed in Chrome touch emulation. At 640 × 320,
  bought 10 units for Rp40.000, rejected a second purchase of 16 units,
  prepared two and cooked four. Verified Rp60.000, 12 ingredients including
  two prepared units and four portions. Selected Rp10.000 at the stall,
  reopened the menu to verify selection and reloaded to check reset.
- Temporary settings: Rp100.000 and six ingredients initially. Each action
  accepts 1–30 units. Buying costs Rp4.000 and two minutes per unit. Cooking
  uses one unit and five minutes per portion. Preparation takes three minutes
  per unit and is available throughout the test day. Cooking uses unprepared
  stock first. Changing price costs no time. Prices: Rp6.000, Rp8.000
  (default), Rp10.000. No sales or energy costs yet. Repeat transaction tests
  when energy costs are added in M5.

# M2 — Time and interaction

- `npm run typecheck` and `npm run build` passed. The existing bundle size
  warning remains.
- `npm test`: 8/8 passed. T04 menu freeze, cancellation and single time
  charge; T05 normal and accelerated time; T10 invalid location, foreign
  session and repeated actions; T13 overlapping interruptions; clock limit
  and M1 movement regression.
- `npm run test:e2e -- --repeat-each=2 --workers=1`: 14/14 passed in
  Chrome touch emulation. Includes T14 simultaneous input, cancellation
  and out-of-range checks. Verified manual pause, menu, rotation, speed
  reset, elapsed time and input reset. Visibility, focus and page transitions
  used synthetic events. These tests do not cover OS suspension.
- Initial browser failures exposed an ambiguous button selector and a
  timing issue in the test. The test now targets the action button by ID
  and records the first clock change before normal time can advance again.
- Temporary settings: start 03:00, 700 real ms per game minute, idle clock
  enabled, 4× time only (walking speed stays normal). Menus and interruptions
  reset speed. Each location offers a five-minute inspection. No other
  resources change. The clock stops at 23:59. Actions that exceed this
  limit are rejected. Reload starts a fresh session.
- Tests for transactions, sales and later milestones remain deferred.

# M1 — Map and movement

The owner approved the M1 commit after browser testing.
Both specifications remain unchanged at the repository root.

## Results

- `npm run test:e2e -- --repeat-each=2 --workers=1`: all three Playwright
  1.66.1 tests passed twice in Chrome touch emulation. Checked spawn, canvas,
  movement, camera offset and angle, three messages, simultaneous touches,
  release, cancellation, house and fence collision, rotation and browser errors.
  Desktop samples: 60.3 and 51.7 FPS. No FPS threshold enforced.
  An earlier failure confirmed screenshot and trace capture. The wall test
  now checks the permitted position range while pushing against the wall
  because step size varies with frame time. The test snapshot function was
  absent from the production build.

- `npm run typecheck`: passed after adding the mesh type for Mama's feet.
- `npm test`: 3 passed. Routes at simulated 30 and 60 updates/s, direction
  and speed limits, interaction range, building collision and map boundaries.
- `npm run build`: passed. Vite warned about the main chunk size
  (1,122 kB minified, 270 kB gzip). Initial load on Android is unmeasured.
- Chrome 159 on Linux, headless, touch emulation, 844 × 390 CSS pixels:
  development and production pages loaded. Production screenshots showed
  Mama centered at home, market and warung with a fixed camera angle.
  One continuous trip: Rumah → Pasar → Warung → Rumah. One canvas after
  rotation, no page exceptions or console errors observed.
- T14 browser check: the first run failed because Chrome omitted the click
  from a second finger. After switching to pointer release, a second touch
  produced the correct Indonesian message at each stop while the stick was
  held. Touch cancellation centered the stick and stopped travel. The portrait
  prompt appeared at 390 × 844. Landscape controls returned at 640 × 320.
- Production desktop samples with `?fps`: 54.7 FPS at startup, then 59.7,
  59.6 and 60.4 FPS during the route (16.6–18.3 ms mean frame intervals).
  These are individual two-second samples, not a sustained Android result.
- T14 physical test pending. T01–T13 apply to later milestones.

## Temporary assumptions

Locations are accessible at the door or counter. No interiors or transactions.
The market is eight units left of home; the warung is eight units right.
Full speed is four units/s. Reach is two units from the entrance. Movement
uses at most 50 ms per frame to limit jumps after a stall. The camera looks
down at 45 degrees. All visuals are generated locally. No session is saved.

## Final Android check (owner)

1. Connect a mid-range Android phone and the computer to the same trusted
   Wi-Fi network. Run `npm run build`. Find the computer's Wi-Fi IPv4
   address with `hostname -I`. Replace the example address below with it:
   `npm run preview -- --host 192.168.1.20 --port 14680 --strictPort`.
   Open `http://192.168.1.20:14680/?fps` in Chrome on the phone.
   No USB or port forwarding is necessary. Stop preview with Ctrl+C after testing.
2. Record phone model, Android and Chrome versions, display resolution and
   power mode. Use landscape. Check that Mama appears once and controls fit
   around screen cutouts. Check for errors with remote debugging if available.
3. Walk left to Pasar, right to Warung and back to Rumah. Check all directions,
   walls, camera tracking and continuous travel. At each stop hold the stick
   toward the building and tap the right button with another finger. Check
   the message. Release the stick. Mama must stop.
4. Interrupt movement by changing apps or rotating the phone. Return to
   landscape. Check for stuck movement, duplicate characters or controls.
5. After warm-up, repeat the route for 60 seconds. Record typical and lowest
   displayed FPS, frame times, visible stalls and any sustained drops below
   30 FPS. The display averages can hide short stalls. Report the results
   and any failed steps before the M1 commit.
# M14 — Forecasts, reputation and stove

Chrome verified the day-two forecast miss, stove purchase, reload and
reduced energy cost. Paired customer draws verified demand changes in
both roles. The temporary eight-day calendar repeats. Prices and stove
costs use spendable cash only. Version 5 adds the calendar seed, reputation
and stove ownership. Type checking and build passed with the size warning.

# M15–M17 — Integrated Phase 2 review

- Type checking and production build passed. The main bundle still triggers
  the size warning (1,167 kB minified, 286 kB gzip).
- `npm test`: 72 passed, zero skipped. Coverage includes both failure
  causes, recovery deadlines, automatic school and rent payments, save
  migration, checkpoint retention, invalid backups and failure persistence.
  A test caught a lost day number when copying a session for bill and
  recovery checks. Both paths now preserve the day explicitly.
- `npm run test:e2e -- --workers=1`: 31 passed in Chrome. Verified
  game over across reload, rollback to day one, cross-profile import,
  cancellation, aborted writes, offline reopen for both roles and release
  updates. The first run passed 30/31. The page transition check now
  verifies the hidden interval and first resumed frame separately from
  the ten-frame movement check.
- Version 6 stores two independent warning counters and up to three morning
  checkpoints. Existing v1–5 local saves start without invented history.
  Portable JSON uses the current schema, matching business and a 1 MB
  import limit. Replacing progress requires confirmation. Checkpoints
  become available after failure. The temporary grace period is two days.
- The offline build targets HTTPS at the origin root. Browser tests cover
  the service worker and cached launch. Installation through the browser
  menu was not verified. No public deployment or story transition.
# Phase 2 review fixes

77 unit tests and 33 Chrome tests passed (one browser worker). Type checking
and production build passed. Main bundle size warning: 1,169 kB minified.
The interrupted browser run was repeated after a server restart.

- Reject dates beyond day 1,000,000 and stop rollover at that limit.
  Reject older nested checkpoint versions and strip unknown snapshot fields.
- Repair missing or damaged offline assets online after checking their
  release hashes. Chrome reopened offline after cache damage.
- Do not reset financial warnings based on hypothetical commissions.
  Accept a tray only if a service interval can finish by noon.
- Provisional rent rule: warn before sleep, close for one day after
  missed rent, then reopen without debt. Tested withdrawal and reload.

# Phase 3 — Story, school years and career ending

- Correction: commit `4388516` on `main` does not pass its own checks. A typo
  in `financialRisk` made available funds `NaN`, so economic game over never
  triggered. Type checking and three unit tests fail there. The earlier
  report of 77 passing tests does not describe the committed file. The first
  commit of this branch fixes it.
- Type checking and production build passed. Bundle size warning remains
  (1,181 kB minified, 292 kB gzip).
- `npm test`: 91 passed. Sixty complete 80-day stories (30 seeds, both school
  strategies) reached a career, with a save and restore between days. Other
  tests cover fast-forward against the same direct actions, tuition from cash
  or savings, warung requirements, rollback across the business change,
  inconsistent calendars and version 6 migration.
- `npm run test:e2e -- --workers=1`: 39 passed in Chrome, six for the story.
  The story tests edit a real save to reach later years.
- Balance probe, 200 seeds per strategy, always choosing the better school
  when possible. Daily work with a warung paid for every admission. Daily
  work with Nenek paid for the third in 64 of 153 admissions. Work every
  second day paid only for the first; one family failed. Work every third
  day always ended in economic game over. The first tuition values
  (Rp12.000 to Rp48.000) were too low to matter. The working reserve was
  added after full payment bankrupted 35 of 200 families.
- Careers: 231 of 300 stories with better schools and 200 of 300 with free
  schools ended in formal employment (attentive family). Results overlap.
- Version 7 saves store the story. Versions 1 to 6 load without one.
- Not tested: human pacing of a full story and installation on a device.
